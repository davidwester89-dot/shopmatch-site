// Taalronde 14-12-2026: kleine taal- en stijlfixes in de lopende tekst. Bodywijziging, dus de pagina tilt mee (L7).
// Na tilAuteur in de keten in build.mjs. Hubs tillen niet mee (geen eigen bodywijziging).
export const TAAL_UPD = '2026-12-14';
export const TAAL_PADEN = new Set([
  '/blog/klantenservice-webshop-trengo/', // "nog open staan" -> "nog openstaan"
]);
export const tilTaal = (pg) => (!TAAL_PADEN.has(pg.path) ? pg : {
  ...pg, lastmod: TAAL_UPD,
  ...(pg.stamp ? { stamp: { ...pg.stamp, updated: TAAL_UPD } } : {}),
  ...(pg.article ? { article: { ...pg.article, updated: TAAL_UPD } } : {}),
  ...(pg.schema ? { schema: pg.schema.map((x) => (x && 'dateModified' in x ? { ...x, dateModified: TAAL_UPD } : x)) } : {}),
});
