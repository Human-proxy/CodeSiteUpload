import "../hicConfig";
import { NavController } from "../controllers/NavController";
import { SubmitController } from "../controllers/SubmitController";

const navView: HTMLElement = document.querySelector("nav") as HTMLElement;
new NavController(navView);

const submitView: HTMLElement = document.querySelector("main") as HTMLElement;
new SubmitController(submitView);
