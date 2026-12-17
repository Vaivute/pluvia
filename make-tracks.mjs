// Render a repeatable study to stereo float32 on stdout. Use ffmpeg for the final audio codec.
import { cities, clamp, air, bowl, windVoice, random, drops, speed, warmth, washGain } from './score.mjs';
import { days, at } from './dist/days.mjs';
import { spawnSync } from 'node:child_process';
const rate = 24000;
const notes = Array.from({ length: 10 }, (_, i) => bowl(i, rate));
for (const w of days) {
  if (process.argv.includes('--modern') && w.style === 'Skies') continue;
  if (process.argv.includes('--only') && !process.argv.includes(w.id)) continue;
  const len = rate * w.duration,
    rand = random(w.seed);
  const rain = (t) => at(w, t / 27);
  const breeze = windVoice(rate),
    out = new Float32Array(len * 2),
    r = speed(w.wind),
    tone = warmth(w.temp);
  for (let ch = 0; ch < 2; ch++) {
    const sky = air(rate, w.seed + (ch ? 311 : 638), w.duration);
    for (let n = 0; n < len; n++) {
      out[2 * n + ch] = sky[n] * washGain(rain(n / rate)) + breeze[Math.floor(n * r) % breeze.length] * 0.65;
    }
  }
  for (let t = 0.4; t < 27; ) {
    const { delay, i, vel } = drops({ ...w, rain: rain(t) }, rand);
    if (i >= 0) {
      const [cold, warm] = notes[i],
        first = Math.floor(t * rate),
        theta = Math.PI * (0.25 + (i - 4.5) * 0.025);
      for (let n = 0; n * r < cold.length - 1 && first + n < len; n++) {
        const p = (n * r) | 0,
          f = n * r - p;
        const v =
          vel *
          ((cold[p] * (1 - f) + cold[p + 1] * f) * (1 - tone) + (warm[p] * (1 - f) + warm[p + 1] * f) * tone);
        out[2 * (n + first)] += v * Math.cos(theta);
        out[2 * (n + first) + 1] += v * Math.sin(theta);
      }
    }
    t += delay;
  }
  for (let d = 0; d < 25; d++) {
    const m = Math.floor((0.043 + rand() * 0.35) * rate) * 2 + (d % 2);
    for (let n = 0; n < out.length - m; n++) out[n + m] += out[n] * (d % 2 ? -0.034 : 0.034);
  }
  let max = 0;
  for (let i = 0; i < out.length; i++) {
    out[i] *= clamp(Math.min(i / (rate * 1.6), (out.length - i) / (rate * 7)));
    max = Math.max(max, Math.abs(out[i]));
  }
  for (let i = 0; i < out.length; i++) out[i] = Math.tanh((out[i] * 1.2) / max);

  const args = [
    '-v',
    'error',
    '-y',
    '-f',
    'f32le',
    '-ar',
    String(rate),
    '-ac',
    '2',
    '-i',
    'pipe:0',
    '-af',
    'aresample=44100',
    '-codec:a',
    'libmp3lame',
    '-b:a',
    w.style === 'Skies' ? '144k' : '112k',
    '-metadata',
    'title=' + w.title,
    '-metadata',
    'artist=Pluvia',
    'dist/tracks/' + w.id + '.mp3',
  ];
  const f = spawnSync('ffmpeg', args, { input: Buffer.from(out.buffer) });
  if (f.status !== 0) throw Error(f.stderr.toString());
}
