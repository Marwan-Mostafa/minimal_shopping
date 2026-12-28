import { html } from "../utils.js";
import { Header } from "../components/Header.js";
import { HeroBanner } from "../components/HeroBanner.js";
import { ProductGrid } from "../components/ProductGrid.js";
import { CartDrawer } from "../components/CartDrawer.js";

const main = html`<main></main>`;
main.append(HeroBanner(), ProductGrid({ title: "Products", limit: 8, moreHref: "./products.html" }));

document.querySelector("#app").append(Header(), main, CartDrawer());
