import { about } from "./about";
import { category } from "./category";
import { home } from "./home";
import { photo } from "./photo";
import { project } from "./project";
import { settings } from "./settings";

export const schemaTypes = [photo, home, project, category, about, settings];

export const singletons = new Set(["home", "about", "settings"]);
