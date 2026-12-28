import { html } from "../utils.js";
import { login } from "../api.js";
import { auth } from "../state.js";
import { Button } from "./ui.js";

const messages = {
  email: {
    valueMissing: "Please enter your email address.",
    typeMismatch: "Please enter a valid email address.",
  },
  password: {
    valueMissing: "Please enter your password.",
    tooShort: "Password must be at least 6 characters.",
  },
};

function TextField({ name, label, type = "text", autocomplete, minlength, trailing }) {
  return html`
    <div>
      <label for="${name}" class="font-semibold">${label}</label>
      <div class="relative mt-2">
        <input
          id="${name}"
          name="${name}"
          type="${type}"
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

function PasswordField() {
  const toggle = html`
    <button type="button" aria-label="Show password" aria-pressed="false" class="absolute top-1/2 right-0 -translate-y-1/2 cursor-pointer rounded-full p-2 text-slate-600 transition-colors hover:text-brand-pink-dark">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="size-6" aria-hidden="true">
        <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
        <circle cx="12" cy="12" r="3" />
        <path data-slash d="M4 4l16 16" />
      </svg>
    </button>
  `;

  const field = TextField({ name: "password", label: "Password", type: "password", autocomplete: "current-password", minlength: 6, trailing: toggle });
  const input = field.querySelector("input");
  const slash = toggle.querySelector("[data-slash]");

  toggle.addEventListener("click", () => {
    const show = input.type === "password";
    input.type = show ? "text" : "password";
    slash.style.display = show ? "none" : "";
    toggle.setAttribute("aria-pressed", show);
    toggle.setAttribute("aria-label", show ? "Hide password" : "Show password");
  });

  return field;
}

function RememberMe() {
  return html`
    <label class="group flex w-fit cursor-pointer items-center gap-3">
      <input type="checkbox" name="remember" checked class="peer sr-only" />
      <span class="grid size-6 place-items-center rounded-md border-2 border-brand-orange bg-white text-white transition-colors duration-200 group-hover:border-brand-pink peer-checked:bg-brand-orange peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand-pink [&>svg]:scale-50 [&>svg]:opacity-0 [&>svg]:transition [&>svg]:duration-200 [&>svg]:ease-soft peer-checked:[&>svg]:scale-100 peer-checked:[&>svg]:opacity-100">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" class="size-4" aria-hidden="true">
          <path d="M5 12l5 5L20 7" />
        </svg>
      </span>
      Remember me
    </label>
  `;
}

export function LoginForm() {
  const submitBtn = Button({ label: "Login", type: "submit", className: "w-full" });

  const root = html`
    <main class="mx-auto w-full max-w-2xl px-6 py-16 md:py-24">
      <h1 class="text-center text-3xl font-medium">Hello Again!</h1>
      <p class="mt-2 text-center text-muted">Welcome Back You’ve Been Missed!</p>

      <form novalidate class="mt-10 space-y-5">
        <p>To login enter your email address and password</p>
        ${TextField({ name: "email", label: "Email Address", type: "email", autocomplete: "email" })}
        ${PasswordField()}
        ${RememberMe()}
        <p data-form-error role="alert" class="min-h-5 text-sm text-brand-pink-dark"></p>
        <div class="mx-auto max-w-md pt-4" data-submit></div>
      </form>
    </main>
  `;

  const form = root.querySelector("form");
  const formError = root.querySelector("[data-form-error]");
  root.querySelector("[data-submit]").append(submitBtn);

  function check(input) {
    const rule = Object.keys(messages[input.name]).find((r) => input.validity[r]);
    const text = rule ? messages[input.name][rule] : "";
    form.querySelector(`#${input.name}-error`).textContent = text;
    input.setAttribute("aria-invalid", text ? "true" : "false");
    return !text;
  }

  form.addEventListener("input", (e) => {
    if (e.target.getAttribute("aria-invalid") === "true") check(e.target);
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    formError.textContent = "";

    const { email, password, remember } = form.elements;
    const results = [email, password].map(check);
    if (results.includes(false)) {
      [email, password].find((i) => i.getAttribute("aria-invalid") === "true").focus();
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = "Logging in...";
    try {
      const user = await login({ email: email.value.trim(), password: password.value });
      auth.login(user, remember.checked);
      // replace: عشان زرار Back ميرجعش لصفحة الدخول
      location.replace("./index.html");
    } catch (error) {
      formError.textContent = error.message || "Something went wrong. Please try again.";
      submitBtn.disabled = false;
      submitBtn.textContent = "Login";
    }
  });

  return root;
}
