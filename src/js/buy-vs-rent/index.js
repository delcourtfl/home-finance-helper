// js/buy-vs-rent/index.js
import './components/chart.js';
import './components/config-panel.js';
import { calculateComparison } from './calculations/comparison.js';

export async function init() {
    const panel = document.querySelector('config-panel');
    const chart = document.querySelector('bench-chart');

    function handleParametersChange(event) {
        const params = event.detail;
        try {
            const comparison = calculateComparison(params);

            const data = comparison.chartData;
            chart.update(
                data.map(item => item.year),
                data.map(item => item.scenarios),
            );
            panel.dispatchEvent(new CustomEvent('module-success'));
        } catch (error) {
            panel.dispatchEvent(new CustomEvent('module-error', {
                detail: error.message
            }));
        }
    }

    panel.addEventListener('parameters-change', handleParametersChange);
    return {
        destroy() {
            panel.removeEventListener('parameters-change', handleParametersChange);
        }
    };
};
