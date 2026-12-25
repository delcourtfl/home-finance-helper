import { baseOptions, COLORS, lineDataset, withAlpha } from '../core/chart-options.js';
import { ACCOUNTS } from './calculations/savings.js';

const PALETTE = [COLORS.grey, COLORS.blue, COLORS.orange, COLORS.green, COLORS.purple];

export const charts = {
    growth: {
        type: 'line',
        data: {
            labels: [],
            datasets: [
                ...ACCOUNTS.map((label, i) => lineDataset(label, PALETTE[i], { backgroundColor: withAlpha(PALETTE[i], 0.1) })),
                { label: 'Contributed', data: [], borderColor: COLORS.grey, borderDash: [6, 4], pointRadius: 0 },
            ],
        },
        options: baseOptions('Net value if cashed out (after taxes & fees)', { xTitle: 'Year' }),
    },
};

export const parameterConfig = {
    groups: [
        {
            label: '🎯 Plan',
            parameters: [
                { id: 'initialAmount', label: 'Initial amount (€)', value: 10000, type: 'euro', min: 0, max: 500000, step: 1000 },
                { id: 'monthlyContribution', label: 'Monthly contribution (€)', value: 300, type: 'low_euro', min: 0, max: 5000, step: 25 },
                { id: 'years', label: 'Horizon (years)', value: 25, type: 'year', min: 1, max: 50, step: 1 },
                { id: 'inflation', label: 'Inflation (%)', value: 2, type: 'low_percentage', min: 0, max: 10, step: 0.1 },
            ],
        },
        {
            label: '🏦 Savings accounts',
            parameters: [
                { id: 'savingsRate', label: 'Regulated rate incl. loyalty (%)', value: 1.5, type: 'low_percentage', min: 0, max: 6, step: 0.05,
                    help: '15% withholding above the yearly exemption' },
                { id: 'termRate', label: 'Term account / bond (%)', value: 2.5, type: 'low_percentage', min: 0, max: 8, step: 0.05,
                    help: '30% withholding tax on interest' },
            ],
        },
        {
            label: '📈 ETF',
            parameters: [
                { id: 'etfReturn', label: 'Expected return (%)', value: 6, type: 'low_percentage', min: -5, max: 15, step: 0.1 },
                { id: 'etfTer', label: 'Fees / TER (%)', value: 0.2, type: 'low_percentage', min: 0, max: 3, step: 0.05 },
                { id: 'harvestExemption', label: 'Realise €10k exempt gain yearly', value: false, type: 'toggle' },
            ],
        },
        {
            label: '👴 Pension savings',
            parameters: [
                { id: 'pensionReturn', label: 'Fund return net of fees (%)', value: 4.5, type: 'low_percentage', min: -5, max: 15, step: 0.1 },
                { id: 'pensionCap', label: 'Yearly deposit (€)', value: 1050, type: 'low_euro', min: 0, max: 1350, step: 10,
                    help: '≤ 1,050 → 30% reduction; up to 1,350 → 25%' },
                { id: 'pensionReduction', label: 'Tax reduction (%)', value: 30, type: 'percentage', min: 0, max: 30, step: 5 },
            ],
        },
    ],
    extra: [
        { id: 'savingsExemption', label: 'Savings interest exemption (€)', value: 1020, type: 'low_euro', min: 0, max: 3000, step: 10 },
        { id: 'tob', label: 'Stock exchange tax TOB (%)', value: 0.12, type: 'low_percentage', min: 0, max: 1.32, step: 0.01 },
        { id: 'cgt', label: 'Capital gains tax (%)', value: 10, type: 'percentage', min: 0, max: 50, step: 1 },
        { id: 'cgtExemption', label: 'Yearly CGT exemption (€)', value: 10000, type: 'low_euro', min: 0, max: 20000, step: 500 },
        { id: 'realValues', label: "Chart in today's euros", value: false, type: 'toggle' },
    ],
};
