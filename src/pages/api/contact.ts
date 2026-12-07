import type { APIRoute } from "astro";
import { parseContact, type ContactErrors } from "../../lib/contact";
import { sendContact } from "../../lib/mailer";
import { createRateLimiter } from "../../lib/rate-limit";

export const prerender = false;

const MAX_BODY_BYTES = 32_000;
const allow = createRateLimiter(5, 60 * 60 * 1000);

export const POST: APIRoute = async ({ request, clientAddress }) => {
  const wantsJson = request.headers.get("accept")?.includes("application/json") ?? false;

  const reply = (status: number, message: string, errors: ContactErrors = {}) =>
    wantsJson
      ? Response.json({ message, errors }, { status })
      : new Response(
          `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Piotr Deszyński</title><body style="background:#080a09;color:#dfe6e1;font:1.25rem/1.6 sans-serif;padding:3rem"><p>${[message, ...Object.values(errors)].join("<br>")}</p><p><a style="color:inherit" href="/#contact">Back to the page</a></p></body></html>`,
          { status, headers: { "Content-Type": "text/html; charset=utf-8" } },
        );

  const size = Number(request.headers.get("content-length"));
  if (!size || size > MAX_BODY_BYTES) return reply(413, "That message is too long. Shorten it and try again.");

  let data: FormData;
  try {
    data = await request.formData();
  } catch {
    return reply(400, "The form didn't arrive properly. Try sending it again.");
  }

  // Honeypot: people never see this field, so a value means a bot.
  if (data.get("website")) return reply(200, "Message sent.");

  const result = parseContact(data);
  if (!result.ok) return reply(422, "Some details need fixing.", result.errors);

  if (!allow(clientAddress)) return reply(429, "You've sent several messages already. Try again in an hour.");

  try {
    await sendContact(result.value);
    return reply(200, "Message sent. I'll reply by email.");
  } catch (error) {
    console.error("[contact] sendmail failed", error);
    return reply(502, "Your message couldn't be sent. Nothing was lost, so try again in a few minutes.");
  }
};
