import { describe, expect, it } from "vitest";
import { parseContact } from "./contact";
import { createRateLimiter } from "./rate-limit";

const form = (fields: Record<string, string>) => {
  const data = new FormData();
  Object.entries(fields).forEach(([key, value]) => data.set(key, value));
  return data;
};
const valid = { name: "Ada", email: "ada@example.com", message: "I need an agent built." };

describe("parseContact", () => {
  it("accepts and trims a valid message", () => {
    const result = parseContact(form({ ...valid, name: "  Ada " }));
    expect(result).toEqual({ ok: true, value: valid });
  });

  it.each(["", "nope", "a@b", "-x@example.com", "a@b.com,c@d.com", "a@b.com\r\nBcc: c@d.com"])(
    "rejects the email %j",
    (email) => {
      const result = parseContact(form({ ...valid, email }));
      expect(result.ok === false && result.errors.email).toBeTruthy();
    },
  );

  it("strips line breaks from the name", () => {
    const result = parseContact(form({ ...valid, name: "Ada\r\nBcc: x" }));
    expect(result.ok && result.value.name).toBe("Ada Bcc: x");
  });

  it("reports every missing field", () => {
    const result = parseContact(new FormData());
    expect(result.ok === false && Object.keys(result.errors)).toEqual(["name", "email", "message"]);
  });

  it("rejects an overlong message", () => {
    expect(parseContact(form({ ...valid, message: "x".repeat(5001) })).ok).toBe(false);
  });
});

describe("createRateLimiter", () => {
  it("blocks after the limit and recovers after the window", () => {
    const allow = createRateLimiter(2, 1000);
    expect([allow("a", 0), allow("a", 1), allow("a", 2), allow("b", 2), allow("a", 1500)]).toEqual([
      true, true, false, true, true,
    ]);
  });
});
