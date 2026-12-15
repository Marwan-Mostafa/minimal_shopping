import { html } from "../utils.js";
import { cart, auth } from "../state.js";

export function Header() {
  const user = auth.user();

  const account = user
    ? html`<button type="button" class="cursor-pointer rounded-full px-3 py-2 text-sm font-medium text-slate-600 hover:text-brand-pink">Logout</button>`
    : html`
        <a href="./login.html" class="rounded-full p-2 text-slate-600 hover:text-brand-pink" aria-label="Login">
          <svg viewBox="0 0 24 24" fill="currentColor" class="size-7" aria-hidden="true">
            <path d="M12 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10Zm0 2c-4.4 0-8 2.2-8 5v1a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-1c0-2.8-3.6-5-8-5Z" />
          </svg>
        </a>
      `;

  if (user) {
    account.addEventListener("click", () => {
      auth.logout();
      location.reload();
    });
  }

  const el = html`
    <header class="flex items-center justify-between bg-white px-6 py-4 md:px-12">
      <a href="./index.html" class="flex items-center gap-3" aria-label="Minimal Shopping, home">
        <svg viewBox="0 0 48 56" class="h-10 w-9" aria-hidden="true">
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
        <button type="button" data-cart aria-label="Open cart" class="relative cursor-pointer rounded-full p-2 text-slate-600 hover:text-brand-pink">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="size-7" aria-hidden="true">
            <path d="M3 4h2l2.4 10.2a1 1 0 0 0 1 .8h8.6a1 1 0 0 0 1-.8L20 8H6.2" />
            <circle cx="9" cy="19.5" r="1.5" />
            <circle cx="17" cy="19.5" r="1.5" />
          </svg>
          <span data-count hidden class="absolute -top-0.5 -right-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-brand-pink px-1 text-xs font-medium text-white"></span>
        </button>
        ${account}
      </div>
    </header>
  `;

  const badge = el.querySelector("[data-count]");
  const updateCount = () => {
    const n = cart.count();
    badge.textContent = n;
    badge.hidden = n === 0;
  };
  cart.subscribe(updateCount);
  updateCount();
  
  el.querySelector("[data-cart]").addEventListener("click", () => {
    document.dispatchEvent(new CustomEvent("cart:open"));
  });

  return el;
}