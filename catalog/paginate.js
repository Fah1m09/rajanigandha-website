// Splits the reagent lists into pages, sizes spec tables to their page, and fills in page numbers.
(async () => {
  await document.fonts.ready;
  await Promise.all([...document.fonts].map((f) => f.load().catch(() => {})));

  const over = (el) => el.scrollHeight > el.clientHeight + 1;
  for (const t of document.querySelectorAll("template.flow")) {
    const chrome = t.nextElementSibling.innerHTML;
    let at = t, body, head, title;
    const open = () => {
      const p = document.createElement("section");
      p.className = "page list k-" + t.dataset.key;
      p.style.cssText = t.dataset.style;
      p.innerHTML = `<div class="body"></div>${chrome}`;
      at.after(p); at = p;
      body = p.querySelector(".body");
    };
    open();
    for (const b of [...t.content.children]) {
      if (b.classList.contains("lh")) { title = b.querySelector("h2").textContent; head = null; if (b.dataset.new === "1" && body.children.length) open(); }
      if (b.classList.contains("sub")) b.dataset.sub = b.textContent;
      body.append(b);
      const low = b.matches(".lh") && b.previousElementSibling && b.offsetTop > body.clientHeight * 0.8;
      if (over(body) || low) {
        // Never leave a heading alone at the foot of a page.
        const carry = [b];
        while (body.children.length > 1) {
          const prev = carry[0].previousElementSibling;
          if (prev && prev.matches(".lh,.sub,.th")) carry.unshift(prev); else break;
        }
        const lastSub = [...body.querySelectorAll(".sub")].filter((s) => !carry.includes(s)).pop();
        open();
        if (!carry[0].matches(".lh")) {
          const c = document.createElement("p"); c.className = "cont"; c.textContent = `${title}, continued`; body.append(c);
          if (head && !carry.includes(head)) body.append(head.cloneNode(true));
          if (lastSub && !carry.some((x) => x.matches(".sub"))) { const s = lastSub.cloneNode(true); body.append(s); }
        }
        body.append(...carry);
      }
      if (b.classList.contains("th")) head = b;
    }
  }

  // Test index
  const pages = () => [...document.querySelectorAll(".page")];
  const ix = document.getElementById("ix"), found = new Map();
  pages().forEach((p, i) => p.querySelectorAll("[data-t]").forEach((r) => {
    const k = r.dataset.t.toLowerCase();
    if (!found.has(k)) found.set(k, { n: r.dataset.t, p: new Set() });
    found.get(k).p.add(i + 1);
  }));
  const key = (s) => s.replace(/^[αβγ]-?/i, "").replace(/^[^a-z0-9]+/i, "");
  const list = [...found.values()].sort((a, b) => key(a.n).localeCompare(key(b.n), "en", { numeric: true }));
  let at = ix, col;
  const openIx = (first) => {
    const p = document.createElement("section");
    p.className = "page index";
    p.innerHTML = `${first ? '<h2 id="index">Test index</h2><p class="lead">Every test and reagent, with the pages that list it.</p>' : '<p class="cont">Test index, continued</p>'}<div class="ixc"></div>${document.querySelector("footer").outerHTML}`;
    if (first) p.dataset.id = "index";
    at.after(p); at = p; col = p.querySelector(".ixc");
  };
  openIx(true);
  for (const e of list) {
    const d = document.createElement("div");
    d.innerHTML = "<span></span><b></b>";
    d.firstChild.textContent = e.n; d.lastChild.textContent = [...e.p].join(", ");
    col.append(d);
    if (col.scrollWidth > col.clientWidth + 1) { openIx(false); col.append(d); }
  }

  // Left and right pages have different margins, so set them before measuring
  pages().forEach((p, i) => p.classList.add(i % 2 ? "even" : "odd"));

  // Two balanced spec columns, set in the largest text that fits the page
  for (const s of document.querySelectorAll(".specs")) {
    const items = [...s.children], cols = [0, 1].map(() => document.createElement("div"));
    s.replaceChildren(...cols);
    let size = s.closest(".roomy") ? 10.2 : 9;
    for (; size > 5; size -= 0.1) {
      s.style.fontSize = size + "pt";
      cols[0].replaceChildren(...items); cols[1].replaceChildren();
      const top = cols[0].getBoundingClientRect().top;
      const ends = items.map((i) => i.getBoundingClientRect().bottom - top);
      const half = ends.at(-1) / 2;
      let cut = ends.findIndex((e) => e >= half) + 1;
      // Start the second column at a group heading when one is close to the middle
      const near = items.map((n, i) => i).filter((i) => i && items[i].matches(".gh") && Math.abs(ends[i - 1] - half) < half * 0.16)
        .sort((x, y) => Math.abs(ends[x - 1] - half) - Math.abs(ends[y - 1] - half))[0];
      if (near) cut = near;
      while (items[cut - 1].matches(".gh")) cut--;
      cols[1].append(...items.slice(cut));
      if (Math.max(...cols.map((c) => c.scrollHeight)) <= s.clientHeight - 2) break;
    }
    s.dataset.size = size.toFixed(1);
  }

  const where = {};
  pages().forEach((p, i) => {
    p.querySelectorAll(".pn").forEach((n) => (n.textContent = i + 1));
    p.querySelectorAll("[id]").forEach((n) => (where[n.id] = i + 1));
  });
  document.querySelectorAll("[data-ref]").forEach((r) => (r.textContent = where[r.dataset.ref] ?? "MISSING"));
  document.documentElement.dataset.report = JSON.stringify({
    sizes: [...document.querySelectorAll(".specs")].map((s) => s.closest(".page").dataset.id.slice(2) + "=" + s.dataset.size),
    clipped: [...[...document.querySelectorAll(".specs")].filter((s) => [...s.children].some((c) => c.scrollHeight > s.clientHeight)),
      ...[...document.querySelectorAll(".list .body, .intro, .label, .ixc")].filter((n) => over(n) || n.scrollWidth > n.clientWidth + 1),
      ...[...document.querySelectorAll(".r > span, .s > span, .hi dt")].filter((n) => n.scrollWidth > n.clientWidth + 1)].map((n) => (n.closest(".page").dataset.id || "") + " " + n.className + " " + n.textContent.slice(0, 40)),
  });
})();
