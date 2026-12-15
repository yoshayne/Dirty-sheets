"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { CHARACTERS } from "@/lib/characters";
import { SITE, UPLOAD_LIMITS } from "@/lib/site";

type Status =
  | { kind: "idle" }
  | { kind: "submitting" }
  | { kind: "success" }
  | { kind: "error"; message: string };

const CONFIRM_TEXT = "I understand the audition requirements and have reviewed the content and intimacy notes.";

// Large phone photos are shrunk in the browser so they fit the upload limit, and
// WEBP images are converted to JPG (the email service only accepts JPG/PNG images).
async function shrinkImage(file: File, maxBytes: number): Promise<File> {
  const isWebp = file.type === "image/webp" || /\.webp$/i.test(file.name);
  if (!file.type.startsWith("image/") || (file.size <= maxBytes && !isWebp)) return file;
  try {
    const bitmap = await createImageBitmap(file);
    for (const maxSide of [2000, 1600, 1200]) {
      const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(bitmap.width * scale);
      canvas.height = Math.round(bitmap.height * scale);
      canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", 0.85));
      if (blob && blob.size <= maxBytes) {
        return new File([blob], file.name.replace(/\.[^.]+$/, "") + ".jpg", { type: "image/jpeg" });
      }
    }
  } catch {
    /* fall through and let validation report the size */
  }
  return file;
}

export default function AuditionForm() {
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [configured, setConfigured] = useState<boolean | null>(null);
  const startedAt = useRef<number>(Date.now());
  const formRef = useRef<HTMLFormElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    startedAt.current = Date.now();
    fetch("/api/submit-audition", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => setConfigured(Boolean(d.configured)))
      .catch(() => setConfigured(null));

    // Pre-select the character when a visitor clicks "Audition for …" on a card.
    const pick = () => {
      const m = window.location.hash.match(/^#audition-(\w+)$/);
      if (!m) return;
      const select = formRef.current?.elements.namedItem("character") as HTMLSelectElement | null;
      if (select && CHARACTERS.some((c) => c.id === m[1])) select.value = m[1];
      document.getElementById("submit")?.scrollIntoView({ behavior: "smooth" });
    };
    pick();
    window.addEventListener("hashchange", pick);
    return () => window.removeEventListener("hashchange", pick);
  }, []);

  function clientCheck(fd: FormData): Record<string, string> {
    const e: Record<string, string> = {};
    const h = fd.get("headshot");
    const r = fd.get("resume");
    if (h instanceof File && h.size > UPLOAD_LIMITS.headshot.maxBytes)
      e.headshot = `Headshot is too large. Limit: ${UPLOAD_LIMITS.headshot.label}.`;
    if (r instanceof File && r.size > UPLOAD_LIMITS.resume.maxBytes)
      e.resume = `Resume is too large. Limit: ${UPLOAD_LIMITS.resume.label}.`;
    return e;
  }

  async function onSubmit(ev: FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    if (status.kind === "submitting") return;
    setErrors({});

    const fd = new FormData(ev.currentTarget);
    const h = fd.get("headshot");
    if (h instanceof File && h.size > 0) fd.set("headshot", await shrinkImage(h, UPLOAD_LIMITS.headshot.maxBytes));
    fd.set("startedAt", String(startedAt.current));

    const local = clientCheck(fd);
    if (Object.keys(local).length) {
      setErrors(local);
      setStatus({ kind: "error", message: "Please fix the highlighted fields and submit again." });
      return;
    }

    setStatus({ kind: "submitting" });
    try {
      const res = await fetch("/api/submit-audition", { method: "POST", body: fd });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.ok === true) {
        setStatus({ kind: "success" });
        formRef.current?.reset();
      } else {
        if (data.fieldErrors) setErrors(data.fieldErrors);
        if (data.notConfigured) setConfigured(false);
        setStatus({
          kind: "error",
          message:
            data.error ||
            (res.status === 413
              ? "Your files are too large. Please use a smaller headshot and resume."
              : `Your audition was NOT submitted (error ${res.status}). Please try again or email ${SITE.castingEmail}.`),
        });
      }
    } catch {
      setStatus({
        kind: "error",
        message: `We could not reach the server, so your audition was NOT submitted. Check your connection and try again, or email ${SITE.castingEmail}.`,
      });
    }
    requestAnimationFrame(() => resultRef.current?.scrollIntoView({ behavior: "smooth", block: "center" }));
  }

  if (status.kind === "success") {
    return (
      <div className="form-result success" ref={resultRef} role="status" aria-live="polite">
        <h3>Submission Received</h3>
        <p>
          Your audition has been successfully submitted. Thank you for your interest in Sleeping in Dirty Sheets. Our
          casting team appreciates your submission.
        </p>
        <p className="small">
          Casting inquiries can be sent to <a href={`mailto:${SITE.castingEmail}`}>{SITE.castingEmail}</a>.{" "}
          {SITE.subjectInstruction}
        </p>
        <button type="button" className="btn btn-outline" onClick={() => { startedAt.current = Date.now(); setStatus({ kind: "idle" }); }}>
          Submit another audition
        </button>
      </div>
    );
  }

  const err = (k: string) =>
    errors[k] ? (
      <span className="field-error" id={`${k}-error`}>
        {errors[k]}
      </span>
    ) : null;
  const aria = (k: string) => (errors[k] ? { "aria-invalid": true, "aria-describedby": `${k}-error` } : {});

  return (
    <form ref={formRef} className="audition-form" onSubmit={onSubmit} encType="multipart/form-data">
      {configured === false && (
        <div className="form-result warning" role="alert">
          <strong>Online submissions are not live yet.</strong> The submission system requires email configuration
          before it can accept auditions. Until then, please email your materials to{" "}
          <a href={`mailto:${SITE.castingEmail}`}>{SITE.castingEmail}</a> with the character name in the subject line.
        </div>
      )}

      {/* Honeypot: hidden from people, bots tend to fill it in. */}
      <div className="hp" aria-hidden="true">
        <label>
          Leave this empty
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div className="form-grid">
        <label className="field">
          <span>Full legal name *</span>
          <input name="fullName" required minLength={2} maxLength={120} autoComplete="name" {...aria("fullName")} />
          {err("fullName")}
        </label>
        <label className="field">
          <span>Email address *</span>
          <input name="email" type="email" required maxLength={254} autoComplete="email" {...aria("email")} />
          {err("email")}
        </label>
        <label className="field">
          <span>Phone number *</span>
          <input name="phone" type="tel" required autoComplete="tel" placeholder="(843) 555-0123" {...aria("phone")} />
          {err("phone")}
        </label>
        <label className="field">
          <span>Character auditioning for *</span>
          <select name="character" required defaultValue="" {...aria("character")}>
            <option value="" disabled>
              Choose a role…
            </option>
            {CHARACTERS.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} — {c.role}
              </option>
            ))}
          </select>
          {err("character")}
        </label>
        <label className="field">
          <span>City *</span>
          <input name="city" required maxLength={80} autoComplete="address-level2" {...aria("city")} />
          {err("city")}
        </label>
        <label className="field">
          <span>State *</span>
          <input name="state" required maxLength={60} autoComplete="address-level1" placeholder="SC" {...aria("state")} />
          {err("state")}
        </label>
        <label className="field">
          <span>Headshot *</span>
          <input name="headshot" type="file" required accept={UPLOAD_LIMITS.headshot.accept} {...aria("headshot")} />
          <small>{UPLOAD_LIMITS.headshot.label}</small>
          {err("headshot")}
        </label>
        <label className="field">
          <span>Acting resume (optional)</span>
          <input name="resume" type="file" accept={UPLOAD_LIMITS.resume.accept} {...aria("resume")} />
          <small>{UPLOAD_LIMITS.resume.label}</small>
          {err("resume")}
        </label>
        <label className="field full">
          <span>Audition video URL *</span>
          <input name="videoUrl" type="url" required maxLength={500} placeholder="https://" {...aria("videoUrl")} />
          <small>
            Upload your two recorded scenes to YouTube (unlisted), Vimeo, Dropbox or a similar service and paste the
            link here. Make sure the link can be viewed without a password.
          </small>
          {err("videoUrl")}
        </label>
        <label className="field full">
          <span>Message (optional)</span>
          <textarea name="message" rows={4} maxLength={2000} {...aria("message")} />
          {err("message")}
        </label>
      </div>

      <label className="confirm">
        <input type="checkbox" name="confirm" value="yes" required {...aria("confirm")} />
        <span>{CONFIRM_TEXT}</span>
      </label>
      {err("confirm")}

      <div ref={resultRef}>
        {status.kind === "error" && (
          <div className="form-result error" role="alert">
            {status.message}
          </div>
        )}
      </div>

      <p className="dates-notice">
        <strong>Filming dates: {SITE.filmingDatesLong}, in {SITE.productionLocation}.</strong> Please make sure you
        are available during these dates before you submit.
      </p>

      <button type="submit" className="btn btn-gold btn-lg" disabled={status.kind === "submitting"}>
        {status.kind === "submitting" ? "Submitting…" : "Submit Your Audition"}
      </button>
      <p className="small muted">
        Your information is sent only to the casting team at {SITE.castingEmail}. Filming in {SITE.productionLocation}.
      </p>
    </form>
  );
}
