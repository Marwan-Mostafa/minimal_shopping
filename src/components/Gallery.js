import { html, replay } from "../utils.js";

export function Gallery({ images, title }) {
  const root = html`
    <div>
      <img data-main src="${images[0]}" alt="${title}" class="aspect-square w-full bg-gray-200 object-cover shadow-md" />
      <div data-thumbs class="mt-4 flex flex-wrap gap-3"></div>
    </div>
  `;
  if (images.length < 2) return root;

  const main = root.querySelector("[data-main]");
  const thumbs = images.map((src, index) => {
    const thumb = html`
      <button type="button" class="thumb" aria-label="Show image ${index + 1} of ${images.length}" aria-pressed="${index === 0}">
        <img src="${src}" alt="" class="size-full object-cover" />
      </button>
    `;
    thumb.addEventListener("click", () => {
      if (thumb.getAttribute("aria-pressed") === "true") return;
      thumbs.forEach((t) => t.setAttribute("aria-pressed", t === thumb));
      main.src = src;
      replay(main, "animate-fade");
    });
    return thumb;
  });

  root.querySelector("[data-thumbs]").append(...thumbs);
  return root;
}
