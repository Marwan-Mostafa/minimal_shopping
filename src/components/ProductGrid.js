import { html } from "../utils.js";
import { getProducts } from "../api.js";
import { ProductCard } from "./ProductCard.js";
import { Button, LoadError, gridClass, skeletons } from "./ui.js";

// أول منتجات في الصفحة الرئيسية، ومعاها لينك لباقي المنتجات
export function ProductGrid({ title, limit = 8, moreHref }) {
  const root = html`
    <section class="mx-auto max-w-7xl px-6 py-12 md:px-12">
      <h2 class="text-center text-3xl font-medium md:text-4xl">${title}</h2>
      <div data-grid class="${gridClass}"></div>
      <div data-status class="text-center text-muted" role="status"></div>
      <div class="mt-10 flex justify-center">${Button({ label: "See More", href: moreHref })}</div>
    </section>
  `;

  const grid = root.querySelector("[data-grid]");
  const status = root.querySelector("[data-status]");

  async function load() {
    status.replaceChildren();
    grid.replaceChildren(...skeletons(limit));
    try {
      const { products } = await getProducts({ limit });
      grid.replaceChildren(...products.map(ProductCard));
    } catch (error) {
      console.error("Could not load products:", error);
      grid.replaceChildren();
      status.replaceChildren(LoadError(load));
    }
  }

  load();
  return root;
}
