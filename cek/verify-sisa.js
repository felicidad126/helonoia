/* Verifikasi dua P3 tersisa: area sentuh tombol "Diamkan monster" dan Google Fonts yang tidak memblokir render.
   Pakai: node cek/verify-sisa.js <url> */
"use strict";
const { pw, pencatat, bukaBrowser, argumen } = require("./alat");
const { url } = argumen();
const L = pencatat("P3 tersisa: " + url);

async function sentuh(browser) {
  L.grup("Area sentuh tombol \"Diamkan monster\" ≥44×44px");
  for (const [nama, opsi] of [["desktop", { viewport: { width: 1280, height: 800 } }], ["iPhone 13", pw.devices["iPhone 13"]]]) {
    const ctx = await browser.newContext(opsi), page = await ctx.newPage();
    await page.goto(url, { waitUntil: "networkidle" });
    const r = await page.evaluate(() => {
      const el = document.getElementById("calm-toggle");
      if (!el || getComputedStyle(el).display === "none") return null;
      el.scrollIntoView({ block: "center", behavior: "instant" });
      const b = el.getBoundingClientRect(), cx = b.left + b.width / 2, cy = b.top + b.height / 2;
      /* Cari seberapa jauh dari tengah titik masih mengenai tombol (ke atas/bawah dan kiri/kanan) */
      const kena = (x, y) => { const t = document.elementFromPoint(x, y); return t === el || el.contains(t); };
      let atas = 0, bawah = 0, kiri = 0, kanan = 0;
      while (kena(cx, cy - atas - 1) && atas < 60) atas++;
      while (kena(cx, cy + bawah + 1) && bawah < 60) bawah++;
      while (kena(cx - kiri - 1, cy) && kiri < 200) kiri++;
      while (kena(cx + kanan + 1, cy) && kanan < 200) kanan++;
      return { tinggi: atas + bawah, lebar: kiri + kanan, kotakTampil: Math.round(b.height) };
    });
    if (!r) { L.cek("tombol tampil (" + nama + ")", false); await ctx.close(); continue; }
    L.cek("area sentuh tinggi ≥44 (" + nama + ")", r.tinggi >= 44, r.tinggi + "px (kotak terlihat " + r.kotakTampil + "px)");
    L.cek("area sentuh lebar ≥44 (" + nama + ")", r.lebar >= 44, r.lebar + "px");
    await ctx.close();
  }
}

async function font(browser) {
  L.grup("Google Fonts tidak memblokir render");
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } }), page = await ctx.newPage();
  /* Simulasi CSS font yang lambat: ditahan 4 detik. Bila memblokir render, paint pertama ikut tertahan. */
  await page.route(/fonts\.googleapis\.com/, async route => { await new Promise(r => setTimeout(r, 4000)); route.continue().catch(() => {}); });
  await page.goto(url, { waitUntil: "commit" });
  const t0 = Date.now();
  await page.waitForSelector("h1", { state: "visible", timeout: 15000 }).catch(() => {});
  const fcp = await page.evaluate(() => new Promise(res => {
    const ada = performance.getEntriesByName("first-contentful-paint")[0];
    if (ada) return res(ada.startTime);
    new PerformanceObserver(l => { const e = l.getEntriesByName("first-contentful-paint")[0]; if (e) res(e.startTime); }).observe({ type: "paint", buffered: true });
    setTimeout(() => res(null), 12000);
  }));
  L.cek("paint pertama < 2500ms walau CSS font tertahan 4 dtk", fcp !== null && fcp < 2500, fcp === null ? "tidak ada" : Math.round(fcp) + "ms");
  await ctx.close();

  const c2 = await browser.newContext({ viewport: { width: 1280, height: 800 } }), p2 = await c2.newPage();
  await p2.goto(url, { waitUntil: "networkidle" });
  await p2.waitForTimeout(800);
  const s = await p2.evaluate(() => {
    const l = document.querySelector('link[href*="fonts.googleapis.com/css2"]');
    return { rel: l && l.rel, media: l && l.media, ns: !!document.querySelector("noscript") && /fonts\.googleapis\.com\/css2/.test(document.documentElement.innerHTML.split("<noscript>").slice(1).join("")) };
  });
  L.cek("setelah dimuat, stylesheet font aktif", s.rel === "stylesheet" && (!s.media || s.media === "all"), JSON.stringify(s));
  const ok = await p2.evaluate(async () => { await document.fonts.ready; return [...document.fonts].some(f => /Fredoka/.test(f.family) && f.status === "loaded"); });
  L.cek("Fredoka termuat dan dipakai", ok);
  L.cek("ada <noscript> cadangan untuk font", s.ns);
  await c2.close();
}

(async () => {
  const browser = await bukaBrowser();
  try { await sentuh(browser); await font(browser); } finally { await browser.close(); }
  process.exit(L.selesai());
})().catch(e => { console.error(e); process.exit(2); });
