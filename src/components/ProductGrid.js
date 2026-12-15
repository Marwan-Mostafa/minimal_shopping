import { html } from "../utils.js";
import { getProducts } from "../api.js";
import { ProductCard, ProductCardSkeleton } from "./ProductCard.js";
import { Button } from "./ui.js";

export function ProductGrid({ title, limit = 8, moreHref }) {
  let skip = 0;
  let total = Infinity;
  let loading = false;

  const root = html`
    <section class="mx-auto max-w-7xl px-6 py-12 md:px-12">
      <h2 class="text-center text-3xl font-medium md:text-4xl">${title}</h2>
      <div data-grid class="mt-10 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4"></div>
      <div data-status class="mt-8 text-center text-muted" role="status"></div>
      <div data-footer class="mt-10 flex justify-center"></div>
    </section>
  `;

  const grid = root.querySelector("[data-grid]");
  const status = root.querySelector("[data-status]");
  const footer = root.querySelector("[data-footer]");

  const moreBtn = Button({ label: "See More", href: moreHref, onClick: moreHref ? undefined : load });
  moreBtn.hidden = true;
  footer.append(moreBtn);

  async function load() {
    if (loading) return;
    loading = true;
    status.replaceChildren();
    moreBtn.hidden = true;

    const skeletons = Array.from({ length: limit }, ProductCardSkeleton);
    grid.append(...skeletons);

    try {
      const data = await getProducts({ limit, skip });
      skeletons.forEach((s) => s.remove());
      grid.append(...data.products.map(ProductCard));

      skip += data.products.length;
      total = data.total;
      moreBtn.hidden = !moreHref && skip >= total;
    } catch(error) {
        console.log("Product Error:", error)
      skeletons.forEach((s) => s.remove());
      status.append("Couldn't load products. ", Button({ label: "Try again", onClick: load }));
    } finally {
      loading = false;
    }
  }

  load();
  return root;
}