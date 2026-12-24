import type { Metadata } from "next";
import { notFound } from "next/navigation";
import JsonLd from "../../../../components/JsonLd";
import { brandPages, groupPages, machinePages, typePages } from "../../../../data/landing";
import { clip, equipmentImages, itemListSchema, pageMeta } from "../../../../data/seo";
import Landing, { CompareTable, LinkPills, ProductGrid } from "../../../../views/landing";

type Props = { params: Promise<{ type: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => typePages.map(({ slug }) => ({ type: slug }));

const find = async (params: Props["params"]) => {
  const { type } = await params;
  return typePages.find((page) => page.slug === type);
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = await find(params);
  if (!page) return {};
  const image = equipmentImages(page.items[0])[0];
  return pageMeta({
    title: { absolute: `${page.singular} Price in Bangladesh | Rajanigandha International` },
    description: clip(page.lead),
    path: page.path,
    images: image ? [{ url: image, alt: page.items[0].name }] : undefined,
  });
}

export default async function Page({ params }: Props) {
  const page = await find(params);
  if (!page) notFound();
  const brands = brandPages.filter((brand) => page.items.some((item) => item.brand === brand.name));
  const reagents = [
    ...machinePages.filter((line) => line.machines.some((machine) => page.items.includes(machine)))
      .map((line) => ({ name: `${line.name} reagents`, path: line.path, count: line.items.length })),
    ...groupPages.filter((group) => page.reagentGroups?.includes(group.slug))
      .map((group) => ({ name: group.short, path: group.path, count: group.items.length })),
  ];
  return (
    <>
      <JsonLd data={itemListSchema(page.plural, page.items)} />
      <Landing
        crumbs={[{ name: "Equipment", path: "/equipments" }, { name: page.plural, path: page.path }]}
        eyebrow="Diagnostic equipment"
        title={`${page.plural} in Bangladesh`}
        lead={page.lead}
        sections={page.sections}
        faqs={page.faqs}
        cta={{
          title: "Get a price for your lab",
          text: "Tell us your test menu and daily patient numbers. We’ll recommend a model and send a quotation.",
        }}
      >
        <ProductGrid title="Models we supply" items={page.items} />
        <CompareTable items={page.items} />
        <LinkPills title="Matching reagents" links={reagents} />
        <LinkPills title="Brands" links={brands.map(({ name, path }) => ({ name, path }))} />
        <LinkPills
          title="Other equipment"
          links={typePages.filter((type) => type.slug !== page.slug)
            .map((type) => ({ name: type.plural, path: type.path, count: type.items.length }))}
        />
      </Landing>
    </>
  );
}
