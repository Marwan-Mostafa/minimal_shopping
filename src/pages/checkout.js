import { Header } from "../components/Header.js";
import { Checkout } from "../components/Checkout.js";
import { CartDrawer } from "../components/CartDrawer.js";

document.querySelector("#app").append(Header(), Checkout(), CartDrawer());
