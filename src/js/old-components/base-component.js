export class BaseComponent extends HTMLElement {
	TEMPLATE_PATH = false;
    template = null;

    // CONFIG_PATH = false;$
    // config = null;

    async connectedCallback() {
        // if (!this.config && this.CONFIG_PATH) {
        //     await this.loadConfig();
        // }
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

    // async loadConfig() {
    //     const res = await fetch(this.CONFIG_PATH);
    //     if (!res.ok) {
    //         throw new Error(`Template not found: ${this.CONFIG_PATH}`);
    //     }
    //     this.config = await res.json();
    // }
}
