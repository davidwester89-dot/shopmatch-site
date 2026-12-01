// L7 JouwWeb-actie verlengd t/m 31 dec 2026 (pushdatum 2026-12-01).
// Officieel: jouwweb.nl/tarieven en /prijzen, 1-12-2026: "* ACTIE t/m 31 dec 2026 — Eerste 12 maanden 50%, daarna het standaardtarief."
// De drie pagina's met die einddatum in de body, plus /shop-match/ (js/lib/platforms.js). Hubs, icoontjes, footer en cookiewall niet tillen.
export const JA_UPD = '2026-12-01';
export const JA_PADEN = new Set([
  '/platformen/jouwweb/',
  '/webshop-beginnen-kosten/',
  '/blog/shopify-wix-jouwweb-kleine-webshop/',
  '/shop-match/', // client-side data: js/lib/platforms.js (actie-veld)
]);
const NL = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'];
const fmt = (d) => { const [y, m, dd] = d.split('-').map(Number); return `${dd} ${NL[m - 1]} ${y}`; };
const updatedTime = /((?:[Ll]aatst\s+)?(?:[Bb]ijgewerkt|[Uu]pdated)(?:\s+(?:op|on))?\s*:?\s*)(<time\b[^>]*datetime=")[^"]+("[^>]*>)[^<]*(<\/time>)/g;
/** Zet lastmod, zichtbare bijgewerkt-datum en dateModified op JA_UPD voor de drie actiepagina's. */
export function jaDatum(p) {
  if (!JA_PADEN.has(p.path)) return p;
  const DATUM = fmt(JA_UPD);
  const q = { ...p, lastmod: JA_UPD, updated: JA_UPD };
  if (q.stamp) q.stamp = { ...q.stamp, updated: JA_UPD };
  if (q.article) q.article = { ...q.article, updated: JA_UPD };
  if (q.schema) q.schema = q.schema.map((x) => ('dateModified' in x ? { ...x, dateModified: JA_UPD } : x));
  q.body = q.body.replace(updatedTime, (_, label, open, close, end) => `${label}${open}${JA_UPD}${close}${DATUM}${end}`);
  return q;
}
