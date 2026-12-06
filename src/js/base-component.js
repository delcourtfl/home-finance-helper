export class BaseComponent extends HTMLElement {
	TEMPLATE_PATH = false;
    template = null;

	constructor() {
        super();
        this._resolveReady = null;
        this.ready = new Promise(resolve => {
            this._resolveReady = resolve;
        });
    }

    async connectedCallback() {
        await this.onConnect();
		this._resolveReady(this);
	}

    async onConnect() {
        if (!this.template && this.TEMPLATE_PATH) {
            await this.loadTemplate();
        }
    }

	async loadTemplate() {
        const res = await fetch(this.TEMPLATE_PATH);
        if (!res.ok) {
            throw new Error(`Template not found: ${this.TEMPLATE_PATH}`);
        }
        const html = await res.text();

        const parser = new DOMParser();
        const htmlDoc = parser.parseFromString(html, 'text/html');

        const template = htmlDoc.querySelector('template');
        if (!template) {
            throw new Error(`Template not found in ${this.TEMPLATE_PATH}`);
        }

        this.template = template;
        this.innerHTML = template.innerHTML;
    }
}
