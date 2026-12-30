// ToolMatch in de overzichten (29-12-2026): label Official Partner, op elke pagina dat de maker dezelfde is, en bij € 49 altijd dat de webshop een eigen prijs krijgt.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { score, VRAGEN } from '../src/lib/match.js';
import { tmRij, tmKaart, tmHome, tmGids } from '../src/toolmatch.mjs';
import { IDS } from '../src/lib/platforms.js';

test('ToolMatch staat op vijf pagina\'s met utm_source=sm en zonder sponsored', () => {
  execSync('node build.mjs', { env: { ...process.env, BASE: '', GO_LIVE: '1' } });
  for (const p of ['/', '/vergelijken/', '/platformen/', '/beste-webshop-platform/', '/shop-match/']) {
    const links = readFileSync(`dist${p}index.html`, 'utf8').match(/<a [^>]*toolmatch\.nl\/website-voorbeelden\/[^>]*>/g) || [];
    assert.ok(links.length >= 1, p);
    assert.match(readFileSync(`dist${p}index.html`, 'utf8'), /van dezelfde maker/, p);
    for (const l of links) { assert.match(l, /utm_source=sm&amp;/); assert.match(l, /rel="noopener"/); /* gewone, volgbare link */ }
  }
});
test('label is eerlijk en bij de prijs staat dat de webshop apart is', () => {
  for (const h of [tmRij(), tmKaart(), tmHome()]) { assert.match(h, /class="ptag">Partner</); assert.match(h, /€ 49/); assert.match(h, /webshop krijg je vooraf een eigen prijs/); }
  assert.match(tmRij(), /data-max="inf"[^>]*data-onbeperkt="ja" data-b2b="ja"/); assert.match(tmRij(), /Onbeperkt<\/td>/); assert.match(tmKaart(), /Producten<\/span><span>Onbeperkt/);
  assert.match(tmGids(), /van dezelfde maker/); assert.match(tmGids(), /€ 49[\s\S]*webshop krijg je vooraf een eigen prijs/);
});
test('de match: ToolMatch volgt de regels en staat niet vanzelf vooraan', () => {
  assert.ok(!IDS.includes('toolmatch')); // geen eigen platformpagina
  const combis = VRAGEN.reduce((acc, v) => acc.flatMap((a) => v.opties.map(([x]) => ({ ...a, [v.id]: x }))), [{}]);
  const top = combis.map((a) => [a, score(a).slice(0, 3)]);
  assert.ok(top.some(([, t]) => t.some((r) => r.id === 'toolmatch')), 'komt voor');
  assert.ok(top.filter(([, t]) => t[0].id === 'toolmatch').length <= combis.length / 20, 'zelden nummer 1');
  for (const [a, t] of top) if (t.some((r) => r.id === 'toolmatch')) { assert.equal(a.budget, 'hoog'); assert.notEqual(a.techniek, 'veel'); }
  const r = (doel) => score({ doel, producten: '10', budget: 'hoog', techniek: 'geen', nl: 'ja' }).find((x) => x.id === 'toolmatch');
  assert.equal(r('shop').vast, false); assert.equal(r('site').vast, true); assert.equal(r('shop').prijs, 49);
});
