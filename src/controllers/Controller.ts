export class Controller {
    protected view: HTMLElement;

    public constructor(view: HTMLElement) {
        this.view = view;
    }

    protected render(): void | Promise<void> {}
}
