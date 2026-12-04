# Rencana: perbaikan aksesibilitas P1 di helonoia.com

Sumber: audit `$impeccable audit` terhadap https://helonoia.com/ (3 Desember 2026, skor 16/20).
Status: **Semua fase selesai (4 Des 2026). PR #15 di-merge dan tayang, verifikasi live lulus, dan cek di HP Android dengan mode hemat baterai sudah dikonfirmasi pemilik.**

Dua temuan P1 yang dikerjakan:

1. **Gerak.** Setelan "kurangi gerakan" (`prefers-reduced-motion`) diabaikan, dan gerakan otomatis maskot tidak pernah berhenti (WCAG 2.2.2, 2.3.3).
2. **Fokus.** Ring fokus lime tidak terlihat di bagian berlatar lime (1,00:1) dan paper (1,05:1) (WCAG 2.4.7, 1.4.11).

## Melanjutkan di sesi baru

- **Repo:** `felicidad126/helonoia`, basis `main` di commit `c31ddf2`. Kalau `main` sudah bergerak, cek dulu apakah `HTML/index.html` berubah. Bila berubah, nomor baris di rencana ini perlu dicocokkan ulang.
- **Akses:** sesi perlu akses **push** ke repo untuk membuat branch dan PR (Langkah 3.2).
- **Status:** ketiga gate sudah dijawab. Menyerahkan rencana ini ke sesi baru untuk dikerjakan berarti rencananya disetujui. Mulai dari Fase 0.
- **Alat:** skill `impeccable` terpasang otomatis di environment Valk99 (untuk `impeccable detect` dan audit ulang). Playwright dan Chromium sudah tersedia di container.

## Latar: keputusan lama yang bertabrakan

Commit `f5f028e` (15 Nov 2026) **sengaja menghapus** dukungan reduced-motion. Alasannya: banyak HP Android menyalakan setelan itu lewat mode hemat baterai atau opsi pengembang, sehingga halaman tampak diam di Android padahal di iPhone animasinya jalan. README mencatatnya: *"Animasi selalu jalan penuh, termasuk di HP yang setelan animasinya dimatikan."*

Rencana ini tidak membalik keputusan itu diam-diam. Gate 1 memberi jalan tengah, sehingga keduanya bisa dipenuhi: halaman tetap hidup di Android hemat baterai, tapi tidak ada gerakan yang memicu pusing bagi yang memintanya.

## Fakta yang sudah dicek

- `HTML/index.html` di `main` (commit `c31ddf2`) **identik** dengan yang disajikan helonoia.com.
- Merge ke `main` yang mengubah `HTML/**` langsung men-deploy lewat `.github/workflows/deploy.yml` (rsync ke server aaPanel).
- Semua perubahan ada di satu file, `HTML/index.html`, ditambah README dan file rencana ini. Repo tidak punya test, build, atau `package.json`.
- Kontras warna fokus yang diusulkan: night di atas lime 16,87:1; deep di atas paper 5,27:1; lime di atas latar gelap 15,45 sampai 16,27:1. Semuanya di atas 3:1.
- Aturan README yang harus tetap dijaga: animasi maskot hanya mengubah `transform` atau `opacity` lapisan terpisah, tidak pernah elemen di dalam SVG yang memuat gambar.

## Fase

### Fase 0: Alat verifikasi (dibuat merah dulu)
Terverifikasi bila: skrip dijalankan terhadap helonoia.com yang sekarang **gagal** di cek gerak-dikurangi dan cek fokus, dan **lulus** di cek regresi intro.
File: `verify-p1.js` di luar repo (Playwright yang sudah terpasang di container).

#### Langkah 0.1: Tulis `verify-p1.js` (Ukuran: S)
- Kriteria terima:
  - Mode reduce: tidak ada animasi atau transisi yang mengubah transform (translate, scale, rotate) selama 8 detik setelah dimuat dan saat menggulir. Maskot tampil penuh paling lambat 1 detik setelah masuk layar. `scroll-behavior` bernilai `auto`.
  - Mode normal: urutan intro sama dengan sekarang (9 animasi `mk-*`), dan 0 error konsol.
  - Fokus: setiap elemen yang bisa difokus punya kontras outline terhadap latar bagiannya ≥3:1, plus screenshot tombol "Sapa balik" di bagian lime.
- Perintah verifikasi: `node verify-p1.js https://helonoia.com/` (harus merah di dua cek pertama)
- File: di luar repo
- Titik uji: halaman yang dirender di Chromium (emulasi desktop, iPhone 13, dan mode reduce)
- Blocked by: none

### Fase 1: Gerak (risiko tertinggi, dikerjakan dulu)
Terverifikasi bila: `verify-p1.js` lulus semua cek gerak terhadap server lokal, dan intro di mode normal tidak berubah.
File: `HTML/index.html` (CSS di `<style>`, dua `<script>` di bawah)

Mode tenang adalah satu jalur untuk dua pemicu. Kelas `calm` di `<html>` dipasang bila setelan reduce aktif **atau** tombol "Diamkan monster" ditekan. Semua aturan gerak-dikurangi hanya bergantung pada kelas itu.

#### Langkah 1.1: Kelas `calm` dan aturan CSS-nya (Ukuran: S)
- Kriteria terima:
  - Skrip kecil di `<head>` (yang sudah memasang kelas `js`) juga memasang `calm` bila `prefers-reduced-motion: reduce` cocok atau `localStorage` menyimpan pilihan diam. Ia juga mengikuti perubahan setelan OS tanpa muat ulang.
  - Di bawah `.calm`: intro menjadi rangkaian fade tanpa geser atau skala (siluet, mata, tanduk menyala sekali tanpa kedip neon, gambar berwarna, gelembung). Animasi `m-bob`, `mk-breath`, `mk-shake`, `mk-glance`, `mk-open`, `m-hop`, `ring` dan `jitter`, serta efek naik saat hover di tombol dan kartu, mati.
  - Di bawah `.calm`: reveal `.rv` hanya fade dan `scroll-behavior` bernilai `auto`. Tanpa JS, perilakunya sama seperti sekarang.
- Perintah verifikasi: `python3 -m http.server 8080 -d HTML` lalu `node verify-p1.js http://localhost:8080/`
- File: `HTML/index.html` (skrip `<head>`, blok `.calm` di akhir `<style>`)
- Titik uji: mode reduce di Chromium
- Blocked by: 0.1

#### Langkah 1.2: Kedua skrip menghormati `calm` (Ukuran: S)
- Kriteria terima:
  - Status `calm` dibaca langsung setiap kali dipakai, jadi berlaku seketika tanpa muat ulang. Saat `calm` aktif: lirikan otomatis, kedip dan condong (`--lean`) tidak berjalan, dan maskot kembali ke pose diam.
  - "Sapa balik" dan ketukan tetap mengganti teks gelembung dengan fade, tanpa kaget atau lompat.
  - Mata yang mengikuti kursor atau ketukan tetap jalan, karena dipicu pengguna dan gerakannya kecil.
- Perintah verifikasi: `node verify-p1.js http://localhost:8080/`, cek posisi pupil diam selama 6 detik tanpa pointer
- File: `HTML/index.html` (skrip maskot hero dan skrip umum)
- Titik uji: mode reduce di Chromium, tanpa pointer, lalu dengan klik "Sapa balik"
- Blocked by: 1.1

#### Langkah 1.3: Tombol "Diamkan monster" (Ukuran: S)
- Kriteria terima:
  - Ada tombol teks di baris petunjuk hero ("Diamkan monster", berganti "Bangunkan monster") dengan `aria-pressed`, bisa dijangkau keyboard, ring fokus terlihat, dan area sentuh ≥24px. Tombol disembunyikan saat setelan reduce OS aktif, karena saat itu tidak ada gerakan otomatis untuk dihentikan.
  - Menekannya memasang atau melepas `calm` di seluruh halaman. Gerakan otomatis berhenti dalam satu frame, dan mata tetap mengikuti kursor.
  - Pilihan diingat di `localStorage` (dibungkus try/catch, halaman tetap normal bila storage tidak tersedia). Kunjungan berikutnya langsung memakai intro fade.
- Perintah verifikasi: `node verify-p1.js http://localhost:8080/ --pause`
- File: `HTML/index.html` (markup baris petunjuk, CSS tombol, skrip umum)
- Titik uji: mode normal di Chromium, tombol ditekan dengan keyboard, lalu muat ulang
- Blocked by: 1.2

### Fase 2: Fokus
Terverifikasi bila: cek fokus di `verify-p1.js` lulus untuk semua elemen fokus, dan screenshot tombol di bagian lime menunjukkan ring gelap.
File: `HTML/index.html` (CSS)

#### Langkah 2.1: Warna ring fokus per bagian (Ukuran: XS)
- Kriteria terima:
  - `.closing :focus-visible` memakai `var(--night)`.
  - `.sifat :focus-visible` memakai `var(--deep)`.
  - Bagian gelap tetap lime.
- Perintah verifikasi: `node verify-p1.js http://localhost:8080/`
- File: `HTML/index.html` (dekat baris 93)
- Titik uji: navigasi Tab di Chromium desktop
- Blocked by: 0.1

### Fase 3: Dokumen dan PR
Terverifikasi bila: PR terbuka berisi perubahan, screenshot sebelum dan sesudah, serta hasil `verify-p1.js` dan `impeccable detect`.

#### Langkah 3.1: Perbarui README dan file rencana ini (Ukuran: XS)
- Kriteria terima:
  - Poin README soal reduced-motion ditulis ulang sesuai perilaku baru.
  - Baris tabel untuk file rencana ini ditambahkan.
  - Tabel Progres diperbarui.
- Perintah verifikasi: baca ulang diff README
- File: `README.md`, `RENCANA-AKSESIBILITAS-P1.md`
- Titik uji: tidak ada (dokumen)
- Blocked by: 1.1, 1.2, 1.3, 2.1

#### Langkah 3.2: Verifikasi lokal lengkap, push branch, buka PR (Ukuran: S)
- Kriteria terima:
  - `verify-p1.js` hijau semua di server lokal.
  - `impeccable detect` tidak menambah temuan baru.
  - PR dibuka ke `main` dengan catatan bahwa merge berarti deploy.
- Perintah verifikasi: `node verify-p1.js http://localhost:8080/` dan `impeccable detect --json http://localhost:8080/`
- File: tidak ada file baru
- Titik uji: server lokal
- Blocked by: 3.1

### Fase 4: Setelah kamu merge (deploy otomatis)
Terverifikasi bila: situs live lulus `verify-p1.js`, dan skor Aksesibilitas audit ulang menjadi 4.

#### Langkah 4.1: Verifikasi live dan audit ulang (Ukuran: XS)
- Kriteria terima:
  - `node verify-p1.js https://helonoia.com/` hijau.
  - `$impeccable audit helonoia.com` dengan Aksesibilitas = 4.
- Perintah verifikasi: seperti di atas
- File: tidak ada
- Titik uji: situs live
- Blocked by: merge PR olehmu

#### Langkah 4.2: (Kamu, opsional) Cek di HP Android dengan mode hemat baterai menyala (Ukuran: XS)
- Kriteria terima: maskot muncul lewat fade, tidak diam total dan tidak bergoyang. Halaman lain tampil normal.
- Blocked by: 4.1

## Log keputusan

| Keputusan | Pilihan | Alasan |
| --- | --- | --- |
| Perilaku saat reduce aktif | Jalan tengah: fade saja, tanpa gerak ruang (Gate 1, 4 Des) | Memenuhi aksesibilitas tanpa membuat halaman diam di Android hemat baterai, yang jadi alasan `f5f028e` |
| Gerakan otomatis tanpa reduce (WCAG 2.2.2) | Tombol "Diamkan monster" (Gate 2, 4 Des) | Karakter maskot di README tetap utuh, dan pengunjung yang terganggu punya kendali |
| Cara kirim | Branch + PR, pemilik repo yang merge (Gate 3, 4 Des) | Merge ke `main` = deploy, jadi keputusan tayang tetap di tangan pemilik |
| Satu mekanisme untuk reduce dan tombol | Kelas `calm` di `<html>` | Satu set aturan, satu jalur uji. Tombol tinggal memasang kelas yang sama |
| Warna ring fokus | Per bagian: night di lime, deep di paper, lime di gelap | Perubahan paling kecil, kontras ≥5:1 di semua bagian |
| Alat verifikasi | Di luar repo | Repo statis tanpa tooling, dan menambah `package.json` di luar cakupan |

## Belum ditentukan

- Tidak ada. Perilaku HP Android sungguhan sudah dikonfirmasi pemilik (Langkah 4.2).

## Selalu / Tidak pernah

- **Selalu:**
  - Tampilan saat diam identik dengan sekarang.
  - Animasi hanya `transform`/`opacity` pada lapisan terpisah (aturan README).
  - Mode normal tidak berubah, kecuali tambahan dari Gate 2.
- **Tidak pernah:**
  - Mengerjakan temuan P2/P3 (hero di HP, kartu Sifat, `KONTAK`, penanda anatomi, glow).
  - Mengubah warna, copy, atau tata letak.
  - Menambah tooling atau `package.json`.
  - Menghidupkan lagi pengalih `?motion=full`.
  - Menyentuh `deploy.yml`.
  - Deploy dengan cara selain merge PR.

## Progres

| Fase | Status |
| --- | --- |
| 0. Alat verifikasi | selesai (`verify-p1.js`, di luar repo; merah di live sebelum perubahan) |
| 1. Gerak | selesai (41/41 cek lokal hijau) |
| 2. Fokus | selesai (ring night di lime 16,87:1) |
| 3. Dokumen dan PR | selesai, PR #15 di-merge dan sudah deploy |
| 4. Verifikasi live | 4.1 selesai (`verify-p1.js` di situs live 41/41 lulus; audit ulang: Aksesibilitas 4 menurut penilaian sesi ini, temuan tersisa hanya P2/P3 di luar cakupan). 4.2 selesai: pemilik mengecek di HP Android dengan mode hemat baterai, hasilnya sesuai (maskot muncul lewat fade) |
