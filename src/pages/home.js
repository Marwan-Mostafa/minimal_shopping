import { Header } from "../components/Header.js";
import { HeroBanner } from "../components/HeroBanner.js";
import { ProductGrid } from "../components/ProductGrid.js";
import { CartDrawer } from "../components/CartDrawer.js";

document
  .querySelector("#app")
  .append(Header(), HeroBanner(), ProductGrid({ title: "Products", limit: 8, moreHref: "./products.html" }), CartDrawer());