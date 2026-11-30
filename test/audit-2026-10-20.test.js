// Audit 20-10-2026 (snelheid-mobiel-ux + beveiliging-juridisch): regressietests.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execSync } from 'node:child_process';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { a11yTabellen } from '../src/a11y-tabellen.mjs';
import { consentBootSource, consentUnlockSource } from '../src/lib/consent.js';

const pages = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? pages(p) : p.endsWith('.html') ? [p] : []; });

test('a11yTabellen: wrapper focusbaar met label, lege kopcel krijgt tekst', () => {
  const h = a11yTabellen('<div class="table-wrap"><table><thead><tr><th></th><th>2026</th></tr></thead><tbody><tr><td>a</td><td>b</td></tr></tbody></table></div>');
  assert.match(h, /tabindex="0" role="region" aria-label="Tabel: 2026"/);
  assert.ok(!h.includes('<th></th>'));
});

test('build: privacyblok, tabellen, menu-Escape, cookieknoppen', () => {
  execSync('node build.mjs', { stdio: 'ignore', env: { ...process.env, BASE: '', PREVIEW: '' } });
  const priv = readFileSync('dist/privacy/index.html', 'utf8');
  for (const t of ['Op welke grond?', 'artikel 6 lid 1 sub a AVG', '11.7a Telecommunicatiewet', 'Data Privacy Framework', '2023/1795', '_ga_CXSFYYMY8J', '365 dagen', 'Bewaartermijnen', 'overdraagbaarheid', 'Laatst bijgewerkt', 'Wie is verantwoordelijk?', 'Alleen essentieel']) assert.ok(priv.includes(t), 'privacy mist: ' + t);
  assert.ok(!priv.includes('(lokale opslag, geen cookie)'), 'privacy: keuze nog als niet-cookie');
  assert.ok(!/>Weigeren<\/button>/.test(priv), 'privacy: knop Weigeren');
  const hash = (s) => createHash('sha256').update(s).digest('base64');
  const boot = consentBootSource();
  const unlock = consentUnlockSource();
  for (const f of pages('dist')) {
    const s = readFileSync(f, 'utf8');
    if (f.endsWith('.html') && s.includes('<body')) assert.ok(s.includes('<script type="module" src="/js/menu.js"></script>') || /http-equiv="refresh"/.test(s), f + ': menu.js');
    for (const m of s.matchAll(/<div class="(table-wrap|tbl)"[^>]*>\s*<table/g)) assert.match(m[0], /tabindex="0" role="region" aria-label="[^"]+"/, f + ': tabel niet focusbaar');
    assert.ok(!/<th( scope="col")?><\/th>/.test(s), f + ': lege kopcel');
    if (!s.includes('/js/consent.js')) continue;
    assert.match(s, /role="dialog"/, f);
    assert.match(s, /aria-modal="true"/, f);
    const wall = s.slice(s.indexOf('<div class="consent"'), s.indexOf('class="consent-status"'));
    assert.match(wall, /aria-labelledby="consent-name consent-title"/, f + ': dialoognaam zonder sitenaam');
    assert.match(wall, /id="consent-name"[^>]*>[\s\S]*Shop<b>Match<\/b>/, f + ': sitenaam in de dialoog');
    assert.match(wall, /<svg[\s\S]*fill="#4b3fc4"[\s\S]*M10 15h20l-1\.6 16\.5/, f + ': headerlogo in de dialoog');
    assert.match(s, />Accepteren<\/button>/, f);
    assert.match(s, />Alleen essentieel<\/button>/, f);
    assert.ok(!/>Weigeren<\/button>/.test(s), f + ': knop Weigeren');
    assert.match(s, /\.consent \.consent-btn\{[^}]*min-height:48px/, f + ': knoppen even hoog');
    assert.match(s, /\.consent \.consent-essential\{[^}]*background:#fff/, f + ': essentieel is een knop');
    assert.ok(!/\.consent \.consent-essential\{[^}]*(?:border:0|background:none)/.test(s), f + ': essentieel is geen tekstlink');
    assert.ok(!/body\.has-consent\{padding-bottom/.test(s), f + ': oude balkruimte');
    assert.ok(!s.includes('https://www.googletagmanager.com/gtag/js'), f + ': gtag.js al in HTML');
    assert.ok(!s.includes("analytics_storage:'granted'"), f + ': consent default al granted');
    assert.match(s, /analytics_storage:'denied'/);
    assert.ok(s.includes(`'sha256-${hash(boot)}'`), f + ': hash head-stub');
    assert.ok(s.includes(`'sha256-${hash(unlock)}'`), f + ': hash unlock-stub');
    assert.ok(s.includes(boot) && s.includes(unlock), f + ': stubs');
  }
  assert.match(readFileSync('dist/js/menu.js', 'utf8'), /Escape/);
});
