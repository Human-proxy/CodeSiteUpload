import { url } from "@hboictcloud/api";
import { checkSession } from "../session";
import { User } from "../models/User";
import { editor } from "../editor";
import { Question } from "../models/Question";
import { Controller } from "./Controller";
import { Answer } from "../models/Answer";

export class SubmitController extends Controller {
    private _user: User | undefined;
    private _question: Question | undefined;
    private _answer: Answer | undefined;
    private _titleInput: HTMLInputElement = undefined!;
    private _title: string | undefined;
    private _text: string | undefined;

    public constructor(view: HTMLElement) {
        super(view);
        void this.render();
    }

    public async render(): Promise<void> {
        this._user = await checkSession();

        try {
            const urlParams: URLSearchParams = new URLSearchParams(window.location.search);
            const questionId: number | undefined = urlParams.get("questionId") === null ? undefined : parseInt(urlParams.get("questionId")!);
            const answerId: number | undefined = urlParams.get("answerId") === null ? undefined : parseInt(urlParams.get("answerId")!);
            this._titleInput = this.view.querySelector("#titleInput") as HTMLInputElement;

            if (questionId !== undefined && answerId !== undefined) {
                throw new Error("Cannot post question & answer at the same time.");
            }

            if (questionId !== undefined) {
                this._question = await Question.getQuestionById(questionId);
                if (this._question !== undefined && this._user !== undefined) {
                    if (this._user.id !== this._question.author.id) {
                        throw new Error("You are not the author of this question.");
                    }
                    this._title = this._question.title;
                    this._text = this._question.message;
                }
            }

            if (answerId !== undefined) {
                this._titleInput.remove(); // Remove title input for answers
                this._answer = await Answer.getAnswerById(answerId);
                if (this._answer !== undefined && this._user !== undefined) {
                    if (this._user.id !== this._answer.author.id) {
                        throw new Error("You are not the author of this answer.");
                    }
                    this._text = this._answer.message;
                }
            }
        }
        catch (error) {
            this.view.innerHTML = `Er is iets fout gegaan bij het ophalen van data. (${error})`;
        }

        this.handleForm();
        this.close();
    }

    private close(): void {
        const bxbx: HTMLElement = this.view.querySelector(".bx.bx-x") as HTMLElement;
        const errorMessage: HTMLDivElement = this.view.querySelector("#errorMessage") as HTMLDivElement;
        console.log(errorMessage);
        bxbx.addEventListener("click", () => {
            errorMessage.classList.remove("errorActive");
        });
    }

    private handleForm(): void {
        const postQuestion: HTMLButtonElement = this.view.querySelector("#postQuestion") as HTMLButtonElement;
        const postDiv: HTMLDivElement = this.view.querySelector("#postDiv") as HTMLDivElement;

        if (this._title !== undefined) {
            this._titleInput.value = this._title;
        }

        if (this._text !== undefined) {
            editor.setData(this._text);
        }

        this.view.querySelector("#loading")!.remove();
        postDiv.classList.remove("hidden");

        postQuestion.addEventListener("click", async () => {
            const postMain: string = editor.getData();
            const errorMessage: HTMLDivElement = this.view.querySelector("#errorMessage") as HTMLDivElement;
            const messageText: HTMLParagraphElement = this.view.querySelector("#messageText") as HTMLParagraphElement;

            if (this._answer === undefined) {
                // When submitting a question, we need to check for a title
                if (this._titleInput.value.trim() === "") {
                    errorMessage.classList.add("errorActive");
                    messageText.textContent = "Voeg een titel toe.";
                    return;
                }

                if (postMain !== "") {
                    if (this._question === undefined) {
                        this._question = new Question (this._titleInput.value, postMain, this._user!);
                        await this._question.create();
                    }
                    else {
                        this._question.title = this._titleInput.value;
                        this._question.message = postMain;
                        await this._question.update();
                    }
                    url.redirect("question", {
                        id: this._question.id,
                    });
                }
            }
            else {
                if (postMain !== "") {
                    // We only allow editting answers on this page
                    this._answer.message = postMain;
                    await this._answer.update();
                    url.redirect("question", {
                        id: this._answer.question.id,
                    });
                }
            }

            if (postMain === "") {
                errorMessage.classList.add("errorActive");
                messageText.textContent = "Voeg tekst toe.";
                return;
            }
        });
    }
}
