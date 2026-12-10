// Records the real app (web export, talking to a local API) into phone-sized clips for the video.
// Usage: node capture/record.mjs <app-url> <out-dir>. Frames come from Chrome's screencast, so text stays sharp.
import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const [url = 'http://localhost:4173/', out = 'public/app'] = process.argv.slice(2);
// iPhone Pro Max screen in points, at its real 3× density, with its safe areas (Dynamic Island, home indicator).
const W = 440, H = 956, DPR = 3;
const SAFE = { top: 62, bottom: 34, left: 0, right: 0 };
mkdirSync(out, { recursive: true });

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: DPR, colorScheme: 'dark', locale: 'uz-UZ', isMobile: true, hasTouch: true });
await ctx.addInitScript(() =>
  localStorage.setItem('femate.settings', JSON.stringify({ state: { appearance: 'dark', language: 'uz', pushEnabled: false, serverPush: false }, version: 0 })),
);
// No browser focus rings: the phone app has none.
await ctx.addInitScript(() => addEventListener('DOMContentLoaded', () => {
  const st = document.createElement('style');
  st.textContent = '*:focus, *:focus-visible { outline: none !important; }';
  document.head.append(st);
}));
const page = await ctx.newPage();
page.on('requestfailed', (r) => console.error('request failed:', r.url(), r.failure()?.errorText));
const cdp = await ctx.newCDPSession(page);
await cdp.send('Emulation.setSafeAreaInsetsOverride', { insets: SAFE });
const wait = (ms) => page.waitForTimeout(ms);
// Tap times per clip (seconds from the clip's start), so the video can put a soft tick on each one.
const events = {};
let marks = null;
let clipStart = 0;
const tap = async (loc) => {
  try {
    await loc.waitFor({ timeout: 15000 });
  } catch (e) {
    await page.screenshot({ path: join(out, 'failed.png') });
    console.error((await page.locator('body').innerText()).replace(/\n+/g, ' | '));
    throw e;
  }
  await wait(250);
  marks?.push(Number((Date.now() / 1000 - clipStart).toFixed(2)));
  await loc.tap();
};

/** Runs `steps` while recording; writes <name>.mp4 at a constant 30 fps. */
async function clip(name, steps) {
  const dir = join(out, `.${name}`);
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir);
  const frames = [];
  const onFrame = async ({ data, metadata, sessionId }) => {
    const file = join(dir, `${String(frames.length).padStart(5, '0')}.jpg`);
    writeFileSync(file, Buffer.from(data, 'base64'));
    frames.push({ file, t: metadata.timestamp });
    await cdp.send('Page.screencastFrameAck', { sessionId }).catch(() => {});
  };
  cdp.on('Page.screencastFrame', onFrame);
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 95, maxWidth: W * DPR, maxHeight: H * DPR });
  const start = (clipStart = Date.now() / 1000);
  marks = [];
  await steps();
  const end = Date.now() / 1000;
  events[name] = { duration: Number((end - start).toFixed(2)), taps: marks };
  marks = null;
  await cdp.send('Page.stopScreencast');
  cdp.off('Page.screencastFrame', onFrame);
  // Chrome only sends a frame when something changes: hold each one until the next (concat demuxer durations).
  const list = frames.map((f, i) => `file '${f.file.split('/').pop()}'\nduration ${Math.max(0.001, (frames[i + 1]?.t ?? end) - f.t).toFixed(4)}`);
  if (frames[0]) list.unshift(`file '${frames[0].file.split('/').pop()}'\nduration ${Math.max(0.001, frames[0].t - start).toFixed(4)}`);
  list.push(`file '${frames.at(-1).file.split('/').pop()}'`);
  writeFileSync(join(dir, 'list.txt'), list.join('\n'));
  execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', join(dir, 'list.txt'), '-vf', 'fps=30,format=yuv420p', '-c:v', 'libx264', '-crf', '12', '-preset', 'slow', join(out, `${name}.mp4`)]);
  rmSync(dir, { recursive: true, force: true });
  console.log(`${name}.mp4: ${frames.length} frames, ${(end - start).toFixed(1)} s`);
}

// Sign in (not recorded up to the last tap).
await page.goto(url);
await tap(page.getByText('Boshlash', { exact: true }));
await tap(page.getByText('Demo hisobdan foydalanish', { exact: true }));
await wait(600);

await clip('home', async () => {
  await wait(300);
  await tap(page.getByText('Kirish', { exact: true }).last());
  await wait(4800);
  await page.mouse.move(W / 2, H / 2);
  for (let i = 0; i < 30; i++) { await page.mouse.wheel(0, 14); await wait(33); }
  await wait(2200);
});

for (let i = 0; i < 30; i++) await page.mouse.wheel(0, -40);
await wait(800);

await clip('assistant', async () => {
  await wait(300);
  await tap(page.getByText('Yordamchi', { exact: true }).last());
  await wait(2400);
  const msg = page.getByLabel('FeMate’ga yozing');
  await msg.tap();
  await msg.pressSequentially('Bugungi tejovni jamg‘armaga o‘tkaz', { delay: 55 });
  await tap(page.getByLabel('Yuborish'));
  await wait(3000);
  await tap(page.getByText('Ko‘rib chiqish', { exact: true }).last());
  await wait(2600);
  await tap(page.getByText(/ni tasdiqlash$/).last());
  await wait(3200);
});

// Back to the home tab, where the add flow starts.
await page.goBack().catch(() => {});
await wait(600);
await page.getByText('Bosh sahifa', { exact: true }).last().tap().catch(() => {});
await wait(1200);

await clip('add', async () => {
  await wait(400);
  await tap(page.getByLabel('Xarajat qo‘shish').first());
  await wait(900);
  const input = page.getByLabel('Xarajatni tasvirlang');
  await input.tap();
  await input.pressSequentially('taxi 20k', { delay: 110 });
  await wait(1700);
  await tap(page.getByText('Xarajatni saqlash', { exact: true }));
  await wait(1600);
  await tap(page.getByText('Yana qo‘shish', { exact: true }));
  await wait(500);
  await input.tap();
  await input.pressSequentially('bozorda oziq-ovqat 45 ming', { delay: 70 });
  await wait(1700);
  await tap(page.getByText('Xarajatni saqlash', { exact: true }));
  await wait(1800);
});

await browser.close();
writeFileSync(join(out, 'events.json'), JSON.stringify(events, null, 2) + '\n');
