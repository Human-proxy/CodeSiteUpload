// import { HtmlComment } from "ckeditor5";
import "../hicConfig";
import { NavController } from "../controllers/NavController";
import { QuestionController } from "../controllers/QuestionController";
import { AnswerController } from "../controllers/AnswerController";

const navbarView: HTMLElement = document.querySelector(".navbar") as HTMLElement;
new NavController(navbarView);

const questionView: HTMLElement = document.getElementById("question-view") as HTMLElement;
new QuestionController(questionView);
// new RatingController(questionView);

const questionListView: HTMLElement = document.querySelector(".question-list") as HTMLElement;
new AnswerController(questionListView);
