// Synthesizes the background track: 60 s at 120 BPM (a bar every 2 s), Am–F–C–G, so it needs no licence.
// Layers: warm pad, plucked bass, arpeggio with a ping-pong echo, soft kick/hat/clap. Writes public/sfx/music.wav.
import { writeFileSync } from 'node:fs';

const SR = 48000, LEN = 60, N = SR * LEN, BEAT = 0.5, BAR = 2;
const L = new Float32Array(N), R = new Float32Array(N);
const pad = [new Float32Array(N), new Float32Array(N)], arp = [new Float32Array(N), new Float32Array(N)];
const hz = (m) => 440 * 2 ** ((m - 69) / 12);

// Chords change every 2 bars: Am, F, C, G (MIDI notes), bass root an octave or two below.
const CHORDS = [
  { notes: [57, 60, 64, 69], bass: 45 },
  { notes: [57, 60, 65, 69], bass: 41 },
  { notes: [55, 60, 64, 67], bass: 48 },
  { notes: [55, 59, 62, 67], bass: 43 },
];
const chordAt = (bar) => CHORDS[Math.floor(bar / 2) % 4];

/** Adds one note into a stereo bus. `wave` maps phase (cycles) to a sample. */
function note(bus, t0, dur, f, amp, wave, { a = 0.005, d = 0.2, s = 0.6, r = 0.2 } = {}, pan = 0) {
  const i0 = Math.floor(t0 * SR), n = Math.floor((dur + r) * SR);
  const gl = amp * Math.cos((pan + 1) * Math.PI / 4), gr = amp * Math.sin((pan + 1) * Math.PI / 4);
  for (let k = 0; k < n && i0 + k < N; k++) {
    const t = k / SR;
    let e = t < a ? t / a : t < a + d ? 1 - (1 - s) * ((t - a) / d) : s;
    if (t > dur) e *= Math.max(0, 1 - (t - dur) / r);
    const v = wave(f * t) * e;
    bus[0][i0 + k] += v * gl;
    bus[1][i0 + k] += v * gr;
  }
}
const sine = (p) => Math.sin(2 * Math.PI * p);
const warm = (p) => { let v = 0; for (let h = 1; h <= 5; h++) v += Math.sin(2 * Math.PI * p * h) / (h * h); return v; };
const pluck = (p) => Math.sin(2 * Math.PI * p) + 0.3 * Math.sin(4 * Math.PI * p) + 0.12 * Math.sin(6 * Math.PI * p);

// Song map in bars (30 bars): intro pad 0–2, arp from 2, drums 5–27, outro thins out.
for (let bar = 0; bar < 30; bar += 2) {
  const c = chordAt(bar), t0 = bar * BAR;
  c.notes.forEach((m, i) => {
    const pan = [-0.5, -0.15, 0.15, 0.5][i];
    note(pad, t0, 2 * BAR - 0.1, hz(m), 0.05, warm, { a: 1.2, d: 1, s: 0.8, r: 1.2 }, pan);
    note(pad, t0, 2 * BAR - 0.1, hz(m) * 1.004, 0.035, warm, { a: 1.4, d: 1, s: 0.8, r: 1.2 }, -pan);
  });
}
for (let bar = 2; bar < 29; bar++) {
  const c = chordAt(bar), seq = [0, 1, 2, 3, 2, 1, 3, 2];
  for (let s8 = 0; s8 < 8; s8++) {
    const m = c.notes[seq[s8]] + 12;
    const amp = bar < 4 ? 0.05 * ((bar - 2) * 8 + s8) / 16 : bar >= 27 ? 0.05 * (1 - ((bar - 27) * 8 + s8) / 16) : 0.05;
    note(arp, bar * BAR + s8 * BEAT / 2, 0.12, hz(m), amp, pluck, { a: 0.003, d: 0.18, s: 0, r: 0.1 }, s8 % 2 ? 0.35 : -0.35);
  }
}
const bass = [L, R];
for (let bar = 4; bar < 28; bar++) {
  const f = hz(chordAt(bar).bass);
  for (const b of [0, 1.5, 2, 3, 3.5]) note(bass, bar * BAR + b * BEAT, 0.22, f, 0.16, pluck, { a: 0.004, d: 0.25, s: 0.3, r: 0.08 });
}

// Drums straight into the master.
let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;
function hit(t0, dur, amp, fn, pan = 0) {
  const i0 = Math.floor(t0 * SR);
  let prev = 0;
  for (let k = 0; k < dur * SR && i0 + k < N; k++) {
    const t = k / SR, v = fn(t, prev);
    prev = v;
    L[i0 + k] += v * amp * (1 - pan) ;
    R[i0 + k] += v * amp * (1 + pan);
  }
}
let kickPhase = 0;
for (let bar = 5; bar < 27; bar++) {
  for (let beat = 0; beat < 4; beat++) {
    const t = bar * BAR + beat * BEAT;
    if (beat % 2 === 0) { kickPhase = 0; hit(t, 0.35, 0.5, (x) => { kickPhase += (45 + 90 * Math.exp(-x * 30)) / SR; return Math.sin(2 * Math.PI * kickPhase) * Math.exp(-x * 9); }); }
    else hit(t, 0.18, 0.07, (x) => rnd() * Math.exp(-x * 22));
    let last = 0;
    hit(t + BEAT / 2, 0.05, 0.05, (x) => { const n = rnd(), v = n - last; last = n; return v * Math.exp(-x * 70); }, 0.3);
  }
}

// Ping-pong echo on the arp (dotted eighth), one-pole low-pass on the pad.
const D = Math.floor(0.375 * SR);
for (let i = D; i < N; i++) { arp[0][i] += arp[1][i - D] * 0.38; arp[1][i] += arp[0][i - D] * 0.38; }
for (const ch of pad) { let y = 0; for (let i = 0; i < N; i++) { y += 0.12 * (ch[i] - y); ch[i] = y; } }

let peak = 0;
for (let i = 0; i < N; i++) {
  const fade = Math.min(1, i / (SR * 1.5), (N - i) / (SR * 3));
  L[i] = Math.tanh((L[i] + pad[0][i] + arp[0][i]) * 1.2) * fade;
  R[i] = Math.tanh((R[i] + pad[1][i] + arp[1][i]) * 1.2) * fade;
  peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
}
const gain = 0.7 / peak; // −3 dBFS
const buf = Buffer.alloc(44 + N * 4);
buf.write('RIFF', 0); buf.writeUInt32LE(36 + N * 4, 4); buf.write('WAVEfmt ', 8);
buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22); buf.writeUInt32LE(SR, 24);
buf.writeUInt32LE(SR * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34); buf.write('data', 36); buf.writeUInt32LE(N * 4, 40);
for (let i = 0; i < N; i++) { buf.writeInt16LE(Math.round(L[i] * gain * 32767), 44 + i * 4); buf.writeInt16LE(Math.round(R[i] * gain * 32767), 46 + i * 4); }
writeFileSync(new URL('../public/sfx/music.wav', import.meta.url), buf);
console.log('music.wav written');
