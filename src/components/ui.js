import { html, cx } from "../utils.js";

export function Button({ label, href, type = "button", className = "", onClick }) {
  const el = href
    ? html`<a href="${href}" class="${cx("btn", className)}">${label}</a>`
    : html`<button type="${type}" class="${cx("btn", className)}">${label}</button>`;

  if (onClick) el.addEventListener("click", onClick);
  return el;
}
