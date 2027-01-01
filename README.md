# IMVION

Portal pribadi punyaku: dokumentasi/catatan plus kumpulan tools yang sering kupakai, dikumpulkan di satu tempat. Ini versi web statis dari halaman Tools di Google Sites-ku — menu tools-nya kalau diklik langsung mengarah ke website aslinya.

Dibangun dengan HTML, CSS, dan JavaScript vanilla. Tanpa framework, tanpa backend, di-host gratis di GitHub Pages: https://imz-id.github.io/imvion/

**Lisensi:** [MIT](LICENSE).

## Isi situs

- **Home** — halaman depan + akses cepat ke Dokumentasi dan Tools.
- **Dokumentasi** — daftar catatan/artikel, ada pencarian dan filter kategori.
- **Tools** — kumpulan tools (downloader, translate, remove background, dll.), ada pencarian dan filter kategori. Klik kartunya, langsung membuka website tool-nya di tab baru.
- **About** — tentang situs ini.

Tampilannya sederhana saja: warna teal datar di atas off-white, ada mode gelap (tombol bulan/matahari di header, pilihan tersimpan di browser), dan responsif — di HP menu berubah jadi hamburger.

## Struktur file

```
/
├── index.html                 Home
├── documentation.html         Daftar dokumentasi (search + filter)
├── tools.html                 Daftar tools (search + filter)
├── about.html                 About
│
├── css/
│   └── style.css              Semua styling, termasuk mode gelap
│
├── js/
│   ├── config.js              ⭐ Identitas situs + daftar tools — paling sering diedit
│   ├── documentation.js       Daftar dokumentasi + render halaman Dokumentasi
│   ├── tools.js               Render + search/filter halaman Tools
│   └── main.js                Navbar, toggle tema, dan lain-lain (semua halaman)
│
├── documentation/
│   ├── example.html           Template artikel — duplikat untuk bikin artikel baru
│   └── *.html                 Artikel dokumentasi
│
└── assets/
    ├── images/                Logo, favicon, placeholder (SVG)
    └── icons/                 Ikon kategori tools (SVG garis, grid 24)
```

## Menambah / mengubah tool

Semua daftar tools ada di array `tools` pada `js/config.js`. Tambah satu object baru:

```js
{
  name: "Nama Tool",
  description: "Deskripsi singkat.",
  url: "https://website-tool-nya.com",
  icon: "assets/icons/download.svg",
  category: "download",
  target: "_blank"
},
```

- `url` harus alamat website aslinya — jangan sampai masih `example.com`.
- `category` harus salah satu key di `toolCategories` (download, audio, social, image, ai, translate, network, utility, lainnya).
- `icon` pakai salah satu SVG di `assets/icons/`, atau tambahkan ikon baru dengan gaya yang sama (garis, grid 24, stroke 2, warna teal).

Menghapus tool tinggal hapus object-nya. Mengganti tujuan klik tinggal ubah `url`-nya.

## Menambah dokumentasi

1. Duplikat `documentation/example.html`, beri nama baru, misalnya `documentation/tips-motor.html`.
2. Ganti `<title>`, `<h1>`, dan isi artikelnya.
3. Tambahkan object baru di array `documentation` pada `js/documentation.js` (title, description, image, url, category). Kartunya otomatis muncul di halaman Dokumentasi.

## Mengganti identitas situs

Nama situs, tagline, logo, dan tautan sosial diatur di `siteConfig` pada `js/config.js`. Logo sekarang sama dengan favicon: `assets/images/favicon-ig.svg` (foto profil Instagram pemilik); kalau file logo tidak ditemukan, situs menampilkan teks "IMVION" sebagai cadangan.

Warna diatur lewat variabel CSS di bagian atas `css/style.css` (`:root` untuk mode terang, `[data-theme="dark"]` untuk mode gelap). Ganti hex-nya, seluruh aksen ikut berubah.

## Menjalankan di lokal

Tidak ada backend, jadi cukup jalankan server statis sederhana:

```bash
python3 -m http.server 8080
# lalu buka http://localhost:8080
```

## Publish ke GitHub Pages

Repo ini sudah terhubung ke GitHub Pages (branch `main`, folder root), jadi setiap push ke `main` otomatis ter-publish dalam beberapa menit. Semua path di proyek ini relatif, jadi aman di-hosting di subfolder seperti `imz-id.github.io/imvion/`.

## Catatan cache-busting

GitHub Pages dan browser HP suka menyimpan CSS/JS lama di cache, jadi habis update tampilan kadang yang tampil masih versi lama (campuran lama-baru, kelihatan seperti bug). Makanya semua halaman memuat aset dengan penanda versi, contohnya `css/style.css?v=4` dan `js/main.js?v=4`.

**Setiap mengubah `css/style.css` atau file di `js/`, naikkan nomor `?v=`-nya di semua halaman HTML** (misalnya `?v=4` → `?v=5`) supaya browser dipaksa mengambil versi baru. Logo/favicon juga pernah diganti nama file untuk alasan yang sama.
