// Onafhankelijke verwachting voor de stijlrelease van 24 november 2026.
export const STIJL_PADEN = new Set([
  "/blog/hostinger-website-webshop-kosten/",
  "/blog/b2b-webshop-beginnen/",
  "/blog/herroepingsknop-webshop/",
  "/blog/shopify-wix-jouwweb-kleine-webshop/",
  "/blog/webshop-maken-met-ideal/",
  "/platformen/shopify/"
]);
// 24-11 (wk47 dropshipping-blog): nieuwe post + bloglijst op / en /blog/ (eigen bodywijziging); latere datum wint.
// Alleen verwachten als de post in de build zit (BUILD_DATE/PUSH_DATE of Amsterdam-vandaag ≥ 24-11).
export const DS_PADEN = new Set(['/', '/blog/', '/blog/dropshipping-webshop-maken/']);
const amsterdamToday = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Amsterdam' }).format(new Date());
export const buildDag = () => process.env.BUILD_DATE || process.env.PUSH_DATE || amsterdamToday();
// 25-11 (wk47 JouwWeb-tarieven): eigen bodywijziging op /platformen/jouwweb/ (src/l7-jouwweb-tarieven-2311.mjs).
// Onvoorwaardelijk, net als jwDatum in de build: de body van die pagina wijzigt ongeacht de bouwdatum.
export const JW_PADEN_TEST = new Set(['/platformen/jouwweb/']);
// 1-12 (JouwWeb-actie t/m 31-12-2026): eigen bodywijziging op drie pagina's (src/l7-jouwweb-actie-0112.mjs). Hubs niet tillen.
export const JA_PADEN_TEST = new Set(['/platformen/jouwweb/', '/webshop-beginnen-kosten/', '/blog/shopify-wix-jouwweb-kleine-webshop/', '/shop-match/']);
// 2-12 (AEO + CRO Golf 2): eigen bodywijziging op twee pagina's (src/l7-golf2-0212.mjs). Hubs niet tillen.
export const G2_PADEN_TEST = new Set(['/platformen/shopify/', '/blog/b2b-webshop-beginnen/']);
// 2-12 (conversie-design): eigen bodywijziging op de homepage (src/l7-design-0212.mjs).
export const DR_PADEN_TEST = new Set(['/', '/vergelijken/', '/platformen/', '/over/']);
// Sitecheck 2-12 (live 3-12): partnerzin kort.
export const NOOT_PADEN_TEST = new Set(['/blog/b2b-webshop-beginnen/', '/platformen/shopify/', '/beste-webshop-platform/', '/blog/dropshipping-webshop-maken/', '/blog/hostinger-website-webshop-kosten/', '/blog/shopify-wix-jouwweb-kleine-webshop/', '/gratis-website-maken/', '/platformen/hostinger/', '/platformen/wix/', '/shop-match/', '/vergelijken/shopify-vs-lightspeed/', '/vergelijken/shopify-vs-woocommerce/', '/vergelijken/wix-vs-jouwweb/', '/website-maken-zzp/']);
// 4-12 (Trengo-blog): nieuwe post + bloglijst op / en /blog/; alleen als de post in de build zit.
export const TR_PADEN_TEST = new Set(['/', '/blog/', '/blog/klantenservice-webshop-trengo/']);
// 6-12 (SEO/AEO-ronde): direct antwoord + FAQ op Wix en JouwWeb.
export const AEO6_PADEN_TEST = new Set(['/platformen/wix/', '/platformen/jouwweb/', '/', '/platformen/squarespace/']); // '/': audit 6-12 (JouwWeb niet dubbel in Beste keuze)
// Auteursnamen 6-12 (Dave): Nederlandse naam i.p.v. 'Redactie', bodywijziging op deze pagina's.
export const AUTEUR_TEST = new Set(['/beste-webshop-platform/', '/blog/b2b-webshop-beginnen/', '/blog/dropshipping-webshop-maken/', '/blog/herroepingsknop-webshop/', '/blog/hostinger-website-webshop-kosten/', '/blog/klantenservice-webshop-trengo/', '/blog/shopify-wix-jouwweb-kleine-webshop/', '/blog/webshop-maken-met-ideal/', '/gratis-website-maken/', '/over/', '/platformen/hostinger/', '/platformen/', '/platformen/lightspeed/', '/platformen/mijndomein/', '/platformen/shopify/', '/platformen/woocommerce/', '/vergelijken/', '/vergelijken/shopify-vs-lightspeed/', '/vergelijken/shopify-vs-woocommerce/', '/vergelijken/wix-vs-jouwweb/', '/webshop-beginnen-kosten/', '/website-maken-zzp/']);
// 14-12 taalronde: /blog/ (kaarttekst Hostinger) en de Trengo-post tillen mee (alleen in builds vanaf 14-12).
export const TAAL14_TEST = new Set(['/', '/blog/', '/blog/klantenservice-webshop-trengo/', '/vergelijken/']);
export const AEO18_TEST = new Set(['/platformen/mijndomein/', '/platformen/woocommerce/', '/platformen/hostinger/', '/platformen/lightspeed/']); // SEO/AEO-nachtrun 18-12: FAQ + FAQPage
// 21-12 SEO/blog op zoekvolume (src/l7-zoek-2112.mjs).
export const ZOEK21_TEST = new Set(['/platformen/shopify/', '/blog/']);
export const revisieDatum = (pad, vorige) => (pad === '/blog/postnl-tarieven-2027-webshop/' && buildDag() >= '2027-01-02') ? '2027-01-02' /* taalronde 2-1 */ : (['/', '/beste-webshop-platform/', '/gidsen/', '/platformen/squarespace/', '/vergelijken/', '/blog/', '/blog/kleding-webshop-beginnen/' /* PostNL-blog */].includes(pad) && buildDag() >= '2027-01-01') ? '2027-01-01' /* jaarwissel */ : (['/blog/hostinger-website-webshop-kosten/', '/', '/vergelijken/', '/platformen/', '/beste-webshop-platform/', '/shop-match/', '/platformen/jouwweb/', '/webshop-beginnen-kosten/', '/blog/shopify-wix-jouwweb-kleine-webshop/'].includes(pad) && buildDag() >= '2026-12-31') ? '2026-12-31' /* ToolMatch-link naar de webshoppagina; JouwWeb-actie weg */ : (['/', '/vergelijken/', '/platformen/', '/beste-webshop-platform/', '/shop-match/'].includes(pad) && buildDag() >= '2026-12-30') ? '2026-12-30' /* ToolMatch doet volledig mee */ : (['/', '/vergelijken/', '/platformen/', '/beste-webshop-platform/'].includes(pad) && buildDag() >= '2026-12-29') ? '2026-12-29' /* ToolMatch in de overzichten */ : (pad === '/platformen/mijndomein/' && buildDag() >= '2026-12-28') ? '2026-12-28' /* taalronde 28-12 */ : (['/' /* homepage opnieuw opgezet */, '/blog/shopify-wix-jouwweb-kleine-webshop/', '/blog/dropshipping-webshop-maken/'].includes(pad) && buildDag() >= '2026-12-27') ? '2026-12-27' /* taalronde 27-12 */ : (['/website-maken-zzp/', '/platformen/jouwweb/', '/blog/b2b-webshop-beginnen/' /* zoekwoordronde 26-12 */].includes(pad) && buildDag() >= '2026-12-26') ? '2026-12-26' /* taalronde 26-12 */ : (pad === '/platformen/squarespace/' && buildDag() >= '2026-12-25') ? '2026-12-25' /* taalronde 25-12 */ : (pad === '/platformen/jouwweb/' && buildDag() >= '2026-12-24') ? '2026-12-24' /* taalronde 24-12 */ : (['/platformen/shopify/', '/blog/webshop-maken-met-ideal/', '/blog/b2b-webshop-beginnen/'].includes(pad) && buildDag() >= '2026-12-23') ? '2026-12-23' /* taalronde 23-12 */ : (['/blog/kleding-webshop-beginnen/', '/blog/hostinger-website-webshop-kosten/', '/platformen/wix/', '/platformen/jouwweb/', '/blog/b2b-webshop-beginnen/' /* AEO 22-12 */, '/beste-webshop-platform/', '/platformen/', '/platformen/woocommerce/', '/shop-match/', '/vergelijken/shopify-vs-woocommerce/', '/blog/klantenservice-webshop-trengo/', '/blog/webshop-maken-met-ideal/' /* bronlinks 22-12 */].includes(pad) && buildDag() >= '2026-12-22') ? '2026-12-22' /* taalronde 22-12 */ : (ZOEK21_TEST.has(pad) && buildDag() >= '2026-12-21') ? '2026-12-21' : (pad === '/' && buildDag() >= '2026-12-21') ? '2026-12-21' /* taalronde 21-12 */ : (AEO18_TEST.has(pad) && buildDag() >= '2026-12-18') ? '2026-12-18' : (TAAL14_TEST.has(pad) && buildDag() >= '2026-12-14') ? '2026-12-14' : AUTEUR_TEST.has(pad) ? '2026-12-06' : AEO6_PADEN_TEST.has(pad) ? '2026-12-06' : (TR_PADEN_TEST.has(pad) && buildDag() >= '2026-12-04') ? '2026-12-04' : NOOT_PADEN_TEST.has(pad) ? '2026-12-03' : DR_PADEN_TEST.has(pad) ? '2026-12-02' : G2_PADEN_TEST.has(pad) ? '2026-12-02' : JA_PADEN_TEST.has(pad) ? '2026-12-01' : JW_PADEN_TEST.has(pad) ? '2026-11-25' : (DS_PADEN.has(pad) && buildDag() >= '2026-11-24') ? '2026-11-24' : STIJL_PADEN.has(pad) ? '2026-11-24' : vorige;
