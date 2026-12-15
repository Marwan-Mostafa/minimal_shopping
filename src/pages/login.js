import { Header } from "../components/Header.js";
import { LoginForm } from "../components/LoginForm.js";
import { CartDrawer } from "../components/CartDrawer.js";
import { auth } from "../state.js";

// لو داخل بالفعل، مفيش داعي يشوف صفحة الدخول
if (auth.user()) location.replace("./index.html");

document.querySelector("#app").append(Header(), LoginForm(), CartDrawer());