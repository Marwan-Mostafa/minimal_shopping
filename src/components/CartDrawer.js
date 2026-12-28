import { html, formatPrice, replay, collapse } from "../utils.js";
import { cart } from "../state.js";
import { Button } from "./ui.js";

function CartItem({ key, title, thumbnail, size }) {
  const el = html`
    <li class="flex gap-4 py-4">
      <img src="${thumbnail}" alt="" class="size-20 shrink-0 rounded-lg bg-gray-200 object-cover" />
      <div class="flex min-w-0 flex-1 flex-col">
        <div class="flex justify-between gap-3">
          <h3 class="line-clamp-2 font-medium">${title}</h3>
          <span data-price class="whitespace-nowrap font-medium tabular-nums"></span>
        </div>
        ${size && html`<p class="text-sm text-muted">Size: ${size}</p>`}
        <div class="mt-auto flex items-center justify-between pt-2">
          <div class="flex items-center gap-3">
            <button type="button" data-dec aria-label="Decrease quantity of ${title}" class="qty-btn">−</button>
            <span data-qty class="min-w-4 text-center tabular-nums"></span>
            <button type="button" data-inc aria-label="Increase quantity of ${title}" class="qty-btn">+</button>
          </div>
          <button type="button" data-remove aria-label="Remove ${title}" class="link-sweep text-sm text-brand-pink-dark">Remove</button>
        </div>
      </div>
    </li>
  `;

  const price = el.querySelector("[data-price]");
  const qty = el.querySelector("[data-qty]");
  const inc = el.querySelector("[data-inc]");

  el.querySelector("[data-dec]").addEventListener("click", () => cart.changeQty(key, -1));
  inc.addEventListener("click", () => cart.changeQty(key, 1));
  el.querySelector("[data-remove]").addEventListener("click", () => cart.remove(key));

  // بنحدّث الأرقام بس، عشان الـ focus يفضل على الزرار
  const update = (item) => {
    const text = String(item.qty);
    if (qty.textContent && qty.textContent !== text) replay(qty, "animate-pop");
    qty.textContent = text;
    price.textContent = formatPrice(item.price * item.qty);

    const limited = cart.atLimit(item);
    inc.setAttribute("aria-disabled", limited);
    inc.title = limited ? "No more in stock" : "";
  };

  return { el, update };
}

export function CartDrawer() {
  // <dialog> بيقفل الـ focus جواه، وبيتقفل بـ Escape، وبيرجّع الـ focus لوحده
  const root = html`
    <dialog aria-labelledby="cart-title" class="cart-drawer flex-col bg-white text-ink shadow-xl open:flex">
      <div class="flex items-center justify-between border-b border-gray-200 px-6 py-4">
        <h2 id="cart-title" class="text-xl font-medium">Your Cart</h2>
        <button type="button" data-close aria-label="Close cart" class="icon-btn hover:rotate-90">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" class="size-5" aria-hidden="true">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </div>
      <p data-empty class="px-6 py-16 text-center text-muted">Your cart is empty</p>
      <ul data-list class="flex-1 divide-y divide-gray-100 overflow-y-auto px-6"></ul>
      <div data-footer class="border-t border-gray-200 px-6 py-5">
        <p class="mb-4 flex justify-between text-lg font-medium">
          <span>Total</span>
          <span data-total class="tabular-nums"></span>
        </p>
      </div>
    </dialog>
  `;

  const list = root.querySelector("[data-list]");
  const empty = root.querySelector("[data-empty]");
  const footer = root.querySelector("[data-footer]");
  const total = root.querySelector("[data-total]");
  const closeBtn = root.querySelector("[data-close]");
  const rows = new Map();

  const checkoutLink = Button({ label: "Checkout", href: "./checkout.html", className: "w-full bg-gray-100" });
  footer.append(checkoutLink);

  function removeRow(key) {
    const { el } = rows.get(key);
    const hadFocus = el.contains(document.activeElement);
    const neighbour = el.nextElementSibling ?? el.previousElementSibling;
    rows.delete(key);

    if (hadFocus) (neighbour?.querySelector("[data-remove]") ?? closeBtn).focus();
    if (root.open) collapse(el);
    else el.remove();
  }

  function render() {
    const items = cart.items();
    const keys = new Set(items.map((i) => i.key));
    [...rows.keys()].filter((key) => !keys.has(key)).forEach(removeRow);

    items.forEach((item) => {
      if (!rows.has(item.key)) {
        const row = CartItem(item);
        rows.set(item.key, row);
        list.append(row.el);
      }
      rows.get(item.key).update(item);
    });

    empty.hidden = items.length > 0;
    footer.hidden = items.length === 0;
    total.textContent = formatPrice(cart.total());
  }

  closeBtn.addEventListener("click", () => root.close());
  checkoutLink.addEventListener("click", (e) => {
    // في صفحة الدفع نفسها بنقفل السلة بس، عشان بيانات الفورم متضيعش
    if (!location.pathname.endsWith("/checkout.html")) return;
    e.preventDefault();
    root.close();
  });
  root.addEventListener("click", (e) => e.target === root && root.close());
  document.addEventListener("cart:open", () => !root.open && root.showModal());
  cart.subscribe(render);

  render();
  return root;
}
