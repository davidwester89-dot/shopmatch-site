import { nuchterDatum } from './src/nuchter-datums.mjs';
import { mkdirSync, writeFileSync, cpSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { vulAuteur, tilAuteur } from './src/auteurs.mjs';
import { kleedAan } from './src/aankleding.mjs';
import { tilTaal, TAAL23_PADEN, TAAL24_PADEN, TAAL25_PADEN, TAAL26_PADEN, TAAL27_PADEN, TAAL29_PADEN, TAAL30_PADEN, TAAL31_PADEN, JAAR27_PADEN } from './src/taalronde-lift.mjs';
import { layout, SITE, BASE, PREVIEW } from './src/layout.mjs';
import { partnerNoten } from './src/lib/partnerlinks.js';
import { applyEcta } from './src/e-cta.mjs';
import { ECTA } from './src/e-cta-1.config.mjs';
import * as P from './src/pages.mjs';
import { maakLogoCellen } from './src/lib/logo-cellen.mjs';
import { PLATFORMS } from './src/lib/platforms.js';
import { ZONDER_LOGO } from './src/lib/logo-rechten.js';
import { loadPosts, postPage, blogIndex, feed } from './src/blog.mjs';
import { efDatum } from './src/l7-externe-feedback-0311.mjs';
import { spDatum } from './src/l7-sc-punten-0411.mjs';
import { sdDatum } from './src/l7-shopify-1211.mjs';
import { hlDatum } from './src/l7-hublink-1311.mjs';
import { hbDatum } from './src/l7-hostinger-blog-1611.mjs';
import { dsDatum } from './src/l7-dropshipping-blog-2011.mjs';
import { wnDatum } from './src/l7-woocommerce-neutraal-1611.mjs';
import { f1Datum } from './src/l7-f1-neutraal-1611.mjs';
import { jwDatum } from './src/l7-jouwweb-tarieven-2311.mjs';
import { jaDatum } from './src/l7-jouwweb-actie-0112.mjs';
import { g2Datum } from './src/l7-golf2-0212.mjs';
import { drDatum, kortNoot } from './src/l7-design-0212.mjs';
import { trDatum } from './src/l7-trengo-blog-0412.mjs';
import { aeo6Datum } from './src/l7-aeo-0612.mjs';
import { aeo18Datum } from './src/l7-aeo-1812.mjs';
import { zoek21Datum } from './src/l7-zoek-2112.mjs';
import { NOOT_HTML as NOOT_LANG } from './src/lib/partnerlinks.js';
import { blogLijst } from './src/home.mjs';
const OUT = 'dist';
rmSync(OUT, { recursive: true, force: true });
// Logo's in tabelcellen met precies de naam van een platform (30-10); zelfde vak voor elk platform, alleen beeld.
// Niet voor merken in ZONDER_LOGO (merkrichtlijn vraagt toestemming; SC 30-10): daar blijft alleen de naam.
const logoCellen = maakLogoCellen(Object.entries(PLATFORMS).filter(([id]) => !ZONDER_LOGO.has(id)).map(([id, p]) => ({ namen: [...new Set([p.naam, p.naam.split(' ')[0]])], src: `${BASE}/logos/${id}.svg`, merk: p.naam.split(' ')[0] })).concat({ namen: ['ToolMatch'], src: `${BASE}/logos/toolmatch.svg`, merk: 'ToolMatch' }));
const write = (p, s) => { mkdirSync(dirname(p), { recursive: true }); writeFileSync(p, p.endsWith('.html') ? kleedAan(vulAuteur(p, logoCellen(s)), p.slice(OUT.length).replace(/\\/g, '/').replace(/index\.html$/, ''), BASE) : vulAuteur(p, s)); };
// Blog: content/blog/*.md (nieuwste eerst; posts met een datum in de toekomst worden overgeslagen).
const { squarespace, audit6Datum } = await import('./src/squarespace-0612.mjs');
const posts = loadPosts();
const home = { ...P.home, body: P.home.body.replace('{{latest}}', blogLijst(posts)) };
export const pages = [home, P.quiz, P.platformHub, ...P.platformPages, squarespace, P.vsHub, ...P.vsPages, P.gidsHub, ...P.guides, ...(posts.length ? [blogIndex(posts), ...posts.map((x) => postPage(x, posts))] : []), P.over, P.privacy, P.notfound].map(efDatum).map(spDatum).map(sdDatum).map(hlDatum).map(hbDatum).map(wnDatum).map(f1Datum).map((p) => dsDatum(p)).map(jwDatum).map(nuchterDatum).map(jaDatum).map(g2Datum).map(drDatum).map((p) => trDatum(p)).map(aeo6Datum).map(audit6Datum).map(tilAuteur).map(tilTaal).map(aeo18Datum).map(zoek21Datum).map((p) => (JAAR27_PADEN.has(p.path) || TAAL23_PADEN.has(p.path) || TAAL24_PADEN.has(p.path) || TAAL25_PADEN.has(p.path) || TAAL26_PADEN.has(p.path) || TAAL27_PADEN.has(p.path) || TAAL29_PADEN.has(p.path) || TAAL30_PADEN.has(p.path) || TAAL31_PADEN.has(p.path) ? tilTaal(p) : p));
for (const p of pages) write(p.path.endsWith('.html') ? join(OUT, p.path) : join(OUT, p.path, 'index.html'), kortNoot(p.path, partnerNoten(applyEcta(layout(p), p.path, ECTA)), NOOT_LANG)); // E-CTA-1: A/C op gids/blog, geen datumwijziging
// Doorverwijzingen voor weggehaalde pagina's. GitHub Pages kan geen 301 sturen: statische pagina met meta refresh,
// canonical naar het doel en noindex. Staan niet in de sitemap.
// 6-12-2026 (audit, keuze Dave): Squarespace-pagina terug als losse pagina (src/squarespace-0612.mjs); geen doorverwijzingen meer.
export const REDIRECTS = {};
const redirectHtml = (to) => `<!doctype html>\n<html lang="nl"><head><meta charset="utf-8"><title>Doorverwijzing | ${SITE.name}</title><meta name="robots" content="noindex"><link rel="canonical" href="${SITE.domain}${to}"><meta http-equiv="refresh" content="0; url=${BASE}${to}"><script>location.replace(${JSON.stringify(BASE + to)})</script></head><body><p>Deze pagina is verhuisd naar <a href="${BASE}${to}">${SITE.domain}${to}</a>.</p></body></html>\n`;
for (const [from, to] of Object.entries(REDIRECTS)) write(join(OUT, from, 'index.html'), redirectHtml(to));
cpSync('src/assets/js', join(OUT, 'js'), { recursive: true });
cpSync('src/lib', join(OUT, 'js/lib'), { recursive: true, filter: (p) => !/(logo-(rechten|cellen)\.m?js|[\\/]checklist\.js)$/.test(p) }); // alleen build-time, niet publiceren (checklist.js: SC 30-10)
cpSync('src/assets/img', join(OUT, 'img'), { recursive: true });
for (const id of [...Object.keys(PLATFORMS), 'toolmatch']) cpSync(`scripts/merken/${id}.png`, join(OUT, `img/merken/${id}.png`)); // iconen in de prijslijst op de homepage
cpSync('src/assets/og', join(OUT, 'og'), { recursive: true });
cpSync('src/assets/logos', join(OUT, 'logos'), { recursive: true, filter: (f) => !f.endsWith('.md') });
cpSync('src/assets/icons', OUT, { recursive: true });
cpSync('src/assets/fonts', join(OUT, 'fonts'), { recursive: true });
cpSync('src/root', OUT, { recursive: true });
// CNAME pas bij livegang (GO_LIVE=1). Zonder CNAME blijft dit een preview op github.io.
if (process.env.GO_LIVE === '1') write(join(OUT, 'CNAME'), 'shopmatch.nl\n');
write(join(OUT, '.nojekyll'), '');
if (posts.length) write(join(OUT, 'blog/feed.xml'), feed(posts));
write(join(OUT, 'robots.txt'), PREVIEW ? 'User-agent: *\nDisallow: /\n' : `User-agent: *\nAllow: /\n\n# AI-zoekmachines en antwoordmachines zijn welkom\nUser-agent: GPTBot\nUser-agent: OAI-SearchBot\nUser-agent: ChatGPT-User\nUser-agent: PerplexityBot\nUser-agent: Perplexity-User\nUser-agent: ClaudeBot\nUser-agent: Claude-SearchBot\nUser-agent: Google-Extended\nUser-agent: Applebot-Extended\nAllow: /\n\nSitemap: ${SITE.domain}/sitemap.xml\n`);
write(join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.filter((p) => !p.noindex).map((p) => `<url><loc>${SITE.domain}${p.path}</loc><lastmod>${p.lastmod || SITE.updated}</lastmod></url>`).join('\n')}\n</urlset>\n`);
console.log(`Built ${pages.length} pages (${posts.length} blogposts) → ${OUT}/${PREVIEW ? ` (preview, BASE=${BASE || '/'})` : ''}`);
