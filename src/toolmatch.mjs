// ToolMatch in de overzichten (Dave, 29-12-2026: "Zet toolmatch bij de vergelijkers op Shopmatch").
// ToolMatch bouwt een webshop vóór je; het is geen platform waarmee je zelf bouwt. Daarom staat het NIET in PLATFORMS:
// de match, de prijsschuif en de teller "7 platforms" blijven zoals ze zijn. Zelfde eigenaar als ShopMatch, dus eigen label
// "Van dezelfde maker" en nooit "Official Partner". Plek: na de partners, vóór de andere platforms.
// Feiten: toolmatch.nl/website-voorbeelden/ en de voorwaarden (29-12-2026). Een webshop krijgt een prijs per klant,
// vooraf (keuze Dave 29-12): noem hier dus geen bedrag, ook niet de € 49 van een gewone website.
import { PUNTEN, IDS_PUNTEN, punt } from './lib/checklist.js';
import { esc } from './layout.mjs';
import { fv } from './parts.mjs';

const F = {
  ideal: { v: 'ja', t: 'Via een betaaldienst zoals Mollie' },
  nl: { v: 'ja', t: 'Nederlandse aanbieder' },
  hosting: { v: 'ja', t: 'Hosting en onderhoud inbegrepen' },
  proberen: { v: 'deels', t: 'Eerst een gratis voorbeeld van je site' },
};
const KORT = 'ToolMatch bouwt je webshop voor je en regelt daarna de hosting en het onderhoud.';
const TAG = '<span class="ptag eigen">Van dezelfde maker</span>';
const PRIJS = 'Prijs op maat';
const PRIJS_NOOT = 'Je hoort vooraf wat het kost';
const logo = (maat, w, h) => `<img class="plogo plogo-${maat}" src="/logos/toolmatch.svg" alt="ToolMatch" width="${w}" height="${h}" loading="lazy" decoding="async">`;
export const tmUrl = (pagina) => `https://toolmatch.nl/website-voorbeelden/?utm_source=sm&amp;utm_medium=zustersite&amp;utm_content=${pagina}`;
export const tmKnop = (pagina, cls = 'btn') => `<a class="${cls}" href="${tmUrl(pagina)}" target="_blank" rel="noopener" data-vendor="ToolMatch" data-pos="${pagina}" data-cta="aitm">Bekijk ToolMatch</a>`;

/** Rij in de tabel op /vergelijken/. data-prijs hoog: zonder vast bedrag valt de rij weg bij een budgetfilter en komt hij bij sorteren op prijs onderaan. */
export const tmRij = () => `<tr data-id="toolmatch" data-prijs="999999" data-max="nv" data-score="${IDS_PUNTEN.reduce((s, k) => s + punt(F[k]?.v), 0)}" ${IDS_PUNTEN.map((k) => `data-${k}="${F[k]?.v || 'nv'}"`).join(' ')}><th scope="row"><span class="rowlogo">${logo('sm', 100, 30)}</span><a href="${tmUrl('vergelijken')}" target="_blank" rel="noopener" data-vendor="ToolMatch" data-pos="vergelijken" data-cta="aitm">ToolMatch</a>${TAG}<span class="fnote">Webshop laten maken</span></th><td class="n" data-l="Verkopen vanaf"><strong>${PRIJS}</strong><span class="fnote">${PRIJS_NOOT}</span></td><td data-l="Producten">Niet vermeld</td>${IDS_PUNTEN.map((k) => `<td data-l="${esc(PUNTEN[k].lang)}">${fv(F[k])}</td>`).join('')}</tr>`;

/** Kaart in de lijst op /platformen/. */
export const tmKaart = () => `<li class="pcard" data-id="toolmatch"><div class="pc-head"><span class="pc-logo">${logo('md', 120, 36)}</span><span><span class="tag best">Webshop laten maken</span></span><h2>ToolMatch${TAG}</h2><p class="pc-kort">${KORT}</p></div>
<ul class="pc-facts"><li><span>Verkopen vanaf</span><span><strong>${PRIJS}</strong><span class="fnote">${PRIJS_NOOT}</span></span></li><li><span>Producten</span><span>Niet vermeld</span></li>${[['iDEAL', 'ideal'], ['Kassa', 'pos'], ['B2B', 'b2b']].map(([n, k]) => `<li><span>${n}</span><span>${fv(F[k], false)}</span></li>`).join('')}</ul>
<div class="pc-pm"><div><p class="lbl ok">Sterk</p><ul><li>Je hoeft niets zelf te bouwen</li><li>Eerst een gratis voorbeeld van je site</li></ul></div><div><p class="lbl warn">Let op</p><ul><li>Geen vaste prijs voor een webshop</li><li>Alleen voor bedrijven</li></ul></div></div>
<div class="pc-cta">${tmKnop('platformen', 'btn sm')}</div></li>`;

/** Brede kaart onder "De beste keuze per situatie" op de homepage. */
export const tmHome = () => `<article class="keuze laten"><h3>Liever je webshop laten maken?</h3><div class="kz-wie">${logo('lg', 160, 48)}${TAG}</div><p class="kz-regel">${KORT} Je ziet eerst gratis een voorbeeld en hoort vooraf wat het kost.</p><p class="kz-act">${tmKnop('home')}</p></article>`;

/** Kopje en tabelrij op /beste-webshop-platform/. */
export const tmGids = () => `<h2>Liever een webshop laten maken: ToolMatch</h2><p>Heb je geen tijd of zin om zelf te bouwen, dan maakt ToolMatch je webshop voor je en regelt daarna de hosting en het onderhoud. Betalen met iDEAL kan via een betaaldienst zoals Mollie. Er is geen vaste prijs voor een webshop: je vertelt wat je nodig hebt en hoort vooraf wat het kost. ToolMatch en ShopMatch zijn van dezelfde maker.</p><div class="out">${tmKnop('beste-webshop-platform')}</div>`;
export const tmGidsRij = `<tr><td>Webshop laten maken</td><td><a href="${tmUrl('beste-webshop-platform')}" target="_blank" rel="noopener" data-vendor="ToolMatch" data-pos="beste-webshop-platform" data-cta="aitm">ToolMatch</a></td><td>${PRIJS}</td></tr>`;
/** Eén zin bij "Zo vergelijken we". */
export const TM_METHODE = ' ToolMatch is van dezelfde maker als ShopMatch en staat na de partners; in de match doet het niet mee.';
