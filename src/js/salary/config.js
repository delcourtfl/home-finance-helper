import { COLORS, floatingBarDataset, floatingBarOptions, innerBarDataset } from '../core/chart-options.js';

export const charts = {
    breakdown: {
        type: 'bar',
        data: {
            labels: [],
            // Inner bar: where the money goes. Outer bar: what you receive. Same total length.
            datasets: [
                innerBarDataset('Disposable', COLORS.green),
                innerBarDataset('Own mobility cost', COLORS.purple),
                innerBarDataset('Public transport', COLORS.yellow),
                innerBarDataset('Fuel paid yourself', '#f9a8d4'),
                innerBarDataset('Tax on car benefit', COLORS.red),
                innerBarDataset('Personal contribution', COLORS.orange),
                floatingBarDataset('Net salary', COLORS.blue),
                floatingBarDataset('Extra net cash', COLORS.teal),
                floatingBarDataset('Tax-free (pillar 2)', COLORS.grey),
            ],
        },
        options: floatingBarOptions('What you receive and what is left after mobility (per month)'),
    },
};

export const parameterConfig = {
    groups: [
        {
            label: '💶 Salary',
            parameters: [
                { id: 'grossMonthly', label: 'Gross monthly (€)', value: 4000, type: 'low_euro', min: 1500, max: 15000, step: 50 },
                { id: 'ownMobilityCost', label: 'Own mobility cost (€/yr)', value: 4500, type: 'low_euro', min: 0, max: 20000, step: 100,
                    help: 'What you pay yourself for mobility without company car or public transport (own car, fuel, insurance...)' },
                { id: 'publicTransport', label: 'Public transport (€/yr)', value: 1200, type: 'low_euro', min: 0, max: 10000, step: 50,
                    help: 'Full price of your train / tram / bus passes' },
                { id: 'transportReimbursement', label: 'Paid by employer (%)', value: 70, type: 'percentage', min: 0, max: 100, step: 5,
                    help: 'Share of the passes reimbursed without a mobility budget, tax-free. Set 0 if you pay everything' },
                { id: 'grossSacrifice', label: 'Gross given up (€/month)', value: 0, type: 'low_euro', min: 0, max: 1500, step: 10,
                    help: 'Gross salary exchanged for the company car or mobility budget. 0 = it comes on top of your salary' },
            ],
        },
        {
            label: '🚗 Company car',
            parameters: [
                { id: 'carBudget', label: 'Car budget / TCO (€/yr)', value: 9000, type: 'low_euro', min: 0, max: 25000, step: 100,
                    help: 'Annual cost of the car for the employer = mobility budget amount' },
                { id: 'catalogValue', label: 'Catalog value (€)', value: 45000, type: 'euro', min: 10000, max: 150000, step: 1000 },
                { id: 'co2', label: 'CO₂ (g/km, 0 = EV)', value: 0, type: 'year', min: 0, max: 250, step: 1 },
                { id: 'personalContribution', label: 'Personal contribution (€/month)', value: 0, type: 'low_euro', min: 0, max: 500, step: 10 },
                { id: 'fuelCard', label: 'Fuel paid by employer', value: true, type: 'toggle',
                    help: 'Fuel or charging card, for the company car or the pillar 1 car' },
                { id: 'carFuel', label: 'Fuel / charging (€/yr)', value: 1500, type: 'low_euro', min: 0, max: 10000, step: 50,
                    help: 'Only counted when the employer does not pay it' },
            ],
        },
        {
            label: '🚲 Mobility budget',
            parameters: [
                { id: 'pillar1Tco', label: 'Pillar 1 car TCO (€/yr)', value: 0, type: 'low_euro', min: 0, max: 25000, step: 100,
                    help: '0 = no car in the mobility budget' },
                { id: 'pillar1Catalog', label: 'Pillar 1 catalog value (€)', value: 30000, type: 'euro', min: 10000, max: 150000, step: 1000 },
                { id: 'pillar1Co2', label: 'Pillar 1 CO₂ (g/km)', value: 0, type: 'year', min: 0, max: 250, step: 1 },
                { id: 'pillar2', label: 'Pillar 2 tax-free (€/yr)', value: 3000, type: 'low_euro', min: 0, max: 25000, step: 100,
                    help: 'Sustainable mobility, rent or mortgage repayment, bike...' },
                { id: 'budgetTransport', label: 'Travel by public transport', value: true, type: 'toggle',
                    help: 'Without a pillar 1 car: pay the public transport price instead of your own mobility cost' },
            ],
        },
    ],
    extra: [
        { id: 'monthsPerYear', label: 'Months paid / year', value: 13.92, type: 'year', min: 12, max: 14, step: 0.01,
            help: '12 + 13th month + double holiday pay' },
        { id: 'municipalTax', label: 'Municipal tax (%)', value: 7, type: 'low_percentage', min: 0, max: 9, step: 0.1 },
        { id: 'employerCharges', label: 'Employer social charges (%)', value: 27, type: 'percentage', min: 0, max: 40, step: 0.5 },
        { id: 'referenceCo2', label: 'Reference CO₂ (g/km)', value: 75, type: 'year', min: 0, max: 150, step: 1 },
        { id: 'carAge', label: 'Car age (years)', value: 0, type: 'year', min: 0, max: 10, step: 1 },
    ],
};
