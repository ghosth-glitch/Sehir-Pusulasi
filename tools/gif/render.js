/**
 * scenes.html içindeki SVG sahnelerinden döngülü GIF üretir.
 * Gerekli: Playwright (Chromium) ve ffmpeg.
 *
 *   node tools/gif/render.js            # tüm sahneler
 *   node tools/gif/render.js aspirasyon # tek sahne
 *
 * Çıktı: assets/gif/<sahne>.gif (400x400, 15 fps)
 */
const { chromium } = require('playwright');
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const FPS = 15;
const SIZE = 400;
const root = path.resolve(__dirname, '../..');
const outDir = path.join(root, 'assets/gif');

(async () => {
  fs.mkdirSync(outDir, { recursive: true });
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: SIZE, height: SIZE } });
  const url = 'file://' + path.join(__dirname, 'scenes.html');
  await page.goto(url);
  let scenes = await page.evaluate(() => window.SCENES);
  const only = process.argv.slice(2);
  if (only.length) scenes = scenes.filter((s) => only.includes(s.id));

  for (const { id, dur } of scenes) {
    await page.goto(`${url}?s=${id}`);
    await page.waitForTimeout(100);
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), `gif-${id}-`));
    const frames = Math.round(dur * FPS);
    const el = await page.$(`#${id}`);
    for (let i = 0; i < frames; i++) {
      await page.evaluate(
        ([sid, t]) => {
          const svg = document.getElementById(sid);
          svg.pauseAnimations();
          svg.setCurrentTime(t);
        },
        [id, i / FPS],
      );
      await el.screenshot({ path: path.join(tmp, `f${String(i).padStart(3, '0')}.png`) });
    }
    const out = path.join(outDir, `${id}.gif`);
    execFileSync('ffmpeg', [
      '-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', path.join(tmp, 'f%03d.png'),
      '-filter_complex', '[0:v]split[a][b];[a]palettegen=max_colors=96:stats_mode=full[p];[b][p]paletteuse=dither=none',
      '-loop', '0', out,
    ]);
    fs.rmSync(tmp, { recursive: true, force: true });
    console.log(`${id}.gif  ${frames} kare  ${(fs.statSync(out).size / 1024).toFixed(0)} KB`);
  }
  await browser.close();
})();
