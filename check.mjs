import { descriptions } from './dist/descriptions.mjs';
import { editions } from './dist/editions.mjs';
import { readFileSync, statSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import assert from 'node:assert/strict';
import { days, at } from './dist/days.mjs';
function luminance(hex) {
  const values = hex
    .match(/[0-9a-f]{2}/gi)
    .map((v) => parseInt(v, 16) / 255)
    .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * values[0] + 0.7152 * values[1] + 0.0722 * values[2];
}
function contrast(a, b) {
  const light = luminance(a),
    dark = luminance(b);
  return (Math.max(light, dark) + 0.05) / (Math.min(light, dark) + 0.05);
}
const audio = new Set(),
  prints = new Set();
assert.equal(days.length, 36);
assert.equal(new Set(days.map((d) => d.id)).size, days.length);
for (const d of days) {
  const [ground, ink, accent, highlight, firstLine] = editions[d.id];
  assert(descriptions[d.id]?.length > 25);
  assert(d.title.startsWith(firstLine + ' '));
  for (const ratio of [contrast(ground, ink), contrast(accent, '#0e0d0b'), contrast(highlight, '#101010')]) {
    assert(ratio >= 4.5, d.id + ' contrast ' + ratio);
  }
  const thumb = 'dist/thumbs/' + d.id + '.webp';
  assert(statSync(thumb).size > 1500 && statSync(thumb).size < 250000);
  assert.equal(readFileSync(thumb).toString('ascii', 8, 12), 'WEBP');
  const song = 'dist/tracks/' + d.id + '.mp3',
    print = 'dist/prints/' + d.id + '.jpg';
  for (const f of [song, print]) assert(statSync(f).size > 50000);
  const duration = Number(
    execFileSync('ffprobe', ['-v', 'quiet', '-show_entries', 'format=duration', '-of', 'csv=p=0', song]),
  );
  assert(Math.abs(duration - d.duration) < 0.1);
  assert(at(d, 0) >= 0 && at(d, 1) >= 0);
  audio.add(readFileSync(song).subarray(10240, 10360).toString('hex'));
  prints.add(readFileSync(print).subarray(10240, 10360).toString('hex'));
}
assert.equal(audio.size, days.length);
assert.equal(prints.size, days.length);
for (const match of readFileSync('dist/days.css', 'utf8').matchAll(/url\(['"]?([^"')]+)/g))
  assert(existsSync('dist/' + match[1]));
for (const group of ['Cut-outs', 'Geometry', 'Op art', 'Skies'])
  assert.equal(days.filter((d) => d.style === group).length, 9);
assert.equal(new Set(days.map((d) => d.seed)).size, days.length);
assert.equal(new Set(days.map((d) => d.city)).size, 9);
assert(!existsSync('dist/phonecheck.html'));
execFileSync('node', ['--check', 'dist/app.mjs']);

const html = readFileSync('dist/index.html', 'utf8');
const app = readFileSync('dist/app.mjs', 'utf8');
const css = readFileSync('dist/days.css', 'utf8');
assert.match(html, /<h1>[^]*?pluvia<\/h1>\s*<p>Find beauty in the grey<\/p>/);
for (const id of ['records', 'journal', 'collection', 'cities', 'styles', 'mine'])
  assert(html.includes('id="' + id + '"'));
assert.doesNotMatch(
  html + app,
  /<dialog\b|\.showModal\(|\b(?:alert|confirm|prompt)\(|\bpopover\s*=|data-view=/,
);
assert.doesNotMatch(css, /overflow(?:-y)?:\s*(scroll|auto)\b|position:\s*fixed\b/);
assert(app.includes('pluvia.beautiful-days.v1'));
console.log(
  'Verified all 36 tracks, covers, thumbnails, palettes, track titles, single-page layout rules, tagline, browser code, typefaces, audio and prints.',
);
