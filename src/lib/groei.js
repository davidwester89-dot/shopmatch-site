// Homepage: wat elk platform kost bij een oplopend aantal producten. Bedragen komen uit match.js (verkoopPrijs), pakketnamen uit platforms.js.
// Draait in de build (eerste stand in de HTML) en in de browser (schuif).
import { PLATFORMS } from './platforms.js';
import { verkoopPrijs } from './match.js';
import { uitgaand } from './partnerlinks.js';

export const STAPPEN = [10, 25, 250, 1000, 5000, 15000];
export const START = 2;
const HOOGSTE = 298; // Lightspeed Professional, maandbetaling: de langste balk

/** Pakket dat bij het aantal producten hoort, met de betaalwijze waar het bedrag bij hoort. */
export function pakketVoor(id, n) {
  switch (id) {
    case 'shopify': return ['Basic', 'maandbetaling'];
    case 'wix': return ['Core', 'jaarbetaling'];
    case 'hostinger': return ['Onbeperkt', 'na de eerste looptijd'];
    case 'jouwweb': return [n > 10 ? 'Business' : 'Pro', 'jaarbetaling'];
    case 'lightspeed': return [n > 5000 ? 'Professional' : n > 250 ? 'Advanced' : 'Essential', 'maandbetaling'];
    case 'mijndomein': return [n > 1000 ? 'Pro' : n > 25 ? 'Plus' : 'Start', 'maandbetaling'];
    default: return ['Gratis plug-in', 'hosting apart'];
  }
}
export const bedrag = (n) => '€\u00a0' + n.toLocaleString('nl-NL', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
export const aantal = (n) => n.toLocaleString('nl-NL');
export const naamKort = (id) => PLATFORMS[id].naam.split(' ')[0];
export const icoon = (id, base = '') => `<span class="appico"><img src="${base}/img/merken/${id}.png" alt="" width="28" height="28" loading="lazy" decoding="async"></span>`;
const breed = (p) => Math.max(1.2, Math.round(p / HOOGSTE * 1000) / 10);

/** Merklogo in een knop die de browser maakt; bij de build doet scripts/merklogos.mjs dit (zelfde opmaak, zelfde eenkleurige logo's). */
const merk = (id, base) => (['wix', 'hostinger'].includes(id)
  ? `<span class="mlogo mlogo-mono" style="--logo:url(${base}/img/merken/${id}.png)" aria-hidden="true"></span>`
  : `<img class="mlogo" src="${base}/img/merken/${id}.png" alt="" width="20" height="20" decoding="async">`);

/** Knop bij een platform: partner = naar de aanbieder, anders naar onze eigen pagina. */
export function knopHtml(id, pos, { cls = 'btn', base = '', wix, logo = false } = {}) {
  const l = logo ? merk(id, base) : ''; const o = uitgaand(id, wix ? { trafcat: wix } : undefined); const naam = PLATFORMS[id].knopnaam || naamKort(id);
  return o.partner
    ? `<a class="${cls}" href="${o.href}" target="_blank" rel="${o.rel}" data-vendor="${id}" data-pos="${pos}" data-cta="outbound" data-partner-slot="${id}">${l}Bekijk ${naam}<span aria-hidden="true"> ↗</span><span class="sr-only"> (opent in een nieuw tabblad)</span></a>`
    : `<a class="${cls}" href="${base}/platformen/${PLATFORMS[id].slug}/" data-pos="${pos}">${l}Bekijk ${naam}</a>`;
}

/** Regels van de prijslijst; ids in vaste volgorde (partners eerst, met tag). */
export function groeiHtml(ids, n, { tag = () => '', base = '' } = {}) {
  return ids.map((id) => {
    const p = verkoopPrijs(id, n); const [pak, wijze] = pakketVoor(id, n);
    return `<li data-id="${id}">${icoon(id, base)}<p class="g-naam"><b>${naamKort(id)}</b>${tag(id)}<span data-pak>${pak}, ${wijze}</span></p><div class="g-balk"><i style="width:${breed(p)}%"></i></div><p class="g-prijs" data-prijs>${bedrag(p)}</p>${knopHtml(id, 'home_groei', { cls: uitgaand(id).partner ? 'btn licht' : 'meer', base })}</li>`;
  }).join('');
}
/** Zelfde lijst bijwerken zonder de rijen opnieuw te maken, zodat de balken doorlopen. */
export function werkGroeiBij(lijst, n) {
  for (const li of lijst.children) {
    const { id } = li.dataset; if (!PLATFORMS[id]) continue; // ToolMatch: vast bedrag, zie src/toolmatch.mjs
    const p = verkoopPrijs(id, n); const [pak, wijze] = pakketVoor(id, n);
    li.querySelector('i').style.width = `${breed(p)}%`;
    li.querySelector('[data-prijs]').textContent = bedrag(p);
    li.querySelector('[data-pak]').textContent = `${pak}, ${wijze}`;
  }
}
