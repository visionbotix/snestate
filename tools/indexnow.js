#!/usr/bin/env node
/*
 * Tells Bing (and the other IndexNow search engines) which pages of snestate.com changed.
 *
 * Run it after pushing to master:
 *   node tools/indexnow.js              pages changed in the last commit
 *   node tools/indexnow.js <git-ref>    pages changed since that commit
 *   node tools/indexnow.js --all        every page in sitemap.xml
 * Add --dry-run to list the pages without sending anything.
 *
 * It waits until GitHub Pages is serving the new version, so Bing never crawls the old one.
 * The key is public by design: <key>.txt in the site root proves we own the domain.
 */
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { SITE } = require('./site');

const KEY = 'fe83f7737d4fcc7d99eb453ed1ba5e84';
const ROOT = path.resolve(__dirname, '..');
const WAIT_MS = 10 * 1000;
const MAX_TRIES = 30;

const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');
const all = args.includes('--all');
const since = args.find((a) => !a.startsWith('--')) || 'HEAD~1';

const fileFor = (url) => url.slice(SITE.length + 1) || 'index.html';
const sitemapUrls = [...fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)]
  .map((m) => m[1].trim());

function changedUrls() {
  const files = new Set(execFileSync('git', ['diff', '--name-only', since, 'HEAD', '--'], { cwd: ROOT, encoding: 'utf8' })
    .split('\n').filter(Boolean));
  return sitemapUrls.filter((u) => files.has(fileFor(u)));
}

// True once the live copy of a file is byte-for-byte the committed one.
async function isLive(file) {
  const committed = execFileSync('git', ['show', `HEAD:${file}`], { cwd: ROOT, maxBuffer: 32 * 1024 * 1024 });
  const res = await fetch(`${SITE}/${file}?v=${Date.now()}`, { cache: 'no-store' });
  return res.ok && committed.equals(Buffer.from(await res.arrayBuffer()));
}

async function waitUntilLive(files) {
  let pending = files;
  for (let i = 0; i < MAX_TRIES; i++) {
    const live = await Promise.all(pending.map((f) => isLive(f).catch(() => false)));
    pending = pending.filter((_, n) => !live[n]);
    if (!pending.length) return;
    console.log(`Waiting for GitHub Pages: ${pending.length} file(s) not updated yet`);
    await new Promise((r) => setTimeout(r, WAIT_MS));
  }
  throw new Error(`Still not live, nothing was sent: ${pending.join(', ')}`);
}

async function main() {
  const urlList = all ? sitemapUrls : changedUrls();
  if (!urlList.length) return console.log('No sitemap pages changed, nothing to send.');
  console.log(urlList.join('\n'));
  if (dryRun) return console.log(`Dry run: ${urlList.length} page(s), nothing sent.`);

  await waitUntilLive([`${KEY}.txt`, ...urlList.map(fileFor)]);

  const res = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({ host: new URL(SITE).host, key: KEY, keyLocation: `${SITE}/${KEY}.txt`, urlList }),
  });
  const body = await res.text();
  // 200 = accepted, 202 = accepted while the key is still being checked
  if (res.status !== 200 && res.status !== 202) throw new Error(`IndexNow refused it: HTTP ${res.status} ${body}`);
  console.log(`IndexNow accepted ${urlList.length} page(s): HTTP ${res.status}`);
}

main().catch((e) => { console.error(e.message); process.exit(1); });
