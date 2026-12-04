# Rencana: kartu "Empat kebiasaan kami" yang khas Helonoia

Sumber: audit `$impeccable audit` terhadap https://helonoia.com/ (3 Desember 2026), temuan P2 "Bagian Sifat memakai pola kartu fitur generik" (detector `icon-tile-stack` ×4).
Status: **gate sudah dijawab (4 Des 2026).** Rencana ini punya **satu titik berhenti yang disengaja**: pemilik memilih arah desain di Langkah 1.2. Belum ada kode yang diubah.

## Rangkaian rencana: satu sesi per PR

Tiap perbaikan dikerjakan di sesinya sendiri (permintaan pemilik, 4 Des). Satu sesi mengerjakan satu file rencana dan menghasilkan satu PR.

| Sesi | File rencana | PR | Mulai dari |
| --- | --- | --- | --- |
| 1 | `RENCANA-AKSESIBILITAS-P1.md` | PR 1: gerak dan fokus | `main` |
| 2 | `RENCANA-PERBAIKAN-P2-P3.md` | PR 2: hero HP, kontak, anatomi, glow | `main` bila PR 1 sudah di-merge. Kalau belum, branch PR 1 |
| **3 (file ini)** | `RENCANA-KARTU-SIFAT.md` | PR 3: kartu Sifat | `main` bila PR 2 sudah di-merge. Kalau belum, branch PR 2 |

Basis PR 3:

- **PR 2 sudah di-merge:** mulai dari `main` terbaru, lalu buka PR ke `main`.
- **PR 2 belum di-merge:** mulai dari branch PR 2, lalu buka PR dengan base = branch PR 2 (stacked). Branch PR 2 sudah memuat PR 1. Setelah PR 2 masuk `main`, base PR 3 dialihkan ke `main`.

Urutan merge: PR 1, PR 2, lalu PR 3. PR ini dipisah karena mengubah tampilan, dan pemilik sebaiknya melihatnya sebelum tayang. Sesi-sesi ini tersambung lewat tabel Progres di tiap file rencana (branch, link PR, hasil verifikasi) dan skrip verifikasi yang di-commit di `cek/`.

## Sesi 3: cara memulai

- **Repo:** `felicidad126/helonoia`.
- **Akses:** sesi perlu akses **push** untuk branch dan PR. Pastikan repo ini dipilih dengan akses tulis saat membuat sesi.
- **Cari PR 2:** lihat tabel Progres di `RENCANA-PERBAIKAN-P2-P3.md` (ada di branch PR 2, atau di `main` bila sudah di-merge), atau daftar PR: `gh pr list --repo felicidad126/helonoia --state all`.
- **Tentukan basis** sesuai aturan di "Rangkaian rencana". Prasyarat: `cek/verify-p1.js` dan `cek/verify-p2.js` ada dan hijau di server lokal dari basis itu. Bila tidak, PR sebelumnya belum selesai. Berhenti dan beri tahu pemilik.
- **Langkah pertama:** bila PR 2 sudah di-merge dan tayang, kerjakan Fase 4 rencana P2-P3: `node cek/verify-p2.js https://helonoia.com/` lalu `$impeccable audit helonoia.com`. Catat hasilnya di tabel Progres `RENCANA-PERBAIKAN-P2-P3.md`. Bila Fase 4 rencana P1 masih tertunda dan PR 1 sudah tayang, kerjakan juga. Perubahan itu ikut di-commit di PR 3. Bila belum di-merge, catat sebagai tertunda.
- **Nomor baris:** nomor baris di rencana ini diambil dari `main` di `c31ddf2`. Setelah PR 1 dan PR 2, nomornya bergeser. Cari ulang lewat selektor `.sifat`, `.traits`, `.trait` dan `article.trait`.
- **File ini:** letakkan di root repo dan commit di branch PR 3, bersama `cek/verify-sifat.js`.
- **Status:** gate sudah dijawab ("siapkan 2–3 arah dulu"). Menyerahkan rencana ini berarti Fase 0–1 disetujui. Fase 2 baru dimulai setelah pemilik memilih arah.
- **Titik berhenti:** Langkah 1.2 terjadi di sesi yang sama. Sesi menunggu balasan pemilik di percakapan ini, lalu lanjut ke Fase 2. Tidak perlu sesi baru.
- **Alat:** skill `impeccable` (environment Valk99). Baca `reference/bolder.md` untuk Fase 1, dan `reference/craft-floor.md` tepat sebelum mengedit UI. Playwright dan Chromium sudah ada di container.
- **Akhir sesi:** Langkah 3.2. Fase 4 rencana ini tidak punya sesi lanjutan, lihat catatan di Fase 4.

## Fakta yang sudah dicek

- Bagian ini ada di `HTML/index.html`: CSS di baris 276–286 (`.sifat`, `.traits`, `.trait`, `.trait .ic`) dan markup di baris 486–514 (empat `article.trait`).
- Polanya sekarang: grid 2×2 kartu putih di latar paper, ikon 32px dalam kotak bulat 60px di atas h3, paragraf pendek, dan efek naik saat hover. Detector menandai keempatnya (`icon-tile-stack`).
- Ikon aslinya ada di `helonoia/ikon/*.svg`: grid 32×32, garis 2.4, `currentColor`.
- Copy-nya sudah kuat dan khas ("Halaman ini sudah kami baca ulang tiga kali…"). **Yang diubah hanya bentuk, bukan isi.**
- Bahasa visual khas halaman yang bisa dipinjam: penanda bulat lime bernomor (bagian anatomi), kartu "=" ungu (bagian arti nama), dan kartu bergaris putus "Berikutnya" (bagian karya).

## Fase

### Fase 0: Riset dan alat verifikasi
Terverifikasi bila: `verify-sifat.js` **gagal** terhadap situs sekarang (detector melaporkan `icon-tile-stack`) dan screenshot "sebelum" sudah diambil.

#### Langkah 0.1: Tulis `verify-sifat.js` dan ambil screenshot sebelum (Ukuran: XS)
- Kriteria terima:
  - `impeccable detect` di 1280 dan 390 tidak melaporkan `icon-tile-stack` atau temuan baru apa pun di bagian Sifat.
  - Keempat judul dan paragraf tetap ada dengan teks yang sama persis. Kontras semua teks ≥4,5:1. Tidak ada scroll horizontal di 320–1280.
  - Di mode `calm` (PR 1) tidak ada efek gerak di bagian ini.
- Perintah verifikasi: `node cek/verify-sifat.js https://helonoia.com/` (harus merah)
- File: `cek/verify-sifat.js`
- Titik uji: halaman yang dirender di Chromium
- Blocked by: none

### Fase 1: Arah desain (berhenti untuk pilihan pemilik)
Terverifikasi bila: pemilik sudah memilih satu arah.

#### Langkah 1.1: Buat 2–3 arah sebagai varian sementara (Ukuran: S)
- Kriteria terima:
  - 2–3 varian **yang benar-benar berbeda bentuknya** (bukan variasi warna), masing-masing lolos detector dan aturan di Selalu/Tidak pernah.
  - Masing-masing punya screenshot desktop 1280 dan HP 390, disandingkan, dengan satu kalimat penjelasan per arah.
  - Varian dibuat di salinan lokal dan **tidak** di-commit ke branch PR.
- Titik awal, tidak mengikat (keputusan akhir mengikuti `reference/bolder.md`):
  - **A. Cap lime bernomor:** empat kebiasaan sebagai daftar bernomor dengan cap bulat lime, sambungan dengan bagian anatomi.
  - **B. Satu lembar catatan:** satu kartu paper besar berisi empat baris, ikon sejajar judul di kiri, dan garis pemisah tipis.
  - **C. Ikon sebagai ilustrasi:** ikon garis dibuat besar di sudut kartu tanpa kotak, sehingga kartu terasa bergambar, bukan templat.
- Perintah verifikasi: `node cek/verify-sifat.js http://localhost:8080/` untuk tiap varian
- File: salinan lokal `HTML/index.html` (tidak di-commit)
- Titik uji: detector dan screenshot
- Blocked by: 0.1

#### Langkah 1.2: Pemilik memilih arah (titik berhenti yang direncanakan)
- Sesi mengirim gambar perbandingan dan meminta pemilik memilih satu arah (boleh dengan catatan kecil). Ini satu-satunya pertanyaan di tengah rencana, dan sudah direncanakan sejak awal.
- Blocked by: 1.1

### Fase 2: Bangun arah yang dipilih
Terverifikasi bila: `verify-sifat.js` hijau di server lokal, dan screenshot sesudah cocok dengan arah yang dipilih.

#### Langkah 2.1: Terapkan arah pilihan (Ukuran: S)
- Kriteria terima:
  - Arah pilihan diterapkan di CSS baris 276–286 dan markup baris 486–514, dengan catatan pemilik diikuti.
  - Ikon tetap dari `helonoia/ikon/`. Copy tidak berubah satu huruf pun.
  - `verify-sifat.js`, `verify-p1.js` dan `verify-p2.js` hijau.
- Perintah verifikasi: `node cek/verify-sifat.js http://localhost:8080/ && node cek/verify-p1.js http://localhost:8080/ && node cek/verify-p2.js http://localhost:8080/`
- File: `HTML/index.html`
- Titik uji: desktop 1280, iPhone 13, 320px, mode reduce
- Blocked by: 1.2

### Fase 3: Dokumen dan PR
#### Langkah 3.1: README, file rencana, PR (Ukuran: XS)
- Kriteria terima:
  - Bagian "Ikon kebiasaan" di README menyebut bentuk baru bila perlu, dan baris tabel untuk file rencana ditambahkan.
  - Branch berisi `HTML/index.html`, `README.md`, file rencana ini dan `cek/verify-sifat.js`.
  - PR dibuka dengan base sesuai aturan di "Rangkaian rencana", berisi screenshot sebelum dan sesudah. Bila stacked, deskripsi PR mencatat urutan merge.
- File: `README.md`, `RENCANA-KARTU-SIFAT.md`, `cek/verify-sifat.js`
- Blocked by: 2.1

#### Langkah 3.2: Tutup sesi (Ukuran: XS)
- Kriteria terima:
  - Tabel Progres terisi: status tiap fase, arah yang dipilih pemilik, nama branch, base PR, link PR, dan hasil `verify-sifat.js`, `verify-p1.js` serta `verify-p2.js`.
  - Perubahan itu di-commit dan di-push ke branch PR 3.
  - File rencana yang sudah diperbarui dikirim ke pemilik dengan ringkasan singkat: link PR, apa yang perlu ditinjau, dan perintah verifikasi live untuk setelah merge (Fase 4).
- Perintah verifikasi: `git status` bersih dan `git log origin/<branch> -1` sama dengan commit lokal
- File: `RENCANA-KARTU-SIFAT.md`
- Titik uji: tidak ada (dokumen)
- Blocked by: 3.1

### Fase 4: Setelah pemilik merge
Tidak ada sesi lanjutan setelah PR 3. Setelah PR 1–3 di-merge, buka satu sesi singkat dengan file ini dan minta Fase 4 dikerjakan. Sesi itu juga menjalankan Fase 4 rencana P1 dan P2-P3 yang masih tertunda.

#### Langkah 4.1: Verifikasi live (Ukuran: XS)
- Kriteria terima: `node cek/verify-sifat.js https://helonoia.com/` hijau, dan skor Integritas di `$impeccable audit helonoia.com` = 4.
- Blocked by: merge PR 1–3 oleh pemilik

## Log keputusan

| Keputusan | Pilihan | Alasan |
| --- | --- | --- |
| Cara mengerjakan | Siapkan 2–3 arah, pemilik memilih (gate, 4 Des) | Perubahan tampilan adalah soal selera pemilik |
| PR terpisah | Basis `main` bila PR 2 sudah di-merge, kalau belum stacked di atas branch PR 2 | Bisa ditinjau dan ditunda tanpa menahan perbaikan aksesibilitas dan tata letak |
| Pembagian sesi | Satu sesi per PR (permintaan pemilik, 4 Des) | Tiap sesi fokus pada satu perbaikan. Branch, link PR di tabel Progres dan skrip `cek/` menyambungkan antarsesi |
| Varian sementara | Tidak di-commit | PR hanya berisi arah yang dipilih |

## Belum ditentukan

- Fase 2: bentuk akhirnya bergantung pada pilihan pemilik di Langkah 1.2. Ini memang sengaja dibiarkan terbuka.

## Selalu / Tidak pernah

- **Selalu:**
  - Copy, ikon, palet (token di `:root`) dan font tetap sama.
  - Animasi hanya `transform`/`opacity`, dan menghormati `calm`.
  - Latar paper bagian ini tetap ada.
- **Tidak pernah:**
  - Kotak ikon di atas judul.
  - Warna, font, atau gambar baru.
  - Mengubah bagian lain halaman.
  - Menambah `package.json` atau build tooling (skrip di `cek/` boleh).
  - Deploy selain lewat merge PR.

## Progres

| Fase | Status |
| --- | --- |
| 0. Riset dan alat verifikasi | selesai. `cek/verify-sifat.js` di live sebelum perubahan: 25/29, merah hanya di detector (`icon-tile-stack` ×4 di 1280 dan 390) |
| 1. Arah desain (pilihan pemilik) | selesai. Tiga varian (A cap lime bernomor, B satu lembar catatan, C ikon sebagai ilustrasi) lolos detector. Pemilik memilih C |
| 2. Bangun arah pilihan | selesai. Hanya CSS `.traits`/`.trait` yang berubah, markup dan copy tidak disentuh |
| 3. Dokumen dan PR | selesai, PR dibuka |
| 4. Verifikasi live | selesai (4 Des 2026), lihat di bawah |

- Arah pilihan pemilik: **C. Ikon sebagai ilustrasi.** Empat kartu berukuran tidak sama (7/5 lalu 5/7 kolom di desktop, satu kolom di HP). Ikon dari `helonoia/ikon/` dibuat besar dan terpotong di sudut kartu, tanpa kotak ikon. Kartu 2 memakai `--deep`, kartu 4 memakai `--bg` dengan ikon lime. Tanpa warna, font, atau gambar baru.
- Branch: `claude/sweet-noether-2s2k97`
- Base PR: `main` (PR 1 dan PR 2 sudah di-merge)
- PR: [felicidad126/helonoia#20](https://github.com/felicidad126/helonoia/pull/20) (base `main`)
- Hasil verifikasi lokal: `node cek/verify-sifat.js http://localhost:8080/` **29/29 lulus**. `verify-p1.js` **44/44 lulus**. `verify-p2.js` **63/63 lulus**.
- Merge: PR 3 di-merge oleh pemilik (4 Des 2026, 10:41 UTC), deploy `Deploy helonoia.com` sukses di `1669594`.
- Hasil verifikasi live (helonoia.com, setelah deploy): `verify-sifat.js` **29/29**, `verify-p1.js` **44/44**, `verify-p2.js` **63/63**.
- `impeccable detect` di live (1280 dan 390): `icon-tile-stack` hilang. Sisa 2 temuan, keduanya dinilai disengaja dan tidak diubah: `bounce-easing` pada `p.mk-bubble` (gelembung bicara monster, overshoot kecil 0,3 dtk, mode calm memakai ease-out) dan `overused-font` pada Plus Jakarta Sans (font teks pilihan merek).
- Skor Integritas Implementasi: **4** (koheren dan disengaja, dengan dua catatan di atas). Dimensi audit lain tidak dihitung ulang sesi ini.
- Fase 4 rencana P2-P3 (verifikasi live PR 2) belum dikerjakan di sesi ini. Dikerjakan bersama Fase 4 rencana ini setelah PR 3 di-merge.
- Catatan: cek "tanpa transform aktif" di `verify-sifat.js` sengaja mengabaikan elemen SVG (atribut `rotate(-90)` bawaan ikon) dan elemen yang terpotong `overflow:hidden` pada cek scroll horizontal (ikon besar C memang terpotong).
