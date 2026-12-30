// ToolMatch in de overzichten: rij, kaarten en tegel. Gegevens en regels: src/lib/toolmatch.js (ook gebruikt door de match in de browser).
// Plek: na de partners, vóór de andere aanbieders. Label "Official Partner" (30-12); TM_MAKER staat één keer op elke pagina.
import { PUNTEN, IDS_PUNTEN, punt } from './lib/checklist.js';
import { esc } from './layout.mjs';
import { fv } from './parts.mjs';
import { TM, TM_TAG as TAG, TM_PRIJS as PRIJS, TM_NOOT as PRIJS_NOOT, TM_MAKER, tmUrl, tmKnop } from './lib/toolmatch.js';

const F = {
  ideal: { v: 'ja', t: 'Via een betaaldienst zoals Mollie' },
  nl: { v: 'ja', t: 'Nederlandse aanbieder' },
  onbeperkt: { v: 'ja', t: 'Onbeperkt producten' }, // opgave van de maker, 30-12
  b2b: { v: 'ja', t: 'Zakelijk verkopen kan' }, // opgave van de maker, 30-12
  hosting: { v: 'ja', t: 'Hosting en onderhoud inbegrepen' },
  proberen: { v: 'deels', t: 'Eerst een gratis voorbeeld van je site' },
};
const KORT = TM.kort;
const logo = (maat, w, h) => `<img class="plogo plogo-${maat}" src="/logos/toolmatch.svg" alt="ToolMatch" width="${w}" height="${h}" loading="lazy" decoding="async">`;

/** Rij in de tabel op /vergelijken/. data-prijs = de laagste prijs (de website); de noot zegt dat de webshop een eigen prijs krijgt. */
export const tmRij = () => `<tr data-id="toolmatch" data-prijs="${TM.sitePrijs}" data-max="inf" data-score="${IDS_PUNTEN.reduce((s, k) => s + punt(F[k]?.v), 0)}" ${IDS_PUNTEN.map((k) => `data-${k}="${F[k]?.v || 'nv'}"`).join(' ')}><th scope="row"><span class="rowlogo">${logo('sm', 100, 30)}</span><a href="${tmUrl('vergelijken')}" target="_blank" rel="noopener" data-vendor="ToolMatch" data-pos="vergelijken" data-cta="aitm">ToolMatch</a>${TAG}<span class="fnote">Webshop laten maken</span></th><td class="n" data-l="Verkopen vanaf"><strong>${PRIJS}</strong><span class="fnote">${PRIJS_NOOT}</span></td><td data-l="Producten">Onbeperkt</td>${IDS_PUNTEN.map((k) => `<td data-l="${esc(PUNTEN[k].lang)}">${fv(F[k])}</td>`).join('')}</tr>`;

/** Kaart in de lijst op /platformen/. */
export const tmKaart = () => `<li class="pcard" data-id="toolmatch"><div class="pc-head"><span class="pc-logo">${logo('md', 120, 36)}</span><span><span class="tag best">Webshop laten maken</span></span><h2>ToolMatch${TAG}</h2><p class="pc-kort">${KORT}</p></div>
<ul class="pc-facts"><li><span>Verkopen vanaf</span><span><strong>${PRIJS}</strong><span class="fnote">${PRIJS_NOOT}</span></span></li><li><span>Producten</span><span>Onbeperkt</span></li>${[['iDEAL', 'ideal'], ['Kassa', 'pos'], ['B2B', 'b2b']].map(([n, k]) => `<li><span>${n}</span><span>${fv(F[k], false)}</span></li>`).join('')}</ul>
<div class="pc-pm"><div><p class="lbl ok">Sterk</p><ul><li>Je hoeft niets zelf te bouwen</li><li>Eerst een gratis voorbeeld van je site</li></ul></div><div><p class="lbl warn">Let op</p><ul><li>De webshop zelf heeft geen vaste prijs</li><li>Alleen voor bedrijven</li></ul></div></div>
<div class="pc-cta">${tmKnop('platformen', 'btn sm')}</div></li>`;

/** Kaart bij "De beste keuze per situatie" op de homepage: volle breedte, na de eerste rij van twee. */
export const tmHome = () => `<article class="keuze laten"><h3>Je webshop laten maken</h3><div class="kz-wie">${logo('lg', 160, 48)}${TAG}</div><p class="kz-prijs">€ 49<small> per maand</small></p><p class="kz-regel">${KORT} De € 49 is voor de website, excl. btw. Voor de webshop krijg je vooraf een eigen prijs. Je ziet eerst gratis een voorbeeld.</p><p class="kz-act">${tmKnop('home')}</p></article>`;
/** Tegel in de logowand op de homepage (filter "Wat moet je webshop kunnen?"). */
export const tmTegel = (kunnen) => `<li data-id="toolmatch" ${kunnen.map(([k]) => `data-${k}="${F[k]?.v || 'nv'}"`).join(' ')}><a href="${tmUrl('home')}" target="_blank" rel="noopener" data-vendor="ToolMatch" data-pos="home" data-cta="aitm">${logo('lg', 160, 48)}<span data-uitleg>${TM.bestFor}</span></a>${TAG}</li>`;
/** Regel in de prijslijst op de homepage; vast bedrag, dus de schuif verandert hier niets (home.js slaat hem over). */
export const tmGroei = () => `<li data-id="toolmatch"><span class="appico"><img src="/img/merken/toolmatch.png" alt="" width="28" height="28" loading="lazy" decoding="async"></span><p class="g-naam"><b>ToolMatch</b>${TAG}<span data-pak>${TM.soort}</span></p><p class="g-balk leeg">${PRIJS_NOOT}</p><p class="g-prijs"><small>vanaf</small> € 49</p>${tmKnop('home', 'btn licht')}</li>`;

/** Kopje en tabelrij op /beste-webshop-platform/. */
export const tmGids = () => `<h2>Beste als je niet zelf wilt bouwen: ToolMatch</h2><p>Heb je geen tijd of zin om zelf te bouwen, dan maakt ToolMatch je webshop voor je en regelt daarna de hosting en het onderhoud. Betalen met iDEAL kan via een betaaldienst zoals Mollie. Een website kost € 49 per maand (excl. btw). Voor de webshop krijg je vooraf een eigen prijs: je vertelt wat je nodig hebt en hoort wat het kost. ${TM_MAKER}</p><div class="out">${tmKnop('beste-webshop-platform')}</div>`;
export const tmGidsRij = `<tr><td>Webshop laten maken</td><td><a href="${tmUrl('beste-webshop-platform')}" target="_blank" rel="noopener" data-vendor="ToolMatch" data-pos="beste-webshop-platform" data-cta="aitm">ToolMatch</a></td><td>€ 49 voor de website, webshop: prijs vooraf</td></tr>`;
/** Eén zin bij "Zo vergelijken we". */
export const TM_METHODE = ` ${TM_MAKER} In de match gelden voor ToolMatch dezelfde regels.`;
