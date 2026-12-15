// Character data lives in data/characters.json — the single source of truth used by
// the website cards, the download buttons, the submission form, the email backend,
// and the PDF split script. Edit that file to change a character.
import data from "../data/characters.json";

export type Character = {
  id: string;
  name: string;
  role: string;
  tagline: string;
  asWritten: string;
  image: string;
  /** File name inside public/audition-sides/ */
  sidesFile: string;
  /** File name the visitor's browser saves the PDF as */
  downloadName: string;
  /** Page range in the original combined PDF (for scripts/split-audition-sides.mjs) */
  sourcePages: [number, number];
};

export const CHARACTERS = data as Character[];

export function sidesUrl(c: Character): string {
  return `/audition-sides/${c.sidesFile}`;
}

export function findCharacter(id: string): Character | undefined {
  return CHARACTERS.find((c) => c.id === id);
}
