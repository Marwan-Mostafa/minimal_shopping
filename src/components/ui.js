import { html, cx } from "../utils.js";

const buttonBase =
  "cursor-pointer rounded-full bg-white px-8 py-3 font-medium text-brand-pink shadow-sm " +
  "transition-shadow hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 " +
  "focus-visible:outline-brand-pink disabled:cursor-not-allowed disabled:opacity-50";

export function Button({ label, href, type = "button", className = "", onClick }) {
  const el = href
    ? html`<a href="${href}" class="${cx(buttonBase, "inline-block", className)}">${label}</a>`
    : html`<button type="${type}" class="${cx(buttonBase, className)}">${label}</button>`;

  if (onClick) el.addEventListener("click", onClick);
  return el;
}