import { Controller } from "./Controller";
import { Question } from "../models/Question";
import { User } from "../models/User";
import { checkSession } from "../session";

export class HomeController extends Controller {
    private _user: User | undefined = undefined;
    private _recentQuestionsDiv: HTMLDivElement = undefined!;
    private _myQuestionsDiv: HTMLDivElement = undefined!;
    private _scrollOffset: number = 0;

    public constructor(view: HTMLElement) {
        super(view);
        void this.initialize();
    }

    private async initialize(): Promise<void> {
        await this.renderOnce();
        void this.render();
    }

    private async renderQuestion(div: HTMLDivElement, question: Question): Promise<void> {
        const questionDiv: HTMLDivElement = document.createElement("div");
        questionDiv.classList.add("question-item");

        const questionAuthorAvatar: HTMLImageElement = document.createElement("img");
        questionAuthorAvatar.id = "profileImageSmall";
        questionAuthorAvatar.src = question.author.avatar;
        questionDiv.appendChild(questionAuthorAvatar);

        const questionContent: HTMLDivElement = document.createElement("div");
        questionContent.className = "question-content";

        const questionTitle: HTMLHeadingElement = document.createElement("h3");
        questionTitle.className = "title";
        questionTitle.innerHTML = `<a href="/question?id=${question.id}">${question.title}</a>`;
        questionContent.appendChild(questionTitle);

        const questionMeta: HTMLDivElement = document.createElement("div");
        questionMeta.className = "meta";

        const questionAuthor: HTMLParagraphElement = document.createElement("p");
        questionAuthor.innerHTML = `<b><i class="bx bx-user"></i> Auteur</b>: ${question.author.username}`;
        questionMeta.appendChild(questionAuthor);

        const questionDate: HTMLParagraphElement = document.createElement("p");
        questionDate.innerHTML = `<b><i class="bx bx-time"></i> Gepost op</b>: ${question.formattedCreatedAt}`;
        questionMeta.appendChild(questionDate);

        const questionAnswerCount: HTMLParagraphElement = document.createElement("p");
        const answerCount: number = await question.getAnswerCount();
        questionAnswerCount.innerHTML = `<b><i class="bx bx-comment-detail"></i> Antwoorden</b>: ${answerCount}`;
        questionMeta.appendChild(questionAnswerCount);

        questionContent.appendChild(questionMeta);

        const questionText: HTMLParagraphElement = document.createElement("p");
        // We don't want code blocks to render on the homepage as it would be better to show a preview of the question
        const modifiedQuestionText: string = question.message.replace(/<pre><code class="language-(.*)">[\s\S]*?<\/code><\/pre>/g, "");
        questionText.innerHTML = modifiedQuestionText.length > 250 ? modifiedQuestionText.substring(0, 250) + "..." : modifiedQuestionText;
        questionContent.appendChild(questionText);

        questionDiv.appendChild(questionContent);
        div.appendChild(questionDiv);
    }

    private async renderSlimQuestion(div: HTMLDivElement, question: Question): Promise<void> {
        const questionDiv: HTMLDivElement = document.createElement("div");
        questionDiv.className = "question-item slim";

        const questionTitle: HTMLHeadingElement = document.createElement("h4");
        questionTitle.className = "title";
        questionTitle.innerHTML = `<a href="/question?id=${question.id}">${question.title}</a>`;
        questionDiv.appendChild(questionTitle);

        const questionMeta: HTMLDivElement = document.createElement("div");
        questionMeta.className = "meta";

        const questionAuthor: HTMLParagraphElement = document.createElement("p");
        questionAuthor.innerHTML = `<i class="bx bx-user"></i> ${question.author.username}`;
        questionMeta.appendChild(questionAuthor);

        const questionDate: HTMLParagraphElement = document.createElement("p");
        questionDate.innerHTML = `<i class="bx bx-time"></i> ${question.formattedCreatedAt}`;
        questionMeta.appendChild(questionDate);

        const questionAnswerCount: HTMLParagraphElement = document.createElement("p");
        const answerCount: number = await question.getAnswerCount();
        questionAnswerCount.innerHTML = `<i class="bx bx-comment-detail"></i> ${answerCount}`;
        questionMeta.appendChild(questionAnswerCount);

        questionDiv.appendChild(questionMeta);

        div.appendChild(questionDiv);
    }

    private async fetchMyQuestions(): Promise<Question[] | undefined> {
        try {
            const currentUser: User | undefined = await checkSession(false);
            if (currentUser) {
                return await Question.getQuestionsByAuthor(currentUser, 3);
            }
        }
        catch {
            console.error("Error fetching data");
        }

        return undefined;
    }

    private async fetchRecentQuestions(offset: number = 0): Promise<Question[] | undefined> {
        try {
            // TODO(michael): If we've got extra time, sort out pagination
            const showAnsweredInput: HTMLInputElement = this.view.querySelector("#show-answered") as HTMLInputElement;
            const showAnswered: boolean = showAnsweredInput.checked;

            const experienceInput: HTMLInputElement = this.view.querySelector("#experience-range") as HTMLInputElement;
            const minimumExperience: number = parseInt(experienceInput.value);
            return await Question.getRecentQuestions(10, offset, showAnswered, minimumExperience);
        }
        catch {
            console.error("Error fetching data");
        }

        return undefined;
    }

    private handleExperienceInput(): void {
        const input: HTMLInputElement = this.view.querySelector("#experience-range") as HTMLInputElement;
        const inputText: HTMLSpanElement = this.view.querySelector("#experience-value") as HTMLSpanElement;

        input.addEventListener("input", async () => {
            inputText.innerHTML = input.value + "+";
            await this.render();
        });
    }

    private handleShowAnsweredInput(): void {
        const showAnsweredInput: HTMLInputElement = this.view.querySelector("#show-answered") as HTMLInputElement;
        showAnsweredInput.addEventListener("change", async () => {
            await this.render();
        });
    }

    private handleInfiniteScroll(container: HTMLDivElement): void {
        window.addEventListener("scroll", async () => {
            if (Math.round(window.innerHeight + window.scrollY) >= document.body.offsetHeight) {
                this._scrollOffset += 10;
                const questions: Question[] | undefined = await this.fetchRecentQuestions(this._scrollOffset);
                if (questions && questions.length > 0) {
                    questions.forEach(async (question: Question) => {
                        await this.renderQuestion(container, question);
                    });
                }
            }
        });
    }

    private async renderOnce(): Promise<void> {
        this._user = await checkSession(false);

        this._recentQuestionsDiv = this.view.querySelector("#recent-questions") as HTMLDivElement;
        this._myQuestionsDiv = this.view.querySelector("#my-questions") as HTMLDivElement;
        if (!this._user) {
            this._myQuestionsDiv.remove();
        }
        this.handleExperienceInput();
        this.handleShowAnsweredInput();
        this.handleInfiniteScroll(this._recentQuestionsDiv.querySelector("#question-container") as HTMLDivElement);
    }

    protected async render(): Promise<void> {
        if (this._user) {
            const myQuestionsContainer: HTMLDivElement = this._myQuestionsDiv.querySelector("#question-container") as HTMLDivElement;
            myQuestionsContainer.innerHTML = "";
            const myQuestionsLoadingElement: HTMLElement = this._myQuestionsDiv.querySelector("#loading") as HTMLElement;
            myQuestionsLoadingElement.innerHTML = "<p>Je vragen worden geladen...</p>";
            myQuestionsLoadingElement.classList.remove("hidden");

            const myQuestions: Question[] | undefined = await this.fetchMyQuestions();
            if (myQuestions) {
                myQuestions.forEach(async (question: Question) => {
                    await this.renderSlimQuestion(myQuestionsContainer, question);
                });
                myQuestionsLoadingElement.classList.add("hidden");
            }
            else {
                this._myQuestionsDiv.querySelector("#loading")!.innerHTML = "<p>Geen eigen vragen gevonden</p>";
            }
        }

        const recentQuestionsContainer: HTMLDivElement = this._recentQuestionsDiv.querySelector("#question-container") as HTMLDivElement;
        recentQuestionsContainer.innerHTML = "";
        const recentQuestionsLoadingElement: HTMLElement = this._recentQuestionsDiv.querySelector("#loading") as HTMLElement;
        recentQuestionsLoadingElement.innerHTML = "<p>Recente vragen worden geladen...</p>";
        recentQuestionsLoadingElement.classList.remove("hidden");

        const recentQuestions: Question[] | undefined = await this.fetchRecentQuestions();
        if (recentQuestions && recentQuestions.length > 0) {
            recentQuestionsLoadingElement.classList.add("hidden");
            recentQuestions.forEach(async (question: Question) => {
                await this.renderQuestion(recentQuestionsContainer, question);
            });
        }
        else {
            this._recentQuestionsDiv.querySelector("#loading")!.innerHTML = "<p>Geen recente vragen gevonden</p>";
        }
    }
}
