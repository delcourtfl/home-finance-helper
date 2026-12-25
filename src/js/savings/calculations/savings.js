// Compare Belgian savings / investment vehicles with their taxation.
// ⚠️ Simplified: yearly interest crediting, no fund entry fees, CGT exemption per person.
import { monthlyRate } from '../../core/finance-math.js';

export const ACCOUNTS = ['Cash', 'Regulated savings', 'Term account / bonds', 'ETF (accumulating)', 'Pension savings + ETF'];

const PENSION_FICTIVE_RATE = 4.75; // % used to capitalise contributions for the 8% anticipatory tax
const PENSION_TAX = 8;

class InterestAccount {
    constructor({ rate, withholding = 0, exemption = 0 }) {
        Object.assign(this, { monthly: monthlyRate(rate), withholding, exemption });
        this.value = 0;
        this.pending = 0;
        this.contributed = 0;
        this.taxes = 0;
    }
    deposit(amount) {
        this.value += amount;
        this.contributed += amount;
    }
    month() {
        this.pending += this.value * this.monthly;
    }
    yearEnd() {
        const tax = Math.max(0, this.pending - this.exemption) * this.withholding / 100;
        this.value += this.pending - tax;
        this.taxes += tax;
        this.pending = 0;
    }
    liquidation() {
        return this.value;
    }
}

class EtfAccount {
    constructor({ rate, ter, tob, cgt, cgtExemption, harvest }) {
        Object.assign(this, { tob: tob / 100, cgt: cgt / 100, cgtExemption, harvest });
        this.monthly = monthlyRate(((1 + rate / 100) * (1 - ter / 100) - 1) * 100);
        this.value = 0;
        this.basis = 0;
        this.contributed = 0;
        this.fees = 0;
    }
    deposit(amount) {
        const fee = amount * this.tob;
        this.value += amount - fee;
        this.basis += amount - fee;
        this.contributed += amount;
        this.fees += fee;
    }
    // Reinvested money that is not a new contribution (e.g. pension tax refund).
    reinvest(amount) {
        this.deposit(amount);
        this.contributed -= amount;
    }
    month() {
        this.value *= 1 + this.monthly;
    }
    exitCosts() {
        const sellFee = this.value * this.tob;
        const gain = this.value - sellFee - this.basis;
        const tax = Math.max(0, gain - this.cgtExemption) * this.cgt;
        return { sellFee, tax };
    }
    yearEnd() {
        if (!this.harvest) return;
        // Sell & rebuy to realise gains up to the yearly exemption (costs 2× TOB).
        const gain = this.value - this.basis;
        const realised = Math.min(Math.max(0, gain), this.cgtExemption);
        if (realised > 0) {
            // Selling a fraction of the position realises the same fraction of the gain.
            const sold = this.value * realised / gain;
            const fee = 2 * sold * this.tob;
            this.value -= fee;
            this.fees += fee;
            this.basis += realised - fee;
        }
    }
    liquidation() {
        const { sellFee, tax } = this.exitCosts();
        return this.value - sellFee - tax;
    }
    get taxes() {
        const { sellFee, tax } = this.exitCosts();
        return this.fees + sellFee + tax;
    }
}

// Deposits go to the pension fund up to the yearly cap, the rest to the `overflow` ETF account.
class PensionAccount {
    constructor({ rate, cap, reduction, overflow }) {
        Object.assign(this, { monthly: monthlyRate(rate), cap, reduction, overflow });
        this.pot = 0;
        this.contributedPension = 0;
        this.yearContribution = 0;
        this.fictive = 0;
        this.refunds = 0;
    }
    deposit(amount) {
        const toPension = Math.min(amount, Math.max(0, this.cap - this.yearContribution));
        this.pot += toPension;
        this.yearContribution += toPension;
        this.overflow.deposit(amount - toPension);
    }
    month() {
        this.pot *= 1 + this.monthly;
        this.overflow.month();
    }
    yearEnd() {
        this.fictive = (this.fictive + this.yearContribution) * (1 + PENSION_FICTIVE_RATE / 100);
        // Tax reduction is received (≈ next year) and reinvested in the ETF.
        const refund = this.yearContribution * this.reduction / 100;
        this.refunds += refund;
        this.overflow.reinvest(refund);
        this.contributedPension += this.yearContribution;
        this.yearContribution = 0;
        this.overflow.yearEnd();
    }
    get contributed() {
        return this.contributedPension + this.overflow.contributed;
    }
    pensionTax() {
        return this.fictive * PENSION_TAX / 100;
    }
    liquidation() {
        return this.pot - this.pensionTax() + this.overflow.liquidation();
    }
    get taxes() {
        return this.pensionTax() + this.overflow.taxes - this.refunds;
    }
}

export function compareSavings(params) {
    const {
        initialAmount, monthlyContribution, years, inflation,
        savingsRate, savingsExemption, termRate,
        etfReturn, etfTer, tob, cgt, cgtExemption, harvestExemption,
        pensionReturn, pensionCap, pensionReduction,
    } = params;

    const etf = () => new EtfAccount({ rate: etfReturn, ter: etfTer, tob, cgt, cgtExemption, harvest: harvestExemption });
    const open = account => {
        account.deposit(initialAmount);
        return account;
    };
    const accounts = [
        open(new InterestAccount({ rate: 0 })),
        open(new InterestAccount({ rate: savingsRate, withholding: 15, exemption: savingsExemption })),
        open(new InterestAccount({ rate: termRate, withholding: 30 })),
        open(etf()),
        // The initial amount is fully invested in the ETF part.
        new PensionAccount({ rate: pensionReturn, cap: pensionCap, reduction: pensionReduction, overflow: open(etf()) }),
    ];

    const snapshot = year => {
        const deflator = Math.pow(1 + inflation / 100, year);
        return {
            year,
            contributed: accounts[0].contributed,
            accounts: accounts.map(a => ({
                nominal: a.liquidation(),
                real: a.liquidation() / deflator,
                contributed: a.contributed,
                taxes: a.taxes,
            })),
        };
    };

    const history = [snapshot(0)];
    for (let year = 1; year <= years; year++) {
        for (let m = 0; m < 12; m++) {
            accounts.forEach(a => a.month());
            accounts.forEach(a => a.deposit(monthlyContribution));
        }
        accounts.forEach(a => a.yearEnd());
        history.push(snapshot(year));
    }
    return history;
}

// Annual net rate r such that investing the same cash flows at r gives `finalValue` (bisection).
export function equivalentRate({ initialAmount, monthlyContribution, years, finalValue }) {
    const fv = rate => {
        const m = monthlyRate(rate);
        let value = initialAmount;
        for (let i = 0; i < years * 12; i++) value = value * (1 + m) + monthlyContribution;
        return value;
    };
    let low = -50, high = 50;
    for (let i = 0; i < 60; i++) {
        const mid = (low + high) / 2;
        if (fv(mid) < finalValue) low = mid; else high = mid;
    }
    return (low + high) / 2;
}
