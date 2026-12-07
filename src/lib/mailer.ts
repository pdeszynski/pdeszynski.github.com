import { CONTACT_EMAIL, CONTACT_FROM, SENDMAIL_PATH } from "astro:env/server";
import nodemailer from "nodemailer";
import type { ContactMessage } from "./contact";

/** Hands the message to the local sendmail. Success means queued, not delivered. */
export async function sendContact({ name, email, message }: ContactMessage): Promise<void> {
  if (!CONTACT_EMAIL) throw new Error("CONTACT_EMAIL is not set");

  const transport = nodemailer.createTransport({
    sendmail: true,
    path: SENDMAIL_PATH || "/usr/sbin/sendmail",
    newline: "unix",
  });
  await transport.sendMail({
    from: { name: "Website contact form", address: CONTACT_FROM || CONTACT_EMAIL },
    to: CONTACT_EMAIL,
    replyTo: { name, address: email },
    subject: `New project: ${name}`,
    text: `From: ${name} <${email}>\n\n${message}\n`,
  });
}
