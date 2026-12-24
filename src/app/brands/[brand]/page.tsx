import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import JsonLd from "../../../components/JsonLd";
import { brandPages, groupPages, machinePages, typePages, type BrandPage } from "../../../data/landing";
import { clip, equipmentImages, itemListSchema, listText, pageMeta } from "../../../data/seo";
import Landing, { LinkPills, ProductGrid } from "../../../views/landing";

type Props = { params: Promise<{ brand: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => brandPages.map(({ slug }) => ({ brand: slug }));

const find = async (params: Props["params"]) => {
  const { brand } = await params;
  return brandPages.find((page) => page.slug === brand);
};

const typesOf = (brand: BrandPage) => typePages.filter((type) => type.items.some((item) => item.brand === brand.name));

/** "Spinreact biochemistry analyzers, hematology analyzers and 346 reagent lines in Bangladesh." */
function rangeText(brand: BrandPage) {
  const parts = typesOf(brand).filter((type) => type.slug !== "semi-auto-biochemistry-analyzer")
    .map((type) => type.plural.replace(/^[A-Z](?=[a-z]+ )/, (letter) => letter.toLowerCase()));
  if (brand.reagents.length > 0) parts.push(`${brand.reagents.length} reagent lines`);
  return `${brand.name} ${listText(parts)}, supplied and serviced in Bangladesh by Rajanigandha International.`;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const brand = await find(params);
  if (!brand) return {};
  const image = brand.equipment.length > 0 ? equipmentImages(brand.equipment[0])[0] : undefined;
  const role = brand.content.role === "distributor" ? "Distributor" : "Supplier";
  return pageMeta({
    title: { absolute: `${brand.name} ${role} in Bangladesh | Rajanigandha International` },
    description: clip(rangeText(brand)),
    path: brand.path,
    images: image ? [{ url: image, alt: brand.equipment[0].name }] : undefined,
  });
}

export default async function Page({ params }: Props) {
  const brand = await find(params);
  if (!brand) notFound();
  const reagentLinks = [...groupPages, ...machinePages]
    .map((page) => ({
      name: "short" in page ? page.short : `For ${page.name}`,
      path: page.path,
      // An analyzer's reagents can be another brand (the Hemogen FLI-100 uses Biotime), so its own page lists them all
      count: "machines" in page && page.machines.some((machine) => machine.brand === brand.name)
        ? page.items.length
        : page.items.filter((item) => item.brand === brand.name).length,
    }))
    .filter((link) => link.count > 0);
  return (
    <>
      <JsonLd data={itemListSchema(`${brand.name} equipment`, brand.equipment)} />
      <Landing
        crumbs={[{ name: "Brands", path: "/brands" }, { name: brand.name, path: brand.path }]}
        eyebrow={brand.info ? `Brand from ${brand.info.origin}` : "Brand"}
        title={`${brand.name} in Bangladesh`}
        lead={rangeText(brand)}
        sections={brand.content.sections}
        faqs={brand.content.faqs}
        cta={{
          title: `Ask about ${brand.name}`,
          text: "Request a price, delivery details or service options. Our team will get back to you quickly.",
        }}
      >
        {brand.info && (
          <p className="pg-brand-about">
            {brand.info.description}{" "}
            <a className="hm-link" href={brand.info.href} target="_blank" rel="noreferrer">
              {brand.name} website <ArrowUpRight aria-hidden="true" />
            </a>
          </p>
        )}
        <ProductGrid title={`${brand.name} equipment`} items={brand.equipment} />
        <LinkPills title={brand.reagents.length > 0 ? `${brand.name} reagents` : "Matching reagents"} links={reagentLinks} />
        <LinkPills title="Equipment types" links={typesOf(brand).map((type) => ({ name: type.plural, path: type.path }))} />
        <LinkPills
          title="Other brands"
          links={brandPages.filter((other) => other.slug !== brand.slug).map(({ name, path }) => ({ name, path }))}
        />
      </Landing>
    </>
  );
}
