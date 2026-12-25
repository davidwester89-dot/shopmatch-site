// Audit 6-12-2026 (keuze Dave): Squarespace-pagina terug. Stond op positie 31,9 voordat hij op 26-10 een noindex-doorverwijzing werd.
// Squarespace is geen partner en staat niet in de vergelijking, tabellen of keuzehulp; alleen deze losse pagina met bronlink.
// Prijzen van nl.squarespace.com/pricing, gecontroleerd 6-12-2026 (jaarbetaling, zoals Squarespace ze toont).
import { article, by, faqHtml, matchCta, bron } from './parts.mjs';
export const SQ_DATUM = '2026-12-06';
const SQ_URL = 'https://nl.squarespace.com/pricing';
const faq = [
  ['Wat kost Squarespace per maand?', 'Bij jaarbetaling kost Squarespace € 12 (Basic), € 18 (Core), € 32 (Plus) of € 69 (Advanced) per maand. Maandelijks betalen is duurder; met een jaarplan bespaar je volgens Squarespace tot 36%.'],
  ['Rekent Squarespace transactiekosten?', 'Alleen op Basic: 2% over verkopen in je online winkel. Core, Plus en Advanced rekenen geen transactiekosten. Daarnaast betaal je de kaarttarieven van de betaalprovider, vanaf 2,0% + € 0,25 op Basic en Core.'],
  ['Is Squarespace in het Nederlands?', 'De website en de prijzenpagina zijn in het Nederlands. De editor, support en veel handleidingen zijn grotendeels Engelstalig, en de sjablonen zijn op een internationaal publiek gericht.'],
  ['Kan ik Squarespace gratis proberen?', 'Ja, Squarespace biedt een proefperiode van 14 dagen. Daarna kies je een betaald abonnement om je site te publiceren.'],
  ['Squarespace of een Nederlandse websitebouwer?', 'Squarespace is sterk in design voor portfolio- en dienstensites. Verkoop je vooral aan Nederlanders en wil je Nederlandse support, iDEAL-gemak en lage instapprijzen, kijk dan ook naar JouwWeb, Mijndomein en Wix.'],
];
export const squarespace = {
  ...article({ path: '/platformen/squarespace/', title: 'Squarespace prijzen 2026: abonnementen en kosten | ShopMatch', h1: 'Squarespace: prijzen, kosten en voor wie het past', description: 'Squarespace kost € 12 tot € 69 per maand bij jaarbetaling. Wat je per abonnement krijgt, transactiekosten, kaarttarieven en voor wie Squarespace past.', og: 'platformen', parents: [['/platformen/', 'Platforms']], faq, date: SQ_DATUM }),
  navPath: '/platformen/', stamp: { checked: SQ_DATUM },
  body: `<article class="prose"><h1>Squarespace: prijzen, kosten en voor wie het past</h1>${by(SQ_DATUM)}<p class="lead">Squarespace kost bij jaarbetaling € 12 per maand (Basic), € 18 (Core), € 32 (Plus) of € 69 (Advanced). Alleen op Basic betaal je 2% transactiekosten over winkelverkopen. Squarespace is sterk in design, maar minder gericht op de Nederlandse markt dan JouwWeb of Mijndomein.</p>
<p><a class="btn" href="/shop-match/" data-cta="match">Twijfel je? Doe de keuzehulp →</a></p>
<h2>Squarespace prijzen 2026 per abonnement</h2>
<div class="table-wrap"><table class="data stack"><thead><tr><th scope="col">Abonnement</th><th scope="col">Per maand (jaarbetaling)</th><th scope="col">Transactiekosten winkel</th><th scope="col">Kaarttarief vanaf</th></tr></thead><tbody>
<tr><th scope="row">Basic</th><td data-l="Per maand">€ 12</td><td data-l="Transactiekosten">2%</td><td data-l="Kaarttarief">2,0% + € 0,25</td></tr>
<tr><th scope="row">Core</th><td data-l="Per maand">€ 18</td><td data-l="Transactiekosten">0%</td><td data-l="Kaarttarief">2,0% + € 0,25</td></tr>
<tr><th scope="row">Plus</th><td data-l="Per maand">€ 32</td><td data-l="Transactiekosten">0%</td><td data-l="Kaarttarief">1,7% + € 0,25</td></tr>
<tr><th scope="row">Advanced</th><td data-l="Per maand">€ 69</td><td data-l="Transactiekosten">0%</td><td data-l="Kaarttarief">1,5% + € 0,25</td></tr>
</tbody></table></div>
<p>Alle abonnementen hebben hosting, een gratis eigen domein in het eerste jaar, SEO-instellingen en verkoopfuncties. Met Core en hoger voeg je een onbeperkt aantal bijdragers toe en krijg je een jaar professionele e-mail via Google Workspace. Basic heeft twee bijdragers.</p>
<h2>Wat kost een Squarespace-webshop in de praktijk?</h2>
<p>Een voorbeeld: je verkoopt voor € 1.000 per maand. Op Basic betaal je € 12 abonnement, € 20 transactiekosten (2%) en kaarttarieven. Op Core betaal je € 18 en geen transactiekosten. Vanaf ongeveer € 300 omzet per maand is Core dus voordeliger dan Basic. Verkoop je vooral digitale producten of lidmaatschappen, lees dan de voorwaarden per abonnement op de prijzenpagina van Squarespace.</p>
<h2>Voor wie past Squarespace?</h2>
<ul><li><strong>Wel:</strong> fotografen, ontwerpers, creatieve dienstverleners en kleine merken die design belangrijk vinden en weinig producten verkopen.</li><li><strong>Minder:</strong> webshops die op Nederland mikken en Nederlandse support, koppelingen met Nederlandse boekhoudpakketten of PostNL-verzending direct ingebouwd willen.</li><li><strong>Niet:</strong> grote catalogi met duizenden producten; daar passen Shopify of Lightspeed beter.</li></ul>
<h2>Squarespace vergeleken met alternatieven</h2>
<p>Squarespace staat niet in onze <a href="/vergelijken/">vergelijking</a>, omdat die gaat over platforms die op de Nederlandse markt gericht zijn of daar veel gebruikt worden. Wil je vergelijken, bekijk dan <a href="/platformen/wix/">Wix</a> (ook sterk in design), <a href="/platformen/jouwweb/">JouwWeb</a> (Nederlands, lage instap), <a href="/platformen/mijndomein/">Mijndomein</a> en <a href="/platformen/shopify/">Shopify</a>. Alle platforms staan op <a href="/platformen/">webshopplatforms op een rij</a>.</p>
<p><a href="${SQ_URL}" rel="noopener" target="_blank">Bekijk de actuele prijzen bij Squarespace</a></p>
${faqHtml(faq)}${matchCta()}${bron([['Squarespace prijzen', SQ_URL]])}</article>`,
};
// Home: 'Beste keuze per situatie' toont JouwWeb niet meer twee keer (bodywijziging 6-12, pushdatum).
const NL = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'];
const fmt = (d) => { const [y, m, dd] = d.split('-').map(Number); return `${dd} ${NL[m - 1]} ${y}`; };
const updatedTime = /((?:[Ll]aatst\s+)?(?:[Bb]ijgewerkt|[Uu]pdated)(?:\s+(?:op|on))?\s*:?\s*)(<time\b[^>]*datetime=")[^"]+("[^>]*>)[^<]*(<\/time>)/g;
export const AUDIT6_PADEN = new Set(['/']);
export function audit6Datum(p) {
  if (!AUDIT6_PADEN.has(p.path)) return p;
  const body = p.body.replace(updatedTime, (_, label, open, close, end) => `${label}${open}${SQ_DATUM}${close}${fmt(SQ_DATUM)}${end}`);
  return { ...p, body, lastmod: SQ_DATUM, updated: SQ_DATUM, ...(p.stamp ? { stamp: { ...p.stamp, updated: SQ_DATUM } } : {}), ...(p.schema ? { schema: p.schema.map((x) => ('dateModified' in x ? { ...x, dateModified: SQ_DATUM } : x)) } : {}) };
}
