export const graphConfig = {
    details: {
        groups: [
            { label: '', columns: 1 },
            { label: 'Assets', columns: 3 },
            { label: 'Expenses', columns: 1 },
            { label: 'Loan', columns: 3 }
        ],

        columns: [
            'Year',
            'Net Worth',
            'Portfolio',
            'House',
            'Rent',
            'Remaining',
            'Interest',
            'Principal'
        ]
    },

    summary: {
        columns: [
            '',
            'Net Worth',
            'Portfolio',
            'House',
            'Rent',
            'Loan',
            'Interest',
            'Principal'
        ]
    },

    chart: {
        type: 'line',
        data: {
            labels: [],
            datasets: [
                {
                    label: 'Buyer',
                    data: [],
                    borderColor: '#16a34a',
                    backgroundColor: 'rgba(22, 163, 74, 0.1)',
                    tension: 0.3
                },
                {
                    label: 'Renter',
                    data: [],
                    borderColor: '#2563eb',
                    backgroundColor: 'rgba(37, 99, 235, 0.1)',
                    tension: 0.3
                },
                {
                    label: 'Timed',
                    data: [],
                    borderColor: '#fe2434',
                    backgroundColor: 'rgba(37, 99, 235, 0.1)',
                    tension: 0.3,
                    hidden: true
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: {
                intersect: false,
                mode: 'index'
            },
            plugins: {
                legend: {
                    position: 'bottom'
                },
                title: {
                    display: true,
                    text: 'Net worth comparison',
                    padding: {
                        top: 10,
                        bottom: 10
                    }
                }
            },
            scales: {
                y: {
                    ticks: {
                        callback: value =>
                            '€' + Number(value).toLocaleString('en-BE')
                    }
                }
            },
        },
    }
};

export const parameterConfig = {
    groups: [
        {
            id: 'property',
            label: '🏠 Property',
            parameters: [
                {
                    id: 'housePrice',
                    label: 'House price (€)',
                    value: 450000,
                    type: 'euro',
                    min: 50000,
                    max: 1000000,
                    step: 5000
                },
                {
                    id: 'houseAppreciation',
                    label: 'House appreciation (%)',
                    value: 2,
                    type: 'low_percentage',
                    min: -5,
                    max: 10,
                    step: 0.1
                }
            ]
        },
        {
            id: 'bank',
            label: '🏦 Mortgage',
            parameters: [
                {
                    id: 'loanAmount',
                    label: 'Loan amount (€)',
                    value: 300000,
                    type: 'euro',
                    min: 0,
                    max: 1000000,
                    step: 5000
                },
                {
                    id: 'annualRate',
                    label: 'Interest rate (%)',
                    value: 2,
                    type: 'low_percentage',
                    min: 0,
                    max: 10,
                    step: 0.1
                },
                {
                    id: 'durationYears',
                    label: 'Duration (years)',
                    value: 20,
                    type: 'year',
                    min: 5,
                    max: 40,
                    step: 1
                }
            ]
        },
        {
            id: 'rent',
            label: '🔑 Rental',
            parameters: [
                {
                    id: 'rent',
                    label: 'Monthly rent (€)',
                    value: 1100,
                    type: 'low_euro',
                    min: 0,
                    max: 5000,
                    step: 50
                },
                {
                    id: 'rentInflation',
                    label: 'Rent inflation (%)',
                    value: 1,
                    type: 'low_percentage',
                    min: -5,
                    max: 10,
                    step: 0.1
                }
            ]
        },
        {
            id: 'invest',
            label: '📈 Investment & market',
            parameters: [
                {
                    id: 'initialSavings',
                    label: 'Initial savings (€)',
                    value: 150000,
                    type: 'euro',
                    min: 0,
                    max: 1000000,
                    step: 5000
                },
                {
                    id: 'investmentReturn',
                    label: 'Investment return (%)',
                    value: 3,
                    type: 'low_percentage',
                    min: -10,
                    max: 20,
                    step: 0.1
                }
            ]
        }
    ],

    extra: [
        {
            id: 'maintenanceCosts',
            label: 'House maintenance costs (%)',
            value: 0,
            type: 'low_percentage',
            min: 0,
            max: 5,
            step: 0.1
        },
        {
            id: 'buyYear',
            label: 'Buying time (years)',
            value: 0,
            type: 'year',
            min: 0,
            max: 30,
            step: 1
        },
        {
            id: 'comparisonYears',
            label: 'Comparison period (years)',
            value: 20,
            type: 'year',
            min: 1,
            max: 50,
            step: 1
        },
        {
            // Pad the last row to 4 TDs.
        },
    ],

    ranges: {
        euro: {
            min: 0,
            step: 10_000,
            max: 1_500_000
        },
        low_euro: {
            min: 0,
            step: 100,
            max: 10_000
        },
        percentage: {
            min: 0,
            max: 100,
            step: 1
        },
        low_percentage: {
            min: 0,
            max: 30,
            step: 0.1
        },
        year: {
            min: 1,
            max: 100,
            step: 1
        },
    },
};
