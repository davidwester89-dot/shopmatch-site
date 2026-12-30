// ShopMatch: leest de antwoorden, rekent met ./lib/match.js en toont de top 3. Niets verlaat de browser.
import { score, compleet, VRAGEN } from './lib/match.js';
import { PLATFORMS, BEST_FOR } from './lib/platforms.js';
import { uitgaand, knop, metNoot, wixTrafcat } from './lib/partnerlinks.js';
import { logoImg } from './lib/logos.js';
import { TM, TM_TAG, TM_PRIJS, TM_NOOT, TM_MAKER, isTm, tmKnop } from './lib/toolmatch.js';
import { track } from './consent.js';

const BASE = document.body.dataset.base || '';
const form = document.getElementById('form');
// Statistieken (alleen na toestemming, zie consent.js): start = eerste eigen antwoord,
// afgerond = de uitslag verschijnt na een eigen antwoord. Elk één keer per paginaweergave, nooit de antwoorden zelf.
let qStart = false, qDone = false;
const quizStart = () => { if (!qStart) { qStart = true; track('quiz_start', {}); } };
const quizKlaar = (params) => { if (qStart && !qDone) qDone = track('quiz_complete', params); };
form.addEventListener('change', (e) => { if (e.isTrusted) quizStart(); });
const out = document.getElementById('result');
const prog = document.getElementById('q-prog');
const bar = document.getElementById('q-bar');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const fmt = (n) => (n === 0 ? '€ 0' : '€ ' + n.toLocaleString('nl-NL', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }));
const WACHT = out.innerHTML;
// Wix: ecom bij webshop/winkel, wsb bij site/diensten.
const wixOpt = (id, a) => wixTrafcat(id, (a.doel === 'shop' || a.doel === 'winkel') ? 'ecom' : 'wsb');

// Eerste 'let op' van het platform, tenzij die over een pakket gaat dat niet bij je aantal producten hoort.
const letOp = (id, a) => (isTm(id) ? (a.doel === 'site' ? TM.minSite : TM.min[0]) : id === 'jouwweb' && !['0', '10'].includes(a.producten) ? PLATFORMS[id].min[1] : PLATFORMS[id].min[0]);

function antwoorden() {
  const fd = new FormData(form); const a = {};
  for (const v of VRAGEN) if (fd.get(v.id)) a[v.id] = fd.get(v.id);
  return a;
}
// Betaalbasis bij de prijs als de aanbieder alleen prijzen bij jaarbetaling toont (prijsregel 30-10, MM 02-11 12:55).
// jouwweb.nl/tarieven: "Prijzen zijn exclusief BTW en gelden bij jaarlijkse betaling". Alleen tekst; score, volgorde en bedragen ongewijzigd.
const PRIJS_LABEL = { jouwweb: 'bij jaarbetaling, excl. btw' };
const prijsTekst = (r, a) => (isTm(r.id) ? (!r.vast ? TM_PRIJS : `${fmt(r.prijs)} p/m excl. btw`) : r.id === 'woocommerce' ? '€ 0 + hosting' : r.id === 'hostinger' ? 'Hostinger: bekijk de actuele instapprijs en looptijd bij de aanbieder.' : `${fmt(r.prijs)} p/m`) + (PRIJS_LABEL[r.id] ? ` ${PRIJS_LABEL[r.id]}` : '') + (a.doel === 'site' ? '' : '');

const aanbieder = (id) => (isTm(id) ? TM : PLATFORMS[id]);
// Zelfde label bij alle partners in de uitslag (30-12). De volgorde komt uit match.js en kijkt niet naar partners.
const tag = (id) => (isTm(id) || uitgaand(id).partner ? TM_TAG : '');
function toon(a, scroll) {
  const top = score(a).slice(0, 3);
  const [b] = top; const pb = aanbieder(b.id); const site = a.doel === 'site';
  const logo = (id, maat) => logoImg(id, { maat, base: BASE });
  out.innerHTML = metNoot(`<h2>Jouw beste match</h2><div class="mbest">${logo(b.id, 'md')}<p class="big">${esc(pb.naam)}</p>${tag(b.id)}</div><p class="pc-price"><strong>${prijsTekst(b, a)}</strong> ${isTm(b.id) ? (site ? 'Website laten maken, met hosting en onderhoud' : TM_NOOT) : `${site ? 'Instappakket' : 'Goedkoopste pakket dat bij je aantal producten past'}, zoals ${esc(pb.naam.split(' ')[0])} het toont`}</p>`
    + `<div class="match-cta">${isTm(b.id) ? tmKnop('match', 'btn', { site }) : `${knop(b.id, 'match_1', 'btn', wixOpt(b.id, a))}<a class="vlink" href="${BASE}/platformen/${pb.slug}/">Lees alles over ${esc(pb.naam)} →</a>`}</div>`
    + `<h3>Top 3</h3><ol class="mtop">${top.map((r, i) => {
      const p = aanbieder(r.id);
      return `<li${i === 0 ? ' class="first"' : ''}>${i === 0 ? '<span class="badge">Beste match</span> ' : ''}<span class="tag best">${esc(isTm(r.id) ? (site ? 'Website laten maken' : TM.bestFor) : BEST_FOR[r.id])}</span><div class="mhead">${logo(r.id, 'sm')}<h3>${i + 1}. ${esc(p.naam)}</h3>${tag(r.id)}</div><p class="pc-price">${prijsTekst(r, a)}</p>`
        + (r.waarom.length ? `<p class="lbl ok" style="margin:8px 0 0">Waarom het past</p><ul class="why">${r.waarom.map((w) => `<li>${esc(w)}</li>`).join('')}</ul>` : '')
        + `<p class="lbl warn" style="margin:8px 0 0">Let op</p><ul class="why"><li>${esc(letOp(r.id, a))}</li></ul>`
        + (i > 0 ? `<div class="mini-cta">${isTm(r.id) ? tmKnop('match', 'btn ghost sm', { site }) : `${knop(r.id, 'match_' + (i + 1), 'btn ghost sm', wixOpt(r.id, a))}<a href="${BASE}/platformen/${p.slug}/">Alles over ${esc(p.naam.split(' ')[0])}</a>`}</div>` : '') + '</li>';
    }).join('')}</ol>`
    + `<div class="match-next"><a class="btn ghost" href="${BASE}/vergelijken/?ids=${top.map((r) => r.id).join(',')}">Vergelijk deze 3 naast elkaar</a></div>`
    + `<p class="mlinks"><button type="button" class="linkbtn" id="m-reset">Opnieuw beginnen</button><button type="button" class="linkbtn" id="m-share">Deel of bewaar: kopieer de link</button></p>`
    + `<p class="sub">Volgorde: wat past, dan je budget, dan de prijs. Partnerlinks tellen niet mee.${top.some((r) => isTm(r.id)) ? ` ${TM_MAKER}` : ''}</p>`);
  const q = new URLSearchParams(a).toString();
  history.replaceState(null, '', `${location.pathname}?${q}`);
  document.getElementById('m-reset').addEventListener('click', () => { form.reset(); history.replaceState(null, '', location.pathname); update(); out.innerHTML = WACHT; form.querySelector('input').focus(); });
  document.getElementById('m-share').addEventListener('click', async (e) => { try { await navigator.clipboard.writeText(location.href); e.target.textContent = 'Link gekopieerd'; } catch { e.target.textContent = location.href; } });
  quizKlaar({ vendor: pb.naam });
  if (scroll && matchMedia('(max-width: 899px)').matches) out.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
}

function update() {
  const a = antwoorden(); const n = Object.keys(a).length;
  prog.textContent = `${n} van ${VRAGEN.length} vragen beantwoord`;
  bar.style.width = `${(n / VRAGEN.length) * 100}%`;
  return a;
}

// Antwoorden uit de link (homepage of gedeelde link) terugzetten.
const params = new URLSearchParams(location.search);
for (const v of VRAGEN) { const val = params.get(v.id); const el = val && form.querySelector(`input[name="${v.id}"][value="${CSS.escape(val)}"]`); if (el) el.checked = true; }
const start = update();
if (compleet(start)) toon(start, false);

form.addEventListener('change', () => { const a = update(); if (compleet(a)) toon(a, false); });
form.addEventListener('submit', (e) => {
  e.preventDefault();
  if (e.isTrusted) quizStart();
  const a = update();
  if (!compleet(a)) {
    const open = VRAGEN.find((v) => !a[v.id]);
    const el = form.querySelector(`input[name="${open.id}"]`);
    if (el) el.focus();
    out.innerHTML = `<h2>Jouw beste match</h2><p class="alert">Beantwoord nog: ${esc(open.vraag)}</p>`;
    return;
  }
  toon(a, true);
});
