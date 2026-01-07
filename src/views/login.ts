import { LoginController } from "../controllers/LoginController";
import { NavController } from "../controllers/NavController";

const navView: HTMLElement = document.querySelector("nav") as HTMLElement;
new NavController(navView);

const view: HTMLElement = document.getElementById("wrapperLogin") as HTMLElement;
new LoginController(view);
