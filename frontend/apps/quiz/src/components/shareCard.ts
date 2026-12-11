// The Instagram-Story result card (1080×1920), drawn by hand on a canvas so it needs no library.
import { GROUPS, type Personality } from '@/quiz/personalities';
import type { Lang } from '@/quiz/questions';
import { barValue, BARS, type Scores } from '@/quiz/scoring';
import { SITE_SHORT, UI } from '@/i18n';
import { ICONS } from './icons';

const W = 1080;
const H = 1920;

function wrap(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, max: number, lh: number) {
  const words = text.split(' ');
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > max && line) {
      ctx.fillText(line, x, y);
      line = w;
      y += lh;
    } else line = test;
  }
  ctx.fillText(line, x, y);
  return y + lh;
}

export async function drawCard(p: Personality, scores: Scores, lang: Lang): Promise<Blob> {
  await document.fonts.ready;
  const font = getComputedStyle(document.body).fontFamily;
  const display = getComputedStyle(document.documentElement).getPropertyValue('--font-manrope') || font;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d')!;
  const g = GROUPS[p.group];

  // Background: navy with a glow in the group colour.
  ctx.fillStyle = '#101828';
  ctx.fillRect(0, 0, W, H);
  const glow = ctx.createRadialGradient(W / 2, 760, 40, W / 2, 760, 900);
  glow.addColorStop(0, g.color + 'aa');
  glow.addColorStop(1, '#10182800');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  // Logo: the "Tanga F" mark from Logo.tsx, scaled to 96px.
  ctx.save();
  ctx.translate(90, 110);
  ctx.scale(0.8, 0.8);
  ctx.fillStyle = '#C6F432';
  ctx.beginPath();
  ctx.roundRect(0, 0, 120, 120, 27);
  ctx.fill();
  ctx.fillStyle = '#000';
  for (const [x, y, w, h] of [[28, 26, 18, 68], [28, 26, 62, 18], [28, 52, 28, 18]]) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 9);
    ctx.fill();
  }
  ctx.beginPath();
  ctx.arc(75, 61, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#fff';
  ctx.font = `800 52px ${display}`;
  ctx.textBaseline = 'middle';
  ctx.fillText('FeMate', 210, 158);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = 'rgba(255,255,255,0.6)';
  ctx.font = `700 34px ${font}`;
  ctx.fillText(UI.cardTitle[lang].split('').join(String.fromCharCode(8202)), W / 2, 380);

  // Mascot: squircle + highlight + icon.
  const s = 380;
  const mx = (W - s) / 2;
  const my = 470;
  const body = ctx.createRadialGradient(mx + s * 0.3, my + s * 0.2, 10, mx + s * 0.5, my + s * 0.5, s * 0.8);
  body.addColorStop(0, g.soft);
  body.addColorStop(0.55, g.color);
  body.addColorStop(1, '#101828');
  ctx.save();
  ctx.shadowColor = g.color;
  ctx.shadowBlur = 90;
  ctx.shadowOffsetY = 30;
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.roundRect(mx, my, s, s, s * 0.3);
  ctx.fill();
  ctx.restore();
  ctx.save();
  ctx.translate(mx + s * 0.26, my + s * 0.26);
  ctx.scale((s * 0.48) / 24, (s * 0.48) / 24);
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 1.8;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke(new Path2D(ICONS[p.icon]));
  ctx.restore();

  ctx.fillStyle = '#fff';
  ctx.font = `800 92px ${display}`;
  let y = wrap(ctx, p.name.toUpperCase(), W / 2, 1010, 940, 100);

  ctx.fillStyle = g.color === '#E0A100' ? '#FFD166' : g.soft;
  ctx.font = `600 46px ${font}`;
  y = wrap(ctx, `“${p.tagline[lang]}”`, W / 2, y + 20, 880, 60);

  // Top two habit scores.
  const top = BARS.filter((b) => b.key !== 'social').map((b) => ({ b, v: barValue(scores, b) })).sort((a, b) => b.v - a.v).slice(0, 2);
  y = Math.max(y + 60, 1330);
  for (const { b, v } of top) {
    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.font = `600 38px ${font}`;
    ctx.fillText(b.label[lang], 140, y);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#fff';
    ctx.font = `800 38px ${display}`;
    ctx.fillText(`${v}/100`, W - 140, y);
    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    ctx.beginPath();
    ctx.roundRect(140, y + 24, W - 280, 18, 9);
    ctx.fill();
    ctx.fillStyle = '#39D98A';
    ctx.beginPath();
    ctx.roundRect(140, y + 24, Math.max(18, ((W - 280) * v) / 100), 18, 9);
    ctx.fill();
    y += 130;
  }

  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(255,255,255,0.7)';
  ctx.font = `500 38px ${font}`;
  ctx.fillText(UI.cardCta[lang], W / 2, 1720);
  ctx.fillStyle = '#39D98A';
  ctx.font = `800 44px ${display}`;
  ctx.fillText(SITE_SHORT, W / 2, 1790);

  return new Promise((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error('toBlob failed'))), 'image/png'));
}
