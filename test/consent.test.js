// Cookiewall: versie 2, localStorage én cookie, Consent Mode v2 default denied, gtag.js pas na Accepteren.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {
  CONSENT_KEY, CONSENT_VERSION, CONSENT_DEFAULT, MAX_AGE_DAYS,
  createConsent, saveConsent, readConsent, readCookieConsent, resolveConsent, clearGaCookies,
  consentBootSource, consentUnlockSource,
} from '../src/lib/consent.js';

const ID = 'G-TEST12345';
const memStore = (init = {}) => {
  const m = new Map(Object.entries(init));
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), m };
};

/** document.cookie-achtige pot: één toewijzing zet of wist één cookie, de rest blijft. */
function cookieJar(initial = '') {
  const map = new Map();
  for (const part of String(initial).split(';')) {
    const t = part.trim();
    if (!t) continue;
    const i = t.indexOf('=');
    if (i < 0) continue;
    map.set(t.slice(0, i).trim(), t.slice(i + 1));
  }
  const doc = { referrer: '' };
  Object.defineProperty(doc, 'cookie', {
    get() { return [...map].map(([k, v]) => `${k}=${v}`).join('; '); },
    set(s) {
      const [pair, ...attrs] = String(s).split(';');
      const i = pair.indexOf('=');
      const name = pair.slice(0, i).trim();
      const value = pair.slice(i + 1);
      const drop = attrs.some((a) => /expires=Thu, 01 Jan 1970/i.test(a) || /max-age=0/i.test(a));
      if (drop) map.delete(name);
      else map.set(name, value);
      doc.lastSet = s;
    },
  });
  return doc;
}

function setup({ store = memStore(), doc = cookieJar(), href = 'https://example.nl/' } = {}) {
  const loads = [];
  const win = { location: { href } };
  const c = createConsent({ gaId: ID, storage: store, doc, win, hostname: 'shopmatch.nl', load: (s) => loads.push(s) });
  return { c, win, store, doc, loads };
}
const cmds = (win, name, sub) => [...(win.dataLayer || [])].map((a) => [...a]).filter((a) => a[0] === name && (sub == null || a[1] === sub));

test('versie 2; een opgeslagen versie-1-keuze telt niet en laadt geen gtag', () => {
  assert.equal(CONSENT_KEY, 'sm-consent');
  assert.equal(CONSENT_VERSION, 2);
  assert.equal(CONSENT_DEFAULT.analytics_storage, 'denied');
  assert.equal(CONSENT_DEFAULT.ad_storage, 'denied');
  assert.equal(CONSENT_DEFAULT.ad_user_data, 'denied');
  assert.equal(CONSENT_DEFAULT.ad_personalization, 'denied');
  const store = memStore({ [CONSENT_KEY]: JSON.stringify({ v: 1, choice: 'granted', date: new Date().toISOString() }) });
  const { c, loads, win } = setup({ store });
  assert.equal(readConsent(store), null);
  assert.equal(c.init(), true);
  assert.equal(loads.length, 0);
  assert.equal(win.dataLayer, undefined);
});

test('Accepteren: default denied, daarna update granted, daarna gtag.js; cookie en localStorage', () => {
  const { c, win, store, doc, loads } = setup();
  assert.equal(c.init(), true);
  c.accept();
  assert.equal(loads.length, 1);
  assert.match(loads[0], /^https:\/\/www\.googletagmanager\.com\/gtag\/js\?id=G-TEST12345$/);
  const defaults = cmds(win, 'consent', 'default');
  assert.equal(defaults.length, 1);
  assert.equal(defaults[0][2].analytics_storage, 'denied');
  assert.equal(defaults[0][2].ad_storage, 'denied');
  assert.equal(defaults[0][2].ad_user_data, 'denied');
  assert.equal(defaults[0][2].ad_personalization, 'denied');
  const updates = cmds(win, 'consent', 'update');
  assert.equal(updates.at(-1)[2].analytics_storage, 'granted');
  const order = [...win.dataLayer].map((a) => [...a]).map((a) => a[0] === 'consent' ? `consent:${a[1]}` : a[0]);
  assert.ok(order.indexOf('consent:default') < order.indexOf('consent:update'), order.join(' '));
  assert.ok(order.indexOf('consent:update') < order.indexOf('config'), order.join(' '));
  const saved = JSON.parse(store.getItem(CONSENT_KEY));
  assert.equal(saved.v, 2);
  assert.equal(saved.choice, 'granted');
  assert.match(doc.lastSet, new RegExp(`^${CONSENT_KEY}=`));
  assert.match(doc.lastSet, /Max-Age=31536000/);
  assert.match(doc.lastSet, /Path=\//);
  assert.match(doc.lastSet, /SameSite=Lax/);
  assert.match(doc.lastSet, /Secure/);
  assert.equal(MAX_AGE_DAYS * 86400, 31536000);
  assert.equal(c.choice(), 'granted');
  assert.equal(c.init(), false);
  assert.equal(loads.length, 1);
});

test('Alleen essentieel: denied, geen gtag.js, _ga weg, keuze-cookie blijft', () => {
  const doc = cookieJar('_ga=abc; _ga_CXSFYYMY8J=xyz');
  const { c, loads, win, store } = setup({ doc });
  c.reject();
  assert.equal(loads.length, 0);
  assert.equal(win.dataLayer, undefined);
  assert.equal(JSON.parse(store.getItem(CONSENT_KEY)).choice, 'denied');
  assert.equal(readCookieConsent(doc).choice, 'denied');
  assert.ok(!doc.cookie.split(';').some((p) => p.trim().startsWith('_ga')));
  assert.equal(c.init(), false);
  assert.equal(loads.length, 0);
  const names = clearGaCookies(cookieJar(`_ga=1; ${CONSENT_KEY}=x; _gid=2`), 'shopmatch.nl');
  assert.deepEqual(names, ['_ga', '_gid']);
});

test('cookie vult localStorage aan en andersom; de nieuwste datum wint', () => {
  const older = new Date(Date.now() - 864e5).toISOString();
  const newer = new Date().toISOString();
  const doc = cookieJar();
  saveConsent(memStore(), 'granted', new Date(newer), doc);
  const store = memStore();
  const resolved = resolveConsent(store, doc);
  assert.equal(resolved.choice, 'granted');
  assert.equal(JSON.parse(store.getItem(CONSENT_KEY)).choice, 'granted');

  const store2 = memStore({ [CONSENT_KEY]: JSON.stringify({ v: 2, choice: 'denied', date: older }) });
  const doc2 = cookieJar();
  saveConsent(memStore(), 'granted', new Date(newer), doc2);
  assert.equal(resolveConsent(store2, doc2).choice, 'granted');
  assert.equal(JSON.parse(store2.getItem(CONSENT_KEY)).choice, 'granted');

  const store3 = memStore({ [CONSENT_KEY]: JSON.stringify({ v: 2, choice: 'granted', date: newer }) });
  const doc3 = cookieJar();
  doc3.cookie = `${CONSENT_KEY}=${encodeURIComponent(JSON.stringify({ v: 2, choice: 'denied', date: older }))}; Max-Age=31536000; Path=/; SameSite=Lax; Secure`;
  assert.equal(resolveConsent(store3, doc3).choice, 'granted');
  assert.equal(readCookieConsent(doc3).choice, 'granted');
});

test('verlopen keuze en een datum in de toekomst tellen niet', () => {
  const old = new Date(Date.now() - (MAX_AGE_DAYS * 864e5 + 1000)).toISOString();
  const future = new Date(Date.now() + 3 * 864e5).toISOString();
  const store = memStore({ [CONSENT_KEY]: JSON.stringify({ v: 2, choice: 'granted', date: old }) });
  assert.equal(readConsent(store), null);
  store.setItem(CONSENT_KEY, JSON.stringify({ v: 2, choice: 'granted', date: future }));
  assert.equal(readConsent(store), null);
  const { c, loads } = setup({ store });
  assert.equal(c.init(), true);
  assert.equal(loads.length, 0);
});

test('head-stub zet default denied, laadt gtag.js niet, en markeert een geldige keuze', () => {
  const src = consentBootSource();
  assert.match(src, /analytics_storage:'denied'/);
  assert.match(src, /ad_storage:'denied'/);
  assert.match(src, /ad_user_data:'denied'/);
  assert.match(src, /ad_personalization:'denied'/);
  assert.ok(!src.includes("analytics_storage:'granted'"));
  assert.ok(!src.includes('googletagmanager.com'));
  assert.match(consentUnlockSource(), /consent-set/);
  assert.match(consentUnlockSource(), /removeAttribute\('inert'\)/);

  function run(local, cookie) {
    const html = { classes: [], classList: { add(c) { html.classes.push(c); }, contains: (c) => html.classes.includes(c) } };
    const sandbox = {
      Date, JSON, isFinite, decodeURIComponent,
      document: { cookie, documentElement: html },
      localStorage: { getItem: (k) => (k in local ? local[k] : null) },
    };
    sandbox.window = sandbox;
    vm.createContext(sandbox);
    vm.runInContext(src, sandbox);
    const layer = [...(sandbox.dataLayer || [])].map((a) => [...a]);
    return { classes: html.classes, layer };
  }
  const fresh = run({}, '');
  assert.deepEqual(fresh.classes, []);
  assert.equal(fresh.layer.find((a) => a[0] === 'consent' && a[1] === 'default')[2].analytics_storage, 'denied');
  const granted = JSON.stringify({ v: 2, choice: 'granted', date: new Date().toISOString() });
  assert.deepEqual(run({ [CONSENT_KEY]: granted }, '').classes, ['consent-set']);
  assert.deepEqual(run({}, `${CONSENT_KEY}=${encodeURIComponent(granted)}`).classes, ['consent-set']);
  assert.deepEqual(run({ [CONSENT_KEY]: JSON.stringify({ v: 1, choice: 'granted', date: new Date().toISOString() }) }, '').classes, []);
});
