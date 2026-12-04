/* Verifikasi perbaikan P2–P3 (RENCANA-PERBAIKAN-P2-P3.md): hero di HP, penanda anatomi, glow, kontak.

   Pakai:  node cek/verify-p2.js http://localhost:8080/ [--foto=<folder>]
           (server lokal: python3 -m http.server 8080 -d HTML)
   Butuh Playwright + Chromium (sudah ada di container Claude Code) dan Font Google yang bisa dimuat.
   Cek glow memanggil `impeccable detect` (skill impeccable). Letaknya dicari di $IMPECCABLE,
   ~/.claude/skills/impeccable/scripts/impeccable, lalu `impeccable` di PATH. Bila tidak ada, cek glow GAGAL.
   Keluar dengan kode 1 bila ada cek yang gagal. */
"use strict";
const fs = require("fs");
const os = require("os");
const path = require("path");
const { execFileSync } = require("child_process");
const { pw, pencatat, parseWarna, kontras, bukaBrowser, halaman, argumen } = require("./alat");
const { devices } = pw;

const { url, foto } = argumen();
const L = pencatat("verify-p2: " + url);
const DESKTOP = { viewport: { width: 1280, height: 800 } };
const HP = [
  ["iPhone 13", devices["iPhone 13"]],
  ["Pixel 7", devices["Pixel 7"]],
  ["360×640", { viewport: { width: 360, height: 640 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }]
];
/* Lebar gelembung maskot di HP sebelum perubahan (main 3c536f1, teks "Halo. Sudah kucek, kamu aman."). Tidak boleh lebih sempit. */
const LEBAR_GELEMBUNG = { "iPhone 13": 147, "Pixel 7": 155, "360×640": 134 };
/* Posisi elemen hero di desktop 1280×800 sebelum perubahan (main 3c536f1): [x, y, lebar, tinggi]. Selisih ≤2px. */
const HERO_DESKTOP = {
  ".hero": [0, 0, 1280, 890.4],
  ".hero .hello": [82, 228.5, 559, 24.8],
  ".hero h1": [82, 279.2, 559, 79.2],
  ".hero .tagline": [82, 380.4, 559, 94.1],
  ".hero .lead": [82, 494.5, 520, 89.1],
  ".hero .btn-primary": [82, 615.5, 170.4, 52],
  ".hero .btn-ghost": [264.4, 615.5, 152.8, 52],
  ".hero-art": [692.2, 175.6, 505.8, 544.8],
  "#mk-stage": [692.2, 175.6, 505.8, 544.8],
  ".mk-bubble": [985.6, 159.3, 222.5, 64.5],
  ".mk-hint": [692.2, 692.4, 505.8, 28],
  "#calm-toggle": [1004.2, 692.4, 133.6, 28]
};
/* Elemen yang bisa difokus di desktop tanpa kontak: logo, 4 menu, 3 tombol hero, kartu katalog, "Sapa balik" penutup */
const TAB_STOP_DASAR = 10;

const tunggu = ms => new Promise(r => setTimeout(r, ms));
const potong = (a, b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
const tungguIntro = page => page.waitForFunction(() => document.getElementById("mk-stage").classList.contains("mk-done"), null, { timeout: 7000 }).catch(() => {});

async function heroHP(browser) {
  for (const [nama, dev] of HP) {
    L.grup("Hero HP (" + nama + ")");
    const { ctx, page, errors } = await halaman(browser, url, dev);
    await tunggu(1500);
    const mulai = await page.evaluate(() => /mk-play|mk-done/.test(document.getElementById("mk-stage").className));
    L.cek("perkenalan maskot mulai di layar pertama tanpa menggulir", mulai);
    await tungguIntro(page);
    await tunggu(400);
    const r = await page.evaluate(() => {
      const kotak = el => { const b = el.getBoundingClientRect(); return { left: b.left, top: b.top, right: b.right, bottom: b.bottom, width: b.width }; };
      const q = s => kotak(document.querySelector(s));
      return {
        vw: innerWidth, vh: innerHeight, sy: scrollY, sw: document.documentElement.scrollWidth,
        tagline: q(".hero .tagline"), kenalan: q(".hero .btn-primary"), hero: q(".hero"), stage: q("#mk-stage"),
        bubble: q(".mk-bubble"), teks: document.querySelector(".mk-bubble").textContent.trim(),
        tombol: [...document.querySelectorAll(".hero .btn, #calm-toggle")].filter(b => b.offsetParent).map(b => ({ n: (b.innerText || "").trim(), k: kotak(b) }))
      };
    });
    const muat = b => b.top >= 0 && b.bottom <= r.vh && b.left >= 0 && b.right <= r.vw;
    L.cek("tagline seluruhnya di layar pertama", r.sy === 0 && muat(r.tagline), "bawah " + Math.round(r.tagline.bottom) + " / " + r.vh);
    L.cek("tombol \"Kenalan dulu\" seluruhnya di layar pertama", r.sy === 0 && muat(r.kenalan), "bawah " + Math.round(r.kenalan.bottom) + " / " + r.vh);
    const tabrak = r.tombol.filter(t => potong(r.bubble, t.k)).map(t => t.n);
    L.cek("gelembung tidak menimpa tombol mana pun", tabrak.length === 0, tabrak.join(", "));
    L.cek("gelembung tidak keluar layar", r.bubble.left >= 0 && r.bubble.right <= r.vw && r.bubble.top >= r.hero.top && r.bubble.bottom <= r.hero.bottom,
      [r.bubble.left, r.bubble.top, r.bubble.right, r.bubble.bottom].map(Math.round).join(","));
    const minLebar = LEBAR_GELEMBUNG[nama];
    L.cek("gelembung tidak lebih sempit dari sebelumnya", r.teks !== "Halo. Sudah kucek, kamu aman." || r.bubble.width >= minLebar - 0.5,
      Math.round(r.bubble.width) + "px, sebelumnya " + minLebar + "px");
    L.cek("tanpa scroll horizontal", r.sw <= r.vw, "scrollWidth " + r.sw);
    L.cek("0 error konsol", errors.length === 0, errors.slice(0, 2).join(" | "));
    if (foto) {
      const f = path.join(foto, "p2-hero-" + nama.replace(/\W+/g, "") + ".png");
      await page.screenshot({ path: f });
      L.catat("screenshot: " + f);
    }
    await ctx.close();
  }
}

async function heroDesktop(browser) {
  L.grup("Hero desktop 1280 tidak berubah");
  const { ctx, page } = await halaman(browser, url, DESKTOP);
  await tungguIntro(page);
  await tunggu(800);
  const r = await page.evaluate(sel => {
    const o = {};
    sel.forEach(s => { const b = document.querySelector(s).getBoundingClientRect(); o[s] = [b.x, b.y, b.width, b.height]; });
    return o;
  }, Object.keys(HERO_DESKTOP));
  for (const s of Object.keys(HERO_DESKTOP)) {
    const beda = Math.max(...HERO_DESKTOP[s].map((v, i) => Math.abs(v - r[s][i])));
    L.cek("posisi " + s, beda <= 2, "selisih " + beda.toFixed(1) + "px");
  }
  await ctx.close();
}

/* Gulir sampai item anatomi ke-n tepat di tengah layar */
async function tengahkan(page, n) {
  await page.evaluate(n => {
    const li = document.querySelector('.parts li[data-part="' + n + '"]');
    const b = li.getBoundingClientRect();
    scrollTo({ top: scrollY + b.top + b.height / 2 - innerHeight / 2, behavior: "instant" });
  }, n);
  await tunggu(1100); /* tunggu animasi muncul (.rv) selesai */
}
const nyala = page => page.evaluate(() => ({
  item: [...document.querySelectorAll(".parts li.on")].map(li => li.getAttribute("data-part")),
  tanda: [...document.querySelectorAll(".mark.on")].map(m => m.getAttribute("data-mark"))
}));

async function anatomi(browser) {
  L.grup("Anatomi (iPhone 13, digulir)");
  {
    const { ctx, page, errors } = await halaman(browser, url, devices["iPhone 13"]);
    for (let n = 1; n <= 5; n++) {
      await tengahkan(page, n);
      const s = await nyala(page);
      L.cek("item " + n + " di tengah: tepat satu item menyala, penanda " + n + " ikut menyala",
        s.item.length === 1 && s.item[0] === String(n) && s.tanda.length === 1 && s.tanda[0] === String(n), "item " + s.item.join(",") + " / penanda " + s.tanda.join(","));
    }
    const ring = await page.evaluate(() => {
      const r = document.querySelector(".mark.on .ring");
      if (!r) return null;
      const cs = getComputedStyle(r);
      return { nama: cs.animationName, ulang: cs.animationIterationCount };
    });
    L.cek("denyut penanda berulang 2 kali, bukan infinite", ring && ring.nama === "ring" && ring.ulang === "2", JSON.stringify(ring));
    await tunggu(2600);
    const sisa = await page.evaluate(() => {
      const r = document.querySelector(".mark.on .ring");
      return r ? { op: getComputedStyle(r).opacity, jalan: r.getAnimations().filter(a => a.playState === "running").length } : null;
    });
    L.cek("setelah berdenyut, penanda diam tapi tetap tampak menyala", sisa && sisa.jalan === 0 && parseFloat(sisa.op) >= 0.5, JSON.stringify(sisa));
    // Di HP, :hover "menempel" pada kartu yang diketuk (Safari iOS, Chrome Android). Chromium headless tidak menirunya,
    // jadi :hover dipaksa lewat CDP pada kartu 2 sementara kartu 4 ada di tengah. Hanya satu kartu boleh tersorot.
    await tengahkan(page, 4);
    const cdp = await page.context().newCDPSession(page);
    await cdp.send("DOM.enable"); await cdp.send("CSS.enable");
    const { root } = await cdp.send("DOM.getDocument");
    const { nodeId } = await cdp.send("DOM.querySelector", { nodeId: root.nodeId, selector: '.parts li[data-part="2"]' });
    await cdp.send("CSS.forcePseudoState", { nodeId, forcedPseudoClasses: ["hover"] });
    await tunggu(300);
    const sorot = await page.evaluate(() => [...document.querySelectorAll(".parts li")]
      .filter(li => { const c = getComputedStyle(li).backgroundColor; return c !== "rgba(0, 0, 0, 0)" && c !== "transparent"; })
      .map(li => li.getAttribute("data-part")));
    L.cek("hover yang menempel di kartu 2 setelah diketuk tidak membuat kartu kedua tersorot", sorot.join() === "4", "tersorot: " + sorot.join(","));
    await cdp.send("CSS.forcePseudoState", { nodeId, forcedPseudoClasses: [] });
    await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
    await tunggu(450);
    const atas = await nyala(page);
    L.cek("di luar daftar (kembali ke atas) tidak ada yang menyala", atas.item.length === 0 && atas.tanda.length === 0, JSON.stringify(atas));
    L.cek("0 error konsol", errors.length === 0, errors.slice(0, 2).join(" | "));
    await ctx.close();
  }

  L.grup("Anatomi (mode reduce)");
  {
    const { ctx, page } = await halaman(browser, url, { ...devices["iPhone 13"], reducedMotion: "reduce" });
    await tengahkan(page, 3);
    const s = await nyala(page);
    const ring = await page.evaluate(() => {
      const r = document.querySelector(".mark.on .ring");
      return r ? { nama: getComputedStyle(r).animationName, op: getComputedStyle(r).opacity } : null;
    });
    L.cek("item 3 di tengah: item dan penanda 3 menyala", s.item.join() === "3" && s.tanda.join() === "3", JSON.stringify(s));
    L.cek("tanpa denyut, penanda tetap tampak menyala", ring && ring.nama === "none" && parseFloat(ring.op) >= 0.5, JSON.stringify(ring));
    await ctx.close();
  }

  L.grup("Anatomi (desktop, hover mouse)");
  {
    const { ctx, page } = await halaman(browser, url, DESKTOP);
    await tengahkan(page, 2);
    const awal = await nyala(page);
    L.cek("item 2 di tengah menyala", awal.item.join() === "2" && awal.tanda.join() === "2", JSON.stringify(awal));
    const b4 = await page.locator('.parts li[data-part="4"]').boundingBox();
    await page.mouse.move(b4.x + b4.width / 2, b4.y + b4.height / 2, { steps: 4 });
    await tunggu(200);
    const hover = await nyala(page);
    L.cek("hover item 4: hanya item dan penanda 4 menyala", hover.item.join() === "4" && hover.tanda.join() === "4", JSON.stringify(hover));
    const h2 = await page.locator("#maskot h2").boundingBox();
    const tujuan = h2 && h2.y > 0 ? { x: h2.x + 10, y: h2.y + h2.height / 2 } : { x: 20, y: 790 };
    await page.mouse.move(b4.x - 60, tujuan.y, { steps: 4 });
    await page.mouse.move(tujuan.x, tujuan.y, { steps: 2 });
    await tunggu(200);
    const pergi = await nyala(page);
    L.cek("mouse pergi: kembali ke item yang di tengah (2)", pergi.item.join() === "2" && pergi.tanda.join() === "2", JSON.stringify(pergi));
    await ctx.close();
  }

  L.grup("Anatomi: tanpa tab stop baru, tanpa JS tidak berubah");
  {
    const { ctx, page } = await halaman(browser, url, DESKTOP);
    const kontak = await page.evaluate(() => document.querySelectorAll("#contacts a").length);
    let n = 0, akhir = null;
    for (let i = 0; i < 40; i++) {
      await page.keyboard.press("Tab");
      const id = await page.evaluate(() => { const el = document.activeElement; return el === document.body ? null : window.__nama(el); });
      if (!id || id === akhir) break;
      if (i === 0) akhir = id;
      n++;
    }
    L.cek("jumlah tab stop = " + (TAB_STOP_DASAR + kontak), n === TAB_STOP_DASAR + kontak, n + " tab stop");
    await ctx.close();
    const nojs = await browser.newContext({ ...DESKTOP, javaScriptEnabled: false });
    const p = await nojs.newPage();
    await p.goto(url, { waitUntil: "networkidle" });
    await p.evaluate(() => document.getElementById("maskot").scrollIntoView());
    const s = await p.evaluate(() => ({ item: document.querySelectorAll(".parts li.on").length, tanda: document.querySelectorAll(".mark.on").length }));
    L.cek("tanpa JS tidak ada yang menyala otomatis", s.item === 0 && s.tanda === 0, JSON.stringify(s));
    await p.evaluate(() => {
      const b = document.querySelector('.parts li[data-part="3"]').getBoundingClientRect();
      scrollTo({ top: scrollY + b.top + b.height / 2 - innerHeight / 2, behavior: "instant" });
    });
    const b3 = await p.locator('.parts li[data-part="3"]').boundingBox();
    await p.mouse.move(b3.x + b3.width / 2, b3.y + b3.height / 2, { steps: 3 });
    await tunggu(400);
    const bg = await p.evaluate(() => getComputedStyle(document.querySelector('.parts li[data-part="3"]')).backgroundColor);
    L.cek("tanpa JS, hover mouse tetap menyorot kartu", bg !== "rgba(0, 0, 0, 0)" && bg !== "transparent", bg);
    await nojs.close();
  }
}

function cariImpeccable() {
  const calon = [process.env.IMPECCABLE, path.join(os.homedir(), ".claude/skills/impeccable/scripts/impeccable")].filter(Boolean);
  for (const c of calon) if (fs.existsSync(c)) return c;
  try { return execFileSync("sh", ["-c", "command -v impeccable"], { encoding: "utf8" }).trim() || null; } catch (e) { return null; }
}

function glow() {
  L.grup("Glow di belakang maskot (impeccable detect)");
  const bin = cariImpeccable();
  if (!L.cek("impeccable ditemukan", !!bin, bin || "set $IMPECCABLE ke launcher skill impeccable")) return;
  for (const vp of [null, "390x844"]) {
    const args = ["detect", "--json"].concat(vp ? ["--viewport", vp] : []).concat([url]);
    let out = "";
    try { out = execFileSync(bin, args, { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], timeout: 300000 }); }
    catch (e) { out = e.stdout || ""; }
    let temuan = null;
    try { const j = JSON.parse(out); temuan = Array.isArray(j) ? j : (j.findings || j.results || []); } catch (e) {}
    if (!L.cek("detector berjalan (" + (vp || "1280x800") + ")", Array.isArray(temuan))) continue;
    const glow = temuan.filter(t => /^(radial-halo|radial-spotlight-glow)$/.test(t.antipattern));
    L.cek("tanpa radial-halo dan radial-spotlight-glow (" + (vp || "1280x800") + ")", glow.length === 0,
      glow.map(t => t.antipattern + " " + (t.selector || "")).join("; "));
  }
}

async function kontakCek(browser) {
  L.grup("Kontak di bagian penutup");
  for (const [nama, dev] of [["desktop", DESKTOP], ["iPhone 13", devices["iPhone 13"]]]) {
    const { ctx, page } = await halaman(browser, url, dev);
    const s = await page.evaluate(() => {
      const K = window.KONTAK || {};
      return {
        K: { whatsapp: String(K.whatsapp || ""), instagram: String(K.instagram || ""), email: String(K.email || "") },
        links: [...document.querySelectorAll("#contacts a")].map(a => ({ teks: a.textContent.trim(), href: a.getAttribute("href"), target: a.target, rel: a.rel, tampil: !!a.offsetParent })),
        box: !document.getElementById("contacts").hidden,
        plain: !document.getElementById("note-plain").hidden,
        ajak: !document.getElementById("note-contact").hidden
      };
    });
    const wa = s.K.whatsapp.replace(/\D/g, ""), ig = s.K.instagram.replace(/^@/, "").trim(), em = s.K.email.trim();
    const harap = [];
    if (wa) harap.push(["WhatsApp", new RegExp("^https://wa\\.me/" + wa + "\\?text=.+")]);
    if (ig) harap.push(["Instagram", new RegExp("^https://(www\\.)?instagram\\.com/" + ig.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "/?$")]);
    if (em) harap.push(["Email", new RegExp("^mailto:" + em.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "$")]);
    if (!harap.length) {
      L.catat(nama + ": semua saluran KONTAK kosong (dilewati pemilik), tombol kontak memang tidak ditampilkan");
      L.cek("tanpa kontak (" + nama + "): kotak tombol dan ajakan tersembunyi, teks pengganti tampil", !s.box && !s.ajak && s.plain && s.links.length === 0);
    } else {
      L.cek("jumlah tombol kontak = saluran yang diisi (" + nama + ")", s.links.length === harap.length, s.links.map(l => l.teks).join(", "));
      harap.forEach(([teks, re]) => {
        const l = s.links.find(x => x.teks === teks);
        L.cek(teks + " tampil dengan tautan benar (" + nama + ")", l && l.tampil && re.test(l.href), l ? l.href : "tidak ada");
        if (l && /^http/.test(l.href)) L.cek(teks + " membuka tab baru dengan rel=noopener (" + nama + ")", l.target === "_blank" && /\bnoopener\b/.test(l.rel), l.target + " " + l.rel);
      });
      L.cek("teks \"Mau dikabari…\" tampil, teks pengganti tersembunyi (" + nama + ")", s.box && s.ajak && !s.plain);
    }
    // Ring fokus semua tombol di bagian lime (kontak dan "Sapa balik") gelap
    const ring = [];
    await page.evaluate(() => { document.activeElement && document.activeElement.blur(); scrollTo({ top: 0, behavior: "instant" }); });
    for (let i = 0; i < 40; i++) {
      await page.keyboard.press("Tab");
      const d = await page.evaluate(() => {
        const el = document.activeElement;
        if (!el || el === document.body) return null;
        const cs = getComputedStyle(el);
        return { lime: !!el.closest(".closing"), nama: window.__nama(el), outline: cs.outlineColor, latar: window.__latarDi(el) };
      });
      if (!d || ring.some(x => x.nama === d.nama)) break;
      ring.push(d);
    }
    ring.filter(d => d.lime).forEach(d => {
      const k = kontras(parseWarna(d.outline), parseWarna(d.latar));
      L.cek("ring fokus gelap di bagian lime: " + d.nama + " (" + nama + ")", k >= 3, k.toFixed(2) + ":1");
    });
    await ctx.close();
  }
}

(async () => {
  if (foto) fs.mkdirSync(foto, { recursive: true });
  const browser = await bukaBrowser();
  try {
    await heroHP(browser);
    await heroDesktop(browser);
    await anatomi(browser);
    await kontakCek(browser);
  } finally { await browser.close(); }
  glow();
  process.exit(L.selesai());
})().catch(e => { console.error(e); process.exit(2); });
