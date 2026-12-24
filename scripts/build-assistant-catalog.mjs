// Turns the CMS product files in /content into one module for the website assistant
// (netlify/functions/assistant.mts). Runs before `next dev` and `next build`, so every
// admin save reaches the assistant with the next deploy.
//
// - `index`: a compact text list of every machine and reagent, always sent to the AI.
// - `machines` / `reagentGroups`: full details, sent only when the AI looks one up.

import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const outFile = path.join(root, "src", "generated", "assistant-catalog.mjs");

function load(folder) {
  const dir = path.join(root, "content", folder);
  return fs.readdirSync(dir)
    .filter((file) => file.endsWith(".json"))
    .sort()
    .map((file) => ({ ...JSON.parse(fs.readFileSync(path.join(dir, file), "utf8")), slug: file.replace(/\.json$/, "") }))
    .filter((item) => item.published !== false)
    .sort((a, b) => (a.order ?? 9999) - (b.order ?? 9999) || a.name.localeCompare(b.name));
}

const equipment = load("equipment");
const reagents = load("reagents");
const compatibility = JSON.parse(fs.readFileSync(path.join(root, "content", "assistant", "compatibility.json"), "utf8")).entries ?? [];

// ——— Reagents, grouped as on the /reagent page ———
const groups = new Map();
for (const item of reagents) {
  const key = `${item.category} > ${item.subcategory ?? ""}`;
  if (!groups.has(key)) {
    const params = new URLSearchParams({ category: item.category });
    if (item.subcategory) params.set("group", item.subcategory);
    groups.set(key, { category: item.category, group: item.subcategory ?? "", brand: item.brand ?? "", url: `/reagent?${params}`, items: [] });
  }
  groups.get(key).items.push(item);
}

// ——— Which reagents suit which machine ———
// A bad entry is skipped with a warning: a typo in the admin panel must not stop the site deploying.
const machineBySlug = new Map(equipment.map((item) => [item.slug, item]));
const links = [];
for (const entry of compatibility) {
  const machine = machineBySlug.get(entry.machine);
  const matches = [...groups].filter(([, g]) => g.category === entry.category && (!entry.group || g.group === entry.group));
  if (!machine || !matches.length) {
    console.warn(`assistant: skipped compatibility entry ${JSON.stringify(entry)} (${machine ? "no such reagents" : "no such machine"})`);
    continue;
  }
  for (const [key] of matches) links.push({ key, machine, confirmed: entry.confirmed === true, note: entry.note });
}
const describe = (link) => `${link.machine.name} [${link.confirmed ? "CONFIRMED" : "NOT CONFIRMED"}]${link.note ? ` (${link.note})` : ""}`;

// ——— Index ———
// Specs that say what a machine measures; the rest is left to the lookup tool.
const TEST_GROUPS = new Set(["Test menu", "Parameters", "Dedicated reagents"]);
const TEST_LABELS = new Set(["Parameters", "Throughput"]);

const machineLines = equipment.map((item) => {
  const tests = (item.specs ?? [])
    .filter((spec) => TEST_GROUPS.has(spec.group) || TEST_LABELS.has(spec.label))
    .map((spec) => `${spec.label}: ${spec.value}`);
  return [
    `### ${item.name}`,
    `slug: ${item.slug} | page: /equipments/${item.slug} | brand: ${item.brand} | category: ${item.category}`,
    item.summary || "No description in the catalogue yet.",
    ...tests,
  ].join("\n");
});

const reagentLines = [...groups].map(([key, g]) => {
  const machines = links.filter((link) => link.key === key).map(describe);
  return [
    `### ${g.category} > ${g.group}`,
    `page: ${g.url} | brand: ${g.brand}`,
    `machines: ${machines.length ? machines.join("; ") : "none listed"}`,
    [...new Set(g.items.map((item) => item.name))].join("; "),
  ].join("\n");
});

const index = `# Machines\n\n${machineLines.join("\n\n")}\n\n# Reagents\n\n${reagentLines.join("\n\n")}`;

// ——— Details for the lookup tools ———
const machines = Object.fromEntries(equipment.map((item) => [item.slug, {
  name: item.name,
  page: `/equipments/${item.slug}`,
  brochure: item.brochure || undefined,
  brand: item.brand,
  category: item.category,
  summary: item.summary,
  specs: (item.specs ?? []).map((spec) => `${spec.group ? `${spec.group} / ` : ""}${spec.label}: ${spec.value}`),
  features: item.features,
  certifications: item.certifications,
  reagents: links.filter((link) => link.machine === item)
    .map((link) => `${link.key} [${link.confirmed ? "CONFIRMED" : "NOT CONFIRMED"}]${link.note ? ` (${link.note})` : ""}`),
}]));

const reagentGroups = Object.fromEntries([...groups].map(([key, g]) => [key, {
  page: g.url,
  machines: links.filter((link) => link.key === key).map(describe),
  // Prices are left out on purpose: the assistant sends price questions to the sales team.
  items: g.items.map((item) => ({
    name: item.name,
    method: item.method || undefined,
    packs: (item.packSizes ?? []).map((pack) => (pack.code ? `${pack.size} (code ${pack.code})` : pack.size)),
  })),
}]));

fs.mkdirSync(path.dirname(outFile), { recursive: true });
fs.writeFileSync(outFile, `// Generated by scripts/build-assistant-catalog.mjs. Do not edit.\nexport default ${JSON.stringify({ index, machines, reagentGroups })};\n`);
console.log(`assistant: ${equipment.length} machines, ${reagents.length} reagents, index ${(index.length / 1024).toFixed(1)} KB`);
