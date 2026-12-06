const modules = {
    'buy-vs-rent': () => import('./buy-vs-rent/index.js'),
    'todo': () => {},
};
const moduleImports = new Map();
let activeModule = null;

const sections = document.querySelectorAll('section[id]');
const selector = document.getElementById('selector');

let errorTimeout;

async function loadModule(name) {
    if (!moduleImports.has(name)) {
        moduleImports.set(name, modules[name]());
    }
    return moduleImports.get(name);
}

async function activateModule(name) {
    try {
        activeModule?.destroy();
        const module = await loadModule(name);
        activeModule = await module?.init();
    } catch (error) {
        console.error(error);
        showError(error.message);
    }
}

function showError(message) {
    const banner = document.getElementById("errorBanner");

    banner.textContent = "❌ " + message;
    banner.classList.add("show");

    clearTimeout(errorTimeout);

    errorTimeout = setTimeout(() => {
        banner.classList.remove("show");
    }, 4000);
}

function hideError() {
    clearTimeout(errorTimeout);
    document.getElementById("errorBanner").classList.remove("show");
}

selector.addEventListener('change', event => {
    const name = selector.value;
    activateModule(selector.value);
    sections.forEach(section => {
        section.hidden = section.id !== name;
    });
});

document.addEventListener('module-error', event => {
    showError(event.detail);
});

document.addEventListener('module-success', hideError);

document.addEventListener('DOMContentLoaded', () => {
    selector.dispatchEvent(new CustomEvent('change'));
});
