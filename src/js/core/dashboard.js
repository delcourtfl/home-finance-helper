// Wires a <base-config-panel> to the <base-chart>s of a dashboard section.
// `compute(params)` returns { [chartName]: view } where view is what FinanceChart.update expects.
import './components/base-config-panel.js';
import './components/base-chart.js';

export function dashboardModule({ id, parameterConfig, charts, compute }) {
    const section = document.getElementById(id);
    const panel = section.querySelector('base-config-panel');
    const chartElement = name => section.querySelector(`base-chart[name="${name}"]`);
    let ready = null;

    async function setup() {
        await Promise.all([
            panel.setup(parameterConfig, id),
            ...Object.entries(charts).map(([name, config]) => chartElement(name).setup(config)),
        ]);
        panel.addEventListener('parameters-change', event => refresh(event.detail));
    }

    function refresh(params) {
        try {
            for (const [name, view] of Object.entries(compute(params))) {
                chartElement(name).update(view);
            }
            panel.dispatchEvent(new CustomEvent('module-success', { bubbles: true }));
        } catch (error) {
            console.error(error);
            panel.dispatchEvent(new CustomEvent('module-error', { bubbles: true, detail: error.message }));
        }
    }

    return {
        // Called on every activation: the dashboard is only built the first time.
        async init() {
            ready ??= setup();
            await ready;
            panel.dispatchParametersChange();
        },
    };
}
