# SENJA TIDE — Cast. Fight. Sell the Day.

![make.fun competition](https://make.fun/badge/best-fishing-game-20261213-1200.svg)
![rank](https://make.fun/badge/best-fishing-game-20261213-1200/bergtvrs/best-fishing-game-20261213-1200/rank.svg)
![reward](https://make.fun/badge/best-fishing-game-20261213-1200/bergtvrs/best-fishing-game-20261213-1200/reward.svg)

Entri untuk [best-fishing-game di make.fun](https://make.fun/c/best-fishing-game-20261213-1200):
permainan memancing 2D di dermaga senja Nusantara, ditulis dari nol dengan
canvas dan ES modules — tanpa library, tanpa network, jalan offline penuh
dari `game/index.html`.

## Cara main

Satu hari penuh, 06:00–19:00, langit berubah dari pagi ke senja dan cuaca
berganti (cerah / berawan / hujan ringan) memengaruhi gigitan.

- **Cast** — tahan `Space`/klik untuk power meter, lepas di zona emas untuk
  lemparan jauh ke zona ikan besar.
- **Hook** — bayangan ikan mendekati pelampung; tekan `Space` saat tanda
  `!` muncul.
- **Fight** — ikan di ujung tali melompat dan melawan dalam surge. Reel
  (tahan) saat ikan tenang, lepas saat surge: meter tegangan punya zona
  hijau/kuning/merah, tali putus kalau terlalu lama di merah.
- **Log hari (`L`)** — setiap tangkapan terhitung, tertimbang, terharga;
  total berat, nilai hari ini, target harian Rp2.400.000 + progress bar,
  dan checklist 12 spesies.
- **Toko pancing (`B`)** — jual semua hasil (+5% bonus, tombol `J`), lalu
  upgrade 3 jalur × 3 tier: joran (tegangan aman 100→155), umpan (gigitan
  lebih cepat, ikan langka lebih sering), perahu (lemparan lebih jauh,
  zona laut dalam). Tombol `4`/`5`/`6`.
- Umpan `1`/`2`/`3` (cacing/udang/cumi), `P` jeda, mouse juga bisa.

## Isi game

- **12 spesies** bernama lokal — Selar Kuning, Kembung, Baronang, Tongkol,
  Kakap Merah, Kerapu Macan, Tenggiri, Bawal Putih, Kuwe Gerong, Layaran,
  Tuna Sirip Kuning, dan legendaris **Raja Senja** — berat acak seeded,
  harga per kg, rarity berwarna, kartu tangkapan tiap ikan naik.
- Air berlapis gradien senja, glitter matahari, ikan bayangan berenang di
  bawah permukaan, dermaga kayu + lentera, perahu layar jukung, tali
  melengkung yang menegang saat fight, splash saat ikan melompat.
- Counter tangkapan dan nilai hari ini angka besar selalu di layar.

## Struktur source

Satu file satu tugas: `game/src/main.js` (loop + state machine hari),
`water.js` (langit/air/ikan bayangan), `fish.js` (gambar ikan + splash),
`fight.js` (surge, tegangan, meter), `log.js` (log + target),
`shop.js` (jual + upgrade), `render.js` (adegan + HUD), `input.js`,
`config.js` (spesies/harga/tuning), `random.js` (RNG seeded),
`shots.js` (adegan screenshot `?shot=fight|cast|log|shop&seed=1`).

Jalankan lokal: `node serve.ts` lalu buka http://localhost:8080.
Hand-in: `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`.
