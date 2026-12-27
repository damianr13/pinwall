import { z } from 'zod';
import { readText, storedKeys, writeText } from '../lib/storage.ts';

/** The most drafts kept of one document; a new one takes the place of the oldest. */
const MAX_DRAFTS = 5;

/** Text a person has not saved yet, kept in this browser. */
const Draft = z.object({
  /** The version it was written on. */
  version_id: z.string(),
  number: z.number().int(),
  /** When it was last changed, epoch ms. */
  at: z.number(),
  text: z.string(),
  /** It was sent to be saved on top of this version, and no answer says that it was. */
  sent: z.number().int().optional(),
});
export type Draft = z.infer<typeof Draft>;
export type StoredDraft = Draft & { key: string };

/** Per person, as two may share a browser, and per editor, as two tabs may show one document. */
const prefixOf = (meId: string, artifactId: string) =>
  `pinwall:document-draft:${meId}:${artifactId}:`;

/** Where a new editor keeps its draft. */
export function newDraftKey(meId: string, artifactId: string): string {
  // Not `randomUUID`, which only a secure context has.
  const [a, b] = crypto.getRandomValues(new Uint32Array(2));
  return `${prefixOf(meId, artifactId)}${a?.toString(36)}${b?.toString(36)}`;
}

/** Every draft of the document, the latest first. One that cannot be read is left out. */
export function readDrafts(meId: string, artifactId: string): StoredDraft[] {
  return storedKeys(prefixOf(meId, artifactId))
    .flatMap((key) => {
      try {
        return [{ ...Draft.parse(JSON.parse(readText(key) ?? '')), key }];
      } catch {
        return [];
      }
    })
    .sort((a, b) => b.at - a.at);
}

/** Keeps `draft`; false when the browser would not, for want of room or because it is not let. */
export function writeDraft(key: string, draft: Draft): boolean {
  const value = JSON.stringify(draft);
  writeText(key, value);
  return readText(key) === value;
}

export function removeDraft(key: string): void {
  writeText(key, null);
}

/**
 * Makes room for the new draft `own`: takes away the oldest others over the most that are kept.
 * Only for an editor whose person has answered every draft it found, and restored none: what goes
 * was offered to them, and they left it.
 */
export function pruneDrafts(meId: string, artifactId: string, own: string): void {
  const others = readDrafts(meId, artifactId).filter((draft) => draft.key !== own);
  for (const { key } of others.slice(MAX_DRAFTS - 1)) removeDraft(key);
}
