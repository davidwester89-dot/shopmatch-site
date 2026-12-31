// Homepage in de rustige stijl (27-12-2026). Vormgeving: src/assets/css/home.css; match, schuif en filter: src/assets/js/home.js.
// Zonder JavaScript werkt vraag 1 ook: elk antwoord is een link naar /shop-match/ met de keuze ingevuld.
// Beelden: src/assets/img/home/ (3D, zelf gemaakt): winkel = laptop met pakketten, stelling-0 t/m 5 = steeds meer dozen.
import { esc, fmtDate } from './layout.mjs';
import { VRAGEN } from './lib/match.js';
import { IDS, BEST_FOR, FEATURES } from './lib/platforms.js';
import { P, ptag, isPartner, logoImg, verkoopTekst, INSTAP_ZIE_HOSTINGER } from './parts.mjs';
import { STAPPEN, START, aantal, groeiHtml, knopHtml, naamKort } from './lib/groei.js';
import { tmHome, tmTegel, tmGroei } from './toolmatch.mjs';
import { TM_MAKER } from './lib/toolmatch.js';
import { doelIcoon } from './doel-iconen.mjs';

const beeld = (n, [klein, groot], [w, h], extra) => `<img src="/img/home/${n}-${klein}.webp" srcset="/img/home/${n}-${klein}.webp ${klein}w, /img/home/${n}-${groot}.webp ${groot}w" width="${w}" height="${h}" decoding="async" ${extra}>`;
const lijst = (l) => `<ul class="gidslijst">${l.map(([h, t, s]) => `<li><a href="${h}"><span>${esc(t)}${s ? `<small>${s}</small>` : ''}</span></a></li>`).join('')}</ul>`;
/** Nieuwste blogs; build.mjs vult hiermee {{latest}} in. */
export const blogLijst = (posts) => lijst([...posts.slice(0, 3).map((x) => [x.path, x.title, `<time datetime="${x.date}">${fmtDate(x.date)}</time>`]), ['/blog/', 'Alle artikelen']]);
/** Punten waar je op kunt filteren: [id, knoptekst]. */
export const KUNNEN = [['pos', 'Kassa'], ['b2b', 'B2B'], ['talen', 'Meerdere talen'], ['nl', 'Nederlandse aanbieder'], ['onbeperkt', 'Onbeperkt producten'], ['geenfee', 'Geen extra kosten per verkoop'], ['ideal', 'iDEAL'], ['hosting', 'Hosting inbegrepen']];

export const homeBody = (d) => opbouw(d).replace(/€ (?=\d)/g, '€\u00a0');
const naPartners = (ids, maak, extra) => { const i = ids.filter(isPartner).length; return [...ids.slice(0, i).map(maak), extra, ...ids.slice(i).map(maak)].join(''); };
const opbouw = ({ tagline, situaties, prang, vs, faq, auteur, gecontroleerd, perTijd, bijgewerkt }) => `<section class="hs-top hs-mid"><div class="wrap">
<h1>${esc(tagline)}</h1>
<p class="intro">Acht aanbieders naast elkaar op prijs, iDEAL, kassa en B2B. Beantwoord vijf vragen en zie je top 3.</p>
<p class="actions"><a class="btn" href="#match" data-cta="home_hero">Start de match</a><a class="meer" href="/vergelijken/">Vergelijk alle 8 aanbieders</a></p>
</div>
<div class="hs-beeld">${beeld('winkel', [900, 1800], [1800, 887], 'sizes="(min-width:1000px) 1000px, 128vw" alt="Laptop met een webshop vol keramiek, ernaast een open verzenddoos met een blauwe vaas" fetchpriority="high"')}</div>
<div class="wrap"><div class="direct out"><p>Weet je het al? Direct naar onze Official Partners.</p><div>${prang.filter(isPartner).map((id) => knopHtml(id, 'home_direct', { cls: 'btn ghost' }).replace('>Bekijk ', '><span class="breed">Bekijk </span>')).join('')}</div></div></div>
</section>

<section class="hs hs-vlak hs-mid" id="match"><div class="wrap"><div class="hq" id="vraag">
<p class="hq-stap">Vraag 1 van ${VRAGEN.length}</p><div class="hq-balk"><i style="width:${100 / VRAGEN.length}%"></i></div>
<div><h2 tabindex="-1">${esc(VRAGEN[0].vraag)}</h2><div class="hq-opties">${VRAGEN[0].opties.map(([v, l]) => `<a class="antw" data-v="${v}" href="/shop-match/?doel=${v}" rel="nofollow">${doelIcoon(v)}<span>${esc(l)}</span></a>`).join('')}</div></div>
</div></div></section>

<section class="hs hs-nacht" id="groei"><div class="wrap hs-mid">
<h2>Zie wat je betaalt als je groeit.</h2>
<p class="intro">Schuif van 10 naar 15.000 producten.</p>
</div>
<div class="stelling" id="stelling">${STAPPEN.map((n, i) => beeld(`stelling-${i}`, [800, 1600], [1600, 928], `sizes="(min-width:1080px) 1080px, 124vw" alt=""${i ? ` class="laag${i > START ? ' uit' : ''}"` : ''} loading="lazy"`)).join('')}</div>
<div class="wrap">
<div class="schuif"><output class="hq-groot" id="g-aantal" for="g-schuif">${aantal(STAPPEN[START])}</output><p>producten</p>
<input id="g-schuif" type="range" min="0" max="${STAPPEN.length - 1}" step="1" value="${START}" aria-label="Aantal producten" aria-valuetext="${aantal(STAPPEN[START])} producten"></div>
<ul class="groei out" id="g-lijst">${naPartners(prang, (id) => groeiHtml([id], STAPPEN[START], { tag: ptag }), tmGroei())}</ul>
<p class="hs-bron">Bedragen per maand, zoals de aanbieder ze toont. Niet elke aanbieder vermeldt of btw erbij zit. ${INSTAP_ZIE_HOSTINGER} ${TM_MAKER}</p>
</div></section>

<section class="hs hs-mid" id="kunnen"><div class="wrap">
<h2>Wat moet je webshop kunnen?</h2>
<p class="intro">Tik aan wat je nodig hebt. Wat niet past, verdwijnt naar de achtergrond.</p>
<div class="pillen" id="k-punten" role="group" aria-label="Kies wat je webshop moet kunnen">${KUNNEN.map(([k, t]) => `<button type="button" aria-pressed="false" data-k="${k}">${t}</button>`).join('')}</div>
<ul class="wand" id="k-wand">${naPartners(prang, (id) => `<li data-id="${id}" ${KUNNEN.map(([k]) => `data-${k}="${FEATURES[id][k].v || 'nv'}"`).join(' ')}><a href="/platformen/${P[id].slug}/">${logoImg(id, { maat: 'lg' })}<span data-uitleg>${esc(BEST_FOR[id])}</span></a>${ptag(id)}</li>`, tmTegel(KUNNEN))}<li class="telling"><a href="/vergelijken/"><b id="k-aantal">${IDS.length + 1}</b><span id="k-tekst" role="status">aanbieders passen</span></a></li></ul>
<p><a class="meer" href="/vergelijken/">Alle 10 checklistpunten, met filters</a></p>
</div></section>

<section class="hs hs-vlak" id="beste"><div class="wrap">
<div class="hs-mid"><h2>De beste keuze per situatie.</h2><p class="intro">Een vaste regel op functies en prijs bepaalt wie er wint.</p></div>
<div class="keuzes out">${situaties.map((x, i) => `${i === 2 ? tmHome() : ''}<article class="keuze"><h3>${esc(x.titel.split(',')[0])}</h3><div class="kz-wie">${logoImg(x.top, { maat: 'lg' })}${ptag(x.top)}</div><p class="kz-prijs">${verkoopTekst(x.top).replace(' p/m', '<small> per maand</small>').replace(' + hosting', '<small> plus hosting</small>')}</p><p class="kz-regel">${esc(x.regel)}</p><p class="kz-act">${knopHtml(x.top, 'home_pick')}${isPartner(x.top) ? `<a class="meer" href="/platformen/${P[x.top].slug}/">Waarom deze?<span class="sr-only"> ${esc(naamKort(x.top))}</span></a>` : ''}</p></article>`).join('')}</div>
</div></section>

<section class="hs" id="duels"><div class="wrap">
<div class="hs-mid"><h2>Twijfel je tussen twee?</h2></div>
<div class="duels">${vs.map(([h, a, b, t, d]) => `<a href="${h}"><span class="duel-logo">${logoImg(a, { maat: 'md' })}<i>of</i>${logoImg(b, { maat: 'md' })}</span><h3>${esc(t)}</h3><p>${esc(d)}</p></a>`).join('')}</div>
</div></section>

<section class="hs hs-vlak hs-lees"><div class="wrap">
<div class="leesrij"><h2>Zo vergelijken we.</h2><div>
<ol class="rustig"><li><strong>Prijs van de aanbieder zelf.</strong> Elke prijs komt van de prijspagina van de aanbieder, met link naar de bron. Prijzen gecontroleerd op <time datetime="${gecontroleerd}">${fmtDate(gecontroleerd)}</time>${perTijd}.</li><li><strong>Een vaste checklist.</strong> Tien punten die ondernemers nodig hebben, van iDEAL tot kassa. We tellen alleen wat de aanbieder zelf noemt.</li><li><strong>De match is eerlijk.</strong> Eerst wat past, dan je budget, dan de prijs. In overzichten staan partners bovenaan, met de tag Partner.</li></ol>
<p class="author">Door ${auteur} · <a href="/over/#methode">Hoe we vergelijken</a> · Laatst bijgewerkt op <time datetime="${bijgewerkt}">${fmtDate(bijgewerkt)}</time></p></div></div>
<div class="leesrij"><h2>Gidsen.</h2>${lijst([['/beste-webshop-platform/', 'Het beste webshopplatform van 2027, per situatie'], ['/webshop-beginnen-kosten/', 'Webshop beginnen: wat kost het?'], ['/gratis-website-maken/', 'Gratis website maken: wat kan wel en niet?'], ['/website-maken-zzp/', 'Website maken als zzp\'er'], ['/platformen/', 'Alle webshopplatforms vergelijken']])}</div>
<div class="leesrij"><h2>Nieuw op de blog.</h2>{{latest}}</div>
<div class="leesrij faq"><h2>Veelgestelde vragen.</h2><div>${faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${a}</p></details>`).join('')}</div></div>
</div></section>

<section class="hs hs-mid"><div class="wrap">
<h2>Welk webshopplatform past bij jou?</h2>
<p class="intro">Beantwoord vijf vragen en zie je top 3. Gratis, zonder account.</p>
<p class="actions"><a class="btn" href="/shop-match/" data-cta="home_band">Start de match</a></p>
</div></section>`;
