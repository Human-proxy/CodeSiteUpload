import "../hicConfig";
import { User } from "../models/User";
import { api, url } from "@hboictcloud/api";
import { Question } from "../models/Question";
import { checkSession } from "../session";
import hljs from "highlight.js";
import { rating } from "../models/Rate";
import { Controller } from "./Controller";

export class ProfileController extends Controller {
    private _user: User | undefined;

    public constructor(view: HTMLElement) {
        super(view);
        void this.render();
    }

    public async render(): Promise<void> {
        this._user = await checkSession(true);

        if (this._user) {
            const userName: HTMLParagraphElement = this.view.querySelector("#userName") as HTMLParagraphElement;
            const email: HTMLParagraphElement = this.view.querySelector("#email") as HTMLParagraphElement;
            const averageStarCount: HTMLParagraphElement = this.view.querySelector("#averageScore") as HTMLParagraphElement;
            // sets date select max today
            const today: Date = new Date();
            const formattedDate: string = today.toISOString().split("T")[0];
            const dateInput: HTMLInputElement = this.view.querySelector("#birthDate") as HTMLInputElement;
            dateInput.setAttribute("max", formattedDate);
            const profilePic: HTMLButtonElement = this.view.querySelector("#profilePic") as HTMLButtonElement;
            const changePfp: HTMLButtonElement = this.view.querySelector("#changePfp") as HTMLButtonElement;
            const overlay: HTMLButtonElement = this.view.querySelector("#overlay") as HTMLButtonElement;
            userName.textContent = this._user.username;
            email.textContent = this._user.email;
            const averageStarCountNumber: number | undefined = await rating.getUserAverageScore(this._user.id);
            if (averageStarCountNumber !== undefined) {
                averageStarCount.innerHTML = `(${averageStarCountNumber.toFixed(1)})<i class='bx bxs-star'></i>`;
            }
            const imgProfile: HTMLImageElement = this.view.querySelector("#profileImage") as HTMLImageElement;
            const profileImage2: HTMLImageElement = this.view.querySelector("#profileImage2") as HTMLImageElement;
            profileImage2.setAttribute("src", this._user.avatar);

            const imageInput: HTMLInputElement = this.view.querySelector("#imageInput") as HTMLInputElement;
            imageInput.addEventListener("change", () => {
                console.log("changed file");
                const fileSelected: File = imageInput.files![0];
                const reader: FileReader = new FileReader();
                reader.readAsDataURL(fileSelected);
                reader.onload = () => {
                    profileImage2.setAttribute("src", reader.result as string);
                };
            });
            imgProfile.setAttribute("src", this._user.avatar);
            imgProfile.addEventListener("click", () => {
                changePfp.classList.add("active");
                overlay.classList.add("active");
                overlay.addEventListener("click", () => {
                    changePfp.classList.remove("active");
                    overlay.classList.remove("active");
                });
            });
            const submitImage: HTMLButtonElement = this.view.querySelector("#submitImage") as HTMLButtonElement;
            submitImage.addEventListener("click", () => {
                this.uploadImagetoDatabase();
                // code wont run since it reloads
                // changePfp.classList.remove("active");
                // overlay.classList.remove("active");
            });
            const birthDateAndExperienceButton: HTMLButtonElement = this.view.querySelector("#birthDateAndExperienceButton") as HTMLButtonElement;
            birthDateAndExperienceButton.addEventListener("click", () => {
                void this.updateYearExperience();
                void this.updateYearBirth();
                alert("Info saved");
            });
            const deleteUserButton: HTMLButtonElement = this.view.querySelector("#deleteUserButton") as HTMLButtonElement;
            deleteUserButton.addEventListener("click", () => {
                const awnser: boolean = confirm("Wil je jouw account verwijderen?");
                if (awnser) {
                    void this.deleteUser();
                }
            });
            // const profilePic: HTMLButtonElement = this._view.querySelector("#profilePic") as HTMLButtonElement;
            // const changePfp: HTMLButtonElement = this._view.querySelector("#changePfp") as HTMLButtonElement;
            // const overlay: HTMLButtonElement = this._view.querySelector("#overlay") as HTMLButtonElement;
            profilePic.addEventListener("click", () => {
                changePfp.classList.add("active");
                overlay.classList.add("active");
                overlay.addEventListener("click", () => {
                    changePfp.classList.remove("active");
                    overlay.classList.remove("active");
                });
            });
            const innerElement: HTMLElement = this.view.querySelector("#innerElement") as HTMLElement;
            innerElement.style.backgroundImage = `linear-gradient(to top, rgba(255, 255, 255, 0.699) 50%, transparent 50%), url('${this._user.avatar}')`;
            this.fetchExpertisesAndGenerateDropDown();
            // change later when img added to user
            // const imgDefault: HTMLImageElement = this._view.querySelector("profileImage") as HTMLImageElement;
            // imgDefault.setAttribute("src", "../assets/img/accountIcon.png");
            const myQuestions: Question[] | undefined = await this.fetchMyQuestions();
            const questionInfoContainer: HTMLDivElement = this.view.querySelector("#questionInfoContainer") as HTMLDivElement;
            questionInfoContainer.innerHTML = "";
            if (myQuestions) {
                // console.log(`has ${myQuestions.length} questions`);
                if (myQuestions.length !== 0) {
                    myQuestions.forEach(question => {
                    // console.log(question);
                        const questionContainer: HTMLDivElement = document.createElement("div");
                        const titleQuestion: HTMLParagraphElement = document.createElement("p");
                        const messageQuestion: HTMLDivElement = document.createElement("div");
                        const dateQuestion: HTMLParagraphElement = document.createElement("p");
                        questionContainer.id = "questionContainer";
                        messageQuestion.id = "messageQuestion";
                        titleQuestion.id = "titleQuestion";
                        dateQuestion.id = "dateQuestion";
                        titleQuestion.textContent = question.title;
                        messageQuestion.innerHTML = question.message;
                        dateQuestion.textContent = question.formattedCreatedAt;
                        questionContainer.appendChild(titleQuestion);
                        questionContainer.appendChild(messageQuestion);
                        questionContainer.appendChild(dateQuestion);
                        questionInfoContainer.appendChild(questionContainer);
                    });
                }
                else {
                    const noQuestions: HTMLParagraphElement = document.createElement("p");
                    noQuestions.id = "noQuestions";
                    noQuestions.textContent = "Jij hebt nog geen vragen gesteld!";
                    questionInfoContainer.appendChild(noQuestions);
                }
            }
            this.displayYearsExperience();
            this.displayBirthYear();
            hljs.highlightAll();
        }
    }

    private async fetchMyQuestions(): Promise<Question[] | undefined> {
        try {
            if (this._user) {
                return await Question.getQuestionsByAuthor(this._user, 100);
            }
        }
        catch {
            console.error("Error fetching data");
        }
        return undefined;
    }

    private uploadImagetoDatabase(): void {
        const imageInput: HTMLInputElement = this.view.querySelector("#imageInput") as HTMLInputElement;
        const fileSelected: File = imageInput.files![0];
        const reader: FileReader = new FileReader();
        reader.readAsDataURL(fileSelected);
        reader.onload = async () => {
            console.log(reader.result);
            const uploadResponse: string = await api.uploadFile(`${this._user?.id}.png`, reader.result as string, true);

            console.log(reader.result, uploadResponse);
            if (this._user !== undefined) {
                this._user.avatar = uploadResponse;
                await this._user.update();
                // reloads page
                location.reload();
            }
        };
        reader.onerror = function (error) {
            console.log("Error: ", error);
        };
    }

    private fetchExpertisesAndGenerateDropDown(): void {
        const dropDownExpertices: HTMLDivElement = this.view.querySelector("#dropDownExpertices") as HTMLDivElement;
        const programmingExpertises: string[] = ["Ada", "ALGOL", "Assembly Language", "Bash",
            "BASIC", "C", "C#", "C++", "Clojure", "COBOL", "Dart", "Delphi", "D", "Elixir",
            "Elm", "Erlang", "F#", "Forth", "Go", "Groovy", "Haskell", "HTML", "Java", "JavaScript",
            "Julia", "Kotlin", "Lisp", "Lua", "MATLAB", "Objective-C", "Pascal", "Perl", "PHP",
            "Prolog", "Python", "R", "Ruby", "Rust", "Scala", "Scheme", "Shell", "SQL", "Swift",
            "TypeScript", "VBA", "Visual Basic", "Visual FoxPro", "VHDL", "Verilog", "XML"];
        let alreadySelected: string[] = [];
        if (this._user?.expertise !== undefined) {
            alreadySelected = this._user.expertise;
        }
        console.log(alreadySelected);
        const experticesContainer: HTMLDivElement = this.view.querySelector("#experticesContainer") as HTMLDivElement;
        experticesContainer.innerHTML = "";
        alreadySelected.forEach(_element => {
            const selectedExpertice: HTMLParagraphElement = document.createElement("p");
            const buttonForRemoving: HTMLButtonElement = document.createElement("button");
            const experticeDivContainer: HTMLDivElement = document.createElement("div");
            experticeDivContainer.id = "experticeDivContainer";
            buttonForRemoving.id = "removeButton";
            buttonForRemoving.textContent = "verwijder";
            selectedExpertice.textContent = _element;
            experticeDivContainer.appendChild(selectedExpertice);
            experticeDivContainer.appendChild(buttonForRemoving);
            buttonForRemoving.addEventListener("click", async () => {
                await this.removeExpertise(_element);
            });
            experticesContainer.appendChild(experticeDivContainer);
        });
        const remainingList: string[] = programmingExpertises.filter(expertise => !alreadySelected.includes(expertise));
        console.log(remainingList);
        dropDownExpertices.innerHTML = "";
        remainingList.forEach(_element => {
            const expertise: HTMLParagraphElement = document.createElement("p");
            expertise.textContent = _element;
            expertise.addEventListener("click", async () => {
                await this.updateExpertise(_element);
            });
            dropDownExpertices.appendChild(expertise);
        });
    }

    private async updateExpertise(_element: string): Promise<void> {
        console.log(_element);
        if (this._user) {
            let updateArray: string[] = [];
            if (this._user.expertise !== undefined) {
                updateArray = this._user.expertise;
            }
            updateArray.push(_element);
            this._user.expertise = updateArray;
            console.log(this._user);
            await this._user.update();
            this.fetchExpertisesAndGenerateDropDown();
        }
    }

    private async removeExpertise(_element: string): Promise<void> {
        // console.log(_element);
        let updateArray: string[] = [];
        if (this._user) {
            if (this._user.expertise !== undefined) {
                // updateArray = JSON.parse(this._user.expertise) as string[];
                updateArray = this._user.expertise;
            }
            updateArray = updateArray.filter(experise => !_element.includes(experise));
            // this._user.expertise = JSON.stringify(updateArray);
            this._user.expertise = updateArray;
            console.log(this._user);
            await this._user.update();
            this.fetchExpertisesAndGenerateDropDown();
        }
    }

    private displayYearsExperience(): void {
        const yearsExperience: HTMLInputElement = this.view.querySelector("#yearsExperience") as HTMLInputElement;
        if (this._user) {
            if (this._user._experience !== undefined) {
                yearsExperience.value = this._user.experience?.toString() || "";
            }
            else {
                yearsExperience.placeholder = "leeg";
            };
        }
    }

    private displayBirthYear(): void {
        const birthDate: HTMLInputElement = this.view.querySelector("#birthDate") as HTMLInputElement;
        if (this._user) {
            if (this._user.formattedBirthdate !== undefined) {
                birthDate.value = this._user.formattedBirthdate;
            }
        }
    }

    private async updateYearExperience(): Promise<void> {
        const yearsExperience: HTMLInputElement = this.view.querySelector("#yearsExperience") as HTMLInputElement;
        if (this._user) {
            this._user.experience = parseInt(yearsExperience.value);
            if (this._user.experience >= 0) {
                await this._user.update();
            }
        }
    }

    private async updateYearBirth(): Promise<void> {
        const birthDate: HTMLInputElement = this.view.querySelector("#birthDate") as HTMLInputElement;
        if (this._user) {
            this._user.birthdate = new Date(birthDate.value);
            await this._user.update();
        }
    }

    private async deleteUser(): Promise<void> {
        if (this._user) {
            await this._user.delete();
            alert("account is verwijdered");
            url.redirect("index");
        }
    }
}
