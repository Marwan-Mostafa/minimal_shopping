import { html } from "../utils.js";
import { getProducts } from "../api.js";
import { ProductCard, ProductCardSkeleton } from "./ProductCard.js";
import { Button } from "./ui.js";

export function ProductGrid({ title, headingLevel = 2, limit = 8, moreHref }) {
  let skip = 0;
  let total = Infinity;
  let loading = false;

  const heading = headingLevel === 1 ? html`<h1></h1>` : html`<h2></h2>`;
  heading.className = "text-center text-3xl font-medium md:text-4xl";
  heading.textContent = title;

  const root = html`
    <section class="mx-auto max-w-7xl px-6 py-12 md:px-12">
      ${heading}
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
    const hadFocus = footer.contains(document.activeElement) || status.contains(document.activeElement);
    status.replaceChildren();
    moreBtn.hidden = true;

    const skeletons = Array.from({ length: limit }, ProductCardSkeleton);
    grid.append(...skeletons);

    try {
      const data = await getProducts({ limit, skip });
      skeletons.forEach((s) => s.remove());
      const cards = data.products.map(ProductCard);
      grid.append(...cards);
      // الزرار بيختفي وقت التحميل، فبننقل الـ focus لأول منتج جديد
      if (hadFocus) cards[0]?.querySelector("a").focus({ preventScroll: true });

      skip += data.products.length;
      total = data.total;
      moreBtn.hidden = !moreHref && skip >= total;
    } catch (error) {
      console.error("Could not load products:", error);
      skeletons.forEach((s) => s.remove());
      const retry = Button({ label: "Try again", onClick: load });
      status.append("Couldn't load products. ", retry);
      if (hadFocus) retry.focus();
    } finally {
      loading = false;
    }
  }

  load();
  return root;
}
