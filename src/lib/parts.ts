import parts from "../../content/parts.json";
import { groups, type Group } from "./manifest";

/** The introduction to a part: why it's worth reading, before its contents.
 *  Written by hand in content/parts.json, keyed by group slug. */
export interface Part {
  /** Two halves of one line; the second carries the accent gradient. */
  headline: [string, string];
  intro: string[];
  /** Numbers from the part's own chapters. `ch` is the page that explains it. */
  facts: { n: string; t: string; ch: string }[];
  questions: { q: string; ch: string }[];
  able: string[];
  need: string;
}

const PARTS = parts as unknown as Record<string, Part>;

for (const g of groups) if (!PARTS[g.slug]) throw new Error(`content/parts.json has no introduction for "${g.slug}"`);

export const partOf = (g: Group): Part => PARTS[g.slug];
