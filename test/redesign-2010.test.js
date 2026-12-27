// Homepage 27-12-2026 (src/home.mjs): rustige stijl, match in de pagina, partnerknoppen boven de match, slotknop. Eerder: redesign v1 (20-10).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { home } from '../src/pages.mjs';
import { PARTNERLINKS } from '../src/lib/partnerlinks.js';

test('homepage: productbeeld in de hero met maten en decoratieve alt', () => {
  const img = home.body.match(/<img[^>]*\/img\/home\/winkel-1800\.webp[^>]*>/)[0];
  assert.match(img, /width="\d+" height="\d+"/); assert.match(img, /alt="/); assert.doesNotMatch(img, /loading="lazy"/);
});
test('homepage: elke partner staat met een knop boven de match', () => {
  const kop = home.body.slice(0, home.body.indexOf('id="match"'));
  for (const id of Object.keys(PARTNERLINKS)) assert.match(kop, new RegExp(`data-vendor="${id}" data-pos="home_direct"`), id);
});
test('homepage: de match werkt ook zonder JavaScript (vraag 1 is een link naar /shop-match/)', () => {
  assert.equal([...home.body.matchAll(/<a class="antw" data-v="(\w+)" href="\/shop-match\/\?doel=\1"/g)].length, 4);
});
test('homepage: slotblok gaat naar de match', () => {
  assert.match(home.body, /<a class="btn" href="\/shop-match\/" data-cta="home_band">Start de match<\/a>/);
});
test('stijl: apple.css komt na style.css op elke pagina, home.css alleen op de homepage', () => {
  const lees = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
  assert.match(lees('src/assets/css/style.css'), /header\.site\{position:sticky/);
  assert.match(lees('src/assets/css/apple.css'), /footer\.site\{background:#f5f5f7/);
  assert.match(lees('src/layout.mjs'), /apple\.css/);
});
