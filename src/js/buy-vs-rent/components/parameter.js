import { BaseComponent } from '../../base-component.js';


class BenchParameter extends BaseComponent {
	TEMPLATE_PATH = './src/templates/base-parameter.html';

	async onConnect() {
		await super.onConnect();
		this.render();
	}

	set parameter(value) {
        this._parameter = value;
        this.render();
    }

	render() {
		if (!this._parameter || !this.isConnected) return;

		const p = this._parameter;

		this.querySelector('#paramId').id = p.id;
		const label = this.querySelector('#paramLabel');
		label.textContent = p.label;
		// Link it to the input
		label.id = `${p.id}-label`
		label.htmlFor = `${p.id}-number`;

		['range', 'number'].forEach(type => {
			const input = this.querySelector(`input[type="${type}"]`);
			// Could maybe make it cleaner
			input.id = `${p.id}-${type}`;

			input.dataset.type = p.type;
			input.min = p.min;
			input.max = p.max;
			input.step = p.step;

			input.value = p.value;
		});
	}
}

customElements.define('bench-parameter', BenchParameter);
