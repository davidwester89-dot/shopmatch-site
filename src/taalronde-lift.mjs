// Taalronde 14-12-2026: kleine taal- en stijlfixes in de lopende tekst. Bodywijziging, dus de pagina tilt mee (L7).
// Na tilAuteur in de keten in build.mjs. /blog/ tilt mee door de gewijzigde kaarttekst (Hostinger).
export const TAAL_UPD = '2026-12-14';
export const TAAL_PADEN = new Set([
  '/blog/klantenservice-webshop-trengo/', // "nog open staan" -> "nog openstaan"
  '/', // 14-12 (Dave: advies): "webshopplatforms" zoals in de title van /platformen/
  '/blog/', // 14-12: kaarttekst Hostinger-blog "Website Bouwer" (zo noemt Hostinger NL het product)
  '/vergelijken/', // 14-12 (Dave): uitleg- en tellerregel onder het platformfilter weg
]);
export const TAAL21_UPD = '2026-12-21';
export const TAAL27_UPD = '2026-12-27';
export const TAAL27_PADEN = new Set(['/', // homepage opnieuw opgezet (src/home.mjs); andere pagina's hielden dezelfde inhoud
  '/blog/shopify-wix-jouwweb-kleine-webshop/', '/blog/dropshipping-webshop-maken/']); // taalronde 27-12
export const TAAL31_UPD = '2026-12-31';
export const TAAL31_PADEN = new Set(['/blog/hostinger-website-webshop-kosten/', '/', '/vergelijken/', '/platformen/', '/beste-webshop-platform/', '/shop-match/', // 31-12: de ToolMatch-link gaat naar toolmatch.nl/webshop-laten-maken/
  '/platformen/jouwweb/', '/webshop-beginnen-kosten/', '/blog/shopify-wix-jouwweb-kleine-webshop/']); // 31-12: JouwWeb-actie afgelopen en weggehaald
export const TAAL30_UPD = '2026-12-30';
export const TAAL30_PADEN = new Set(['/', '/vergelijken/', '/platformen/', '/beste-webshop-platform/', '/shop-match/']); // 30-12: ToolMatch doet volledig mee, ook in de match
export const TAAL29_UPD = '2026-12-29';
export const JAAR27_UPD = '2027-01-01';
export const JAAR27_PADEN = new Set(['/', '/beste-webshop-platform/', '/gidsen/', '/platformen/squarespace/', '/vergelijken/', '/blog/', '/blog/kleding-webshop-beginnen/']); // jaarwissel 1-1-2027: H1, koppen en kaarten naar 2027
export const TAAL29_PADEN = new Set(['/', '/vergelijken/', '/platformen/', '/beste-webshop-platform/']); // 29-12: ToolMatch in de overzichten (src/toolmatch.mjs)
export const TAAL26_UPD = '2026-12-26';
export const TAAL26_PADEN = new Set(['/website-maken-zzp/', '/platformen/jouwweb/', '/blog/b2b-webshop-beginnen/']); // laatste twee: zoekwoordronde 26-12; // taalronde 26-12
export const TAAL25_UPD = '2026-12-25';
export const TAAL25_PADEN = new Set(['/platformen/squarespace/']); // taalronde 25-12
export const TAAL24_UPD = '2026-12-24';
export const TAAL24_PADEN = new Set(['/platformen/jouwweb/']); // taalronde 24-12
export const TAAL23_UPD = '2026-12-23';
export const TAAL23_PADEN = new Set(['/platformen/shopify/', '/blog/webshop-maken-met-ideal/', '/blog/b2b-webshop-beginnen/']); // taalronde 23-12
export const TAAL22_UPD = '2026-12-22';
export const TAAL22_PADEN = new Set(['/blog/kleding-webshop-beginnen/', '/blog/hostinger-website-webshop-kosten/',
  '/platformen/wix/', '/platformen/jouwweb/', '/blog/b2b-webshop-beginnen/',
  // sitecheck 22-12: verhuisde bronlinks (WooCommerce, Trengo, iDEAL)
  '/beste-webshop-platform/', '/platformen/', '/platformen/woocommerce/', '/shop-match/', '/vergelijken/shopify-vs-woocommerce/', '/blog/klantenservice-webshop-trengo/', '/blog/webshop-maken-met-ideal/']); // tweede regel: AEO 22-12, antwoorden op vragen uit GSC; eerste regel: // 22-12: linktekst i.p.v. kaal pad (Hostinger-blog), 'kost ongeveer', 'Levertijd', KvK
export const TAAL21_PADEN = new Set(['/']); // 21-12: geen dubbele zin 'Hosting inbegrepen' op de JouwWeb-kaart
const IN_BUILD = (d = TAAL_UPD) => (process.env.BUILD_DATE || process.env.PUSH_DATE || new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Amsterdam' })) >= d;
const NL = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'];
const fmt = (d) => { const [y, m, dd] = d.split('-').map(Number); return `${dd} ${NL[m - 1]} ${y}`; };
export const tilTaal = (pg) => { const d = JAAR27_PADEN.has(pg.path) && IN_BUILD(JAAR27_UPD) ? JAAR27_UPD : TAAL31_PADEN.has(pg.path) && IN_BUILD(TAAL31_UPD) ? TAAL31_UPD : TAAL30_PADEN.has(pg.path) && IN_BUILD(TAAL30_UPD) ? TAAL30_UPD : TAAL29_PADEN.has(pg.path) && IN_BUILD(TAAL29_UPD) ? TAAL29_UPD : TAAL27_PADEN.has(pg.path) && IN_BUILD(TAAL27_UPD) ? TAAL27_UPD : TAAL26_PADEN.has(pg.path) && IN_BUILD(TAAL26_UPD) ? TAAL26_UPD : TAAL25_PADEN.has(pg.path) && IN_BUILD(TAAL25_UPD) ? TAAL25_UPD : TAAL24_PADEN.has(pg.path) && IN_BUILD(TAAL24_UPD) ? TAAL24_UPD : TAAL23_PADEN.has(pg.path) && IN_BUILD(TAAL23_UPD) ? TAAL23_UPD : TAAL22_PADEN.has(pg.path) && IN_BUILD(TAAL22_UPD) ? TAAL22_UPD : TAAL21_PADEN.has(pg.path) && IN_BUILD(TAAL21_UPD) ? TAAL21_UPD : TAAL_UPD; return (d === TAAL_UPD && !TAAL_PADEN.has(pg.path)) || !IN_BUILD(d) ? pg : {
  ...pg, lastmod: d,
  ...(pg.path === '/' && typeof pg.body === 'string' ? { body: pg.body.replace(/bijgewerkt op <time datetime="\d{4}-\d{2}-\d{2}">[^<]*<\/time>/, `bijgewerkt op <time datetime="${d}">${fmt(d)}</time>`) } : {}),
  ...(pg.stamp ? { stamp: { ...pg.stamp, updated: d } } : {}),
  ...(pg.article ? { article: { ...pg.article, updated: d } } : {}),
  ...(pg.schema ? { schema: pg.schema.map((x) => (x && 'dateModified' in x ? { ...x, dateModified: d } : x)) } : {}),
}; };
