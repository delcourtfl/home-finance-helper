import { dashboardModule } from '../core/dashboard.js';
import { formatCurrency, formatPercent } from '../core/format.js';
import { TAX_RULES } from '../salary/calculations/belgian-tax.js';
import { computeHouseholdTax } from './calculations/household-tax.js';
import { charts, parameterConfig } from './config.js';

const REDUCTIONS = {
    pension: 'Pension savings',
    longTerm: 'Long-term savings',
    childcare: 'Childcare',
    serviceVouchers: 'Service vouchers',
    donations: 'Donations',
};
// Dataset order in config.js: tax-free part, one per tax bracket, then the waterfall bars.
const TAX_FREE = 0;
const FIRST_BRACKET = 1;
const [INCOME, UNTAXED, TAX, SAVED, NET] = [0, 1, 2, 3, 4].map(i => FIRST_BRACKET + TAX_RULES.brackets.length + i);

const partnerName = (result, index) => (result.single ? 'Single person' : `Partner ${index + 1}`);

// Table row: [name, partner 1, partner 2, household].
function partnerRow({ partners: [p1, p2] }, name, fn, total = true) {
    const values = [fn(p1), p2 ? fn(p2) : '—'];
    return [name, ...values, total ? values.reduce((a, v) => a + (typeof v === 'number' ? v : 0), 0) : '—'];
}

function partnerRows(result) {
    const row = (...args) => partnerRow(result, ...args);
    return [
        row('Gross salary', p => p.gross),
        row('Benefits in kind', p => p.benefit),
        row('Non-taxed income', p => p.untaxed),
        row('Employee social security', p => -p.socialSecurity),
        row('Net professional income', p => p.professional),
        row('Marital quotient', p => p.maritalQuotient),
        row('Taxable income', p => p.taxable),
        row('Tax-free allowance', p => p.allowance),
        row('Tax after allowance', p => p.basicTax),
        ...Object.entries(REDUCTIONS).map(
            ([key, name]) => row(`Reduction: ${name.toLowerCase()}`, p => -p.reductionsByType[key])
        ),
        row('Federal tax', p => p.federalTax),
        row('Municipal tax', p => p.municipalTax),
        row('Marginal rate (incl. municipal)', p => formatPercent(p.marginalRate), false),
        ['Special social security', '', '', result.specialSS],
        ['Investment income tax', '', '', result.investmentTax],
        ['Total tax', '', '', result.totalTax],
    ];
}

function bracketRows(result, key) {
    const range = ({ from, upTo }) => (upTo === Infinity
        ? `above ${formatCurrency(from)}`
        : `${formatCurrency(from)} – ${formatCurrency(upTo)}`);
    return result.partners[0].brackets.map((bracket, i) => partnerRow(
        result, `${formatPercent(bracket.rate / 100)} (${range(bracket)})`, p => p.brackets[i][key]
    ));
}

// Taxable income of a partner as consecutive segments.
function taxableSegments(partner) {
    let level = 0;
    return [partner.taxFree, ...partner.brackets.map(b => b.income)].map((amount, i) => {
        const range = [level, level += amount];
        return { dataset: TAX_FREE + i, range: amount > 0 ? range : null };
    });
}

// Income bar from 0, with the non-taxed part at its end.
function incomeSegments(taxed, untaxed) {
    return [
        { dataset: INCOME, range: taxed > 0 ? [0, taxed] : null },
        { dataset: UNTAXED, range: untaxed > 0 ? [taxed, taxed + untaxed] : null },
    ];
}

// Each partner's salary (with its taxable part inside), then the steps from combined gross to net.
// Reductions also lower the municipal tax, which is a % of the federal tax.
function waterfall(result, reductionFactor) {
    const steps = [
        ['Social security', TAX, -result.socialSecurity],
        ['Income tax before reductions', TAX, -(result.incomeTax + result.reductions * reductionFactor)],
        ...Object.entries(REDUCTIONS).map(([key, name]) => [name, SAVED, result.reductionsByType[key] * reductionFactor]),
        ['Special social security', TAX, -result.specialSS],
        ['Investment income tax', TAX, -result.investmentTax],
    ].filter(([, , amount]) => Math.abs(amount) >= 0.5);

    let level = result.income;
    const bars = [
        ...result.partners.map((partner, i) => ({
            label: [
                partnerName(result, i),
                `${formatCurrency(partner.gross + partner.untaxed)} (taxable ${formatCurrency(partner.taxable)})`,
            ],
            segments: [
                ...taxableSegments(partner),
                ...incomeSegments(partner.gross, partner.untaxed),
            ],
        })),
        {
            label: ['Combined gross income', formatCurrency(result.income)],
            segments: incomeSegments(result.income - result.untaxed, result.untaxed),
        },
        ...steps.map(([name, dataset, amount]) => ({
            label: [name, (amount > 0 ? '+' : '') + formatCurrency(amount)],
            segments: [{ dataset, range: [level, level += amount] }],
        })),
        { label: ['Net income', formatCurrency(result.net)], segments: [{ dataset: NET, range: [0, result.net] }] },
    ];
    return {
        labels: bars.map(({ label }) => label),
        datasets: charts.taxes.data.datasets.map((_, d) => bars.map(
            ({ segments }) => segments.find(({ dataset }) => dataset === d)?.range ?? null
        )),
    };
}

function compute(params) {
    const result = computeHouseholdTax(params);
    const reductionFactor = 1 + params.municipalTax / 100;

    const notes = [];
    if (result.refund !== null) {
        notes.push(result.refund >= 0
            ? `Expected refund ≈ ${formatCurrency(result.refund)}.`
            : `Expected extra to pay ≈ ${formatCurrency(-result.refund)}.`);
    }
    notes.push('The inner bar is the taxable income, split by tax bracket; the tax-free allowance uses up the lowest brackets first. '
        + 'Combined gross income includes dividends, savings interest and non-taxed income. Tax savings include the municipal tax avoided. '
        + 'Simplified Belgian rules (income 2025), see household-tax.js.');

    return {
        taxes: {
            ...waterfall(result, reductionFactor),
            note: notes.join(' '),
            summary: {
                columns: ['Gross / year', 'Net / month', 'Net / year', 'Total tax', 'Saved by reductions', 'Taxable income', 'Tax / gross salary'],
                rows: [[
                    result.income,
                    result.net / 12,
                    result.net,
                    result.totalTax,
                    result.reductions * reductionFactor,
                    result.taxable,
                    formatPercent(result.effectiveRate),
                ]],
            },
            details: {
                columns: ['', 'Partner 1', 'Partner 2', 'Household'],
                sections: [{
                    title: result.single ? 'Single person' : 'Per partner',
                    rows: partnerRows(result),
                }, {
                    title: 'Taxable income per tax bracket',
                    rows: [partnerRow(result, 'Tax-free', p => p.taxFree), ...bracketRows(result, 'income')],
                }, {
                    title: 'Tax per tax bracket (federal, before reductions)',
                    rows: bracketRows(result, 'tax'),
                }],
            },
        },
    };
}

export const { init } = dashboardModule({ id: 'household-tax', parameterConfig, charts, compute });
