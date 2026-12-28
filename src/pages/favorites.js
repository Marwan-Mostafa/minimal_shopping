import { html } from "../utils.js";
import { Header } from "../components/Header.js";
import { FavoritesList } from "../components/FavoritesList.js";
import { CartDrawer } from "../components/CartDrawer.js";

const main = html`<main></main>`;
main.append(FavoritesList());

document.querySelector("#app").append(Header(), main, CartDrawer());
