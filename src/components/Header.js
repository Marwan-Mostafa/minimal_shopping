import { html, replay } from "../utils.js";
import { cart, auth } from "../state.js";

function Account() {
  if (!auth.user()) {
    return html`
      <a href="./login.html" class="icon-btn" aria-label="Login">
        <svg viewBox="0 0 24 24" fill="currentColor" class="size-7" aria-hidden="true">
          <path d="M12 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10Zm0 2c-4.4 0-8 2.2-8 5v1a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-1c0-2.8-3.6-5-8-5Z" />
        </svg>
      </a>
    `;
  }

  const button = html`<button type="button" class="link-sweep mx-3 my-2 text-sm font-medium text-slate-600">Logout</button>`;
  button.addEventListener("click", auth.logout);
  return button;
}

export function Header() {
  const el = html`
    <header class="sticky top-0 z-40 flex items-center justify-between bg-white/90 px-6 py-4 shadow-xs backdrop-blur-md md:px-12">
      <a href="./index.html" class="group flex items-center gap-3" aria-label="Minimal Shopping, home">
        <svg viewBox="0 0 48 56" class="h-10 w-9 transition-transform duration-300 ease-soft group-hover:-rotate-6 group-hover:scale-105" aria-hidden="true">
          <defs>
            <linearGradient id="logo-gradient" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stop-color="#ff8a00" />
              <stop offset="1" stop-color="#f0145a" />
            </linearGradient>
          </defs>
          <path d="M14 18v-4a10 10 0 0 1 20 0v4" fill="none" stroke="#f9a58a" stroke-width="3" stroke-linecap="round" />
          <rect x="4" y="18" width="40" height="34" rx="4" fill="url(#logo-gradient)" />
          <path d="M16 28l5-3h6l5 3-2 5-3-1v9h-6v-9l-3 1z" fill="#ffd166" />
        </svg>
        <span class="bg-linear-to-r from-brand-orange to-brand-pink bg-clip-text text-2xl font-medium text-transparent md:text-3xl">
          Minimal Shopping
        </span>
      </a>

      <div class="flex items-center gap-1">
        <button type="button" data-cart aria-label="Open cart" class="icon-btn relative">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="size-7" aria-hidden="true">
            <path d="M3 4h2l2.4 10.2a1 1 0 0 0 1 .8h8.6a1 1 0 0 0 1-.8L20 8H6.2" />
            <circle cx="9" cy="19.5" r="1.5" />
            <circle cx="17" cy="19.5" r="1.5" />
          </svg>
          <span data-count hidden class="absolute -top-0.5 -right-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-brand-pink-dark px-1 text-xs font-medium text-white"></span>
        </button>
        <div data-account class="flex"></div>
      </div>
    </header>
  `;

  const cartBtn = el.querySelector("[data-cart]");
  const badge = el.querySelector("[data-count]");
  let shown = 0;
  const updateCount = () => {
    const n = cart.count();
    badge.textContent = n;
    badge.hidden = n === 0;
    cartBtn.setAttribute("aria-label", n === 0 ? "Open cart" : `Open cart, ${n} ${n === 1 ? "item" : "items"}`);
    if (n > shown) replay(badge, "animate-pop");
    shown = n;
  };
  cart.subscribe(updateCount);
  updateCount();

  const account = el.querySelector("[data-account]");
  const updateAccount = () => {
    const hadFocus = account.contains(document.activeElement);
    account.replaceChildren(Account());
    if (hadFocus) account.firstElementChild.focus();
  };
  auth.subscribe(updateAccount);
  updateAccount();

  cartBtn.addEventListener("click", () => {
    document.dispatchEvent(new CustomEvent("cart:open"));
  });

  return el;
}
