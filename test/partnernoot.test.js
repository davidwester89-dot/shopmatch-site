import { test } from 'node:test';
import assert from 'node:assert/strict';
import { NOOT_KORT } from '../src/l7-design-0212.mjs'; // 2-12: korte partnerzin waar partners bovenaan staan
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { execSync } from 'node:child_process';
import { bLinks, B_LABEL, REL_B } from './e-cta-b-helper.mjs';
import { partnerBlokken, partnerNoten, metNoot, NOOT_HTML, PARTNER_NOOT } from '../src/lib/partnerlinks.js';

// Partnerzin i.p.v. label per knop: precies één zin per blok met partnerlinks; rel sponsored nofollow noopener blijft.
const A = '<a class="btn" href="https://example.com/a" rel="sponsored nofollow noopener" data-vendor="x">Naar A</a>';
const B = A.replace('/a"', '/b"');
const G = '<a class="btn" href="https://example.com/g" rel="noopener" data-vendor="g">Naar G</a>';

test('partnerzin: één zin per blok met partnerlink(s), geen zin zonder partnerlink, geen label', () => {
  assert.equal(PARTNER_NOOT, 'Sommige links zijn partnerlinks.');
  const blok = (x) => `<div class="out">${x}</div>`;
  const out = partnerNoten(`<main>${blok(A + B)}<p>tekst</p>${blok(G)}</main>`);
  assert.equal(out.split(NOOT_HTML).length - 1, 1);
  assert.ok(out.includes(blok(A + B) + NOOT_HTML));
  assert.ok(out.includes(blok(G) + '</main>'));
  assert.equal(partnerNoten(out), out, 'geen tweede zin bij opnieuw draaien');
  assert.equal(metNoot(G), G);
  assert.equal(metNoot(A + B), A + B + NOOT_HTML);
  assert.doesNotMatch(out, />\s*partner ?link\s*<\/span>/i);
});

const html = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? html(p) : p.endsWith('.html') ? [p] : []; });
test('build: geen label per knop, precies 1 zin per partnerblok, rel sponsored nofollow noopener', () => {
  execSync('node build.mjs', { stdio: 'ignore', env: { ...process.env, BASE: '', PREVIEW: '' } });
  let links = 0, blokken = 0;
  for (const f of html('dist')) {
    const s = readFileSync(f, 'utf8');
    assert.doesNotMatch(s, /<span class="(partner|plabel)">\s*partner ?link/i, `${f}: label per knop`);
    // E-CTA-1 (17-11): knoppen in de A/C-blokken hebben een eigen label "Partnerlink" (plan MM/Dave); die blokken
    // krijgen geen partnerzin en vallen buiten deze blokcheck. rel blijft hier wel gecontroleerd (zie ook test/e-cta-1.test.js).
    const ecta = [...s.matchAll(/<aside class="ecta[^"]*"[^>]*data-ecta="[AC]"[^>]*>[\s\S]*?<\/aside>/g)].map((m) => [m.index, m.index + m[0].length]);
    const alle = [...s.matchAll(/<a\s[^>]*rel="[^"]*sponsored[^"]*"[^>]*>/g)];
    for (const m of alle) assert.match(m[0], /rel="sponsored nofollow noopener"/, `${f}: rel`);
    // E-CTA-1 B (17-11): een tekstlink in de lopende tekst draagt zijn eigen label ' (partnerlink)' en hoort niet in een .out-blok.
    const bIdx = new Set(bLinks(s).map((b) => { assert.ok(b.tekst.endsWith(B_LABEL) && b.rel === REL_B, `${f}: B-link zonder label of rel`); return b.index; }));
    const ls = alle.filter((m) => !ecta.some(([a, b]) => m.index > a && m.index < b) && !bIdx.has(m.index));
    const bl = partnerBlokken(s).filter((b) => b.partner);
    for (const m of ls) assert.ok(bl.some((b) => m.index > b.start && m.index < b.end), `${f}: partnerlink buiten een blok`);
    for (const b of bl) {
      assert.ok(s.startsWith(NOOT_HTML, b.end) || s.startsWith(NOOT_KORT, b.end), `${f}: blok met partnerlink zonder zin`);
      assert.ok(!s.slice(b.start, b.end).includes(NOOT_HTML) && !s.slice(b.start, b.end).includes(NOOT_KORT), `${f}: zin binnen een blok`);
    }
    assert.equal(NOOT_HTML === NOOT_KORT ? s.split(NOOT_HTML).length - 1 : s.split(NOOT_HTML).length - 1 + s.split(NOOT_KORT).length - 1, bl.length, `${f}: aantal zinnen ≠ aantal partnerblokken`);
    links += ls.length; blokken += bl.length;
  }
  assert.ok(links > 0 && blokken > 0, 'live partnerlinks verwacht');
});

