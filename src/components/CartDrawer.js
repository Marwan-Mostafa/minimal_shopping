import { html, formatPrice } from "../utils.js";
import { cart } from "../state.js";

function CartItem(item) {
    const el = html`
    <li class="flex gap-4 py-4">
      <img src="${item.thumbnail}" alt="" class="size-20 shrink-0 rounded-lg bg-gray-200 object-cover" />
      <div class="flex min-w-0 flex-1 flex-col">
        <div class="flex justify-between gap-3">
          <h3 class="line-clamp-2 font-medium">${item.title}</h3>
          <span class="whitespace-nowrap font-medium">${formatPrice(item.price * item.qty)}</span>
        </div>
        <p class="text-sm text-muted">Size: ${item.size}</p>
        <div class="mt-auto flex items-center justify-between pt-2">
          <div class="flex items-center gap-3">
            <button type="button" data-dec aria-label="Decrease quantity" class="size-8 cursor-pointer rounded-full bg-gray-100 hover:bg-gray-200">−</button>
            <span class="min-w-4 text-center">${item.qty}</span>
            <button type="button" data-inc aria-label="Increase quantity" class="size-8 cursor-pointer rounded-full bg-gray-100 hover:bg-gray-200">+</button>
          </div>
          <button type="button" data-remove class="cursor-pointer text-sm text-brand-pink hover:underline">Remove</button>
        </div>
      </div>
    </li>
  `;

    el.querySelector("[data-dec]").addEventListener("click", () => cart.setQty(item.key, item.qty - 1));
    el.querySelector("[data-inc]").addEventListener("click", () => cart.setQty(item.key, item.qty + 1));
    el.querySelector("[data-remove]").addEventListener("click", () => cart.setQty(item.key, 0));
    return el;
}

export function CartDrawer() {
    const root = html`
    <div class="group invisible fixed inset-0 z-50 transition-[visibility] duration-300 data-[open]:visible">
      <div data-overlay class="absolute inset-0 bg-black/40 opacity-0 transition-opacity duration-300 group-data-[open]:opacity-100"></div>
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Shopping cart"
        class="absolute top-0 right-0 flex h-full w-full max-w-md translate-x-full flex-col bg-white shadow-xl transition-transform duration-300 group-data-[open]:translate-x-0"
      >
        <div class="flex items-center justify-between border-b border-gray-200 px-6 py-4">
          <h2 class="text-xl font-medium">Your Cart</h2>
          <button type="button" data-close aria-label="Close cart" class="cursor-pointer rounded-full p-2 hover:bg-gray-100">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" class="size-5" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>
        <ul data-list class="flex-1 divide-y divide-gray-100 overflow-y-auto px-6"></ul>
        <div data-footer class="flex justify-between border-t border-gray-200 px-6 py-5 text-lg font-medium">
          <span>Total</span>
          <span data-total></span>
        </div>
      </aside>
    </div>
  `;

    const list = root.querySelector("[data-list]");
    const footer = root.querySelector("[data-footer]");
    const total = root.querySelector("[data-total]");
    const closeBtn = root.querySelector("[data-close]");
    let opener = null;

    function render() {
        const items = cart.items();
        footer.hidden = items.length === 0;
        total.textContent = formatPrice(cart.total());

        if (items.length === 0) {
            list.replaceChildren(html`<li class="py-16 text-center text-muted">Your cart is empty</li>`);
        } else {
            list.replaceChildren(...items.map(CartItem));
        }
    }

    function open() {
        opener = document.activeElement;
        root.dataset.open = "";
        closeBtn.focus();
    }

    function close() {
        delete root.dataset.open;
        opener?.focus();
    }

    root.querySelector("[data-overlay]").addEventListener("click", close);
    closeBtn.addEventListener("click", close);
    document.addEventListener("keydown", (e) => e.key === "Escape" && close());
    document.addEventListener("cart:open", open);
    cart.subscribe(render);

    render();
    return root;
}