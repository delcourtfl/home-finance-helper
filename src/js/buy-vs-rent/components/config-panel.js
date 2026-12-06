import { BaseComponent } from '../../base-component.js';
import { parameterConfig } from '../config.js';
import './parameter.js'


class ConfigPanel extends BaseComponent {
	TEMPLATE_PATH = './src/templates/base-config-panel.html';

	async onConnect() {
		await super.onConnect();

		const {
			groups,
			extra,
			ranges,
		} = parameterConfig;
		this.paramTemplate = this.buildParameterTemplate(groups, extra);
		this.groups = groups;
		this.extra = extra;
		this.ranges = ranges;
		this.parameterIds = parameterConfig.groups.flatMap(
			group => group.parameters.map(param => param.id)
		);
		this.extraIds = extra.map(param => param.id);

		// Need to wait for the param loading
		const params = [...this.querySelectorAll('bench-parameter')];
   		await Promise.all(params.map(param => param.ready));

		this.initializeInputs();
		this.initializeEvents();
	}

	initializeEvents() {
		this.querySelectorAll('input').forEach(input => {
			input.addEventListener('input', () => {
				this.dispatchParametersChange();
			});
		});
	}

	dispatchParametersChange() {
		this.dispatchEvent(new CustomEvent('parameters-change', {
			bubbles: true,
			composed: true,
			detail: this.getValues([...this.parameterIds, ...this.extraIds]),
		}));
	}

	getValues(ids) {
		return Object.fromEntries(
			ids.map(id => [
				id,
				Number(
					this.querySelector(
						`#${id} input[type="number"]`
					).value
				)
			])
		);
	}

	initializeInputs() {
		const ranges = this.ranges;
		this.querySelectorAll('input[type="number"]').forEach(input => {
			const config = ranges
			[input.dataset.type];
			if (!config) return;
			Object.entries(config).forEach(([key, value]) => {
				input[key] = value;
			});
			const range = input.parentElement.querySelector('input[type="range"]');
    		if (!range) return;
			Object.entries(config).forEach(([key, value]) => {
				range[key] = value;
			});

			input.addEventListener('input', () => {
				range.value = input.value;
			});
			range.addEventListener('input', () => {
				input.value = range.value;
			});
		});
	}

	createParam(p) {
		const param = document.createElement('bench-parameter');
		param.parameter = p;
		param.parent = this;
		return param;
	}

	buildParameterTemplate(groups, extra) {
        const thead = this.querySelector('thead');
        const tbody = this.querySelector('table.param-table tbody');

        const extraBody = this.querySelector(
            '.param-extra tbody'
        );

        // Generate headers.
        const headerRow = document.createElement('tr');

        groups.forEach(group => {
            const th = document.createElement('th');

            th.dataset.group = group.id;
            th.textContent = group.label;

            headerRow.append(th);
        });

        thead.replaceChildren(headerRow);

        // Generate parameter rows.
        const rowCount = Math.max(
            0,
            ...groups.map(group => group.parameters.length)
        );

        const rows = [];
        for (let index = 0; index < rowCount; index++) {
            const row = document.createElement('tr');

            groups.forEach(group => {
                const parameter = group.parameters[index];

                if (parameter) {
					const cell = document.createElement('td');
					cell.append(this.createParam(parameter));
                    row.append(cell);
                } else {
                    row.append(document.createElement('td'));
                }
            });

            rows.push(row);
        }
        tbody.replaceChildren(...rows);

        const extraRow = document.createElement('tr');
        extra.forEach(parameter => {
			const cell = document.createElement('td');
			cell.append(this.createParam(parameter));
			extraRow.append(cell);
        });
		// Pad the last row to 4 TDs.
		if (extraRow) {
			while (extraRow.children.length < 4) {
				extraRow.append(document.createElement('td'));
			}
		}

        extraBody.replaceChildren(extraRow);
    }
}

customElements.define('config-panel', ConfigPanel);
