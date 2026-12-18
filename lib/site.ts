// Central site settings. Change contact details here and they update everywhere.

export const SITE = {
  title: "Sleeping in Dirty Sheets",
  tagline: "Some secrets don't wash out.",
  writer: "Larry Everett",
  director: "Felicia Rivers",
  /** Official casting email. Audition submissions are delivered here. */
  castingEmail: "sleepingindirtysheets26@gmail.com",
  subjectInstruction: "Please include the character name in your email subject line.",
  productionLocation: "Charleston, South Carolina",
  /** Filming dates, shown in bold across the site. */
  filmingDates: "February 8–12, 2027",
  filmingDatesLong: "February 8th to February 12th, 2027",
  /** Submission deadline, shown near the top of the page and above the form. */
  submissionDeadline: "Monday, December 28, 2026",
} as const;

/** mailto: link to the casting inbox, optionally with a character name in the subject. */
export function castingMailto(characterName?: string): string {
  const subject = characterName
    ? `Sleeping in Dirty Sheets — Casting Inquiry — ${characterName}`
    : "Sleeping in Dirty Sheets — Casting Inquiry";
  return `mailto:${SITE.castingEmail}?subject=${encodeURIComponent(subject)}`;
}

/** Upload limits. Kept under ~4 MB total so a submission fits hosting request-size limits. */
export const UPLOAD_LIMITS = {
  headshot: {
    maxBytes: 2.5 * 1024 * 1024,
    label: "JPG or PNG, up to 2.5 MB",
    accept: ".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp",
  },
  resume: {
    maxBytes: 1.5 * 1024 * 1024,
    label: "PDF, DOC or DOCX, up to 1.5 MB",
    accept:
      ".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  },
} as const;
