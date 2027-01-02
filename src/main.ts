import "./styles.css";
import "./menu.css";
import "./start.css";
import { mountRace } from "./game/engine";

const host = document.getElementById("game");
if (host) mountRace(host);
