// SEO/AEO-ronde 6-12 (pushdatum 2026-12-06): direct antwoord onder de H1 en FAQ met FAQPage-schema.
// Doelen: /platformen/wix/ (38 imp, pos 37) en /platformen/jouwweb/ (72 imp, pos 54), GSC 28d t/m 5-12-2026.
// Alleen cijfers die al op de pagina staan (pakketkaarten, checklist en tarieven van de aanbieder). Hubs niet tillen.
import { faqHtml } from './parts.mjs';
export const AEO6_UPD = '2026-12-06';
export const AEO6_PADEN = new Set(['/platformen/wix/', '/platformen/jouwweb/']);
const DATA = {
  '/platformen/wix/': {
    oud: '<p class="lead">Flexibele websitebouwer met webshopfuncties vanaf het Core-pakket.</p>',
    lead: 'Een webshop bij Wix kost vanaf € 25 per maand: dat is Core bij jaarbetaling, het eerste pakket waarmee je online betalingen ontvangt. Een website zonder verkoop kan vanaf € 14 per maand (Light). Wix heeft een gratis versie om de editor te proberen en 14 dagen geld-teruggarantie op een premiumpakket.',
    faq: [
      ['Wat kost Wix per maand?', 'Bij jaarbetaling kost Light € 14, Core € 25, Business € 34 en Business Elite € 149 per maand, exclusief toeslagen zoals Wix ze toont.'],
      ['Is Wix of Shopify beter voor een kleine webshop?', 'Dat hangt af van wat je verkoopt. Wix (Core, € 25 per maand bij jaarbetaling) past als je site vooral mooi moet zijn en je er een paar producten naast verkoopt. Shopify (Basic, € 21 per maand bij jaarbetaling) past als de webshop de kern is en je wilt groeien of over de grens wilt verkopen.'],
      ['Kan ik met Wix een webshop maken?', 'Ja, vanaf Core (€ 25 per maand bij jaarbetaling). Dan ontvang je online betalingen en verkoop je onbeperkt producten. Met Light kun je niet online verkopen.'],
      ['Kan ik iDEAL gebruiken in een Wix-webshop?', 'Ja. Je koppelt iDEAL via Wix Payments of Stripe.'],
      ['Kan ik Wix gratis proberen?', 'Ja. De gratis versie heeft Wix-advertenties en een Wix-adres. Op een premiumpakket krijg je 14 dagen je geld terug.'],
    ],
  },
  '/platformen/jouwweb/': {
    oud: '<p class="lead">Websitebouwer uit Eindhoven met webshop zonder verkoopcommissie.</p>',
    lead: 'Een webshop bij JouwWeb kost vanaf € 10 per maand: Pro, voor maximaal 10 producten, bij jaarbetaling en excl. btw. Business met onbeperkt producten kost € 20 per maand. JouwWeb is een websitebouwer uit Eindhoven en rekent geen verkoopcommissie.',
    faq: [
      ['Wat kost JouwWeb per maand?', 'Bij jaarbetaling kost Lite € 5,50, Pro € 10 en Business € 20 per maand, excl. btw. Maandelijks betalen kan ook: Pro kost dan € 12 per maand. Het Gratis-pakket heeft geen eigen domeinnaam.'],
      ['Wat kost JouwWeb per jaar?', 'JouwWeb Pro kost € 120 per jaar bij jaarbetaling, excl. btw. De domeinnaam is het eerste jaar gratis; vanaf het tweede jaar komt daar € 20 bij. Business kost € 240 per jaar.'],
      ['Hoeveel producten kan ik verkopen met JouwWeb?', 'Met Pro maximaal 10 producten. Met Business verkoop je onbeperkt producten.'],
      // 26-12: 'jouwweb opzeggen' (Ahrefs NL >100, Easy; GSC pos 48). Max 5 FAQ's; commissie staat al in de lead.
      ['Hoe zeg ik mijn JouwWeb-abonnement op?', 'Bij maandbetaling zeg je op met een opzegtermijn van 1 maand. Een jaarabonnement zeg je minimaal 1 maand voor de verlengingsdatum op, anders wordt het automatisch met een jaar verlengd.'],
      ['Zit een domeinnaam bij JouwWeb inbegrepen?', 'Bij Lite, Pro en Business is je domeinnaam het eerste jaar gratis. Daarna kost hij € 20 per jaar.'],
    ],
  },
};
const NL = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'];
const fmt = (d) => { const [y, m, dd] = d.split('-').map(Number); return `${dd} ${NL[m - 1]} ${y}`; };
const updatedTime = /((?:[Ll]aatst\s+)?(?:[Bb]ijgewerkt|[Uu]pdated)(?:\s+(?:op|on))?\s*:?\s*)(<time\b[^>]*datetime=")[^"]+("[^>]*>)[^<]*(<\/time>)/g;
const vervang = (s, oud, nieuw) => { if (!s.includes(oud)) throw new Error(`AEO 6-12: blok niet gevonden: ${oud.slice(0, 60)}`); return s.replace(oud, nieuw); };
export function aeo6Datum(p) {
  if (!AEO6_PADEN.has(p.path)) return p;
  const d = DATA[p.path];
  let body = vervang(p.body, d.oud, `<p class="lead">${d.lead}</p>`);
  body = vervang(body, '<h2>Alternatieven</h2>', `<section class="faq-sec">${faqHtml(d.faq)}</section>\n<h2>Alternatieven</h2>`);
  const schema = [...(p.schema || []), { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: d.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }];
  body = body.replace(updatedTime, (_, label, open, close, end) => `${label}${open}${AEO6_UPD}${close}${fmt(AEO6_UPD)}${end}`);
  return { ...p, body, lastmod: AEO6_UPD, updated: AEO6_UPD, ...(p.stamp ? { stamp: { ...p.stamp, updated: AEO6_UPD } } : {}), ...(p.article ? { article: { ...p.article, updated: AEO6_UPD } } : {}),
    schema: schema.map((x) => ('dateModified' in x ? { ...x, dateModified: AEO6_UPD } : x)) };
}
