import { createHmac } from "node:crypto";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/inbound-email/route";
import { handleInboundEmail, isSignedByResend } from "@/server/services/inbound-email";

const KEY = Buffer.from("a-secret-only-for-tests");
const SECRET = `whsec_${KEY.toString("base64")}`;

const sign = (body: string, timestamp = Math.floor(Date.now() / 1000), key = KEY) => {
  const signature = createHmac("sha256", key).update(`msg_1.${timestamp}.${body}`).digest("base64");
  return new Headers({
    "svix-id": "msg_1",
    "svix-timestamp": String(timestamp),
    "svix-signature": `v1,${signature}`,
  });
};
const event = (data: object = {}, type = "email.received") =>
  JSON.stringify({ type, data: { email_id: "e1", to: ["hello@askandknock.com"], ...data } });

// What the stand-in for Resend answers with. Each test changes what it needs.
let email: Record<string, unknown>;
let files: Record<string, unknown>[];
let sendStatuses: number[];
const fetchMock = vi.fn<(url: string, init: RequestInit) => Promise<Response>>();
const sent = () =>
  fetchMock.mock.calls
    .filter(([, init]) => init.method === "POST")
    .map(([, init]) => ({
      key: (init.headers as Record<string, string>)["Idempotency-Key"],
      body: JSON.parse(init.body as string),
    }));
const receive = (body = event()) => handleInboundEmail(body, sign(body));

beforeEach(() => {
  email = {
    from: "ann@example.com",
    headers: { from: "Ann Lee <ann@example.com>" },
    reply_to: [],
    subject: "A question",
    html: "<p>Hi</p>",
    text: "Hi",
    authentication: { dmarc: "pass" },
  };
  files = [];
  sendStatuses = [];
  vi.stubEnv("RESEND_INBOUND_API_KEY", "test-key");
  vi.stubEnv("RESEND_WEBHOOK_SECRET", SECRET);
  vi.stubEnv("INBOUND_FORWARD_TO", "team@example.com");
  vi.stubGlobal("fetch", fetchMock);
  fetchMock.mockImplementation(async (url, init) => {
    if (init.method === "POST") {
      return Response.json({ id: "1" }, { status: sendStatuses.shift() ?? 200 });
    }
    if (url.includes("/attachments")) return Response.json({ data: files });
    if (url.startsWith("https://files.example")) return new Response("file");
    return Response.json(email);
  });
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  fetchMock.mockReset();
});

describe("isSignedByResend", () => {
  const body = event();

  it("matches the published Standard Webhooks example", () => {
    // From the test suite of the standardwebhooks library, so this isn't only checked against itself.
    const headers = new Headers({
      "svix-id": "msg_p5jXN8AQM9LWM0D4loKWxJek",
      "svix-timestamp": "1614265330",
      "svix-signature": "v1,g0hM9SsE+OTPJTGt/tmIKtSyZlE3uFJELVlNIOLJ1OE=",
    });
    const secret = "whsec_MfKQ9r8GKYqrTwjUPD8ILPZIo2LaLaSw";
    expect(isSignedByResend('{"test": 2432232314}', headers, secret, 1614265330_000)).toBe(true);
  });

  it("accepts any matching signature in the list", () => {
    const headers = sign(body);
    headers.set("svix-signature", `v1,AAAA v2,zzz ${headers.get("svix-signature")}`);
    expect(isSignedByResend(body, headers, SECRET)).toBe(true);
  });

  it("rejects changed text, another secret, old calls and missing headers", () => {
    const now = Math.floor(Date.now() / 1000);
    expect(isSignedByResend(`${body} `, sign(body), SECRET)).toBe(false);
    expect(isSignedByResend(body, sign(body, now, Buffer.from("other")), SECRET)).toBe(false);
    expect(isSignedByResend(body, sign(body, now - 301), SECRET)).toBe(false);
    expect(isSignedByResend(body, sign(body, now + 301), SECRET)).toBe(false);
    expect(isSignedByResend(body, sign(body, NaN), SECRET)).toBe(false);
    expect(isSignedByResend(body, new Headers(), SECRET)).toBe(false);
  });
});

describe("handleInboundEmail", () => {
  it("forwards the message, with replies going to the sender", async () => {
    expect(await receive()).toEqual({ status: 200, message: "forwarded" });
    expect(fetchMock.mock.calls[0][0]).toBe(
      "https://api.resend.com/emails/receiving/e1?html_format=cid",
    );
    expect(sent()).toEqual([
      {
        key: "inbound-e1",
        body: {
          from: '"Ann Lee via Ask & Knock" <hello@askandknock.com>',
          to: ["team@example.com"],
          reply_to: ["ann@example.com"],
          subject: "A question",
          html: "<p>Hi</p>",
          text: "Hi",
        },
      },
    ]);
  });

  it("respects the sender's own reply address and copes with missing parts", async () => {
    Object.assign(email, { reply_to: ["office@church.example"], headers: null, subject: "" });
    Object.assign(email, { html: null, text: null });
    await receive();
    expect(sent()[0].body).toMatchObject({
      from: '"ann@example.com via Ask & Knock" <hello@askandknock.com>',
      reply_to: ["office@church.example"],
      subject: "(no subject)",
      text: "(This email had no text.)",
    });
  });

  it("keeps a sender's name from adding headers or another address", async () => {
    email.headers = { from: '"Ann\r\nBcc: x@y.z" <evil@x.example> <ann@example.com>' };
    await receive();
    expect(sent()[0].body.from).toBe(
      '"AnnBcc: x@y.z evil@x.example via Ask & Knock" <hello@askandknock.com>',
    );
  });

  it("marks mail whose sender failed the check for fakes", async () => {
    email.authentication = { dmarc: "fail" };
    await receive();
    expect(sent()[0].body.subject).toBe("[Sender not verified] A question");
  });

  it("sends attachments along, including pictures inside the message", async () => {
    const download_url = "https://files.example/1";
    files = [
      { filename: "bio.pdf", size: 4, content_type: "application/pdf", download_url },
      { filename: null, size: 4, content_type: "image/png", content_id: "<img1>", download_url },
    ];
    await receive();
    const content = Buffer.from("file").toString("base64");
    expect(sent()[0].body.attachments).toEqual([
      { filename: "bio.pdf", content, content_type: "application/pdf" },
      { filename: "attachment-2", content, content_type: "image/png", content_id: "img1" },
    ]);
  });

  it("still forwards the text when files are too big or refused", async () => {
    files = [
      { filename: "talk.mp4", size: 19 * 1024 * 1024, download_url: "https://files.example/1" },
    ];
    expect(await receive()).toMatchObject({ status: 200 });
    files[0].size = 4;
    sendStatuses = [422];
    expect(await receive()).toMatchObject({ status: 200 });

    expect(sent().map((s) => s.key)).toEqual([
      "inbound-e1-without-files",
      "inbound-e1",
      "inbound-e1-without-files",
    ]);
    for (const { body } of [sent()[0], sent()[2]]) {
      expect(body.text).toMatch(/^\[Attachments not forwarded: talk\.mp4\. [^\n]*\]\n\nHi$/);
      expect(body).not.toHaveProperty("attachments");
      expect(body).not.toHaveProperty("html");
    }
  });

  it("ignores other events and mail to other addresses at the domain", async () => {
    for (const body of [event({}, "email.sent"), event({ to: ["sales@askandknock.com"] }), "{}"]) {
      expect(await receive(body)).toEqual({ status: 200, message: "ignored" });
    }
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("recognizes the address with a name, in capitals, or as a blind copy", async () => {
    const other = { to: ["someone@example.com"] };
    for (const data of [
      { to: ["Ask & Knock <Hello@AskAndKnock.com>"] },
      { ...other, cc: ["hello@askandknock.com"] },
      { ...other, received_for: ["hello@askandknock.com"] },
    ]) {
      expect(await receive(event(data))).toMatchObject({ message: "forwarded" });
    }
  });

  it("asks Resend to try again when something fails, without logging the message", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    sendStatuses = [429];
    expect(await receive()).toMatchObject({ status: 502 });
    email = { unexpected: "ann@example.com" };
    expect(await receive()).toMatchObject({ status: 502 });
    expect(log.mock.calls.flat()).toEqual([
      "Inbound email:",
      "Resend answered 429 when forwarding",
      "Inbound email:",
      "unexpected answer from Resend",
    ]);
  });

  it("does nothing without its settings, or when it would forward to itself", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.stubEnv("INBOUND_FORWARD_TO", "Team <me@askandknock.com>");
    expect(await receive()).toMatchObject({ status: 503 });
    vi.stubEnv("INBOUND_FORWARD_TO", "");
    expect(await receive()).toMatchObject({ status: 503 });
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe("POST /api/inbound-email", () => {
  const post = (body: string, headers: Headers) =>
    POST(
      new Request("https://askandknock.com/api/inbound-email", { method: "POST", body, headers }),
    );

  it("answers signed calls and turns the rest away", async () => {
    expect((await post(event(), sign(event()))).status).toBe(200);
    expect((await post(event(), new Headers())).status).toBe(401);
    expect(sent()).toHaveLength(1);
  });
});
