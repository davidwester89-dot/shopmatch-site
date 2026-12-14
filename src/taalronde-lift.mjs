// Taalronde 14-12-2026: kleine taal- en stijlfixes in de lopende tekst. Bodywijziging, dus de pagina tilt mee (L7).
// Na tilAuteur in de keten in build.mjs. /blog/ tilt mee door de gewijzigde kaarttekst (Hostinger).
export const TAAL_UPD = '2026-12-14';
export const TAAL_PADEN = new Set([
  '/blog/klantenservice-webshop-trengo/', // "nog open staan" -> "nog openstaan"
  '/blog/', // 14-12: kaarttekst Hostinger-blog "Website Bouwer" (zo noemt Hostinger NL het product)
]);
const IN_BUILD = () => (process.env.BUILD_DATE || process.env.PUSH_DATE || new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Amsterdam' })) >= TAAL_UPD;
export const tilTaal = (pg) => (!TAAL_PADEN.has(pg.path) || !IN_BUILD() ? pg : {
  ...pg, lastmod: TAAL_UPD,
  ...(pg.stamp ? { stamp: { ...pg.stamp, updated: TAAL_UPD } } : {}),
  ...(pg.article ? { article: { ...pg.article, updated: TAAL_UPD } } : {}),
  ...(pg.schema ? { schema: pg.schema.map((x) => (x && 'dateModified' in x ? { ...x, dateModified: TAAL_UPD } : x)) } : {}),
});
