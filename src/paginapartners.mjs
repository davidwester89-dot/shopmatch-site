// Partners die geen webshopplatform zijn (alleen knoppen in blogs). Apart van partnerlinks.js, dat ook client-side laadt.
// De match leest dit NOOIT: geen invloed op advies of volgorde.
// Trengo: direct programma (€400 per afgeronde demo). Trengo gaf per mail 4-12-2026 akkoord voor shopmatch.nl; zelfde demolink als ToolMatch.
export const PARTNERLINKS_PAGINA = {
  trengo: 'https://trengo.com/getdemo?kfl_ln=matchcheck-toolmatch',
};

/** Knop naar een paginapartner, met eigen knoptekst. rel sponsored nofollow noopener. */
export function partnerKnop(id, pos, tekst, cls = 'btn') {
  const href = PARTNERLINKS_PAGINA[id];
  if (!href) throw new Error('Onbekende paginapartner ' + id);
  return `<a class="${cls}" href="${href}" rel="sponsored nofollow noopener" target="_blank" data-vendor="${id}" data-pos="${pos}" data-cta="outbound">${tekst}</a>`;
}
