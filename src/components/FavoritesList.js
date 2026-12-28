import { html, fadeOut } from "../utils.js";
import { getAllProducts } from "../api.js";
import { favorites } from "../state.js";
import { ProductCard } from "./ProductCard.js";
import { Button, LoadError, gridClass, skeletons } from "./ui.js";

export function FavoritesList() {
  const root = html`
    <section class="mx-auto max-w-7xl px-6 py-12 md:px-12">
      <h1 tabindex="-1" class="text-center text-3xl font-medium outline-none md:text-4xl">Favorites</h1>
      <div data-grid class="${gridClass}"></div>
      <div data-status class="text-center text-muted"></div>
    </section>
  `;

  const heading = root.querySelector("h1");
  const grid = root.querySelector("[data-grid]");
  const status = root.querySelector("[data-status]");
  const cards = new Map();
  let products = null;
  let loading = false;

  async function removeCard(id) {
    const card = cards.get(id);
    const hadFocus = card.contains(document.activeElement);
    const order = [...grid.children].filter((el) => el === card || !el.inert);
    const index = order.indexOf(card);
    const neighbour = order[index + 1] ?? order[index - 1];
    cards.delete(id);

    if (hadFocus) (neighbour?.querySelector("button") ?? heading).focus();
    await fadeOut(card);
    if (cards.size === 0) showEmpty();
  }

  function showEmpty() {
    const empty = html`
      <div class="animate-rise py-10">
        <p class="mb-6 text-lg">You have no favorites yet. Select the heart on a product to save it here.</p>
      </div>
    `;
    empty.append(Button({ label: "Browse products", href: "./products.html" }));
    status.replaceChildren(empty);
  }

  function render() {
    if (!products) {
      load();
      return;
    }
    // الأحدث الأول
    const wanted = favorites.ids().slice().reverse().map((id) => products.get(id)).filter(Boolean);
    const ids = new Set(wanted.map((p) => p.id));
    [...cards.keys()].filter((id) => !ids.has(id)).forEach(removeCard);

    const added = wanted.filter((p) => !cards.has(p.id));
    added.forEach((product, index) => cards.set(product.id, ProductCard(product, index)));
    if (added.length) grid.prepend(...added.map((p) => cards.get(p.id)));

    if (wanted.length > 0) status.replaceChildren();
    else if (grid.childElementCount === 0) showEmpty();
  }

  async function load() {
    if (loading) return;
    // مفيش مفضلة يعني مفيش حاجة نحمّلها
    if (favorites.ids().length === 0) {
      showEmpty();
      return;
    }
    loading = true;
    status.replaceChildren();
    grid.replaceChildren(...skeletons(Math.min(favorites.ids().length, 8)));
    try {
      const all = await getAllProducts();
      products = new Map(all.map((p) => [p.id, p]));
      grid.replaceChildren();
      if (products.size > 0) favorites.prune((id) => products.has(id));
      render();
    } catch (error) {
      console.error("Could not load products:", error);
      grid.replaceChildren();
      status.replaceChildren(LoadError(load));
    } finally {
      loading = false;
    }
  }

  favorites.subscribe(render);
  load();
  return root;
}
