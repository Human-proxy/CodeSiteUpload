import { User } from "../models/User";
import { createSession } from "../session";
import { Controller } from "./Controller";
export class LoginController extends Controller {
    private _errorMessageDiv: HTMLDivElement = undefined!;
    private _urlParams: URLSearchParams = undefined!;

    public constructor(view: HTMLElement) {
        super(view);
        this.render();
    }

    public render(): void {
        this._urlParams = new URLSearchParams(window.location.search);
        const nameInput: HTMLInputElement = this.view.querySelector("#nameInput") as HTMLInputElement;
        const passwordInput: HTMLInputElement = this.view.querySelector("#passwordInput") as HTMLInputElement;
        const loginButton: HTMLButtonElement = this.view.querySelector("#loginButton") as HTMLButtonElement;
        this._errorMessageDiv = this.view.querySelector("#errorMessage") as HTMLDivElement;
        // console.log(this._errorMessageDiv);
        const bx: HTMLElement = this.view.querySelector(".bx.bx-x") as HTMLElement;

        bx.addEventListener ("click", () => {
            this.clearError(this._errorMessageDiv);
        });
        const state: string | null = this._urlParams.get("state");
        switch (state) {
            // Refer to session.ts for these states
            case "NOT_LOGGED_IN":
                this.showError(this._errorMessageDiv, "Je moet inloggen om deze pagina te bekijken.");
                break;
            case "SESSION_EXPIRED":
                this.showError(this._errorMessageDiv, "Je sessie is verlopen. Log opnieuw in.");
                break;
            case "USER_NOT_FOUND":
                this.showError(this._errorMessageDiv, "Gebruiker niet gevonden. Log opnieuw in.");
                break;
        }

        loginButton.addEventListener ("click", async () => {
            const email: string = nameInput.value;
            const password: string = passwordInput.value;
            await this.checkUser(email, password);
        });
    }

    protected showError(div: HTMLDivElement, message: string): void {
        this.clearError(this._errorMessageDiv);
        const errorMessage: HTMLParagraphElement = div.querySelector("p") as HTMLParagraphElement;
        errorMessage.innerHTML = message;
        div.appendChild(errorMessage);
        div.classList.add("errorActive");
    }

    protected clearError(div: HTMLDivElement): void {
        div.classList.remove("errorActive");
        const errorMessage: HTMLParagraphElement = div.querySelector("p") as HTMLParagraphElement;
        errorMessage.innerHTML = "";
    }

    protected async checkUser(email: string, password: string): Promise<void> {
        try {
            const user: User | undefined = await User.getUserByEmailAndPassword(email, password);

            if (user) {
                createSession(user.id);
                if (this._urlParams.get("redirect")) {
                    window.location.href = decodeURIComponent(this._urlParams.get("redirect")!);
                }
                else {
                    window.location.href = "/";
                }
            }
            else {
                throw new Error("Invalid credentials");
            }
        }
        catch (error) {
            console.error(error);
            this.showError(this._errorMessageDiv, "Onjuiste inloggegevens.");
        }
    }
}
