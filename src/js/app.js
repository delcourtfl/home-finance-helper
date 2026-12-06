// import './components/chart.js';
// import './components/parameters.js';
import './buy-vs-rent/components/chart.js';
import './buy-vs-rent/components/config-panel.js';

import { calculateComparison } from './buy-vs-rent/calculations/comparison.js';

const panel = document.querySelector('config-panel');
const chart = document.querySelector('bench-chart');
const sections = document.querySelectorAll('section[id]');
const selector = document.getElementById('selector');

let errorTimeout;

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

panel.addEventListener('parameters-change', event => {
    const params = event.detail;
    try {
        const comparison = calculateComparison(params);

        const data = comparison.chartData;
        chart.update(
            data.map(item => item.year),
            data.map(item => item.scenarios),
        );
        hideError();
    } catch (error) {
        showError(error.message);
    }
});

selector.addEventListener('change', event => {
    sections.forEach(section => {
        section.hidden = true;
    });
    const activated = event.target.value;
    document.getElementById(activated).hidden = false;
});
