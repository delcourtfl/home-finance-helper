// Simplified Belgian personal income tax for an employee.
// ⚠️ Approximation (income year 2025 values) — check SPF Finances for the current year.
// Not modelled: work bonus, special social security contribution, family allowances,
// distinct taxation of holiday pay / 13th month, tax credits.
import { progressiveTax } from '../../core/finance-math.js';

export const TAX_RULES = {
    employeeSocialSecurity: 13.07, // % of gross
    brackets: [
        { upTo: 16_320, rate: 25 },
        { upTo: 28_800, rate: 40 },
        { upTo: 49_840, rate: 45 },
        { upTo: Infinity, rate: 50 },
    ],
    taxFreeAllowance: 10_910,
    professionalExpenses: { rate: 30, cap: 5_930 },
    // Company car benefit in kind (ATN / VAA).
    carBenefit: { minPercent: 4, maxPercent: 18, basePercent: 5.5, perGram: 0.1, minimum: 1_650 },
    // Mobility budget pillar 3: special social contribution paid by the employee.
    mobilityPillar3Contribution: 38.07,
};

// Gross salary (+ taxable non-cash benefits) → social security and net professional income.
export function professionalIncome(gross, benefitInKind) {
    const socialSecurity = gross * TAX_RULES.employeeSocialSecurity / 100;
    const grossTaxable = gross - socialSecurity + benefitInKind;
    const { rate, cap } = TAX_RULES.professionalExpenses;
    return { socialSecurity, taxable: grossTaxable - Math.min(grossTaxable * rate / 100, cap) };
}

// Federal tax before reductions, once the tax-free allowance is deducted (at the lowest brackets).
export function taxAfterAllowance(taxable, allowance) {
    return Math.max(0, progressiveTax(taxable, TAX_RULES.brackets) - progressiveTax(allowance, TAX_RULES.brackets));
}

// Annual net salary; `benefitInKind` is a taxable non-cash benefit (e.g. company car ATN).
export function computeNetSalary(gross, { benefitInKind = 0, municipalTax }) {
    const { socialSecurity, taxable } = professionalIncome(gross, benefitInKind);
    const tax = taxAfterAllowance(taxable, TAX_RULES.taxFreeAllowance) * (1 + municipalTax / 100);
    return { gross, socialSecurity, taxable, tax, net: gross - socialSecurity - tax };
}

// Annual taxable benefit for a company car (CO₂ 0 → electric).
export function companyCarBenefit({ catalogValue, co2, referenceCo2, ageYears }) {
    const c = TAX_RULES.carBenefit;
    const percent = co2 <= 0
        ? c.minPercent
        : Math.min(c.maxPercent, Math.max(c.minPercent, c.basePercent + (co2 - referenceCo2) * c.perGram));
    const ageCoefficient = Math.max(0.7, 1 - 0.06 * Math.floor(ageYears));
    return Math.max(c.minimum, catalogValue * 6 / 7 * ageCoefficient * percent / 100);
}
