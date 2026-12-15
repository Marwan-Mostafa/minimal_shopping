import { html } from "../utils.js";

export function HeroBanner() {
  return html`
    <section class="relative flex min-h-56 items-center justify-center overflow-hidden bg-brand-orange px-6 md:min-h-80">
      <img src="./images/hero-pattern.svg" alt="" aria-hidden="true" class="absolute inset-0 size-full object-cover"/>
      <img src="./images/hero-person.webp" alt="" class="absolute bottom-0 left-0 hidden h-full object-contain sm:block" />
      <h2 class="relative text-center text-3xl font-medium text-white md:text-5xl">
        Get 50% Off on<br />Selected categories
      </h2>
    </section>
  `;
}