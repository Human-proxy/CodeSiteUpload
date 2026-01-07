import { Controller } from "./Controller";
import { Question } from "../models/Question";
import { Answer } from "../models/Answer";
import { User } from "../models/User";
import { checkSession } from "../session";
import { url } from "@hboictcloud/api";
import hljs from "highlight.js";
// import { s } from "vite/dist/node/types.d-aGj9QkWt";
import { rating } from "../models/Rate";

export class QuestionController extends Controller {
    private _user: User | undefined;
    private _questionDiv: HTMLDivElement = undefined!;
    private _answersDiv: HTMLDivElement = undefined!;
    private _questionId: number | undefined;
    private _question: Question | undefined;
    private _answers: Answer[] | undefined;
    private _scrollOffset: number = 0;

    public constructor(_view: HTMLElement) {
        super(_view);
        void this.initialize();
    }

    private async initialize(): Promise<void> {
        await this.renderOnce();
        void this.render();
    }

    private async deleteQuestion(question: Question): Promise<void> {
        const confirmation: boolean = confirm("Weet je zeker dat je deze vraag wilt verwijderen?");
        if (confirmation) {
            await question.delete();
            window.location.href = "/";
        }
        else {
            return Promise.resolve();
        }
    }

    private async deleteAnswer(answer: Answer): Promise<void> {
        const confirmation: boolean = confirm("Weet je zeker dat je dit antwoord wilt verwijderen?");
        if (confirmation) {
            await answer.delete();
            window.location.reload();
        }
        else {
            return Promise.resolve();
        }
    }

    private renderQuestion(div: HTMLDivElement, question: Question): void {
        const questionDiv: HTMLDivElement = document.createElement("div");
        questionDiv.classList.add("question");

        if (this._user !== undefined) {
            if (question.author.id === this._user.id) {
                const questionEdit: HTMLButtonElement = document.createElement("button");
                questionEdit.className = "manageButton edit";
                questionEdit.innerHTML = "<i class=\"bx bx-edit manageButton\"></i>";
                questionEdit.addEventListener("click", () => {
                    url.redirect("/submit", { questionId: question.id });
                });
                questionDiv.appendChild(questionEdit);

                const questionDelete: HTMLButtonElement = document.createElement("button");
                questionDelete.className = "manageButton delete";
                questionDelete.innerHTML = "<i class=\"bx bx-trash manageButton\"></i>";
                questionDelete.addEventListener("click", async () => {
                    await this.deleteQuestion(question);
                });
                questionDiv.appendChild(questionDelete);
            }
        }

        const questionTitle: HTMLHeadingElement = document.createElement("h3");
        questionTitle.className = "title";
        questionTitle.innerHTML = `<a href="/question?id=${question.id}">${question.title}</a>`;
        questionDiv.appendChild(questionTitle);

        const questionMeta: HTMLDivElement = document.createElement("div");
        questionMeta.className = "meta";

        const questionAuthor: HTMLParagraphElement = document.createElement("p");
        questionAuthor.innerHTML = `<b><i class="bx bx-user"></i> Auteur</b>: ${question.author.username}`;
        questionMeta.appendChild(questionAuthor);

        if (question.author.expertise) {
            const formattedExpertise: string = question.author.expertise.join(", ");
            const questionAuthorExpertise: HTMLParagraphElement = document.createElement("p");
            questionAuthorExpertise.innerHTML = `<b><i class="bx bxs-user-detail"></i> Expertise</b>: ${formattedExpertise}`;
            questionMeta.appendChild(questionAuthorExpertise);
        }

        const questionDate: HTMLParagraphElement = document.createElement("p");
        questionDate.innerHTML = `<b><i class="bx bx-time"></i> Gepost op</b>: ${question.formattedCreatedAt}`;
        questionMeta.appendChild(questionDate);

        if (question.lastEditedAt) {
            const questionEditDate: HTMLParagraphElement = document.createElement("p");
            questionEditDate.innerHTML = `<b><i class="bx bx-pencil"></i> Laatst geëdit op</b>: ${question.formattedLastEditedAt}`;
            questionMeta.appendChild(questionEditDate);
        }

        questionDiv.appendChild(questionMeta);

        const questionText: HTMLParagraphElement = document.createElement("p");
        questionText.innerHTML = question.message;
        questionDiv.appendChild(questionText);

        div.appendChild(questionDiv);
    }

    private async renderAnswer(div: HTMLDivElement, answer: Answer): Promise<void> {
        const answerDiv: HTMLDivElement = document.createElement("div");
        answerDiv.className = "answer question-item";

        if (this._user !== undefined) {
            if (answer.author.id === this._user.id) {
                const answerEdit: HTMLButtonElement = document.createElement("button");
                answerEdit.className = "manageButton edit";
                answerEdit.innerHTML = "<i class=\"bx bx-edit manageButton\"></i>";
                answerEdit.addEventListener("click", () => {
                    url.redirect("/submit", { answerId: answer.id });
                });
                answerDiv.appendChild(answerEdit);

                const answerDelete: HTMLButtonElement = document.createElement("button");
                answerDelete.className = "manageButton delete";
                answerDelete.innerHTML = "<i class=\"bx bx-trash manageButton\"></i>";
                answerDelete.addEventListener("click", async () => {
                    await this.deleteAnswer(answer);
                });
                answerDiv.appendChild(answerDelete);
            }
        }

        const answerMeta: HTMLDivElement = document.createElement("div");
        answerMeta.className = "meta";
        const averageStarCount: number = await rating.checkRateDisplayAll(answer.id);
        const averageRating: HTMLParagraphElement = document.createElement("div");
        averageRating.id = "averageRatingDiv";
        averageRating.innerHTML = `<p>Gemiddelde Score: (${averageStarCount.toFixed(1)})</p> <i class='bx bxs-star' ></i>`;
        answerMeta.appendChild(averageRating);
        const stars: HTMLDivElement = document.createElement("div");
        answerMeta.appendChild(stars);
        void this.renderStars(answerMeta, stars, averageRating, answer);

        const answerAuthor: HTMLParagraphElement = document.createElement("p");
        answerAuthor.innerHTML = `<b>Auteur</b>: ${answer.author.username}`;
        answerMeta.appendChild(answerAuthor);

        const answerDate: HTMLParagraphElement = document.createElement("p");
        answerDate.innerHTML = `<b>Gepost op</b>: ${answer.formattedCreatedAt}`;
        answerMeta.appendChild(answerDate);

        if (answer.lastEditedAt) {
            const answerEditDate: HTMLParagraphElement = document.createElement("p");
            answerEditDate.innerHTML = `<b>Laatst geëdit op</b>: ${answer.formattedLastEditedAt}`;
            answerMeta.appendChild(answerEditDate);
        }

        answerDiv.appendChild(answerMeta);

        const answerText: HTMLParagraphElement = document.createElement("p");
        answerText.innerHTML = answer.message;
        answerDiv.appendChild(answerText);

        div.appendChild(answerDiv);
    }

    private async renderStars(answerMeta: HTMLDivElement, stars: HTMLDivElement, averageRating: HTMLDivElement, answer: Answer): Promise<void> {
        if (this._user === undefined) {
            return;
        }

        if (answer.author.id === this._user.id) {
            return;
        }
        const value: number | undefined = await rating.checkRateDisplay(answer.id, this._user._id!);
        let j: number = 0;
        stars.innerHTML = "Jouw score: ";
        for (let i: number = 0; i < 5; i++) {
            const star: HTMLElement = document.createElement("i");
            if (value !== undefined) {
                if (j < value) {
                    star.classList.add("bx", "bxs-star");
                    j++;
                }
                else {
                    star.classList.add("bx", "bx-star");
                }
            }
            else {
                star.classList.add("bx", "bx-star");
            }
            star.addEventListener("click", async () => {
                // console.log(answer.author.id);
                await rating.checkrate(answer.id, this._user!._id!, answer.author.id, i + 1);
                const averageStarCount: number = await rating.checkRateDisplayAll(answer.id);
                averageRating.innerHTML = `<p>Gemiddelde Score: (${averageStarCount.toFixed(1)})</p> <i class='bx bxs-star' ></i>`;
                void this.renderStars(answerMeta, stars, averageRating, answer);
            });
            stars.appendChild(star);
        };
        // answerMeta.appendChild(stars);
    }

    private async fetchQuestion(): Promise<Question | undefined> {
        try {
            if (this._questionId) {
                return await Question.getQuestionById(this._questionId);
            }
            else {
                throw new Error("No question ID provided.");
            }
        }
        catch (reason) {
            throw new Error(`fetchQuestion: ${reason}`);
        }
    }

    private async fetchRecentAnswers(offset: number = 0): Promise<Answer[] | undefined> {
        try {
            return await this._question!.getAnswers(10, offset);
        }
        catch (reason) {
            throw new Error(`fetchAnswers: ${reason}`);
        }
    }

    private handleInfiniteScroll(container: HTMLDivElement): void {
        window.addEventListener("scroll", async () => {
            if (Math.round(window.innerHeight + window.scrollY) >= document.body.offsetHeight) {
                this._scrollOffset += 10;
                const answers: Answer[] | undefined = await this.fetchRecentAnswers(this._scrollOffset);
                if (answers && answers.length > 0) {
                    answers.forEach(async (answer: Answer) => {
                        await this.renderAnswer(container, answer);
                    });
                }
            }
        });
    }

    private async renderOnce(): Promise<void> {
        this._user = await checkSession(false);

        this._questionDiv = document.getElementById("question") as HTMLDivElement;
        this._answersDiv = document.getElementById("answers") as HTMLDivElement;
        this.handleInfiniteScroll(this._answersDiv);
    }

    protected async render(): Promise<void> {
        const urlParams: URLSearchParams = new URLSearchParams(window.location.search);
        const idParam: string | null = urlParams.get("id");
        this._questionId = idParam ? parseInt(idParam) : undefined;
        try {
            this._question = await this.fetchQuestion();
            if (this._question) {
                this._answers = await this.fetchRecentAnswers(this._scrollOffset);
            }
        }
        catch (reason) {
            this.view.innerHTML = `Er is iets fout gegaan bij het ophalen van de vraag en antwoorden. (${reason})`;
        }

        if (this._question) {
            this._questionDiv.querySelector("#loading")!.remove();
            this.renderQuestion(this._questionDiv, this._question);
        }

        const answerOverview: HTMLDivElement = document.createElement("h3");
        const answerCount: number = await this._question!.getAnswerCount();
        answerOverview.innerHTML = `Antwoorden (${answerCount})`;
        this._answersDiv.appendChild(answerOverview);

        if (this._answers) {
            this._answersDiv.querySelector("#loading")!.remove();
            for (const answer of this._answers) {
                await this.renderAnswer(this._answersDiv, answer);
            }
        }

        hljs.highlightAll();
    }
}
