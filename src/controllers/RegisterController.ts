import { Controller } from "./Controller";
import { User } from "../models/User";
import { createSession } from "../session";

export class RegisterController extends Controller {
    private _errorMessageDiv: HTMLDivElement = undefined!;

    public constructor(view: HTMLElement) {
        super(view);
        this.render();
    }

    private async onClickRegister(): Promise<void> {
        const email: string = (this.view.querySelector("#email") as HTMLInputElement).value;
        const username: string = (this.view.querySelector("#username") as HTMLInputElement).value;
        const password: string = (this.view.querySelector("#password") as HTMLInputElement).value;

        let user: User;
        try {
            user = new User(email, password, username);
            await user.create();
            createSession(user.id);
            window.location.href = "/";
        }
        catch (error) {
            throw new Error(`Failed to create user: ${error}`);
        }
    }

    private showError(div: HTMLDivElement, message: string): void {
        this.clearError(this._errorMessageDiv);
        const errorMessage: HTMLParagraphElement = div.querySelector("p") as HTMLParagraphElement;
        errorMessage.innerHTML = message;
        div.appendChild(errorMessage);
        div.classList.add("errorActive");
    }

    private clearError(div: HTMLDivElement): void {
        div.classList.remove("errorActive");
        const errorMessage: HTMLParagraphElement = div.querySelector("p") as HTMLParagraphElement;
        errorMessage.innerHTML = "";
    }

    protected render(): void {
        this._errorMessageDiv = this.view.querySelector("#errorMessage") as HTMLDivElement;
        const bx: HTMLElement = this.view.querySelector(".bx.bx-x") as HTMLElement;

        bx.addEventListener ("click", () => {
            this.clearError(this._errorMessageDiv);
        });

        const registerForm: HTMLFormElement = this.view.querySelector("#register-form") as HTMLFormElement;
        registerForm.addEventListener("submit", async event => {
            event.preventDefault();
            try {
                await this.onClickRegister();
            }
            catch (error) {
                if (error instanceof Error) {
                    this.showError(this._errorMessageDiv, error.message);
                }
            }
        });
    }
}
