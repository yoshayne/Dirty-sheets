// Sends the audition notification email through Brevo (https://www.brevo.com),
// using its transactional email API. Credentials are read from server-side
// environment variables only and never reach the browser.
import type { AuditionSubmission } from "./validation";
import { SITE } from "./site";

// Brevo limits the total size of an email's attachments. Our upload limits
// (2.5 MB + 1.5 MB) keep submissions well below it, so the headshot and resume
// are always attached.
const ATTACHMENT_LIMIT_BYTES = 8 * 1024 * 1024;

const DEFAULT_SENDER_NAME = "Sleeping in Dirty Sheets Casting";

export function emailConfigStatus() {
  const apiKey = process.env.BREVO_API_KEY?.trim();
  const senderEmail = process.env.BREVO_SENDER_EMAIL?.trim();
  const senderName = process.env.BREVO_SENDER_NAME?.trim() || DEFAULT_SENDER_NAME;
  return { configured: Boolean(apiKey && senderEmail), apiKey, senderEmail, senderName };
}

export function buildSubject(characterName: string): string {
  return `SLEEPING IN DIRTY SHEETS — AUDITION SUBMISSION — ${characterName.toUpperCase()}`;
}

function esc(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function formatSubmittedAt(date: Date): string {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "America/New_York",
    dateStyle: "full",
    timeStyle: "long",
  }).format(date);
}

export function buildEmail(s: AuditionSubmission, submittedAt: Date) {
  const when = formatSubmittedAt(submittedAt);
  const location = `${s.city}, ${s.state}`;
  const rows: [string, string][] = [
    ["Full legal name", s.fullName],
    ["Email", s.email],
    ["Phone", s.phone],
    ["Character", `${s.character.name} — ${s.character.role}`],
    ["Location", location],
    ["Acting resume", s.resume ? "Attached" : "Not provided"],
    ["Submitted", when],
  ];

  const html = `<!doctype html><html><body style="margin:0;background:#f4efe6;font-family:Arial,Helvetica,sans-serif;color:#1d1a16">
<div style="max-width:640px;margin:0 auto;padding:24px">
  <div style="background:#14110d;color:#f1d58a;padding:20px 24px;border-radius:8px 8px 0 0">
    <div style="font-size:12px;letter-spacing:3px">AUDITION SUBMISSION</div>
    <div style="font-size:24px;font-weight:bold;margin-top:4px">${esc(s.character.name.toUpperCase())} — ${esc(s.fullName)}</div>
  </div>
  <div style="background:#fff;padding:24px;border-radius:0 0 8px 8px">
    <div style="background:#fff7df;border:2px solid #c9a227;border-radius:8px;padding:16px;margin-bottom:20px">
      <div style="font-size:12px;letter-spacing:2px;color:#7a5d00;font-weight:bold">AUDITION VIDEO</div>
      <a href="${esc(s.videoUrl)}" style="font-size:18px;color:#7a1020;font-weight:bold;word-break:break-all">${esc(s.videoUrl)}</a>
    </div>
    <table style="width:100%;border-collapse:collapse;font-size:15px">
      ${rows
        .map(
          ([k, v]) =>
            `<tr><td style="padding:8px 12px 8px 0;color:#6b6257;white-space:nowrap;vertical-align:top;border-bottom:1px solid #eee">${esc(k)}</td><td style="padding:8px 0;border-bottom:1px solid #eee">${
              k === "Email" ? `<a href="mailto:${esc(v)}">${esc(v)}</a>` : esc(v)
            }</td></tr>`,
        )
        .join("")}
    </table>
    <div style="margin-top:20px">
      <div style="font-size:12px;letter-spacing:2px;color:#6b6257;font-weight:bold">MESSAGE FROM APPLICANT</div>
      <div style="white-space:pre-wrap;margin-top:6px;font-size:15px">${s.message ? esc(s.message) : "<em>(none)</em>"}</div>
    </div>
    <p style="margin-top:20px;font-size:13px;color:#6b6257">Attached: headshot (${esc(s.headshot.filename)})${
      s.resume ? ` and acting resume (${esc(s.resume.filename)})` : ". No acting resume was provided"
    }.<br>Reply to this email to respond to the applicant directly.</p>
  </div>
</div></body></html>`;

  const text = [
    buildSubject(s.character.name),
    "",
    `AUDITION VIDEO: ${s.videoUrl}`,
    "",
    ...rows.map(([k, v]) => `${k}: ${v}`),
    "",
    "Message from applicant:",
    s.message || "(none)",
    "",
    s.resume
      ? `Attached: ${s.headshot.filename}, ${s.resume.filename}`
      : `Attached: ${s.headshot.filename} (no acting resume provided)`,
  ].join("\n");

  return { html, text };
}

export type SendResult = { ok: true; id: string } | { ok: false; reason: "not_configured" | "provider_error"; detail?: string };

export async function sendAuditionEmail(s: AuditionSubmission, submittedAt = new Date()): Promise<SendResult> {
  const { configured, apiKey, senderEmail, senderName } = emailConfigStatus();
  if (!configured || !apiKey || !senderEmail) return { ok: false, reason: "not_configured" };

  const { html, text } = buildEmail(s, submittedAt);
  const totalBytes = s.headshot.bytes.length + (s.resume?.bytes.length ?? 0);
  if (totalBytes > ATTACHMENT_LIMIT_BYTES) {
    // Cannot happen with the current upload limits; guarded so it never fails silently.
    return { ok: false, reason: "provider_error", detail: "Attachments exceed the email size limit." };
  }

  let res: Response;
  try {
    // BREVO_API_URL is only for local testing against a mock server; leave it unset in production.
    res = await fetch(process.env.BREVO_API_URL || "https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: { "api-key": apiKey, "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        sender: { name: senderName, email: senderEmail },
        to: [{ email: SITE.castingEmail, name: "Sleeping in Dirty Sheets Casting" }],
        replyTo: { email: s.email, name: s.fullName },
        subject: buildSubject(s.character.name),
        htmlContent: html,
        textContent: text,
        attachment: [
          { name: s.headshot.filename, content: s.headshot.bytes.toString("base64") },
          ...(s.resume ? [{ name: s.resume.filename, content: s.resume.bytes.toString("base64") }] : []),
        ],
        tags: ["audition-submission"],
      }),
      signal: AbortSignal.timeout(20000),
    });
  } catch (err) {
    return { ok: false, reason: "provider_error", detail: err instanceof Error ? err.message : String(err) };
  }

  // Brevo answers 201 Created with { messageId } when it accepts the email.
  const body = (await res.json().catch(() => ({}))) as { messageId?: string; code?: string; message?: string };
  if (!res.ok || !body.messageId) {
    return { ok: false, reason: "provider_error", detail: `${res.status} ${body.code ?? ""} ${body.message ?? ""}`.trim() };
  }
  return { ok: true, id: body.messageId };
}
