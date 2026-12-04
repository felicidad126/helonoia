/* Verifikasi bagian "Empat kebiasaan kami" (RENCANA-KARTU-SIFAT.md).
   Pakai: node cek/verify-sifat.js <url> [--foto=<folder>]
   Cek: detector tanpa icon-tile-stack, copy persis sama, kontras >=4,5:1, tanpa scroll horizontal 320-1280,
   mode calm tanpa gerak di bagian ini. Detector dicari di $IMPECCABLE atau ~/.claude/skills/impeccable/scripts/impeccable. */
"use strict";
const fs = require("fs");
const os = require("os");
const path = require("path");
const { execFileSync } = require("child_process");
const { pencatat, parseWarna, kontras, bukaBrowser, halaman, argumen } = require("./alat");

const { url, foto } = argumen();
const L = pencatat("Bagian Sifat: " + url);

const COPY = [
  ["Menyapa duluan", "Pintu dibuka dulu, basa-basinya belakangan."],
  ["Teliti sampai rewel", "Halaman ini sudah kami baca ulang tiga kali. Kalau kamu masih menemukan typo, si monster akan sangat malu."],
  ["Janji kecil saja", "Kami lebih suka janji kecil yang ditepati daripada janji besar yang meleset."],
  ["Sedikit aneh", "Monster ungu bertanduk lime jelas bukan pilihan yang aman. Kami memilihnya dengan sengaja."]
];

function cariImpeccable() {
  const calon = [process.env.IMPECCABLE, path.join(os.homedir(), ".claude/skills/impeccable/scripts/impeccable")].filter(Boolean);
  for (const c of calon) if (fs.existsSync(c)) return c;
  try { return execFileSync("sh", ["-c", "command -v impeccable"], { encoding: "utf8" }).trim() || null; } catch (e) { return null; }
}

function detektor() {
  L.grup("Detector (impeccable detect)");
  const bin = cariImpeccable();
  if (!L.cek("impeccable ditemukan", !!bin, bin || "set $IMPECCABLE")) return;
  for (const vp of [null, "390x844"]) {
    const nama = vp || "1280x800";
    const args = ["detect", "--json"].concat(vp ? ["--viewport", vp] : []).concat([url]);
    let out = "";
    try { out = execFileSync(bin, args, { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], timeout: 300000 }); }
    catch (e) { out = e.stdout || ""; }
    let t = null;
    try { const j = JSON.parse(out); t = Array.isArray(j) ? j : (j.findings || j.results || []); } catch (e) {}
    if (!L.cek("detector berjalan (" + nama + ")", Array.isArray(t))) continue;
    L.cek("tanpa icon-tile-stack (" + nama + ")", !t.some(x => x.antipattern === "icon-tile-stack"));
    const sifat = t.filter(x => /sifat|trait/i.test(x.selector || ""));
    L.cek("tanpa temuan lain di bagian Sifat (" + nama + ")", sifat.length === 0, sifat.map(x => x.antipattern + " " + x.selector).join("; "));
  }
}

async function isi(browser) {
  L.grup("Isi dan kontras");
  const { ctx, page } = await halaman(browser, url, { viewport: { width: 1280, height: 800 } });
  await page.evaluate(() => document.documentElement.classList.add("calm")); /* tampilkan semua .rv tanpa menunggu guliran */
  await page.evaluate(() => document.querySelectorAll("#sifat .rv").forEach(e => e.classList.add("in")));
  await page.waitForTimeout(700);
  const s = await page.evaluate(() => {
    const h3 = [...document.querySelectorAll("#sifat h3")];
    return {
      h2: (document.querySelector("#sifat h2") || {}).textContent,
      item: h3.map(h => {
        const kartu = h.closest("article, li, div");
        const p = [...(kartu ? kartu.querySelectorAll("p") : [])].map(x => x.textContent.trim()).join(" ");
        return [h.textContent.trim(), p];
      }),
      ikon: document.querySelectorAll("#sifat svg").length
    };
  });
  L.cek("judul bagian tetap", (s.h2 || "").trim() === "Empat kebiasaan kami", s.h2);
  COPY.forEach(([j, p], i) => {
    const ada = s.item.find(x => x[0] === j);
    L.cek("copy persis: " + j, !!ada && ada[1] === p, ada ? ada[1] : "tidak ada");
  });
  L.cek("empat ikon tetap ada", s.ikon === 4, String(s.ikon));
  const warna = await page.evaluate(() => {
    const out = [];
    document.querySelectorAll("#sifat h2, #sifat h3, #sifat p, #sifat li").forEach(el => {
      if (!el.textContent.trim() || [...el.children].some(c => /^(H|P|LI)/.test(c.tagName))) return;
      out.push({ nama: window.__nama(el), c: getComputedStyle(el).color, bg: window.__latarDi(el) });
    });
    return out;
  });
  warna.forEach(w => {
    const k = kontras(parseWarna(w.c), parseWarna(w.bg));
    L.cek("kontras " + w.nama, k >= 4.5, k.toFixed(2) + ":1");
  });
  await ctx.close();
}

async function responsif(browser) {
  L.grup("Tanpa scroll horizontal");
  for (const w of [320, 390, 768, 1024, 1280]) {
    const { ctx, page } = await halaman(browser, url, { viewport: { width: w, height: 800 } });
    await page.evaluate(() => document.querySelectorAll("#sifat .rv").forEach(e => e.classList.add("in")));
    await page.waitForTimeout(300);
    const r = await page.evaluate(() => {
      const sec = document.getElementById("sifat");
      const terpotong = e => { for (let n = e.parentElement; n && n !== sec; n = n.parentElement) if (getComputedStyle(n).overflow === "hidden") return true; return false; };
      const lebih = [...sec.querySelectorAll("*")].filter(e => !terpotong(e)).filter(e => e.getBoundingClientRect().right > innerWidth + 1 || e.getBoundingClientRect().left < -1);
      return { dok: document.documentElement.scrollWidth, vw: innerWidth, lebih: lebih.map(e => e.tagName + "." + e.className).slice(0, 3) };
    });
    L.cek("lebar " + w, r.dok <= r.vw && r.lebih.length === 0, "dokumen " + r.dok + " / layar " + r.vw + " " + r.lebih.join(","));
    if (foto) {
      await page.evaluate(() => document.getElementById("sifat").scrollIntoView());
      await page.waitForTimeout(200);
      await (await page.$("#sifat")).screenshot({ path: path.join(foto, "sifat-" + w + ".png") });
    }
    await ctx.close();
  }
}

async function tenang(browser) {
  L.grup("Mode calm tanpa gerak di bagian ini");
  const { ctx, page } = await halaman(browser, url, { viewport: { width: 1280, height: 800 } });
  await page.evaluate(() => { document.documentElement.classList.add("calm"); document.getElementById("sifat").scrollIntoView(); });
  await page.waitForTimeout(900);
  const kartu = await page.$$("#sifat .trait, #sifat li, #sifat article");
  if (kartu[0]) await kartu[0].hover();
  await page.waitForTimeout(500);
  const g = await page.evaluate(() => document.getAnimations().filter(a => a.effect && a.effect.target && a.effect.target.closest && a.effect.target.closest("#sifat") && a.transitionProperty !== "opacity")
    .filter(a => ["transform", "translate", "scale", "rotate"].includes(a.transitionProperty) || (a.effect.getKeyframes && a.effect.getKeyframes().some(k => k.transform && k.transform !== "none")))
    .map(a => a.transitionProperty || a.animationName));
  L.cek("tidak ada animasi gerak di #sifat saat calm", g.length === 0, g.join(","));
  const tf = await page.evaluate(() => [...document.querySelectorAll("#sifat *")].filter(e => !(e instanceof SVGElement)).filter(e => { const t = getComputedStyle(e).transform; return t && t !== "none"; }).map(e => e.tagName + "." + e.className).slice(0, 3));
  L.cek("tidak ada transform aktif di #sifat saat calm + hover", tf.length === 0, tf.join(","));
  await ctx.close();
}

(async () => {
  if (foto) fs.mkdirSync(foto, { recursive: true });
  const browser = await bukaBrowser();
  try { await isi(browser); await responsif(browser); await tenang(browser); } finally { await browser.close(); }
  detektor();
  process.exit(L.selesai());
})().catch(e => { console.error(e); process.exit(2); });
