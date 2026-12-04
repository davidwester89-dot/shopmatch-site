// L7 Trengo-blog (pushdatum 2026-12-04). Nieuwe post /blog/klantenservice-webshop-trengo/ (datum uit content/blog) verschijnt
// in de bloglijst op de homepage (bodywijziging /) en op /blog/ (datum = nieuwste post). Alleen '/' moet hier expliciet naar 4-12.
export const TR_UPD = '2026-12-04';
export const TR_PADEN = new Set(['/']);
const NL = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'];
const fmt = (d) => { const [y, m, dd] = d.split('-').map(Number); return `${dd} ${NL[m - 1]} ${y}`; };
const amsterdamToday = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Amsterdam' }).format(new Date());
export function trDatum(p, today = process.env.BUILD_DATE || amsterdamToday()) {
  if (!TR_PADEN.has(p.path) || today < TR_UPD) return p;
  const q = { ...p, lastmod: TR_UPD };
  if (q.stamp) q.stamp = { ...q.stamp, updated: TR_UPD };
  if (q.article) q.article = { ...q.article, updated: TR_UPD };
  if (q.schema) q.schema = q.schema.map((x) => ('dateModified' in x ? { ...x, dateModified: TR_UPD } : x));
  q.body = q.body.replace(/bijgewerkt op <time datetime="\d{4}-\d{2}-\d{2}">[^<]*<\/time>/, `bijgewerkt op <time datetime="${TR_UPD}">${fmt(TR_UPD)}</time>`);
  return q;
}
