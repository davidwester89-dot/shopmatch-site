// L7 conversie-design (pushdatum 2026-12-02): homepage krijgt keuzekaarten met knop en een knop per rij in de platformtabel
// (bodywijziging /). Alleen '/' tilt; logo's in kleur en mobiele hero zijn alleen CSS.
export const DR_UPD = '2026-12-02';
// Plus: partners eerst met tag (Dave 2-12-2026) en de partnerzin zonder 'dat verandert de volgorde nooit' op elke pagina met een partnerblok.
// Sitecheck 2-12 avond: partnerzin overal kort ('Sommige links zijn partnerlinks.'), want partners staan bovenaan. Bodywijziging op deze pagina's.
export const NOOT_UPD = '2026-12-03'; // live na middernacht
export const NOOT_PADEN = new Set(['/blog/b2b-webshop-beginnen/', '/platformen/shopify/', '/beste-webshop-platform/', '/blog/dropshipping-webshop-maken/', '/blog/hostinger-website-webshop-kosten/', '/blog/shopify-wix-jouwweb-kleine-webshop/', '/gratis-website-maken/', '/platformen/hostinger/', '/platformen/wix/', '/shop-match/', '/vergelijken/shopify-vs-lightspeed/', '/vergelijken/shopify-vs-woocommerce/', '/vergelijken/wix-vs-jouwweb/', '/website-maken-zzp/']);
export const DR_PADEN = new Set(['/', '/vergelijken/', '/platformen/', '/over/', ...NOOT_PADEN]);
const NL = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'];
const fmt = (d) => { const [y, m, dd] = d.split('-').map(Number); return `${dd} ${NL[m - 1]} ${y}`; };
const updatedTime = /((?:[Ll]aatst\s+)?(?:[Bb]ijgewerkt|[Uu]pdated)(?:\s+(?:op|on))?\s*:?\s*)(<time\b[^>]*datetime=")[^"]+("[^>]*>)[^<]*(<\/time>)/g;
export function drDatum(p) {
  if (!DR_PADEN.has(p.path)) return p;
  const D = NOOT_PADEN.has(p.path) ? NOOT_UPD : DR_UPD;
  const body = p.body.replace(updatedTime, (_, label, open, close, end) => `${label}${open}${D}${close}${fmt(D)}${end}`);
  return { ...p, body, lastmod: D, updated: D, ...(p.stamp ? { stamp: { ...p.stamp, updated: D } } : {}), ...(p.article ? { article: { ...p.article, updated: D } } : {}),
    schema: (p.schema || []).some((x) => 'dateModified' in x) ? p.schema.map((x) => ('dateModified' in x ? { ...x, dateModified: D } : x)) : (p.schema || []).map((x, i) => (i === 0 ? { ...x, dateModified: D } : x)) };
}
// Partnerzin op pagina's waar partners bovenaan staan (Dave 2-12-2026): zonder 'dat verandert de volgorde nooit'.
export const PEERST_PADEN = new Set(['/', '/vergelijken/', '/platformen/']);
export const NOOT_KORT = '<p class="pnoot">Sommige links zijn partnerlinks.</p>';
export const kortNoot = (path, html, noot) => (PEERST_PADEN.has(path) ? html.replaceAll(noot, NOOT_KORT) : html);
