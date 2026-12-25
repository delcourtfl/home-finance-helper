import { BaseComponent } from '../base-component.js';

// Default input bounds per parameter type; a parameter's own min/max/step override them.
const DEFAULT_RANGES = {
	euro: { min: 0, step: 10_000, max: 1_500_000 },
	low_euro: { min: 0, step: 100, max: 10_000 },
	percentage: { min: 0, max: 100, step: 1 },
	low_percentage: { min: 0, max: 30, step: 0.1 },
	year: { min: 1, max: 100, step: 1 },
};

// One parameter: range + number input, or a checkbox when type === 'toggle'.
// Set `parameter` and `domId` before adding it to the page.
class BenchParameter extends BaseComponent {
	TEMPLATE_PATH = './src/templates/base-parameter.html';

	async onConnect() {
		await super.onConnect();
		const { label, help, type } = this.parameter;

		const labelEl = this.querySelector('label');
		labelEl.textContent = label;
		if (help) labelEl.title = help;

		if (type === 'toggle') this.renderToggle();
		else this.renderNumber();
		labelEl.htmlFor = this.input.id;
	}

	get value() {
		return this.range ? Number(this.input.value) : this.input.checked;
	}

	set value(value) {
		if (this.range) {
			this.input.value = value;
			this.range.value = value;
		} else {
			this.input.checked = value;
		}
	}

	renderToggle() {
		this.input = document.createElement('input');
		this.input.type = 'checkbox';
		this.input.id = `${this.domId}-toggle`;
		const group = this.querySelector('.input-group');
		group.classList.add('toggle');
		group.replaceChildren(this.input);
	}

	renderNumber() {
		this.range = this.querySelector('input[type="range"]');
		this.input = this.querySelector('input[type="number"]');
		const { min, max, step } = { ...DEFAULT_RANGES[this.parameter.type], ...this.parameter };
		for (const input of [this.range, this.input]) {
			Object.assign(input, { id: `${this.domId}-${input.type}`, min, max, step });
		}
		this.input.addEventListener('input', () => { this.range.value = this.input.value; });
		this.range.addEventListener('input', () => { this.input.value = this.range.value; });
	}
}

customElements.define('bench-parameter', BenchParameter);
