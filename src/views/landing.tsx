import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowUpRight, Check } from "lucide-react";
import type { iEquipment } from "../types/Equipment";
import type { iReagent } from "../types/Reagent";
import type { Faq, Section } from "../data/landingContent";
import { formatPrice, reagentQuoteLink } from "../data/format";
import { breadcrumbSchema } from "../data/seo";
import JsonLd from "../components/JsonLd";
import { PageCta, ProductCard } from "../components/ui";

// Server components for the search landing pages (equipment types, reagent groups, analyzers, brands).
// Everything is in the HTML from the start: no filters or pagination hiding products from search engines.

type Crumb = { name: string; path: string };
type LandingProps = {
  crumbs: Crumb[];
  eyebrow: string;
  title: string;
  lead: string;
  children: ReactNode;
  sections?: Section[];
  faqs?: Faq[];
  cta: { title: string; text: string };
};

export default function Landing({ crumbs, eyebrow, title, lead, children, sections = [], faqs = [], cta }: LandingProps) {
  const trail = [{ name: "Home", path: "/" }, ...crumbs];
  return (
    <main className="hm pg">
      <JsonLd data={breadcrumbSchema(trail)} />
      <section className="pg-hero" aria-labelledby="pg-title">
        <div className="hm-wrap">
          <nav className="pg-crumbs" aria-label="Breadcrumb">
            <ol>
              {trail.map((crumb, index) => (
                <li key={crumb.path}>
                  {index < trail.length - 1
                    ? <Link href={crumb.path}>{crumb.name}</Link>
                    : <span aria-current="page">{crumb.name}</span>}
                </li>
              ))}
            </ol>
          </nav>
          <p className="hm-eyebrow pg-rise">{eyebrow}</p>
          <h1 className="pg-title pg-title-sm pg-title-landing pg-rise" id="pg-title">{title}</h1>
          <p className="pg-lead pg-rise">{lead}</p>
        </div>
      </section>

      <div className="hm-wrap pg-landing">
        {children}

        {sections.length > 0 && (
          <div className="pg-guide">
            {sections.map((section) => (
              <section className="pg-panel" key={section.title}>
                <h2 className="pg-h3">{section.title}</h2>
                {section.text && <p>{section.text}</p>}
                {section.points && (
                  <ul className="pg-points">
                    {section.points.map((point) => <li key={point}><Check aria-hidden="true" /> <span>{point}</span></li>)}
                  </ul>
                )}
              </section>
            ))}
          </div>
        )}

        {faqs.length > 0 && (
          <section aria-labelledby="pg-faq-title">
            <h2 className="pg-h3" id="pg-faq-title">Common questions</h2>
            <dl className="pg-faq">
              {faqs.map((faq) => (
                <div key={faq.q}><dt>{faq.q}</dt><dd>{faq.a}</dd></div>
              ))}
            </dl>
          </section>
        )}
      </div>

      <PageCta {...cta} />
    </main>
  );
}

export function ProductGrid({ title, items }: { title: string; items: iEquipment[] }) {
  if (items.length === 0) return null;
  return (
    <section>
      <h2 className="pg-h3">{title}</h2>
      <ul className="pg-grid">
        {items.map((item) => <li className="hm-product" key={item.slug}><ProductCard item={item} showPrice /></li>)}
      </ul>
    </section>
  );
}

/** Key figures side by side, taken from each product's highlights. */
export function CompareTable({ items }: { items: iEquipment[] }) {
  const rows = items.filter((item) => item.highlights?.length);
  if (rows.length < 2) return null;
  return (
    <section>
      <h2 className="pg-h3">Compare models</h2>
      <div className="pg-table-card">
        <table className="pg-table">
          <thead>
            <tr>
              <th scope="col">Model</th>
              <th scope="col">Brand</th>
              <th scope="col">Key figures</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((item) => (
              <tr key={item.slug}>
                <th scope="row"><Link className="hm-link" href={`/equipments/${item.slug}`}>{item.name}</Link></th>
                <td data-label="Brand">{item.brand}</td>
                <td className="pg-table-wide">
                  <ul className="pg-figures">
                    {item.highlights?.map((figure) => <li key={figure.label}><strong>{figure.value}</strong> {figure.label}</li>)}
                  </ul>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export function ReagentTable({ title, items, note }: { title: string; items: iReagent[]; note?: ReactNode }) {
  return (
    <section>
      <h2 className="pg-h3">{title}</h2>
      {note}
      <div className="pg-table-card">
        <table className="pg-table">
          <thead>
            <tr>
              <th scope="col">Reagent</th>
              <th scope="col">Brand</th>
              <th scope="col">Pack size</th>
              <th scope="col">Trade price</th>
              <th scope="col"><span className="sr-only">Quote</span></th>
            </tr>
          </thead>
          <tbody>
            {items.flatMap((item) => item.packSizes.map((pack, index) => (
              <tr key={`${item.slug}-${index}`}>
                <th scope="row">
                  {item.name}
                  {item.method && <span className="pg-table-sub">{item.method}</span>}
                </th>
                <td data-label="Brand">{item.brand}</td>
                <td data-label="Pack size">
                  {pack.size}
                  {pack.code && <span className="pg-table-sub">Ref. {pack.code}</span>}
                </td>
                <td data-label="Trade price">{formatPrice(pack.tradePrice) ?? <span className="pg-muted">On request</span>}</td>
                <td className="pg-table-action">
                  <Link
                    href={reagentQuoteLink({ name: item.name, method: item.method, size: pack.size, code: pack.code })}
                    aria-label={`Request a quote for ${item.name}, ${pack.size}`}
                    prefetch={false}
                  >
                    Quote <ArrowUpRight aria-hidden="true" />
                  </Link>
                </td>
              </tr>
            )))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export type LinkItem = { name: string; path: string; count?: number };

/** Row of pill links to other landing pages. */
export function LinkPills({ title, links }: { title: string; links: LinkItem[] }) {
  if (links.length === 0) return null;
  return (
    <section>
      <h2 className="pg-h3">{title}</h2>
      <ul className="pg-links">
        {links.map((link) => (
          <li key={link.path}>
            <Link className={`pg-pill${link.count === undefined ? " is-plain" : ""}`} href={link.path}>
              {link.name}
              {link.count !== undefined && <span className="pg-pill-count">{link.count}</span>}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
