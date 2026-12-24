import type { Metadata } from "next";
import Equipment from "../../views/equipment";
import JsonLd from "../../components/JsonLd";
import { equipmentList } from "../../data/catalog";
import { brandPages, typePages } from "../../data/landing";
import { clip, itemListSchema, listText, pageMeta, unique } from "../../data/seo";
import { LinkPills } from "../../views/landing";

const brands = unique(equipmentList.map((item) => item.brand));

export const metadata: Metadata = pageMeta({
  title: "Diagnostic lab equipment in Bangladesh",
  description: clip(
    `${equipmentList.length} diagnostic analyzers from ${listText(brands)}. Supplied and serviced in Bangladesh.`,
  ),
  path: "/equipments",
});

export default function Page() {
  return (
    <>
      <JsonLd data={itemListSchema("Diagnostic equipment", equipmentList)} />
      <Equipment equipmentList={equipmentList}>
        <LinkPills title="Browse by type" links={typePages.map((type) => ({ name: type.plural, path: type.path, count: type.items.length }))} />
        <LinkPills title="Browse by brand" links={brandPages.map(({ name, path }) => ({ name, path }))} />
      </Equipment>
    </>
  );
}
