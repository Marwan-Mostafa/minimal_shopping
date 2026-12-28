import { html, formatPrice, replay } from "../utils.js";
import { favorites } from "../state.js";

function FavoriteButton({ id, title }) {
  const el = html`
    <button type="button" aria-label="Favorite ${title}" class="favorite-btn absolute top-3 right-3">
      <svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" stroke-linejoin="round" class="size-6" aria-hidden="true">
        <path d="M12 20.5s-8-4.9-8-11A4.5 4.5 0 0 1 12 6.8 4.5 4.5 0 0 1 20 9.5c0 6.1-8 11-8 11Z" />
      </svg>
    </button>
  `;

  const icon = el.querySelector("svg");
  const render = () => el.setAttribute("aria-pressed", favorites.has(id));

  el.addEventListener("click", () => {
    favorites.toggle(id);
    if (favorites.has(id)) replay(icon, "animate-pop");
  });

  favorites.subscribe(render);
  render();
  return el;
}

export function ProductCard(product, index = 0) {
  return html`
    <article class="group relative animate-rise" style="animation-delay: ${index * 40}ms">
      <a href="./product.html?id=${product.id}" class="block rounded-card focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-pink">
        <div class="overflow-hidden rounded-card bg-gray-200 transition-shadow duration-300 ease-soft group-hover:shadow-card">
          <img
            src="${product.thumbnail}"
            alt=""
            loading="lazy"
            class="aspect-square w-full object-cover transition-transform duration-500 ease-soft group-hover:scale-106"
          />
        </div>
        <div class="mt-3 flex items-start justify-between gap-4">
          <h3 class="line-clamp-2 font-medium transition-colors group-hover:text-brand-pink-dark">${product.title}</h3>
          <span class="whitespace-nowrap font-medium">${formatPrice(product.price)}</span>
        </div>
        <p class="mt-1 line-clamp-2 text-sm text-muted">${product.description}</p>
      </a>
      ${FavoriteButton(product)}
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
