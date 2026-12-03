import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';

test('privacy: lastmod in de sitemap = PRIVACY_UPDATED (2026-12-03), niet SITE.updated', async () => {
  const { PRIVACY_UPDATED } = await import('../src/privacy-avg.mjs');
  assert.equal(PRIVACY_UPDATED, '2026-12-03');
  assert.match(readFileSync('src/pages.mjs', 'utf8'), /path: '\/privacy\/'[^\n]*lastmod: PRIVACY_UPDATED/);
  assert.match(readFileSync('src/pages.mjs', 'utf8'), /path: '\/privacy\/'[\s\S]{0,800}dateModified: PRIVACY_UPDATED/);
  if (existsSync('dist/sitemap.xml')) assert.match(readFileSync('dist/sitemap.xml', 'utf8'), /<loc>https:\/\/shopmatch\.nl\/privacy\/<\/loc><lastmod>2026-12-03<\/lastmod>/);
});
