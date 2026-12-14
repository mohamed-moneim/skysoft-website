import "server-only";
import { updateTag } from "next/cache";
import { TAGS } from "./data";

/** Call from admin server actions after a change so visitors see it immediately. */
export function revalidateSite(...what: (keyof typeof TAGS)[]) {
  for (const k of what) updateTag(TAGS[k]);
}
