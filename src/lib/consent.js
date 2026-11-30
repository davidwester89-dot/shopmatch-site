// Toestemming voor statistieken (Google Analytics 4). Pure logica, getest in test/consent.test.js.
// - Zonder toestemming wordt gtag.js nooit geladen (geen verzoek naar Google).
// - Google Consent Mode v2: standaard denied. Pas na Accepteren volgt consent update en het laden van gtag.js.
// - De keuze (versie 2) staat 12 maanden in localStorage én in een first-party cookie. Ontbreekt één van beide, dan geldt de ander.
// - Bestaande keuzes van versie 1 zijn ongeldig: de cookiewall vraagt één keer opnieuw.
// - Alleen essentieel: status 'denied', _ga-cookies wissen en Analytics stoppen. De keuze-cookie blijft staan.

export const CONSENT_KEY = 'sm-consent';
export const CONSENT_VERSION = 2;
export const MAX_AGE_DAYS = 365;
export const GA_ID_RE = /^G-[A-Z0-9]{4,20}$/;

/** Consent Mode v2: alles wat meet of adverteert staat uit tot de bezoeker Accepteren kiest. */
export const CONSENT_DEFAULT = {
  analytics_storage: 'denied',
  ad_storage: 'denied',
  ad_user_data: 'denied',
  ad_personalization: 'denied',
  wait_for_update: 500,
};

const CHOICE_OK = (choice) => choice === 'granted' || choice === 'denied';

/** Geldige opgeslagen keuze, of null (ontbreekt, verkeerde versie, verkeerde vorm, ouder dan 12 maanden). */
export function parseConsent(raw, now = new Date()) {
  if (!raw) return null;
  let c;
  try { c = JSON.parse(raw); } catch { return null; }
  if (!c || c.v !== CONSENT_VERSION || !CHOICE_OK(c.choice)) return null;
  const t = Date.parse(c.date);
  if (!Number.isFinite(t) || now.getTime() - t > MAX_AGE_DAYS * 864e5 || t - now.getTime() > 864e5) return null;
  return { v: c.v, choice: c.choice, date: c.date };
}

/** Lees de keuze uit localStorage. Zelfde contract als eerder, nu versie 2. */
export function readConsent(storage, now = new Date()) {
  let raw;
  try { raw = storage.getItem(CONSENT_KEY); } catch { return null; }
  return parseConsent(raw, now);
}

/** Lees de keuze uit het first-party cookie sm-consent. */
export function readCookieConsent(doc, now = new Date()) {
  const raw = String(doc?.cookie || '');
  const m = raw.match(new RegExp(`(?:^|;\\s*)${CONSENT_KEY}=([^;]*)`));
  if (!m) return null;
  let val = m[1];
  try { val = decodeURIComponent(val); } catch { /* al gedecodeerd */ }
  return parseConsent(val, now);
}

function sameChoice(a, b) {
  return !!a && !!b && a.v === b.v && a.choice === b.choice && a.date === b.date;
}

/** First-party cookie: SameSite=Lax, Secure, Path=/, 365 dagen. Waarde is hetzelfde JSON als localStorage. */
export function writeConsentCookie(doc, record) {
  const value = encodeURIComponent(JSON.stringify({ v: record.v, choice: record.choice, date: record.date }));
  const maxAge = MAX_AGE_DAYS * 86400;
  doc.cookie = `${CONSENT_KEY}=${value}; Max-Age=${maxAge}; Path=/; SameSite=Lax; Secure`;
}

export function saveConsent(storage, choice, now = new Date(), doc) {
  const c = { v: CONSENT_VERSION, choice, date: now.toISOString() };
  try { storage.setItem(CONSENT_KEY, JSON.stringify(c)); } catch { /* opslag geblokkeerd */ }
  if (doc) { try { writeConsentCookie(doc, c); } catch { /* cookie geblokkeerd */ } }
  return c;
}

/**
 * Keuze uit localStorage of het cookie. Ontbreekt één van beide, dan wordt die aangevuld.
 * Staan ze allebei en verschillen ze, dan wint de nieuwste datum.
 */
export function resolveConsent(storage, doc, now = new Date()) {
  const fromStore = readConsent(storage, now);
  const fromCookie = doc ? readCookieConsent(doc, now) : null;
  let c = null;
  if (fromStore && fromCookie) c = Date.parse(fromStore.date) >= Date.parse(fromCookie.date) ? fromStore : fromCookie;
  else c = fromStore || fromCookie;
  if (!c) return null;
  if (!sameChoice(fromStore, c)) {
    try { storage.setItem(CONSENT_KEY, JSON.stringify({ v: c.v, choice: c.choice, date: c.date })); } catch { /* geblokkeerd */ }
  }
  if (doc && !sameChoice(fromCookie, c)) {
    try { writeConsentCookie(doc, c); } catch { /* geblokkeerd */ }
  }
  return c;
}

/** Inline stub in <head>: Consent Mode default denied, en een klasse als er al een keuze is (geen flits van de wall). */
export function consentBootSource() {
  const d = CONSENT_DEFAULT;
  const def = `{analytics_storage:'${d.analytics_storage}',ad_storage:'${d.ad_storage}',ad_user_data:'${d.ad_user_data}',ad_personalization:'${d.ad_personalization}',wait_for_update:${Number(d.wait_for_update)}}`;
  return `(function(){window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;gtag('consent','default',${def});gtag('set','ads_data_redaction',true);gtag('set','url_passthrough',false);try{var k=${JSON.stringify(CONSENT_KEY)};var v=${Number(CONSENT_VERSION)};var max=${Number(MAX_AGE_DAYS)}*864e5;var now=Date.now();function ok(x){if(!x||x.v!==v||(x.choice!=='granted'&&x.choice!=='denied'))return null;var t=Date.parse(x.date);if(!isFinite(t)||now-t>max||t-now>864e5)return null;return x;}var c=null;try{c=ok(JSON.parse(localStorage.getItem(k)));}catch(e){}if(!c){var m=document.cookie.match(/(?:^|;\\s*)${CONSENT_KEY}=([^;]*)/);if(m){try{c=ok(JSON.parse(decodeURIComponent(m[1])));}catch(e){}}}if(c)document.documentElement.classList.add('consent-set');}catch(e){}})();`;
}

/** Paginadelen buiten de wall. De footer-tag zelf blijft <footer class="site">. */
export const CONSENT_LOCK = 'a.skip,p.preview,header.site,main#inhoud,footer.site,a.stickycta';

/** Zet inert zolang er geen keuze is; haalt het weg voor terugkerende bezoekers. Staat onderaan body, vóór de module. */
export function consentUnlockSource() {
  return `(function(){var set=document.documentElement.classList.contains('consent-set');document.querySelectorAll(${JSON.stringify(CONSENT_LOCK)}).forEach(function(el){if(set)el.removeAttribute('inert');else el.setAttribute('inert','');});})();`;
}

/** Wis alle Google Analytics-cookies (_ga, _ga_<id>, _gid, _gat*) op dit domein en het hoofddomein. De keuze-cookie blijft. */
export function clearGaCookies(doc, hostname) {
  const names = String(doc.cookie || '').split(';').map((s) => s.split('=')[0].trim()).filter((n) => n !== CONSENT_KEY && /^_g(a|id|at)/.test(n));
  const parts = hostname.split('.');
  const domains = ['', hostname];
  for (let i = 1; i < parts.length - 1; i++) domains.push(parts.slice(i).join('.'));
  for (const n of names) {
    for (const d of domains) {
      doc.cookie = `${n}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${d ? `; domain=.${d}` : ''}`;
    }
  }
  return names;
}

/** URL zonder querystring en hash: tools zetten invoer (zoals omzet) in de adresbalk; die gaat nooit naar Google. */
export function cleanUrl(href) {
  if (!href) return '';
  try { const u = new URL(href); return u.origin + u.pathname; } catch { return ''; }
}

/** Alleen korte, niet-persoonlijke waarden in events: strings (max 100 tekens), geen getallen of invoer. */
export function cleanParams(params = {}) {
  const out = {};
  for (const [k, v] of Object.entries(params)) if (typeof v === 'string' && v) out[k] = v.slice(0, 100);
  return out;
}

/** Teamverkeer markeren: ?intern=1 zet de vlag, ?intern=0 wist hem. Functionele vlag in localStorage, gaat niet naar Google. */
export const INTERN_KEY = 'bm_intern';

export function syncInternFlag(storage, href) {
  let v = null;
  try { v = new URL(href).searchParams.get('intern'); } catch { return; }
  try {
    if (v === '1') storage.setItem(INTERN_KEY, '1');
    else if (v === '0') storage.removeItem(INTERN_KEY);
  } catch { /* opslag geblokkeerd: geen markering */ }
}

export function isInternal(storage) {
  try { return storage.getItem(INTERN_KEY) === '1'; } catch { return false; }
}

/**
 * Toestemmingsbeheer. Afhankelijkheden worden meegegeven zodat het testbaar is zonder browser.
 * @param {{gaId:string, storage:Storage, doc:Document, win:object, hostname:string, load:(src:string)=>void, now?:()=>Date}} o
 */
export function createConsent({ gaId, storage, doc, win, hostname, load, now = () => new Date() }) {
  const enabled = GA_ID_RE.test(gaId || '');
  let loaded = false;
  let active = false;
  syncInternFlag(storage, win.location && win.location.href);

  function gtag() {
    if (typeof win.gtag !== 'function') {
      win.gtag = function gtagFn() { (win.dataLayer = win.dataLayer || []).push(arguments); };
    }
    win.gtag.apply(win, arguments);
  }

  function start() {
    if (!enabled) return;
    win[`ga-disable-${gaId}`] = false;
    active = true;
    if (loaded) { gtag('consent', 'update', { analytics_storage: 'granted' }); return; }
    loaded = true;
    // Nooit default op granted zetten. De head-stub deed dat al op denied; ontbreekt die, dan hier alsnog denied.
    const hasDefault = (win.dataLayer || []).some((a) => a && a[0] === 'consent' && a[1] === 'default');
    if (!hasDefault) gtag('consent', 'default', CONSENT_DEFAULT);
    gtag('set', 'ads_data_redaction', true);
    gtag('set', 'url_passthrough', false);
    gtag('consent', 'update', { analytics_storage: 'granted' });
    gtag('js', now());
    // Schone URL voor alle hits (ook latere events), nooit de invoer uit de querystring.
    const page = { page_location: cleanUrl(win.location && win.location.href), page_referrer: cleanUrl(doc.referrer) };
    gtag('set', page);
    gtag('config', gaId, {
      ...page,
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      cookie_expires: MAX_AGE_DAYS * 86400,
      cookie_flags: 'SameSite=Lax;Secure',
      ...(isInternal(storage) ? { traffic_type: 'internal' } : {}),
    });
    load(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`);
  }

  function stop() {
    active = false;
    if (enabled) win[`ga-disable-${gaId}`] = true;
    if (loaded) gtag('consent', 'update', { analytics_storage: 'denied' });
    clearGaCookies(doc, hostname);
  }

  return {
    enabled,
    get loaded() { return loaded; },
    get active() { return active; },
    /** Keuze van de bezoeker: 'granted', 'denied' of null (nog niet gekozen / verlopen / oude versie). */
    choice() { return enabled ? (resolveConsent(storage, doc, now())?.choice ?? null) : null; },
    /** Bij het laden van een pagina: alleen starten als er een geldige toestemming is. True = wall tonen. */
    init() {
      if (!enabled) return false;
      const c = this.choice();
      if (c === 'granted') start();
      else clearGaCookies(doc, hostname);
      return c === null;
    },
    accept() { if (!enabled) return; saveConsent(storage, 'granted', now(), doc); start(); },
    reject() { if (!enabled) return; saveConsent(storage, 'denied', now(), doc); stop(); },
    /** Event naar GA, alleen na toestemming. */
    track(name, params) {
      if (!active) return false;
      gtag('event', name, cleanParams(params));
      return true;
    },
  };
}
