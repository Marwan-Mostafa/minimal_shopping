import { html, formatPrice, replay, categoryLabel } from "../utils.js";
import { getProduct } from "../api.js";
import { cart } from "../state.js";
import { Gallery } from "./Gallery.js";
import { RelatedProducts } from "./RelatedProducts.js";
import { Reviews, Stars, averageRating } from "./Reviews.js";
import { Button } from "./ui.js";

const CLOTHES = [{ label: "XS" }, { label: "S" }, { label: "M", soldOut: true }, { label: "L" }]; // M مقفولة زي الديزاين
const SHOES = ["38", "39", "40", "41", "42"].map((label) => ({ label }));

// الـ API مفيهوش مقاسات، فبنحددها من القسم. باقي المنتجات ملهاش مقاس.
const SIZES = {
  tops: CLOTHES,
  "mens-shirts": CLOTHES,
  "womens-dresses": CLOTHES,
  "mens-shoes": SHOES,
  "womens-shoes": SHOES,
};

// Radio buttons حقيقية: الكيبورد (الأسهم) والـ screen readers بيشتغلوا لوحدهم
function SizeSelector(sizes) {
    return html`
    <fieldset class="mt-10">
      <legend class="mb-3 text-sm">Size</legend>
      <div class="flex flex-wrap gap-4">
        ${sizes.map(
        ({ label, soldOut }) => html`
            <label class="${soldOut ? "cursor-not-allowed" : "cursor-pointer"}">
              <input type="radio" name="size" value="${label}" class="peer sr-only" ${soldOut ? "disabled" : ""} />
              <span class="size-chip">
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
    const specs = [categoryLabel(product.category), product.warrantyInformation, product.shippingInformation, product.returnPolicy].filter(Boolean);

    const sizes = SIZES[product.category];
    const soldOut = product.stock === 0;
    const images = product.images?.length ? product.images : [product.thumbnail];
    const reviews = product.reviews ?? [];
    // تقييم الـ API مش متوسط المراجعات المعروضة، فبنحسبه منها
    const rating = averageRating(reviews);

    const el = html`
    <div class="grid animate-rise gap-10 md:grid-cols-2 md:gap-16">
      ${Gallery({ images, title: product.title })}

      <div class="font-detail">
        <span class="inline-block rounded-md bg-gray-100 px-3 py-1 text-sm font-semibold shadow-sm">${product.availabilityStatus ?? "New!"}</span>
        <h1 class="mt-3 text-4xl font-bold">${product.title}</h1>
        ${reviews.length > 0 && html`
          <p class="mt-3 flex items-center gap-3 text-sm">
            ${Stars(rating)}
            <a href="#reviews" class="link-sweep">${rating} from ${reviews.length} ${reviews.length === 1 ? "review" : "reviews"}</a>
          </p>
        `}
        <p class="mt-4 text-4xl font-bold">${formatPrice(product.price)}</p>
        ${product.brand && html`<p class="mt-5 text-muted">Brand: ${product.brand}</p>`}
        <p class="mt-5 text-muted">${product.description}</p>
        <ul class="mt-5 space-y-1">
          ${specs.map((text) => html`<li>${text}</li>`)}
        </ul>

        ${sizes && SizeSelector(sizes)}

        <div data-action class="mt-10"></div>
        <p data-message role="status" class="mt-4 text-center text-sm"></p>
      </div>
    </div>
  `;

    const message = el.querySelector("[data-message]");

    const show = (text, isError) => {
        message.textContent = text;
        message.classList.toggle("text-brand-pink-dark", isError);
        replay(message, "animate-rise");
    };

    const addToCart = () => {
        const size = el.querySelector('input[name="size"]:checked')?.value;
        if (sizes && !size) {
            show("Please select a size.", true);
            el.querySelector('input[name="size"]').focus();
            return;
        }
        const added = cart.add(product, size);
        show(added ? "Added to Cart" : "You already have all we have in stock.", !added);
    };

    const button = Button({ label: soldOut ? "Out of Stock" : "Add to Cart", className: "w-full", onClick: addToCart });
    button.disabled = soldOut;
    el.querySelector("[data-action]").append(button);
    return el;
}

export function ProductDetails({ id }) {
    const root = html`<main class="mx-auto max-w-7xl px-6 py-10 md:px-12"></main>`;

    function showNotFound() {
        document.title = "Product not found | Minimal Shopping";
        const box = html`<div class="py-20 text-center"><h1 class="mb-6 text-2xl font-medium">Product not found</h1></div>`;
        box.append(Button({ label: "See all products", href: "./products.html" }));
        root.replaceChildren(box);
    }

    async function load() {
        if (!/^[1-9]\d*$/.test(id ?? "")) {
            showNotFound();
            return;
        }

        root.replaceChildren(Skeleton());
        try {
            const product = await getProduct(id);
            document.title = `${product.title} | Minimal Shopping`;
            root.replaceChildren(ProductView(product));
            if (product.reviews?.length) root.append(Reviews(product.reviews));
            root.append(RelatedProducts(product));
            // المتصفح بيدوّر على #reviews قبل ما المنتج يحمّل
            if (location.hash === "#reviews") root.querySelector("#reviews")?.scrollIntoView();
        } catch (error) {
            if (error.status === 404) {
                showNotFound();
                return;
            }
            const box = html`<div class="py-20 text-center text-muted" role="alert">Couldn't load this product. </div>`;
            box.append(Button({ label: "Try again", onClick: load }));
            root.replaceChildren(box);
        }
    }

    load();
    return root;
}
