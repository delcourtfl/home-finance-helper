// Per-viewer persistence of parameter values; storage may be unavailable.
const PREFIX = 'home-finance-helper:';

export function load(key) {
    try {
        return JSON.parse(localStorage.getItem(PREFIX + key));
    } catch {
        return null;
    }
}

export function save(key, value) {
    try {
        localStorage.setItem(PREFIX + key, JSON.stringify(value));
    } catch {
        // Ignore (private mode, quota, ...).
    }
}
