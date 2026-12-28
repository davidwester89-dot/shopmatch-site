// SEO/AEO-nachtrun 18-12 (pushdatum 2026-12-18): FAQ met FAQPage-schema op de vier platformpagina's die nog geen FAQ hadden.
// Alleen feiten die al op de pagina staan (pakketkaarten, checklist, voor- en nadelen). Lead en template blijven gelijk.
import { faqHtml } from './parts.mjs';
export const AEO18_UPD = '2026-12-18';
export const AEO18_PADEN = new Set(['/platformen/mijndomein/', '/platformen/woocommerce/', '/platformen/hostinger/', '/platformen/lightspeed/']);
const AEO18_LATER = { '/platformen/woocommerce/': '2026-12-22', '/platformen/mijndomein/': '2026-12-28' /* taalronde 28-12 */ }; // sitecheck 22-12: bronlink WooCommerce
const FAQ = {
  '/platformen/mijndomein/': [
    ['Wat kost Mijndomein MijnWebshop per maand?', 'Bij maandbetaling kost Start € 15, Plus € 29,50 en Pro € 43,50 per maand, excl. btw. Bij jaarbetaling is dat € 13,50, € 27 en € 40 per maand.'],
    ['Hoeveel producten kan ik verkopen bij Mijndomein?', 'Start is voor 25 producten, Plus voor 1.000 en Pro voor 20.000 producten.'],
    ['Kan ik iDEAL gebruiken in een Mijndomein-webshop?', 'Ja. Betalingen lopen via Mollie en Stripe, met iDEAL, Klarna, PayPal en Apple Pay.'],
    ['Kan ik MijnWebshop maandelijks opzeggen?', 'Nee. Je betaalt per maand, maar een pakket loopt 12 maanden en wordt automatisch verlengd.'],
  ],
  '/platformen/woocommerce/': [
    ['Wat kost een webshop met WooCommerce?', 'De plug-in is gratis, zonder abonnement of omzetaandeel. Hosting betaal je zelf: WooCommerce noemt US$ 25 tot US$ 350 per maand voor de meeste shops (ca. € 22 tot € 314, ECB-koers 27-10-2026). Betaalde extensies kosten US$ 29 tot US$ 299 per jaar per stuk (ca. € 26 tot € 268, ECB-koers 27-10-2026).'],
    ['Kan ik iDEAL gebruiken met WooCommerce?', 'Ja, via WooPayments of een betaalplug-in.'],
    ['Heb ik technische kennis nodig voor WooCommerce?', 'Meer dan bij een websitebouwer. Hosting, updates en beveiliging regel je zelf.'],
    ['Heeft WooCommerce een kassa voor een winkel?', 'Ja. WooCommerce POS werkt in de app op een tablet.'],
  ],
  '/platformen/hostinger/': [
    ['Wat kost Hostinger Website Bouwer?', 'Na de eerste looptijd kost Premium € 9,99, Onbeperkt € 16,99 en Cloud Startup € 23,99 per maand, excl. btw. Je betaalt de looptijd vooraf. De actuele instapprijs zie je bij Hostinger.'],
    ['Kan ik met Hostinger een webshop maken?', 'Ja, vanaf het Onbeperkt-pakket. Met Premium maak je een website zonder verkoop.'],
    ['Kan ik iDEAL gebruiken bij Hostinger?', 'Ja, via Stripe. Hostinger rekent 0% transactiekosten.'],
    ['Kan ik mijn geld terugkrijgen bij Hostinger?', 'Ja. Hostinger heeft 30 dagen geld-teruggarantie.'],
  ],
  '/platformen/lightspeed/': [
    ['Wat kost Lightspeed eCom per maand?', 'Bij maandbetaling kost Essential € 78, Advanced € 138 en Professional € 298 per maand. Bij jaarbetaling is dat € 68, € 120 en € 259 per maand.'],
    ['Kan ik met Lightspeed een webshop en kassa combineren?', 'Ja. Webshop en kassa komen van één leverancier, zodat je je voorraad in de winkel en online samen beheert.'],
    ['Heeft Lightspeed eCom B2B-functies?', 'Ja, in het Professional-pakket.'],
    ['Kan ik Lightspeed eCom maandelijks opzeggen?', 'Ja. Je abonnement is maandelijks op te zeggen en te wijzigen.'],
  ],
};
const NL = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'];
const fmt = (d) => { const [y, m, dd] = d.split('-').map(Number); return `${dd} ${NL[m - 1]} ${y}`; };
const updatedTime = /((?:[Ll]aatst\s+)?(?:[Bb]ijgewerkt|[Uu]pdated)(?:\s+(?:op|on))?\s*:?\s*)(<time\b[^>]*datetime=")[^"]+("[^>]*>)[^<]*(<\/time>)/g;
export function aeo18Datum(p) {
  if (!AEO18_PADEN.has(p.path)) return p;
  const upd = AEO18_LATER[p.path] || AEO18_UPD;
  const faq = FAQ[p.path];
  if (!p.body.includes('<h2>Alternatieven</h2>')) throw new Error(`AEO 18-12: geen Alternatieven-kop op ${p.path}`);
  let body = p.body.replace('<h2>Alternatieven</h2>', `<section class="faq-sec">${faqHtml(faq)}</section>\n<h2>Alternatieven</h2>`);
  body = body.replace(updatedTime, (_, label, open, close, end) => `${label}${open}${upd}${close}${fmt(upd)}${end}`);
  const schema = [...(p.schema || []), { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }];
  return { ...p, body, lastmod: upd, updated: upd, ...(p.stamp ? { stamp: { ...p.stamp, updated: upd } } : {}), ...(p.article ? { article: { ...p.article, updated: upd } } : {}),
    schema: schema.map((x) => ('dateModified' in x ? { ...x, dateModified: upd } : x)) };
}
