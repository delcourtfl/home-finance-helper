// Belgian personal income tax for a household (one or two employees).
// ⚠️ Approximation (income year 2025 values) — check SPF Finances for the current year.
// Not modelled: work bonus, refundable child tax credit, home-loan regional schemes,
// replacement income, self-employed / foreign income, daily childcare cap,
// regional surcharge (treated as neutral), exact single-income special SS scale.
import { splitByBracket } from '../../core/finance-math.js';
import { TAX_RULES, professionalIncome, taxAfterAllowance } from '../../salary/calculations/belgian-tax.js';

const RULES = {
    // Tax-free allowance supplements (go to the partner with the highest income).
    childSupplements: [1_980, 5_110, 11_440, 18_510], // 1, 2, 3, 4 children (cumulative)
    extraChildSupplement: 7_070, // each child after the 4th
    under3Supplement: 720, // per child < 3 when no childcare costs are claimed
    singleParentSupplement: 1_980,
    maritalQuotient: { rate: 30, cap: 13_460 },
    // Tax reductions.
    pensionSavings: { low: 1_050, lowRate: 30, high: 1_350, highRate: 25 },
    longTermSavings: { cap: 2_450, rate: 30 },
    childcareRate: 45,
    donations: { rate: 45, maxShareOfIncome: 10 },
    serviceVouchers: { rate: 15, capPerPerson: 1_630 }, // rate differs per region
    // Investment income (taxed separately).
    dividendExemption: 859, // per person, reclaimed via the tax return
    dividendRate: 30,
    savingsExemption: 1_020, // per person
    savingsRate: 15,
    // Special social security contribution (dual-income scale, annual).
    specialSocialSecurity: { from: 18_592.02, step: 21_070.96, stepAmount: 223.10, rate: 1.3, max: 731.28 },
};

function childSupplement(children) {
    if (children <= 0) return 0;
    const table = RULES.childSupplements;
    return children <= table.length
        ? table[children - 1]
        : table.at(-1) + (children - table.length) * RULES.extraChildSupplement;
}

function specialSocialSecurity(income) {
    const s = RULES.specialSocialSecurity;
    if (income <= s.from) return 0;
    if (income <= s.step) return (income - s.from) * 0.09;
    return Math.min(s.max, s.stepAmount + (income - s.step) * s.rate / 100);
}

function marginalRate(taxable) {
    return TAX_RULES.brackets.find(b => taxable <= b.upTo).rate;
}

/**
 * Annual tax of a household. All amounts annual, in €.
 * @param {object} s situation: joint, children, under3, municipalTax, gross1/2, benefit1/2 (in kind),
 *   untaxed1/2 (received net: no tax, no social security),
 *   pension1/2, longTerm1/2, withheld1/2, childcare, serviceVouchers, donations, realEstate,
 *   dividends, savingsInterest
 */
export function computeHouseholdTax(s) {
    const single = !s.joint && !s.gross2 && !s.benefit2;
    const ids = single ? [1] : [1, 2];

    const partners = ids.map(i => {
        const gross = s[`gross${i}`];
        const benefit = s[`benefit${i}`];
        const { socialSecurity, taxable } = professionalIncome(gross, benefit);
        return {
            gross,
            benefit,
            untaxed: s[`untaxed${i}`],
            socialSecurity,
            professional: taxable,
            maritalQuotient: 0,
            pension: s[`pension${i}`],
            longTerm: s[`longTerm${i}`],
            withheld: s[`withheld${i}`],
        };
    });

    // Marital quotient: part of the high earner's income moves to a low-earning partner.
    if (s.joint) {
        const total = partners[0].professional + partners[1].professional;
        const [low, high] = partners[0].professional <= partners[1].professional
            ? partners : [partners[1], partners[0]];
        const moved = Math.max(0, Math.min(total * RULES.maritalQuotient.rate / 100 - low.professional, RULES.maritalQuotient.cap));
        low.maritalQuotient = moved;
        high.maritalQuotient = -moved;
    }

    const realEstateShare = s.realEstate / partners.length;
    partners.forEach(p => {
        p.taxable = Math.max(0, p.professional + p.maritalQuotient + realEstateShare);
        p.allowance = TAX_RULES.taxFreeAllowance;
    });

    // Allowance supplements; in a joint return, an unused allowance moves to the partner.
    const children = Math.round(s.children);
    const supplements = childSupplement(children)
        + Math.round(s.under3) * RULES.under3Supplement
        + (single && children > 0 ? RULES.singleParentSupplement : 0);
    const receiver = s.joint && partners[1].taxable > partners[0].taxable ? partners[1] : partners[0];
    receiver.allowance += supplements;
    if (s.joint) {
        partners.forEach((p, index) => {
            const other = partners[1 - index];
            if (p.allowance > p.taxable) {
                other.allowance += p.allowance - p.taxable;
                p.allowance = p.taxable;
            }
        });
    }

    const householdTaxable = partners.reduce((sum, p) => sum + p.taxable, 0);
    const municipal = s.municipalTax / 100;
    partners.forEach(p => {
        // Household-level costs are attributed in proportion to each partner's income.
        const share = householdTaxable > 0 ? p.taxable / householdTaxable : 1 / partners.length;
        p.taxFree = Math.min(p.allowance, p.taxable);
        p.basicTax = taxAfterAllowance(p.taxable, p.taxFree);
        p.brackets = splitByBracket(p.taxable, TAX_RULES.brackets, p.taxFree); // taxes add up to basicTax
        const ps = RULES.pensionSavings;
        const wanted = {
            pension: p.pension <= ps.low ? p.pension * ps.lowRate / 100 : Math.min(p.pension, ps.high) * ps.highRate / 100,
            longTerm: Math.min(p.longTerm, RULES.longTermSavings.cap) * RULES.longTermSavings.rate / 100,
            childcare: s.childcare * share * RULES.childcareRate / 100,
            serviceVouchers: Math.min(s.serviceVouchers * share, RULES.serviceVouchers.capPerPerson) * RULES.serviceVouchers.rate / 100,
            donations: Math.min(s.donations, householdTaxable * RULES.donations.maxShareOfIncome / 100)
                * share * RULES.donations.rate / 100,
        };
        // Reductions cannot exceed the tax: scale them down proportionally if they do.
        const wantedTotal = Object.values(wanted).reduce((a, b) => a + b, 0);
        const factor = wantedTotal > p.basicTax ? p.basicTax / wantedTotal : 1;
        p.reductionsByType = Object.fromEntries(Object.entries(wanted).map(([k, v]) => [k, v * factor]));
        p.reductions = wantedTotal * factor;
        p.federalTax = p.basicTax - p.reductions;
        p.municipalTax = p.federalTax * municipal;
        p.marginalRate = marginalRate(p.taxable) * (1 + municipal) / 100;
    });

    const sum = key => partners.reduce((total, p) => total + p[key], 0);
    const specialSS = s.joint
        ? specialSocialSecurity(householdTaxable)
        : partners.reduce((total, p) => total + specialSocialSecurity(p.taxable), 0);

    const persons = partners.length;
    const { dividends, savingsInterest: interest } = s;
    const investmentTax = Math.max(0, dividends - RULES.dividendExemption * persons) * RULES.dividendRate / 100
        + Math.max(0, interest - RULES.savingsExemption * persons) * RULES.savingsRate / 100;

    const incomeTax = sum('federalTax') + sum('municipalTax');
    const totalTax = incomeTax + specialSS + investmentTax;
    const gross = sum('gross');
    const socialSecurity = sum('socialSecurity');
    const untaxed = sum('untaxed');
    const income = gross + dividends + interest + untaxed;
    const net = income - socialSecurity - totalTax;
    const withheld = sum('withheld');
    const dividendRefund = Math.min(dividends, RULES.dividendExemption * persons) * RULES.dividendRate / 100;

    const reductionsByType = Object.fromEntries(Object.keys(partners[0].reductionsByType).map(
        key => [key, partners.reduce((total, p) => total + p.reductionsByType[key], 0)]
    ));

    return {
        single,
        partners,
        gross,
        untaxed,
        income, // gross salaries + investment income + non-taxed income
        socialSecurity,
        taxable: householdTaxable,
        incomeTax,
        reductions: sum('reductions'),
        reductionsByType,
        specialSS,
        investmentTax,
        totalTax,
        net,
        effectiveRate: gross > 0 ? totalTax / gross : 0,
        // Refund (+) or extra to pay (−) on the tax assessment, when withholding is known.
        refund: withheld > 0 ? withheld - incomeTax - specialSS + dividendRefund : null,
    };
}
