import { url } from "@hboictcloud/api";
import { checkSession } from "../session";
import { User } from "../models/User";
import { editor } from "../editor";
import { Answer } from "../models/Answer";
import { Question } from "../models/Question";
import { Controller } from "./Controller";

export class AnswerController extends Controller {
    private _user: User | undefined;
    private _question: Question | undefined;

    public constructor(_view: HTMLElement) {
        super(_view);
        void this.render();
    }

    public async render(): Promise<void> {
        this._user = await checkSession(false);
        const urlParams: URLSearchParams = new URLSearchParams(window.location.search);
        const id: number = parseInt(urlParams.get("id")!);
        this._question = await Question.getQuestionById(id);

        this.handleRespondButtonTop();
        this.handleRespondButtonBottom();

        if (this._user) {
            const postDiv: HTMLDivElement = this.view.querySelector("#postDiv") as HTMLDivElement;
            postDiv.classList.add("active");
        }
    }

    private handleRespondButtonTop(): void {
        const respondButton: HTMLButtonElement = this.view.querySelector("#respondButton-top") as HTMLButtonElement;
        if (this._user !== undefined) {
            respondButton.disabled = false;
            respondButton.innerText = "Reageer";
            respondButton.addEventListener("click", () => {
                window.scrollTo({
                    top: document.body.scrollHeight,
                    behavior: "smooth",
                });
            }); // TODO: This does not work properly with infinite scrolling
        }
    }

    private handleRespondButtonBottom(): void {
        const respondButton: HTMLButtonElement = this.view.querySelector("#respondButton-bottom") as HTMLButtonElement;
        if (this._user !== undefined) {
            respondButton.disabled = false;
            respondButton.classList.add("hidden");
            const postQuestion: HTMLButtonElement = this.view.querySelector("#postQuestion") as HTMLButtonElement;
            postQuestion.addEventListener("click", async () => {
                await this.postComment();
            });
        }
    }

    private async postComment(): Promise<void> {
        const response: string = editor.getData();
        // By the time this function is called, it is guaranteed that user & question are defined
        const answer: Answer = new Answer(response, this._user!, this._question!);
        try {
            if (response === "") {
                throw new Error("Response cannot be empty");
            }
            await answer.create();
            url.redirect("");
        }
        catch (error) {
            throw new Error(`Unable to post comment: ${error}`);
        }
    }
}
