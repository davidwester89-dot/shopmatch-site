import { SITE, esc, ORG, GA_ID, ICONS, fmtDate } from './layout.mjs';
import { AUTEUR } from './auteurs.mjs';
import { PRIVACY_UPDATED, cookieTabel, partnerNetwerk, grondslag, doorgifte, bewaartermijnen, rechten } from './privacy-avg.mjs';
import { PARTNERLINKS } from './lib/partnerlinks.js';
import { IDS, CHECKED, GECONTROLEERD, prijsNootVan, FEATURES, BEST_FOR, VERKOOP_VANAF, VERKOOP_PAKKET } from './lib/platforms.js';
import { knop, wixTrafcat, uitgaand } from './lib/partnerlinks.js';
import { bTekstlink, vervangTekstlinks } from './b-tekstlink.mjs';
import { existsSync, readFileSync } from 'node:fs';
import { parseFrontmatter, markdown } from './markdown.mjs';
import { VRAGEN, score } from './lib/match.js';
import { HERO_ART } from './hero-art.mjs';
import { GROEPEN, PUNTEN, IDS_PUNTEN, ranglijst, situaties } from './lib/checklist.js';
import { ptag, isPartner, P, perAanbieder, by, bron, featureBronnen, matchCta, article, faqHtml, plansTable, pcard, matrix, methodBox, fv, checklistTable, verkoopTekst, maxProdTekst, logoImg } from './parts.mjs';

const KORT = { shopify: 'Shopify', wix: 'Wix', jouwweb: 'JouwWeb', lightspeed: 'Lightspeed', hostinger: 'Hostinger', mijndomein: 'Mijndomein', woocommerce: 'WooCommerce' };
const RANG = ranglijst();
// Standaardvolgorde in overzichten (Dave 2-12-2026): partners eerst (met tag), daarna de checklistvolgorde. Match leest dit nooit.
const PRANG = [...RANG.filter((id) => isPartner(id)), ...RANG.filter((id) => !isPartner(id))];
// Checklistscores weggehaald (29-10-2026): bijgewerkt-datum, lastmod en dateModified van de pagina's die een score toonden.
// (Daarvoor: 2026-10-26, Squarespace uit de vergelijking, tellingen en selectietekst.)
const SCORE_WEG = '2026-10-29';
// Dollarbedragen van WooCommerce met euro-indicatie (ECB-koers 27-10-2026): bijgewerkt-datum van de pagina's met die bedragen.
const VALUTA_GEWIJZIGD = '2026-10-28';
// Logo's van de platforms in de tabellen (30-10-2026): bijgewerkt-datum, lastmod en dateModified van de pagina's met die tabellen (L7).
const LOGO_UPD = '2026-10-30';
// JouwWeb-actie t/m 31-10-2026 weggehaald (L4): bijgewerkt-datum, lastmod en dateModified van de pagina's met die actie (L7, pushdatum).
const JW_ACTIE_WEG = '2026-11-01';
// Hubs en pagina's die daardoor meeschuiven (L7): home (blogkaart, leestijd), /shop-match/ (js/lib/platforms.js), /platformen/ en /gidsen/ (hub = nieuwste kind).
const HUB_UPD = JW_ACTIE_WEG;
// Mijndomein: jaarprijzen volgens de jaar-toggle en actie zonder einddatum weg (L4); /platformen/mijndomein/, /vergelijken/ (checklist), /gratis-website-maken/ (L7, pushdatum).
const MD_UPD = '2026-11-01';
// Mijndomein-vervolg (SC-review 31-10, punten 1-3): bron 'Mijndomein actievoorwaarden' weg (onderbouwt niets meer), controledatum per aanbieder (Mijndomein 31-10) en btw-basis in de noot.
// L7 (pushdatum): /platformen/mijndomein/, /webshop-beginnen-kosten/, /gratis-website-maken/, /website-maken-zzp/, /beste-webshop-platform/, /shop-match/ (js/lib/platforms.js) en de hubs /platformen/ en /gidsen/.
const MD_VERVOLG = '2026-11-02';
// Match en kaarten: maandprijs bij maandbetaling (MM-besluit 01-11-2026 11:05): Shopify 21 -> 28, Lightspeed 68/120/259 -> 78/138/298, Mijndomein Plus 27 -> 29,50 (alleen match).
// L7 (pushdatum): /, /shop-match/ (js), /platformen/ en alle platformpagina's (kaart en alternatieven), /vergelijken/, /vergelijken/shopify-vs-lightspeed/ en /vergelijken/shopify-vs-woocommerce/.
const MAAND_UPD = '2026-11-02';
// /shop-match/ indexering (SEO 02-11-2026): statische voorbeelden (build-time uit dezelfde matchlogica) en vragen over de match, zodat de pagina
// zonder JavaScript meer zegt dan alleen het formulier; title met 'webshopplatform kiezen'. L7 (pushdatum): /shop-match/ en hub /gidsen/ (nieuwste kind).
const MATCH_UPD = '2026-11-05';
const VOORBEELDEN = [
  ['Starter met een kleine webshop', { doel: 'shop', producten: '10', budget: 'laag', techniek: 'geen', nl: 'nee' }],
  ['Winkel die ook online wil verkopen', { doel: 'winkel', producten: 'meer', budget: 'hoog', techniek: 'wat', nl: 'ja' }],
  ['Groot assortiment, zelf technisch', { doel: 'shop', producten: 'meer', budget: 'hoog', techniek: 'veel', nl: 'nee' }],
  ['Website zonder verkoop', { doel: 'site', producten: '0', budget: 'laag', techniek: 'geen', nl: 'nee' }],
];
const antwoordTekst = (a) => VRAGEN.map((v) => v.opties.find(([val]) => val === a[v.id])[1]).join(' · ');
// Audit 6-12-2026: hetzelfde platform nooit twee keer als 'Beste keuze'. Twee situaties met dezelfde winnaar worden één kaart (titels samen, regels samen).
const uniekeSituaties = () => {
  const lijst = [...situaties().filter((x) => x.top && isPartner(x.top)), ...situaties().filter((x) => x.top && !isPartner(x.top))];
  const uit = [];
  for (const x of lijst) {
    const al = uit.find((y) => y.top === x.top);
    if (al) { al.titel = `${al.titel}, ook ${x.titel[0].toLowerCase()}${x.titel.slice(1)}`.replace(', ook laagste prijs als je vooruit betaalt', ', ook het goedkoopst bij jaarbetaling'); al.regel = [al.regel, ...x.regel.split(/(?<=\.)\s+/).filter((z) => !al.regel.includes(z.replace(/\.$/, '')))].join(' '); /* taalronde 21-12: geen dubbele zin ('Hosting inbegrepen') */ } else uit.push({ ...x });
  }
  return uit;
};
const matchVoorbeelden = () => `<section class="method" id="voorbeelden"><h2>Voorbeelden: zo valt de match uit</h2><p>Vier voorbeeldsituaties met de top 3 die de match nu geeft. Andere antwoorden geven een andere volgorde.</p>
${VOORBEELDEN.map(([titel, a]) => `<h3>${esc(titel)}</h3><p class="sub">Antwoorden: ${esc(antwoordTekst(a))}</p><ol>${score(a).slice(0, 3).map((r) => `<li><a href="/platformen/${P[r.id].slug}/">${esc(P[r.id].naam)}</a>${((w) => (w.length ? ` – ${esc(w.join('; '))}` : ''))(r.waarom.filter((w) => !w.includes('€')))}</li>`).join('')}</ol>`).join('\n')}
<p>Prijs en uitleg per platform zie je in je eigen uitslag, of op <a href="/vergelijken/">alle platforms naast elkaar</a>.</p></section>`;
const matchFaq = () => [
  ['Welke platforms vergelijkt de match?', `De match kiest uit ${IDS.length} platforms: ${IDS.map((id) => `<a href="/platformen/${P[id].slug}/">${esc(P[id].naam)}</a>`).join(', ').replace(/, ([^,]*)$/, ' en $1')}.`],
  ['Waarom staat WooCommerce niet in mijn top 3?', 'WooCommerce is een gratis plug-in: hosting, updates en extra plug-ins regel je zelf. Kies je bij vraag 4 voor “Niet: het moet gewoon werken”, dan komt WooCommerce niet in je top 3. Bij “Een beetje” telt WooCommerce minder mee, en alleen bij “Ik regel graag zelf hosting en plug-ins” telt het extra mee.'],
  ['Welke aanbieders tellen als Nederlands?', 'JouwWeb en Mijndomein, en Lightspeed met een vestiging in Amsterdam. Vind je een Nederlandse aanbieder belangrijk, dan tellen zij extra mee.'],
  ['Wat als ik meer dan 1.000 producten verkoop?', 'Dan tellen Shopify, WooCommerce en Lightspeed extra mee, omdat ze naar duizenden producten schalen. Dat geldt ook bij “100 tot 1.000”. Bij je budget rekent de match met het goedkoopste pakket dat zoveel producten aankan. Er valt geen platform af: elk platform heeft een pakket voor meer dan 1.000 producten, of noemt geen maximum.'],
];
const PER_ALLE = perAanbieder(IDS);
// Extra controledatum alleen in de stempel van deze platformpagina's (SC 01-11: JouwWeb-actie en Shopify gecontroleerd op 1-11).
const STAMP_EXTRA = { jouwweb: [['JouwWeb', '2026-11-16']], shopify: [['Shopify', '2026-11-01']] };
const perTijd = (per) => per.map(([n, d]) => `, ${esc(n)} op <time datetime="${d}">${fmtDate(d)}</time>`).join('');
// Wk47-upgrade /platformen/jouwweb/ (L7 25-11 via src/l7-jouwweb-tarieven-2311.mjs): tarieventabel jaar- vs maandbetaling en H2 'Bijkomende kosten'.
// Alleen jouwweb.nl (tarieven + FAQ websitebouwer), opgehaald 16-11-2026. Standaardtarief, excl. btw; de actie t/m 31-12 staat in platforms.js.
const JW_BRONNEN = [['JouwWeb tarieven', 'https://www.jouwweb.nl/tarieven'], ['JouwWeb websitebouwer (veelgestelde vragen)', 'https://www.jouwweb.nl/website-maker']];
const JW_JAAR = [['Lite', 5.5, null], ['Pro', 10, 12], ['Business', 20, null]];
const jwEur = (n) => '€ ' + (Number.isInteger(n) ? String(n) : n.toFixed(2).replace('.', ','));
const JW_TARIEVEN = `<h3>Jaarbetaling of maandbetaling</h3>
<div class="table-wrap"><table class="data"><thead><tr><th scope="col">Pakket</th><th scope="col">Per maand bij maandbetaling</th><th scope="col">Per maand bij jaarbetaling</th><th scope="col">Verschil per jaar</th></tr></thead><tbody>${JW_JAAR.map(([n, pm, mnd]) => `<tr><th scope="row">${n}</th><td>${mnd ? jwEur(mnd) : 'Niet vermeld op jouwweb.nl'}</td><td>${jwEur(pm)}</td><td>${mnd ? jwEur((mnd - pm) * 12) : '–'}</td></tr>`).join('')}</tbody></table></div>
<p class="sub">Standaardtarief, exclusief btw. Verschil per jaar = 12 × het verschil per maand (onze rekensom). JouwWeb Pro kost € 120 per jaar bij jaarbetaling.</p>
<p>De prijzen op de tarievenpagina van JouwWeb gelden bij jaarbetaling. Maandelijks betalen kan ook, maar is duurder: voor Pro noemt JouwWeb € 12 per maand. Voor Lite en Business staat het maandtarief niet op de site.</p>
<p>Het verschil zit ook in het contract: zie hieronder bij <a href="#jouwweb-opzeggen">JouwWeb opzeggen</a>. Betalen kan met iDEAL, creditcard, PayPal, Bancontact of overschrijving.</p>
<p>Wil je eerst kijken of de editor je ligt? Het Gratis-pakket kost niets, maar heeft geen eigen domeinnaam. Meer daarover in <a href="/gratis-website-maken/">gratis website maken</a>.</p>
<h2 id="jouwweb-opzeggen">JouwWeb opzeggen: opzegtermijn en verlenging</h2>
<p>Hoe snel je van JouwWeb af kunt, hangt af van hoe je betaalt:</p>
<ul><li><strong>Maandbetaling:</strong> je zegt op met een opzegtermijn van 1 maand.</li><li><strong>Jaarbetaling:</strong> je abonnement wordt automatisch met een jaar verlengd, tenzij je minimaal 1 maand voor de verlengingsdatum opzegt.</li></ul>
<p>Een voorbeeld: verlengt je jaarabonnement op 1 juni, zeg dan uiterlijk 1 mei op. Ben je te laat, dan loopt je abonnement nog een jaar door. Bij jaarbetaling is dat € 120 voor Pro en € 240 voor Business (standaardtarief, excl. btw). Zet de datum dus in je agenda. Weet je nog niet of je langer dan een jaar blijft, dan kost maandbetaling bij Pro € 2 per maand meer, maar kun je elke maand weg.</p>
<p>Stap je over, regel dan eerst je nieuwe site en neem je teksten, foto's, productlijst en domeinnaam mee voordat je opzegt. Welk platform daarna past, zie je in <a href="/vergelijken/">alle platforms naast elkaar</a>.</p>
<h2>Bijkomende kosten</h2>
<ul><li><strong>Domeinnaam.</strong> Bij Lite, Pro en Business is je domeinnaam het eerste jaar gratis, daarna € 20 per jaar. Een extra domeinnaam kost € 20 per jaar.</li><li><strong>Mailbox.</strong> Pro heeft 1 mailbox, Business 1 XL-mailbox. Een extra mailbox kost € 15 per jaar.</li><li><strong>Hosting.</strong> Webhosting en een beveiligde verbinding (SSL) zitten in elk pakket. Er zijn geen opstartkosten.</li><li><strong>Webshop.</strong> Verkopen kan vanaf Pro, tot 10 producten; Business heeft onbeperkt producten. Alle webshopfuncties zitten in die pakketten zonder extra kosten, en JouwWeb rekent 0% verkoopcommissie.</li><li><strong>Betalingen.</strong> Het betalingsverkeer loopt via Mollie. Wat Mollie per transactie rekent, staat niet op jouwweb.nl.</li></ul>
<p><strong>Rekenvoorbeeld van ShopMatch</strong> met het standaardtarief, exclusief btw: JouwWeb Pro kost € 120 per jaar bij jaarbetaling, met de domeinnaam het eerste jaar gratis. Vanaf het tweede jaar betaal je bij jaarbetaling € 120 + € 20 voor de domeinnaam = € 140 per jaar.</p>
<p>Twijfel je tussen JouwWeb en Wix? Zie <a href="/vergelijken/wix-vs-jouwweb/">Wix of JouwWeb</a> en <a href="/blog/shopify-wix-jouwweb-kleine-webshop/">Shopify, Wix of JouwWeb voor een kleine webshop</a>. Als zzp'er lees je meer in <a href="/website-maken-zzp/">website maken als zzp'er</a>. Of laat de <a href="/shop-match/">match</a> drie platforms voor je kiezen.</p>`;
const bijgewerkt = (art, upd) => ({ ...art, lastmod: upd, stamp: { ...art.stamp, updated: upd }, article: { ...art.article, updated: upd }, schema: [{ ...art.schema[0], dateModified: upd }, ...art.schema.slice(1)] });
const logo = (id, maat = 'md') => logoImg(id, { maat });

// Namen uit PARTNERLINKS (alleen goedgekeurde, live programma's), zodat de FAQ meeloopt als er een partner bijkomt of afgaat.
const PARTNER_NAMEN = ((n) => (n.length > 1 ? `${n.slice(0, -1).join(', ')} en ${n.at(-1)}` : n[0] || ''))(Object.keys(PARTNERLINKS).map((id) => P[id].naam));
const homeFaq = [
  ['Wat is het beste webshopplatform voor een starter?', 'Dat hangt af van je aantal producten en budget. Met een paar producten start je goedkoop met JouwWeb Pro (€ 10 per maand, tot 10 producten). Wil je groeien of over de grens verkopen, dan is Shopify sterker. Zie <a href="/beste-webshop-platform/">beste webshopplatform 2026</a>.'],
  ['Hoe komt de volgorde tot stand?', 'We kijken naar 10 vaste punten, zoals iDEAL, kassa, B2B en contractvorm. Platforms die meer van die punten zelf noemen, staan hoger. Alles komt van de site van de aanbieder. Prijs staat er apart naast. Zie <a href="/over/#methode">zo vergelijken we</a>.'],
  ['Verdient ShopMatch aan de aanbevelingen?', `Soms. De knoppen naar ${PARTNER_NAMEN} zijn partnerlinks: neem je via zo'n knop een pakket, dan kan ShopMatch een vergoeding krijgen. Bij die knoppen staat een korte vermelding. In overzichten staan partners bovenaan, met de tag Partner. In de match tellen partnerlinks nooit mee.`],
];
const VS = [['/vergelijken/shopify-vs-lightspeed/', 'Shopify of Lightspeed', 'Voor winkels die ook online verkopen.'], ['/vergelijken/wix-vs-jouwweb/', 'Wix of JouwWeb', 'Websitebouwers voor zzp\'ers en kleine shops.'], ['/vergelijken/shopify-vs-woocommerce/', 'Shopify of WooCommerce', 'Alles geregeld of alles zelf in de hand.']];
const vsCards = () => `<div class="grid cards">${VS.map(([h, t, d]) => `<a class="card" href="${h}"><h3>${esc(t)}</h3><p>${esc(d)}</p><span class="more">Bekijk de vergelijking →</span></a>`).join('')}</div>`;
// Conversie-design (2-12-2026, zelfde patroon als BoekhoudMatch). Kaarten per situatie + knop per rij in de tabel.
// Volgorde = vaste regel of checklist, nooit partnerstatus. Partnerlink alleen waar goedgekeurd; anders dezelfde knop naar onze platformpagina (F1).
const PUNT_LABEL = [['ideal', 'iDEAL'], ['hosting', 'Hosting inbegrepen'], ['pos', 'Kassa (POS)'], ['b2b', 'B2B-functies'], ['talen', 'Meerdere talen'], ['onbeperkt', 'Onbeperkt producten'], ['nl', 'Nederlandse aanbieder'], ['geenfee', 'Geen omzetaandeel']];
const punten = (id) => PUNT_LABEL.filter(([k]) => FEATURES[id][k] && FEATURES[id][k].v === 'ja').map(([, l]) => l).slice(0, 3);
function knopVoor(id, pos) {
  const p = P[id], o = uitgaand(id), rev = `/platformen/${p.slug}/`, naam = p.knopnaam || p.naam;
  if (!o.partner) return `<a class="btn" href="${rev}" data-pos="${pos}">Bekijk ${esc(naam)}</a>`;
  return `<a class="btn" href="${o.href}" target="_blank" rel="${o.rel}" data-vendor="${id}" data-pos="${pos}" data-cta="outbound" data-partner-slot="${id}">Bekijk ${esc(naam)}<span aria-hidden="true"> ↗</span><span class="sr-only"> (opent in een nieuw tabblad)</span></a>`;
}
function pickCard(x) {
  const id = x.top, p = P[id];
  return `<article class="pick"><p class="pick-badge">${esc(x.titel)}</p>${ptag(id)}<div class="pick-logo">${logo(id)}</div><h3 class="pick-name">${esc(p.naam)}</h3><p class="pick-price"><b>${verkoopTekst(id)}</b></p><ul class="pick-pts">${punten(id).map((t) => `<li>${esc(t)}</li>`).join('')}</ul><p class="pick-rule">${esc(x.regel)}</p><div class="pick-act">${knopVoor(id, 'home_pick')}<a class="pick-why" href="/platformen/${p.slug}/">Waarom deze?<span class="sr-only"> ${esc(p.naam)}</span></a></div></article>`;
}

const miniRows = PRANG.map((id) => `<tr><th scope="row"><span class="rowlogo">${logo(id, 'sm')}</span><a href="/platformen/${P[id].slug}/">${esc(P[id].naam)}</a>${ptag(id)}<span class="ov-cta">${knopVoor(id, 'home_tabel')}</span></th><td class="n" data-l="Verkopen vanaf">${verkoopTekst(id)}</td>${[['ideal', 'iDEAL'], ['pos', 'Kassa'], ['b2b', 'B2B'], ['talen', 'Meerdere talen']].map(([k, l]) => `<td data-l="${l}">${fv(FEATURES[id][k], false)}</td>`).join('')}</tr>`).join('');

export const home = {
  path: '/', title: 'Webshop maken? Kies het juiste platform | ShopMatch', ogTitle: 'ShopMatch: welk webshopplatform past bij jouw bedrijf?', h1: 'Webshop kiezen? Vergelijk eerst.', og: 'home', lastmod: MAAND_UPD,
  description: 'Vergelijk Shopify, Wix, JouwWeb, Lightspeed, Hostinger, Mijndomein en WooCommerce op prijs, iDEAL, kassa en B2B. Doe de match en zie je top 3.',
  // WebPage met dateModified: elke lastmod-lift vereist dateModified (les 19-11 / SEO 23-11). FAQPage blijft erna. Geen tweede WebPage.
  schema: [
    { '@context': 'https://schema.org', '@type': 'WebPage', name: 'Webshop kiezen? Vergelijk eerst.', url: SITE.domain + '/', description: 'Vergelijk Shopify, Wix, JouwWeb, Lightspeed, Hostinger, Mijndomein en WooCommerce op prijs, iDEAL, kassa en B2B. Doe de match en zie je top 3.', inLanguage: 'nl-NL', dateModified: MAAND_UPD },
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: homeFaq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a.replace(/<[^>]+>/g, '') } })) },
  ],
  body: `<section class="hero sec"><div class="hero-txt">
<p class="h1-brand">Shop<b>Match</b>.nl</p>
<h1 class="tagline">Webshop kiezen? Vergelijk eerst.</h1>
<p class="lead">Welk webshopplatform past bij jouw bedrijf? Zeven platforms naast elkaar op prijs, iDEAL, kassa, B2B en contract. Beantwoord 5 vragen en zie je top 3, of <a href="/platformen/">alle webshopplatforms vergelijken</a>.</p>
<div class="actions"><a class="btn" href="/shop-match/" data-cta="home_hero">Start de match</a><a class="btn ghost" href="/vergelijken/">Vergelijk alle 7 platforms</a></div>
</div>
<div class="hero-side">
${HERO_ART}
<div class="hero-q"><p class="hero-q-step">Vraag 1 van 5</p><p class="hero-q-title" id="hq">${esc(VRAGEN[0].vraag)}</p><div class="hero-q-opts" role="group" aria-labelledby="hq">${VRAGEN[0].opties.map(([v, l]) => `<a class="choice" href="/shop-match/?doel=${v}" rel="nofollow">${esc(l)}<span aria-hidden="true">→</span></a>`).join('')}</div><p class="hero-q-foot">Daarna nog 4 korte vragen. Gratis, zonder account.</p></div>
</div>
<ul class="trustbar">
<li>${ICONS.kalender}<span>Prijzen gecontroleerd op <time datetime="${CHECKED}">${fmtDate(CHECKED)}</time>${perTijd(PER_ALLE)}, bijgewerkt op <time datetime="${MAAND_UPD}">${fmtDate(MAAND_UPD)}</time></span></li>
<li>${ICONS.bron}<span>Bron bij elke prijs en functie</span></li>
<li>${ICONS.schild}<span>Match altijd onafhankelijk</span></li>
<li>${ICONS.gratis}<span>Gratis, zonder account</span></li>
</ul>
</section>
<section class="sec picks-sec" aria-labelledby="h-picks">
<h2 id="h-picks">Beste keuze per situatie</h2>
<p class="sub">Per situatie bepaalt een vaste regel op functies en prijs de keuze, uit de sites van de aanbieders.</p>
<div class="picks out">
${uniekeSituaties().map((x) => pickCard(x)).join('\n')}
</div>
<p class="picks-more"><a href="/shop-match/">Jouw situatie is anders? Doe de match in 1 minuut →</a></p>
</section>
<div class="sec"><section class="logobar" aria-labelledby="h-pl"><h2 id="h-pl">Deze 7 platforms vergelijken we</h2><div class="logos eight">${[...IDS].sort((a, b) => KORT[a].localeCompare(KORT[b], 'nl')).map((id) => `<a class="logo-tile" href="/platformen/${P[id].slug}/">${logo(id, 'lg')}</a>`).join('')}</div></section></div>
<section class="sec">
<h2>De platforms op een rij</h2>
<p class="sub">Partners eerst, daarna gesorteerd op het aantal checklistpunten dat de aanbieder noemt, bij gelijke stand op prijs. Verkopen vanaf = goedkoopste pakket waarmee je online kunt verkopen, zoals de aanbieder het toont. Niet elke aanbieder vermeldt of btw inbegrepen is; dat staat per platform bij de prijzen.</p>
<div class="table-wrap out ov-out"><table class="data stack ov"><thead><tr><th scope="col">Platform</th><th scope="col">Verkopen vanaf</th><th scope="col">iDEAL</th><th scope="col">Kassa</th><th scope="col">B2B</th><th scope="col">Meerdere talen</th></tr></thead><tbody>${miniRows}</tbody></table></div>
<p><a href="/vergelijken/">Alle 10 checklistpunten, met filters →</a></p>
</section>
<section class="band method-band sec">
<h2>Zo vergelijken we</h2>
<ol class="steps">
<li><strong>Prijs van de aanbieder zelf.</strong> Elke prijs komt van de prijspagina van de aanbieder, met link naar de bron.</li>
<li><strong>Een vaste checklist.</strong> Tien punten die ondernemers nodig hebben, van iDEAL tot kassa. We tellen alleen wat de aanbieder zelf noemt.</li>
<li><strong>De match is eerlijk.</strong> Eerst wat past, dan je budget, dan de prijs. In overzichten staan partners bovenaan, met de tag Partner.</li>
</ol>
<p class="author">Door ${AUTEUR} · <a href="/over/#methode">Hoe we vergelijken</a></p>
</section>
<section class="sec">
<h2>Populaire vergelijkingen</h2>${vsCards()}
</section>
<section class="sec tint">
<h2>Gidsen</h2><ul class="gidslijst"><li><a href="/beste-webshop-platform/">Het beste webshopplatform van 2026, per situatie</a></li><li><a href="/webshop-beginnen-kosten/">Webshop beginnen: wat kost het?</a></li><li><a href="/gratis-website-maken/">Gratis website maken: wat kan wel en niet?</a></li><li><a href="/website-maken-zzp/">Website maken als zzp'er</a></li></ul>
</section>
<section class="sec">
{{latest}}
</section>
<section class="sec tint"><div class="faq-sec">
${faqHtml(homeFaq)}
</div></section>
<section class="sec band-sec">
<div class="cta-band"><div><h2>Welk webshopplatform past bij jou?</h2><p>Beantwoord 5 vragen en zie je top 3. Gratis, zonder account.</p></div><a class="btn" href="/shop-match/" data-cta="home_band">Start de match</a></div>
</section>`,
};

export const quiz = {
  path: '/shop-match/', title: 'Webshopplatform kiezen: keuzehulp in 5 vragen | ShopMatch', h1: 'Welk webshopplatform past bij jou?', crumb: 'De match', og: 'match', noCta: true, stamp: { updated: MATCH_UPD }, lastmod: MATCH_UPD,
  description: 'Vijf vragen over je plannen, aantal producten, budget en ervaring. Je krijgt de drie platforms die het best passen, met prijs en uitleg.',
  scripts: ['/js/quiz.js'],
  schema: [{ '@context': 'https://schema.org', '@type': 'WebPage', name: 'ShopMatch', url: SITE.domain + '/shop-match/', isAccessibleForFree: true, publisher: ORG, dateModified: MATCH_UPD }, { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: matchFaq().map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a.replace(/<[^>]+>/g, '') } })) }],
  body: `<h1>Welk webshopplatform past bij jou?</h1><p class="lead">Beantwoord 5 korte vragen. Je ziet meteen wat past, wat het kost en waarom.</p>
<div class="mgrid">
<form id="form" class="quiz card" novalidate>
<div class="qprog"><p id="q-prog" aria-live="polite">0 van ${VRAGEN.length} vragen beantwoord</p><div class="qbar"><span id="q-bar"></span></div></div>
${VRAGEN.map((v, i) => `<fieldset class="q"><legend>${i + 1}. ${esc(v.vraag)}</legend><div class="opts">${v.opties.map(([val, t]) => `<label><input type="radio" name="${v.id}" value="${val}" required><span>${esc(t)}</span></label>`).join('')}</div></fieldset>`).join('')}
<div class="qdone"><button class="btn" type="submit">Toon mijn match</button><p class="sub">Gratis, zonder account. Je antwoorden blijven in je browser.</p></div>
</form>
<aside class="card mpanel" id="result" aria-live="polite"><h2>Jouw beste match</h2><p class="mwait">Beantwoord de vragen. Je top 3 verschijnt hier, met prijs en uitleg.</p><p class="sub">Of bekijk <a href="/vergelijken/">alle 7 platforms naast elkaar</a>.</p></aside>
</div>
<noscript><p class="alert">De match werkt met JavaScript. Zonder JavaScript vind je alle platforms naast elkaar op <a href="/vergelijken/">vergelijken</a>.</p></noscript>
<section class="method" id="methode"><h2>Zo werkt de match</h2><ol><li><strong>Eerst wat past.</strong> Wat je wilt verkopen, hoeveel producten en of je een winkel hebt. Kan zelfs het grootste pakket van een platform minder producten aan dan je opgeeft, dan telt dat zwaar tegen. Met de huidige pakketten gebeurt dat niet.</li><li><strong>Dan je budget.</strong> We rekenen met de maandprijs van het goedkoopste pakket dat bij je aantal producten past.</li><li><strong>Dan techniek en voorkeur.</strong> Wil je niets zelf regelen, dan komt WooCommerce niet in je top 3. Vind je een Nederlandse aanbieder belangrijk, dan telt dat mee.</li><li><strong>Bij gelijke stand: de laagste prijs.</strong> Partnerlinks tellen nooit mee.</li></ol><p class="src bronregel">Prijzen gecontroleerd op ${fmtDate(CHECKED)}${perTijd(PER_ALLE).replace(/<[^>]+>/g, '')} bij de aanbieders.</p></section>
${matchVoorbeelden()}
<section class="method faq-sec">${faqHtml(matchFaq())}</section>`,
};

// ---- Platformpagina's ----
const RELATED = {
  shopify: [['/vergelijken/shopify-vs-lightspeed/', 'Shopify of Lightspeed'], ['/vergelijken/shopify-vs-woocommerce/', 'Shopify of WooCommerce'], ['/blog/shopify-wix-jouwweb-kleine-webshop/', 'Blog: Shopify, Wix of JouwWeb voor een kleine webshop'], ['/blog/b2b-webshop-beginnen/', 'Blog: B2B-webshop beginnen, welk platform?'], ['/blog/kleding-webshop-beginnen/', 'Blog: kledingwebshop beginnen']],
  lightspeed: [['/vergelijken/shopify-vs-lightspeed/', 'Shopify of Lightspeed'], ['/blog/b2b-webshop-beginnen/', 'Blog: B2B-webshop beginnen, welk platform?']],
  woocommerce: [['/vergelijken/shopify-vs-woocommerce/', 'Shopify of WooCommerce'], ['/blog/b2b-webshop-beginnen/', 'Blog: B2B-webshop beginnen, welk platform?']],
  wix: [['/vergelijken/wix-vs-jouwweb/', 'Wix of JouwWeb'], ['/blog/shopify-wix-jouwweb-kleine-webshop/', 'Blog: Shopify, Wix of JouwWeb voor een kleine webshop']],
  jouwweb: [['/vergelijken/wix-vs-jouwweb/', 'Wix of JouwWeb'], ['/blog/shopify-wix-jouwweb-kleine-webshop/', 'Blog: Shopify, Wix of JouwWeb voor een kleine webshop'], ['/blog/b2b-webshop-beginnen/', 'Blog: B2B-webshop beginnen, welk platform?']],
  hostinger: [['/gratis-website-maken/', 'Gratis website maken']],
  mijndomein: [['/webshop-beginnen-kosten/', 'Wat kost een webshop?']],
};
// Eén zin onder Alternatieven (SEO-audit 20-10, SM-01): interne links naar platforms die nog niet geïndexeerd zijn.
const ALT_ZIN = {
  shopify: '<p>Wil je klein en goedkoper starten? Kijk dan ook naar <a href="/platformen/hostinger/">Hostinger</a>, of naar <a href="/platformen/wix/">Wix</a> als je veel ontwerpvrijheid wilt.</p>',
  wix: '<p>Twijfel je over een ander designgericht platform? Lees dan wat <a href="/platformen/squarespace/">Squarespace kost</a> en voor wie het past.</p>',
};
// Verdieping per platform (optioneel): content/platformen/<id>.md met frontmatter updated + sources (Naam | https://url).
// Komt onder "Voor wie?"; de bronnen gaan mee in de bronregel en updated wordt lastmod en dateModified.
export const VERDIEPING = Object.fromEntries(IDS.filter((id) => existsSync(`content/platformen/${id}.md`)).map((id) => {
  const { meta, body } = parseFrontmatter(readFileSync(`content/platformen/${id}.md`, 'utf8'));
  const sources = (Array.isArray(meta.sources) ? meta.sources : []).map((x) => { const i = x.lastIndexOf('|'); return [x.slice(0, i).trim(), x.slice(i + 1).trim()]; });
  return [id, { updated: meta.updated, seo_title: meta.seo_title, description: meta.description, sources, html: vervangTekstlinks(markdown(body), `/platformen/${id}/`) }];
}));
// CTR-fix 23-10 (GSC 28 d: veel vertoningen, 0 klikken): title/meta/H1 op de zoekwoorden ('lightspeed kosten/abonnement/alternatief', 'wix prijzen/website kosten').
const SEO_PLATFORM = {
  // 21-12 zoekvolume (GSC 90d /platformen/shopify/: 3.284 vert., pos 75; 'shopify kosten' en 'shopify kosten per maand' Ahrefs NL >100 Easy): zoekwoord vooraan.
  shopify: { title: 'Shopify kosten per maand 2026: abonnementen en tarieven', h1: 'Shopify kosten: abonnementen, tarieven, voor- en nadelen' },
  lightspeed: { title: 'Lightspeed kosten 2026: vanaf € 78 p/m (€ 68 jaarbetaling)', h1: 'Lightspeed eCom: kosten, abonnementen en alternatieven',
    description: 'Wat kost Lightspeed eCom? Essential € 78, Advanced € 138, Professional € 298 per maand; bij jaarbetaling € 68, € 120 en € 259. Plus alternatieven.' },
  wix: { title: 'Wix prijzen 2026: wat kost een Wix-website per maand?', h1: 'Wix: prijzen per pakket, voor- en nadelen',
    description: 'Wix kost vanaf € 14 per maand (Light, jaarbetaling); online verkopen kan vanaf Core (€ 25). Alle Wix-pakketten, wat erin zit en voor wie Wix past.' },
};
export const platformPages = IDS.map((id) => {
  const p = P[id];
  const path = `/platformen/${p.slug}/`;
  const v = VERDIEPING[id];
  const s = SEO_PLATFORM[id] || {};
  const h1 = s.h1 || `${p.naam}: prijzen, voor- en nadelen`;
  const pos = RANG.indexOf(id) + 1;
  const alt = RANG.filter((x) => x !== id).slice(0, 3);
  // Zoekwoord eerst: '<platform> kosten' (Google-suggesties: shopify/wix/jouwweb/woocommerce kosten). Kortste variant die ≤ 60 past.
  const t = [`${p.naam} kosten 2026: prijzen per pakket | ShopMatch`, `${p.naam} kosten 2026: alle prijzen | ShopMatch`, `${p.naam} kosten 2026 | ShopMatch`, `${p.naam} kosten 2026`].find((x) => x.length <= 60);
  const prijs = /^€/.test(p.vanafTekst) ? `Vanaf ${p.vanafTekst}` : p.vanafTekst;
  const d = [`Wat kost ${p.naam}? ${prijs}. Alle pakketten, de checklist van 10 punten, voor- en nadelen en voor wie het past.`, `Wat kost ${p.naam}? ${prijs}. Alle pakketten, checklist, voor- en nadelen.`, `Wat kost ${p.naam}? ${prijs}.`].find((x) => x.length <= 155);
  let art = article({ path, title: s.title || v?.seo_title || t, h1, description: s.description || v?.description || d, og: `platform-${id}`, parents: [['/platformen/', 'Platforms']] });
  if (id === 'woocommerce') art = bijgewerkt(art, VALUTA_GEWIJZIGD);
  if (v?.updated) {
    art.lastmod = v.updated; art.stamp = { ...art.stamp, updated: v.updated }; art.article = { ...art.article, updated: v.updated };
    art.schema[0] = { ...art.schema[0], dateModified: v.updated };
  }
  art = bijgewerkt(art, SCORE_WEG);
  if (id === 'jouwweb') art = bijgewerkt(art, JW_ACTIE_WEG);
  if (id === 'mijndomein') art = bijgewerkt(art, MD_VERVOLG);
  art = bijgewerkt(art, MAAND_UPD); art.stamp = { ...art.stamp, checkedPer: [...perAanbieder([id, ...alt]), ...(STAMP_EXTRA[id] || [])] };
  return {
    ...art,
    navPath: '/platformen/',
    body: `<article><div class="phead"><span class="phead-logo">${logoImg(id, { maat: 'lg', eager: true })}</span><span class="tag best">Beste voor: ${esc(BEST_FOR[id])}</span></div><h1>${esc(h1)}</h1>${by()}<p class="lead">${esc(p.kort)}</p>
<div class="pcard first"><div class="pc-head"><span class="sc-lbl">Verkopen vanaf</span><p class="pc-price"><strong>${verkoopTekst(id)}</strong>${esc(VERKOOP_PAKKET[id])}</p>${p.vanaf !== VERKOOP_VANAF[id] && id !== 'woocommerce' ? `<p class="pc-price">Website zonder verkoop: vanaf ${esc(p.vanafTekst)}</p>` : ''}</div>
<ul class="pc-facts"><li><span>Producten</span><span>${maxProdTekst(id)}</span></li><li><span>iDEAL</span><span>${fv(FEATURES[id].ideal, false)}</span></li><li><span>Kassa</span><span>${fv(FEATURES[id].pos, false)}</span></li><li><span>B2B</span><span>${fv(FEATURES[id].b2b, false)}</span></li><li><span>Plek in de vergelijking</span><span>${pos} van ${IDS.length}</span></li></ul>
<div class="pc-cta">${knop(id, 'platform_top', 'btn', wixTrafcat(id, 'wsb'))}<a href="/shop-match/">Past het bij mij? Start de match →</a></div></div>
<h2>${id === 'jouwweb' ? 'Pakketten, prijzen en tarieven' : 'Pakketten en prijzen'}</h2><p class="sub">${esc(prijsNootVan(p))}</p>${plansTable(p)}${p.slug === 'hostinger' ? '<p>Tijdelijke actieprijzen zonder zichtbare einddatum tonen we niet.</p>' : ''}${p.actie ? `<p class="alert">${esc(p.actie)}</p>` : ''}${id === 'jouwweb' ? JW_TARIEVEN : ''}
<h2>Checklist: wat zit erin?</h2><p class="sub">Tien vaste punten, uit de site van de aanbieder. Niet vermeld levert geen punt op, net als nee. <a href="/over/#methode">Zo tellen we</a></p>${checklistTable(id)}
<h2>Voor- en nadelen</h2><div class="pm"><div class="card plus"><h3>Sterk</h3><ul>${p.plus.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div><div class="card min"><h3>Let op</h3><ul>${p.min.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div></div>
<h2>Voor wie?</h2><p>${esc(p.voor)}</p>
${v ? v.html + '\n' : ''}<div class="out">${knop(id, 'platform_bottom', 'btn', wixTrafcat(id, 'wsb'))}</div>
<h2>Alternatieven</h2><ul class="gidslijst">${alt.map((x) => `<li class="withlogo">${logo(x, 'sm')}<a href="/platformen/${P[x].slug}/">${esc(P[x].naam)}</a> · ${esc(BEST_FOR[x])} · ${verkoopTekst(x)}</li>`).join('')}${(RELATED[id] || []).map(([h, tt]) => `<li><a href="${h}">${esc(tt)}</a></li>`).join('')}<li><a href="/vergelijken/">Alle platforms naast elkaar</a></li></ul>${ALT_ZIN[id] || ''}
${matchCta(`Is ${esc(p.naam)} de beste keuze voor jou?`)}${bron(p.bronnen, id === 'jouwweb' ? JW_BRONNEN : [], featureBronnen(id), v ? v.sources : [])}</article>`,
  };
});

export const platformHub = {
  path: '/platformen/', title: 'Webshopplatforms 2026: prijzen en checklist | ShopMatch', h1: 'Webshopplatforms op een rij', crumb: 'Platforms', og: 'platformen', stamp: { checked: CHECKED, checkedPer: PER_ALLE, updated: MAAND_UPD }, lastmod: MAAND_UPD,
  description: 'Shopify, Wix, JouwWeb, Lightspeed, Hostinger, Mijndomein en WooCommerce: per platform de prijs, de checklist en voor wie het past.',
  // CollectionPage met dateModified: elke lastmod-lift vereist dateModified (les 19-11 / SEO 23-11). ItemList blijft erna. Geen WebPage ernaast.
  schema: [
    { '@context': 'https://schema.org', '@type': 'CollectionPage', name: 'Webshopplatforms op een rij', url: SITE.domain + '/platformen/', description: 'Shopify, Wix, JouwWeb, Lightspeed, Hostinger, Mijndomein en WooCommerce: per platform de prijs, de checklist en voor wie het past.', inLanguage: 'nl-NL', dateModified: MAAND_UPD },
    { '@context': 'https://schema.org', '@type': 'ItemList', itemListElement: PRANG.map((id, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE.domain}/platformen/${P[id].slug}/`, name: P[id].naam })) },
  ],
  body: `<h1>Webshopplatforms op een rij</h1><p class="lead">Zeven manieren om online te verkopen, van gratis plug-in tot compleet platform met kassa. Partners eerst, daarna gesorteerd op het aantal checklistpunten dat de aanbieder noemt, bij gelijke stand op prijs.</p>
<div class="actions"><a class="btn" href="/shop-match/">Liever advies op maat? Start de match</a><a class="btn ghost" href="/vergelijken/">Filter en vergelijk</a></div>
<ol class="plist">${PRANG.map((id, i) => pcard(id, { rank: i + 1, pos: 'lijst' })).join('')}</ol>
${methodBox('h2', PER_ALLE)}`,
};

// ---- Vergelijken ----
const BUDGET = [['', 'Maakt niet uit'], ['10', 'Tot € 10 per maand'], ['25', 'Tot € 25 per maand'], ['70', 'Tot € 70 per maand']];
const PROD = [['', 'Maakt niet uit'], ['10', 'Tot 10'], ['100', 'Tot 100'], ['1000', 'Tot 1.000'], ['20000', 'Tot 20.000'], ['50000', 'Meer dan 20.000']];
const FILTERS = ['ideal', 'pos', 'b2b', 'talen', 'nl', 'geenfee', 'hosting', 'maand'];
const sel = (id, label, opts) => `<div class="field"><label for="${id}">${label}</label><select id="${id}" name="${id}">${opts.map(([v, t]) => `<option value="${v}">${esc(t)}</option>`).join('')}</select></div>`;

export const vsHub = {
  path: '/vergelijken/', title: 'Webshopplatforms vergelijken 2026 | ShopMatch', h1: 'Webshopplatforms vergelijken', crumb: 'Vergelijken', og: 'vergelijken', stamp: { checked: CHECKED, checkedPer: PER_ALLE, updated: MAAND_UPD }, lastmod: MAAND_UPD,
  scripts: ['/js/vergelijk.js'],
  description: 'Alle 7 webshopplatforms in één tabel: prijs, aantal producten, iDEAL, kassa, B2B, talen en contract. Filter op wat jij nodig hebt.',
  // CollectionPage met dateModified: elke lastmod-lift vereist dateModified (les 19-11 / SEO 23-11). Geen tweede WebPage.
  schema: [{ '@context': 'https://schema.org', '@type': 'CollectionPage', name: 'Webshopplatforms vergelijken', url: SITE.domain + '/vergelijken/', description: 'Alle 7 webshopplatforms in één tabel: prijs, aantal producten, iDEAL, kassa, B2B, talen en contract. Filter op wat jij nodig hebt.', inLanguage: 'nl-NL', dateModified: MAAND_UPD }],
  body: `<h1>Webshopplatforms vergelijken (2026)</h1><p class="lead">Zeven platforms op prijs en 10 vaste punten. Filter op wat jouw bedrijf nodig heeft.</p>
<div class="actions"><a class="btn" href="/shop-match/">Liever advies op maat? Start de match</a></div>
<form class="filters card" id="filters" aria-labelledby="h-f"><h2 id="h-f">Filter de platforms</h2>
<div class="fgrid">${sel('f-budget', 'Budget per maand', BUDGET)}${sel('f-prod', 'Aantal producten', PROD)}</div>
<fieldset class="q"><legend>Moet kunnen</legend><div class="fchecks">${FILTERS.map((k) => `<label class="check"><input type="checkbox" name="need" value="${k}"><span>${esc(PUNTEN[k].lang)}</span></label>`).join('')}</div></fieldset>
<p id="f-ids" class="alert" hidden></p>
</form>
<div class="sortbar"><h2 style="margin:0">Alle platforms naast elkaar</h2>${sel('f-sort', 'Sorteer op', [['standaard', 'Partners eerst'], ['score', 'Meeste checklistpunten'], ['prijs', 'Laagste prijs'], ['naam', 'Naam']])}</div>
${matrix(PRANG)}
<p class="empty" id="f-empty" hidden>Geen platform voldoet aan alles. Zet een filter uit of <a href="/shop-match/">start de match</a>.</p>
<p class="src bronregel">Verkopen vanaf = goedkoopste pakket waarmee je online kunt verkopen, per maand, zoals de aanbieder het toont. JouwWeb en Mijndomein noemen excl. btw, Hostinger exclusief btw (volgens de prijspagina van Hostinger), Wix exclusief toeslagen; Shopify, Lightspeed en WooCommerce vermelden het in de opgehaalde prijstekst niet. Bronnen staan op de pagina van elk platform.</p>
${methodBox('h2', PER_ALLE)}
<h2>Twee platforms naast elkaar</h2>${vsCards()}${matchCta()}`,
};

const sideRow = (label, a, b) => `<tr><th scope="row">${label}</th><td>${a}</td><td>${b}</td></tr>`;
const cmp = ({ slug, a, b, h1, title, description, intro, rows, kiesA, kiesB, faq, aTrafcat, bTrafcat, naVerdict = '' }) => {
  const side = (id, kies, posn, trafcat) => `<div class="card"><span class="pc-logo">${logo(id)}</span><span class="tag best">${esc(BEST_FOR[id])}</span><h2>${esc(P[id].naam)}</h2><p class="pc-price"><strong>${verkoopTekst(id)}</strong>${esc(VERKOOP_PAKKET[id])}</p><p class="lbl" style="margin-top:14px">Kies ${esc(P[id].naam)} als</p><ul>${kies.map((x) => `<li>${x}</li>`).join('')}</ul><div class="out">${knop(id, posn, 'btn sm', wixTrafcat(id, trafcat))}<a href="/platformen/${P[id].slug}/">Alles over ${esc(P[id].naam.split(' ')[0])} →</a></div></div>`;
  const art = article({ path: `/vergelijken/${slug}/`, title, h1, description, og: `vs-${slug}`, parents: [['/vergelijken/', 'Vergelijken']], faq });
  return {
    ...(a === 'shopify' ? (() => { const x = bijgewerkt(art, MAAND_UPD); return { ...x, stamp: { ...x.stamp, checkedPer: perAanbieder([a, b]) } }; })() : bijgewerkt(art, SCORE_WEG)),
    navPath: '/vergelijken/',
    body: `<article><h1>${esc(h1)}</h1>${by()}<p class="lead">${intro}</p>
<h2>Snel antwoord</h2><div class="verdict">${side(a, kiesA, 'vs_a', aTrafcat)}${side(b, kiesB, 'vs_b', bTrafcat)}</div>${naVerdict}
<h2>Prijs en pakketten</h2><div class="table-wrap"><table class="data side"><thead><tr><th scope="col"></th><th scope="col"><span class="thlogo">${logo(a, 'sm')}</span>${esc(P[a].naam)}</th><th scope="col"><span class="thlogo">${logo(b, 'sm')}</span>${esc(P[b].naam)}</th></tr></thead><tbody>${rows.map((r) => sideRow(...r)).join('')}</tbody></table></div>
<h2>Checklist naast elkaar</h2><p class="sub">Tien vaste punten uit de sites van de aanbieders. <a href="/over/#methode">Zo tellen we</a></p>
<div class="table-wrap"><table class="data side"><thead><tr><th scope="col">Checklistpunt</th><th scope="col"><span class="thlogo">${logo(a, 'sm')}</span>${esc(P[a].naam)}</th><th scope="col"><span class="thlogo">${logo(b, 'sm')}</span>${esc(P[b].naam)}</th></tr></thead><tbody>${GROEPEN.map((g) => `<tr><th colspan="3" scope="colgroup" style="background:var(--sand)">${esc(g.naam)}</th></tr>${g.punten.map((k) => sideRow(esc(PUNTEN[k].lang), fv(FEATURES[a][k]), fv(FEATURES[b][k]))).join('')}`).join('')}</tbody></table></div>
${faqHtml(faq)}${matchCta()}<p>Meer weten? <a href="/platformen/${P[a].slug}/">${esc(P[a].naam)}</a> · <a href="/platformen/${P[b].slug}/">${esc(P[b].naam)}</a> · <a href="/vergelijken/">alle platforms</a></p>${bron(P[a].bronnen, P[b].bronnen, featureBronnen(a, b))}</article>`,
  };
};

export const vsPages = [
  cmp({
    slug: 'shopify-vs-lightspeed', a: 'shopify', b: 'lightspeed', h1: 'Shopify of Lightspeed eCom: welke past bij je winkel?',
    title: 'Shopify vs Lightspeed eCom 2026 | ShopMatch',
    description: 'Shopify vanaf € 28, Lightspeed eCom vanaf € 78 per maand (bij jaarbetaling € 21 en € 68). Verschillen in prijs, support en kassa, en zo kies je.',
    intro: 'Allebei bouwen ze webshops én kassasystemen. Shopify is goedkoper om te starten. Lightspeed heeft een vestiging in Amsterdam en telefonische support vanaf Advanced.',
    rows: [['Instapprijs', '€ 28 per maand (Basic, maandbetaling), € 21 bij jaarbetaling', '€ 78 per maand (Essential, maandbetaling), € 68 bij jaarbetaling'], ['Producten', 'Onbeperkt', '250 varianten (Essential), 5.000 (Advanced)'], ['Gebruikers', '1 (Basic), tot 5 (Grow)', '1 (Essential), 3 (Advanced)'], ['Support', 'Online', 'E-mail (Essential), telefonisch vanaf Advanced'], ['Winkelkassa', 'Shopify POS', 'Lightspeed kassa'], ['B2B', 'Vanaf Basic, tot 3 catalogi', 'In Professional (€ 298 per maand, € 259 bij jaarbetaling)'], ['Extra transactiekosten', '2% op Basic bij externe betaalprovider', 'Geen bij externe betaalproviders']],
    kiesA: ['je met een kleiner budget start', 'je onbeperkt producten wilt zonder hoger pakket', 'je ook in andere landen wilt verkopen'],
    kiesB: ['je een fysieke winkel hebt en voorraad op één plek wilt', 'je telefonische support in het Nederlands belangrijk vindt', 'je zonder extra transactiekosten je eigen betaalprovider wilt gebruiken'],
    faq: [['Is Shopify goedkoper dan Lightspeed?', 'Bij de instap wel: Shopify Basic kost € 28 per maand bij maandbetaling (€ 21 bij jaarbetaling), Lightspeed eCom Essential € 78 per maand bij maandbetaling (€ 68 bij jaarbetaling).'], ['Hebben beide een kassasysteem?', 'Ja. Shopify heeft Shopify POS en Lightspeed levert eigen kassasystemen.']],
  }),
  cmp({
    slug: 'wix-vs-jouwweb', a: 'wix', b: 'jouwweb', aTrafcat: 'wsb', h1: 'Wix of JouwWeb: welke websitebouwer kies je?',
    title: 'Wix vs JouwWeb 2026: prijzen en verschillen',
    description: 'JouwWeb vanaf € 5,50, Wix vanaf € 14 per maand. Webshop, betaalmethoden, boekhoudkoppelingen en ontwerp naast elkaar.',
    intro: 'Twee websitebouwers met een gratis versie. JouwWeb komt uit Eindhoven en is goedkoper; Wix geeft meer ontwerpvrijheid.',
    rows: [['Instapprijs', '€ 14 per maand (Light)', '€ 5,50 per maand (Lite)'], ['Webshop vanaf', '€ 25 per maand (Core)', '€ 10 per maand (Pro, 10 producten)'], ['Onbeperkt producten', 'Vanaf Core', 'Business, € 20 per maand'], ['Verkoopcommissie', 'Niet vermeld op de prijspagina', '0%'], ['Boekhoudkoppelingen', 'Niet vermeld op de prijspagina', 'o.a. e-Boekhouden, Moneybird, Jortt, SnelStart'], ['Gratis versie', 'Ja, met Wix-advertenties', 'Ja, zonder eigen domeinnaam'], ['Geld terug', '14 dagen', 'Niet vermeld']],
    kiesA: ['ontwerp en vrijheid voor je het belangrijkst zijn', 'je eerst 14 dagen met geld-teruggarantie wilt proberen'],
    kiesB: ['je goedkoop wilt starten met een kleine webshop', 'je een koppeling met je boekhoudprogramma wilt', 'je hulp in het Nederlands wilt'],
    naVerdict: '<p>Twijfel je ook over Shopify? Lees in de blog <a href="/blog/shopify-wix-jouwweb-kleine-webshop/">Shopify, Wix of JouwWeb voor een kleine webshop</a>.</p>',
    faq: [['Is JouwWeb goedkoper dan Wix?', 'Ja. Een webshop kost bij JouwWeb vanaf € 10 per maand (Pro), bij Wix vanaf € 25 per maand (Core).'], ['Kan ik bij Wix gratis een webshop maken?', 'Nee. Online betalingen ontvangen kan bij Wix vanaf het Core-pakket.']],
  }),
  cmp({
    slug: 'shopify-vs-woocommerce', a: 'shopify', b: 'woocommerce', h1: 'Shopify of WooCommerce: alles geregeld of alles zelf?',
    title: 'Shopify vs WooCommerce 2026: kosten | ShopMatch',
    description: 'Shopify kost vanaf € 28 per maand all-in (€ 21 bij jaarbetaling). WooCommerce is gratis, maar hosting en extensies betaal je zelf. De kosten naast elkaar.',
    intro: 'Shopify regelt hosting, beveiliging en updates voor je. WooCommerce is een gratis plug-in voor WordPress: je hebt alles in de hand, maar regelt het ook zelf.',
    rows: [['Platformkosten', '€ 28 per maand (Basic, maandbetaling), € 21 bij jaarbetaling', '€ 0'], ['Hosting', 'Inbegrepen', 'Zelf regelen; WooCommerce noemt US$ 25 tot US$ 350 per maand (ca. € 22 tot € 314, ECB-koers 27-10-2026; btw niet vermeld)'], ['Extensies', 'Apps, vaak betaald', 'US$ 29 tot US$ 299 per jaar per extensie (ca. € 26 tot € 268, ECB-koers 27-10-2026; btw niet vermeld)'], ['Betaalprovider', 'Shopify Payments, anders 2% extra (Basic)', 'Vrij te kiezen, geen extra kosten'], ['Onderhoud', 'Door Shopify', 'Zelf: updates en beveiliging'], ['Technische kennis', 'Weinig nodig', 'Meer nodig']],
    kiesA: ['je snel wilt starten zonder technisch gedoe', 'je geen tijd wilt steken in updates en beveiliging'],
    kiesB: ['je al een WordPress-site hebt', 'je vrij wilt kiezen in betaalprovider en hosting', 'je zelf (of je bouwer) technisch onderhoud aankunt'],
    faq: [['Is WooCommerce echt gratis?', 'De plug-in wel. Hosting, een domein en betaalde extensies betaal je zelf.'], ['Rekent Shopify transactiekosten?', 'Werk je met een externe betaalprovider in plaats van Shopify Payments, dan rekent Shopify op Basic 2% extra per transactie.']],
  }),
];

// ---- Gidsen ----
const G = [['/gidsen/', 'Gidsen']];
const kostRows = [
  ['jouwweb', 'Pro (tot 10 producten)', '€ 120', 'Business (onbeperkt): € 240 per jaar'],
  ['hostinger', 'Onbeperkt', 'Hostinger: bekijk de actuele instapprijs en looptijd bij de aanbieder.', 'Verlenging € 16,99 per maand'],
  ['mijndomein', 'MijnWebshop Start (25 producten)', '€ 162', 'Pakket loopt 12 maanden'],
  ['shopify', 'Basic', '€ 252 bij jaarbetaling', 'Bij maandbetaling € 336; 2% extra per transactie bij externe betaalprovider'],
  ['wix', 'Core', '€ 300', 'Betalingen ontvangen vanaf Core'],
  ['lightspeed', 'Essential', '€ 816 bij jaarbetaling', 'Bij maandbetaling € 936; 250 productvarianten'],
  ['woocommerce', 'Plug-in', '€ 0', 'Plus hosting: WooCommerce noemt US$ 25 tot US$ 350 per maand (ca. € 22 tot € 314, ECB-koers 27-10-2026; btw niet vermeld)'],
];
const besteFaq = [
  ['Wat is het beste webshopplatform in 2026?', 'Er is geen platform dat voor iedereen het beste is. Voor een kleine start is JouwWeb het goedkoopst met een volwaardige webshop, voor groei en verkoop over de grens is Shopify het sterkst en voor een winkel met webshop past Lightspeed eCom.'],
  ['Wat is het goedkoopste webshopplatform?', 'Hostinger: bekijk de actuele instapprijs en looptijd bij de aanbieder. Bij maandelijks opzegbare pakketten is JouwWeb Pro met € 10 per maand het goedkoopst.'],
];
export const beste = bijgewerkt({
  ...article({ path: '/beste-webshop-platform/', title: 'Beste webshopplatform 2026: keuze per situatie', h1: 'Het beste webshopplatform van 2026', description: 'Welk webshopplatform is het beste in 2026? Per situatie de beste keuze: starters, klein budget, groei, winkel met webshop en volledige controle.', og: 'beste-webshop-platform', parents: G, faq: besteFaq }),
  navPath: '/gidsen/',
  body: `<article class="prose"><h1>Het beste webshopplatform van 2026</h1>${by()}<p class="lead">Het beste platform hangt af van wat je verkoopt, hoeveel producten je hebt en hoeveel tijd je in techniek wilt steken. Dit is onze keuze per situatie.</p>
<h2>Beste voor starters met een paar producten: JouwWeb</h2><p>JouwWeb Pro kost € 10 per maand voor een webshop tot 10 producten, zonder verkoopcommissie. Met Business (€ 20) verkoop je onbeperkt. iDEAL en koppelingen met boekhoudprogramma's zitten erin.</p><div class="out">${knop('jouwweb', 'gids_beste')}</div>
<h2>Beste met het kleinste budget: Hostinger Website Bouwer</h2><p>${bTekstlink('hostinger', '/beste-webshop-platform/')}: bekijk de actuele instapprijs en looptijd bij de aanbieder. Na de eerste looptijd verleng je Onbeperkt voor € 16,99 per maand.</p><p>Tijdelijke actieprijzen zonder zichtbare einddatum tonen we niet.</p><div class="out">${knop('hostinger', 'gids_beste')}</div>
<h2>Beste om te groeien en internationaal te verkopen: Shopify</h2><p>Onbeperkt producten vanaf Basic (€ 28 per maand bij maandbetaling, € 21 bij jaarbetaling) en een grote appwinkel. Let op de 2% extra transactiekosten als je niet met Shopify Payments werkt.</p><div class="out">${knop('shopify', 'gids_beste')}</div>
<h2>Beste voor een winkel met webshop: Lightspeed eCom</h2><p>Webshop en kassa van één leverancier. Essential kost € 78 per maand (€ 68 bij jaarbetaling); telefonische support krijg je vanaf Advanced (€ 138, € 120 bij jaarbetaling).</p><div class="out">${knop('lightspeed', 'gids_beste')}</div>
<h2>Beste alles-in-één bij een Nederlandse partij: Mijndomein</h2><p>Domein, e-mail, cookiebanner en webshop in één pakket. MijnWebshop Start kost € 15 per maand voor 25 producten; het pakket loopt 12 maanden.</p><div class="out">${knop('mijndomein', 'gids_beste')}</div>
<h2>Beste voor ontwerpvrijheid: Wix</h2><p>Veel vrijheid in vormgeving. Online betalingen ontvangen kan vanaf Core (€ 25 per maand).</p><div class="out">${knop('wix', 'gids_beste', 'btn', { trafcat: 'ecom' })}</div>
<h2>Beste voor volledige controle: WooCommerce</h2><p>Gratis plug-in voor WordPress, zonder platformkosten of omzetaandeel. Je regelt zelf hosting, updates en beveiliging.</p><div class="out">${knop('woocommerce', 'gids_beste')}</div>
<h2>Alles op een rij</h2><div class="table-wrap"><table class="data"><thead><tr><th>Situatie</th><th>Platform</th><th>Vanaf per maand</th></tr></thead><tbody><tr><td>Paar producten</td><td><a href="/platformen/jouwweb/">JouwWeb</a></td><td>€ 10</td></tr><tr><td>Kleinste budget</td><td><a href="/platformen/hostinger/">Hostinger</a></td><td>Hostinger: bekijk de actuele instapprijs en looptijd bij de aanbieder.</td></tr><tr><td>Groei en buitenland</td><td><a href="/platformen/shopify/">Shopify</a></td><td>€ 28 (€ 21 bij jaarbetaling)</td></tr><tr><td>Winkel met webshop</td><td><a href="/platformen/lightspeed/">Lightspeed eCom</a></td><td>€ 78 (€ 68 bij jaarbetaling)</td></tr><tr><td>Alles bij één partij</td><td><a href="/platformen/mijndomein/">Mijndomein</a></td><td>€ 15</td></tr><tr><td>Ontwerpvrijheid</td><td><a href="/platformen/wix/">Wix</a></td><td>€ 25</td></tr><tr><td>Volledige controle</td><td><a href="/platformen/woocommerce/">WooCommerce</a></td><td>€ 0 + hosting</td></tr></tbody></table></div>
${faqHtml(besteFaq)}${matchCta('Welke past bij jouw situatie?')}${bron(...['jouwweb', 'hostinger', 'shopify', 'lightspeed', 'mijndomein', 'wix', 'woocommerce'].map((i) => P[i].bronnen))}</article>`,
}, MD_VERVOLG);

// Laatste bodywijziging /webshop-beginnen-kosten/ (L7): 5-11-2026, interne-links-exp → /vergelijken/wix-vs-jouwweb/.
const KOSTEN_UPD = '2026-11-05';
const kostenFaq = [
  ['Wat kost een webshop beginnen per jaar?', 'Alleen aan platformkosten tussen € 0 (WooCommerce, plus hosting) en € 816 bij jaarbetaling (Lightspeed eCom Essential, 12 × € 68; bij maandbetaling 12 × € 78 = € 936). Een kleine webshop bij JouwWeb Pro kost € 120 per jaar.'],
  ['Welke kosten komen er nog bij?', 'Een domeinnaam, transactiekosten per betaling, eventueel betaalde apps of een thema, en je boekhouding.'],
];
export const kosten = {
  ...bijgewerkt(article({ path: '/webshop-beginnen-kosten/', title: 'Webshop beginnen: wat kost het in 2026?', h1: 'Webshop beginnen: wat kost het?', description: 'Wat kost een webshop beginnen in 2026? De jaarkosten per platform, van € 0 tot € 816 bij jaarbetaling, plus domein, transactiekosten en apps.', og: 'webshop-beginnen-kosten', parents: G, faq: kostenFaq }), KOSTEN_UPD),
  navPath: '/gidsen/', stamp: { checked: CHECKED, checkedPer: perAanbieder(['jouwweb', 'hostinger', 'mijndomein', 'shopify', 'wix', 'lightspeed', 'woocommerce']), updated: KOSTEN_UPD },
  body: `<article class="prose"><h1>Webshop beginnen: wat kost het?</h1>${by()}<p class="lead">De grootste vaste post is het abonnement van je platform. Dit betaal je in het eerste jaar voor het goedkoopste pakket waarmee je kunt verkopen, zoals de aanbieder het toont. Niet elke aanbieder vermeldt of btw inbegrepen is.</p>
<h2>Platformkosten in het eerste jaar</h2><div class="table-wrap"><table class="data stack"><thead><tr><th>Platform</th><th>Pakket</th><th>Eerste jaar</th><th>Let op</th></tr></thead><tbody>${kostRows.map(([id, pk, j, l]) => `<tr><th scope="row"><span class="rowlogo">${logo(id, 'sm')}</span><a href="/platformen/${P[id].slug}/">${esc(P[id].naam)}</a></th><td data-l="Pakket">${esc(pk)}</td><td data-l="Eerste jaar">${esc(j)}</td><td data-l="Let op">${esc(l)}</td></tr>`).join('')}</tbody></table></div>
<p>${bTekstlink('shopify', '/webshop-beginnen-kosten/')}, ${bTekstlink('wix', '/webshop-beginnen-kosten/')} en Lightspeed: 12 × de maandprijs bij jaarbetaling (onze rekensom). Bij maandbetaling: Shopify 12 × € 28 = € 336, Lightspeed 12 × € 78 = € 936 (onze rekensom; Shopify en Lightspeed vermelden niet of btw inbegrepen is). Mijndomein: 12 × € 13,50, de maandprijs bij jaarbetaling (onze rekensom, excl. btw). Tijdelijke acties zijn niet meegerekend, zoals de JouwWeb-actie tot en met 31 december 2026 ("Eerste 12 maanden 50%, daarna het standaardtarief."). Wil je die twee websitebouwers vergelijken, zet dan <a href="/vergelijken/wix-vs-jouwweb/">Wix en JouwWeb naast elkaar</a>.</p>
<h2>Wat er nog bijkomt</h2><ul><li><strong>Domeinnaam.</strong> Vaak het eerste jaar inbegrepen. Bij JouwWeb betaal je daarna € 20 per jaar.</li><li><strong>Transactiekosten.</strong> Elke betaalprovider rekent per betaling. ${bTekstlink('shopify', '/webshop-beginnen-kosten/')} rekent op Basic 2% extra als je niet met Shopify Payments werkt.</li><li><strong>Apps en thema's.</strong> Bij Shopify en WooCommerce betaal je extra functies vaak los. WooCommerce noemt US$ 29 tot US$ 299 per jaar per extensie (ca. € 26 tot € 268, ECB-koers 27-10-2026; btw niet vermeld).</li><li><strong>Boekhouding.</strong> Met een webshop heb je een boekhoudprogramma nodig voor facturen en btw. Vergelijk ze op <a href="https://boekhoudmatch.nl/">BoekhoudMatch</a>.</li></ul>
<h2>Zo houd je de kosten laag</h2><ol class="steps"><li>Begin met het kleinste pakket dat bij je aantal producten past.</li><li>Kies een platform zonder verkoopcommissie of met de betaalprovider van het platform.</li><li>Betaal per jaar zodra je zeker bent van je keuze.</li></ol>
${faqHtml(kostenFaq)}${matchCta('Welk platform past bij jouw budget?')}${bron(...['jouwweb', 'hostinger', 'mijndomein', 'shopify', 'wix', 'lightspeed', 'woocommerce'].map((i) => P[i].bronnen))}</article>`,
};
kosten.article = { ...kosten.article, updated: KOSTEN_UPD }; kosten.schema[0] = { ...kosten.schema[0], dateModified: KOSTEN_UPD };

const gratisFaq = [
  ['Kan ik echt gratis een website maken?', 'Ja, bij JouwWeb en Wix. Je krijgt dan geen eigen domeinnaam en bij Wix staan er Wix-advertenties op je site.'],
  ['Kan ik gratis een webshop maken?', 'Niet blijvend bij een websitebouwer: verkopen kan bij JouwWeb vanaf Pro (€ 10) en bij Wix vanaf Core (€ 25 per maand). WooCommerce is gratis, maar hosting niet.'],
];
export const gratis = bijgewerkt({
  ...article({ path: '/gratis-website-maken/', title: 'Gratis website maken 2026: wat kan wel en niet?', h1: 'Gratis website maken: wat kan wel en niet?', description: 'Gratis een website maken kan bij JouwWeb en Wix, zonder eigen domein. Wat je gratis krijgt, waar de grenzen liggen en wat de goedkoopste betaalde stap is.', og: 'gratis-website-maken', parents: G, faq: gratisFaq }),
  navPath: '/gidsen/',
  body: `<article class="prose"><h1>Gratis website maken: wat kan wel en niet?</h1>${by()}<p class="lead">Een gratis website is prima om te proberen. Voor een zakelijke site wil je een eigen domeinnaam, en die zit niet in de gratis pakketten.</p>
<h2>Gratis pakketten</h2><div class="table-wrap"><table class="data"><thead><tr><th>Aanbieder</th><th>Gratis</th><th>Grens</th></tr></thead><tbody><tr><th scope="row"><a href="/platformen/jouwweb/">JouwWeb</a></th><td>Gratis pakket, altijd</td><td>Geen eigen domeinnaam</td></tr><tr><th scope="row"><a href="/platformen/wix/">Wix</a></th><td>Gratis website</td><td>Wix-advertenties en een Wix-adres</td></tr><tr><th scope="row"><a href="/platformen/woocommerce/">WooCommerce</a></th><td>Gratis plug-in</td><td>Hosting en domein betaal je zelf</td></tr></tbody></table></div>
<h2>Gratis proberen</h2><ul><li><a href="/platformen/shopify/">Shopify</a>: 3 dagen gratis, daarna de eerste 3 maanden € 1 per maand.</li><li><a href="/platformen/hostinger/">Hostinger</a>: 30 dagen geld-teruggarantie.</li><li><a href="/platformen/wix/">Wix</a>: 14 dagen geld-teruggarantie op een premiumpakket.</li></ul>
<h2>De goedkoopste stap naar een eigen domein</h2><p>JouwWeb Lite kost € 5,50 per maand met het eerste jaar een gratis domeinnaam. ${bTekstlink('hostinger', '/gratis-website-maken/')}: bekijk de actuele instapprijs en looptijd bij de aanbieder. Na de eerste looptijd verleng je Premium voor € 9,99 per maand.</p>
<div class="out">${knop('jouwweb', 'gids_gratis')}${knop('hostinger', 'gids_gratis', 'btn ghost')}</div>
${faqHtml(gratisFaq)}${matchCta()}${bron(P.jouwweb.bronnen, P.wix.bronnen, P.woocommerce.bronnen, P.shopify.bronnen, P.hostinger.bronnen, P.mijndomein.bronnen)}</article>`,
}, MD_VERVOLG);

const zzpFaq = [
  ['Welke websitebouwer is het beste voor een zzp\'er?', 'Voor een dienstensite zonder webshop is JouwWeb (vanaf € 5,50) een voordelige keuze. Hostinger: bekijk de actuele instapprijs en looptijd bij de aanbieder. Wix geeft de meeste ontwerpvrijheid.'],
  ['Kan ik afspraken laten boeken op mijn site?', 'Ja. Bij Mijndomein zitten boekingen en afspraken in elk MijnWebshop-pakket.'],
];
export const zzp = bijgewerkt({
  ...article({ path: '/website-maken-zzp/', title: 'Website maken als zzp\'er: beste opties 2026', h1: 'Website maken als zzp\'er', description: 'Als zzp\'er een website maken: wat je nodig hebt en welke websitebouwer past. JouwWeb, Wix, Hostinger en Mijndomein met prijzen.', og: 'website-maken-zzp', parents: G, faq: zzpFaq }),
  navPath: '/gidsen/', lastmod: '2026-10-19',
  body: `<article class="prose"><h1>Website maken als zzp'er</h1>${by()}<p class="lead">Een goede zzp-site heeft een eigen domeinnaam, laat zien wat je doet en maakt contact makkelijk. Dat kan zonder webbouwer.</p>
<h2>Wat je nodig hebt</h2><ul><li>Een eigen domeinnaam en een e-mailadres op dat domein.</li><li>Een pagina per dienst, met prijzen of een vanaf-prijs.</li><li>Een contactformulier of afsprakenplanner.</li><li>Je bedrijfsgegevens onderaan je site (in de voettekst).</li></ul>
<h2>Welke bouwer past?</h2><div class="table-wrap"><table class="data"><thead><tr><th>Bouwer</th><th>Vanaf per maand</th><th>Sterk punt</th></tr></thead><tbody><tr><th scope="row"><a href="/platformen/jouwweb/">JouwWeb</a></th><td>€ 5,50 (Lite)</td><td>Domeinnaam eerste jaar gratis, Nederlandstalig</td></tr><tr><th scope="row"><a href="/platformen/hostinger/">Hostinger</a></th><td>Hostinger: bekijk de actuele instapprijs en looptijd bij de aanbieder.</td><td>AI-bouwer; verlenging Premium € 9,99 per maand</td></tr><tr><th scope="row"><a href="/platformen/wix/">Wix</a></th><td>€ 14 (Light)</td><td>Ontwerpvrijheid</td></tr><tr><th scope="row"><a href="/platformen/mijndomein/">Mijndomein</a></th><td>€ 15 (Start)</td><td>Afspraken boeken en e-mail inbegrepen</td></tr></tbody></table></div>
<p>Wil je later ook een echte webshop met veel producten? Lees dan eerst <a href="/platformen/shopify/">wat Shopify kost en wat je ervoor krijgt</a>.</p>
<h2>Factureren en btw</h2><p>Verkoop je via je site, dan wil je facturen en btw goed op orde. JouwWeb koppelt met onder meer e-Boekhouden, Moneybird, Jortt en SnelStart. Welk boekhoudprogramma bij je past, zie je op <a href="https://boekhoudmatch.nl/">BoekhoudMatch</a>.</p>
<div class="out">${knop('jouwweb', 'gids_zzp')}${knop('wix', 'gids_zzp', 'btn ghost', { trafcat: 'wsb' })}</div>
${faqHtml(zzpFaq)}${matchCta()}${bron(P.jouwweb.bronnen, P.hostinger.bronnen, P.wix.bronnen, P.mijndomein.bronnen)}</article>`,
}, MD_VERVOLG);
export const guides = [beste, kosten, gratis, zzp];

export const gidsHub = {
  path: '/gidsen/', title: 'Gidsen: webshop en website beginnen | ShopMatch', h1: 'Webshop of website beginnen: alle gidsen', crumb: 'Gidsen', og: 'home', stamp: { updated: MATCH_UPD }, lastmod: MATCH_UPD, // hub = nieuwste kind (/shop-match/ 5-11, L7)
  description: 'Gidsen over het beste webshopplatform, de kosten van een webshop, gratis een website maken en een website als zzp\'er.',
  body: `<h1>Webshop of website beginnen: alle gidsen</h1><div class="grid cards two">${guides.map((g) => `<a class="card" href="${g.path}"><h2 class="h3">${esc(g.h1)}</h2><p>${esc(g.description)}</p><span class="more">Lees de gids →</span></a>`).join('')}</div>${matchCta()}`,
};

// ---- Statisch ----
export const over = {
  path: '/over/', title: 'Over ShopMatch: wie we zijn en hoe we werken', h1: 'Over ons', crumb: 'Over ons', og: 'home', stamp: { updated: SCORE_WEG }, lastmod: SCORE_WEG,
  description: 'ShopMatch helpt ondernemers kiezen tussen webshopplatforms en websitebouwers. Wie we zijn, hoe we prijzen controleren en hoe we onafhankelijk blijven.',
  schema: [{ '@context': 'https://schema.org', '@type': 'AboutPage', name: 'Over ShopMatch', about: ORG }],
  body: `<article class="prose"><h1>Over ons</h1><p class="lead">ShopMatch komt van het team achter BoekhoudMatch en VerduurzaamMatch. We zagen steeds dezelfde vraag bij startende ondernemers: waar bouw ik mijn webshop of website?</p>
<p>Veel vergelijkingen zijn geschreven door webbouwers die je hun eigen favoriet willen verkopen, of door buitenlandse sites met dollarprijzen. Wij zetten de platforms die Nederlandse ondernemers echt gebruiken naast elkaar, met de prijzen van de aanbieders zelf.</p>
<h2>Wat we elke week doen</h2><ul><li><strong>Prijzen checken</strong> op de prijspagina's van de aanbieders.</li><li><strong>Acties bijhouden</strong>, zoals tijdelijke kortingen en gratis maanden.</li><li><strong>De match testen</strong>, zodat de uitkomst klopt met de pakketten.</li><li><strong>Gidsen bijwerken</strong> zodra er iets verandert.</li></ul>
<h2>Hoe we werken</h2><ul><li><strong>Alleen de bron.</strong> Elk bedrag komt van de site van de aanbieder, met link.</li><li><strong>Niets verzonnen.</strong> Staat iets niet op de site van de aanbieder, dan zeggen we dat.</li><li><strong>Onafhankelijk.</strong> We bouwen geen webshops en verkopen geen pakketten.</li><li><strong>Welke aanbieders erin staan.</strong> We vergelijken ook aanbieders waar we niet aan verdienen.</li><li><strong>Partners herkenbaar.</strong> In overzichten staan partners bovenaan, met de tag Partner. In de match tellen partnerlinks nooit mee. Ze worden bij de knoppen vermeld met één zin per blok.</li></ul>
</article>${methodBox()}<article class="prose"><h2>Wat telt de checklist?</h2><ul>${GROEPEN.map((g) => `<li><strong>${esc(g.naam)}:</strong> ${g.punten.map((k) => esc(/^Nederland/.test(PUNTEN[k].lang) || !/^[A-Z][a-z]/.test(PUNTEN[k].lang) ? PUNTEN[k].lang : PUNTEN[k].lang[0].toLowerCase() + PUNTEN[k].lang.slice(1))).join(', ')}.</li>`).join('')}</ul><p>Noemt een aanbieder een punt niet op de eigen site, dan staat er "niet vermeld". Dat levert geen punt op, net als nee. Zo kan een platform in de volgorde lager uitkomen omdat de aanbieder minder openbaar maakt. De keuzehulp gebruikt de checklist niet; noemt een aanbieder geen maximum aantal producten, dan rekent de keuzehulp zonder grens. Mist er iets? Mail ons, dan passen we het aan met bron.</p>
<p>Fout gezien? Mail naar <a href="mailto:${SITE.email}">${SITE.email}</a>.</p></article>`,
};

export const privacy = {
  path: '/privacy/', title: 'Privacy en cookies | ShopMatch', h1: 'Privacy en cookies', crumb: 'Privacy', og: 'home', lastmod: PRIVACY_UPDATED, stamp: { updated: PRIVACY_UPDATED },
  description: 'Hoe ShopMatch met je gegevens omgaat: geen account, je antwoorden blijven in je browser en statistieken alleen na jouw toestemming.',
  schema: [{ '@context': 'https://schema.org', '@type': 'WebPage', name: 'Privacy en cookies', url: SITE.domain + '/privacy/', inLanguage: 'nl-NL', dateModified: PRIVACY_UPDATED }],
  body: `<article class="prose"><h1>Privacy en cookies</h1>
<p>Vragen? Mail naar <a href="mailto:${SITE.email}">${SITE.email}</a>.</p>
<h2>Wie is verantwoordelijk?</h2><p>Verantwoordelijk voor de verwerking van persoonsgegevens op deze site: ShopMatch, <a href="mailto:${SITE.email}">${SITE.email}</a>.</p>
<h2>Welke gegevens?</h2><p>Je antwoorden in de ShopMatch blijven in je browser. We slaan ze niet op en sturen ze nergens heen. We vragen geen naam, e-mailadres of andere persoonsgegevens.</p>
${GA_ID ? `<h2 id="cookies">Cookies en statistieken</h2><p>We gebruiken geen advertentiecookies. Statistieken met Google Analytics zetten we alleen aan als je in de cookiemelding op "Accepteren" klikt. Kies je "Alleen essentieel", dan laden we Google Analytics niet en gaat er niets naar Google.</p>
<p>Geef je toestemming, dan plaatst Google Analytics cookies (zoals <code>_ga</code>) en meten we welke pagina's bezocht worden en op welke knoppen en partnerlinks wordt geklikt. Google Analytics 4 slaat geen IP-adressen op. We gebruiken de gegevens alleen voor statistieken (zie <a href="#bewaren">bewaartermijnen</a>). Google verwerkt de gegevens als verwerker; zie het <a href="https://policies.google.com/privacy" rel="noopener">privacybeleid van Google</a>.</p>
<p>Je keuze bewaren we 12 maanden, in de lokale opslag van je browser en in een cookie van deze site (SameSite=Lax, alleen via https, voor de hele site). Je kunt je keuze altijd wijzigen via <a href="/privacy/#cookies" data-consent-open>Cookie-instellingen</a> (ook onderaan elke pagina). Kies je daarna "Alleen essentieel", dan stoppen we Google Analytics en wissen we de <code>_ga</code>-cookies.</p>
<h3>Welke cookies en opslag?</h3>${cookieTabel(GA_ID, 'sm-consent')}
` : '<h2 id="cookies">Cookies en statistieken</h2><p>We plaatsen geen cookies: geen advertentiecookies en geen statistiekcookies. Zetten we later statistieken aan, dan vragen we eerst je toestemming in een cookiemelding en passen we deze pagina aan.</p>'}<h2>Links naar aanbieders</h2><p>Klik je door naar een aanbieder, dan geldt de privacyverklaring van die aanbieder. Bij een partnerlink ziet de aanbieder dat je via ShopMatch komt.</p>
${partnerNetwerk(SITE.name, PARTNERLINKS)}
${grondslag()}
${doorgifte()}
${bewaartermijnen(14)}
<h2>Hosting</h2><p>De site draait op GitHub Pages. GitHub verwerkt technische gegevens zoals je IP-adres om de site te leveren (zie het <a href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement" rel="noopener">privacybeleid van GitHub</a>).</p>
${rechten(SITE.email)}</article>`,
};

export const notfound = {
  path: '/404.html', title: 'Pagina niet gevonden | ShopMatch', h1: 'Niet gevonden', noindex: true, og: 'home',
  description: 'Deze pagina bestaat niet.',
  body: `<div class="notfound"><h1>Deze pagina bestaat niet</h1><div class="actions"><a class="btn" href="/shop-match/">Start de match</a><a class="btn ghost" href="/platformen/">Alle platforms</a><a class="btn ghost" href="/">Homepage</a></div></div>`,
};
