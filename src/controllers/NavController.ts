import { url } from "@hboictcloud/api";
import { clearSession, checkSession } from "../session";
import { User } from "../models/User";
import { Controller } from "./Controller";

export class NavController extends Controller {
    public constructor(view: HTMLElement) {
        super(view);
        this.render();
    }

    public render(): void {
        this.view.innerHTML = `<div class="logo">
            Code Exchange
        </div>

        <div class="nav-links">
            <a href="/">Home</a>
        </div>
        <div id="menuContainerDiv">
            
        </div>
        `;

        void this.checkForLogin();
    }

    private async checkForLogin(): Promise<void> {
        const user: User | undefined = await checkSession(false);
        const menuContainerDiv: HTMLElement = this.view.querySelector("#menuContainerDiv") as HTMLElement;
        const menuButton: HTMLParagraphElement = document.createElement("p");
        const dropDownMenu: HTMLDivElement = document.createElement("div");
        dropDownMenu.id = "dropDownMenu";
        menuButton.textContent = "Login";

        const logout: HTMLParagraphElement = document.createElement("p");
        logout.textContent = "Log uit";
        logout.addEventListener ("click", () => {
            // checks if user wants to logout.
            const confirmedLogout: boolean = confirm("Wil je uitloggen?");
            if (confirmedLogout) {
                clearSession();
                url.redirect("index");
            }
        });
        const submitMenu: HTMLParagraphElement = document.createElement("p");
        submitMenu.textContent = "Post vraag";
        submitMenu.addEventListener ("click", () => {
            url.redirect("submit");
        });
        const profileMenu: HTMLParagraphElement = document.createElement("p");
        profileMenu.textContent = "Profiel";
        profileMenu.addEventListener ("click", () => {
            url.redirect("profile");
        });

        if (user !== undefined) {
            const imgDefault: HTMLImageElement = document.createElement("img");
            imgDefault.style.borderRadius = "50%";
            imgDefault.setAttribute("src", "/assets/img/accountIcon.png");
            imgDefault.setAttribute("height", "50px");
            imgDefault.setAttribute("width", "50px");
            imgDefault.style.backgroundColor = "white";
            const navBar: HTMLElement = this.view.querySelector(".nav-links") as HTMLElement;
            const addQuestionButton: HTMLElement = document.createElement("a") as HTMLElement;
            addQuestionButton.textContent = "Post vraag!";
            navBar.appendChild(addQuestionButton);
            addQuestionButton.addEventListener ("click", () => {
                url.redirect("submit");
            });
            const profile: HTMLElement = document.createElement("a") as HTMLElement;
            profile.textContent = "Profiel";
            navBar.appendChild(profile);
            imgDefault.setAttribute("src", user.avatar);
            profile.addEventListener ("click", () => {
                url.redirect("profile");
            });
            // change it later to display img person
            menuButton.textContent = user.username;
            menuButton.id = "menuButton";
            menuContainerDiv.appendChild(menuButton);
            menuContainerDiv.appendChild(imgDefault);
            dropDownMenu.appendChild(submitMenu);
            dropDownMenu.appendChild(profileMenu);
            dropDownMenu.appendChild(logout);
        }
        else {
            menuButton.id = "menuButton";
            menuContainerDiv.appendChild(menuButton);
            // menuContainerDiv.appendChild(imgDefault);
            // saves old url so user can return to page after logging in.
            const redirect: string = encodeURIComponent(window.location.pathname + window.location.search);
            menuButton.addEventListener ("click", () => {
                url.redirect("login", {
                    redirect: redirect,
                });
                return;
            });
            if (window.location.pathname !== "/register") {
                const registerButtonFixed: HTMLButtonElement = document.createElement("button");
                registerButtonFixed.textContent = "Registreer";
                registerButtonFixed.id = "registerButtonFixed";
                registerButtonFixed.addEventListener ("click", () => {
                    url.redirect("register", {
                        redirect: redirect,
                    });
                    return;
                });
                menuContainerDiv.appendChild(registerButtonFixed);
            }
        }
        menuContainerDiv.appendChild(dropDownMenu);
    }
}
