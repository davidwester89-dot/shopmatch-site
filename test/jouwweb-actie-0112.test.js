// L7 1-12: JouwWeb-actie t/m 31 dec 2026. Drie body-pagina's + /shop-match/ (platforms.js). Hubs, footer, cookiewall niet tillen.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { JA_UPD, JA_PADEN } from '../src/l7-jouwweb-actie-0112.mjs';
import { NOOT_PADEN_TEST, TR_PADEN_TEST, buildDag, AEO6_PADEN_TEST, AUTEUR_TEST } from './nuchter-datums-helper.mjs';

const read = (p) => readFileSync(p, 'utf8');
const TEKST_PADEN = ['/platformen/jouwweb/', '/webshop-beginnen-kosten/', '/blog/shopify-wix-jouwweb-kleine-webshop/'];

test('L7 1-12: JouwWeb-actiepagina\'s en /shop-match/ op 2026-12-01; hubs ongewijzigd', () => {
  execSync('node build.mjs', { env: { ...process.env, BASE: '', PREVIEW: '', GO_LIVE: '1' }, stdio: 'ignore' });
  assert.equal(JA_UPD, '2026-12-01');
  const sm = read('dist/sitemap.xml');
  for (const p of JA_PADEN) {
    assert.match(sm, new RegExp(`<loc>https://shopmatch\\.nl${p.replace(/[/.]/g, '\\$&')}</loc><lastmod>${buildDag() >= '2026-12-31' ? '2026-12-31' /* actie afgelopen; ToolMatch in de match */ : p === '/blog/shopify-wix-jouwweb-kleine-webshop/' && buildDag() >= '2026-12-27' ? '2026-12-27' /* taalronde 27-12 */ : p === '/platformen/jouwweb/' && buildDag() >= '2026-12-26' ? '2026-12-26' /* zoekwoordronde 26-12 */ : ['/platformen/jouwweb/', '/shop-match/', '/beste-webshop-platform/'].includes(p) && buildDag() >= '2026-12-22' ? '2026-12-22' /* AEO en bronlinks 22-12 */ : AEO6_PADEN_TEST.has(p) || AUTEUR_TEST.has(p) ? '2026-12-06' : NOOT_PADEN_TEST.has(p) ? '2026-12-03' : JA_UPD}</lastmod>`), p);
    const h = read(`dist${p}index.html`);
    assert.match(h, new RegExp(`bijgewerkt (op )?<time datetime="${buildDag() >= '2026-12-31' ? '2026-12-31' /* actie afgelopen; ToolMatch in de match */ : p === '/blog/shopify-wix-jouwweb-kleine-webshop/' && buildDag() >= '2026-12-27' ? '2026-12-27' /* taalronde 27-12 */ : p === '/platformen/jouwweb/' && buildDag() >= '2026-12-26' ? '2026-12-26' /* zoekwoordronde 26-12 */ : ['/platformen/jouwweb/', '/shop-match/', '/beste-webshop-platform/'].includes(p) && buildDag() >= '2026-12-22' ? '2026-12-22' /* AEO en bronlinks 22-12 */ : AEO6_PADEN_TEST.has(p) || AUTEUR_TEST.has(p) ? '2026-12-06' : NOOT_PADEN_TEST.has(p) ? '2026-12-03' : JA_UPD}">`, 'i'), p); // auteursnamen 6-12
    assert.match(h, new RegExp(`"dateModified": ?"${buildDag() >= '2026-12-31' ? '2026-12-31' /* actie afgelopen; ToolMatch in de match */ : p === '/blog/shopify-wix-jouwweb-kleine-webshop/' && buildDag() >= '2026-12-27' ? '2026-12-27' /* taalronde 27-12 */ : p === '/platformen/jouwweb/' && buildDag() >= '2026-12-26' ? '2026-12-26' /* zoekwoordronde 26-12 */ : ['/platformen/jouwweb/', '/shop-match/', '/beste-webshop-platform/'].includes(p) && buildDag() >= '2026-12-22' ? '2026-12-22' /* AEO en bronlinks 22-12 */ : AEO6_PADEN_TEST.has(p) || AUTEUR_TEST.has(p) ? '2026-12-06' : NOOT_PADEN_TEST.has(p) ? '2026-12-03' : JA_UPD}"`), p); // auteursnamen 6-12
  }
  for (const p of TEKST_PADEN) {
    assert.doesNotMatch(read(`dist${p}index.html`), /12 maanden 50%|JouwWeb-actie/, p); // actie liep t/m 31-12-2026
  }
  for (const [p, d] of [['/blog/', buildDag() >= '2027-01-01' ? '2027-01-01' /* PostNL-blog */ : buildDag() >= '2026-12-21' ? '2026-12-21' /* kledingblog 21-12 */ : buildDag() >= '2026-12-14' ? '2026-12-14' /* taalronde 14-12 */ : TR_PADEN_TEST.has('/blog/') && buildDag() >= '2026-12-04' ? '2026-12-04' : '2026-11-24'], ['/platformen/', buildDag() >= '2026-12-31' ? '2026-12-31' /* ToolMatch doet mee */ : buildDag() >= '2026-12-29' ? '2026-12-29' /* ToolMatch in de lijst */ : '2026-12-22' /* bronlinks 22-12 */], ['/gidsen/', buildDag() >= '2027-01-01' ? '2027-01-01' /* jaarwissel */ : '2026-11-05'], ['/privacy/', '2026-12-25' /* bezoekteller 25-12 */]]) {
    assert.match(sm, new RegExp(`<loc>https://shopmatch\\.nl${p.replace(/[/.]/g, '\\$&')}</loc><lastmod>${d}</lastmod>`), p);
  }
});
