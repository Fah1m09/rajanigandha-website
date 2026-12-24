import type { iEquipment } from "../types/Equipment";
import type { iReagent } from "../types/Reagent";
import compatibility from "../../content/assistant/compatibility.json";
import { equipmentList, reagentList } from "./catalog";
import { company } from "./company";
import { brandContent, equipmentTypes, reagentGroups } from "./landingContent";

// Joins the landing page wording with the catalogue. Server only (it reads /content through catalog.ts).
// A page exists only while it has products, so unpublishing the last one removes the page and its links.

export const slugify = (text: string) =>
  text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

// ——— Equipment types ———
export const typePages = equipmentTypes
  .map((type) => ({
    ...type,
    path: `/equipments/type/${type.slug}`,
    items: equipmentList.filter((item) => type.categories.includes(item.category)),
  }))
  .filter((type) => type.items.length > 0);
export type TypePage = (typeof typePages)[number];

/** The most specific type page for a product: the one that covers the fewest categories. */
export const typeOf = (item: iEquipment) =>
  typePages
    .filter((type) => type.categories.includes(item.category))
    .sort((a, b) => a.categories.length - b.categories.length)[0] as TypePage | undefined;

/** "Spinreact Spin 640 Plus Biochemistry Analyzer", without repeating words already in the name. */
export function fullName(item: iEquipment) {
  const has = (text: string) => item.name.toLowerCase().includes(text.toLowerCase());
  const type = typeOf(item)?.singular ?? "";
  return [has(item.brand) ? "" : item.brand, item.name, has(type) ? "" : type].filter(Boolean).join(" ");
}

// ——— Reagent groups ———
export const groupPages = reagentGroups
  .map((group) => ({ ...group, path: `/reagent/${group.slug}`, items: reagentList.filter(group.match) }))
  .filter((group) => group.items.length > 0);

/** The landing page that shows exactly this catalogue category, if there is one. */
export const groupPathForCategory = (category: string) => {
  const items = reagentList.filter((item) => item.category === category);
  return groupPages.find((group) => group.items.length === items.length && group.items.every((item) => item.category === category))?.path
    ?? machinePages.find((page) => page.category === category && !page.group)?.path;
};

// ——— Reagents by analyzer ———
// Only pairs marked confirmed in the admin panel get a page. Machines that share a reagent line share the page.
type Entry = { machine: string; category: string; group?: string; confirmed?: boolean };

export const machinePages = (() => {
  const lines = new Map<string, { category: string; group?: string; machines: iEquipment[] }>();
  for (const { machine, category, group, confirmed } of compatibility.entries as Entry[]) {
    const item = equipmentList.find((equipment) => equipment.slug === machine);
    if (!confirmed || !item) continue;
    const key = `${category}::${group ?? ""}`;
    const line = lines.get(key) ?? { category, group, machines: [] };
    line.machines.push(item);
    lines.set(key, line);
  }
  return [...lines.values()]
    .map((line) => ({
      ...line,
      slug: slugify(line.machines[0].slug),
      path: `/reagent/for/${slugify(line.machines[0].slug)}`,
      name: line.machines.map((machine) => machine.name).join(" and "),
      items: reagentList.filter((item) => item.category === line.category && (!line.group || item.subcategory === line.group)),
    }))
    .filter((line) => line.items.length > 0);
})();

export const machinePageFor = (item: iEquipment) =>
  machinePages.find((page) => page.machines.some((machine) => machine.slug === item.slug));

// ——— Brands ———
const brandNames = [...new Set([
  ...company.brands.map((brand) => brand.name),
  ...equipmentList.map((item) => item.brand),
])];

export const brandPages = brandNames
  .map((name) => ({
    name,
    slug: slugify(name),
    path: `/brands/${slugify(name)}`,
    info: company.brands.find((brand) => brand.name === name),
    content: brandContent[name] ?? { role: "supplier", sections: [], faqs: [] },
    equipment: equipmentList.filter((item) => item.brand === name),
    reagents: reagentList.filter((item) => item.brand === name),
  }))
  .filter((brand) => brand.equipment.length + brand.reagents.length > 0);
export type BrandPage = (typeof brandPages)[number];

export const brandPath = (name: string) => brandPages.find((brand) => brand.name === name)?.path;

/** Splits reagents into titled lists, keeping catalogue order. */
export function sectionReagents(items: iReagent[], by: (item: iReagent) => string) {
  const sections = new Map<string, iReagent[]>();
  for (const item of items) sections.set(by(item), [...(sections.get(by(item)) ?? []), item]);
  return [...sections].map(([title, list]) => ({ title, items: list }));
}

/** Names the analyzer a reagent line belongs to, for lists that mix several lines. */
export function lineTitle(item: iReagent) {
  const page = machinePages.find((line) => line.category === item.category && (!line.group || line.group === item.subcategory));
  return page ? `For the ${page.name}` : item.category;
}
