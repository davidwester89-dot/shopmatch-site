import { zonderB, bLinks } from './e-cta-b-helper.mjs';
import { revisieDatum } from './nuchter-datums-helper.mjs';
// Shopify-verdieping 17-11-2026 (SEO wk46): Plus, rekenvoorbeeld eerste jaar, tarieven per transactie, POS-link; L7-datum 17-11.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { SD_UPD, SD_PADEN } from '../src/l7-shopify-1211.mjs';
import { HB_UPD } from '../src/l7-hostinger-blog-1611.mjs';
import { F1_UPD, F1_PADEN } from '../src/l7-f1-neutraal-1611.mjs';
const read = (f) => readFileSync(f, 'utf8');
const tekst = (p) => read(`dist${p}index.html`).replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, '').replace(/<[^>]+>/g, ' ').replace(/&quot;/g, '"').replace(/\s+/g, ' ');

test('Shopify-verdieping 17-11: Plus, rekensom, POS-link, title ongewijzigd', () => {
  execSync('node build.mjs', { env: { ...process.env, BASE: '', PREVIEW: '', GO_LIVE: '1' } });
  // Rekensommen kloppen.
  assert.equal(12 * 28, 336); assert.equal(12 * 21, 252); assert.equal(Math.round(240 * 29) / 100, 69.6);
  assert.equal(336 + 69.6, 405.6); assert.equal(252 + 69.6, 321.6); assert.equal(240 * 1.2, 288); assert.equal(0.02 * 12000, 240);
  assert.equal(12 * 2100, 25200); assert.equal(2100 - 384, 1716);
  const t = tekst('/platformen/shopify/');
  assert.match(t, /Wat kost Shopify Plus\?/);
  assert.match(t, /Rekenvoorbeeld: wat kost Shopify het eerste jaar\?/);
  assert.match(t, /Kosten per transactie en Shopify Payments/);
  assert.match(t, /Totaal eerste jaar € 405,60 € 321,60/);
  const h = read('dist/platformen/shopify/index.html');
  assert.match(h, /<title>Shopify kosten per maand 2026: abonnementen en tarieven<\/title>/);
  assert.ok(h.includes('href="https://kassamatch.nl/aanbieders/shopify-pos/"'));
  for (const l of ['/vergelijken/shopify-vs-woocommerce/', '/vergelijken/shopify-vs-lightspeed/', '/webshop-beginnen-kosten/', '/blog/webshop-maken-met-ideal/', '/blog/shopify-wix-jouwweb-kleine-webshop/', '/shop-match/', '/vergelijken/']) assert.ok(h.includes(`href="${l}"`), l);
  // Geen nieuwe partnerlink in de verdieping: alleen de bestaande Shopify-knoppen (platform_top, platform_bottom).
  const v = h.slice(h.indexOf('Wat kost Shopify naast het abonnement?'), h.indexOf('class="out"'));
  // E-CTA-1 B (17-11, partnerkaart: onderwerp Shopify): alleen gelabelde Shopify-tekstlinks; geen andere partnerlink in de verdieping.
  assert.ok(bLinks(v).every((b) => b.vendor === 'shopify'));
  assert.doesNotMatch(zonderB(v), /rel="sponsored/);
});

test('L7: /platformen/shopify/ 18-11 door ALT_ZIN-bodywijziging; hub 18-11 door eigen body; datePublished 17-10', () => {
  const sm = read('dist/sitemap.xml');
  assert.ok(!SD_PADEN.has('/platformen/'));
  assert.deepEqual([...SD_PADEN], ['/platformen/shopify/']);
  // /platformen/shopify/ krijgt 18-11 (hbDatum na sdDatum) door de zichtbare ALT_ZIN-wijziging.
  for (const p of SD_PADEN) {
    assert.ok(sm.includes(`<loc>https://shopmatch.nl${p}</loc><lastmod>${revisieDatum(p, HB_UPD)}</lastmod>`), p);
    assert.match(read(`dist${p}index.html`), new RegExp(`bijgewerkt (op )?<time datetime="${revisieDatum(p, HB_UPD)}">`, 'i'), p);
    assert.match(read(`dist${p}index.html`), new RegExp(`"dateModified": ?"${revisieDatum(p, HB_UPD)}"`));
    assert.match(read(`dist${p}index.html`), /"datePublished": ?"2026-10-17"/);
  }
  // Hub /platformen/ heeft op 18-11 een eigen bodywijziging (Hostinger-prijstekst), niet alleen door dit Shopify-kind.
  assert.ok(sm.includes('<loc>https://shopmatch.nl/platformen/</loc><lastmod>2026-12-31</lastmod>')); // bronlinks 22-12 // 2-12: partners eerst // auteursnamen 6-12
  assert.match(read('dist/platformen/index.html'), /bijgewerkt (?:op )?<time datetime="2026-12-31">/i); // ToolMatch in de lijst; eerder bronlinks 22-12
  assert.doesNotMatch(read('dist/platformen/index.html'), /"dateModified": ?"2026-11-17"/);
});

// SEO-B1 45b6c11: de gelinkte blog spreekt de Shopify-pagina niet meer tegen (iDEAL € 0,29); L7 17-11 op die blog en hub /blog/.
test('SEO-B1 17-11: iDEAL € 0,29 in blog shopify-wix-jouwweb, blog en /blog/ op SD_UPD', () => {
  const b = tekst('/blog/shopify-wix-jouwweb-kleine-webshop/');
  assert.ok(b.includes('rekent Shopify € 0,29 per betaling bij Basic, Grow en Advanced'));
  assert.ok(!b.includes('een vast bedrag noemt Shopify niet'));
  const sm = read('dist/sitemap.xml');
  const blogP = '/blog/shopify-wix-jouwweb-kleine-webshop/';
  // F1 (18-11): eigen bodywijziging (JouwWeb-knop → bronlink); lastmod niet meer SD_UPD.
  assert.ok(F1_PADEN.has(blogP));
  assert.ok(sm.includes(`<loc>https://shopmatch.nl${blogP}</loc><lastmod>${revisieDatum(blogP, F1_UPD)}</lastmod>`), blogP);
  assert.match(read(`dist${blogP}index.html`), new RegExp(`bijgewerkt (op )?<time datetime="${revisieDatum(blogP, F1_UPD)}">`, 'i'));
  assert.match(read(`dist${blogP}index.html`), new RegExp(`"dateModified": ?"${revisieDatum(blogP, F1_UPD)}"`));
  // /blog/ body wijzigt door de nieuwere Hostinger-post (18-11); lastmod = max(updated) >= SD_UPD.
  const blogLm = sm.match(/<loc>https:\/\/shopmatch\.nl\/blog\/<\/loc><lastmod>(\d{4}-\d{2}-\d{2})<\/lastmod>/)?.[1];
  assert.ok(blogLm && blogLm >= SD_UPD, `/blog/ lastmod ${blogLm}`);
  assert.match(read('dist/blog/index.html'), new RegExp(`bijgewerkt (op )?<time datetime="${blogLm}">`, 'i'));
});
