// Blog: content/blog/JJJJ-MM-DD-slug.md → /blog/<slug>/. Zelfde opbouw als de BoekhoudMatch-blog.
// Extra tokens in de markdown: {{knop:<platform-id>}} op een eigen regel = knop naar de aanbieder (partnerlink zodra goedgekeurd,
// via partnerlinks.js; heeft nooit invloed op de volgorde). Scores tonen we niet meer (29-10-2026); een {{score:...}}-token geeft een buildfout.
import { readdirSync, readFileSync } from 'node:fs';
import { AUTEUR } from './auteurs.mjs';
import { join } from 'node:path';
import { SITE, esc, fmtDate, ORG, AUTHOR } from './layout.mjs';
import { parsePost, markdown, inline } from './markdown.mjs';
import { knop } from './lib/partnerlinks.js';
import { partnerKnop } from './paginapartners.mjs';
import { PTAG } from './parts.mjs';
import { vervangTekstlinks } from './b-tekstlink.mjs';
import { PLATFORMS } from './lib/platforms.js';
import { faqHtml, matchCta } from './parts.mjs';

export const TOOLNAMES = {
  '/shop-match/': 'Welk webshopplatform past bij jou? Doe de match',
  '/vergelijken/': 'Webshopplatforms vergelijken',
  '/platformen/': 'Alle platforms op een rij',
  '/webshop-beginnen-kosten/': 'Wat kost een webshop beginnen?',
  '/platformen/hostinger/': 'Hostinger: prijzen en functies',
};
const PNAAM = { trengo: 'Trengo' };
const readMin = (w) => Math.max(1, Math.round(w / 200));
// Bestaande leesduurschatting behouden: deze stijlronde verandert geen andere getallen.
const postReadMin = (p) => p.slug === 'webshop-maken-met-ideal' ? 6 : readMin(p.words);

function tokens(html, slug) {
  let n = 0;
  const path = `/blog/${slug}/`;
  return vervangTekstlinks(html
    .replace(/<p>\{\{knop:([a-z]+)\}\}<\/p>/g, (_, id) => { if (!PLATFORMS[id]) throw new Error(`${slug}: onbekend platform ${id}`); return `<div class="out">${knop(id, `blog_${++n}`)}</div>`; })
    // {{partner:<id>:<knoptekst>}}: productkaart met Official Partner-tag en knop naar een paginapartner (Trengo, 4-12-2026).
    .replace(/<p>\{\{partner:([a-z]+):([^}]+)\}\}<\/p>/g, (_, id, tekst) => `<div class="out"><p><strong>${PNAAM[id] || id}</strong>${PTAG}</p>${partnerKnop(id, `blog_${++n}`, tekst)}</div>`)
    .replace(/\{\{score:([a-z]+)\}\}/g, () => { throw new Error(`${slug}: {{score}}-token wordt niet meer getoond`); }), path);
}

/** FAQ uit de markdown: een sectie "## Veelgestelde vragen" met ### vraag + alinea antwoord. */
function splitFaq(md) {
  const i = md.search(/^## Veelgestelde vragen\s*$/m);
  if (i < 0) return { md, faq: [] };
  const rest = md.slice(i).split('\n').slice(1).join('\n');
  const end = rest.search(/^## /m);
  const faqMd = end < 0 ? rest : rest.slice(0, end);
  const faq = faqMd.split(/^### /m).slice(1).map((b) => { const [q, ...a] = b.split('\n'); return [q.trim(), a.join(' ').trim()]; });
  return { md: md.slice(0, i) + (end < 0 ? '' : rest.slice(end)), faq };
}

const amsterdamToday = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Amsterdam' }).format(new Date());
export function loadPosts(dir = 'content/blog', today = process.env.BUILD_DATE || amsterdamToday()) {
  return readdirSync(dir).filter((f) => f.endsWith('.md')).sort().reverse()
    .map((f) => {
      const p = parsePost(f, readFileSync(join(dir, f), 'utf8'));
      const { md, faq } = splitFaq(p.md);
      return { ...p, faq, html: tokens(markdown(md), p.slug) };
    })
    .filter((p) => p.date <= today);
}

const faqBlock = (post) => (post.faq.length ? faqHtml(post.faq.map(([q, a]) => [q, tokens(inline(a), post.slug)])) : '');

export function postPage(post, all) {
  // 4-12: de Trengo-post staat niet in 'Meer op de blog' van andere posts (E-CTA-1 B: koppen en interne links blijven gelijk aan PRE_B).
  // Nieuwe posts staan bewust niet in 'Meer op de blog' van oudere posts (E-CTA-1 B-test: koppen/links byte-gelijk). 21-12: kledingwebshop.
  const LOS = ['klantenservice-webshop-trengo', 'kleding-webshop-beginnen', 'postnl-tarieven-2027-webshop'];
  const others = all.filter((x) => x.slug !== post.slug && !LOS.includes(x.slug)).slice(0, 2);
  const og = `blog-${post.slug}`;
  const body = `
<article class="article">
<h1>${esc(post.title)}</h1><p class="src">Door ${AUTEUR} · <time datetime="${post.date}">${fmtDate(post.date)}</time> · ${postReadMin(post)} min lezen</p>
${post.html}
${faqBlock(post)}
${post.tools.length ? `<aside class="cta"><h2>Vergelijk het zelf</h2><ul>${post.tools.map((t) => `<li><a href="${t}">${esc(TOOLNAMES[t] || t)} →</a></li>`).join('')}</ul></aside>` : ''}
${post.sources.length ? `<h2>Bronnen</h2>
<ul class="sources">${post.sources.map((s) => `<li><a href="${esc(s.url)}" rel="noopener">${esc(s.title)}</a></li>`).join('')}</ul>` : '' /* nieuwsblogs: geen bronnen op de pagina (30-12) */}
</article>
${others.length ? `<h2>Meer op de blog</h2><div class="grid cards two">${others.map((x) => `<a class="card" href="${x.path}"><h3>${esc(x.title)}</h3><p>${esc(x.description)}</p></a>`).join('')}</div>` : ''}`;
  return {
    path: post.path, title: post.seoTitle, ogTitle: post.title, h1: post.title, description: post.description, crumb: post.title,
    parents: [['/blog/', 'Blog']], navPath: '/blog/', og, ogType: 'article', lastmod: post.updated,
    stamp: { checked: post.checked, updated: post.updated }, article: { date: post.date, updated: post.updated },
    body,
    schema: [{
      '@context': 'https://schema.org', '@type': 'Article', headline: post.title, description: post.description,
      datePublished: post.date, dateModified: post.updated, inLanguage: 'nl-NL', wordCount: post.words,
      author: AUTHOR, publisher: ORG, image: `${SITE.domain}/og/${og}.png`,
      mainEntityOfPage: { '@type': 'WebPage', '@id': SITE.domain + post.path },
      ...(post.sources.length ? { citation: post.sources.map((s) => s.url) } : {}),
    }].concat(post.faq.length ? [{ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: post.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: tokens(a, post.slug).replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/\*\*/g, '') } })) }] : []),
  };
}

export function blogIndex(posts) {
  const body = `
<h1>Blog: webshop en website beginnen</h1>
<p class="lead">Welk platform past bij jouw bedrijf en wat kost het? Kort uitgelegd, met de prijzen van de aanbieders zelf en bronnen.</p>
<div class="postlist">
${posts.map((x) => `<a class="card" href="${x.path}"><time datetime="${x.date}">${fmtDate(x.date)}</time><h2 style="margin:.2em 0 .3em;font-size:1.3rem">${esc(x.title)}</h2><p>${esc(x.description)}</p><span class="more">Lees verder →</span></a>`).join('\n')}
</div>
<p>Liever alles naast elkaar? <a href="/vergelijken/">Vergelijk de webshopplatforms</a>.</p>
${matchCta()}`;
  const upd = posts.map((x) => x.updated).sort().at(-1);
  return {
    path: '/blog/', title: 'Blog: webshop en website beginnen | ShopMatch', h1: 'Blog', ogTitle: 'Blog: webshop en website beginnen',
    description: 'Artikelen over het kiezen van een webshopplatform of websitebouwer: prijzen, verschillen en wat past bij jouw bedrijf. Met bronnen.',
    crumb: 'Blog', og: 'blog', body, lastmod: upd, stamp: { updated: upd },
    schema: [{ '@context': 'https://schema.org', '@type': 'Blog', name: 'ShopMatch blog', url: SITE.domain + '/blog/', inLanguage: 'nl-NL', publisher: ORG, dateModified: upd,
      blogPost: posts.map((x) => ({ '@type': 'BlogPosting', headline: x.title, url: SITE.domain + x.path, datePublished: x.date, dateModified: x.updated })) }],
  };
}

export function latestHtml(posts, n = 3) {
  if (!posts.length) return '';
  return `<h2>Nieuw op de blog</h2><ul class="postlist">${posts.slice(0, n).map((x) => `<li><a href="${x.path}">${esc(x.title)}</a><span class="sub"><time datetime="${x.date}">${fmtDate(x.date)}</time> · ${postReadMin(x)} min lezen</span></li>`).join('')}</ul><p><a href="/blog/">Alle artikelen →</a></p>`;
}

const rfc822 = (iso) => new Date(iso + 'T08:00:00+02:00').toUTCString();
export function feed(posts) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
<title>ShopMatch blog</title>
<link>${SITE.domain}/blog/</link>
<description>Webshopplatforms en websitebouwers kiezen, met bronnen.</description>
<language>nl-nl</language>
<atom:link href="${SITE.domain}/blog/feed.xml" rel="self" type="application/rss+xml"/>
${posts[0] ? `<lastBuildDate>${rfc822(posts[0].updated)}</lastBuildDate>` : ''}
${posts.map((p) => `<item><title>${esc(p.title)}</title><link>${SITE.domain}${p.path}</link><guid isPermaLink="true">${SITE.domain}${p.path}</guid><pubDate>${rfc822(p.date)}</pubDate><description>${esc(p.description)}</description></item>`).join('\n')}
</channel>
</rss>
`;
}
