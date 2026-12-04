/* Verifikasi perbaikan aksesibilitas P1 (RENCANA-AKSESIBILITAS-P1.md): mode tenang, tombol "Diamkan monster", ring fokus.
   Ditulis ulang di Sesi 2 dari kriteria rencana P1, karena skrip asli Sesi 1 disimpan di luar repo.

   Pakai:  node cek/verify-p1.js http://localhost:8080/ [--foto=<folder>]
           (server lokal: python3 -m http.server 8080 -d HTML)
   Butuh Playwright + Chromium (sudah ada di container Claude Code). Font Google harus bisa dimuat.
   Keluar dengan kode 1 bila ada cek yang gagal. */
"use strict";
const path = require("path");
const { pw, pencatat, parseWarna, kontras, bukaBrowser, halaman, argumen } = require("./alat");
const { devices } = pw;

const { url, foto } = argumen();
const L = pencatat("verify-p1: " + url);
const DESKTOP = { viewport: { width: 1280, height: 800 } };
const IPHONE = devices["iPhone 13"];

/* 9 animasi perkenalan maskot hero di mode normal: komponen -> nama animasi */
const INTRO = ["mk-sil:mk-sil", "mk-eye-in:mk-open", "mk-glance:mk-glance", "mk-horns:mk-neon", "mk-color:mk-in",
  "mk-rig:mk-shake", "mk-flash:mk-flash", "mk-bubble:mk-bubble", "mk-hint:mk-in"];
const KOMPONEN = INTRO.map(x => x.split(":")[0]);

const tunggu = ms => new Promise(r => setTimeout(r, ms));

/* Kumpulkan animasi/transisi yang mengubah transform selama `ms` (dicek tiap 150 ms).
   Transisi pupil (.mk-pupil) dikecualikan: mata yang mengikuti kursor boleh jalan di mode tenang (rencana P1, Langkah 1.2),
   dan Chromium mengirim pointermove mouse sintetis di (0,0) saat halaman dimuat, sehingga mata ikut melirik ke sana.
   Lirikan otomatis tetap diuji lewat cek "pupil diam 6 dtk". */
async function pantauGerak(page, ms, aksi) {
  const pelanggar = new Map();
  const akhir = Date.now() + ms;
  let i = 0;
  while (Date.now() < akhir) {
    if (aksi) await aksi(i++);
    const an = await page.evaluate(() => window.__animasi());
    an.filter(a => a.gerak && a.state !== "idle" && !(a.jenis === "transisi" && /\bmk-pupil\b/.test(a.kelas)))
      .forEach(a => pelanggar.set(a.tag + "." + a.kelas + " " + a.jenis + " " + a.nama, 1));
    await tunggu(150);
  }
  return [...pelanggar.keys()];
}

async function modeTenang(browser, nama, perangkat) {
  L.grup("Mode reduce (" + nama + ")");
  const { ctx, page, errors } = await halaman(browser, url, { ...perangkat, reducedMotion: "reduce" });
  const t0 = Date.now();
  // Maskot hero tampil penuh paling lambat 1 detik setelah perkenalan dimulai
  await page.waitForFunction(() => document.getElementById("mk-stage").classList.contains("mk-play"), null, { timeout: 5000 }).catch(() => {});
  const tPlay = Date.now();
  const tampil = await page.waitForFunction(() => {
    const c = document.querySelector(".mk-color");
    return getComputedStyle(c).opacity === "1";
  }, null, { timeout: 3000, polling: 50 }).then(() => Date.now() - tPlay).catch(() => null);
  L.cek("maskot hero tampil penuh ≤1 dtk setelah perkenalan dimulai", tampil !== null && tampil <= 1000, tampil === null ? "tidak tampil" : tampil + " ms");

  const kelas = await page.evaluate(() => document.documentElement.className);
  L.cek("<html> berkelas calm dan calm-os", /\bcalm\b/.test(kelas) && /\bcalm-os\b/.test(kelas), kelas);
  L.cek("scroll-behavior bernilai auto", await page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior) === "auto");
  L.cek("tombol \"Diamkan monster\" disembunyikan (setelan OS sudah menenangkan)",
    await page.evaluate(() => getComputedStyle(document.getElementById("calm-toggle")).display === "none"));

  // 8 detik setelah dimuat: tidak ada animasi/transisi yang mengubah transform
  const sisa = Math.max(0, 8000 - (Date.now() - t0));
  const diam = await pantauGerak(page, sisa);
  L.cek("8 dtk setelah dimuat tanpa geser/skala/putar", diam.length === 0, diam.slice(0, 4).join("; "));

  // Pupil diam selama 6 detik tanpa pointer
  const pupil = () => page.evaluate(() => [...document.querySelectorAll(".mk-pupil")].map(p => getComputedStyle(p).transform).join("|"));
  const p1 = await pupil(); await tunggu(6000); const p2 = await pupil();
  L.cek("pupil diam 6 dtk tanpa pointer (tanpa lirikan otomatis)", p1 === p2);

  // Saat menggulir seluruh halaman
  const tinggi = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
  const langkah = 24;
  const gulir = await pantauGerak(page, langkah * 170, i => page.evaluate(y => scrollTo({ top: y, behavior: "instant" }), Math.min(tinggi, Math.round(tinggi * i / (langkah - 1)))));
  L.cek("menggulir seluruh halaman tanpa geser/skala/putar", gulir.length === 0, gulir.slice(0, 4).join("; "));

  L.cek("0 error konsol", errors.length === 0, errors.slice(0, 2).join(" | "));
  await ctx.close();
}

async function modeNormal(browser) {
  L.grup("Mode normal (desktop): perkenalan tidak berubah");
  const { ctx, page, errors } = await halaman(browser, url, DESKTOP);
  L.cek("<html> tanpa kelas calm", await page.evaluate(() => !document.documentElement.classList.contains("calm")));
  const seen = new Set();
  for (let i = 0; i < 12; i++) {
    const an = await page.evaluate(k => window.__animasi().filter(a => a.jenis === "animasi" && /^mk-/.test(a.nama)).map(a => {
      const c = k.find(x => a.kelas.split(/\s+/).indexOf(x) >= 0) || a.kelas;
      return c + ":" + a.nama;
    }), KOMPONEN);
    an.forEach(x => seen.add(x));
    await tunggu(250);
  }
  const intro = [...seen].filter(x => !/mk-breath|mk-blink/.test(x)).sort();
  const cocok = intro.length === INTRO.length && INTRO.every(x => seen.has(x));
  L.cek("urutan perkenalan: 9 animasi mk-* yang sama", cocok, intro.length + " animasi: " + intro.join(", "));
  await page.waitForFunction(() => document.getElementById("mk-stage").classList.contains("mk-done"), null, { timeout: 6000 }).catch(() => {});
  const napas = await page.evaluate(() => getComputedStyle(document.querySelector(".mk-breath")).animationName);
  L.cek("setelah perkenalan maskot bernapas (mk-breath)", napas === "mk-breath", napas);
  L.cek("0 error konsol", errors.length === 0, errors.slice(0, 2).join(" | "));
  await ctx.close();
}

/* Tab ke semua elemen fokus; kembalikan daftar {nama, outline, latar, lebar, gaya} */
async function telusuriFokus(page) {
  const daftar = [];
  await page.evaluate(() => { document.activeElement && document.activeElement.blur(); scrollTo({ top: 0, behavior: "instant" }); });
  for (let i = 0; i < 40; i++) {
    await page.keyboard.press("Tab");
    const info = await page.evaluate(() => {
      const el = document.activeElement;
      if (!el || el === document.body) return null;
      const cs = getComputedStyle(el);
      return { nama: window.__nama(el), outline: cs.outlineColor, gaya: cs.outlineStyle, lebar: parseFloat(cs.outlineWidth), latar: window.__latarDi(el), fv: el.matches(":focus-visible") };
    });
    if (!info || daftar.some(d => d.nama === info.nama)) break;
    daftar.push(info);
  }
  return daftar;
}

async function fokus(browser) {
  L.grup("Fokus: ring terlihat di setiap bagian (≥3:1)");
  const { ctx, page } = await halaman(browser, url, DESKTOP);
  await tunggu(4500);
  const daftar = await telusuriFokus(page);
  L.cek("ada elemen yang bisa difokus lewat Tab", daftar.length >= 5, daftar.length + " elemen");
  daftar.forEach(d => {
    const k = kontras(parseWarna(d.outline), parseWarna(d.latar));
    L.cek("ring " + d.nama, d.fv && d.gaya !== "none" && d.lebar >= 2 && k >= 3, "kontras " + k.toFixed(2) + ":1, " + d.outline + " di " + d.latar);
  });
  // Screenshot tombol "Sapa balik" di bagian lime
  if (foto) {
    const btn = page.locator(".closing [data-sapa]");
    await btn.focus();
    await page.keyboard.press("Shift+Tab"); await page.keyboard.press("Tab");
    const r = await btn.boundingBox();
    if (r) {
      const f = path.join(foto, "p1-fokus-sapa-balik-lime.png");
      await page.screenshot({ path: f, clip: { x: r.x - 16, y: r.y - 16, width: r.width + 32, height: r.height + 32 } });
      L.catat("screenshot: " + f);
    }
  }
  await ctx.close();
}

async function tombolDiam(browser) {
  L.grup("Tombol \"Diamkan monster\"");
  const { ctx, page, errors } = await halaman(browser, url, DESKTOP);
  await page.waitForFunction(() => document.getElementById("mk-stage").classList.contains("mk-done"), null, { timeout: 8000 }).catch(() => {});
  const b = await page.evaluate(() => {
    const el = document.getElementById("calm-toggle"), r = el.getBoundingClientRect();
    return { tampil: getComputedStyle(el).display !== "none", tinggi: r.height, pressed: el.getAttribute("aria-pressed"), teks: el.textContent.trim() };
  });
  L.cek("tampil, aria-pressed=false, teks \"Diamkan monster\"", b.tampil && b.pressed === "false" && b.teks === "Diamkan monster", JSON.stringify(b));
  L.cek("area sentuh ≥24px", b.tinggi >= 24, b.tinggi + "px");

  // Dijangkau lewat keyboard
  let n = 0;
  await page.evaluate(() => { document.activeElement && document.activeElement.blur(); scrollTo({ top: 0, behavior: "instant" }); });
  while (n++ < 20 && !(await page.evaluate(() => document.activeElement && document.activeElement.id === "calm-toggle"))) await page.keyboard.press("Tab");
  L.cek("bisa dijangkau dengan Tab", await page.evaluate(() => document.activeElement.id === "calm-toggle"));
  await page.keyboard.press("Enter");
  await page.waitForTimeout(60);
  const s1 = await page.evaluate(() => {
    const el = document.getElementById("calm-toggle");
    return { calm: document.documentElement.classList.contains("calm"), pressed: el.getAttribute("aria-pressed"), teks: el.textContent.trim() };
  });
  L.cek("Enter memasang mode tenang, tombol jadi \"Bangunkan monster\"", s1.calm && s1.pressed === "true" && s1.teks === "Bangunkan monster", JSON.stringify(s1));
  const g1 = await pantauGerak(page, 2500);
  L.cek("gerakan otomatis berhenti", g1.length === 0, g1.slice(0, 3).join("; "));

  await page.reload({ waitUntil: "networkidle" });
  L.cek("pilihan diingat setelah muat ulang", await page.evaluate(() => document.documentElement.classList.contains("calm")));
  const g2 = await pantauGerak(page, 3000);
  L.cek("perkenalan setelah muat ulang hanya fade", g2.length === 0, g2.slice(0, 3).join("; "));

  await page.click("#calm-toggle");
  L.cek("ditekan lagi: mode tenang lepas", await page.evaluate(() => !document.documentElement.classList.contains("calm")));
  await page.reload({ waitUntil: "networkidle" });
  L.cek("setelah muat ulang tetap normal", await page.evaluate(() => !document.documentElement.classList.contains("calm")));
  L.cek("0 error konsol", errors.length === 0, errors.slice(0, 2).join(" | "));
  await ctx.close();

  // localStorage diblokir: halaman tetap normal dan tombol tetap bekerja
  L.grup("localStorage diblokir");
  const ctx2 = await browser.newContext(DESKTOP);
  const p2 = await ctx2.newPage();
  const err2 = [];
  p2.on("pageerror", e => err2.push(String(e)));
  await p2.addInitScript(() => { Object.defineProperty(window, "localStorage", { get() { throw new Error("diblokir"); } }); });
  await p2.goto(url, { waitUntil: "networkidle" });
  L.cek("halaman dimuat normal tanpa calm", await p2.evaluate(() => !document.documentElement.classList.contains("calm")));
  await p2.waitForFunction(() => document.getElementById("mk-stage").classList.contains("mk-done"), null, { timeout: 8000 }).catch(() => {});
  await p2.click("#calm-toggle");
  L.cek("tombol tetap memasang mode tenang", await p2.evaluate(() => document.documentElement.classList.contains("calm")));
  L.cek("0 error halaman", err2.length === 0, err2.slice(0, 2).join(" | "));
  await ctx2.close();
}

(async () => {
  const browser = await bukaBrowser();
  try {
    await modeTenang(browser, "desktop 1280", DESKTOP);
    await modeTenang(browser, "iPhone 13", IPHONE);
    await modeNormal(browser);
    await fokus(browser);
    await tombolDiam(browser);
  } finally { await browser.close(); }
  process.exit(L.selesai());
})().catch(e => { console.error(e); process.exit(2); });
