// Homepage: de match in vijf schermen, de schuif met de stelling en het filter op functies.
// Zelfde vragen, regels en prijzen als /shop-match/ en /vergelijken/. De antwoorden blijven in de browser.
import { score, VRAGEN } from './lib/match.js';
import { PLATFORMS } from './lib/platforms.js';
import { metNoot, uitgaand } from './lib/partnerlinks.js';
import { logoImg } from './lib/logos.js';
import { STAPPEN, START, aantal, bedrag, knopHtml, naamKort, werkGroeiBij } from './lib/groei.js';
import { TM, TM_TAG, TM_MAKER, isTm, tmKnop } from './lib/toolmatch.js';
import { track } from './consent.js';

const $ = (id) => document.getElementById(id);
const BASE = document.body.dataset.base || '';
const rustig = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---- De match ----
const vak = $('vraag');
const begin = vak.innerHTML;
let a = {}; let stap = 0;
let gestart = false; let geteld = false;

function vraag() {
  if (!stap) { vak.innerHTML = begin; return; }
  const v = VRAGEN[stap];
  vak.innerHTML = `<p class="hq-stap">Vraag ${stap + 1} van ${VRAGEN.length}</p><div class="hq-balk"><i style="width:${(stap + 1) / VRAGEN.length * 100}%"></i></div>`
    + `<div class="hq-in"><h2 tabindex="-1">${v.vraag}</h2><div class="hq-opties">${v.opties.map(([k, t]) => `<button type="button" class="antw" data-v="${k}" aria-pressed="${a[v.id] === k}"><span>${t}</span></button>`).join('')}</div></div>`
    + '<div class="hq-onder"><button type="button" class="linkbtn" data-terug>Vorige vraag</button></div>';
}

// Bij welke betaalwijze het bedrag hoort (zie src/lib/match.js); Hostinger zonder bedrag, zoals op /shop-match/.
const BASIS = { shopify: 'bij maandbetaling', wix: 'bij jaarbetaling', jouwweb: 'bij jaarbetaling, excl. btw', lightspeed: 'bij maandbetaling', mijndomein: 'bij maandbetaling, excl. btw' };
const aanbieder = (id) => (isTm(id) ? TM : PLATFORMS[id]);
const tmLogo = `<span class="mlogo mlogo-mono" style="--logo:url(${BASE}/img/merken/toolmatch.png)" aria-hidden="true"></span>`;
const groot = (r) => (isTm(r.id) ? `<p class="hq-groot">${bedrag(r.prijs)}</p><p class="intro">${r.vast ? 'per maand excl. btw, met hosting en onderhoud' : 'per maand voor de website, excl. btw. Voor de webshop krijg je vooraf een eigen prijs'}</p>` : r.id === 'hostinger' ? '<p class="intro">Bekijk de actuele instapprijs en looptijd bij de aanbieder.</p>'
  : `<p class="hq-groot">${bedrag(r.prijs)}</p><p class="intro">${r.id === 'woocommerce' ? 'voor de plug-in, hosting betaal je apart' : `per maand, ${BASIS[r.id]}`}</p>`);
const klein = (r) => (isTm(r.id) ? (r.vast ? `${bedrag(r.prijs)} per maand` : `Vanaf ${bedrag(r.prijs)} per maand`) : r.id === 'hostinger' ? 'Actuele prijs bij de aanbieder' : r.id === 'woocommerce' ? `${bedrag(0)} plus hosting` : `${bedrag(r.prijs)} per maand`);

// Zelfde label bij alle partners in de uitslag (30-12). De volgorde komt uit match.js en kijkt niet naar partners.
const tag = (id) => (isTm(id) || uitgaand(id).partner ? TM_TAG : '');
function uitslag() {
  const wix = a.doel === 'shop' || a.doel === 'winkel' ? 'ecom' : 'wsb';
  const [r, ...rest] = score(a).slice(0, 3);
  const site = a.doel === 'site';
  const slug = (id) => `${BASE}/platformen/${PLATFORMS[id].slug}/`;
  vak.innerHTML = `<div class="hq-in"><p class="hq-stap">Jouw beste match</p><h2 tabindex="-1">${aanbieder(r.id).naam}</h2>${tag(r.id)}${groot(r)}`
    + metNoot(`<p class="actions">${isTm(r.id) ? tmKnop('home_match', 'btn', { site, logo: tmLogo }) : knopHtml(r.id, 'home_match_1', { base: BASE, wix, logo: true })}${!isTm(r.id) && uitgaand(r.id).partner ? `<a class="meer" href="${slug(r.id)}">Lees alles over ${naamKort(r.id)}</a>` : ''}</p>`)
    + (r.waarom.length ? `<ul class="hq-waarom">${r.waarom.map((w) => `<li>${w}</li>`).join('')}</ul>` : '')
    + '<p class="hq-kop">Ook goed voor jou</p>'
    + metNoot(`<ul class="hq-daarna out">${rest.map((x, i) => `<li>${logoImg(x.id, { maat: 'lg', base: BASE })}${tag(x.id)}<b>${klein(x)}</b><span>${x.waarom[0] || PLATFORMS[x.id].kort}</span>${isTm(x.id) ? tmKnop('home_match', 'btn ghost', { site, logo: tmLogo }) : knopHtml(x.id, `home_match_${i + 2}`, { cls: 'btn ghost', base: BASE, wix, logo: true })}</li>`).join('')}</ul>`)
    + ([r, ...rest].some((x) => isTm(x.id)) ? `<p class="hs-bron">${TM_MAKER}</p>` : '')
    + `<p><a class="meer" href="${BASE}/shop-match/?${new URLSearchParams(a).toString().replace(/&/g, '&amp;')}" rel="nofollow">Bekijk of bewaar je hele uitslag</a></p>`
    + '<div class="hq-onder"><button type="button" class="linkbtn" data-terug>Vorige vraag</button><button type="button" class="linkbtn" data-opnieuw>Opnieuw beginnen</button></div></div>';
  if (gestart && !geteld) { geteld = true; track('quiz_complete', { vendor: aanbieder(r.id).naam }); }
}

vak.addEventListener('click', (e) => {
  const b = e.target.closest('[data-v],[data-terug],[data-opnieuw]');
  if (!b || e.metaKey || e.ctrlKey || e.shiftKey) return;
  e.preventDefault();
  if (b.dataset.v) {
    if (e.isTrusted && !gestart) { gestart = true; track('quiz_start', {}); }
    a[VRAGEN[stap].id] = b.dataset.v; stap += 1;
    // Zonder verkoop is de vraag naar het aantal producten al beantwoord.
    if (VRAGEN[stap]?.id === 'producten' && a.doel === 'site') { a.producten = '0'; stap += 1; }
  } else if ('terug' in b.dataset) { stap -= 1; if (VRAGEN[stap].id === 'producten' && a.doel === 'site') stap -= 1; } else { a = {}; stap = 0; }
  if (stap < VRAGEN.length) vraag(); else uitslag();
  vak.querySelector('h2').focus({ preventScroll: true });
  if (vak.getBoundingClientRect().top < 56 || stap === VRAGEN.length) $('match').scrollIntoView();
});

// ---- De schuif: de stelling loopt vol en de prijzen lopen mee ----
const schuif = $('g-schuif'); const teken = $('g-aantal'); const lijst = $('g-lijst');
const lagen = [...$('stelling').children];
let getoond = STAPPEN[START]; let teller;

function toonGroei() {
  const i = Number(schuif.value); const naar = STAPPEN[i]; const van = getoond;
  schuif.style.setProperty('--vol', `${i / (STAPPEN.length - 1) * 100}%`);
  schuif.setAttribute('aria-valuetext', `${aantal(naar)} producten`);
  lagen.forEach((l, k) => { l.loading = 'eager'; l.classList.toggle('uit', k > i); });
  werkGroeiBij(lijst, naar);
  cancelAnimationFrame(teller);
  if (rustig || van === naar) { getoond = naar; teken.textContent = aantal(naar); return; }
  const t0 = performance.now();
  const tik = (nu) => {
    const x = Math.min(1, (nu - t0) / 600); getoond = Math.round(van + (naar - van) * (1 - (1 - x) ** 3));
    teken.textContent = aantal(getoond);
    if (x < 1) teller = requestAnimationFrame(tik);
  };
  teller = requestAnimationFrame(tik);
}
schuif.addEventListener('input', toonGroei);
schuif.style.setProperty('--vol', `${schuif.value / (STAPPEN.length - 1) * 100}%`);
if (Number(schuif.value) !== START) toonGroei(); // de browser zet na 'terug' soms de oude stand terug

// ---- Wat moet je webshop kunnen? ----
const knoppen = [...$('k-punten').children]; const tegels = [...$('k-wand').querySelectorAll('[data-id]')];
const KORT = { pos: 'Kassa', b2b: 'B2B', talen: 'Meerdere talen', nl: 'Nederlandse aanbieder', onbeperkt: 'Onbeperkt', geenfee: 'Kosten per verkoop', ideal: 'iDEAL', hosting: 'Hosting' };
const ZEGT = { deels: 'deels', nee: 'nee', nv: 'niet vermeld' };
const mist = (k, v) => (k === 'geenfee' && v === 'deels' ? 'Kosten per verkoop: soms' : `${KORT[k]}: ${ZEGT[v]}`);
tegels.forEach((t) => { t.standaard = t.querySelector('[data-uitleg]').textContent; });
$('k-punten').addEventListener('click', (e) => {
  const b = e.target.closest('[data-k]');
  if (!b) return;
  b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true'));
  const wil = knoppen.filter((k) => k.getAttribute('aria-pressed') === 'true').map((k) => k.dataset.k);
  let n = 0;
  for (const t of tegels) {
    const ontbreekt = wil.filter((k) => t.dataset[k] !== 'ja');
    t.classList.toggle('weg', ontbreekt.length > 0);
    t.querySelector('[data-uitleg]').textContent = ontbreekt.length ? ontbreekt.slice(0, 2).map((k) => mist(k, t.dataset[k])).join(', ') : t.standaard;
    if (!ontbreekt.length) n += 1;
  }
  $('k-aantal').textContent = n;
  $('k-tekst').textContent = n === 1 ? 'aanbieder past' : 'aanbieders passen';
});
