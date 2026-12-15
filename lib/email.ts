// Sends the audition notification email through Resend (https://resend.com).
// Credentials are read from server-side environment variables only.
import type { AuditionSubmission } from "./validation";
import { SITE } from "./site";

// Resend accepts emails up to 40 MB including attachments. Our upload limits keep
// submissions far below that, so the headshot and resume are always attached.
const ATTACHMENT_LIMIT_BYTES = 38 * 1024 * 1024;

export function emailConfigStatus() {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.RESEND_FROM_EMAIL?.trim();
  return { configured: Boolean(apiKey && from), apiKey, from };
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
    <p style="margin-top:20px;font-size:13px;color:#6b6257">Attached: headshot (${esc(s.headshot.filename)}) and acting resume (${esc(s.resume.filename)}).<br>Reply to this email to respond to the applicant directly.</p>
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
    `Attached: ${s.headshot.filename}, ${s.resume.filename}`,
  ].join("\n");

  return { html, text };
}

export type SendResult = { ok: true; id: string } | { ok: false; reason: "not_configured" | "provider_error"; detail?: string };

export async function sendAuditionEmail(s: AuditionSubmission, submittedAt = new Date()): Promise<SendResult> {
  const { configured, apiKey, from } = emailConfigStatus();
  if (!configured) return { ok: false, reason: "not_configured" };

  const { html, text } = buildEmail(s, submittedAt);
  const totalBytes = s.headshot.bytes.length + s.resume.bytes.length;
  if (totalBytes > ATTACHMENT_LIMIT_BYTES) {
    // Cannot happen with the current upload limits; guarded so it never fails silently.
    return { ok: false, reason: "provider_error", detail: "Attachments exceed the email size limit." };
  }

  let res: Response;
  try {
    // RESEND_API_URL is only for local testing against a mock server; leave it unset in production.
    res = await fetch(process.env.RESEND_API_URL || "https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from,
        to: [SITE.castingEmail],
        reply_to: s.email,
        subject: buildSubject(s.character.name),
        html,
        text,
        attachments: [
          { filename: s.headshot.filename, content: s.headshot.bytes.toString("base64") },
          { filename: s.resume.filename, content: s.resume.bytes.toString("base64") },
        ],
      }),
      signal: AbortSignal.timeout(20000),
    });
  } catch (err) {
    return { ok: false, reason: "provider_error", detail: err instanceof Error ? err.message : String(err) };
  }

  const body = (await res.json().catch(() => ({}))) as { id?: string; message?: string; name?: string };
  if (!res.ok || !body.id) {
    return { ok: false, reason: "provider_error", detail: `${res.status} ${body.name ?? ""} ${body.message ?? ""}`.trim() };
  }
  return { ok: true, id: body.id };
}
