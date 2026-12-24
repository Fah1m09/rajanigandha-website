import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { groupPages, lineTitle, sectionReagents, typePages } from "../../../data/landing";
import { clip, pageMeta } from "../../../data/seo";
import Landing, { LinkPills, ReagentTable } from "../../../views/landing";

type Props = { params: Promise<{ group: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => groupPages.map(({ slug }) => ({ group: slug }));

const find = async (params: Props["params"]) => {
  const { group } = await params;
  return groupPages.find((page) => page.slug === group);
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = await find(params);
  if (!page) return {};
  return pageMeta({
    title: { absolute: `${page.title} in Bangladesh | Rajanigandha International` },
    description: clip(page.lead),
    path: page.path,
  });
}

export default async function Page({ params }: Props) {
  const page = await find(params);
  if (!page) notFound();
  // Groups inside one category are listed by subgroup; groups that span analyzers are listed by analyzer.
  const single = new Set(page.items.map((item) => item.category)).size === 1;
  const lists = sectionReagents(page.items, (item) => (single ? item.subcategory || page.title : lineTitle(item)));
  return (
    <Landing
      crumbs={[{ name: "Reagents", path: "/reagent" }, { name: page.title, path: page.path }]}
      eyebrow="Diagnostic reagents"
      title={`${page.title} in Bangladesh`}
      lead={page.lead}
      sections={page.sections}
      faqs={page.faqs}
      cta={{
        title: "Need reagents for your analyzer?",
        text: "Tell us your analyzer model and monthly test volume. We’ll confirm compatibility, pack sizes and pricing.",
      }}
    >
      {lists.map((list) => <ReagentTable key={list.title} title={list.title} items={list.items} />)}
      <LinkPills
        title="Analyzers for these tests"
        links={typePages.filter((type) => page.equipmentTypes.includes(type.slug))
          .map((type) => ({ name: type.plural, path: type.path, count: type.items.length }))}
      />
      <LinkPills
        title="Other reagents"
        links={groupPages.filter((group) => group.slug !== page.slug)
          .map((group) => ({ name: group.short, path: group.path, count: group.items.length }))}
      />
    </Landing>
  );
}
