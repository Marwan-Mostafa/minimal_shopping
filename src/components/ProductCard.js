import { html, formatPrice } from "../utils.js";
import { favorites } from "../state.js";

function FavoriteButton(productId) {
  let active = favorites.has(productId);

  const el = html`
    <button
      type="button"
      aria-label="Add to favorites"
      class="absolute top-3 right-3 grid size-10 cursor-pointer place-items-center rounded-full bg-white shadow-sm focus-visible:outline-2 focus-visible:outline-brand-pink"
    >
      <svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" stroke-linejoin="round" class="size-6" aria-hidden="true">
        <path d="M12 20.5s-8-4.9-8-11A4.5 4.5 0 0 1 12 6.8 4.5 4.5 0 0 1 20 9.5c0 6.1-8 11-8 11Z" />
      </svg>
    </button>
  `;

  const icon = el.querySelector("svg");

  const render = () => {
    el.setAttribute("aria-pressed", active);
    icon.setAttribute("fill", active ? "currentColor" : "none");
    el.classList.toggle("text-brand-pink", active);
    el.classList.toggle("text-slate-600", !active);
  };

  el.addEventListener("click", () => {
    active = favorites.toggle(productId);
    render();
  });

  render();
  return el;
}

export function ProductCard(product) {
  return html`
    <article class="relative">
      <a href="./product.html?id=${product.id}" class="block">
        <img
          src="${product.thumbnail}"
          alt="${product.title}"
          loading="lazy"
          class="aspect-square w-full rounded-card bg-gray-200 object-cover"
        />
        <div class="mt-3 flex items-start justify-between gap-4">
          <h3 class="line-clamp-2 font-medium">${product.title}</h3>
          <span class="whitespace-nowrap font-medium">${formatPrice(product.price)}</span>
        </div>
        <p class="mt-1 line-clamp-2 text-sm text-muted">${product.description}</p>
      </a>
      ${FavoriteButton(product.id)}
    </article>
  `;
}

export function ProductCardSkeleton() {
  return html`
    <div class="animate-pulse" aria-hidden="true">
      <div class="aspect-square w-full rounded-card bg-gray-200"></div>
      <div class="mt-3 h-4 w-2/3 rounded bg-gray-200"></div>
      <div class="mt-2 h-3 w-full rounded bg-gray-200"></div>
    </div>
  `;
}