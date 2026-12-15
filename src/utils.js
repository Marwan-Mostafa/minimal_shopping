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