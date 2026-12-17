// High-resolution comparison plate using the same weather prints and type as the study.
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
import { days, at, shortDate } from './dist/days.mjs';
const { GlobalFonts, createCanvas, loadImage, Path2D } = createRequire(import.meta.url)('@napi-rs/canvas');
for (const [name, file] of Object.entries({
  Body: 'dmsans-400.ttf',
  Medium: 'dmsans-500.ttf',
  Title: 'stack-sans-notch-latin-wght-normal.woff2',
  Mono: 'chivo-mono-latin-wght-normal.woff2',
  Journal: 'newsreader-400.ttf',
  Hand: 'Caveat_400Regular.ttf',
}))
  GlobalFonts.registerFromPath('dist/fonts/' + file, name);
const portraits = await Promise.all(days.slice(1, 7).map((d) => loadImage('dist/prints/' + d.id + '.jpg')));
const canvas = createCanvas(2480, 1600),
  c = canvas.getContext('2d'),
  ink = '#17181b',
  snow = '#fff',
  blue = '#183e70',
  tau = Math.PI * 2;
c.scale(2, 2);
c.lineCap = 'round';
c.lineJoin = 'round';
function box(x, y, w, h, r, fill) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fillStyle = fill;
  c.fill();
}
function txt(text, x, y, size, font = 'Body', fill = ink, align = 'left', space = 0, weight = 400) {
  c.font = Math.round(weight / 100) * 100 + ' ' + size + 'px ' + font;
  c.letterSpacing = space + 'px';
  c.fillStyle = fill;
  c.textAlign = align;
  c.fillText(text, x, y);
  if (font === 'Title') {
    c.strokeStyle = fill;
    c.lineWidth = size * 0.038;
    c.strokeText(text, x, y);
  }
}
function line(x, y, X, Y, color, width = 1) {
  c.beginPath();
  c.moveTo(x, y);
  c.lineTo(X, Y);
  c.strokeStyle = color;
  c.lineWidth = width;
  c.stroke();
}
function ellipse(x, y, r, h, fill, stroke, width = 1) {
  c.beginPath();
  c.ellipse(x, y, r, h, 0, 0, tau);
  if (fill) {
    c.fillStyle = fill;
    c.fill();
  }
  if (stroke) {
    c.lineWidth = width;
    c.strokeStyle = stroke;
    c.stroke();
  }
}
function photo(n, x, y, w, h = w) {
  const img = portraits[n],
    ratio = img.width / Math.max(w, h);
  c.drawImage(img, (img.width - w * ratio) / 2, (img.height - h * ratio) / 2, w * ratio, h * ratio, x, y, w, h);
}
function tri(x, y, r, fill) {
  c.beginPath();
  c.moveTo(x - r * 0.59, y - r);
  c.lineTo(x + r, y);
  c.lineTo(x - r * 0.59, y + r);
  c.closePath();
  c.fillStyle = fill;
  c.fill();
}
function waveform(x, y, width, max, color) {
  for (let k = 0; k < 76; k++) {
    const height =
      ((5 + 30 * (at(days[1], k / 76) / 10) ** 0.33) *
        (0.38 + 0.82 * Math.abs(Math.sin((k + days[1].seed) * 272.3))) *
        max) /
      44;
    box(x + (k * width) / 76, y - height / 2, width / 141, height, 0.65, color);
  }
}
function stamp(x, y, city) {
  c.save();
  c.translate(x, y);
  c.rotate(0.19);
  ellipse(0, 0, 33, 33, null, blue, 1);
  ellipse(0, 0, 21, 21, null, blue, 0.84);
  for (let i = 0; i < city.length; i++) {
    c.save();
    c.rotate((i - (city.length - 1) / 2) * 0.242);
    txt(city[i], 0, -24, 8.2, 'Mono', blue, 'center');
    c.restore();
  }
  txt('2026', 0, 29, 8, 'Mono', blue, 'center', 0.35);
  line(-6, -4, -1, -11, blue, 1.1);
  line(1, -4, 6, -11, blue, 1.1);
  for (let y of [2, 6])
    for (let j = 0; j < 30; j++)
      line(j - 15, y - 1.5 * Math.sin(j * 0.42), j - 14, y - 1.5 * Math.sin((j + 1) * 0.42), blue, 1.1);
  c.restore();
}
function mast(color) {
  c.save();
  c.translate(19, 18);
  c.scale(0.61, 0.61);
  ellipse(24, 32, 22, 9.5, null, color, 2.1);
  ellipse(24, 31, 14, 5.2, null, color, 2.1);
  c.fillStyle = color;
  c.fill(new Path2D('M24 5Q10 22 24 22Q38 22 24 5Z'));
  c.restore();
  txt('pluvia', 54, 41, 25, 'Title', color, 'left', -1.1, 670);
  line(249, 34, 261, 34, color, 1.45);
  line(255, 28, 255, 40, color, 1.45);
  txt('Keep a day', 339, 39, 14.5, 'Medium', color, 'right', -0.25);
  line(21, 68, 339, 68, color + '35');
}
function grid() {
  txt('Beautiful days', 20, 118, 34, 'Title', ink, 'left', -1.58, 525);
  for (let i = 0; i < 2; i++) {
    line(316, 101 + i * 9, 333, 101 + i * 9, ink, 1.4);
    ellipse(321 + i * 7, 101 + i * 9, 2.25, 2.25, snow, ink, 1.25);
  }
  for (const [i, d] of days.slice(1, 7).entries()) {
    const x = 21 + 166 * (i % 2),
      y = 145 + 240 * (i >> 1);
    photo(i, x, y, 152, 165);
    txt(d.title, x, y + 190, 17.5, 'Title', ink, 'left', -0.6, 520);
    txt(d.city + '  ·  ' + shortDate(d), x, y + 211, 13.6, 'Body', '#5b5a5c', 'left', -0.1);
  }
}
function record() {
  txt('15 DEC 2026', 21, 106, 12.5, 'Mono', '#dddde1', 'left', 0.7);
  txt('SEATTLE · 8°C', 339, 106, 12.5, 'Mono', '#dddde1', 'right', 0.7);
  const g = c.createConicGradient(0.16, 225, 252);
  for (const [o, v] of [
    [0, '#090909'],
    [0.1, '#5d5d61'],
    [0.21, '#0b0b0b'],
    [0.43, '#28272b'],
    [0.58, '#000'],
    [0.75, '#2f2e31'],
    [0.85, '#020205'],
    [0.92, '#535359'],
    [1, '#090909'],
  ])
    g.addColorStop(o, v);
  ellipse(225, 252, 113, 113, g, '#66666a', 0.9);
  for (let r = 40; r < 113; r += 2.1) ellipse(225, 252, r, r, null, '#04040788', 1.13);
  c.save();
  ellipse(225, 252, 40, 40, null, null);
  c.clip();
  photo(0, 185, 212, 80);
  c.restore();
  c.save();
  c.shadowColor = '#000a';
  c.shadowBlur = 23;
  c.shadowOffsetX = 6;
  c.shadowOffsetY = 10;
  photo(0, 21, 137, 230);
  c.restore();
  line(24, 137, 24, 367, '#ffffff50');
  txt('pluvia', 36, 169, 21, 'Title', snow, 'left', -0.99, 520);
  txt('The blue hour', 180, 426, 33.5, 'Title', snow, 'center', -1.3, 500);
  txt('Drizzle   ·   Wind 9 km/h', 180, 454, 15, 'Body', '#dddde1', 'center', -0.3);
  waveform(21, 499, 318, 47, '#969aa3');
  txt('0:00', 21, 536, 12.5, 'Mono', '#c5c7ce');
  txt('0:32', 339, 536, 12.5, 'Mono', '#c5c7ce', 'right');
  ellipse(180, 578, 31, 31, snow);
  tri(180, 578, 11, ink);
  tri(253, 578, 8.3, snow);
  line(265, 570, 265, 586, snow, 2.6);
  c.save();
  c.translate(107, 578);
  c.scale(-1, 1);
  tri(0, 0, 8.3, snow);
  line(12, -8, 12, 8, snow, 2.6);
  c.restore();
  for (let i = 0; i < 6; i++) {
    let x = 30 + 52 * i;
    if (!i) {
      box(x - 4, 643, 47, 47, 0, '#eee');
      box(x - 3, 644, 45, 45, 0, ink);
    }
    photo(i, x, 647, 39);
  }
}
function diary() {
  function entry(y, day, date, details, town) {
    txt(day, 23, y, 12.5, 'Mono', ink, 'left', 1.12);
    txt(date, 21, y + 44, 39, 'Journal', '#29271f', 'left', -1.48);
    txt(details, 23, y + 67, 15, 'Body', '#525149', 'left', -0.28);
    stamp(305, y + 30, town);
  }
  entry(108, 'TUESDAY', '15 December', 'Seattle   ·   Drizzle   ·   8°C', 'SEATTLE');
  c.save();
  c.translate(180, 312);
  c.rotate(-0.035);
  c.shadowColor = '#3832293b';
  c.shadowBlur = 11;
  c.shadowOffsetY = 6;
  box(-154, -102, 308, 204, 0, '#fffefb');
  c.shadowColor = 'transparent';
  photo(0, -147, -95, 294, 190);
  c.rotate(0.081);
  box(-53, -111, 91, 20, 0, '#dec794c5');
  c.restore();
  c.save();
  c.translate(23, 466);
  c.rotate(-0.032);
  txt('We missed the ferry and stayed to', 0, 0, 24, 'Hand', blue);
  txt('watch the lights come on.', 0, 29, 24, 'Hand', blue);
  c.restore();
  c.strokeStyle = blue;
  c.lineWidth = 1.35;
  c.stroke(new Path2D('M320 461l2-5 10-10 4 4-10 10Z M329 449l4 4'));
  ellipse(44, 541, 21, 21, blue);
  tri(44, 541, 7.6, snow);
  waveform(80, 541, 198, 38, '#939fab');
  txt('0:00', 337, 546, 13, 'Mono', blue, 'right');
  line(22, 592, 338, 592, '#bcb8aa');
  entry(633, 'FRIDAY', '11 December', 'Kyoto   ·   Sun shower   ·   12°C', 'KYOTO');
}
box(0, 0, 1240, 800, 0, '#e6e6e2');
for (const [i, name] of ['Gallery', 'Records', 'Journal'].entries()) {
  c.save();
  c.translate(40 + i * 400, 59);
  const grad = c.createRadialGradient(185, 265, 42, 180, 280, 370);
  grad.addColorStop(0, '#303848');
  grad.addColorStop(1, '#121318');
  txt(name, 180, -19, 22, 'Medium', ink, 'center', -0.75);
  c.shadowColor = '#1a232025';
  c.shadowOffsetY = 15;
  c.shadowBlur = 45;
  box(0, 0, 360, 715, 29, [snow, grad, '#f7f4eb'][i]);
  c.shadowColor = 'transparent';
  c.clip();
  mast(i === 1 ? '#ffffff' : '#151619');
  [grid, record, diary][i]();
  c.restore();
}
writeFileSync(process.argv[2], canvas.toBuffer('image/png'));
