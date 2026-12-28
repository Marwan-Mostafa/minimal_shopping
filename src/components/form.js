import { html } from "../utils.js";

export function TextField({ name, label, type = "text", autocomplete, minlength, value = "", trailing }) {
  return html`
    <div>
      <label for="${name}" class="font-semibold">${label}</label>
      <div class="relative mt-2">
        <input
          id="${name}"
          name="${name}"
          type="${type}"
          value="${value}"
          autocomplete="${autocomplete}"
          minlength="${minlength}"
          required
          aria-describedby="${name}-error"
          class="field"
        />
        ${trailing}
      </div>
      <p id="${name}-error" role="alert" class="mt-1 min-h-5 text-sm text-brand-pink-dark"></p>
    </div>
  `;
}

// messages: لكل حقل، رسالة لكل نوع خطأ من ValidityState
export function validateForm(form, messages) {
  const inputs = Object.keys(messages).map((name) => form.elements[name]);

  function check(input) {
    const blank = input.type !== "password" && !input.value.trim();
    const rule = blank ? "valueMissing" : Object.keys(messages[input.name]).find((r) => input.validity[r]);
    const text = rule ? messages[input.name][rule] : "";
    form.querySelector(`#${input.name}-error`).textContent = text;
    input.setAttribute("aria-invalid", text ? "true" : "false");
    return !text;
  }

  form.addEventListener("input", (e) => {
    if (e.target.getAttribute("aria-invalid") === "true") check(e.target);
  });

  // بترجع true لو كله صح، وإلا بتقف عند أول حقل فيه خطأ
  return () => {
    const invalid = inputs.filter((input) => !check(input));
    invalid[0]?.focus();
    return invalid.length === 0;
  };
}
