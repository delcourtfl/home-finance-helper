// Compare ways to receive a mobility budget: nothing, public transport, gross cash, company car, mobility budget.
import { raiseError } from '../../core/finance-math.js';
import { TAX_RULES, computeNetSalary, companyCarBenefit } from './belgian-tax.js';

export const SCENARIOS = ['Baseline', 'Public transport', 'Cash raise', 'Company car', 'Mobility budget'];

// Tax due on the benefit in kind of a company car, on top of the `base` salary.
function carTax(base, { catalogValue, co2, contribution = 0 }, { referenceCo2, carAge, municipalTax }) {
    const benefit = Math.max(0, companyCarBenefit({ catalogValue, co2, referenceCo2, ageYears: carAge }) - contribution);
    const withCar = computeNetSalary(base.gross, { municipalTax, benefitInKind: benefit });
    return { benefit, tax: withCar.tax - base.tax, salary: withCar };
}

/**
 * All amounts annual. Each scenario returns its components (negative = cost) and `disposable`,
 * i.e. money left after paying for your mobility, plus the `salary` (gross to net) and car `benefit` behind it.
 */
export function compareMobility(params) {
    const {
        grossMonthly, monthsPerYear, municipalTax, employerCharges,
        carBudget, catalogValue, co2, personalContribution,
        pillar1Tco, pillar1Catalog, pillar1Co2, pillar2,
        ownMobilityCost, publicTransport, transportReimbursement, budgetTransport,
        fuelCard, carFuel, grossSacrifice,
    } = params;

    const baseGross = grossMonthly * monthsPerYear;
    const base = computeNetSalary(baseGross, { municipalTax });
    // Salary left when part of the gross is given up for the company car or mobility budget.
    const sacrifice = Math.min(baseGross, grossSacrifice * monthsPerYear);
    const reduced = computeNetSalary(baseGross - sacrifice, { municipalTax });
    // Fuel of a company (or pillar 1) car; the benefit in kind is the same with or without a fuel card.
    const fuel = fuelCard ? 0 : -carFuel;

    const make = (name, parts, { salary = base, benefit = 0 } = {}) => {
        const all = { netSalary: base.net, extraNet: 0, taxFree: 0, carTax: 0, contribution: 0, ownMobility: 0, transport: 0, fuel: 0, ...parts };
        return { name, salary, benefit, ...all, disposable: Object.values(all).reduce((a, b) => a + b, 0) };
    };

    // 1. No benefit at all, you pay your own mobility.
    const baseline = make('Baseline', { ownMobility: -ownMobilityCost });

    // 2. Public transport paid from your net salary; the employer's share of the pass is tax-free.
    const transit = make('Public transport', { transport: -publicTransport * (1 - transportReimbursement / 100) });

    // 3. Budget converted to gross salary (employer cost neutral). Gross you would give up is money
    // you already have, so only the rest of the budget is a raise.
    const raise = Math.max(0, carBudget / (1 + employerCharges / 100) - sacrifice);
    const raised = computeNetSalary(baseGross + raise, { municipalTax });
    const cash = make('Cash raise', { extraNet: raised.net - base.net, ownMobility: -ownMobilityCost }, { salary: raised });

    // 4. Company car: pay the tax on the benefit + personal contribution, and the fuel without a fuel card.
    const contribution = personalContribution * 12;
    const car = carTax(reduced, { catalogValue, co2, contribution }, params);
    const companyCar = make('Company car', { netSalary: reduced.net, fuel, carTax: -car.tax, contribution: -contribution }, car);

    // 5. Mobility budget: pillar 1 (greener car), pillar 2 (tax-free), pillar 3 (cash, 38.07%).
    // Without a car, travel costs are paid in full (no separate reimbursement): pillar 2 is there to cover them.
    const pillar3 = carBudget - pillar1Tco - pillar2;
    if (pillar3 < 0) {
        raiseError('Mobility budget pillars 1 + 2 exceed the total budget.');
    }
    const hasCar = pillar1Tco > 0;
    const greenCar = hasCar ? carTax(reduced, { catalogValue: pillar1Catalog, co2: pillar1Co2 }, params) : null;
    const mobility = make('Mobility budget', {
        netSalary: reduced.net,
        fuel: hasCar ? fuel : 0,
        extraNet: pillar3 * (1 - TAX_RULES.mobilityPillar3Contribution / 100),
        taxFree: pillar2,
        carTax: hasCar ? -greenCar.tax : 0,
        ownMobility: hasCar || budgetTransport ? 0 : -ownMobilityCost,
        transport: !hasCar && budgetTransport ? -publicTransport : 0,
    }, greenCar ?? { salary: reduced });

    return {
        pillar3,
        scenarios: [baseline, transit, cash, companyCar, mobility],
    };
}

// Monthly disposable gain over the baseline, for a range of gross monthly salaries.
export function sweepGross(params) {
    const points = [];
    for (let gross = 2_000; gross <= 10_000; gross += 1_000) {
        const { scenarios } = compareMobility({ ...params, grossMonthly: gross });
        const baseline = scenarios[0].disposable;
        points.push({
            gross,
            gains: scenarios.map(s => (s.disposable - baseline) / 12),
        });
    }
    return points;
}
