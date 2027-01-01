# Portfolio M. Amrullah

Website portfolio pribadi: profil, kemampuan, proyek, dan kontak. Dibuat dengan HTML, CSS, dan JavaScript tanpa framework dan tanpa proses build.

**Lihat website: https://portfolio-amrullah.vercel.app**

![Halaman beranda portfolio](docs/screenshot.png)

## Fitur

- **Animasi saat scroll.** Elemen muncul satu per satu dan berulang saat di-scroll naik maupun turun.
- **Karakter interaktif.** Karakter miring mengikuti arah kursor, dan badge teknologi membesar saat disorot.
- **Bar skill.** Bar terisi bersamaan dengan angka persennya.
- **Navigasi halus.** Link navbar menggulir ke bagian yang dituju.
- **Mode gelap dan terang.** Pilihan tersimpan di `localStorage`.
- **Form kontak.** Input divalidasi, lalu pesan dibuka di aplikasi email pengunjung.
- **Responsif.** Tampilan menyesuaikan desktop dan HP, dengan dukungan `prefers-reduced-motion`.

## Teknologi

| Bagian | Pilihan |
| --- | --- |
| Tampilan | HTML dan CSS (design token dengan CSS variables) |
| Interaksi | JavaScript vanilla, `IntersectionObserver`, `requestAnimationFrame` |
| Font dan ikon | Montserrat, Spline Sans, Source Code Pro, Material Symbols |
| Hosting | Vercel, deploy otomatis dari branch `main` |

## Menjalankan secara lokal

Butuh Python 3, atau web server statis lain.

```bash
git clone https://github.com/amrullah-dev/portfolio.git
cd portfolio
python -m http.server 5510
```

Buka http://localhost:5510.

## Mengubah isi

| Yang ingin diubah | File |
| --- | --- |
| Link kontak, skill, dan proyek | [`assets/js/data.js`](assets/js/data.js) |
| Teks Hero dan About | [`index.html`](index.html) |
| Warna, font, dan tata letak | [`assets/css/style.css`](assets/css/style.css) |
| Animasi | [`assets/js/animations.js`](assets/js/animations.js) |
| CV | `assets/cv/Muhammad-Amrullah-CV.pdf` |

Tombol Live Demo hanya muncul di proyek yang punya `demoUrl`.

## Kontak

- GitHub: [amrullah-dev](https://github.com/amrullah-dev)
- LinkedIn: [Muhammad Amrullah](https://www.linkedin.com/in/muhammad-amrullah-310850401/)
