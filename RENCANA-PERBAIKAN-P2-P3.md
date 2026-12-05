# Rencana: perbaikan P2–P3 teknis dan tata letak di helonoia.com

Sumber: audit `$impeccable audit` terhadap https://helonoia.com/ (3 Desember 2026, skor 16/20).
Status: **selesai (4 Des 2026).** PR 2 di-merge dan tayang, dan Fase 4 (verifikasi live) sudah dikerjakan di Sesi 2 atas permintaan pemilik. Kontak dilewati atas pilihan pemilik. Sesi 3 bisa langsung mulai `RENCANA-KARTU-SIFAT.md`.

## Rangkaian rencana: satu sesi per PR

Tiap perbaikan dikerjakan di sesinya sendiri (permintaan pemilik, 4 Des). Satu sesi mengerjakan satu file rencana dan menghasilkan satu PR.

| Sesi | File rencana | PR | Mulai dari |
| --- | --- | --- | --- |
| 1 | `RENCANA-AKSESIBILITAS-P1.md` | PR 1: gerak dan fokus | `main` |
| **2 (file ini)** | `RENCANA-PERBAIKAN-P2-P3.md` | PR 2: hero HP, kontak, anatomi, glow | `main` bila PR 1 sudah di-merge. Kalau belum, branch PR 1 |
| 3 | `RENCANA-KARTU-SIFAT.md` | PR 3: kartu Sifat | `main` bila PR 2 sudah di-merge. Kalau belum, branch PR 2 |

PR 2 memakai kelas `calm` dan ring fokus gelap dari PR 1, jadi basisnya mengikuti aturan berikut:

- **PR 1 sudah di-merge:** mulai dari `main` terbaru, lalu buka PR ke `main`.
- **PR 1 belum di-merge:** mulai dari branch PR 1, lalu buka PR dengan base = branch PR 1 (stacked). Setelah PR 1 masuk `main`, base PR 2 dialihkan ke `main`.

Urutan merge: PR 1, PR 2, PR 3. Sesi-sesi ini tersambung lewat tabel Progres di tiap file rencana (branch, link PR, hasil verifikasi) dan skrip verifikasi yang di-commit di `cek/`.

Temuan yang dikerjakan:

| Temuan | Tingkat | Pilihan pemilik |
| --- | --- | --- |
| Di HP, tagline, penjelasan dan tombol utama ada di bawah layar pertama | P2 | Teks dulu, maskot mengintip di bawahnya |
| Belum ada jalur kontak (`KONTAK` kosong) | P2 | WhatsApp, Instagram dan email |
| Penanda anatomi hanya menyala saat hover mouse | P3 | Menyala saat item ada di tengah layar |
| Glow ungu dekoratif di belakang maskot | P3 | Diredam (asumsi, lihat log keputusan) |

## Sesi 2: cara memulai

- **Repo:** `felicidad126/helonoia`.
- **Akses:** sesi perlu akses **push** untuk branch dan PR. Pastikan repo ini dipilih dengan akses tulis saat membuat sesi.
- **Cari PR 1:** lihat tabel Progres di `RENCANA-AKSESIBILITAS-P1.md` (ada di branch PR 1, atau di `main` bila sudah di-merge), atau daftar PR: `gh pr list --repo felicidad126/helonoia --state all`.
- **Tentukan basis** sesuai aturan di "Rangkaian rencana". Prasyarat: `node cek/verify-p1.js http://localhost:8080/` hijau di basis itu. Bila merah atau `cek/verify-p1.js` tidak ada, PR 1 belum selesai. Berhenti dan beri tahu pemilik.
- **Langkah pertama:** bila PR 1 sudah di-merge dan tayang, kerjakan Fase 4 rencana P1: `node cek/verify-p1.js https://helonoia.com/` lalu `$impeccable audit helonoia.com`. Catat hasilnya di tabel Progres `RENCANA-AKSESIBILITAS-P1.md`, dan perubahan itu ikut di-commit di PR 2. Bila belum di-merge, catat sebagai tertunda.
- **Nomor baris:** nomor baris di rencana ini diambil dari `main` di `c31ddf2`. Setelah PR 1, nomornya bergeser. Cari ulang lewat selektor dan nama yang disebut (`.hero-art`, `.mk-bubble`, `.mark`, `.ring`, `KONTAK`, `mouseenter`).
- **File ini:** isi bagian "Data dari pemilik" dulu. Letakkan file ini di root repo dan commit di branch PR 2, bersama `cek/verify-p2.js`.
- **Status:** gate sudah dijawab. Menyerahkan rencana ini ke sesi baru berarti rencananya disetujui. Mulai dari Fase 0.
- **Alat:** skill `impeccable` (environment Valk99), serta Playwright dan Chromium di container.
- **Akhir sesi:** Langkah 3.2. Fase 4 rencana ini dikerjakan di awal Sesi 3.

## Data dari pemilik

Isi sebelum menyerahkan rencana ini. **Catatan:** repo ini publik, dan kontak ini juga akan tampil di situs, jadi isinya akan terlihat semua orang.

- WhatsApp (kode negara, tanpa + atau spasi, mis. `6281234567890`):
- Instagram (tanpa @):
- Email:

Saluran yang dibiarkan kosong dilewati: tombolnya tidak ditampilkan dan dicatat di Progres. Ini bukan alasan berhenti untuk bertanya.

**Sesi 2:** ketiganya kosong. Pemilik memilih "lewati semua dulu" (4 Des). `KONTAK` tetap kosong, dan temuan "belum ada jalur kontak" masih terbuka. Begitu datanya ada, isi `KONTAK` di `HTML/index.html`, lalu jalankan `node cek/verify-p2.js`. Cek kontaknya langsung menguji tautan dan ring fokus tombol yang baru.

## Fakta yang sudah dicek (4 Des 2026, emulasi Chromium di situs live)

Hero HP diuji dengan CSS yang disuntikkan:

| Perangkat | Susunan | Bawah tombol utama | Tombol terlihat | Maskot terlihat |
| --- | --- | --- | --- | --- |
| iPhone 13 (390×664) | sekarang | 915 | tidak | 100% |
| iPhone 13 | maskot 236px | 807 | tidak | 100% |
| iPhone 13 | teks dulu | 476 | ya | 49% |
| Pixel 7 (412×839) | teks dulu | 453 | ya | 100% |

- Dengan susunan teks dulu, **gelembung bicara menimpa tombol "Sapa balik"**. Penyebabnya `.mk-bubble` di container kecil memakai `top:-11%` (baris 176–178), jadi letaknya harus digeser.
- Intro maskot tetap berjalan di susunan teks dulu, karena maskot ≥35% terlihat dan memicu IntersectionObserver.
- Sistem kontak sudah lengkap di kode (baris 700 dan 809–830). Tinggal diisi, dan teks "Mau dikabari…" (baris 543) muncul otomatis.
- Penanda anatomi: penandanya ada di baris 838–848 (hanya `mouseenter`/`mouseleave`), dan animasi `ring` di baris 264 berulang `infinite`.
- Glow ada di baris 148 (`.hero-art::before`, alpha .34) dan 260 (`.anatomy .stage`, alpha .22).

Diukur di Sesi 2 (`impeccable detect` 1280×800 dan 390×844, satu elemen diubah per percobaan):

| Elemen | Alpha | Temuan detector |
| --- | --- | --- |
| `.hero-art::before` (glow di belakang maskot hero) | .34 | tidak ada. Bukan sumber temuan apa pun |
| `.mk-flash` (kilat sesaat saat maskot tampil penuh di perkenalan) | .7 / .6 / .5 | `radial-halo` / tidak ada / tidak ada |
| `.anatomy .stage` | .22 / .18 / .15 / .12 | `radial-spotlight-glow` + `ai-color-palette` / `ai-color-palette` / `ai-color-palette` / tidak ada |

Jadi `radial-halo` berasal dari `.mk-flash`, bukan dari glow di baris 148 seperti dugaan audit.

## Fase

### Fase 0: Alat verifikasi (dibuat merah dulu)
Terverifikasi bila: skrip **gagal** terhadap situs sekarang di cek hero HP, anatomi, glow dan kontak, dan **lulus** di cek regresi desktop.
File: `cek/verify-p2.js`.

#### Langkah 0.1: Tulis `verify-p2.js` (Ukuran: S)
- Kriteria terima:
  - **Hero HP** di iPhone 13, Pixel 7 dan 360×640: tagline dan tombol "Kenalan dulu" seluruhnya di layar pertama. Kotak gelembung tidak bersinggungan dengan kotak tombol mana pun, dan tidak keluar layar. Tidak ada scroll horizontal. **Desktop 1280:** posisi elemen hero sama dengan sebelumnya (selisih ≤2px).
  - **Anatomi:** saat digulir di iPhone, tepat satu item `.on` ketika item melewati tengah layar, dan penanda dengan nomor yang sama ikut menyala. Animasi `ring` berulang 2 kali, bukan `infinite`. Di mode `calm` tidak ada animasi `ring`.
  - **Glow dan kontak:** `impeccable detect` tidak lagi melaporkan `radial-halo` atau `radial-spotlight-glow`. Setiap saluran yang diisi tampil sebagai tombol dengan tautan benar (`wa.me/<angka>?text=…`, `instagram.com/<akun>`, `mailto:`), tautan http memakai `target=_blank rel=noopener`, dan ring fokusnya gelap di bagian lime.
- Perintah verifikasi: `node cek/verify-p2.js https://helonoia.com/` (harus merah, kecuali cek desktop)
- File: `cek/verify-p2.js`
- Titik uji: halaman yang dirender di Chromium
- Blocked by: none

### Fase 1: Hero HP (risiko tertinggi)
Terverifikasi bila: cek hero HP lulus di tiga ukuran, dan desktop tidak berubah.
File: `HTML/index.html`

#### Langkah 1.1: Susunan teks dulu di layar ≤900px (Ukuran: S)
- Kriteria terima:
  - Di `@media (max-width:900px)` (baris 156–160), `.hero-art` tidak lagi `order:-1`, sehingga maskot tampil setelah tombol. Lebar maksimum maskot disesuaikan (titik awal yang sudah diuji: 340px), dan jarak atas h1 dirapikan.
  - Gelembung `.mk-bubble` di container kecil (baris 176–178) dipindah agar tidak menimpa tombol di ketiga ukuran, misalnya ke dalam batas atas panggung maskot. Gelembung tetap terbaca utuh dan tidak lebih sempit dari sekarang.
  - Tombol "Diamkan monster" dari PR 1 tetap di baris petunjuk di bawah maskot. Desktop ≥901px tidak berubah.
- Perintah verifikasi: `python3 -m http.server 8080 -d HTML` lalu `node cek/verify-p2.js http://localhost:8080/`
- File: `HTML/index.html` (CSS)
- Titik uji: iPhone 13, Pixel 7, 360×640, desktop 1280
- Blocked by: 0.1

### Fase 2: Anatomi, glow, kontak
Terverifikasi bila: cek anatomi, glow dan kontak di `verify-p2.js` lulus.

#### Langkah 2.1: Penanda anatomi menyala saat item di tengah layar (Ukuran: S)
- Kriteria terima:
  - IntersectionObserver dengan pita tengah (mis. `rootMargin: "-45% 0px -45% 0px"`) menyalakan tepat satu item dan penandanya. Hover mouse di desktop tetap menyalakan item yang disorot, dan saat mouse pergi kembali ke item yang di tengah.
  - `.mark.on .ring` (baris 264) berdenyut 2 kali lalu diam. Di `.calm` tanpa denyut, tapi penanda tetap tampak menyala.
  - Tidak ada tab stop baru, dan perilaku tanpa JS tidak berubah.
- Perintah verifikasi: `node cek/verify-p2.js http://localhost:8080/`
- File: `HTML/index.html` (CSS baris 261–266, skrip baris 837–848)
- Titik uji: iPhone 13 dengan menggulir, desktop dengan hover, mode reduce
- Blocked by: 0.1

#### Langkah 2.2: Redam glow di belakang maskot (Ukuran: XS)
- Kriteria terima:
  - Alpha glow di baris 148 dan 260 diturunkan bertahap sampai `impeccable detect` di 1280 dan 390 tidak lagi melaporkan `radial-halo` dan `radial-spotlight-glow`.
  - Kalau detector baru diam ketika glow sudah tak terlihat berarti, glow itu dihapus saja.
  - Tidak ada warna atau elemen baru.
- Perintah verifikasi: `impeccable detect --json http://localhost:8080/` dan `impeccable detect --json --viewport 390x844 http://localhost:8080/`
- File: `HTML/index.html` (CSS)
- Titik uji: detector dan screenshot desktop serta HP
- Blocked by: 0.1

#### Langkah 2.3: Isi kontak (Ukuran: XS)
- Kriteria terima:
  - `KONTAK` (baris 700) diisi dari bagian "Data dari pemilik". Saluran kosong dilewati.
  - Teks "Mau dikabari…" tampil, dan teks pengganti tersembunyi. Copy-nya tidak diubah.
  - Ring fokus tombol kontak gelap di bagian lime (dari PR 1).
- Perintah verifikasi: `node cek/verify-p2.js http://localhost:8080/`
- File: `HTML/index.html` (baris 700)
- Titik uji: desktop dan iPhone 13, Tab ke tombol kontak
- Blocked by: 0.1

### Fase 3: Dokumen dan PR
Terverifikasi bila: PR 2 terbuka dengan base sesuai aturan di "Rangkaian rencana", berisi screenshot sebelum dan sesudah (hero HP, anatomi) dan hasil cek.

#### Langkah 3.1: README, file rencana, PR (Ukuran: S)
- Kriteria terima:
  - README diperbarui: susunan hero di HP, perilaku penanda anatomi, dan kontak sudah diisi. Baris tabel untuk file rencana ditambahkan. Tabel Progres diperbarui.
  - `verify-p2.js` dan `verify-p1.js` hijau di server lokal, karena PR 1 tidak boleh rusak.
  - Branch berisi `HTML/index.html`, `README.md`, file rencana ini dan `cek/verify-p2.js`.
  - PR dibuka dengan base sesuai aturan di "Rangkaian rencana". Bila stacked, deskripsi PR mencatat urutan merge (PR 1 dulu).
- Perintah verifikasi: `node cek/verify-p2.js http://localhost:8080/ && node cek/verify-p1.js http://localhost:8080/`
- File: `README.md`, `RENCANA-PERBAIKAN-P2-P3.md`, `cek/verify-p2.js`
- Titik uji: server lokal
- Blocked by: 1.1, 2.1, 2.2, 2.3

#### Langkah 3.2: Tutup sesi (Ukuran: XS)
- Kriteria terima:
  - Tabel Progres terisi: status tiap fase, nama branch, base PR, link PR, dan hasil `verify-p2.js` serta `verify-p1.js`.
  - Perubahan itu di-commit dan di-push ke branch PR 2.
  - File rencana yang sudah diperbarui dikirim ke pemilik dengan ringkasan singkat: link PR, apa yang perlu ditinjau, dan bahwa sesi berikutnya memakai `RENCANA-KARTU-SIFAT.md`.
- Perintah verifikasi: `git status` bersih dan `git log origin/<branch> -1` sama dengan commit lokal
- File: `RENCANA-PERBAIKAN-P2-P3.md`
- Titik uji: tidak ada (dokumen)
- Blocked by: 3.1

### Fase 4: Setelah pemilik merge
Dikerjakan di awal Sesi 3 bila PR 2 sudah di-merge dan tayang. Bila belum, Sesi 3 mencatatnya sebagai tertunda.

#### Langkah 4.1: Verifikasi live (Ukuran: XS)
- Kriteria terima: `node cek/verify-p2.js https://helonoia.com/` hijau. Hasil `$impeccable audit helonoia.com` untuk Responsif = 4 dan Integritas tidak turun.
- Blocked by: merge PR 1 dan PR 2 oleh pemilik

## Log keputusan

| Keputusan | Pilihan | Alasan |
| --- | --- | --- |
| Hero di HP | Teks dulu, maskot mengintip (gate, 4 Des) | Satu-satunya susunan yang memasukkan tombol ke layar pertama iPhone 13 (diuji) |
| Penanda anatomi | Menyala saat item di tengah layar (gate, 4 Des) | Jalan di HP, keyboard dan mouse tanpa tab stop baru |
| Kontak | WhatsApp, Instagram, email (gate, 4 Des) | Pilihan pemilik. Nilainya dari bagian "Data dari pemilik" |
| Glow | Diredam sampai detector diam, dihapus bila perlu | Keputusan berbasis ukuran, bukan selera. Tidak ditanyakan |
| Susunan PR | Basis `main` bila PR 1 sudah di-merge, kalau belum stacked di atas branch PR 1 | Memakai `calm` dan warna fokus dari PR 1. Sesi ini tidak perlu menunggu merge |
| Pembagian sesi | Satu sesi per PR (permintaan pemilik, 4 Des) | Tiap sesi fokus pada satu perbaikan. Branch, link PR di tabel Progres dan skrip `cek/` menyambungkan antarsesi |
| Denyut penanda | 2 kali lalu diam | Gerakan otomatis di bawah 5 detik (WCAG 2.2.2) |
| `cek/verify-p1.js` tidak ada di repo (Sesi 2) | Ditulis ulang dari kriteria `RENCANA-AKSESIBILITAS-P1.md`, lalu di-commit di `cek/` | Sesi 1 menyimpannya di luar repo. Sesi 2 sempat berhenti, lalu pemilik meminta lanjut karena PR 1 sudah di-merge dan Fase 4-nya selesai (4 Des). Skrip baru: 44/44 hijau di live sebelum perubahan apa pun |
| Transisi pupil di cek gerak `verify-p1.js` | Dikecualikan | Chromium mengirim `pointermove` mouse sintetis di (0,0) saat halaman dimuat, dan mata mengikutinya. Mata yang mengikuti kursor memang diizinkan (P1 Langkah 1.2). Lirikan otomatis tetap diuji lewat cek "pupil diam 6 dtk" |
| Posisi gelembung di HP (Langkah 1.1) | `top:-2%; right:-2%; max-width:46%`, hanya di ≤900px | Pola yang sama dengan desktop (gelembung di kanan atas, sedikit menimpa ujung tanduk kanan). Jarak ke tombol ±16px di ketiga ukuran. Lebar 151–156px, tidak lebih sempit dari sebelumnya (134–155px) |
| Lebar maskot hero di ≤900px | 340px | Titik awal yang sudah diuji. Maskot terlihat 43% (iPhone 13), 100% (Pixel 7), 39% (360×640), jadi perkenalannya mulai tanpa menggulir |
| Padding tombol hero di ≤380px | 24px menjadi 20px | Tanpa ini, di 360×640 tombol turun jadi dua baris dan maskot hanya 23% terlihat. Itu di bawah ambang perkenalan (35%), sehingga yang mengintip hanya ruang kosong. Tinggi tombol tetap 52px |
| Jarak h1 hero di ≤900px | `margin:16px 0 18px` (sebelumnya `22px 0 22px`) | Salam dan logo jadi satu kelompok di bawah header |
| Pemicu sorot mouse di anatomi | `pointerenter`/`pointerleave` khusus `pointerType` mouse | Ketukan jari tidak "mengunci" item, sehingga di HP item tetap mengikuti guliran |
| Sorotan kartu anatomi saat ada JS | Hanya dari kelas `.on`. `:hover` CSS dipakai hanya tanpa JS (`html:not(.js)`) | Di HP, `:hover` menempel pada kartu yang diketuk, jadi setelah digulir dua kartu bisa tersorot. Chromium headless tidak menirunya, jadi `verify-p2.js` memaksa `:hover` lewat CDP (merah sebelum perbaikan, hijau sesudah). Tanpa JS, hover tetap menyorot (ada ceknya) |
| Cincin penanda setelah berdenyut | Tetap terlihat (opacity .9), sama seperti mode tenang | Penanda tetap tampak menyala setelah denyut berhenti |
| Glow yang diredam (Langkah 2.2) | `.anatomy .stage` .22 menjadi .12, `.mk-flash` .7 menjadi .5. `.hero-art::before` tidak diubah | Berbasis ukuran (lihat tabel di "Fakta"). .12 adalah titik detector diam total untuk panggung anatomi, termasuk `ai-color-palette`. .5 memberi ruang di bawah ambang kilat (.6). Glow hero tidak ditandai detector, jadi dibiarkan. Tidak ada warna atau elemen baru |

## Belum ditentukan

- Langkah 1.1: posisi akhir gelembung ditentukan dengan mengukur di tiga ukuran HP, bukan dengan bertanya. **Selesai di Sesi 2** (lihat log keputusan).
- **Untuk pemilik (opsional):** glow di belakang maskot hero (`.hero-art::before`, alpha .34) tidak ditandai detector, jadi tidak diubah. Bila tetap ingin diredam, cukup turunkan satu angka itu.
- **Untuk pemilik (catatan):** di HP, panggung anatomi ada di atas daftar. Saat sebuah bagian ada di tengah layar, kartunya menyala, tapi penanda di gambar sudah tergulir ke luar layar. Membuat gambar menempel (sticky) di HP adalah perubahan tata letak terpisah dan tidak dikerjakan di sini.
- **Untuk pemilik (catatan):** di layar 320×568 (iPhone SE generasi pertama), tagline dan tombol tetap di layar pertama, tapi maskot baru memulai perkenalan saat digulir. Ukuran ini di luar kriteria.

## Selalu / Tidak pernah

- **Selalu:**
  - Desktop ≥901px tidak berubah.
  - Animasi hanya `transform`/`opacity` pada lapisan terpisah (aturan README).
  - Semua gerakan baru menghormati `calm`.
  - Copy dan warna tidak berubah.
- **Tidak pernah:**
  - Mengerjakan kartu Sifat (itu PR 3).
  - Menambah `package.json` atau build tooling (skrip di `cek/` boleh).
  - Menyentuh `deploy.yml`.
  - Deploy selain lewat merge PR.

## Progres

| Fase | Status |
| --- | --- |
| 0. Alat verifikasi | selesai. `cek/verify-p2.js` di live sebelum perubahan: 44/63, merah di hero HP (tiga ukuran), anatomi dan glow, hijau di regresi desktop. Cek kontak juga hijau di live karena `KONTAK` kosong di kedua sisi. `cek/verify-p1.js` (ditulis ulang): 44/44 di live |
| 1. Hero HP | selesai. Tombol "Kenalan dulu" bawahnya di 466 (iPhone 13, tinggi layar 664), 443 (Pixel 7, 839), 461 (360×640, 640) |
| 2. Anatomi, glow, kontak | selesai. Anatomi dan glow selesai. Kontak dilewati (pilihan pemilik) |
| 3. Dokumen dan PR | selesai, PR dibuka |
| 4. Verifikasi live | selesai di Sesi 2 (pemilik meminta setelah merge). `verify-p2.js` 63/63 dan `verify-p1.js` 44/44 di live. Audit ulang: Responsif 4 dan Integritas 3, tidak turun (lihat di bawah) |

- Prasyarat PR 1: sudah di-merge (felicidad126/helonoia#15, ditambah #16 dan #17 untuk progres) dan tayang. Fase 4 rencana P1 sudah dikerjakan Sesi 1 (41/41 di live, Aksesibilitas 4, cek HP Android oleh pemilik), jadi Sesi 2 tidak mengulanginya.
- Branch: `claude/nice-mayer-w1klkh`
- Base PR: `main` (PR 1 sudah di-merge, jadi tidak ditumpuk)
- PR: [felicidad126/helonoia#18](https://github.com/felicidad126/helonoia/pull/18) (base `main`)
- Hasil verifikasi lokal: `node cek/verify-p2.js http://localhost:8080/` **63/63 lulus**. `node cek/verify-p1.js http://localhost:8080/` **44/44 lulus** (PR 1 tidak rusak).
- Hasil verifikasi live (4 Des, setelah merge `6ca4699` dan deploy sukses; HTML live identik dengan `main`):
  - `node cek/verify-p2.js https://helonoia.com/`: **63/63 lulus** (sebelum perubahan 44/63).
  - `node cek/verify-p1.js https://helonoia.com/`: **44/44 lulus**.
  - `impeccable detect` di live: 6 temuan per viewport (1280 dan 390), sebelumnya 9. `radial-halo`, `radial-spotlight-glow` dan `ai-color-palette` hilang, dan tidak ada temuan baru. Sisanya: `icon-tile-stack` ×4 (kartu Sifat, PR 3), `overused-font` (Plus Jakarta Sans, pilihan brand), `bounce-easing` (pantulan gelembung yang disengaja, diganti fade di mode tenang).
  - `$impeccable audit helonoia.com` (penilaian Sesi 2): Aksesibilitas 4, Performa 3, Theming 3, **Responsif 4**, **Integritas 3**, total 17/20. Rincian per dimensi audit 3 Des tidak tersimpan, jadi "Integritas tidak turun" dinilai dari detector (9 menjadi 6 temuan, tidak ada yang baru). Responsif: tanpa scroll horizontal dari 320 sampai 1920px, dan semua target sentuh ≥24px (WCAG 2.5.8). Tombol "Diamkan monster" setinggi 28px masih di bawah 44px (P3).
  - Temuan yang masih terbuka: kartu Sifat (P2, PR 3), kontak kosong (P2, menunggu data pemilik), area sentuh "Diamkan monster" dan Google Fonts yang memblokir render (P3).
  - Tindak lanjut setelah PR 3 tayang (4 Des): `icon-tile-stack` hilang, detector tinggal `bounce-easing` dan `overused-font` (keduanya disengaja), Integritas jadi 4. `verify-p2.js` 63/63 dan `verify-p1.js` 44/44 tetap hijau. Rincian di `RENCANA-KARTU-SIFAT.md`. Temuan terbuka tinggal kontak kosong dan dua P3.
  - Dua P3 terakhir dikerjakan (4 Des, PR terpisah): tombol "Diamkan monster" area sentuhnya 28px menjadi 45px lewat `::after` tak terlihat (tata letak tidak berubah), dan CSS Google Fonts dimuat tanpa memblokir render (`preload` + `onload`, dengan `<noscript>` cadangan). Paint pertama saat CSS font tertahan 4 dtk: 4204ms menjadi 80ms, CLS tetap 0. `cek/verify-sisa.js` 8/8 (sebelumnya 3/8). Temuan terbuka tinggal kontak kosong.
  - Verifikasi live dua P3 (4 Des, setelah PR [felicidad126/helonoia#22](https://github.com/felicidad126/helonoia/pull/22) tayang, deploy `eef8d14`): `node cek/verify-sisa.js https://helonoia.com/` **8/8 lulus**, dari dua tempat (sesi Claude dan server pemilik). Area sentuh tombol 45px di desktop dan iPhone 13. Paint pertama saat CSS font tertahan 4 dtk: 404ms (sesi Claude), 124ms (server pemilik). Angka 80ms di atas adalah hasil lokal.
  - Kontak diisi (5 Des, atas permintaan pemilik): `KONTAK` di `HTML/index.html` berisi WhatsApp `62812900433` (pemilik memberi `0812900433`, 0 diganti kode negara 62 karena tautan `wa.me` butuh kode negara), Instagram `helonoia`, dan email `mimin@helonoia.com`. `node cek/verify-p2.js http://localhost:8080/` **81/81 lulus** (cek kontak kini ikut menguji tiga tautan di desktop dan iPhone 13). Tidak ada temuan terbuka tersisa.
