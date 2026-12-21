// Optimalisatie op zoekvolume 21-12-2026 (regel Dave: SEO en blogs op zoekvolume). Bodywijziging, dus deze pagina's tillen mee (L7).
// /platformen/shopify/: title + H1 op 'shopify kosten (per maand)' en 1 extra FAQ ('Welke Shopify-abonnementen zijn er?') (GSC 90d: 3.284 vertoningen, positie 75; Ahrefs NL 'shopify kosten' en 'shopify kosten per maand' >100, Easy).
// Inlink naar de nieuwe blog /blog/kleding-webshop-beginnen/ via 'Alternatieven' op /platformen/shopify/.
export const ZOEK21_UPD = '2026-12-21';
export const ZOEK21_PADEN = new Set(['/platformen/shopify/', '/blog/']); // /blog/: nieuwe kaart voor /blog/kleding-webshop-beginnen/
const IN_BUILD = () => (process.env.BUILD_DATE || process.env.PUSH_DATE || new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Amsterdam' })) >= ZOEK21_UPD;
const NL = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'];
const fmt = (d) => { const [y, m, dd] = d.split('-').map(Number); return `${dd} ${NL[m - 1]} ${y}`; };
const updatedTime = /((?:[Ll]aatst\s+)?(?:[Bb]ijgewerkt|[Uu]pdated)(?:\s+(?:op|on))?\s*:?\s*)(<time\b[^>]*datetime=")[^"]+("[^>]*>)[^<]*(<\/time>)/g;
export const zoek21Datum = (p) => (!ZOEK21_PADEN.has(p.path) || !IN_BUILD() ? p : {
  ...p, lastmod: ZOEK21_UPD, updated: ZOEK21_UPD,
  body: typeof p.body === 'string' ? p.body.replace(updatedTime, (_, label, open, close, end) => `${label}${open}${ZOEK21_UPD}${close}${fmt(ZOEK21_UPD)}${end}`) : p.body,
  ...(p.stamp ? { stamp: { ...p.stamp, updated: ZOEK21_UPD } } : {}),
  ...(p.article ? { article: { ...p.article, updated: ZOEK21_UPD } } : {}),
  ...(p.schema ? { schema: p.schema.map((x) => (x && 'dateModified' in x ? { ...x, dateModified: ZOEK21_UPD } : x)) } : {}),
});
