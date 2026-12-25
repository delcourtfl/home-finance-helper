const userLang = globalThis.navigator?.languages?.[0] || globalThis.navigator?.language || 'en-BE';

const currency = new Intl.NumberFormat(userLang, {
    style: 'currency',
    currency: 'EUR',
    maximumFractionDigits: 0,
});

const percent = new Intl.NumberFormat(userLang, {
    style: 'percent',
    maximumFractionDigits: 1,
});

export function formatCurrency(value) {
    // Round first so tiny negatives do not show as "-€0".
    return currency.format(Math.round(value) || 0);
}

export function formatPercent(fraction) {
    return percent.format(fraction);
}

export function formatCell(value) {
    return typeof value === 'number' ? formatCurrency(value) : String(value ?? '');
}
