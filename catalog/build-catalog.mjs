// Builds the printable product catalog (A4 PDF) from /content.
// Run from the project root after `npm run build` or `npm run dev` (the fonts come from .next):
//   node catalog/build-catalog.mjs
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFile } from "node:child_process";
import { pathToFileURL } from "node:url";
import sharp from "sharp";

const root = process.cwd();
const work = process.argv[2] || fs.mkdtempSync(path.join(os.tmpdir(), "catalog-"));
const pdf = path.join(root, "catalog", "Rajanigandha-Product-Catalog.pdf");
fs.mkdirSync(path.join(work, "img"), { recursive: true });

const load = (dir) => fs.readdirSync(path.join(root, "content", dir)).filter((f) => f.endsWith(".json"))
  .map((f) => ({ ...JSON.parse(fs.readFileSync(path.join(root, "content", dir, f), "utf8")), slug: f.replace(/\.json$/, "") }))
  .filter((p) => p.published !== false)
  .sort((a, b) => (a.order ?? 9999) - (b.order ?? 9999) || a.name.localeCompare(b.name));
const equipment = load("equipment");
const reagents = load("reagents");
const links = JSON.parse(fs.readFileSync(path.join(root, "content/assistant/compatibility.json"), "utf8")).entries.filter((e) => e.confirmed);

const esc = (s = "") => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
  .replace(/²⁺/g, "<sup>2+</sup>").replace(/⁺+/g, (m) => `<sup>${"+".repeat(m.length)}</sup>`).replace(/⁻/g, "<sup>−</sup>");
const id = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-");

// Instruments are grouped by the cap colour of the blood tube their samples usually arrive in.
const STRAW = "#F3D67A", BLOOD = "#C6211F";
const chapters = [
  { key: "chem", name: "Clinical chemistry", cap: "#F2B01E", dark: "#C98C08", deep: "#7A5200", tint: "#FDF3DA", fill: "spun", tube: "Gold cap: serum, separated by gel",
    machines: ["spin-360E", "spin-640", "spin-800", "pulsar-250", "arx-199i", "rx-50v"],
    lists: [["Reagents for the Spin 360E", "Dedicated Lines", "Spin230 /Spin 360E"], ["Reagents for the Spin 640 Plus", "Dedicated Lines", "Spin 640 Plus"], ["Reagents for the Spin 800", "Dedicated Lines", "Spin 800"], ["Clinical chemistry reagents", "Clinical Chemistry"]] },
  { key: "immuno", name: "Immunology", cap: "#D7322E", dark: "#A81F1C", deep: "#A81F1C", tint: "#FBE6E3", fill: "spun", tube: "Red cap: serum",
    machines: ["hemogen-i2000", "hemogen-i1000", "cli-1600", "fli-100"],
    lists: [["Test menu for the CLi-1600", "Cli-1600"], ["Test menu for the FLI-100", "Fli-100"], ["Immunochemistry reagents", "Immuno Chemistry"]] },
  { key: "sero", name: "Serology and blood grouping", cap: "#F08DAE", dark: "#CF6187", deep: "#A32D57", tint: "#FDEBF1", fill: "whole", tube: "Pink cap: whole blood in EDTA, for grouping",
    machines: [], lists: [["Serology reagents", "Serology"], ["Blood grouping reagents", "Blood Grouping"]] },
  { key: "hema", name: "Hematology and HbA1c", cap: "#A48BD6", dark: "#7F64B8", deep: "#5B3F96", tint: "#F0EBFA", fill: "whole", tube: "Lavender cap: whole blood in EDTA",
    machines: ["spincell-5-plus", "spincell-5-compact", "spincell-3", "hlc-100"],
    lists: [["Reagents for the Spincell range", "Hematology"], ["Reagents for the HLC-100", "Hlc-100"]] },
  { key: "coag", name: "Coagulation", cap: "#4DA9E8", dark: "#2B7EBC", deep: "#0F5E9E", tint: "#E6F4FF", fill: "spun", tube: "Light blue cap: plasma in citrate",
    end: "/img/Equipments/arx-clot-4.jpg", machines: ["arx-clot-4", "arx-clot-sc"], lists: [["Coagulation reagents", "Coagulation"]] },
  { key: "electro", name: "Electrolytes", cap: "#2F9B57", dark: "#1D6B3A", deep: "#1D6B3A", tint: "#E3F4E8", fill: "spun", tube: "Green cap: plasma in heparin",
    end: "/img/Equipments/jokoh-auto-img-2.jpg", machines: ["ionex-auto-loader", "ionex", "microlyte"], lists: [["Reagents for the IoNEX", "Jokoh IoNEX"]] },
  { key: "esr", name: "ESR", cap: "#2A2A2A", dark: "#0D0D0D", deep: "#0D0D0D", tint: "#ECECEC", fill: "settled", tube: "Black cap: whole blood in citrate, left to settle",
    machines: ["sedimex", "sediman-esr-cbc"], lists: [] },
  { key: "bench", name: "Urine, microscopy and pipetting", cap: "#B9C7D1", dark: "#8FA2AF", deep: "#465A68", tint: "#EDF2F5", fill: "clear", tube: "Clear cap: everything else on the bench",
    machines: ["urispin-120", "panthera-c2-trinocular", "panthera-c2-binocular", "micropipette"], lists: [] },
];

// Every product must land in exactly one place.
const placedM = chapters.flatMap((c) => c.machines);
const inList = (r, l) => r.category === l[1] && (!l[2] || r.subcategory === l[2]);
const missing = [...equipment.filter((e) => placedM.filter((m) => m === e.slug).length !== 1),
  ...reagents.filter((r) => chapters.flatMap((c) => c.lists).filter((l) => inList(r, l)).length !== 1)];
if (missing.length) throw new Error("Not placed in a chapter: " + missing.map((m) => m.slug).join(", "));

// Cut-out versions of photos whose own background would show as a box
const cutouts = { "spin-800": "/img/spin800.png", "spincell-5-compact": "/img/upsping5comp.png", "urispin-120": "/img/urispin120.png", micropipette: "/img/Pipeta_Spinreact_800x800_comp.png" };
for (const e of equipment) e.image = cutouts[e.slug] || e.image;

const imgs = new Map();
async function img(src, size = 1300) {
  if (!imgs.has(src)) {
    const from = path.join(root, "public", src), stamp = path.join(work, "img", id(src) + ".json");
    // Reuse the prepared photo when the work folder is kept between runs
    if (fs.existsSync(stamp) && fs.statSync(stamp).mtimeMs > fs.statSync(from).mtimeMs) { const hit = JSON.parse(fs.readFileSync(stamp, "utf8")); imgs.set(src, hit); return hit; }
    const input = sharp(from, { limitInputPixels: false });
    const hasAlpha = !(await input.stats()).isOpaque && !src.includes("arxclotsc");
    const name = `img/${id(src)}.${hasAlpha ? "png" : "jpg"}`;
    const out = input.resize(size, size, { fit: "inside", withoutEnlargement: true });
    await (hasAlpha ? out.png() : out.flatten({ background: "#dcecf9" }).jpeg({ quality: 88 })).toFile(path.join(work, name));
    imgs.set(src, { name, hasAlpha });
    fs.writeFileSync(stamp, JSON.stringify({ name, hasAlpha }));
  }
  return imgs.get(src);
}
const photo = async (src, cls = "") => { const i = await img(src); return `<div class="photo ${cls}${i.hasAlpha ? " cut" : ""}"><img src="${i.name}" alt=""></div>`; };

// Fonts used by the website
const cssDir = [".next/static", "out/_next/static"].map((d) => path.join(root, d)).find((d) => fs.existsSync(d));
if (!cssDir) throw new Error("Run `npm run build` first so the website fonts are available.");
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((f) => f.isDirectory() ? walk(path.join(d, f.name)) : [path.join(d, f.name)]);
const files = walk(cssDir);
const faces = files.filter((f) => f.endsWith(".css")).flatMap((f) => fs.readFileSync(f, "utf8").match(/@font-face\s*{[^}]*}/g) || [])
  .filter((f) => /url\(/.test(f)).map((f) => f.replace(/url\(["']?([^"')]+)["']?\)/g, (_, u) => `url("${pathToFileURL(files.find((x) => path.basename(x) === path.basename(u))).href}")`));
const fontCss = [...new Set(faces)].join("\n");

const company = { phone: "+880 1730 376269", phones: ["+880 1730 376269", "+880 1777 799333", "+880 2 4103 2173", "+880 2 4103 2174"], email: "rajani@dhaka.net" };

// ——— Tube artwork ———
let uid = 0;
function tube({ x, y, w, h, c, level = 0.35, round = true }) {
  const n = ++uid, capH = w * 0.98, skirt = w * 0.2, bx = x + w * 0.09, bw = w * 0.82, by = y + capH, r = round ? bw / 2 : 0;
  const body = `M${bx} ${by} V${y + h - r} ${round ? `A${r} ${r} 0 0 0 ${bx + bw} ${y + h - r}` : `H${bx + bw}`} V${by} Z`;
  const top = by + (h - capH) * level, rest = y + h - top;
  const layers = { whole: [[0, BLOOD]], spun: [[0, STRAW], [0.42, "#FFF6DC"], [0.47, BLOOD]], settled: [[0, STRAW], [0.3, BLOOD]], clear: [[0, "#F6E9A8"]] }[c.fill];
  const ridges = Array.from({ length: 9 }, (_, i) => `<rect x="${x + w * (0.1 + i * 0.095)}" y="${y + w * 0.14}" width="${w * 0.03}" height="${capH - skirt - w * 0.2}" rx="${w * 0.015}" fill="${c.dark}"/>`).join("");
  return `<clipPath id="t${n}"><path d="${body}"/></clipPath>
  <path d="${body}" fill="#F7FBFE"/>
  <g clip-path="url(#t${n})">${layers.map(([o, col]) => `<rect x="${bx}" y="${top + rest * o}" width="${bw}" height="${rest * (1 - o) + 1}" fill="${col}"/>`).join("")}
  <rect x="${bx + bw * 0.12}" y="${by}" width="${bw * 0.1}" height="${h}" fill="#fff" opacity=".45"/>
  <rect x="${bx + bw * 0.88}" y="${by}" width="${bw * 0.12}" height="${h}" fill="#0b2a44" opacity=".1"/></g>
  <rect x="${x}" y="${y}" width="${w}" height="${capH - skirt * 0.7}" rx="${w * 0.09}" fill="${c.cap}"/>${ridges}
  <rect x="${x - w * 0.02}" y="${by - skirt}" width="${w * 1.04}" height="${skirt}" rx="${w * 0.05}" fill="${c.cap}"/>
  <rect x="${x - w * 0.02}" y="${by - skirt * 0.28}" width="${w * 1.04}" height="${skirt * 0.28}" rx="${w * 0.03}" fill="${c.dark}"/>`;
}
const svg = (w, h, inner, cls = "") => `<svg class="${cls}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${inner}</svg>`;

const vars = (c) => `--on:${["immuno", "electro", "esr"].includes(c.key) ? "#fff" : "#0d0d0d"};--cap:${c.cap};--dark:${c.dark};--deep:${c.deep};--tint:${c.tint}`;
const page = (cls, inner, c, attr = "") => `<section class="page ${cls}" ${c ? `style="${vars(c)}" data-ch="${esc(c.name)}"` : ""} ${attr}>${inner}</section>`;
const tab = (c) => `<div class="tab"><i></i><b><span>${esc(c.name)}</span></b></div>`;
const foot = `<footer><span class="pn"></span><span>Rajanigandha International</span><span>${company.phone}</span></footer>`;
const ref = (to) => `<a class="ref" href="#${to}" data-ref="${to}"></a>`;
const logos = { Spinreact: "spinlogo", Microlab: "microlab", Jokoh: "jokoh", Biotime: "biotime", Motic: "motic", Edif: "edif", Hemogen: "hemogen" };
const logo = async (b) => logos[b] ? `<img class="logo l-${logos[b]}" src="${(await img(`/img/${logos[b]}.png`, 700)).name}" alt="${b}">` : `<span class="logo-text">${esc(b)}</span>`;

const listId = (l) => "list-" + id(l[0]);
const listFor = (m) => {
  const e = links.find((x) => x.machine === m);
  if (!e) return null;
  return chapters.flatMap((c) => c.lists).find((l) => l[1] === e.category && (!l[2] || l[2] === e.group));
};

async function machine(slug, c) {
  const p = equipment.find((e) => e.slug === slug);
  if (!p.specs?.length) return page("solo", `${await photo(p.image)}<div class="solo-t">${await logo(p.brand)}<h2 id="m-${p.slug}">${esc(p.name)}</h2><p>Call us for available volumes and a quote.</p></div>${tab(c)}${foot}`, c, `data-id="m-${p.slug}"`);
  const groups = [];
  for (const s of p.specs) { let g = groups.find((x) => x[0] === s.group); if (!g) groups.push(g = [s.group, []]); g[1].push(s); }
  const dense = p.specs.length > 32, roomy = p.specs.length < 18 && (p.gallery || []).length < 2, l = listFor(slug);
  const gallery = p.gallery?.length < 2 || dense ? [] : (p.gallery || []).filter((g) => (g.image || g) !== p.image).slice(0, 3);
  return page(`machine${dense ? " dense" : roomy ? " roomy" : p.specs.length > 23 || gallery.length ? " mid" : ""}`, `
    <div class="top">${await photo(p.image)}
      <div class="intro">${await logo(p.brand)}<h2 id="m-${p.slug}">${esc(p.name)}</h2><p>${esc(p.summary)}</p>
      ${p.certifications?.length ? `<p class="cert">${p.certifications.map(esc).join(", ")}</p>` : ""}
      ${l ? `<p class="runs"><a href="#${listId(l)}">${esc(l[0])}, page <span data-ref="${listId(l)}"></span></a></p>` : ""}</div></div>
    <dl class="hi">${(p.highlights || []).map((h) => `<div><dt>${esc(h.value)}</dt><dd>${esc(h.label)}</dd></div>`).join("")}</dl>
    <div class="specs"><div class="gh">Features</div>${(p.features || []).map((f) => `<div class="li">${esc(f.text || f)}</div>`).join("")}
    ${groups.map(([g, rows]) => `<div class="gh">${esc(g || "Specifications")}</div>${rows.map((s) => `<div class="s"><span>${esc(s.label)}</span><span>${esc(s.value)}</span></div>`).join("")}`).join("")}</div>
    ${gallery.length ? `<div class="gal">${(await Promise.all(gallery.map((g) => photo(g.image || g)))).join("")}</div>` : ""}
    ${tab(c)}${foot}`, c, `data-id="m-${p.slug}"`);
}

function opener(c) {
  const row = (label, to) => `<a href="#${to}"><span>${esc(label)}</span>${`<span data-ref="${to}"></span>`}</a>`;
  return page("opener", `${svg(210, 297, tube({ x: 18, y: -62, w: 174, h: 420, c, level: 0.72, round: false }))}
  <div class="label"><h1 id="c-${c.key}">${esc(c.name)}</h1><p>${esc(c.tube)}</p><nav>
  ${c.machines.map((m) => row(equipment.find((e) => e.slug === m).name, `m-${m}`)).join("")}
  ${c.lists.map((l) => row(l[0], listId(l))).join("")}</nav></div>`, c, `data-id="c-${c.key}"`);
}

// Reagent lists are written as blocks and split into pages in the browser, where heights are known.
async function lists(c) {
  if (!c.lists.length) return "";
  const out = [];
  for (const l of c.lists) {
    const items = reagents.filter((r) => inList(r, l)), clia = l[1] === "Cli-1600", fia = l[1] === "Fli-100";
    const kind = clia ? "clia" : fia ? "fia" : "std";
    const cols = fia ? ["Test", "Sample", "Time", "Measuring range"] : ["Test", "Method", "Pack size", "Code"];
    const packs = [...new Set(items.flatMap((r) => r.packSizes.map((p) => p.size)))];
    const noCodes = items.every((r) => r.packSizes.every((p) => !p.code));
    const methods = [...new Set(items.map((r) => r.method).filter(Boolean))];
    const note = clia ? `${items.length} tests. Every kit: ${methods[0].toLowerCase().replace("clia", "CLIA")}, ${packs[0].replace("test ", "tests ")}.` : fia ? `${items.length} kits. Fluorescence immunoassay (FIA), ${packs[0].replace("test ", "tests ")}. WB means whole blood.`
      : `${items.length} products from ${[...new Set(items.map((r) => r.brand))].join(", ")}.${noCodes ? " Order by name." : ""}`;
    out.push(`<div class="b lh" data-new="${clia || fia ? 1 : 0}" data-id="${listId(l)}"><h2 id="${listId(l)}">${esc(l[0])}</h2><p>${esc(note)}</p></div>`);
    if (!clia) out.push(`<div class="b r ${kind} th">${cols.map((x) => `<span>${x}</span>`).join("")}</div>`);
    const subs = [...new Set(items.map((r) => r.subcategory))];
    for (const s of subs) {
      const rows = items.filter((r) => r.subcategory === s);
      if (clia) { out.push(`<div class="b cg"><p>${esc(s)}</p><div>${rows.map((r) => `<span data-t="${esc(r.name)}">${esc(r.name)}</span>`).join("")}</div></div>`); continue; }
      if (subs.length > 1 || s !== l[2]) out.push(`<p class="b sub">${esc(s)}</p>`);
      for (const r of rows) {
        if (fia) { const [, sample, time, range] = (r.method || "").split(" · "); out.push(`<div class="b r fia" data-t="${esc(r.name)}"><span>${esc(r.name)}</span><span>${esc(sample)}</span><span>${esc(time)}</span><span>${esc(range || "–")}</span></div>`); }
        else out.push(`<div class="b r std" data-t="${esc(r.name)}"><span>${esc(r.name)}</span><span>${esc(r.method === r.subcategory.replace(" Reagents", "") ? "" : r.method)}</span><span class="pk">${r.packSizes.map((p) => `<i>${esc(p.size)}</i><i>${esc(p.code || "–")}</i>`).join("")}</span></div>`);
      }
    }
  }
  return `<template class="flow" data-style="${vars(c)}" data-ch="${esc(c.name)}" data-key="${c.key}">${out.join("\n")}</template><div class="tpl" hidden>${c.end ? await photo(c.end, "end") : ""}${tab(c)}${foot}</div>`;
}

const coverTubes = chapters.map((c, i) => tube({ x: 7.5 + i * 24.6, y: 128, w: 22.8, h: 200, c, level: [0.3, 0.42, 0.24, 0.36, 0.46, 0.3, 0.22, 0.4][i], round: false })).join("");
const brandImg = (await img("/img/rajanigondha.png", 800)).name;

const contents = page("contents", `<h2>What’s inside</h2><p class="lead">Each chapter takes the cap color of the tube its samples usually arrive in. Look for it on the edge of the page.</p>
<nav>${chapters.map((c) => { const n = c.lists.reduce((t, l) => t + reagents.filter((r) => inList(r, l)).length, 0), m = c.machines.length;
  return `<a class="lie" style="${vars(c)}" href="#c-${c.key}"><i></i><span class="glass"><b>${esc(c.name)}</b><small>${[m && `${m} instruments`, n && `${n} reagents`].filter(Boolean).join(", ")}</small><em data-ref="c-${c.key}"></em></span></a>`; }).join("")}</nav>
<p class="also"><a href="#index">Test index, page <span data-ref="index"></span></a><a href="#partners">Our partners, page <span data-ref="partners"></span></a></p>${foot}`, null, 'data-id="contents"');

const intro = page("about", `${await photo("/img/Equipments/spin-640-plus.png")}<div class="cols"><h2>One partner for your whole lab</h2>
<div><p class="lead">Rajanigandha International has supplied diagnostic equipment and reagents to laboratories in Bangladesh since 1989, when we began representing Spinreact of Spain.</p>
<p>This catalog lists all ${equipment.length} instruments and ${reagents.length} reagents we supply. Each analyzer is in the same chapter as the reagents for its tests.</p></div></div>
<ol>${[["Consult", "Tell us your test menu and daily volume. We recommend the analyzer and reagents that fit your lab and budget."], ["Supply", "Genuine products imported directly from our manufacturing partners, delivered across Bangladesh."], ["Set up", "Our engineers help install and calibrate the instrument and get your team comfortable running it."], ["Support", "Maintenance, reagent resupply and 24/7 technical help for as long as you use the equipment."]].map(([a, b]) => `<li><h3>${a}</h3><p>${b}</p></li>`).join("")}</ol>${foot}`);

const partnerText = [["Spinreact", "Spain", "In-vitro diagnostic reagents and electro-medical equipment. We have represented Spinreact in Bangladesh since 1989."], ["Microlab", "India", "Biochemistry analyzers, blood cell counters and clinical diagnostic products."], ["Jokoh", "Japan", "Electrolyte analyzers, medical consumables and IVD kits, including dialysis fluid measurement."], ["Edif", "Italy", "Reagents for clinical chemistry, turbidimetry, immunology and electrophoresis."], ["Biotime", "China", "Point-of-care testing devices and reagents for fast in-vitro diagnostics."], ["Motic", "China", "Compound microscopes, digital microscopy and imaging software."]];
const partners = page("partners", `<h2 id="partners">Our partners</h2><p class="lead">We import directly from the manufacturers.</p><div class="pg">${(await Promise.all(partnerText.map(async ([b, o, t]) => `<div><div class="lb">${await logo(b)}</div><h3>${b}, ${o}</h3><p>${t}</p></div>`))).join("")}</div>${foot}`, null, 'data-id="partners"');

const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Rajanigandha International product catalog</title><style>${fontCss}
${fs.readFileSync(path.join(root, "catalog", "catalog.css"), "utf8")}</style></head><body>
${page("cover", `<div class="ct"><img src="${brandImg}" alt="Rajanigandha International"><div><h1>Product catalog</h1><p>Rajanigandha International</p><p>Diagnostic equipment, reagents and technical service for laboratories across Bangladesh</p></div></div>${svg(210, 297, coverTubes)}`)}
${intro}${contents}
${(await Promise.all(chapters.map(async (c) => opener(c) + (await Promise.all(c.machines.map((m) => machine(m, c)))).join("") + await lists(c)))).join("\n")}
<template id="ix"></template>${partners}
${page("back", `<div><h2>Talk to us</h2><p class="lead">Tell us your test menu and daily volume, and we’ll recommend the right setup.</p>
<dl><dt>Call</dt><dd>${company.phones.join("<br>")}</dd><dt>WhatsApp</dt><dd>${company.phone}</dd><dt>Email</dt><dd><a href="mailto:${company.email}">${company.email}</a></dd><dt>Visit</dt><dd>Eastern Commercial Complex, 5th floor, Room 5/14<br>73 Kakrail, Dhaka 1000, Bangladesh</dd></dl></div>
${svg(210, 40, chapters.map((c, i) => `<rect x="${7.5 + i * 24.6}" y="8" width="22.8" height="40" rx="2" fill="${c.cap}"/>` + Array.from({ length: 9 }, (_, k) => `<rect x="${7.5 + i * 24.6 + 22.8 * (0.1 + k * 0.095)}" y="11.2" width=".68" height="40" rx=".34" fill="${c.dark}"/>`).join("")).join(""), "caps")}<img src="${brandImg}" alt="">`)}
<script>${fs.readFileSync(path.join(root, "catalog", "paginate.js"), "utf8")}</script></body></html>`;

const file = path.join(work, "catalog.html");
fs.writeFileSync(file, html);
const chrome = [process.env.CHROME_PATH, "C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome"].find((p) => p && fs.existsSync(p));
if (!chrome) throw new Error("Chrome or Edge is needed to write the PDF. Set CHROME_PATH.");
const run = (profile, args) => new Promise((ok, fail) => execFile(chrome, ["--headless=new", "--disable-gpu", "--allow-file-access-from-files", "--virtual-time-budget=20000", `--user-data-dir=${path.join(work, profile)}`, ...args, pathToFileURL(file).href], { maxBuffer: 1 << 28 }, (e, out) => e ? fail(e) : ok(out)));
const [, dom] = await Promise.all([
  run("profile-pdf", ["--no-pdf-header-footer", "--generate-pdf-document-outline", `--print-to-pdf=${pdf}`]),
  run("profile-check", ["--dump-dom"]),
]);
const report = JSON.parse((dom.match(/data-report="([^"]*)"/)?.[1] || "null").replace(/&quot;/g, '"').replace(/&amp;/g, "&"));
if (!report) throw new Error("The page layout did not finish.");
if (report.clipped.length) throw new Error("Text does not fit on: " + report.clipped.join(", "));
console.log(pdf, (fs.statSync(pdf).size / 1e6).toFixed(1) + " MB; spec text sizes (pt): " + report.sizes.join(" "));
