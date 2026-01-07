import { NavController } from "../controllers/NavController";
import { HomeController } from "../controllers/HomeController";
import { SearchController } from "../controllers/SearchController";

const navbarView: HTMLElement = document.querySelector(".navbar") as HTMLElement;
new NavController(navbarView);

const searchView: HTMLElement = document.getElementById("search-view") as HTMLElement;
new SearchController(searchView);

const homeView: HTMLElement = document.getElementById("home-view") as HTMLElement;
new HomeController(homeView);
