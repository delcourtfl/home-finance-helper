import { formatCurrency } from './format.js';

export const COLORS = {
    green: '#16a34a',
    blue: '#2563eb',
    red: '#dc2626',
    orange: '#ea580c',
    purple: '#9333ea',
    teal: '#0d9488',
    grey: '#6b7280',
    yellow: '#ca8a04',
};

export function withAlpha(hex, alpha) {
    const n = parseInt(hex.slice(1), 16);
    return `rgba(${n >> 16}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
}

// Shared Chart.js options: euro axis + tooltip, bottom legend, title.
export function baseOptions(title, { stacked = false, xTitle, yTitle } = {}) {
    return {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { intersect: false, mode: 'index' },
        plugins: {
            legend: { position: 'bottom' },
            title: { display: true, text: title, padding: { top: 10, bottom: 10 } },
            tooltip: {
                callbacks: {
                    label: ctx => `${ctx.dataset.label}: ${formatCurrency(ctx.parsed.y)}`,
                },
            },
        },
        scales: {
            x: { stacked, title: { display: Boolean(xTitle), text: xTitle } },
            y: {
                stacked,
                title: { display: Boolean(yTitle), text: yTitle },
                ticks: { callback: value => formatCurrency(value) },
            },
        },
    };
}

export function lineDataset(label, color, options = {}) {
    return { label, data: [], borderColor: color, backgroundColor: color, tension: 0.2, pointRadius: 0, ...options };
}

export function barDataset(label, color) {
    return { type: 'bar', label, data: [], backgroundColor: withAlpha(color, 0.75), borderColor: color, stack: 'value' };
}

// Every bar floats between [start, end]. `grouped: false` centers the bars of all datasets on their row.
export function floatingBarDataset(label, color, options = {}) {
    return { ...barDataset(label, color), grouped: false, minBarLength: 3, ...options };
}

// Thinner bar drawn inside a floating bar; list these datasets first, as the first ones are drawn on top.
export function innerBarDataset(label, color, options = {}) {
    return { ...floatingBarDataset(label, color), backgroundColor: color, barPercentage: 0.45, ...options };
}

// Horizontal floating bars; `rate` (%) on a dataset adds the tax to its tooltip.
export function floatingBarOptions(title) {
    const options = baseOptions(title);
    const { x: category, y: amount } = options.scales;
    return {
        ...options,
        indexAxis: 'y',
        interaction: { intersect: false, mode: 'index', axis: 'y' },
        plugins: {
            ...options.plugins,
            tooltip: {
                filter: ctx => Boolean(ctx.raw),
                callbacks: {
                    // Labels are [name, amount]; the amount is already in the tooltip body.
                    title: ([ctx]) => (ctx ? String(ctx.label).split(',')[0] : ''),
                    label: ({ dataset, raw: [start, end] }) => `${dataset.label}: ${formatCurrency(end - start)}`
                        + (dataset.rate ? ` → ${formatCurrency((end - start) * dataset.rate / 100)} tax` : ''),
                },
            },
        },
        scales: { x: { ...amount, beginAtZero: true }, y: { ...category, ticks: { autoSkip: false } } },
    };
}
