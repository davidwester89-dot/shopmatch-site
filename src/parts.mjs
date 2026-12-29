import { PARTNERLINKS as PARTNERLINKS_MAP } from './lib/partnerlinks.js';
import { AUTEUR } from './auteurs.mjs';
import { SITE, esc, ORG, AUTHOR, fmtDate } from './layout.mjs';
import { PLATFORMS, CHECKED, GECONTROLEERD, FEATURES, BEST_FOR, VERKOOP_VANAF, VERKOOP_PAKKET, MAX_PRODUCTEN } from './lib/platforms.js';
import { GROEPEN, PUNTEN, IDS_PUNTEN, score, waardeTekst } from './lib/checklist.js';
import { knop } from './lib/partnerlinks.js';
import { logoImg } from './lib/logos.js';
export { logoImg };
export const P = PLATFORMS;
/** Afwijkende controledatums van de aanbieders op een pagina: [[korte naam, datum]] (zie GECONTROLEERD in platforms.js). */
export const perAanbieder = (ids) => Object.keys(GECONTROLEERD).filter((id) => ids.includes(id)).map((id) => [P[id].naam.split(' ')[0], GECONTROLEERD[id]]);
const perTekst = (per) => per.map(([n, d]) => `, ${esc(n)} op ${fmtDate(d)}`).join('');
export const DATE = '2026-10-17';
export const by = (d = DATE) => `<p class="src">Door ${AUTEUR} · ${fmtDate(d)}</p>`;
export const bron = (...lists) => {
  const all = lists.flat();
  const seen = new Set();
  const uniq = all.filter(([, u]) => (seen.has(u) ? false : seen.add(u)));
  return `<p class="src bronregel">Bronnen: ${uniq.map(([t, u]) => `<a href="${u}" rel="noopener">${esc(t)}</a>`).join(' · ')}</p>`;
};
/** Bronnen van de checklist van één of meer platforms (unieke URL's, met naam van het platform). */
export const featureBronnen = (...ids) => ids.flatMap((id) => [...new Set(Object.values(FEATURES[id]).map((f) => f.s).filter(Boolean))].map((u) => [`${P[id].naam.split(' ')[0]}: ${bronTekst(u)}`, u]));
/** Leesbare linkteksten voor bron-URL's zonder bruikbare slug (titel van de pagina zelf, gecontroleerd 20-10-2026). */
const BRONTITEL = {
  'https://woocommerce.com/document/woopayments/payment-methods/': 'Betaalmethoden in WooPayments (woocommerce.com)',
  'https://woocommerce.com/woocommerce-pos/': 'WooCommerce POS (woocommerce.com)',
  'https://help.shopify.com/nl/manual/b2b': 'Shopify B2B (help.shopify.com)',
  'https://help.shopify.com/nl/manual/markets/languages': 'Lokalisatie en vertaling (help.shopify.com)',
  'https://www.shopify.com/nl/pos': 'Shopify POS (shopify.com)',
  'https://www.lightspeedhq.nl/ecommerce/betaalmethodes/': 'Betaalmethodes eCom (lightspeedhq.nl)',
};
/** Linktekst van een bron: vaste titel uit BRONTITEL, anders paginatitel uit de URL als die leesbaar is (3+ woorden), anders domein + pad. */
export function bronTekst(u) {
  if (BRONTITEL[u]) return BRONTITEL[u];
  const url = new URL(u); const host = url.hostname.replace(/^www\./, '');
  const slug = decodeURIComponent(url.pathname.replace(/\/$/, '').split('/').pop() || '').replace(/\.html?$/, '').replace(/^\d+-/, '');
  if (slug.split('-').length >= 3) return `${slug.charAt(0).toUpperCase()}${slug.slice(1).replace(/-/g, ' ')} (${host})`;
  return `${host}${url.pathname.replace(/\/$/, '')}`;
}
export const matchCta = (t = 'Twijfel je nog?') => `<div class="cta"><h2>${t}</h2><p>Vijf vragen over je plannen, aantal producten, budget en ervaring. Je krijgt de drie platforms die het best passen, met prijs.</p><a class="btn" href="/shop-match/" data-cta="match">Start de match</a></div>`;
export const article = ({ path, title, h1, description, og, parents, date = DATE, faq, schemaType = 'Article' }) => ({
  path, title, h1, crumb: h1, description, og, parents, ogType: 'article', lastmod: date,
  article: { date, updated: date }, stamp: { checked: CHECKED },
  schema: [
    { '@context': 'https://schema.org', '@type': schemaType, headline: h1, description, mainEntityOfPage: SITE.domain + path, image: `${SITE.domain}/og/${og}.png`, datePublished: date, dateModified: date, author: AUTHOR, publisher: ORG, inLanguage: 'nl' },
    ...(faq ? [{ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a.replace(/<[^>]+>/g, '') } })) }] : []),
  ],
});
export const faqHtml = (faq) => `<h2>Veelgestelde vragen</h2>${faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${a}</p></details>`).join('')}`;

// ---- Prijzen ----
export const eur = (n) => (n === 0 ? '€ 0' : '€ ' + n.toLocaleString('nl-NL', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }));
export const INSTAP_ZIE_HOSTINGER = 'Hostinger: bekijk de actuele instapprijs en looptijd bij de aanbieder.';
export const verkoopTekst = (id) => (id === 'woocommerce' ? '€ 0 + hosting' : id === 'hostinger' ? INSTAP_ZIE_HOSTINGER : `${eur(VERKOOP_VANAF[id])} p/m`);
export const maxProdTekst = (id) => { const m = MAX_PRODUCTEN[id]; return m === Infinity ? 'Onbeperkt' : m == null ? 'Niet vermeld' : `Tot ${m.toLocaleString('nl-NL')}`; };
export const plansTable = (p) => {
  if (p.slug === 'hostinger') {
    const bron = p.bronnen[0][1];
    const rijen = [['Premium', '€ 9,99 per maand'], ['Onbeperkt', '€ 16,99 per maand'], ['Cloud Startup', '€ 23,99 per maand']];
    return `<div class="table-wrap"><table class="data"><thead><tr><th>Plan</th><th>Verlenging na de eerste looptijd</th><th>Looptijd en actuele instapprijs: zie Hostinger</th></tr></thead><tbody>${rijen.map(([n, pr]) => `<tr><th scope="row">${esc(n)}</th><td>${esc(pr)}</td><td><a href="${esc(bron)}" rel="noopener">Zie Hostinger</a></td></tr>`).join('')}</tbody></table></div>`;
  }
  return `<ul class="pkg-grid">${p.plannen.map(([n, pr, w]) => {
  const main = pr.split(/ \(| · /)[0];
  const extra = pr.slice(main.length).replace(/^\s*[·(]\s*/, '').replace(/[()]/g, '');
  return `<li><div class="pkg-card"><h3>${esc(n)}</h3><p class="pkg-price"><strong>${esc(main)}</strong>${/^€ [\d.,]+$/.test(main) ? ' <span>per maand</span>' : ''}</p>${extra ? `<p class="pkg-year">${esc(extra)}</p>` : ''}<p class="pkg-facts">${esc(w)}</p></div></li>`;
}).join('')}</ul>`;
};

// ---- Checklist-weergave ----
const VCLS = { ja: 'ja', deels: 'deels', nee: 'nee' };
export const fv = (f, note = true) => `<span class="fv ${VCLS[f?.v] || 'nv'}">${waardeTekst(f?.v)}</span>${note && f?.t ? `<span class="fnote">${esc(f.t)}</span>` : ''}`;
/** Tabel met alle 10 punten voor één platform. */
export const checklistTable = (id) => `<div class="table-wrap"><table class="data side"><thead><tr><th scope="col">Checklistpunt</th><th scope="col"><span class="thlogo">${logoImg(id, { maat: 'sm' })}</span></th></tr></thead><tbody>${GROEPEN.map((g) => `<tr><th colspan="2" scope="colgroup" style="background:var(--sand)">${esc(g.naam)}</th></tr>${g.punten.map((k) => `<tr><th scope="row">${esc(PUNTEN[k].lang)}</th><td>${fv(FEATURES[id][k])}${FEATURES[id][k].s ? ` <a class="src" href="${FEATURES[id][k].s}" rel="noopener">bron</a>` : ''}</td></tr>`).join('')}`).join('')}</tbody></table></div>`;

// ---- Platformkaart (overzicht, home) ----
export function pcard(id, { rank, level = 'h2', pos = 'lijst' } = {}) {
  const p = P[id]; const f = FEATURES[id];
  const facts = [['Verkopen vanaf', `<strong>${verkoopTekst(id)}</strong><span class="fnote">${esc(VERKOOP_PAKKET[id])}</span>`], ['Producten', maxProdTekst(id)], ['iDEAL', fv(f.ideal, false)], ['Kassa', fv(f.pos, false)], ['B2B', fv(f.b2b, false)]];
  return `<li class="pcard" data-id="${id}"><div class="pc-head">${rank ? `<span class="pc-rank">${rank}.</span>` : ''}<span class="pc-logo">${logoImg(id, { maat: 'md' })}</span><span><span class="tag best">${esc(BEST_FOR[id])}</span></span><${level}><a href="/platformen/${p.slug}/">${esc(p.naam)}</a>${ptag(id)}</${level}><p class="pc-kort">${esc(p.kort)}</p></div>
<ul class="pc-facts">${facts.map(([k, v]) => `<li><span>${k}</span><span>${v}</span></li>`).join('')}</ul>
<div class="pc-pm"><div><p class="lbl ok">Sterk</p><ul>${p.plus.slice(0, 2).map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div><div><p class="lbl warn">Let op</p><ul>${p.min.slice(0, 2).map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div></div>
<div class="pc-cta">${knop(id, pos, 'btn sm')}<a href="/platformen/${p.slug}/">Alles over ${esc(p.naam.split(' ')[0])} →</a></div></li>`;
}

/** Vergelijkingstabel: rij per platform, kolom per checklistpunt. Data-attributen voor de filters. */
export function matrix(ids, extra) {
  const head = `<tr><th scope="col">Platform</th><th scope="col">Verkopen vanaf</th><th scope="col">Producten</th>${IDS_PUNTEN.map((k) => `<th scope="col">${esc(PUNTEN[k].kort)}</th>`).join('')}</tr>`;
  const rows = ids.map((id) => {
    const f = FEATURES[id];
    const data = IDS_PUNTEN.map((k) => `data-${k}="${f[k].v || 'nv'}"`).join(' ');
    const max = MAX_PRODUCTEN[id];
    return `<tr data-id="${id}" data-prijs="${VERKOOP_VANAF[id]}" data-max="${max === Infinity ? 'inf' : max ?? 'nv'}" data-score="${score(id).totaal}" ${data}><th scope="row"><span class="rowlogo">${logoImg(id, { maat: 'sm' })}</span><a href="/platformen/${P[id].slug}/">${esc(P[id].naam)}</a>${ptag(id)}<span class="fnote">${esc(BEST_FOR[id])}</span></th><td class="n" data-l="Verkopen vanaf"><strong>${verkoopTekst(id)}</strong><span class="fnote">${esc(VERKOOP_PAKKET[id])}</span></td><td data-l="Producten">${maxProdTekst(id)}</td>${IDS_PUNTEN.map((k) => `<td data-l="${esc(PUNTEN[k].lang)}">${fv(f[k])}</td>`).join('')}</tr>`;
  });
  if (extra) rows.splice(extra.na, 0, extra.rij);
  return `<p class="scrollhint mx">Veeg opzij voor alle kolommen →</p><div class="table-wrap"><table class="data matrix stack" id="matrix"><caption class="sr-only">Alle platforms naast elkaar: prijs en checklist</caption><thead>${head}</thead><tbody>${rows.join('')}</tbody></table></div>`;
}

// Partner-tag (Dave 2-12-2026): klein label met groen vinkje erachter bij platforms met een goedgekeurde partnerlink.
export const PTAG = '<span class="ptag">Partner<svg viewBox="0 0 20 20" aria-hidden="true" focusable="false"><path d="M5 10.5l3 3 7-7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></span>';
export const isPartner = (id) => !!PARTNERLINKS_MAP[id];
export const ptag = (id) => (isPartner(id) ? PTAG : '');
export const methodBox = (h = 'h2', per = [], extra = '') => `<section class="method" id="methode"><${h}>Zo vergelijken we</${h}><ol><li><strong>Prijs van de aanbieder zelf.</strong> Elk bedrag komt van de prijspagina van de aanbieder, zoals die het toont, met link naar de bron. Of btw inbegrepen is, staat per platform voor zover de aanbieder het vermeldt.</li><li><strong>Vaste checklist van 10 punten.</strong> We kijken per punt of de aanbieder het zelf noemt: ja, deels, nee of niet vermeld. Geen oordeel of review. Prijs staat er apart naast.</li><li><strong>Partners eerst in overzichten.</strong> Platforms met een partnerlink staan bovenaan, met de tag Partner. Daarna: meeste checklistpunten die de aanbieder noemt, dan prijs. De match kijkt naar wat past, dan je budget, dan de prijs; daar telt commissie nooit mee.${extra}</li></ol><p class="src">Door ${AUTEUR} · Prijzen gecontroleerd op ${fmtDate(CHECKED)}${perTekst(per)}</p></section>`;
