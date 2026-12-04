/* Alat bersama untuk skrip verifikasi di cek/ (Playwright + Chromium, tanpa package.json).
   Dipakai oleh verify-p1.js dan verify-p2.js. */
"use strict";
let pw;
try { pw = require("playwright"); }
catch (e) {
  console.error("Playwright tidak ditemukan. Jalankan di container yang sudah memasang Playwright dan Chromium.");
  process.exit(2);
}

/* Pencatat hasil: setiap cek dicetak sebagai LULUS atau GAGAL, lalu diringkas di akhir. */
function pencatat(judul) {
  const hasil = [];
  let grup = "";
  console.log("\n" + judul + "\n" + "=".repeat(judul.length));
  return {
    grup(nama) { grup = nama; console.log("\n## " + nama); },
    cek(nama, ok, detail) {
      hasil.push({ grup, nama, ok: !!ok });
      console.log((ok ? "  LULUS " : "  GAGAL ") + nama + (detail ? "  (" + detail + ")" : ""));
      return !!ok;
    },
    catat(teks) { console.log("  catatan: " + teks); },
    selesai() {
      const gagal = hasil.filter(h => !h.ok);
      console.log("\n" + (hasil.length - gagal.length) + "/" + hasil.length + " lulus");
      const perGrup = {};
      hasil.forEach(h => { perGrup[h.grup] = perGrup[h.grup] || [0, 0]; perGrup[h.grup][h.ok ? 0 : 1]++; });
      Object.keys(perGrup).forEach(g => console.log("  " + (perGrup[g][1] ? "MERAH " : "HIJAU ") + g + ": " + perGrup[g][0] + " lulus, " + perGrup[g][1] + " gagal"));
      return gagal.length ? 1 : 0;
    }
  };
}

/* Kontras WCAG antara dua warna CSS "rgb(...)" / "rgba(...)" */
function parseWarna(s) {
  const m = String(s).match(/rgba?\(([^)]+)\)/);
  if (!m) return null;
  const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number);
  return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 };
}
function luminans(c) {
  const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
  return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b);
}
function kontras(a, b) {
  const l1 = luminans(a), l2 = luminans(b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

/* Kode di halaman: warna latar di belakang elemen (induk pertama yang punya latar, dicampur bila transparan sebagian) */
const LATAR_DI_HALAMAN = `
window.__latarDi = function (el) {
  function p(s) { var m = String(s).match(/rgba?\\(([^)]+)\\)/); if (!m) return null;
    var v = m[1].split(/[ ,\\/]+/).filter(Boolean).map(Number); return { r: v[0], g: v[1], b: v[2], a: v.length > 3 ? v[3] : 1 }; }
  var lapis = [], n = el.parentElement;
  while (n) { var c = p(getComputedStyle(n).backgroundColor); if (c && c.a > 0) { lapis.push(c); if (c.a >= 1) break; } n = n.parentElement; }
  var out = { r: 18, g: 11, b: 30 }; /* --bg sebagai dasar */
  for (var i = lapis.length - 1; i >= 0; i--) { var c2 = lapis[i];
    out = { r: c2.r * c2.a + out.r * (1 - c2.a), g: c2.g * c2.a + out.g * (1 - c2.a), b: c2.b * c2.a + out.b * (1 - c2.a) }; }
  return "rgb(" + Math.round(out.r) + "," + Math.round(out.g) + "," + Math.round(out.b) + ")";
};`;

/* Nama singkat elemen untuk laporan */
const NAMA_DI_HALAMAN = `
window.__nama = function (el) {
  if (!el || el === document.body) return "body";
  var t = (el.innerText || el.getAttribute("aria-label") || "").trim().replace(/\\s+/g, " ").slice(0, 28);
  var sec = el.closest("section, header, footer");
  return el.tagName.toLowerCase() + (el.id ? "#" + el.id : "") + (t ? ' "' + t + '"' : "") + (sec ? " di " + (sec.id || sec.tagName.toLowerCase()) : "");
};`;

/* Semua animasi/transisi yang sedang tercatat di dokumen, beserta apakah ia mengubah transform */
const ANIMASI_DI_HALAMAN = `
window.__animasi = function () {
  var GERAK = ["transform", "translate", "scale", "rotate"];
  return document.getAnimations().map(function (a) {
    var t = a.effect && a.effect.target, cls = t ? (t.getAttribute("class") || "") : "";
    var props = [];
    if (a.transitionProperty) props = [a.transitionProperty];
    else if (a.effect && a.effect.getKeyframes) a.effect.getKeyframes().forEach(function (k) { Object.keys(k).forEach(function (p) { if (props.indexOf(p) < 0) props.push(p); }); });
    var pseudo = a.effect && a.effect.pseudoElement ? a.effect.pseudoElement : "";
    return {
      jenis: a.transitionProperty ? "transisi" : "animasi",
      nama: a.animationName || a.transitionProperty || "",
      kelas: cls, tag: t ? t.tagName.toLowerCase() + pseudo : "?",
      state: a.playState,
      gerak: props.some(function (p) { return GERAK.indexOf(p) >= 0; }),
      ulang: a.effect && a.effect.getTiming ? a.effect.getTiming().iterations : null
    };
  });
};`;

async function bukaBrowser() { return pw.chromium.launch(); }

/* Konteks baru dengan penangkap error konsol */
async function halaman(browser, url, opsi) {
  const ctx = await browser.newContext(opsi || {});
  const page = await ctx.newPage();
  const errors = [];
  page.on("console", m => { if (m.type() === "error") errors.push(m.text()); });
  page.on("pageerror", e => errors.push(String(e)));
  await page.addInitScript(LATAR_DI_HALAMAN + NAMA_DI_HALAMAN + ANIMASI_DI_HALAMAN);
  await page.goto(url, { waitUntil: "networkidle" });
  return { ctx, page, errors };
}

/* Ambil argumen: node skrip.js <url> [--foto=<folder>] */
function argumen() {
  const a = process.argv.slice(2);
  const url = a.find(x => !x.startsWith("--")) || "http://localhost:8080/";
  const foto = (a.find(x => x.startsWith("--foto=")) || "").slice(7) || null;
  return { url, foto, flags: a.filter(x => x.startsWith("--")) };
}

module.exports = { pw, pencatat, parseWarna, kontras, bukaBrowser, halaman, argumen };
