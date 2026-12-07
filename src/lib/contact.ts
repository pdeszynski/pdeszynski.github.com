export interface ContactMessage {
  readonly name: string;
  readonly email: string;
  readonly message: string;
}

export type ContactErrors = Partial<Record<keyof ContactMessage, string>>;
export type ContactResult =
  | { readonly ok: true; readonly value: ContactMessage }
  | { readonly ok: false; readonly errors: ContactErrors };

const MAX_NAME = 100;
const MAX_EMAIL = 254;
const MAX_MESSAGE = 5000;
const EMAIL = /^[a-z0-9][a-z0-9._%+'-]*@[a-z0-9-]+(\.[a-z0-9-]+)+$/i;

const text = (data: FormData, key: string): string => {
  const value = data.get(key);
  return typeof value === "string" ? value.trim() : "";
};

export function parseContact(data: FormData): ContactResult {
  const name = text(data, "name").replace(/[\u0000-\u001f\u007f]+/g, " ");
  const email = text(data, "email");
  const message = text(data, "message");

  const errors: ContactErrors = {
    ...(name && name.length <= MAX_NAME ? {} : { name: "Enter your name, up to 100 characters." }),
    ...(email.length <= MAX_EMAIL && EMAIL.test(email)
      ? {}
      : { email: "Enter an email address I can reply to, like name@company.com." }),
    ...(message && message.length <= MAX_MESSAGE
      ? {}
      : { message: "Tell me about the project, in up to 5,000 characters." }),
  };

  return Object.keys(errors).length > 0
    ? { ok: false, errors }
    : { ok: true, value: { name, email, message } };
}
