// Server-side validation for audition submissions. Never trust the browser:
// everything the form sends is checked again here.
import { CHARACTERS, type Character } from "./characters";
import { UPLOAD_LIMITS } from "./site";

export type ValidFile = { filename: string; contentType: string; bytes: Buffer };

export type AuditionSubmission = {
  fullName: string;
  email: string;
  phone: string;
  character: Character;
  city: string;
  state: string;
  videoUrl: string;
  message: string;
  headshot: ValidFile;
  /** Optional: null when the applicant did not attach a resume. */
  resume: ValidFile | null;
};

export type ValidationResult =
  | { ok: true; data: AuditionSubmission }
  | { ok: false; errors: Record<string, string> };

const EMAIL_RE = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[A-Za-z]{2,}$/;

function text(form: FormData, key: string): string {
  const v = form.get(key);
  return typeof v === "string" ? v.replace(/\s+/g, " ").trim() : "";
}

function multiline(form: FormData, key: string): string {
  const v = form.get(key);
  return typeof v === "string" ? v.replace(/\r\n/g, "\n").trim() : "";
}

// Check the first bytes of the file, not just its name, so a renamed file is rejected.
function sniff(bytes: Buffer): string | null {
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "image/jpeg";
  if (bytes.length >= 8 && bytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])))
    return "image/png";
  if (bytes.length >= 12 && bytes.toString("ascii", 0, 4) === "RIFF" && bytes.toString("ascii", 8, 12) === "WEBP")
    return "image/webp";
  if (bytes.length >= 5 && bytes.toString("ascii", 0, 5) === "%PDF-") return "application/pdf";
  if (bytes.length >= 4 && bytes.subarray(0, 4).equals(Buffer.from([0x50, 0x4b, 0x03, 0x04])))
    return "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
  if (bytes.length >= 8 && bytes.subarray(0, 8).equals(Buffer.from([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1])))
    return "application/msword";
  return null;
}

const EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "application/pdf": "pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "docx",
  "application/msword": "doc",
};

function safeName(s: string): string {
  return s.replace(/[^A-Za-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60) || "Applicant";
}

async function readFile(
  form: FormData,
  key: "headshot" | "resume",
  allowed: string[],
  maxBytes: number,
  label: string,
  errors: Record<string, string>,
  required = true,
): Promise<{ bytes: Buffer; type: string } | null> {
  const f = form.get(key);
  if (!f || typeof f === "string" || f.size === 0) {
    if (required) errors[key] = `Please attach your ${label}.`;
    return null;
  }
  if (f.size > maxBytes) {
    errors[key] = `Your ${label} is too large. The limit is ${(maxBytes / 1024 / 1024).toFixed(1)} MB.`;
    return null;
  }
  const bytes = Buffer.from(await f.arrayBuffer());
  const type = sniff(bytes);
  if (!type || !allowed.includes(type)) {
    errors[key] = `That ${label} file type is not accepted. Please use ${UPLOAD_LIMITS[key].label}.`;
    return null;
  }
  return { bytes, type };
}

export async function validateSubmission(form: FormData): Promise<ValidationResult> {
  const errors: Record<string, string> = {};

  const fullName = text(form, "fullName");
  if (fullName.length < 2 || fullName.length > 120) errors.fullName = "Please enter your full legal name.";

  const email = text(form, "email").toLowerCase();
  if (!EMAIL_RE.test(email) || email.length > 254) errors.email = "Please enter a valid email address.";

  const phone = text(form, "phone");
  const digits = phone.replace(/\D/g, "");
  if (digits.length < 10 || digits.length > 15 || !/^[0-9+().\-\s]+$/.test(phone))
    errors.phone = "Please enter a valid phone number, including area code.";

  const characterId = text(form, "character");
  const character = CHARACTERS.find((c) => c.id === characterId);
  if (!character) errors.character = "Please choose the character you are auditioning for.";

  const city = text(form, "city");
  if (city.length < 2 || city.length > 80) errors.city = "Please enter your city.";

  const state = text(form, "state");
  if (state.length < 2 || state.length > 60) errors.state = "Please enter your state.";

  const videoUrl = text(form, "videoUrl");
  try {
    const u = new URL(videoUrl);
    if (!(u.protocol === "https:" || u.protocol === "http:") || !u.hostname.includes(".") || videoUrl.length > 500)
      throw new Error();
  } catch {
    errors.videoUrl = "Please enter a full link to your audition video, starting with https://";
  }

  const message = multiline(form, "message");
  if (message.length > 2000) errors.message = "Please keep your message under 2,000 characters.";

  if (form.get("confirm") !== "yes")
    errors.confirm = "Please confirm that you understand the audition requirements and have reviewed the notes.";

  const headshot = await readFile(
    form,
    "headshot",
    ["image/jpeg", "image/png"], // WEBP is converted to JPG in the browser; Brevo rejects WEBP attachments
    UPLOAD_LIMITS.headshot.maxBytes,
    "headshot",
    errors,
  );
  const resume = await readFile(
    form,
    "resume",
    [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ],
    UPLOAD_LIMITS.resume.maxBytes,
    "acting resume",
    errors,
    false, // the acting resume is optional
  );

  if (Object.keys(errors).length > 0 || !character || !headshot) {
    return { ok: false, errors };
  }

  const base = `${safeName(fullName)}-${character.name}`;
  return {
    ok: true,
    data: {
      fullName,
      email,
      phone,
      character,
      city,
      state,
      videoUrl,
      message,
      headshot: { filename: `${base}-Headshot.${EXT[headshot.type]}`, contentType: headshot.type, bytes: headshot.bytes },
      resume: resume
        ? { filename: `${base}-Resume.${EXT[resume.type]}`, contentType: resume.type, bytes: resume.bytes }
        : null,
    },
  };
}
