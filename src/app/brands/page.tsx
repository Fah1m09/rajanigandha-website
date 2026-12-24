import type { Metadata } from "next";
import { brandPages } from "../../data/landing";
import { clip, listText, pageMeta } from "../../data/seo";
import BrandCard from "../../components/BrandCard";
import Landing from "../../views/landing";

const names = listText(brandPages.map((brand) => brand.name));
const lead = `Diagnostic equipment and reagents from ${names}, supplied and serviced in Bangladesh.`;

export const metadata: Metadata = pageMeta({
  title: "Diagnostic brands in Bangladesh",
  description: clip(lead),
  path: "/brands",
});

export default function Page() {
  return (
    <Landing
      crumbs={[{ name: "Brands", path: "/brands" }]}
      eyebrow="Our partners"
      title="Diagnostic brands we supply"
      lead={lead}
      cta={{
        title: "Looking for another brand?",
        text: "Tell us the analyzer or reagent you need. We’ll check what we can source or suggest a suitable alternative.",
      }}
    >
      <ul className="pg-grid">
        {brandPages.map((brand) => <li key={brand.slug}><BrandCard brand={brand} /></li>)}
      </ul>
    </Landing>
  );
}
