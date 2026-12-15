// POST /api/submit-audition  — receives the audition form and emails it to the casting inbox.
// GET  /api/submit-audition  — tells the form whether the email service is configured.
import { NextResponse, type NextRequest } from "next/server";
import { validateSubmission } from "@/lib/validation";
import { emailConfigStatus, sendAuditionEmail } from "@/lib/email";
import { rateLimit } from "@/lib/rate-limit";
import { SITE } from "@/lib/site";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_REQUEST_BYTES = 4.4 * 1024 * 1024;
const MIN_FILL_SECONDS = 5; // real people take longer than this to fill the form

const NOT_CONFIGURED_MESSAGE = `The online submission system has not been configured yet, so your audition was NOT sent. Please email your submission to ${SITE.castingEmail} with the character name in the subject line.`;

function clientIp(req: NextRequest): string {
  return (
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip")?.trim() ||
    "unknown"
  );
}

export async function GET() {
  const { configured } = emailConfigStatus();
  return NextResponse.json({ configured }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(req: NextRequest) {
  // 1. Rate limiting — at most 5 attempts per 15 minutes from one address.
  const limit = rateLimit(`audition:${clientIp(req)}`, 5, 15 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { ok: false, error: `Too many submissions from your connection. Please try again in ${Math.ceil(limit.retryAfterSeconds / 60)} minutes.` },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } },
    );
  }

  // 2. Configuration check — never pretend a submission went through.
  if (!emailConfigStatus().configured) {
    console.error("[audition] RESEND_API_KEY / RESEND_FROM_EMAIL are not set — submission rejected.");
    return NextResponse.json({ ok: false, error: NOT_CONFIGURED_MESSAGE, notConfigured: true }, { status: 503 });
  }

  const declared = Number(req.headers.get("content-length") || 0);
  if (declared > MAX_REQUEST_BYTES) {
    return NextResponse.json(
      { ok: false, error: "Your files are too large to upload together. Please use smaller files (headshot up to 2.5 MB, resume up to 1.5 MB)." },
      { status: 413 },
    );
  }

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return NextResponse.json({ ok: false, error: "We could not read your submission. Please try again." }, { status: 400 });
  }

  // 3. Spam protection — hidden honeypot field and a minimum time to fill the form.
  const honeypot = form.get("website");
  const startedAt = Number(form.get("startedAt"));
  const elapsed = (Date.now() - startedAt) / 1000;
  if ((typeof honeypot === "string" && honeypot.trim() !== "") || !Number.isFinite(startedAt) || elapsed < MIN_FILL_SECONDS) {
    return NextResponse.json(
      { ok: false, error: "Your submission could not be verified. Please reload the page and try again." },
      { status: 400 },
    );
  }

  // 4. Validate every field and both files on the server.
  const result = await validateSubmission(form);
  if (!result.ok) {
    return NextResponse.json(
      { ok: false, error: "Please fix the highlighted fields and submit again.", fieldErrors: result.errors },
      { status: 422 },
    );
  }

  // 5. Send the email. Success is only reported if the email provider accepted it.
  const sent = await sendAuditionEmail(result.data);
  if (!sent.ok) {
    if (sent.reason === "not_configured") {
      return NextResponse.json({ ok: false, error: NOT_CONFIGURED_MESSAGE, notConfigured: true }, { status: 503 });
    }
    console.error("[audition] Email delivery failed:", sent.detail);
    return NextResponse.json(
      {
        ok: false,
        error: `Your audition could not be delivered right now and was NOT submitted. Please try again in a few minutes, or email ${SITE.castingEmail} with the character name in the subject line.`,
      },
      { status: 502 },
    );
  }

  console.log(`[audition] Delivered submission for ${result.data.character.name} (email id ${sent.id}).`);
  return NextResponse.json({ ok: true });
}
