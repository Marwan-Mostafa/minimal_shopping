import { html, replay } from "../utils.js";
import { cart, auth, favorites } from "../state.js";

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

  const button = html`<button type="button" class="link-sweep mx-2 sm:mx-3 my-2 text-sm font-medium text-slate-600">Logout</button>`;
  button.addEventListener("click", auth.logout);
  return button;
}

// بتعرض العدد فوق الأيقونة وتحدّثه مع كل تغيير
function showCount(control, store, getCount, label) {
  const badge = control.querySelector("[data-count]");
  let shown = getCount();
  const update = () => {
    const n = getCount();
    badge.textContent = n;
    badge.hidden = n === 0;
    control.setAttribute("aria-label", n === 0 ? label : `${label}, ${n} ${n === 1 ? "item" : "items"}`);
    if (n > shown) replay(badge, "animate-pop");
    shown = n;
  };
  store.subscribe(update);
  update();
}

export function Header() {
  const el = html`
    <header class="sticky top-0 z-40 flex items-center justify-between bg-white/90 px-4 py-4 shadow-xs backdrop-blur-md sm:px-6 md:px-12">
      <a href="./index.html" class="group flex items-center gap-2 sm:gap-3" aria-label="Minimal Shopping, home">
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
        <span class="bg-linear-to-r from-brand-orange to-brand-pink bg-clip-text text-xl leading-tight font-medium text-transparent sm:text-2xl md:text-3xl">
          Minimal Shopping
        </span>
      </a>

      <div class="flex items-center sm:gap-1">
        <a href="./favorites.html" data-favorites class="icon-btn relative">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" class="size-7" aria-hidden="true">
            <path d="M12 20.5s-8-4.9-8-11A4.5 4.5 0 0 1 12 6.8 4.5 4.5 0 0 1 20 9.5c0 6.1-8 11-8 11Z" />
          </svg>
          <span data-count hidden class="count-badge"></span>
        </a>
        <button type="button" data-cart aria-label="Open cart" class="icon-btn relative">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="size-7" aria-hidden="true">
            <path d="M3 4h2l2.4 10.2a1 1 0 0 0 1 .8h8.6a1 1 0 0 0 1-.8L20 8H6.2" />
            <circle cx="9" cy="19.5" r="1.5" />
            <circle cx="17" cy="19.5" r="1.5" />
          </svg>
          <span data-count hidden class="count-badge"></span>
        </button>
        <div data-account class="flex"></div>
      </div>
    </header>
  `;

  const cartBtn = el.querySelector("[data-cart]");
  showCount(cartBtn, cart, cart.count, "Open cart");

  const favoritesLink = el.querySelector("[data-favorites]");
  showCount(favoritesLink, favorites, () => favorites.ids().length, "Favorites");
  if (location.pathname.endsWith("/favorites.html")) favoritesLink.setAttribute("aria-current", "page");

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
