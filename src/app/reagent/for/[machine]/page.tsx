import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { machinePages, sectionReagents } from "../../../../data/landing";
import { clip, listText, pageMeta, unique } from "../../../../data/seo";
import Landing, { LinkPills, ProductGrid, ReagentTable } from "../../../../views/landing";

type Props = { params: Promise<{ machine: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => machinePages.map(({ slug }) => ({ machine: slug }));

const find = async (params: Props["params"]) => {
  const { machine } = await params;
  return machinePages.find((page) => page.slug === machine);
};

const describe = (page: (typeof machinePages)[number]) => {
  const names = unique(page.items.map((item) => item.name));
  return `${page.items.length} ${unique(page.items.map((item) => item.brand ?? "")).join(" and ")} reagents and supplies for the ${page.name}, including ${listText(names.slice(0, 4))}. Available in Bangladesh.`;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = await find(params);
  if (!page) return {};
  return pageMeta({
    title: { absolute: `${page.name} Reagents in Bangladesh | Rajanigandha International` },
    description: clip(describe(page)),
    path: page.path,
  });
}

export default async function Page({ params }: Props) {
  const page = await find(params);
  if (!page) notFound();
  const lists = sectionReagents(page.items, (item) => (page.group ? "Reagent list" : item.subcategory || "Reagent list"));
  return (
    <Landing
      crumbs={[{ name: "Reagents", path: "/reagent" }, { name: `${page.name} reagents`, path: page.path }]}
      eyebrow="Reagents by analyzer"
      title={`${page.name} reagents`}
      lead={describe(page)}
      cta={{
        title: "Plan your reagent supply",
        text: `Tell us which tests you run on the ${page.name} and your monthly volume. We’ll quote for the packs you need.`,
      }}
    >
      {lists.map((list) => <ReagentTable key={list.title} title={list.title} items={list.items} />)}
      <ProductGrid title={page.machines.length > 1 ? "The analyzers" : "The analyzer"} items={page.machines} />
      <LinkPills
        title="Reagents for other analyzers"
        links={machinePages.filter((line) => line.slug !== page.slug)
          .map((line) => ({ name: line.name, path: line.path, count: line.items.length }))}
      />
    </Landing>
  );
}
