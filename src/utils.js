const entities = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
const escapeHTML = (value) => String(value).replace(/[&<>"']/g, (c) => entities[c]);

export function html(strings, ...values) {
  const nodes = [];

  const toMarkup = (value) => {
    if (value == null || value === false) return "";
    if (Array.isArray(value)) return value.map(toMarkup).join("");
    if (value instanceof Node) {
      nodes.push(value);
      return `<template data-slot="${nodes.length - 1}"></template>`;
    }
    return escapeHTML(value);
  };

  const markup = strings.reduce(
    (out, str, i) => out + str + (i < values.length ? toMarkup(values[i]) : ""),
    ""
  );

  const tpl = document.createElement("template");
  tpl.innerHTML = markup.trim();
  tpl.content.querySelectorAll("template[data-slot]").forEach((slot) => {
    slot.replaceWith(nodes[slot.dataset.slot]);
  });
  return tpl.content.firstElementChild;
}

export const cx = (...classes) => classes.filter(Boolean).join(" ");

export const formatPrice = (value) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(value);

export const categoryLabel = (slug) => slug.charAt(0).toUpperCase() + slug.slice(1).replaceAll("-", " ");

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

// الحركة ممكن تقف لو الصفحة مش ظاهرة، فمش بنستنى أكتر من مدتها بكتير
function finished(animation, duration) {
  return Promise.race([
    animation.finished.catch(() => {}),
    new Promise((resolve) => setTimeout(resolve, duration + 100)),
  ]);
}

// بتعيد تشغيل animation من الأول، حتى لو لسه شغالة
export function replay(el, className) {
  el.classList.remove(className);
  void el.offsetWidth;
  el.classList.add(className);
}

// بتخفي العنصر بنعومة وبعدها تشيله
export async function fadeOut(el) {
  el.inert = true;
  if (!reducedMotion.matches) {
    const frames = [{ opacity: 1 }, { opacity: 0, transform: "scale(0.95)" }];
    await finished(el.animate(frames, { duration: 200, easing: "ease-out", fill: "forwards" }), 200);
  }
  el.remove();
}

// بتقفل العنصر بنعومة وبعدها تشيله
export async function collapse(el) {
  el.inert = true;
  if (!reducedMotion.matches) {
    el.style.overflow = "hidden";
    const frames = [
      { height: `${el.offsetHeight}px`, opacity: 1 },
      { height: 0, paddingBlock: 0, opacity: 0 },
    ];
    await finished(el.animate(frames, { duration: 220, easing: "ease-out" }), 220);
  }
  el.remove();
}
