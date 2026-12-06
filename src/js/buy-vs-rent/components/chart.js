import { BaseComponent } from '../../base-component.js';
import { graphConfig } from '../config.js';
import { formatCurrency } from '../calculations/utils.js';


class BenchChart extends BaseComponent {
    TEMPLATE_PATH = './src/templates/base-chart.html';

    async onConnect() {
        await super.onConnect();

        // Wait for config panel initialization
        const configPanel = this.parentElement.querySelector("config-panel");
        await configPanel.ready;

        const {
            details,
            summary,
            chart
        } = graphConfig;

        this.details = details;
        this.summary = summary;

        this.initializeChart(chart);

        configPanel.dispatchParametersChange();
    }

    initializeChart(chartConfig) {
        const canvas = this.querySelector('canvas');

        const style = getComputedStyle(document.body);
        Chart.defaults.font.family = style.fontFamily;
        Chart.defaults.font.size = parseFloat(style.fontSize) * 0.8;
        Chart.defaults.color = style.color;

        this.chart = new Chart(canvas, chartConfig);
    }

    update(years, scenarios) {
        if (!this.chart) return;

        this.scenarios = scenarios;

        this.chart.data.labels = years;
        this.chart.data.datasets.forEach((dataset, index) => {
            dataset.data = scenarios.map(
                year => year[index].net
            );
        });


        this.createDetailsTable(years, scenarios);
        this.createSummaryTable(scenarios);

        this.chart.update();
    }

    createDetailsTable(years, scenarios) {
        const thead = this.querySelector("#details-table thead");
        const tbody = this.querySelector("#details-table tbody");

        thead.replaceChildren();
        tbody.replaceChildren();

        // Group header
        const groupRow = document.createElement("tr");
        this.details.groups.forEach(group => {
            const th = document.createElement("th");
            th.textContent = group.label;
            th.colSpan = group.columns;
            groupRow.append(th);
        });
        thead.append(groupRow);

        // Column header
        const headerRow = document.createElement("tr");
        this.details.columns.forEach(name => {
            const th = document.createElement("th");
            th.textContent = name;
            headerRow.append(th);
        });
        thead.append(headerRow);

        // Scenario data
        const names = this.chart.data.datasets.map(
            dataset => dataset.label
        );

        names.forEach((name, scenarioIndex) => {
            // Scenario heading
            const heading = document.createElement("tr");
            const th = document.createElement("th");

            th.colSpan = this.details.columns.length;
            th.textContent = name;

            heading.className = "scenario-header";
            heading.append(th);
            tbody.append(heading);

            // Yearly rows
            scenarios.forEach((yearData, yearIndex) => {
                const d = yearData[scenarioIndex];

                const row = document.createElement("tr");

                [
                    years[yearIndex],
                    formatCurrency(d.net),
                    formatCurrency(d.portfolio),
                    formatCurrency(d.house),
                    formatCurrency(d.rent),
                    formatCurrency(d.loan),
                    formatCurrency(d.interest),
                    formatCurrency(d.principal),
                ].forEach(value => {
                    const td = document.createElement("td");
                    td.textContent = value;
                    row.append(td);
                });

                tbody.append(row);
            });
        });
    }

    createSummaryTable(scenarios) {
        const thead = this.querySelector("#summary-table thead");
        const tbody = this.querySelector("#summary-table tbody");

        thead.replaceChildren();
        tbody.replaceChildren();

        // Header
        const headerRow = document.createElement("tr");

        this.summary.columns.forEach(name => {
            const th = document.createElement("th");
            th.textContent = name;
            headerRow.append(th);
        });

        thead.append(headerRow);

        // Last year of each scenario
        const names = this.chart.data.datasets.map(
            dataset => dataset.label
        );

        names.forEach((name, scenarioIndex) => {
            const lastYear = scenarios[scenarios.length - 1];
            const d = lastYear?.[scenarioIndex];

            if (!d) return;

            const row = document.createElement("tr");

            const td = document.createElement("td");
            td.textContent = name;
            row.append(td);

            [
                formatCurrency(d.net),
                formatCurrency(d.portfolio),
                formatCurrency(d.house),
                formatCurrency(d.rent),
                formatCurrency(d.loan),
                formatCurrency(d.interest),
                formatCurrency(d.principal),
            ].forEach(value => {
                const td = document.createElement("td");
                td.textContent = value;
                row.append(td);
            });

            tbody.append(row);
        });
    }
    disconnectedCallback() {
        this.chart?.destroy();
        this.chart = null;
    }
}

customElements.define('bench-chart', BenchChart);
