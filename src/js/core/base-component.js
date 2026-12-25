// Template HTML is shared by every instance of a component: fetch it once per path.
const templateCache = new Map();

async function fetchTemplate(path) {
    const res = await fetch(path);
    if (!res.ok) {
        throw new Error(`Template not found: ${path}`);
    }
    const htmlDoc = new DOMParser().parseFromString(await res.text(), 'text/html');
    const template = htmlDoc.querySelector('template');
    if (!template) {
        throw new Error(`Template not found in ${path}`);
    }
    return template;
}

export class BaseComponent extends HTMLElement {
    TEMPLATE_PATH = false;
    template = null;

    constructor() {
        super();
        this.ready = new Promise((resolve, reject) => {
            this._resolveReady = resolve;
            this._rejectReady = reject;
        });
    }

    async connectedCallback() {
        if (this._connected) return;
        this._connected = true;
        try {
            await this.onConnect();
            this._resolveReady(this);
        } catch (error) {
            this._rejectReady(error);
        }
    }

    async onConnect() {
        if (!this.template && this.TEMPLATE_PATH) {
            await this.loadTemplate();
        }
    }

    async loadTemplate() {
        if (!templateCache.has(this.TEMPLATE_PATH)) {
            templateCache.set(this.TEMPLATE_PATH, fetchTemplate(this.TEMPLATE_PATH));
        }
        this.template = await templateCache.get(this.TEMPLATE_PATH);
        this.replaceChildren(this.template.content.cloneNode(true));
    }
}
