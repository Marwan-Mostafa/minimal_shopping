import { html, categoryLabel } from "../utils.js";
import { getAllProducts } from "../api.js";
import { ProductCard } from "./ProductCard.js";
import { gridClass } from "./ui.js";

// القسم ده إضافي: لو المنتجات محمّلتش أو مفيش غير المنتج نفسه، بيفضل مخفي
export function RelatedProducts({ id, category }) {
  const root = html`
    <section hidden class="mt-20">
      <div class="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
        <h2 class="text-2xl font-medium">You may also like</h2>
        <a href="./products.html?category=${encodeURIComponent(category)}" class="link-sweep text-brand-pink-dark">See all in ${categoryLabel(category)}</a>
      </div>
      <div data-grid class="${gridClass}"></div>
    </section>
  `;

  getAllProducts()
    .then((products) => {
      const related = products.filter((p) => p.category === category && p.id !== id).slice(0, 4);
      root.querySelector("[data-grid]").append(...related.map(ProductCard));
      root.hidden = related.length === 0;
    })
    .catch((error) => console.error("Could not load related products:", error));

  return root;
}
