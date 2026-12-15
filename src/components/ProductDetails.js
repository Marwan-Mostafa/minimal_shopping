import { html, formatPrice } from "../utils.js";
import { getProduct } from "../api.js";
import { cart } from "../state.js";
import { Button } from "./ui.js";

// M مقفولة زي الديزاين (غير متوفر)
const SIZES = [{ label: "XS" }, { label: "S" }, { label: "M", soldOut: true }, { label: "L" }];

// Radio buttons حقيقية: الكيبورد (الأسهم) والـ screen readers بيشتغلوا لوحدهم
function SizeSelector() {
    return html`
    <fieldset class="mt-10">
      <legend class="mb-3 text-sm">Size</legend>
      <div class="flex gap-4">
        ${SIZES.map(
        ({ label, soldOut }) => html`
            <label class="${soldOut ? "cursor-not-allowed" : "cursor-pointer"}">
              <input type="radio" name="size" value="${label}" class="peer sr-only" ${soldOut ? "disabled" : ""} />
              <span
                class="grid h-10 min-w-12 place-items-center rounded-md bg-gray-100 px-3 text-sm shadow-sm peer-checked:bg-gray-300 peer-checked:font-semibold peer-disabled:text-gray-300 peer-focus-visible:outline-2 peer-focus-visible:outline-brand-pink"
              >
                ${label}
              </span>
            </label>
          `
    )}
      </div>
    </fieldset>
  `;
}

function Skeleton() {
    return html`
    <div class="grid animate-pulse gap-10 md:grid-cols-2 md:gap-16" aria-hidden="true">
      <div class="aspect-square bg-gray-200"></div>
      <div class="space-y-4">
        <div class="h-6 w-20 rounded bg-gray-200"></div>
        <div class="h-10 w-2/3 rounded bg-gray-200"></div>
        <div class="h-10 w-1/3 rounded bg-gray-200"></div>
        <div class="h-24 w-full rounded bg-gray-200"></div>
      </div>
    </div>
  `;
}

function ProductView(product) {
    const specs = [product.category, product.warrantyInformation, product.shippingInformation, product.returnPolicy].filter(Boolean);

    const el = html`
    <div class="grid gap-10 md:grid-cols-2 md:gap-16">
      <img src="${product.images?.[0] ?? product.thumbnail}" alt="${product.title}" class="aspect-square w-full bg-gray-200 object-cover shadow-md" />

      <div class="font-detail">
        <span class="inline-block rounded-md bg-gray-100 px-3 py-1 text-sm font-semibold shadow-sm">${product.availabilityStatus ?? "New!"}</span>
        <h1 class="mt-3 text-4xl font-bold">${product.title}</h1>
        <p class="mt-4 text-4xl font-bold">${formatPrice(product.price)}</p>
        ${product.brand && html`<p class="mt-5 text-muted">Brand: ${product.brand}</p>`}
        <p class="mt-5 text-muted">${product.description}</p>
        <ul class="mt-5 space-y-1">
          ${specs.map((text) => html`<li>${text}</li>`)}
        </ul>

        ${SizeSelector()}

        <div data-action class="mt-10"></div>
        <p data-message role="status" class="mt-4 text-center text-sm"></p>
      </div>
    </div>
  `;

    const message = el.querySelector("[data-message]");

    const addToCart = () => {
        const size = el.querySelector('input[name="size"]:checked')?.value;
        message.classList.toggle("text-brand-pink", !size);
        if (!size) {
            message.textContent = "Please select a size.";
            return;
        }
        cart.add(product, size);
        message.textContent = "Added to Cart";
    };

    el.querySelector("[data-action]").append(Button({ label: "Add to Cart", className: "w-full", onClick: addToCart }));
    return el;
}

export function ProductDetails({ id }) {
    const root = html`<main class="mx-auto max-w-7xl px-6 py-10 md:px-12"></main>`;

    async function load() {
        if (!Number.isInteger(Number(id)) || !id) {
            root.replaceChildren(html`<p class="py-20 text-center text-muted">Product not found.</p>`);
            return;
        }

        root.replaceChildren(Skeleton());
        try {
            const product = await getProduct(id);
            document.title = `${product.title} | Minimal Shopping`;
            root.replaceChildren(ProductView(product));
        } catch {
            const box = html`<div class="py-20 text-center text-muted" role="status">Couldn't load this product. </div>`;
            box.append(Button({ label: "Try again", onClick: load }));
            root.replaceChildren(box);
        }
    }

    load();
    return root;
}