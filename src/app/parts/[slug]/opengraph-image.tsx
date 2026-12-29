import { ogImage, OG_SIZE } from "@/lib/og";
import { groups } from "@/lib/manifest";
import { partOf } from "@/lib/parts";

export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "KnowML part";

export function generateStaticParams() {
  return groups.map((g) => ({ slug: g.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const g = groups.find((x) => x.slug === slug)!;
  return ogImage({ kicker: g.name, title: partOf(g).headline.join(" "), dek: partOf(g).questions[0].q });
}
