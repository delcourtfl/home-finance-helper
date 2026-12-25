import { dashboardModule } from '../core/dashboard.js';
import { calculateComparison } from './calculations/comparison.js';
import { charts, parameterConfig } from './config.js';

const SCENARIOS = charts.netWorth.data.datasets.map(dataset => dataset.label);

function compute(params) {
    const { chartData } = calculateComparison(params);
    const years = chartData.map(item => item.year);
    const cells = d => [d.net, d.portfolio, d.house, d.rent, d.loan, d.interest, d.principal];
    const last = chartData.at(-1).scenarios;

    return {
        netWorth: {
            labels: years,
            datasets: SCENARIOS.map((_, i) => chartData.map(item => item.scenarios[i].net)),
            summary: {
                columns: ['', 'Net Worth', 'Portfolio', 'House', 'Rent', 'Loan', 'Interest', 'Principal'],
                rows: SCENARIOS.map((name, i) => [name, ...cells(last[i])]),
            },
            details: {
                groups: [
                    { label: '', columns: 1 },
                    { label: 'Assets', columns: 3 },
                    { label: 'Expenses', columns: 1 },
                    { label: 'Loan', columns: 3 },
                ],
                columns: ['Year', 'Net Worth', 'Portfolio', 'House', 'Rent', 'Remaining', 'Interest', 'Principal'],
                sections: SCENARIOS.map((title, i) => ({
                    title,
                    rows: chartData.map(item => [String(item.year), ...cells(item.scenarios[i])]),
                })),
            },
        },
    };
}

export const { init } = dashboardModule({ id: 'buy-vs-rent', parameterConfig, charts, compute });
