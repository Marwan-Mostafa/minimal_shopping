import { html } from "../utils.js";
import { Header } from "../components/Header.js";
import { ProductGrid } from "../components/ProductGrid.js";
import { CartDrawer } from "../components/CartDrawer.js";

const main = html`<main></main>`;
main.append(ProductGrid({ title: "All Products", headingLevel: 1, limit: 12 }));

document.querySelector("#app").append(Header(), main, CartDrawer());
