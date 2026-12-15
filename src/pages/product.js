import { Header } from "../components/Header.js";
import { ProductDetails } from "../components/ProductDetails.js";
import { CartDrawer } from "../components/CartDrawer.js";

const id = new URLSearchParams(location.search).get("id");

document.querySelector("#app").append(Header(), ProductDetails({ id }), CartDrawer());