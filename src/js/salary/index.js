import { dashboardModule } from '../core/dashboard.js';
import { formatCurrency, formatPercent } from '../core/format.js';
import { compareMobility, sweepGross, SCENARIOS } from './calculations/salary.js';
import { charts, parameterConfig } from './config.js';

const RECEIVED = ['netSalary', 'extraNet', 'taxFree'];
// Options that cost the employer the car budget.
const BUDGET_OPTIONS = ['Cash raise', 'Company car', 'Mobility budget'];
const COSTS = ['ownMobility', 'transport', 'fuel', 'carTax', 'contribution'];
const monthly = value => value / 12;

// Consecutive monthly [start, end] ranges, from 0.
function ranges(amounts) {
    let level = 0;
    return amounts.map(amount => {
        const range = [level, level += monthly(amount)];
        return amount ? range : null;
    });
}

// One row per option, datasets in config.js order: inner bar (disposable, then costs), outer bar (received).
function optionBars(scenarios, baseline) {
    const rows = scenarios.map(s => [
        ...ranges([s.disposable, ...COSTS.map(part => -s[part])]),
        ...ranges(RECEIVED.map(part => s[part])),
    ]);
    const gain = value => (value >= 0 ? '+' : '') + formatCurrency(value);
    return {
        labels: scenarios.map((s, i) => [
            s.name,
            formatCurrency(monthly(s.disposable)) + (i > 0 ? ` (${gain(monthly(s.disposable - baseline))})` : ''),
        ]),
        datasets: rows[0].map((_, d) => rows.map(row => row[d])),
    };
}

function compute(params) {
    const result = compareMobility(params);
    const { scenarios } = result;
    const baseline = scenarios[0].disposable;
    const best = scenarios.reduce((a, b) => (b.disposable > a.disposable ? b : a));

    return {
        breakdown: {
            ...optionBars(scenarios, baseline),
            note: `Best option: ${best.name} (+${Math.round(monthly(best.disposable - baseline))} €/month vs. baseline). `
                + `Outer bar: what you receive; inner bar: what is left once mobility is paid. `
                + 'Simplified Belgian rules, see belgian-tax.js.',
            summary: {
                columns: ['Option', 'Net salary', 'Extra net', 'Tax-free', 'Own mobility', 'Public transport', 'Fuel', 'Car tax', 'Contribution', 'Disposable / month', 'vs. baseline', 'Gain / budget'],
                rows: scenarios.map((s, i) => [
                    s.name,
                    ...[...RECEIVED, ...COSTS].map(part => monthly(s[part])),
                    monthly(s.disposable),
                    monthly(s.disposable - baseline),
                    !BUDGET_OPTIONS.includes(s.name) || !params.carBudget ? '—' : formatPercent((s.disposable - baseline) / params.carBudget),
                ]),
            },
            details: {
                columns: ['', ...SCENARIOS],
                sections: [{
                    title: 'Salary behind each option (per year)',
                    rows: [
                        ['Gross', ...scenarios.map(s => s.salary.gross)],
                        ['Employee social security', ...scenarios.map(s => -s.salary.socialSecurity)],
                        ['Taxable car benefit', ...scenarios.map(s => s.benefit)],
                        ['Taxable income', ...scenarios.map(s => s.salary.taxable)],
                        ['Income tax (incl. municipal)', ...scenarios.map(s => -s.salary.tax)],
                        ['Net after car tax', ...scenarios.map(s => s.salary.net)],
                        ['Pillar 3 (before 38.07% contribution)', ...scenarios.map((_, i) => (i === scenarios.length - 1 ? result.pillar3 : 0))],
                    ],
                }, {
                    title: 'Monthly gain vs. baseline, by gross monthly salary',
                    rows: sweepGross(params).map(({ gross, gains }) => [formatCurrency(gross), ...gains]),
                }],
            },
        },
    };
}

export const { init } = dashboardModule({ id: 'salary', parameterConfig, charts, compute });
