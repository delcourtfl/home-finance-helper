import { dashboardModule } from '../core/dashboard.js';
import { formatPercent } from '../core/format.js';
import { ACCOUNTS, compareSavings, equivalentRate } from './calculations/savings.js';
import { charts, parameterConfig } from './config.js';

function compute(params) {
    const history = compareSavings(params);
    const key = params.realValues ? 'real' : 'nominal';
    const last = history.at(-1);

    return {
        growth: {
            labels: history.map(h => h.year),
            datasets: [
                ...ACCOUNTS.map((_, i) => history.map(h => h.accounts[i][key])),
                history.map(h => h.contributed),
            ],
            note: 'Belgian taxation, simplified: regulated savings 15% above exemption, term/bonds 30%, '
                + 'ETF: TOB + 10% capital gains tax above the yearly exemption, pension savings: 8% anticipatory tax, '
                + 'tax refund reinvested in the ETF.',
            summary: {
                columns: ['Account', 'Net value', "In today's €", 'Own money in', 'Net gain', 'Taxes & fees', 'Net yearly return'],
                rows: ACCOUNTS.map((name, i) => {
                    const a = last.accounts[i];
                    return [
                        name,
                        a.nominal,
                        a.real,
                        a.contributed,
                        a.nominal - a.contributed,
                        a.taxes,
                        formatPercent(equivalentRate({ ...params, finalValue: a.nominal }) / 100),
                    ];
                }),
            },
            details: {
                columns: ['Year', 'Contributed', ...ACCOUNTS],
                sections: [{
                    title: params.realValues ? "Net value in today's euros" : 'Net value',
                    rows: history.map(h => [String(h.year), h.contributed, ...h.accounts.map(a => a[key])]),
                }],
            },
        },
    };
}

export const { init } = dashboardModule({ id: 'savings', parameterConfig, charts, compute });
