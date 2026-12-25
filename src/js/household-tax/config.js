import { COLORS, floatingBarDataset, floatingBarOptions, innerBarDataset } from '../core/chart-options.js';
import { TAX_RULES } from '../salary/calculations/belgian-tax.js';

// Bar thickness, as a share of the row.
const BAR = { barPercentage: 0.6 };
const INNER_BAR = { barPercentage: 0.3 };
// Light to dark: the higher the rate, the darker.
const BRACKET_COLORS = ['#fde68a', '#fbbf24', '#d97706', '#92400e'];

export const charts = {
    taxes: {
        type: 'bar',
        data: {
            labels: [],
            // First datasets are drawn on top.
            datasets: [
                innerBarDataset('Tax-free', '#d1d5db', { ...INNER_BAR, rate: 0 }),
                ...TAX_RULES.brackets.map(({ rate }, i) => innerBarDataset(`Taxed at ${rate}%`, BRACKET_COLORS[i], { ...INNER_BAR, rate })),
                floatingBarDataset('Gross income', COLORS.blue, BAR),
                floatingBarDataset('Non-taxed income', COLORS.purple, BAR),
                floatingBarDataset('Taxes & contributions', COLORS.red, BAR),
                floatingBarDataset('Saved by tax reductions', COLORS.teal, BAR),
                floatingBarDataset('Net income', COLORS.green, BAR),
            ],
        },
        options: floatingBarOptions('From gross to net household income (per year)'),
    },
};

const partner = (n, { gross, pension }) => ({
    label: `👤 Partner ${n}`,
    parameters: [
        { id: `gross${n}`, label: 'Gross salary (€/yr)', value: gross, type: 'euro', min: 0, max: 250000, step: 500,
            help: 'Incl. 13th month and holiday pay' },
        { id: `benefit${n}`, label: 'Benefits in kind (€/yr)', value: 0, type: 'low_euro', max: 15000, step: 50,
            help: 'Taxable value of company car, phone, laptop... (see Salary dashboard)' },
        { id: `untaxed${n}`, label: 'Non-taxed income (€/yr)', value: 0, type: 'low_euro', max: 20000, step: 50,
            help: 'Amount received, free of tax and social security: mobility budget (pillar 2, or pillar 3 cash after the 38.07% contribution), expense allowances...' },
        { id: `pension${n}`, label: 'Pension savings (€/yr)', value: pension, type: 'low_euro', max: 1350, step: 10,
            help: '≤ 1,050 → 30% reduction; up to 1,350 → 25%' },
        { id: `longTerm${n}`, label: 'Long-term savings (€/yr)', value: 0, type: 'low_euro', max: 2450, step: 10,
            help: 'Individual life insurance premiums (30% reduction)' },
        { id: `withheld${n}`, label: 'Tax withheld (€/yr)', value: 0, type: 'low_euro', max: 100000, step: 50,
            help: 'From form 281.10: used to estimate your refund' },
    ],
});

export const parameterConfig = {
    groups: [
        {
            label: '🏠 Household',
            parameters: [
                { id: 'joint', label: 'Joint taxation', value: true, type: 'toggle',
                    help: 'Married or legally cohabiting. Off with partner 2 at 0 = single person' },
                { id: 'children', label: 'Dependent children', value: 2, type: 'year', min: 0, max: 8, step: 1 },
                { id: 'under3', label: 'Children under 3', value: 0, type: 'year', min: 0, max: 5, step: 1,
                    help: 'Only those for whom no childcare costs are claimed' },
                { id: 'childcare', label: 'Childcare (€/yr)', value: 1800, type: 'low_euro', step: 50,
                    help: 'Certified costs, children under 14 (45% reduction)' },
                { id: 'serviceVouchers', label: 'Service vouchers (€/yr)', value: 1200, type: 'low_euro', max: 5000, step: 50 },
            ],
        },
        partner(1, { gross: 62000, pension: 1050 }),
        partner(2, { gross: 42000, pension: 1050 }),
    ],
    extra: [
        { id: 'municipalTax', label: 'Municipal tax (%)', value: 7, type: 'low_percentage', min: 0, max: 9, step: 0.1 },
        { id: 'donations', label: 'Donations (€/yr)', value: 0, type: 'low_euro', step: 10,
            help: 'Gifts of €40+ to approved organisations (45% reduction)' },
        { id: 'realEstate', label: 'Other real-estate income (€/yr)', value: 0, type: 'low_euro', max: 30000, step: 100,
            help: 'Indexed cadastral income of a second property, etc.' },
        { id: 'dividends', label: 'Dividends, gross (€/yr)', value: 1500, type: 'low_euro', max: 50000, step: 50 },
        { id: 'savingsInterest', label: 'Savings interest (€/yr)', value: 600, type: 'low_euro', max: 20000, step: 10 },
    ],
};
