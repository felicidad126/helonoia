# Helonoia

Halaman perkenalan brand **Helonoia** beserta aset mereknya: maskot, logo, dan ikon.

| Folder / file | Isi |
| --- | --- |
| [`HTML/`](HTML/) | Halaman brand (`index.html`, `maskot-helonoia.webp`, `favicon.png`, `logo.png`, `robots.txt`, `sitemap.xml`). Berdiri sendiri, tinggal disalin ke server. |
| [`DEPLOY-HELONOIA.md`](DEPLOY-HELONOIA.md) | Panduan deploy ke server sendiri (aaPanel, Nginx manual, cPanel). |
| [`RENCANA-PINDAH-DOMAIN.md`](RENCANA-PINDAH-DOMAIN.md) | Rencana dan hasil pindah domain katalog undangan dari invitation.helonoia.net ke invitation.helonoia.com (selesai 20 November 2026). |
| [`RENCANA-AKSESIBILITAS-P1.md`](RENCANA-AKSESIBILITAS-P1.md) | Rencana dan hasil perbaikan aksesibilitas P1 di halaman brand: mode tenang (reduced-motion dan tombol "Diamkan monster") serta warna ring fokus (Desember 2026). |
| [`RENCANA-PERBAIKAN-P2-P3.md`](RENCANA-PERBAIKAN-P2-P3.md) | Rencana dan hasil perbaikan P2–P3: bagian atas di HP (teks dulu, maskot di bawahnya), penanda anatomi yang menyala saat digulir, dan glow yang diredam (Desember 2026). Kontak belum diisi. |
| [`RENCANA-KARTU-SIFAT.md`](RENCANA-KARTU-SIFAT.md) | Rencana dan hasil kartu "Empat kebiasaan kami" yang khas Helonoia: empat kartu berukuran tidak sama dengan ikon besar terpotong di sudut (Desember 2026). |
| [`cek/`](cek/) | Skrip verifikasi halaman brand (Playwright + Chromium, tanpa `package.json`): `verify-p1.js` (mode tenang, tombol "Diamkan monster", ring fokus) , `verify-p2.js` (hero di HP, desktop tidak bergeser, penanda anatomi, glow, kontak), `verify-sifat.js` (kartu Sifat) dan `verify-sisa.js` (area sentuh tombol tenang dan font tidak memblokir render). Jalankan `python3 -m http.server 8080 -d HTML`, lalu `node cek/verify-p1.js http://localhost:8080/` dan `node cek/verify-p2.js http://localhost:8080/`. Tambahkan `--foto=<folder>` untuk menyimpan screenshot. |
| [`JADWAL-PINDAH-DOMAIN.md`](JADWAL-PINDAH-DOMAIN.md) | Jadwal awal pindah domain (tidak dipakai, karena migrasi dipercepat), beserta langkah rollback dan skrip uji untuk pemantauan. |
| [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) | Deploy otomatis `HTML/` ke server setiap push ke `main`. Cara menyiapkannya: [`DEPLOY-HELONOIA.md`](DEPLOY-HELONOIA.md#update-otomatis-cicd). |
| [`helonoia/`](helonoia/) | Gambar asli maskot (`helonoia_maskot.webp`), versi vektornya (`noi_maskot_vektor.svg`), empat pose tambahan NOI (`noi_pose_*.webp`), serta generator tulisan logo dan maskot versi lama (`helonoia_monster.py`) beserta hasilnya. |
| [`helonoia/ikon/`](helonoia/ikon/) | Ikon untuk bagian "Empat kebiasaan kami". |
| [`.claude/skills/web-artifacts-builder/`](.claude/skills/web-artifacts-builder/) | Skill Claude Code untuk membuat artifact React + Tailwind + shadcn/ui. Salinan dari skill bawaan Anthropic yang langkah bundle-nya sudah diperbaiki; otomatis dipakai saat Claude Code membuka repo ini. |

## Halaman brand

Halaman di folder [`HTML/`](HTML/) mengenalkan brand **Helonoia** sebelum ada produk: arti nama (HELO dari "halo", NOIA dari "paranoia"), maskot monster ungu dan cerita tiap bagian tubuhnya, dan empat kebiasaan brand. Versi resminya ada di https://helonoia.com/ (aaPanel, lihat [`DEPLOY-HELONOIA.md`](DEPLOY-HELONOIA.md)).

- Mode tenang: kelas `calm` di `<html>` (dipasang skrip di `<head>`) mematikan semua gerak ruang (geser, skala, putar) dan gerakan otomatis (napas, goyang, lirikan, kedip, condong), dan mengganti intro maskot dengan fade singkat (sekitar 1 detik). Mode ini aktif bila setelan "kurangi gerakan" OS menyala (`prefers-reduced-motion`) **atau** pengunjung menekan tombol "Diamkan monster" di bawah maskot (pilihan diingat di `localStorage` kunci `helonoia-calm`; tombol disembunyikan saat setelan OS sudah aktif). Alasan memilih fade, bukan diam total: dukungan reduced-motion pernah dihapus (`f5f028e`) karena banyak HP Android menyalakannya lewat mode hemat baterai dan halaman jadi tampak mati. Dengan fade, maskot tetap muncul di sana. Tanpa mode tenang, animasi jalan penuh seperti biasa. Semua aturannya ada di blok `.calm` di akhir `<style>`; jangan tambahkan gerak baru tanpa menambahkan padanannya di blok itu.
- Maskot di halaman ini adalah `HTML/maskot-helonoia.webp`, potongan dari gambar asli [`helonoia/helonoia_maskot.webp`](helonoia/helonoia_maskot.webp) (latar transparan). `HTML/favicon.png` (kepala maskot dalam lingkaran, dipakai juga di header) dan `HTML/logo.png` (maskot + tulisan HELONOIA) dibuat dari gambar asli yang sama.
- Di bagian atas, mata maskot digambar ulang sebagai vektor di atas gambarnya (komponen `mk-*` di `index.html`), dan penanda bernomor di bagian "Kenalan dengan si monster ungu" memakai koordinat piksel gambar. Keduanya perlu disesuaikan bila `maskot-helonoia.webp` diganti.
- Maskot di bagian atas tersusun dari lapisan terpisah (siluet, tanduk, gambar berwarna, mata), dan animasinya hanya mengubah `transform` atau `opacity` lapisan itu, supaya dijalankan GPU dan tetap mulus di HP Android. Jangan pindahkan animasi ke elemen di dalam SVG yang memuat gambar maskot: seluruh gambar akan dilukis ulang setiap frame dan animasinya tersendat.
- Tulisan HELONOIA dibuat dari [`helonoia/helonoia_monster.py`](helonoia/helonoia_monster.py). Bila hurufnya berubah, potongan SVG di awal `<body>` perlu dibuat ulang dari generator itu.
- Semua warna diambil dari logo: Malam `#120B1E`, Ungu Noia `#B26BFF`, Ungu Tua `#7C3FD6`, Lilac `#CDA6FF`, Lime `#C6FF3D`, Putih Halo `#F4EFFF`. Palet dan huruf sengaja tidak ditampilkan di halaman publik; tempatnya di dokumen brand.
- Interaksi di bagian atas: maskot muncul lewat animasi perkenalan (siluet, mata terbuka, melirik, tanduk menyala, lalu tampil penuh dan menyapa). Setelah itu matanya mengikuti kursor (di HP ia melirik ke sana kemari sendiri) dan sesekali berkedip. Tombol "Sapa balik" atau ketukan pada maskot membuatnya kaget sebentar lalu menjawab (di mode tenang: hanya ganti teks gelembung dengan fade, dan matanya tetap mengikuti kursor).
- Susunan bagian atas: di desktop teks di kiri dan maskot di kanan. Di layar ≤900px (HP dan tablet) teks dan tombol tampil dulu, dan maskot (lebar maksimum 340px) mengintip di bawahnya, supaya tagline dan tombol "Kenalan dulu" masuk layar pertama. Di sana gelembung bicara tetap di dalam batas atas panggung maskot agar tidak menimpa tombol. Di layar ≤380px padding tombol sedikit dirapatkan agar kedua tombol tetap satu baris.
- Maskot di bagian anatomi dan penutup condong ke arah kursor. Ketukan atau tombol "Sapa balik" di bagian penutup membuatnya melompat kecil dan menjawab.
- Penanda bernomor di bagian anatomi menyala untuk bagian yang sedang di tengah layar, jadi juga jalan di HP dan saat menggulir dengan keyboard. Mouse yang menyorot sebuah bagian didahulukan, dan saat mouse pergi penanda kembali ke bagian di tengah. Cincinnya berdenyut dua kali lalu diam tapi tetap terlihat (di mode tenang tanpa denyut).
- Ring fokus keyboard berwarna lime, kecuali di bagian penutup (lime) yang memakai Malam dan bagian "Empat kebiasaan kami" (terang) yang memakai Ungu Tua, supaya kontrasnya tetap ≥3:1.
- `canonical`, `og:url`, dan `og:image` mengarah ke `https://helonoia.com/`.
- Untuk mesin pencari: judul `<h1>` berisi teks "Helonoia" (tersembunyi di balik logo SVG, kelas `sr-only`), data terstruktur JSON-LD (`WebSite` dan `Organization`) di `<head>`, serta `robots.txt` dan `sitemap.xml`. Begitu ada akun media sosial resmi, tambahkan tautannya sebagai `sameAs` di `Organization`. Pendaftaran ke Google Search Console ada di [`DEPLOY-HELONOIA.md`](DEPLOY-HELONOIA.md#supaya-muncul-di-google).
- Kontak (WhatsApp, Instagram, email) diisi di objek `KONTAK` pada skrip di bagian bawah `HTML/index.html`. Selama kosong, tombol kontak tidak ditampilkan.
- Bagian "Yang sudah bisa dilihat" menautkan ke katalog undangan digital di https://invitation.helonoia.com/.
- Font Fredoka (huruf logo) dan Plus Jakarta Sans dimuat dari Google Fonts, berlisensi SIL Open Font License 1.1.

## Maskot & logo

Maskot yang dipakai sekarang adalah `helonoia/helonoia_maskot.webp`. Generator di bawah ini masih membuat maskot versi lama (monster yang melambai) dan tulisan HELONOIA.

Jalankan dari dalam folder `helonoia/`:

```bash
cd helonoia && python3 helonoia_monster.py
```

| File | Isi |
| --- | --- |
| `helonoia_maskot.webp` | Maskot sekarang, gambar asli dengan latar transparan (bukan hasil generator) |
| `noi_maskot_vektor.svg` | Maskot sekarang (NOI) dijiplak ulang jadi vektor, latar transparan: 9 lapisan warna (siluet dan garis, badan ungu, dua bayangan ungu, lilac, lilac terang, putih, tanduk dan ekor lime, bayangan lime), masing-masing satu `<path>` ber-`id`. Versi ini juga ada di Canva dengan judul "NOI – Maskot Helonoia (vektor)" |
| `noi_pose_melambai.webp`, `noi_pose_kaget.webp`, `noi_pose_lompat.webp`, `noi_pose_berburu_typo.webp` | Pose tambahan NOI: melambai (masih latihan), kaget karena sapaannya dibalas, lompat senang, dan berburu typo dengan kaca pembesar. WebP 1080×1080, latar transparan. Tinggi badan dan titik tengahnya sama dengan NOI asli di halaman 1 desain Canva, jadi keempatnya bisa ditukar tanpa mengubah tata letak. Ciri tetapnya: 3 cakar di tiap tangan dan kaki, tanduk kanan lebih besar, ekor bergaris lime. Dibuat dengan AI di Canva, lalu dicek ulang terhadap gambar asli. Sumbernya halaman 2–5 di desain Canva "NOI – Maskot Helonoia (vektor)" |
| `helonoia_monster.svg` | Maskot lama, latar transparan |
| `helonoia_monster_bg.svg` / `.png` | Maskot lama, latar gelap `#120B1E` |
| `helonoia_logo.svg` / `.png` | Logo lama lengkap (maskot + tulisan), latar gelap |
| `helonoia_logo_transparent.svg` | Logo lama lengkap, latar transparan |

## Ikon kebiasaan

Grid 32×32, garis 2.4 dengan ujung dan sambungan membulat, dan `currentColor`, jadi warnanya mengikuti CSS induknya. Di bagian "Empat kebiasaan kami" ikon ini dipakai besar sebagai ilustrasi yang terpotong di sudut kartu (tanpa kotak ikon), dan warnanya diatur per kartu lewat `color`.

| File | Kebiasaan |
| --- | --- |
| `helonoia/ikon/menyapa-duluan.svg` | Menyapa duluan (pintu terbuka) |
| `helonoia/ikon/teliti-sampai-rewel.svg` | Teliti sampai rewel (tiga kali centang) |
| `helonoia/ikon/janji-kecil-saja.svg` | Janji kecil saja (kecil tapi pasti) |
| `helonoia/ikon/sedikit-aneh.svg` | Sedikit aneh (wajah monster) |
