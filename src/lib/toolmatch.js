// ToolMatch als aanbieder in de vergelijker en de match (besluit 29-12 en 30-12-2026).
// Geen platform waarmee je zelf bouwt, dus geen eigen pagina onder /platformen/. Label Official Partner; op elke pagina en bij de uitslag staat één keer TM_MAKER.
// Feiten: toolmatch.nl/webshop-laten-maken/, /website-laten-maken/ en de voorwaarden (29-12-2026).
// Prijs: een gewone website kost € 49 per maand (excl. btw). Een webshop krijgt vooraf een eigen prijs (besluit 29-12): het bedrag van € 49 staat er daarom altijd bij als 'vanaf', met TM_NOOT ernaast (besluit 30-12).
export const TM = {
  naam: 'ToolMatch', soort: 'Webshop laten maken', bestFor: 'Webshop laten maken',
  kort: 'ToolMatch bouwt je webshop voor je en regelt daarna de hosting en het onderhoud.',
  min: ['De € 49 geldt voor de website. Voor de webshop krijg je vooraf een eigen prijs'], minSite: 'Voor boeken, reserveren of bestellen krijg je vooraf een aparte prijs',
  sitePrijs: 49,
};
// Zelfde label als de andere partners (besluit 30-12).
export const TM_TAG = '<span class="ptag">Partner<svg viewBox="0 0 20 20" aria-hidden="true" focusable="false"><path d="M5 10.5l3 3 7-7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></span>';
export const TM_MAKER = 'ToolMatch en ShopMatch zijn van dezelfde maker.';
export const TM_PRIJS = 'Vanaf € 49 p/m';
export const TM_NOOT = 'Website, excl. btw. Voor de webshop krijg je vooraf een eigen prijs';
export const isTm = (id) => id === 'toolmatch';
/** Webshop: pagina met wat je krijgt en wat het elders kost (31-12-2026). site = bezoeker zoekt een website zonder verkoop: dan naar de pagina met de vaste prijs. */
export const tmUrl = (pagina, site = false) => `https://toolmatch.nl/${site ? 'website-laten-maken' : 'webshop-laten-maken'}/?utm_source=sm&amp;utm_medium=zustersite&amp;utm_content=${pagina}`;
export const tmKnop = (pagina, cls = 'btn', { site = false, logo = '' } = {}) => `<a class="${cls}" href="${tmUrl(pagina, site)}" target="_blank" rel="noopener" data-vendor="ToolMatch" data-pos="${pagina}" data-cta="aitm">${logo}Bekijk ToolMatch</a>`;
