import { parseContact, type ContactErrors } from "../lib/contact";

const FIELDS = ["name", "email", "message"] as const;
const SENT = "Message sent. I'll reply by email.";
const INVALID = "Some details need fixing.";
const LIMITED = "Too many messages right now. Try again later.";
const FAILED = "Your message couldn't be sent. Try again in a few minutes.";
const OFFLINE = "Couldn't reach the form service. Check your connection and try again.";

export function setupContactForm(form: HTMLFormElement, onSent: () => void): void {
  const status = form.querySelector<HTMLElement>("#form-status")!;
  const button = form.querySelector<HTMLButtonElement>("button")!;

  const showErrors = (errors: ContactErrors) => {
    FIELDS.forEach((id) => {
      form.querySelector(`#${id}`)!.setAttribute("aria-invalid", String(id in errors));
      form.querySelector(`#${id}-error`)!.textContent = errors[id] ?? "";
    });
    const first = FIELDS.find((id) => id in errors);
    if (first) form.querySelector<HTMLElement>(`#${first}`)!.focus();
  };

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const result = parseContact(data);
    showErrors(result.ok ? {} : result.errors);
    if (!result.ok) {
      status.textContent = INVALID;
      return;
    }

    button.disabled = true;
    status.textContent = "Sending…";
    try {
      const response = await fetch(form.action, {
        method: "POST",
        body: data,
        headers: { Accept: "application/json" },
      });
      if (response.ok) {
        status.textContent = SENT;
        form.reset();
        onSent();
        return;
      }
      console.error("[contact]", response.status, await response.text());
      status.textContent = response.status === 429 ? LIMITED : FAILED;
    } catch (error) {
      console.error("[contact]", error);
      status.textContent = OFFLINE;
    } finally {
      button.disabled = false;
    }
  });
}
