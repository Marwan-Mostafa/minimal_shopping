import { html, formatPrice } from "../utils.js";
import { auth, cart } from "../state.js";
import { TextField, validateForm } from "./form.js";
import { Button } from "./ui.js";

const messages = {
  name: { valueMissing: "Please enter your full name." },
  email: {
    valueMissing: "Please enter your email address.",
    typeMismatch: "Please enter a valid email address.",
  },
  address: { valueMissing: "Please enter your street address." },
  city: { valueMissing: "Please enter your city." },
};

const totalOf = (items) => items.reduce((sum, i) => sum + i.price * i.qty, 0);

function OrderSummary(items) {
  return html`
    <div>
      <ul class="divide-y divide-gray-200">
        ${items.map(
          ({ title, thumbnail, size, qty, price }) => html`
            <li class="flex gap-4 py-4">
              <img src="${thumbnail}" alt="" class="size-16 shrink-0 rounded-lg bg-gray-200 object-cover" />
              <div class="min-w-0 flex-1">
                <p class="font-medium">${title}</p>
                <p class="text-sm text-muted">${size && `Size: ${size}, `}Quantity: ${qty}</p>
              </div>
              <span class="font-medium tabular-nums">${formatPrice(price * qty)}</span>
            </li>
          `
        )}
      </ul>
      <p class="flex justify-between border-t border-gray-300 pt-5 text-lg font-medium">
        <span>Total</span>
        <span data-total class="tabular-nums">${formatPrice(totalOf(items))}</span>
      </p>
    </div>
  `;
}

function EmptyCart() {
  const el = html`
    <div class="animate-rise py-20 text-center">
      <h1 class="text-2xl font-medium">Your cart is empty</h1>
      <p class="mt-3 mb-8 text-muted">Add a product to your cart to check out.</p>
    </div>
  `;
  el.append(Button({ label: "Browse products", href: "./products.html" }));
  return el;
}

function Confirmation({ number, name, items }) {
  const el = html`
    <div class="mx-auto max-w-xl animate-rise wrap-anywhere">
      <h1 tabindex="-1" class="text-center text-3xl font-medium outline-none">Order placed</h1>
      <p class="mt-3 mb-8 text-center text-muted">
        Thank you, ${name}. Your order number is <strong class="font-semibold text-ink">${number}</strong>.
        This is a demo store, so nothing was charged and nothing will be delivered.
      </p>
      ${OrderSummary(items)}
      <div data-action class="mt-10 text-center"></div>
    </div>
  `;
  el.querySelector("[data-action]").append(Button({ label: "Continue shopping", href: "./products.html" }));
  return el;
}

export function Checkout() {
  const root = html`<main class="mx-auto w-full max-w-7xl px-6 py-12 md:px-12"></main>`;

  const page = html`
    <div class="grid gap-y-8 lg:grid-cols-2 lg:grid-rows-[auto_1fr] lg:gap-x-20">
      <div>
        <h1 class="text-3xl font-medium">Checkout</h1>
        <p class="mt-3 text-muted">This is a demo store. There is no payment, and your details are not sent or saved.</p>
      </div>
      <section aria-labelledby="summary-title" class="h-fit rounded-card bg-white p-6 shadow-xs lg:sticky lg:top-28 lg:col-start-2 lg:row-span-2 lg:row-start-1">
        <div class="flex items-baseline justify-between">
          <h2 id="summary-title" class="text-xl font-medium">Your order</h2>
          <button type="button" data-edit class="link-sweep text-sm text-brand-pink-dark">Edit cart</button>
        </div>
        <div data-summary class="mt-2"></div>
      </section>
      <form novalidate class="space-y-4">
        ${TextField({ name: "name", label: "Full name", autocomplete: "name" })}
        ${TextField({ name: "email", label: "Email address", type: "email", autocomplete: "email", value: auth.user()?.email })}
        ${TextField({ name: "address", label: "Street address", autocomplete: "street-address" })}
        ${TextField({ name: "city", label: "City", autocomplete: "address-level2" })}
        ${Button({ label: "Place order", type: "submit", className: "mt-4 w-full" })}
      </form>
    </div>
  `;

  const form = page.querySelector("form");
  const summary = page.querySelector("[data-summary]");
  const isValid = validateForm(form, messages);
  let placed = false;

  function render() {
    if (placed) return;
    const items = cart.items();
    if (items.length === 0) {
      root.replaceChildren(EmptyCart());
      return;
    }
    summary.replaceChildren(OrderSummary(items));
    // الفورم بتفضل نفسها، عشان اللي المستخدم كتبه ميضيعش
    if (!page.isConnected) root.replaceChildren(page);
  }

  page.querySelector("[data-edit]").addEventListener("click", () => {
    document.dispatchEvent(new CustomEvent("cart:open"));
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!isValid()) return;

    placed = true;
    const items = cart.takeAll();
    if (items.length === 0) {
      placed = false;
      render();
      return;
    }

    const number = `MS-${Math.floor(100000 + Math.random() * 900000)}`;
    const confirmation = Confirmation({ number, name: form.elements.name.value.trim(), items });
    root.replaceChildren(confirmation);
    document.title = "Order placed | Minimal Shopping";
    window.scrollTo(0, 0);
    confirmation.querySelector("h1").focus();
  });

  cart.subscribe(render);
  render();
  return root;
}
