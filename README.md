# slinky — serial "Yang Diremehkan, Ternyata…"

Komposisi: `SlinkyShort` (Remotion 4 + Three.js, 1080×1920, 30 fps, 1822 frame = 60.733 dtk).
Dibuat dari template Kentang v3 (`../template/`, lihat `../SETUP.md`).

- Dunia 3D: `src/videos/slinky/` (world/paint/build/cast/lights/grade/story/words/Bridge).
- Audio: `../audio/mix.wav` — TIDAK ikut di repo ini; mux di VM setelah render.

## Cara render

1. Tab **Actions** > **Render SlinkyShort chunks** > **Run workflow** > mode `test`
   (30 frame pertama — validasi pipeline: npm ci + Chrome + SlinkyShort jalan).
2. Kalau test lolos, Run workflow > mode `full` (10 job paralel).
3. Download 10 artifact `slinky-p*.zip`, taruh di `out/slinky/frames-*/`,
   rakit mp4 bisu, lalu mux `../audio/mix.wav` di VM:
   `ffmpeg -framerate 30 -i out/slinky/frames-%04d.jpg -i ../audio/mix.wav -c:v libx264 -pix_fmt yuv420p -c:a aac -shortest slinky-final.mp4`
   (lalu loudnorm -14 LUFS seperti Kentang v3 bila perlu).

## Rentang chunk (dihitung dari TOTAL=1822, bukan copy-paste Kentang)

| chunk | range |
|-------|-------|
| p01 | 0-182 |
| p02 | 183-365 |
| p03 | 366-548 |
| p04 | 549-731 |
| p05 | 732-914 |
| p06 | 915-1097 |
| p07 | 1098-1280 |
| p08 | 1281-1463 |
| p09 | 1464-1646 |
| p10 | 1647-1821 |