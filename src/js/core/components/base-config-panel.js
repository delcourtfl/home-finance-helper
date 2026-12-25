import { BaseComponent } from '../base-component.js';
import * as storage from '../storage.js';
import './base-parameter.js';

const EXTRA_PER_ROW = 4;

// Generic parameter panel. Configure it with `await panel.setup(parameterConfig, dashboardId)`.
// parameterConfig = { groups: [{ label, parameters }], extra: [parameter] }
class ConfigPanel extends BaseComponent {
	TEMPLATE_PATH = './src/templates/base-config-panel.html';

	async setup({ groups, extra }, dashboardId) {
		await this.ready;
		this.dashboardId = dashboardId;
		this.storageKey = `params:${dashboardId}`;

		this.renderParameters(groups, extra);
		this.params = [...this.querySelectorAll('bench-parameter')];
		await Promise.all(this.params.map(param => param.ready));
		this.setValues(storage.load(this.storageKey) ?? {});

		this.addEventListener('input', () => this.dispatchParametersChange());

		document.querySelector('.param-reset').addEventListener('click', () => {
			if (this.closest('section').hidden) return;
			this.setValues({});
			this.dispatchParametersChange();
		});
	}

	dispatchParametersChange() {
		const values = Object.fromEntries(this.params.map(el => [el.parameter.id, el.value]));
		storage.save(this.storageKey, values);
		this.dispatchEvent(new CustomEvent('parameters-change', { detail: values }));
	}

	// Missing ids fall back to the configured default value.
	setValues(values) {
		this.params.forEach(el => {
			el.value = values[el.parameter.id] ?? el.parameter.value;
		});
	}

	renderParameters(groups, extra) {
		const headerRow = document.createElement('tr');
		headerRow.append(...groups.map(group => {
			const th = document.createElement('th');
			th.textContent = group.label;
			return th;
		}));
		this.querySelector('thead').append(headerRow);

		// One column per group.
		const rowCount = Math.max(...groups.map(group => group.parameters.length));
		const tbody = this.querySelector('tbody');
		for (let i = 0; i < rowCount; i++) {
			tbody.append(this.createRow(groups.map(group => group.parameters[i])));
		}

		const extraBody = this.querySelector('.param-extra tbody');
		for (let i = 0; i < extra.length; i += EXTRA_PER_ROW) {
			extraBody.append(this.createRow(extra.slice(i, i + EXTRA_PER_ROW)));
		}
	}

	// An undefined parameter gives an empty cell.
	createRow(parameters) {
		const row = document.createElement('tr');
		parameters.forEach(parameter => {
			const cell = row.insertCell();
			if (!parameter) return;
			const el = document.createElement('bench-parameter');
			el.parameter = parameter;
			el.domId = `${this.dashboardId}-${parameter.id}`;
			cell.append(el);
		});
		return row;
	}
}

customElements.define('base-config-panel', ConfigPanel);
