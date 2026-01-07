import { Controller } from "./Controller";
import { Question } from "../models/Question";
import { SearchResults, TimeSort } from "../models/SearchResults";

export class SearchController extends Controller {
    private _resultsContainer: HTMLElement = undefined!;

    public constructor(view: HTMLElement) {
        super(view);
        this.render();
    }

    private async search(query: string): Promise<Question[] | undefined> {
        return await new SearchResults(query, 10, TimeSort.ASCENDING).search();
    }

    private renderResults(results: Question[] | undefined): void {
        this.clearResults();
        if (results && results.length > 0) {
            results.forEach((result: Question) => {
                const resultElement: HTMLElement = document.createElement("div");
                resultElement.className = "search-result";
                resultElement.innerHTML = `<a href="/question?id=${result.id}">${result.title}</a>`;
                this._resultsContainer.appendChild(resultElement);
            });
        }
        else {
            const noResultsElement: HTMLElement = document.createElement("p");
            noResultsElement.innerText = "Geen zoekresultaten gevonden.";
            this._resultsContainer.appendChild(noResultsElement);
        }
        this._resultsContainer.classList.add("show");
    }

    private clearResults(): void {
        if (this._resultsContainer.classList.contains("show")) {
            this._resultsContainer.classList.remove("show");
        }
        this._resultsContainer.innerHTML = "";
    }

    protected render(): void {
        this._resultsContainer = this.view.querySelector(".search-results") as HTMLElement;
        const searchForm: HTMLFormElement = this.view.querySelector(".search-form") as HTMLFormElement;
        const searchInput: HTMLInputElement = this.view.querySelector(".search-input") as HTMLInputElement;
        let typingTimer: number;
        const doneTypingInterval: number = 200; // (0.2s)

        searchForm.addEventListener("submit", event => {
            event.preventDefault();
        });

        searchInput.addEventListener("input", () => {
            clearTimeout(typingTimer);
            typingTimer = window.setTimeout(async () => {
                if (searchInput.value !== "") {
                    const results: Question[] | undefined = await this.search(searchInput.value);
                    this.renderResults(results);
                }
                else {
                    this.clearResults();
                }
            }, doneTypingInterval);
        });

        searchInput.addEventListener("keydown", () => {
            clearTimeout(typingTimer);
        });

        this.view.addEventListener("focusout", () => {
            // TODO: Find a proper way to fix the results being cleared as soon as you try to click on a result.
            setTimeout(() => {
                this.clearResults();
            }, 1000);
            // this._clearResults();
        });
    }
}
