"use client";

import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { useDone } from "@/lib/progress";
import { cn } from "@/lib/utils";

export interface PartItem {
  slug: string;
  href: string;
  num: string;
  title: string;
  dek: string;
  minutes?: number;
}

/** The part's main button: the first page the reader hasn't finished. */
export function PartStart({ items }: { items: PartItem[] }) {
  const done = useDone();
  const next = items.find((i) => !done.includes(i.slug)) ?? items[0];
  const started = items.some((i) => done.includes(i.slug));
  return (
    <Link
      href={next.href}
      className="group inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-accent to-accent-2 px-5 py-3.5 text-[15px] font-semibold text-on-accent shadow-[0_10px_30px_-10px_var(--accent)] transition-opacity hover:opacity-90"
    >
      {started ? "Continue" : "Start"} with {next.title}
      <ArrowRight className="size-4 shrink-0 transition-transform group-hover:translate-x-0.5" />
    </Link>
  );
}

/** Everything in the part, in reading order, ticked as it's finished. */
export function PartContents({ items }: { items: PartItem[] }) {
  const done = useDone();
  return (
    <ol className="overflow-hidden rounded-2xl border border-line bg-surface shadow-[var(--shadow)]">
      {items.map((i, n) => {
        const isDone = done.includes(i.slug);
        return (
          <li key={i.slug} className="border-b border-line last:border-b-0">
            <Link href={i.href} className="group flex gap-4 p-5 transition-colors hover:bg-surface-2">
              <span
                className={cn(
                  "tnum mt-0.5 grid size-8 shrink-0 place-items-center rounded-full text-[13px] font-bold",
                  isDone ? "bg-ok text-white" : "border border-line-2 text-muted group-hover:border-accent group-hover:text-accent",
                )}
              >
                {isDone ? <Check className="size-4" strokeWidth={3} aria-label="Finished" /> : n + 1}
              </span>
              <span className="min-w-0 flex-1">
                <span className="mb-1 flex flex-wrap items-baseline gap-x-3">
                  <span className="text-[16.5px] font-bold leading-snug text-ink group-hover:text-accent">{i.title}</span>
                  {i.minutes && <span className="tnum text-[13px] text-faint">{i.minutes} min</span>}
                </span>
                <span className="block text-[14.5px] leading-relaxed text-muted">{i.dek}</span>
              </span>
            </Link>
          </li>
        );
      })}
    </ol>
  );
}
