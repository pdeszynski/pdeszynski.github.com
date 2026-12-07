interface Reply {
  readonly message: string;
  readonly errors: Readonly<Record<string, string>>;
}

const FIELDS = ["name", "email", "message"] as const;
const OFFLINE = "Couldn't reach the server. Check your connection and try again.";

export function setupContactForm(form: HTMLFormElement, onSent: () => void): void {
  const status = form.querySelector<HTMLElement>("#form-status")!;
  const button = form.querySelector<HTMLButtonElement>("button")!;

  const showErrors = (errors: Reply["errors"]) => {
    FIELDS.forEach((id) => {
      form.querySelector(`#${id}`)!.setAttribute("aria-invalid", String(id in errors));
      form.querySelector(`#${id}-error`)!.textContent = errors[id] ?? "";
    });
    const first = FIELDS.find((id) => id in errors);
    if (first) form.querySelector<HTMLElement>(`#${first}`)!.focus();
  };

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    button.disabled = true;
    status.textContent = "Sending…";
    try {
      const response = await fetch(form.action, {
        method: "POST",
        body: new FormData(form),
        headers: { Accept: "application/json" },
      });
      const reply = (await response.json()) as Reply;
      status.textContent = reply.message;
      showErrors(reply.errors);
      if (response.ok) {
        form.reset();
        onSent();
      }
    } catch (error) {
      console.error("[contact]", error);
      status.textContent = OFFLINE;
    } finally {
      button.disabled = false;
    }
  });
}
