import { html } from "../utils.js";

const STAR = "M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5-5.9-3.2-5.9 3.2 1.2-6.5L2.5 9.4l6.6-.9z";

const starRow = (className) => html`
  <span class="flex w-max ${className}">
    ${Array.from({ length: 5 }, () => html`<svg viewBox="0 0 24 24" fill="currentColor" class="size-5"><path d="${STAR}" /></svg>`)}
  </span>
`;

// صف نجوم ملون فوق صف رمادي، وعرضه على قد التقييم
export function Stars(rating) {
  return html`
    <span role="img" aria-label="Rated ${rating} out of 5" class="relative inline-block align-middle">
      ${starRow("text-gray-300")}
      <span class="absolute inset-y-0 left-0 overflow-hidden" style="width: ${(rating / 5) * 100}%">${starRow("text-brand-orange")}</span>
    </span>
  `;
}

export const averageRating = (reviews) =>
  (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1);

const formatDate = (value) => new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeZone: "UTC" }).format(new Date(value));

export function Reviews(reviews) {
  return html`
    <section id="reviews" class="mt-20 scroll-mt-28">
      <h2 class="text-2xl font-medium">Reviews</h2>
      <ul class="mt-6 grid gap-6 md:grid-cols-3">
        ${reviews.map(
          ({ rating, comment, reviewerName, date }) => html`
            <li class="border-t border-gray-300 pt-5">
              ${Stars(rating)}
              <p class="mt-3">${comment}</p>
              <p class="mt-3 text-sm text-muted">${reviewerName}, ${formatDate(date)}</p>
            </li>
          `
        )}
      </ul>
    </section>
  `;
}
