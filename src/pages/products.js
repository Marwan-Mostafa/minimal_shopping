import { html } from "../utils.js";
import { Header } from "../components/Header.js";
import { ProductBrowser } from "../components/ProductBrowser.js";
import { CartDrawer } from "../components/CartDrawer.js";

const main = html`<main></main>`;
main.append(ProductBrowser());

document.querySelector("#app").append(Header(), main, CartDrawer());
