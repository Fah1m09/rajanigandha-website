import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { BrandPage } from "../data/landing";
import Img from "./Img";

export default function BrandCard({ brand }: { brand: BrandPage }) {
  const counts = [
    brand.equipment.length > 0 && `${brand.equipment.length} equipment ${brand.equipment.length === 1 ? "model" : "models"}`,
    brand.reagents.length > 0 && `${brand.reagents.length} reagent lines`,
  ].filter(Boolean).join(", ");
  return (
    <Link className="pg-brand-card" href={brand.path}>
      {brand.info?.logo && (
        <span className="hm-brand-logo"><Img src={brand.info.logo} alt="" sizes="120px" /></span>
      )}
      <h2>{brand.name}</h2>
      <p className="pg-muted">{counts}</p>
      <span className="hm-round-arrow" aria-hidden="true"><ArrowUpRight /></span>
    </Link>
  );
}
