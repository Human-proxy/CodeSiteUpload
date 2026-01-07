import { RegisterController } from "../controllers/RegisterController";
import { NavController } from "../controllers/NavController";

const navView: HTMLElement = document.querySelector("nav") as HTMLElement;
new NavController(navView);

const view: HTMLElement = document.getElementById("register-view") as HTMLElement;
new RegisterController(view);
