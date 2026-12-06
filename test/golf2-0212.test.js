// AEO + CRO Golf 2 (2-12-2026): direct antwoord 40–60 woorden onder de H1, FAQ zichtbaar = FAQPage-schema, datums = pushdatum, hubs niet getild.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { revisieDatum } from './nuchter-datums-helper.mjs';
import { readFileSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { G2_UPD, G2_PADEN, SHOPIFY_FAQ } from '../src/l7-golf2-0212.mjs';
const read = (p) => readFileSync(p, 'utf8');
const tekst = (s) => s.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const ld = (h) => [...h.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)].flatMap((m) => { const j = JSON.parse(m[1]); return j['@graph'] || [j]; });
test('Golf 2: direct antwoord, FAQ-schema = zichtbare FAQ, datums 2026-12-02, hubs ongewijzigd', () => {
  execSync('node build.mjs', { env: { ...process.env, BASE: '', PREVIEW: '', GO_LIVE: '1' }, stdio: 'ignore' });
  assert.equal(G2_UPD, '2026-12-02');
  const sm = read('dist/sitemap.xml');
  for (const p of G2_PADEN) {
    const h = read(`dist${p}index.html`);
    const d = revisieDatum(p, G2_UPD); // 3-12: partnerzin kort
    assert.ok(sm.includes(`<loc>https://shopmatch.nl${p}</loc><lastmod>${d}</lastmod>`), p);
    assert.match(h, new RegExp(`bijgewerkt (op )?<time datetime="${d}">`, 'i'), p);
    assert.match(h, /"datePublished": ?"2026-10-17"/, p);
    // Eerste alinea na de bijgewerkt-regel = direct antwoord van 40–60 woorden.
    const na = h.slice(h.indexOf('</h1>'));
    const eerste = tekst(na.slice(na.search(/<p( class="lead")?>(?!<)/)).match(/<p[^>]*>(.*?)<\/p>/s)[1]);
    const n = eerste.split(' ').filter((w) => /\w/.test(w)).length;
    assert.ok(n >= 40 && n <= 60, `${p}: direct antwoord ${n} woorden`);
    const faq = ld(h).find((x) => x['@type'] === 'FAQPage');
    assert.ok(faq && faq.mainEntity.length >= 3 && faq.mainEntity.length <= 5, `${p}: FAQPage`);
    const zichtbaar = [...h.matchAll(/<details><summary>(.*?)<\/summary><p>(.*?)<\/p><\/details>/gs)].map((m) => [tekst(m[1]), tekst(m[2])]);
    const k = (s) => tekst(s).replace(/\s+/g, '');
    for (const q of faq.mainEntity) assert.ok(zichtbaar.some(([v, a]) => k(v) === k(q.name) && k(a) === k(q.acceptedAnswer.text)), `${p}: ${q.name}`);
  }
  assert.equal(ld(read('dist/platformen/shopify/index.html')).find((x) => x['@type'] === 'FAQPage').mainEntity.length, SHOPIFY_FAQ.length);
  assert.match(read('dist/blog/b2b-webshop-beginnen/index.html'), /<title>B2B webshop platform vergelijken: 4 opties \(2026\)<\/title>/);
  for (const [p, d0] of [['/', '2026-12-02'], ['/blog/', '2026-11-24'], ['/platformen/', '2026-12-02'], ['/gidsen/', '2026-11-05']]) { // /platformen/ 2-12: partners eerst
    assert.ok(sm.includes(`<loc>https://shopmatch.nl${p}</loc><lastmod>${revisieDatum(p, d0)}</lastmod>`), p);
  }
});
