// AEO + CRO Golf 2 (pushdatum 2026-12-02): direct antwoord onder de H1 en FAQ met FAQPage-schema (CTA staat al direct onder de lead: E-CTA en platformkaart).
// Doelen (max 2): /platformen/shopify/ (1372 imp, 0 klikken) en /blog/b2b-webshop-beginnen/ (649 imp, 0 klikken), GSC 1-11 t/m 28-11-2026.
// Alleen cijfers die al op de pagina staan (bron: shopify.com/nl/prijzen en help.shopify.com, zie de bronregel). Hubs, icoontjes en footer niet tillen.
import { faqHtml } from './parts.mjs';
export const G2_UPD = '2026-12-02';
export const G2_PADEN = new Set(['/platformen/shopify/', '/blog/b2b-webshop-beginnen/']);
export const SHOPIFY_ANTWOORD = 'Shopify kost € 28 per maand voor Basic bij maandbetaling, of € 21 per maand bij jaarbetaling. Grow kost € 78 (€ 59 bij jaarbetaling) en Advanced € 384 (€ 289). Met Shopify Payments betaal je € 0,29 per iDEAL-betaling. Werk je met een externe betaalprovider, dan rekent Shopify op Basic 2% extra per transactie.';
export const SHOPIFY_FAQ = [
  ['Wat kost Shopify per maand?', 'Basic kost € 28 per maand bij maandbetaling en € 21 bij jaarbetaling. Grow kost € 78 (€ 59) en Advanced € 384 (€ 289). De prijspagina van Shopify vermeldt niet of btw inbegrepen is.'],
  ['Kan ik Shopify gratis proberen?', 'Ja. Shopify begint met een gratis proefperiode van 3 dagen. Bij de meeste abonnementen betaal je daarna de eerste 3 maanden € 1 per maand.'],
  ['Rekent Shopify transactiekosten?', 'Met Shopify Payments betaal je alleen per betaling, op Basic € 0,29 per iDEAL-betaling of 1,9% + € 0,25 per online kaartbetaling. Met een externe betaalprovider komt er 2% (Basic), 1% (Grow) of 0,6% (Advanced) per transactie bij.'],
  ['Wat kost Shopify het eerste jaar?', 'In ons rekenvoorbeeld met Basic en 240 iDEAL-bestellingen van € 50 kost Shopify € 405,60 bij maandbetaling en € 321,60 bij jaarbetaling. Btw, apps, een betaald thema en je domein tellen daarin niet mee.'],
  // 21-12 (zoekvolume, GSC 90d: 'shopify abonnement' 206, 'shopify pakketten' 127, 'shopify abonnementen' 100). Max. 5 vragen (AEO-regel Golf 2). Jaarprijzen en Plus nagekeken op shopify.com/nl/prijzen 21-12.
  ['Welke Shopify-abonnementen zijn er?', 'Shopify heeft vier abonnementen: Basic (€ 28 per maand, € 21 bij jaarbetaling), Grow (€ 78, € 59), Advanced (€ 384, € 289) en Plus vanaf € 2.100 per maand. Basic is voor solo-ondernemers; Plus is voor grote bedrijven.'],
];
const NL = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'];
const fmt = (d) => { const [y, m, dd] = d.split('-').map(Number); return `${dd} ${NL[m - 1]} ${y}`; };
const updatedTime = /((?:[Ll]aatst\s+)?(?:[Bb]ijgewerkt|[Uu]pdated)(?:\s+(?:op|on))?\s*:?\s*)(<time\b[^>]*datetime=")[^"]+("[^>]*>)[^<]*(<\/time>)/g;
const vervang = (s, oud, nieuw) => { if (!s.includes(oud)) throw new Error(`Golf 2: blok niet gevonden: ${oud.slice(0, 60)}`); return s.replace(oud, nieuw); };
/** Shopify: direct antwoord onder de H1, FAQ vóór Alternatieven. Daarna voor beide paden lastmod/bijgewerkt/dateModified = G2_UPD. */
export function g2Datum(p) {
  if (!G2_PADEN.has(p.path)) return p;
  let body = p.body;
  let schema = p.schema;
  if (p.path === '/platformen/shopify/') {
    body = vervang(body, '<p class="lead">Webshopplatform voor wie serieus wil verkopen, ook buiten Nederland.</p>', `<p class="lead">${SHOPIFY_ANTWOORD}</p>`);
    body = vervang(body, '<h2>Alternatieven</h2>', `<section class="faq-sec">${faqHtml(SHOPIFY_FAQ)}</section>\n<h2>Alternatieven</h2>`);
    schema = [...schema, { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: SHOPIFY_FAQ.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }];
  }
  body = body.replace(updatedTime, (_, label, open, close, end) => `${label}${open}${G2_UPD}${close}${fmt(G2_UPD)}${end}`);
  return { ...p, body, lastmod: G2_UPD, updated: G2_UPD, ...(p.stamp ? { stamp: { ...p.stamp, updated: G2_UPD } } : {}), ...(p.article ? { article: { ...p.article, updated: G2_UPD } } : {}),
    schema: schema.map((x) => ('dateModified' in x ? { ...x, dateModified: G2_UPD } : x)) };
}
