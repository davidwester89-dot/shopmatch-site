// Siteconfig voor scripts/l7check.mjs (L7-datumcheck, naamgrep, repo-root-404). Wijzigingen in exempt/BEKEND_* alleen met SC-OK.
import { execSync, execFileSync } from 'node:child_process';
import { join } from 'node:path';
export const CFG = {
  // Geen datumlift door alleen een gewijzigd kind; bij eigen body geldt de gewone L7-plicht.
  bodyOnlyHubs: ["/blog/", "/platformen/"],
  build: (dir, env) => { execSync('node build.mjs', { cwd: dir, env, stdio: 'ignore' }); return join(dir, 'dist'); },
  hubs: [{ hub: '/gidsen/', children: /^\/[^/]+\/$/ }], // sinds 17-11 geen lastmod-plicht: een kinddatum tilt de hub niet (l7check)
  // SEO + SC: /platformen/ erft de datum van een kind niet. Lastmod blijft 2026-11-04 (gelijk aan main), ook als /platformen/shopify/ nieuwer is.
  notHub: ['/platformen/'],
  // E-CTA-1 (plan MM 17-11, Dave via GB2): de CTA-blokken A/C (src/e-cta.mjs) tellen niet als bodywijziging; geen datum-lift. Vraagt SC-OK.
  // E-CTA-1 B (17-11): tekstlink in lopende tekst (src/b-tekstlink.mjs) wordt ge-unwrapt tot de merknaam; het label ' (partnerlink)' en de
  // linkmarkup tellen niet, de zin eromheen wel. Alleen <a> met data-ecta="B" + data-pos="mid", zonder geneste tags. Vraagt SC-OK.
  stripCta: [
    /<!--a-->[\s\S]*?<!--\/a-->/g, // Aankleding 28-12 (src/aankleding.mjs): beeld in de kop, op kaarten en in het slotblok. Alleen vormgeving, de tekst van de pagina blijft gelijk.
    /<aside class="ecta[^"]*"[^>]*data-ecta="[AC]"[^>]*>[\s\S]*?<\/aside>/g,
    [/<a\b(?=[^>]*\sdata-ecta="B")(?=[^>]*\sdata-pos="mid")[^>]*>([^<]*?)(?: \(partnerlink\))?<\/a>/g, '$1']],
  // Alleen ONTBREKENDE velden die de template van deze pagina niet heeft. Een aanwezig veld moet altijd kloppen.
  exempt: {}, // /shop-match/ toont 'gecontroleerd 17 oktober 2026': dus een zichtbare bijgewerkt-regel nodig (SC 30-10, besluit 3)
  // Automatisch gegenereerde teaser 'Meer op de blog' onder elke post (src/blog.mjs) telt niet als bodywijziging van die post (L7: geen datum bij alleen een nieuwe teaser). Vraagt SC-OK.
  stripBlocks: [/<h2>Meer op de blog<\/h2><div class="grid cards two">[\s\S]*?<\/div>/],
};
export const ALLOW_NAME = [];
export const BEKEND_ORPHAN = []; // SC 30-10 besluit 2: geserveerd = publiek, geen allowlist; build-only modules uit de output (zie build.mjs)
// Hub-audit: bestaande bevindingen op origin/main (30-10). Haal een regel weg zodra de hub is gefixt; dan bewaakt de test hem.
export const BEKEND_HUB = []; // /gidsen/ gefixt 1-11-2026 (zichtbare bijgewerkt-regel + lastmod = nieuwste kind)
