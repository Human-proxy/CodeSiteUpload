import "../hicConfig";
import { NavController } from "../controllers/NavController";
import { ProfileController } from "../controllers/ProfileController";

const navbarView: HTMLElement = document.querySelector(".navbar") as HTMLElement;
new NavController(navbarView);

const profileView: HTMLElement = document.querySelector(".main-content") as HTMLElement;
new ProfileController(profileView);
