// ToolMatch als aanbieder in de vergelijker en de match (besluit 29-12 en 30-12-2026).
// Geen platform waarmee je zelf bouwt, dus geen eigen pagina onder /platformen/. Zelfde maker als ShopMatch: altijd het label erbij.
// Feiten: toolmatch.nl/website-voorbeelden/, /website-laten-maken/ en de voorwaarden (29-12-2026).
// Prijs: een gewone website kost € 49 per maand (excl. btw). Een webshop krijgt vooraf een eigen prijs (besluit 29-12): noem daar geen bedrag bij.
export const TM = {
  naam: 'ToolMatch', soort: 'Webshop laten maken', bestFor: 'Webshop laten maken',
  kort: 'ToolMatch bouwt je webshop voor je en regelt daarna de hosting en het onderhoud.',
  min: ['Geen vaste prijs voor een webshop, je hoort vooraf wat het kost'], minSite: 'Voor boeken, reserveren of bestellen krijg je vooraf een aparte prijs',
  sitePrijs: 49,
};
export const TM_TAG = '<span class="ptag eigen">Van dezelfde maker</span>';
export const TM_PRIJS = 'Prijs op maat';
export const TM_NOOT = 'Je hoort vooraf wat het kost';
export const isTm = (id) => id === 'toolmatch';
/** site = bezoeker zoekt een website zonder verkoop: dan naar de pagina met de vaste prijs. */
export const tmUrl = (pagina, site = false) => `https://toolmatch.nl/${site ? 'website-laten-maken' : 'website-voorbeelden'}/?utm_source=sm&amp;utm_medium=zustersite&amp;utm_content=${pagina}`;
export const tmKnop = (pagina, cls = 'btn', { site = false, logo = '' } = {}) => `<a class="${cls}" href="${tmUrl(pagina, site)}" target="_blank" rel="noopener" data-vendor="ToolMatch" data-pos="${pagina}" data-cta="aitm">${logo}Bekijk ToolMatch</a>`;
