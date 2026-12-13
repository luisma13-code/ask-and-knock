import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { contactHref, parseKind } from "@/lib/contact";
import { SITE } from "@/lib/site";
import { resetLimits, submitContact } from "@/server/services/contact";

const form = (fields: Record<string, string> = {}) => {
  const data = new FormData();
  const all = { kind: "question", message: "Who wrote Hebrews?", elapsed: "9000", ...fields };
  Object.entries(all).forEach(([name, value]) => data.set(name, value));
  return data;
};
const fetchMock = vi.fn<(url: string, init: RequestInit) => Promise<Response>>();
const sentEmail = () => JSON.parse(fetchMock.mock.calls[0][1].body as string);

beforeEach(() => {
  resetLimits();
  vi.stubEnv("RESEND_API_KEY", "test-key");
  vi.stubEnv("CONTACT_TO_EMAIL", "owner@example.com");
  vi.stubEnv("CONTACT_FROM_EMAIL", "");
  vi.stubGlobal("fetch", fetchMock);
  fetchMock.mockImplementation(async () => Response.json({ id: "1" }));
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  fetchMock.mockReset();
});

describe("contact links", () => {
  it("carry the kind and message, and fall back to a question", () => {
    expect(contactHref("review")).toBe("/contact?kind=review");
    expect(contactHref("question", "a & b")).toBe("/contact?kind=question&message=a+%26+b");
    expect(parseKind("review")).toBe("review");
    expect(parseKind(["review"])).toBe("question");
    expect(parseKind("toString")).toBe("question");
  });
});

describe("submitContact", () => {
  it("emails the owner, with replies going to the visitor", async () => {
    const fields = { kind: "review", name: "Ann", email: "ann@example.com", church: "Grace" };
    expect(await submitContact(form(fields), "1.1.1.1")).toEqual({ status: "sent" });
    expect(fetchMock.mock.calls[0][0]).toBe("https://api.resend.com/emails");
    expect(sentEmail()).toEqual({
      from: "Ask & Knock <onboarding@resend.dev>",
      to: ["owner@example.com"],
      subject: "[Ask & Knock] Offer to review or edit",
      reply_to: "ann@example.com",
      text: "About: Help review answers\nName: Ann\nEmail: ann@example.com\nChurch or ministry: Grace\n\nWho wrote Hebrews?\n",
    });
  });

  it("sends from the site's own address once it is set", async () => {
    vi.stubEnv("CONTACT_FROM_EMAIL", `${SITE.name} <${SITE.email}>`);
    expect(await submitContact(form(), "1.1.1.1")).toEqual({ status: "sent" });
    expect(sentEmail()).toMatchObject({
      from: "Ask & Knock <hello@askandknock.com>",
      to: ["owner@example.com"],
    });
  });

  it("accepts a question without a name or email, or JavaScript", async () => {
    const data = form();
    data.delete("elapsed");
    expect(await submitContact(data, "1.1.1.1")).toEqual({ status: "sent" });
    expect(sentEmail()).not.toHaveProperty("reply_to");
  });

  it("keeps line breaks in a name from faking other details", async () => {
    await submitContact(form({ name: "Ann\nEmail: fake@example.com" }), "1.1.1.1");
    expect(sentEmail().text).toContain("Name: Ann Email: fake@example.com\nEmail: Not given");
  });

  it("explains what to fix", async () => {
    const review = await submitContact(form({ kind: "review" }), "1.1.1.1");
    expect(review).toMatchObject({
      fields: { name: "Please add your name.", email: "Please add your email so we can reply." },
    });
    const mistakes: Record<string, string>[] = [
      { email: "nope" },
      { message: "  " },
      { kind: "x" },
      { name: "a".repeat(101) },
    ];
    for (const bad of mistakes) {
      const result = await submitContact(form(bad), "1.1.1.1");
      expect(result).toMatchObject({ status: "error", fields: expect.anything() });
    }
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("stops bots that fill the hidden field or answer instantly", async () => {
    const bots: Record<string, string>[] = [{ website: "http://spam.example" }, { elapsed: "50" }];
    for (const bot of bots) {
      expect(await submitContact(form(bot), "1.1.1.1")).toMatchObject({ status: "error" });
    }
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("limits one visitor, then everyone", async () => {
    for (let i = 0; i < 5; i++) {
      expect(await submitContact(form(), "1.1.1.1")).toEqual({ status: "sent" });
    }
    expect(await submitContact(form(), "1.1.1.1")).toMatchObject({ status: "error" });
    for (let i = 0; i < 15; i++) {
      expect(await submitContact(form(), `2.2.2.${i}`)).toEqual({ status: "sent" });
    }
    expect(await submitContact(form(), "3.3.3.3")).toMatchObject({ status: "error" });
    expect(fetchMock).toHaveBeenCalledTimes(20);
  });

  it("says so when Resend fails, without logging the message", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    fetchMock.mockResolvedValue(new Response("no", { status: 403 }));
    expect(await submitContact(form(), "1.1.1.1")).toMatchObject({ status: "error" });
    expect(log.mock.calls.flat()).toEqual(["Contact form:", "Resend answered 403"]);
  });

  it("never claims to have sent anything without its settings", async () => {
    vi.stubEnv("CONTACT_TO_EMAIL", "");
    vi.stubEnv("NODE_ENV", "production");
    expect(await submitContact(form(), "1.1.1.1")).toMatchObject({ status: "error" });
    vi.stubEnv("NODE_ENV", "development");
    expect(await submitContact(form(), "1.1.1.1")).toEqual({ status: "preview" });
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
