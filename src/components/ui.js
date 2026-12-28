import { html, cx } from "../utils.js";

export function Button({ label, href, type = "button", className = "", onClick }) {
  const el = href
    ? html`<a href="${href}" class="${cx("btn", className)}">${label}</a>`
    : html`<button type="${type}" class="${cx("btn", className)}">${label}</button>`;

  if (onClick) el.addEventListener("click", onClick);
  return el;
}

export const gridClass = "mt-10 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4";

export function skeletons(count) {
  return Array.from(
    { length: count },
    () => html`
      <div class="animate-pulse" aria-hidden="true">
        <div class="aspect-square w-full rounded-card bg-gray-200"></div>
        <div class="mt-3 h-4 w-2/3 rounded bg-gray-200"></div>
        <div class="mt-2 h-3 w-full rounded bg-gray-200"></div>
      </div>
    `
  );
}

export function LoadError(onRetry) {
  return html`<div role="alert" class="mt-8">Couldn't load products. ${Button({ label: "Try again", onClick: onRetry })}</div>`;
}
