#!/usr/bin/env node
/*
 * Refreshes the shared regions of every root page from tools/site.js, and writes llms.txt.
 *
 * Usage (from the repo root):  node tools/build-site.js
 *
 * Regions, marked in each page with  <!-- NAME:START --> ... <!-- NAME:END -->
 *   SITE-HEAD    icons, fonts, stylesheets, company structured data
 *   SITE-HEADER  top bar and navigation
 *   SITE-FOOTER  footer, WhatsApp button, scripts
 *   SITE-FAQ     visible questions, rendered from the page's own FAQPage JSON-LD
 * Everything outside the markers is edited by hand.
 */
const fs = require('fs');
const path = require('path');
const S = require('./site');

const ROOT = path.resolve(__dirname, '..');
const SKIP = new Set(['404.html', 'blog-details.html']);
const DEFAULT_WA = 'Hello SN Estate, I am interested in a property. Please share details.';
const WA_TEXT = {
  '100-kanal-land-for-sale-pir-sohawa.html': 'Hello SN Estate, I am interested in the 100 Kanal land for sale in Pir Sohawa (PKR 8.5 Crore). Please share details.',
  'properties-makhniyal.html': 'Hello SN Estate, I am interested in land in Makhniyal. Please share details.',
  'properties-haripur.html': 'Hello SN Estate, I am interested in land in Haripur. Please share details.',
  'urdu.html': 'السلام علیکم، مجھے پراپرٹی کے بارے میں معلومات درکار ہیں۔',
};

function region(html, name, body, file, required = true) {
  const re = new RegExp(`(<!-- ${name}:START -->)[\\s\\S]*?([ \\t]*<!-- ${name}:END -->)`);
  if (!re.test(html)) {
    if (required) throw new Error(`Markers ${name} not found in ${file}`);
    return html;
  }
  return html.replace(re, (_, a, b) => `${a}\n${body}\n${b}`);
}

function faqHtml(html, file) {
  const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
  const faq = blocks.find((b) => b['@type'] === 'FAQPage');
  if (!faq) throw new Error(`${file} has a SITE-FAQ region but no FAQPage JSON-LD`);
  return faq.mainEntity.map((q, i) => `        <details class="faq-item"${i === 0 ? ' open' : ''}>
          <summary><h3>${S.esc(q.name)}</h3></summary>
          <p>${S.esc(q.acceptedAnswer.text)}</p>
        </details>`).join('\n');
}

const pages = fs.readdirSync(ROOT).filter((f) => f.endsWith('.html') && !SKIP.has(f));
for (const f of pages) {
  const p = path.join(ROOT, f);
  let html = fs.readFileSync(p, 'utf8');
  html = region(html, 'SITE-HEAD', `${S.headAssets('')}\n${S.orgGraph()}`, f);
  html = region(html, 'SITE-HEADER', S.header('', f), f);
  html = region(html, 'SITE-FOOTER', S.footer('', WA_TEXT[f] || DEFAULT_WA), f);
  if (html.includes('<!-- SITE-FAQ:START -->')) html = region(html, 'SITE-FAQ', faqHtml(html, f), f);
  fs.writeFileSync(p, html);
}

// ------------------------------------------------------------ llms.txt
const C = S.COMPANY;
const posts = new Function(fs.readFileSync(path.join(ROOT, 'assets/js/blog-data.js'), 'utf8') + '\nreturn blogPosts;')();
const guides = ['property-dealer-makhniyal-pir-sohawa-how-to-choose', 'land-for-sale-pir-sohawa-complete-buyers-guide-2026', 'cheap-land-for-sale-khanpur-haripur-budget-guide-2026', 'murree-vs-abbottabad-vs-pir-sohawa-best-property-investment-2026', 'verify-property-documents-pakistan']
  .map((s) => posts.find((p) => p.slug === s)).filter(Boolean);

fs.writeFileSync(path.join(ROOT, 'llms.txt'), `# ${C.name}

> ${C.description}

## Company facts

- Trading name: ${C.name} (also written "SN Estate")
- Legal name: ${C.legalName}
- Registration: Securities and Exchange Commission of Pakistan (SECP), CUIN ${C.cuin}, incorporated ${C.incorporatedText}
- Chief Executive Officer: ${C.ceo}
- Office: ${C.street}, ${C.city}, Pakistan
- Phone and WhatsApp: ${C.phone}
- Second phone: ${C.phone2}
- Email: ${C.email}
- Hours: Monday to Saturday ${C.hours.week[2]}, Sunday ${C.hours.sunday[2]}
- Map: ${C.map}
- Services: buying and selling land, residential plots, houses, farmhouse land and commercial property; large-scale land investment; property resale; ownership and document checks; construction
- Areas: Makhniyal, Pir Sohawa, Haripur, Khanpur, Murree, Abbottabad, Islamabad, Rawalpindi

## Main pages

- [About SN Estate and Sardar Naseer](${S.SITE}/about.html)
- [Services](${S.SITE}/services.html)
- [Contact](${S.SITE}/contact.html)
- [اردو: ایس این اسٹیٹ کا تعارف](${S.SITE}/urdu.html)

## Property by area

${S.AREAS.map(([u, , l]) => `- [${l}](${S.SITE}/${u})`).join('\n')}
- [All properties](${S.SITE}/properties.html)

## Current featured listing

- [100 Kanal land for sale in Pir Sohawa, PKR 8.5 Crore, negotiable](${S.SITE}/100-kanal-land-for-sale-pir-sohawa.html)

## Guides

${guides.map((p) => `- [${p.title}](${S.SITE}/blog/${p.slug}.html): ${p.snippet}`).join('\n')}
`);

console.log(`Refreshed ${pages.length} pages and llms.txt`);
