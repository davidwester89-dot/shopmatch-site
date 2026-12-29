// ToolMatch in de overzichten (29-12-2026): eerlijk label, geen partnertag, geen bedrag en niet in de match.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { score } from '../src/lib/match.js';
import { tmRij, tmKaart, tmHome, tmGids } from '../src/toolmatch.mjs';
import { IDS } from '../src/lib/platforms.js';

test('ToolMatch staat op vier pagina\'s met utm_source=sm en zonder sponsored', () => {
  execSync('node build.mjs', { env: { ...process.env, BASE: '', GO_LIVE: '1' } });
  for (const p of ['/', '/vergelijken/', '/platformen/', '/beste-webshop-platform/']) {
    const links = readFileSync(`dist${p}index.html`, 'utf8').match(/<a [^>]*toolmatch\.nl\/website-voorbeelden\/[^>]*>/g) || [];
    assert.ok(links.length >= 1, p);
    for (const l of links) { assert.match(l, /utm_source=sm&amp;/); assert.doesNotMatch(l, /sponsored/); }
  }
});
test('label is eerlijk en er staat geen bedrag', () => {
  for (const h of [tmRij(), tmKaart(), tmHome()]) { assert.match(h, /ptag eigen">Van dezelfde maker/); assert.doesNotMatch(h, /Partner|€/); }
  assert.match(tmGids(), /van dezelfde maker/); assert.doesNotMatch(tmGids(), /€/);
});
test('de match kent ToolMatch niet', () => {
  assert.ok(!IDS.includes('toolmatch'));
  assert.ok(!score({ doel: 'shop', producten: '10', budget: 'hoog', techniek: 'geen', nl: 'ja' }).some((r) => r.id === 'toolmatch'));
});
