import { html, categoryLabel } from "../utils.js";
import { getAllProducts } from "../api.js";
import { ProductCard } from "./ProductCard.js";
import { Button, LoadError, gridClass, skeletons } from "./ui.js";

const PAGE_SIZE = 12;

const SORTS = {
  "price-asc": { label: "Price: low to high", compare: (a, b) => a.price - b.price },
  "price-desc": { label: "Price: high to low", compare: (a, b) => b.price - a.price },
  name: { label: "Name", compare: (a, b) => a.title.localeCompare(b.title) },
};

// "men's" و "mens"، و "t-shirt" و "tshirt" لازم يطلّعوا نفس النتيجة
const normalize = (text) =>
  text
    .normalize("NFD")
    .replace(/[\u0300-\u036f'’-]/g, "")
    .toLowerCase();

// كل كلمة في البحث لازم تكون موجودة في الاسم أو الماركة أو القسم
function findProducts(products, { q, category, sort }) {
  const words = normalize(q).split(/\s+/).filter(Boolean);
  const found = products.filter((p) => {
    const text = normalize(`${p.title} ${p.brand ?? ""} ${categoryLabel(p.category)}`);
    return (!category || p.category === category) && words.every((word) => text.includes(word));
  });
  return SORTS[sort] ? found.sort(SORTS[sort].compare) : found;
}

export function ProductBrowser() {
  const root = html`
    <section class="mx-auto max-w-7xl px-6 py-12 md:px-12">
      <h1 class="text-center text-3xl font-medium md:text-4xl">All Products</h1>
      <form role="search" class="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div class="sm:col-span-2">
          <label for="q" class="mb-1 block text-sm font-medium">Search</label>
          <input id="q" name="q" type="search" autocomplete="off" placeholder="Name, brand or category" class="control" />
        </div>
        <div>
          <label for="category" class="mb-1 block text-sm font-medium">Category</label>
          <select id="category" name="category" class="control cursor-pointer"><option value="">All categories</option></select>
        </div>
        <div>
          <label for="sort" class="mb-1 block text-sm font-medium">Sort by</label>
          <select id="sort" name="sort" class="control cursor-pointer">
            <option value="">Featured</option>
            ${Object.entries(SORTS).map(([value, { label }]) => html`<option value="${value}">${label}</option>`)}
          </select>
        </div>
      </form>
      <p data-count role="status" class="mt-6 -mb-4 min-h-6 text-muted"></p>
      <div data-grid class="${gridClass}"></div>
      <div data-footer class="mt-10 text-center"></div>
    </section>
  `;

  const form = root.querySelector("form");
  const { q, category, sort } = form.elements;
  const count = root.querySelector("[data-count]");
  const grid = root.querySelector("[data-grid]");
  const footer = root.querySelector("[data-footer]");
  const moreBtn = Button({ label: "See More", onClick: showMore });
  const cards = new Map();

  let products = [];
  let found = [];
  let visible = 0;

  function cardFor(product, index) {
    if (!cards.has(product.id)) cards.set(product.id, ProductCard(product, index));
    return cards.get(product.id);
  }

  function showMore() {
    const next = found.slice(visible, visible + PAGE_SIZE).map(cardFor);
    const hadFocus = document.activeElement === moreBtn;
    grid.append(...next);
    visible += next.length;
    moreBtn.hidden = visible >= found.length;
    // الزرار ممكن يختفي، فبننقل الـ focus لأول منتج جديد
    if (hadFocus) next[0]?.querySelector("a").focus({ preventScroll: true });
  }

  function clear() {
    form.reset();
    apply();
    q.focus();
  }

  function apply() {
    const filters = { q: q.value.trim(), category: category.value, sort: sort.value };
    const params = new URLSearchParams(Object.entries(filters).filter(([, value]) => value));
    history.replaceState(null, "", params.size ? `?${params}` : location.pathname);

    found = findProducts(products, filters);
    visible = 0;
    grid.replaceChildren();
    count.textContent = found.length === 1 ? "1 product" : `${found.length} products`;

    if (found.length === 0) {
      const empty = html`<div class="animate-rise py-10"><p class="mb-6 text-lg">No products match your search.</p></div>`;
      empty.append(Button({ label: "Clear filters", onClick: clear }));
      footer.replaceChildren(empty);
      return;
    }
    footer.replaceChildren(moreBtn);
    showMore();
  }

  function start() {
    const slugs = [...new Set(products.map((p) => p.category))].sort();
    category.append(...slugs.map((slug) => html`<option value="${slug}">${categoryLabel(slug)}</option>`));

    const params = new URLSearchParams(location.search);
    // اللي المستخدم كتبه وقت التحميل أهم من اللي في اللينك
    q.value ||= params.get("q") ?? "";
    if (slugs.includes(params.get("category"))) category.value = params.get("category");
    if (!sort.value && SORTS[params.get("sort")]) sort.value = params.get("sort");
    apply();

    let timer;
    form.addEventListener("input", (e) => {
      clearTimeout(timer);
      timer = setTimeout(apply, e.target === q ? 200 : 0);
    });
    form.addEventListener("submit", () => {
      clearTimeout(timer);
      apply();
    });
  }

  async function load() {
    footer.replaceChildren();
    grid.replaceChildren(...skeletons(PAGE_SIZE));
    try {
      products = await getAllProducts();
    } catch (error) {
      console.error("Could not load products:", error);
      grid.replaceChildren();
      footer.replaceChildren(LoadError(load));
      return;
    }
    start();
  }

  form.addEventListener("submit", (e) => e.preventDefault());
  load();
  return root;
}
