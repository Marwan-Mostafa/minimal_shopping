import { Header } from "../components/Header.js";
import { ProductGrid } from "../components/ProductGrid.js";
import { CartDrawer } from "../components/CartDrawer.js";

document.querySelector("#app").append(Header(), ProductGrid({ title: "All Products", limit: 12 }), CartDrawer());