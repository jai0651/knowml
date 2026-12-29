import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { TopNav } from "@/components/top-nav";
import { Sidebar } from "@/components/sidebar";
import { JsonLd } from "@/components/json-ld";
import { PartContents, PartStart, type PartItem } from "@/components/part-contents";
import { groups, pageBySlug } from "@/lib/manifest";
import { partOf } from "@/lib/parts";
import { readDoc } from "@/lib/mdx";
import { SITE, pageMeta } from "@/lib/site";

type Params = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return groups.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const g = groups.find((x) => x.slug === slug);
  return g ? pageMeta(g.href, g.name, `${partOf(g).headline.join(" ")}. ${g.pages.map((p) => p.short).join(", ")}.`) : {};
}

const H2 = "mb-5 text-[24px] font-extrabold tracking-[-0.025em] text-ink sm:text-[28px]";
const CARD = "group rounded-2xl border border-line bg-surface p-5 shadow-[var(--shadow)] transition hover:-translate-y-0.5 hover:border-accent";

export default async function PartPage({ params }: Params) {
  const { slug } = await params;
  const at = groups.findIndex((g) => g.slug === slug);
  if (at === -1) notFound();
  const g = groups[at];
  const part = partOf(g);
  const isLabs = g.pages.every((p) => p.kind === "lab");

  const items: PartItem[] = g.pages.map((p) => {
    const fm = readDoc("chapters", p.slug)?.frontmatter;
    return {
      slug: p.slug, href: p.href, num: p.num, title: p.title, dek: fm?.dek ?? p.hook,
      minutes: parseInt(fm?.readingTime?.replace(/\D/g, "") ?? "", 10) || undefined,
    };
  });
  const minutes = items.reduce((sum, i) => sum + (i.minutes ?? 0), 0);
  const pills = [
    `${items.length} ${isLabs ? "labs" : "chapters"}`,
    minutes > 0 && `about ${minutes < 90 ? `${minutes} minutes` : `${Math.round(minutes / 60)} hours`} of reading`,
  ].filter(Boolean);
  const [prev, next] = [groups[at - 1], groups[at + 1]];

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org", "@type": "ItemList", name: g.name, url: `${SITE.url}${g.href}`,
          itemListElement: items.map((i, n) => ({ "@type": "ListItem", position: n + 1, name: i.title, url: `${SITE.url}${i.href}` })),
        }}
      />
      <TopNav />
      <div className="mx-auto flex max-w-[1480px] gap-10 px-5 sm:px-6">
        <Sidebar currentGroup={g.slug} />
        <main className="min-w-0 flex-1 pb-28 pt-11">
          <div className="mx-auto max-w-[860px]">
            <header className="relative mb-14">
              <div aria-hidden className="hero-glow -top-16 h-[420px]" />
              <div className="mb-5 flex flex-wrap items-center gap-2.5 text-[13px]">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-accent-soft px-2.5 py-1 font-semibold text-accent">
                  <span className="size-1.5 rounded-full bg-accent" />
                  {g.name}
                </span>
                <span className="tnum text-faint">Part {at + 1} of {groups.length}</span>
              </div>
              <h1 className="mb-6 text-[40px] font-extrabold leading-[1.05] tracking-[-0.038em] text-ink sm:text-[58px]">
                {part.headline[0]}{" "}
                <span className="bg-gradient-to-r from-accent to-accent-2 bg-clip-text text-transparent">{part.headline[1]}</span>
              </h1>
              <div className="mb-8 max-w-[66ch] space-y-4 text-[17.5px] leading-relaxed text-muted sm:text-[18.5px]">
                {part.intro.map((p) => <p key={p}>{p}</p>)}
              </div>
              <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
                <PartStart items={items} />
                <span className="text-[14px] text-faint">{pills.join(" · ")}</span>
              </div>
            </header>

            {part.facts.length > 0 && (
              <section className="mb-16">
                <h2 className={H2}>Numbers that will make sense by the end</h2>
                <div className="grid gap-4 sm:grid-cols-3">
                  {part.facts.map((f) => (
                    <Link key={f.n} href={pageBySlug(f.ch)!.href} className={CARD}>
                      <span className="mb-2 block text-[24px] font-extrabold leading-tight tracking-[-0.03em] text-accent">{f.n}</span>
                      <span className="block text-[14.5px] leading-relaxed text-muted">{f.t}</span>
                    </Link>
                  ))}
                </div>
              </section>
            )}

            <section className="mb-16">
              <h2 className={H2}>Questions you&rsquo;ll be able to answer</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                {part.questions.map((q) => {
                  const p = pageBySlug(q.ch)!;
                  return (
                    <Link key={q.q} href={p.href} className={`${CARD} flex flex-col justify-between gap-4`}>
                      <span className="text-[17px] font-bold leading-snug text-ink">{q.q}</span>
                      <span className="flex items-center gap-1.5 text-[13px] text-faint group-hover:text-accent">
                        {p.short}
                        <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                      </span>
                    </Link>
                  );
                })}
              </div>
            </section>

            <section id="contents" className="mb-16 scroll-mt-24">
              <h2 className={H2}>What&rsquo;s inside</h2>
              <PartContents items={items} />
            </section>

            <section className="grid gap-8 rounded-2xl border border-line bg-surface p-6 shadow-[var(--shadow)] sm:grid-cols-[1.7fr_1fr] sm:p-8">
              <div>
                <h2 className="mb-4 text-[18px] font-bold text-ink">What you&rsquo;ll be able to do</h2>
                <ul className="space-y-2.5">
                  {part.able.map((a) => (
                    <li key={a} className="flex gap-3 text-[15.5px] leading-relaxed text-muted">
                      <Check className="mt-1 size-4 shrink-0 text-ok" strokeWidth={3} aria-hidden />
                      {a}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h2 className="mb-4 text-[18px] font-bold text-ink">Before you start</h2>
                <p className="text-[15.5px] leading-relaxed text-muted">{part.need}</p>
              </div>
            </section>

            <nav aria-label="Parts" className="mt-16 grid gap-3 border-t border-line pt-8 sm:grid-cols-2">
              {prev && (
                <Link href={prev.href} className="group rounded-xl border border-line bg-surface p-4 shadow-[var(--shadow)] transition hover:border-accent">
                  <span className="mb-1 flex items-center gap-1.5 text-[12.5px] text-faint"><ArrowLeft className="size-3.5" /> Previous part</span>
                  <span className="block text-[16.5px] font-bold leading-snug text-ink">{prev.name}</span>
                </Link>
              )}
              {next && (
                <Link href={next.href} className="group rounded-xl border border-line bg-surface p-4 text-right shadow-[var(--shadow)] transition hover:border-accent sm:col-start-2">
                  <span className="mb-1 flex items-center justify-end gap-1.5 text-[12.5px] text-faint">Next part <ArrowRight className="size-3.5" /></span>
                  <span className="block text-[16.5px] font-bold leading-snug text-ink">{next.name}</span>
                </Link>
              )}
            </nav>
          </div>
        </main>
      </div>
    </>
  );
}
