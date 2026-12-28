// Welk beeld hoort bij welke pagina (zie aankleding.mjs). De eerste regel die past, telt. Beelden: src/assets/img/kop/<naam>.webp en <naam>-k.webp.
// Nieuwe pagina's en blogs krijgen vanzelf een beeld via de woorden in het adres; wil je iets anders, zet dan een regel bovenaan.
export const REGELS = [
  [/^\/$/, null],
  [/^\/blog\/$/, 'blog'], [/^\/(gidsen|bronnen)\/$/, 'gidsen'], [/^\/contact\//, 'contact'], [/^\/(privacy|disclaimer|voorwaarden)\//, 'privacy'],
  [/^\/over\//, 'platform'], [/shop-match/, 'platform'], [/^\/vergelijken\/$/, 'vergelijken'], [/-vs-/, 'versus'],
  [/herroeping|retour/, 'retour'], [/klantenservice|trengo/, 'klant'], [/dropship|b2b/, 'dozen'], [/kleding/, 'kleding'], [/ideal|betaal/, 'ideal'],
  [/kosten|prijs/, 'kosten'], [/2027/, 'jaar2027'], [/^\/platformen\/$/, 'platform'], [/lightspeed|woocommerce|groot/, 'groot'],
  [/website|squarespace|wix|jouwweb|mijndomein|hostinger/, 'website'], [/beste|kleine/, 'vergelijken'], [/^\//, 'platform'],
];
// Groot beeld halverwege een lang artikel (vóór het derde kopje).
export const MIDDEN = [
  [/^\/(platformen\/$|gidsen|bronnen|contact|privacy|disclaimer|over|shop-match|vergelijken)/, null],
  [/dropship|b2b/, 'ideal'], [/kleding|ideal|platformen\/shopify/, 'dozen'], [/herroeping/, 'dozen'], [/klantenservice/, 'platform'], [/website|squarespace|wix|jouwweb|mijndomein|hostinger/, 'platform'],
  [/kosten/, 'ideal'], [/^\//, 'dozen'],
];
export const SLOT = {
  overslaan: /^\/(privacy|disclaimer|bronnen)\//,
  beeld: (pad) => (/shop-match/.test(pad) ? 'vergelijken' : /^\/(over|platformen\/$)/.test(pad) ? 'dozen' : 'platform'),
  blok: (pad, base) => (/shop-match/.test(pad)
    ? { kop: 'Liever alles naast elkaar?', zin: 'Bekijk alle webshopplatforms op prijs, betaalmethodes en functies.', knop: `<a class="btn" href="${base}/vergelijken/">Platforms vergelijken</a>` }
    : { kop: 'Welk platform past bij jouw webshop?', zin: 'Een paar vragen over je winkel en je weet welk platform past en wat het per maand kost.', knop: `<a class="btn" href="${base}/shop-match/" data-cta="slot_match">Doe de ShopMatch</a>` }),
};
export const KAART_OVERSLAAN = /^$/; // pagina's waar kaarten geen beeld krijgen
export const EIGEN = {}; // voor(html, pad) en na(html, pad, beeld): extra stappen voor deze site
