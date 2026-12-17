// The same model makes the notes for the interactive instrument and listening extract.
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(x, b));
export function random(seed) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}
export const cities = [
  {
    name: 'Seattle',
    lat: 47.6062,
    lon: -122.3321,
    zone: 'America/Los_Angeles',
    rain: 0.75,
    temp: 9,
    wind: 8,
    light: 36,
  },
  {
    name: 'London',
    lat: 51.5072,
    lon: -0.1276,
    zone: 'Europe/London',
    rain: 3.2,
    temp: 13,
    wind: 22,
    light: 72,
  },
  {
    name: 'Kyoto',
    lat: 35.0116,
    lon: 135.7681,
    zone: 'Asia/Tokyo',
    rain: 10,
    temp: 25,
    wind: 14,
    light: 12,
  },
];
export const types = ['Drizzle', 'Steady rain', 'Downpour'];
export const condition = (r) => (r <= 0 ? 'Dry' : types[r < 1.5 ? 0 : r < 6 ? 1 : 2]);
export const hz = [146.832, 220, 293.665, 329.628, 369.994, 440, 493.883, 587.33, 659.255, 880];
export const speed = (wind) => Math.pow(2, clamp(wind, 0, 100) / 120);
export const warmth = (temp) => clamp((temp + 4) / 32);
export const density = (r) => (r > 0 ? 0.25 + 1.06 * Math.sqrt(Math.min(30, r)) : 0);
export const washGain = (r) => (r > 0 ? 0.12 + 0.19 * Math.sqrt(Math.min(30, r)) : 0.017);
export function drops(w, rand) {
  const rate = density(w.rain);
  if (!rate) return { delay: 0.5, i: -1 };
  const i = Math.floor(rand() * 10);
  const vel = (0.3 + 0.69 * rand() ** 1.6) / (1 + 0.12 * rate);
  const delay = (0.16 - Math.log(1 - 0.985 * rand()) * 0.91) / rate;
  return { delay, i, vel };
}
// A soft hit, a flexing fundamental, a slightly beating rim and inharmonic overtones.
// In colder air the glassy partials ring for longer. Warmth damps them like clay.
export function bowl(index, rate) {
  const rand = random(405 + index),
    base = hz[index],
    tau = Math.PI * 2;
  const out = [0, 1].map(() => new Float32Array(Math.round(rate * 6)));
  const modes = [
    [1, 1, 1.48],
    [1.0029, 0.31, 1.33],
    [2.011, 0.23, 0.97],
    [2.697, 0.26, 0.66],
    [4.13, 0.09, 0.33],
    [5.48, 0.048, 0.135],
    [7.85, 0.036, 0.071],
  ];
  for (let j = 0; j < modes.length; j++) {
    const [ratio, amp, duration] = modes[j];
    const step = (tau * base * ratio) / rate;
    let x = 0,
      y = 1;
    const c = Math.cos(step),
      s = Math.sin(step);
    const tones = [1, 0.49].map((factor, k) => {
      const seconds = (duration * factor) / (1 + index * 0.062);
      return {
        gain: (0.146 * amp * (k && j >= 2 ? 0.34 : 1)) / (1 + index * 0.058),
        factor: Math.exp(-1 / (rate * seconds)),
      };
    });
    for (let n = 0; n < out[0].length; n++) {
      const v = x * c + y * s;
      y = y * c - x * s;
      x = v;
      for (let k = 0; k < 2; k++) {
        const a = tones[k];
        out[k][n] += x * a.gain;
        a.gain *= a.factor;
      }
    }
  }
  let splash = 0;
  for (let n = 0; n < out[0].length; n++) {
    const t = n / rate;
    const fade = Math.min(1, t / 0.0045, (6 - t) / 0.32);
    const hit = t < 0.084 ? (splash = 0.62 * splash + 0.38 * (rand() * 2 - 1)) * 0.085 * Math.exp(-t * 79) : 0;
    out[0][n] = (out[0][n] + hit) * fade;
    out[1][n] = (out[1][n] + hit) * fade;
  }
  return out;
}
export function air(rate, seed, seconds = 13) {
  const a = new Float32Array(Math.floor(rate * seconds)),
    rand = random(seed);
  let l = 0,
    m = 0,
    h = 0,
    air = 0;
  for (let i = 0; i < a.length; i++) {
    const white = rand() * 2 - 1;
    l = 0.997 * l + 0.003 * white;
    m = 0.967 * m + 0.033 * white;
    h = 0.6 * h + 0.4 * white;
    air += (l * 0.48 + (m - l) * 0.13 + (h - m) * 0.04 - air) * 0.57;
    const t = i / rate;
    const swell =
      0.94 +
      0.16 * Math.sin((2 * Math.PI * t * 2) / seconds + seed) +
      0.13 * Math.sin((2 * Math.PI * t * 5) / seconds);
    a[i] = air * swell * Math.min(1, t / 0.04, (seconds - t) / 0.04);
  }
  return a;
}
export function windVoice(rate) {
  const a = new Float32Array(rate * 12);
  for (let i = 0; i < a.length; i++) {
    const q = ((i / rate) * Math.PI * 2) / 12;
    a[i] =
      0.025 *
      (Math.sin(881 * q) * (0.7 + 0.29 * Math.sin(q)) +
        0.66 * Math.sin(1320 * q + 0.49 * Math.sin(2 * q)) +
        0.4 * Math.sin(1762 * q) +
        0.21 * Math.sin(1978 * q) +
        0.13 * Math.sin(2641 * q)) *
      (0.86 + 0.14 * Math.sin(q * 3));
  }
  return a;
}
