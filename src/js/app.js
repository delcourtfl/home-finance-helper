const modules = {
    'buy-vs-rent': () => import('./buy-vs-rent/index.js'),
    'salary': () => import('./salary/index.js'),
    'savings': () => import('./savings/index.js'),
    'household-tax': () => import('./household-tax/index.js'),
};
let errorTimeout;

const sections = document.querySelectorAll('section[id]');
const selector = document.getElementById('selector');

async function activateModule(name) {
    if (!modules[name]) name = selector.options[0].value;
    selector.value = name;
    sections.forEach(section => {
        section.hidden = section.id !== name;
    });
    try {
        const { init } = await modules[name]();
        await init();
    } catch (error) {
        console.error(error);
        showError(error.message);
    }
}

function showError(message) {
    const banner = document.getElementById('errorBanner');
    banner.textContent = '❌ ' + message;
    banner.classList.add('show');
    clearTimeout(errorTimeout);
    errorTimeout = setTimeout(() => banner.classList.remove('show'), 4000);
}

function hideError() {
    clearTimeout(errorTimeout);
    document.getElementById('errorBanner').classList.remove('show');
}

// The URL hash keeps the selected dashboard (bookmarkable, survives reload).
selector.addEventListener('change', () => {
    location.hash = selector.value;
});
window.addEventListener('hashchange', () => activateModule(location.hash.slice(1)));

document.addEventListener('module-error', event => showError(event.detail));
document.addEventListener('module-success', hideError);

activateModule(location.hash.slice(1));
