// Cookiebanner en Google Analytics 4. Doet niets als er geen Metings-ID is (data-ga op <body> ontbreekt).
// gtag.js wordt pas geladen na "Accepteren". De banner staat in de HTML; dit script koppelt de knoppen.
// Logica: ./lib/consent.js (getest). Consent Mode v2 (default denied) staat in de head-stub.
import { createConsent } from './lib/consent.js';

const body = document.body;
const root = document.documentElement;
const gaId = body.dataset.ga || '';
let store;
try { store = window.localStorage; } catch { store = { getItem: () => null, setItem() {} }; }

const consent = createConsent({
  gaId, storage: store, doc: document, win: window, hostname: location.hostname,
  load(src) { const s = document.createElement('script'); s.async = true; s.src = src; document.head.append(s); },
});

/** Stuur een event naar Analytics, alleen als de bezoeker toestemming gaf. Geen persoonsgegevens of invoer meegeven. */
export const track = (name, params) => consent.track(name, params);

const BASE = body.dataset.base || '';
const TOOLS = { [BASE + '/shop-match/']: 'shop_match' };

let banner = null;
let returnFocus = null;

// Banner, geen muur: niets wordt inert, geen focusval. Alleen ruimte onderaan zodat de footer bereikbaar blijft.
function setInert() {
  if (banner && !banner.hidden) root.style.setProperty('--consent-h', `${banner.offsetHeight}px`);
}

function hide() {
  if (!banner) return;
  banner.hidden = true;
  root.classList.add('consent-set');
  root.classList.remove('consent-open');
  setInert(false);
  const wasInside = banner.contains(document.activeElement);
  if (returnFocus && document.contains(returnFocus)) returnFocus.focus();
  else if (wasInside) {
    const m = document.getElementById('inhoud');
    if (m) {
      if (!m.hasAttribute('tabindex')) m.setAttribute('tabindex', '-1');
      m.focus({ preventScroll: true });
    }
  }
  returnFocus = null;
}

function choose(ok) {
  if (ok) consent.accept(); else consent.reject();
  const msg = document.querySelector('.consent-status');
  if (msg) msg.textContent = ok ? 'Statistieken staan aan.' : 'Alleen essentiële cookies. Statistieken staan uit.';
  hide();
}

function onKey(e) {
  if (!banner || banner.hidden || e.key !== 'Escape') return;
  // Opnieuw geopend (er is al een keuze): Escape sluit. Eerste bezoek: Escape doet niets, de banner blokkeert ook niets.
  if (consent.choice() == null) return;
  e.preventDefault();
  hide();
}

function wire() {
  banner = document.querySelector('.consent');
  if (!banner || banner.dataset.wired) return;
  banner.dataset.wired = '1';
  banner.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-c]');
    if (b) choose(b.dataset.c === 'yes');
  });
  document.addEventListener('keydown', onKey, true);
  window.addEventListener('resize', () => setInert(true));
}

function open(focus) {
  wire();
  if (!banner) return;
  banner.hidden = false;
  root.classList.add('consent-open');
  setInert(true);
  const c = consent.choice();
  banner.querySelectorAll('button[data-c]').forEach((b) => {
    const pressed = (b.dataset.c === 'yes' && c === 'granted') || (b.dataset.c === 'no' && c === 'denied');
    if (c) b.setAttribute('aria-pressed', String(pressed));
    else b.removeAttribute('aria-pressed');
  });
  // Eerste bezoek steelt geen focus. Opnieuw openen via de footer wel: eerste knop.
  if (focus) {
    returnFocus = document.activeElement;
    const btn = banner.querySelector('button');
    if (btn) btn.focus();
  }
}

if (consent.enabled) {
  if (consent.init()) open(false);
  else {
    root.classList.add('consent-set');
    wire();
    if (banner) banner.hidden = true;
    setInert(false);
  }
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-consent-open], a[data-vendor], a[data-tool]');
    if (!t) return;
    if (t.matches('[data-consent-open]')) { e.preventDefault(); open(true); return; }
    if (t.dataset.vendor) track('vendor_click', { vendor: t.dataset.vendor, page: location.pathname, position: t.dataset.pos, cta_type: t.dataset.cta });
    // anonieme klikteller (geen cookies/IP; telt ook zonder toestemming): alleen site, pagina en partner
    if (t.dataset.vendor) try { fetch('https://klikteller.matchteller.workers.dev/', { method: 'POST', body: JSON.stringify({ s: 'sm', p: location.pathname, l: t.dataset.vendor }), keepalive: true, credentials: 'omit', mode: 'no-cors', headers: { 'Content-Type': 'text/plain' } }).catch(function () {}); } catch (err) {}
    if (t.dataset.tool) track('calculator_use', { tool_name: t.dataset.tool });
  });
  const tool = TOOLS[location.pathname];
  const form = document.getElementById('form');
  if (tool && form) {
    let used = false;
    const once = (e) => { if (used || !e.isTrusted) return; used = true; track('calculator_use', { tool_name: tool }); };
    form.addEventListener('input', once);
    form.addEventListener('change', once);
    form.addEventListener('click', (e) => { if (e.target.closest('button')) once(e); });
  }
}
