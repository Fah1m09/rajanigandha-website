import type { Metadata } from "next";
import Reagent from "../../views/reagent";
import { reagentList } from "../../data/catalog";
import { groupPages, machinePages } from "../../data/landing";
import { pageMeta } from "../../data/seo";
import { LinkPills } from "../../views/landing";

export const metadata: Metadata = pageMeta({
  title: "Diagnostic reagents in Bangladesh",
  description: "Spinreact, Biotime and Jokoh reagents for clinical chemistry, immunoassay, serology and blood grouping in Bangladesh, with pack sizes and quotes.",
  path: "/reagent",
});

export default function Page() {
  return (
    <Reagent reagentList={reagentList}>
      <LinkPills title="Browse by test group" links={groupPages.map((group) => ({ name: group.short, path: group.path, count: group.items.length }))} />
      <LinkPills title="Browse by analyzer" links={machinePages.map((page) => ({ name: page.name, path: page.path, count: page.items.length }))} />
    </Reagent>
  );
}
