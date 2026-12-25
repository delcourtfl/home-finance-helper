import { BaseComponent } from '../base-component.js';
import { formatCell } from '../format.js';

/**
 * Generic chart + tables. Configure with `await chart.setup(config)` (a Chart.js config),
 * then call `update(view)` with:
 *   {
 *     labels: [...],
 *     datasets: [[...]],                  // data per dataset, same order as the Chart.js config
 *     note?: string,
 *     summary?: { columns: [...], rows: [[cell]] },
 *     details?: { groups?: [{ label, columns }], columns: [...], sections: [{ title, rows: [[cell]] }] },
 *   }
 * Number cells are formatted as currency, strings are shown as-is.
 */
class FinanceChart extends BaseComponent {
    TEMPLATE_PATH = './src/templates/base-chart.html';

    async setup(config) {
        await this.ready;

        const style = getComputedStyle(document.body);
        Chart.defaults.font.family = style.fontFamily;
        Chart.defaults.font.size = parseFloat(style.fontSize) * 0.8;
        Chart.defaults.color = style.color;

        this.chart = new Chart(this.querySelector('canvas'), config);
    }

    update({ labels, datasets, note, summary, details }) {
        this.chart.data.labels = labels;
        this.chart.data.datasets.forEach((dataset, index) => {
            dataset.data = datasets[index];
        });
        this.chart.update();

        const noteEl = this.querySelector('.chart-note');
        noteEl.hidden = !note;
        noteEl.textContent = note ?? '';

        this.renderSummary(summary);
        this.renderDetails(details);
    }

    renderSummary(summary) {
        const table = this.querySelector('.summary-table');
        table.hidden = !summary;
        if (!summary) return;
        table.tHead.replaceChildren(row(summary.columns, 'th'));
        table.tBodies[0].replaceChildren(...summary.rows.map(cells => row(cells)));
    }

    renderDetails(details) {
        const wrapper = this.querySelector('.details');
        wrapper.hidden = !details;
        if (!details) return;

        const { groups, columns, sections } = details;
        const table = wrapper.querySelector('table');
        table.tHead.replaceChildren(row(columns, 'th'));
        if (groups) {
            const groupRow = row(groups.map(group => group.label), 'th');
            groups.forEach((group, i) => { groupRow.cells[i].colSpan = group.columns; });
            table.tHead.prepend(groupRow);
        }
        table.tBodies[0].replaceChildren(...sections.flatMap(({ title, rows }) => {
            const heading = row([title], 'th');
            heading.className = 'scenario-header';
            heading.cells[0].colSpan = columns.length;
            return [heading, ...rows.map(cells => row(cells))];
        }));
    }

    disconnectedCallback() {
        this.chart?.destroy();
        this.chart = null;
    }
}

function row(values, tag = 'td') {
    const tr = document.createElement('tr');
    tr.append(...values.map(value => {
        const cell = document.createElement(tag);
        cell.textContent = formatCell(value);
        return cell;
    }));
    return tr;
}

customElements.define('base-chart', FinanceChart);
