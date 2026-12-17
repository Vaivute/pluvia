// The rain at each point of the score moves a pigment boundary.
// Wind leans the drypoint scratches. The date and city fix the grain and the position of the light.
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
import { clamp, random } from './score.mjs';
import { days, at } from './dist/days.mjs';
const { createCanvas } = createRequire(import.meta.url)('@napi-rs/canvas');
const W = 1320,
  H = W,
  tau = Math.PI * 2;
const colors = [
  '0d1830 284d84 e95028 ffc069 091b38 050c20 ffe1a0',
  '1329a2 456ae2 93aeff d1d7fa 042aa2 090d42 ff6c36',
  'ff5726 ff6935 ffa575 f4d7b6 e63616 631221 ffeece',
  '787e7b b5bdb2 e1ded1 f0ecdd 56615c 111d1f f9f5ea',
  '342062 9568d1 ff8c99 ffd5ac db3263 481337 fff1bd',
  '002d30 0b5a46 6b906a d0d390 18472f 001e20 f4e48d',
  '080926 191b5a 4a5aaf bfc8e4 1a1f5b 06081c fff4db',
  '486384 98b6bd d3dcca f6f3dc 7591a3 1e344a ffd9a3',
  '651249 c14539 e68b41 ffd478 7e2c6c 240d3c f5e9b6',
].map((s) => s.split(' ').map((x) => x.match(/../g).map((y) => parseInt(y, 16))));
const lerp = (a, b, f) => a + (b - a) * f;
function smooth(x) {
  const u = clamp(x);
  return u * u * (3 - 2 * u);
}
const rad = [0.049, 0.139, 0.075, 0, 0.06, 0.044, 0.103, 0.093, 0.119];
const horizon = [0.555, 0.59, 0.53, 0.51, 0.62, 0.65, 0.62, 0.65, 0.57];
for (const d of days.filter((d) => d.style === 'Skies')) {
  const R = random(d.seed),
    grid = Float32Array.from({ length: 65536 }, R);
  function noise(x, y) {
    const i = Math.floor(x),
      j = Math.floor(y),
      u = smooth(x - i),
      v = smooth(y - j);
    const a = i & 255,
      b = (i + 1) & 255,
      h = (j & 255) << 8,
      k = ((j + 1) & 255) << 8;
    return lerp(lerp(grid[h + a], grid[h + b], u), lerp(grid[k + a], grid[k + b], u), v) - 0.5;
  }
  function fbm(x, y) {
    let f = 0,
      r = 1;
    for (let i = 0; i < 6; i++) {
      f += r * noise(x, y);
      const n = x * 1.96 + y * 0.31;
      y = y * 2.01 - x * 0.31;
      x = n;
      r *= 0.53;
    }
    return f;
  }
  const j = d.idx,
    style = j % 9,
    pal = colors[j],
    cx = [0.64, 0.55, 0.33, 0.65, 0.6, 0.4, 0.48, 0.34, 0.47][j],
    cy = [0.462, 0.36, 0.305, 0.52, 0.47, 0.34, 0.33, 0.38, 0.4][j];
  const board = createCanvas(W, H),
    c = board.getContext('2d'),
    data = c.createImageData(W, H),
    pixels = data.data;
  const h = horizon[j],
    swirl = j === 4 || j === 8;
  const ridges = Array.from({ length: 6 }, (_, k) =>
    Float32Array.from({ length: W }, (_, i) => {
      const u = i / W,
        travel = at(d, u);
      const wave =
        j === 2
          ? 0.18 * Math.sin(4 * u + k * 0.73 + 1)
          : j === 3
            ? 0.043 * Math.cos(6 * u + 0.5 * k)
            : j === 5
              ? 0.096 * Math.sin(6 * u + k)
              : j === 1
                ? 0.034 * Math.sin(6 * u + k)
                : 0.055 * Math.sin(4 * u + k);
      const gr = fbm(2.5 * u + 80, 45.3 * k + 15);
      return h - 0.102 + 0.064 * k + wave + (j === 3 ? 0.1 : j === 5 ? 0.235 : 0.096) * gr - 0.015 * travel;
    }),
  );
  for (let y = 0; y < H; y++)
    for (let i = 0; i < W; i++) {
      const x = i / W,
        v = y / H;
      const t = swirl ? v + 0.16 * Math.sin(4 * x + v * 2) + 0.05 * Math.sin(11 * x + v * 9) : v;
      const a = fbm(x * 3 + 5, t * 6.5),
        b = fbm(x * 7, t * 53.3);
      const s = noise(x * 22, t * 432);
      const grain = R() + R() + R() - 1.5;
      const fiber = grain * 0.008 + b * 0.014 + s * 0.007;
      const bleed = t + fiber + a * 0.048 + (j === 5 ? 0.18 * (x - 0.5) : 0);
      const z = clamp((bleed + 0.042) / (h + 0.13)) ** 1.08 * 2.999,
        lo = z | 0,
        weight = smooth(z - lo);
      const col = [0, 1, 2].map((k) => lerp(pal[lo][k], pal[lo + 1][k], weight));
      let dist = Math.hypot(x - cx, v - cy);
      const glint =
        Math.exp(-Math.abs(x - cx) * 26) *
        Math.max(0, noise(x * 12, v * 328) + 0.21) *
        Math.exp(-Math.abs(v - h) * 8);
      if (rad[j]) {
        const halo = 0.19 * Math.exp(-dist * 5),
          sun = smooth((rad[j] - dist + fiber * 0.1) * 520 + 0.4);
        for (let k = 0; k < 3; k++) col[k] = lerp(col[k], pal[6][k], halo + sun * (1 - halo));
      }
      const haze = j === 3 || j === 2 || swirl;
      for (let n = 0; n < 6; n++) {
        const boundary = ridges[n][i];
        const w = smooth(
          0.5 + (t + fiber * 0.85 - boundary) / (n === 2 && j !== 3 ? 0.006 : haze ? 0.13 : 0.037),
        );
        const amount = w * (0.36 + 0.113 * n);
        for (let k = 0; k < 3; k++) {
          const ridge = lerp(pal[4][k], pal[5][k], (n / 5) ** 1.26);
          col[k] = lerp(col[k], ridge, amount);
        }
      }
      const lux = R() + R() - 1;
      for (let k = 0; k < 3; k++) {
        let value = col[k] + grain * 35 + lux * 8 + a * 19 + b * 12 + s * 10;
        if (v > h && j !== 4 && j !== 2 && j !== 5 && j !== 8) value += glint * pal[6][k];
        if (t > h + 0.05) value += s * 8;
        pixels[4 * (y * W + i) + k] = value;
      }
      pixels[4 * (y * W + i) + 3] = 255;
    }
  c.putImageData(data, 0, 0);
  c.lineWidth = 1.2;
  for (let n = 0; n < 5200; n++) {
    const x = R() * W,
      y = R() * H,
      u = at(d, x / W),
      l = (0.35 + R()) * (0.12 + u * 0.15) * W * 0.019;
    c.strokeStyle = R() < 0.54 ? '#fff7c7' : '#07112e';
    c.globalAlpha = R() * 0.22;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x - (l * d.wind) / 61, y + l);
    c.stroke();
  }
  // Thin washes of pigment at the waterline.
  if (j !== 2 && j !== 4 && j !== 5 && j !== 8)
    for (let n = 0; n < 2300; n++) {
      const u = R(),
        v = R(),
        y = H * (h + 0.104 + v ** 1.4 * 0.34),
        x = W * u;
      c.globalAlpha = 0.23 * R() * (1 - v);
      c.fillStyle = R() < 0.38 ? '#f9eddf' : '#08071e';
      c.fillRect(x, y, 1 + R() * R() * W * 0.22, R() * 1.35);
    }
  c.globalAlpha = 1;
  writeFileSync('dist/prints/' + d.id + '.jpg', board.toBuffer('image/jpeg', 91));
  console.log(d.id);
}
