#!/usr/bin/env node
/*
 * Static blog builder for snestate.com
 *
 * Reads assets/js/blog-data.js and generates one crawlable HTML page per post at
 * blog/<slug>.html, then refreshes the generated regions of blog.html and sitemap.xml.
 *
 * Usage (from the repo root):  node tools/build-blog.js
 * Run it every time a post is added or edited in assets/js/blog-data.js.
 *
 * Links inside post content are written relative to the site root (e.g. "contact.html",
 * "blog-details.html?post=<slug>" or "blog/<slug>.html"); they are rewritten for the
 * blog/ folder automatically.
 */
const fs = require('fs');
const path = require('path');
const shared = require('./site');

const ROOT = path.resolve(__dirname, '..');
const { SITE, esc, waLink } = shared;
const OUT_DIR = path.join(ROOT, 'blog');

// Listing promoted in every post's sidebar. Change this when the featured property changes.
const FEATURED = {
  url: '100-kanal-land-for-sale-pir-sohawa.html',
  image: 'assets/img/properties/100-kanal-land-for-sale-pir-sohawa-islamabad-green-hills.jpg',
  alt: '100 Kanal land for sale in Pir Sohawa Islamabad',
  title: '100 Kanal Land for Sale in Pir Sohawa',
  price: 'PKR 8.5 Crore',
  sub: '≈ 8.5 Lakh per Kanal · Negotiable',
  wa: 'Hello SN Estate, I am interested in the 100 Kanal land for sale in Pir Sohawa (PKR 8.5 Crore). Please share details and arrange a site visit.',
};

const LOCATION_LINKS = [
  ['properties-makhniyal.html', 'Land for Sale in Makhniyal'],
  ['properties-haripur.html', 'Land & Plots for Sale in Haripur'],
  ['properties-pir-sohawa.html', 'Plot & Land for Sale in Pir Sohawa'],
  ['properties-khanpur.html', 'Plot for Sale in Khanpur & Haripur'],
  ['properties-murree.html', 'House & Plot for Sale in Murree'],
  ['properties-abbottabad.html', 'Plot & House for Sale in Abbottabad'],
  ['properties.html', 'All Properties Near Islamabad'],
];

const TAGS = ['Makhniyal', 'Pir Sohawa', 'Khanpur', 'Haripur', 'Murree', 'Abbottabad', 'Islamabad', 'Rawalpindi',
  'Cheap', 'Farmhouse', 'Kanal', 'Marla', 'Installments', 'Investment', 'Bahria Town', 'DHA'];

// ---------------------------------------------------------------- load data
const src = fs.readFileSync(path.join(ROOT, 'assets/js/blog-data.js'), 'utf8');
const blogPosts = new Function(src + '\nreturn blogPosts;')();

const postUrl = (p) => `${SITE}/blog/${p.slug}.html`;
const isoDate = (d) => {
  const t = new Date(d);
  if (isNaN(t)) throw new Error(`Bad date "${d}"`);
  const pad = (n) => String(n).padStart(2, '0');
  return `${t.getFullYear()}-${pad(t.getMonth() + 1)}-${pad(t.getDate())}`;
};
const catUrl = (c, prefix = '') => `${prefix}blog.html?category=${encodeURIComponent(c)}`;

// Rewrite a root-relative URL so it works from inside blog/
function fromBlogDir(url) {
  if (/^(https?:|mailto:|tel:|#|\/|data:)/.test(url)) return url;
  let m = url.match(/^blog-details(?:\.html)?\?post=([a-z0-9-]+)(#.*)?$/);
  if (m) return `${m[1]}.html${m[2] || ''}`;
  m = url.match(/^blog\/([a-z0-9-]+\.html(?:#.*)?)$/);
  if (m) return m[1];
  return '../' + url;
}
const rewriteContent = (html) => html.replace(/(href|src)="([^"]*)"/g, (_, a, u) => `${a}="${fromBlogDir(u)}"`);

// Only Sardar Naseer is a named author; every other byline is published as the company team.
for (const p of blogPosts) if (p.author !== shared.COMPANY.ceo) p.author = 'SN Estate Team';
const byCeo = (p) => p.author === shared.COMPANY.ceo;

// Check every internal post link points at a real post
const slugs = new Set(blogPosts.map((p) => p.slug));
for (const p of blogPosts) {
  if (!p.slug || !p.title || !p.image || !p.snippet) throw new Error(`Post ${p.id} is missing a field`);
  for (const [, s] of p.content.matchAll(/blog-details(?:\.html)?\?post=([a-z0-9-]+)/g)) {
    if (!slugs.has(s)) throw new Error(`Post "${p.slug}" links to unknown post "${s}"`);
  }
}


// ---------------------------------------------------------------- shared chunks
// Header, footer and stylesheets come from tools/site.js so they match the rest of the site.
const header = (P) => shared.header(P, 'blog.html');
const footer = (P) => shared.footer(P, 'Hello SN Estate, I read your blog and I am interested in a property. Please share details.');
const headAssets = (P) => shared.headAssets(P);

const featuredWidget = (P) => `          <div class="blog-widget featured-widget mb-4">
            <h4 class="widget-title">Featured Property</h4>
            <a href="${P}${FEATURED.url}" class="featured-widget-media">
              <img src="${P}${FEATURED.image}" alt="${esc(FEATURED.alt)}" loading="lazy">
              <span class="listing-badge hot"><i class="bi bi-fire"></i> Hot Deal</span>
            </a>
            <h5><a href="${P}${FEATURED.url}">${esc(FEATURED.title)}</a></h5>
            <div class="listing-price">${esc(FEATURED.price)}</div>
            <div class="listing-price-sub">${esc(FEATURED.sub)}</div>
            <div class="listing-actions">
              <a href="${P}${FEATURED.url}" class="btn-listing btn-listing-primary"><i class="bi bi-eye"></i> View Details</a>
              <a href="${waLink(FEATURED.wa)}" target="_blank" rel="noopener" class="btn-listing btn-listing-wa"><i class="bi bi-whatsapp"></i> WhatsApp</a>
            </div>
          </div>`;

const categories = [...new Set(blogPosts.map((p) => p.category))]
  .map((c) => [c, blogPosts.filter((p) => p.category === c).length])
  .sort((a, b) => b[1] - a[1]);

const categoriesList = (P) => categories
  .map(([c, n]) => `              <li><a href="${catUrl(c, P)}">${esc(c)} <span>(${n})</span></a></li>`).join('\n');

const recentList = (P, exclude) => blogPosts.filter((p) => p.slug !== exclude).slice(0, 5)
  .map((p) => `              <div class="post-item">
                <img src="${P}${p.image}" alt="" class="flex-shrink-0" loading="lazy">
                <div>
                  <h4><a href="${P}blog/${p.slug}.html">${esc(p.title)}</a></h4>
                  <time datetime="${isoDate(p.date)}">${esc(p.date)}</time>
                </div>
              </div>`).join('\n');

const locationsList = (P) => LOCATION_LINKS
  .map(([u, t]) => `              <li><a href="${P}${u}">${esc(t)}</a></li>`).join('\n');

const tagsList = (P) => TAGS
  .map((t) => `              <li><a href="${P}blog.html?search=${encodeURIComponent(t)}">${esc(t)}</a></li>`).join('\n');

// ---------------------------------------------------------------- post page
function related(post) {
  const same = blogPosts.filter((p) => p.category === post.category && p.slug !== post.slug);
  const rest = blogPosts.filter((p) => p.category !== post.category && p.slug !== post.slug);
  return [...same, ...rest].slice(0, 3);
}

function renderPost(post) {
  const P = '../';
  const url = postUrl(post);
  const img = `${SITE}/${post.image}`;
  const date = isoDate(post.date);
  const modified = isoDate(post.updated || post.date);
  const title = `${post.title} | SN Estate`;
  // Search engines want roughly 150-160 characters; short snippets get a longer metaDescription in blog-data.js.
  const metaDesc = post.metaDescription || post.snippet;
  const ld = [
    {
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      headline: post.title,
      description: metaDesc,
      image: img,
      datePublished: date,
      dateModified: modified,
      author: byCeo(post)
        ? { '@type': 'Person', '@id': shared.CEO_ID, name: post.author, jobTitle: 'CEO, SN Estate Pvt. Ltd.', url: `${SITE}/about.html` }
        : { '@type': 'Organization', '@id': shared.ORG_ID, name: shared.COMPANY.name, url: `${SITE}/` },
      publisher: { '@type': 'RealEstateAgent', '@id': shared.ORG_ID, name: shared.COMPANY.name, url: `${SITE}/`, logo: { '@type': 'ImageObject', url: `${SITE}/assets/img/logo.png` } },
      mainEntityOfPage: { '@type': 'WebPage', '@id': url },
      articleSection: post.category,
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE}/` },
        { '@type': 'ListItem', position: 2, name: 'Blog', item: `${SITE}/blog.html` },
        { '@type': 'ListItem', position: 3, name: post.title, item: url },
      ],
    },
  ];

  const relatedCards = related(post).map((rp) => `            <div class="col-md-4">
              <div class="card h-100 border-0 shadow-sm p-0">
                <img src="${P}${rp.image}" class="card-img-top object-fit-cover" alt="${esc(rp.title)}" style="height: 150px;" loading="lazy">
                <div class="card-body p-3">
                  <div class="small text-muted mb-2">${esc(rp.date)}</div>
                  <h3 class="card-title h6 mb-0"><a href="${rp.slug}.html" class="text-dark text-decoration-none stretched-link">${esc(rp.title)}</a></h3>
                </div>
              </div>
            </div>`).join('\n');

  return `<!DOCTYPE html>
<html lang="en">

<head>
  <meta charset="utf-8">
  <meta content="width=device-width, initial-scale=1.0" name="viewport">
  <!-- Generated by tools/build-blog.js from assets/js/blog-data.js — edit the data file, not this page. -->

  <title>${esc(title)}</title>
  <meta name="description" content="${esc(metaDesc)}">
  <link rel="canonical" href="${url}">

  <meta property="og:type" content="article">
  <meta property="og:site_name" content="SN Estate">
  <meta property="og:url" content="${url}">
  <meta property="og:title" content="${esc(post.title)}">
  <meta property="og:description" content="${esc(metaDesc)}">
  <meta property="og:image" content="${img}">
  <meta property="article:published_time" content="${date}">
  <meta property="article:modified_time" content="${modified}">
  <meta property="article:section" content="${esc(post.category)}">

  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${esc(post.title)}">
  <meta name="twitter:description" content="${esc(metaDesc)}">
  <meta name="twitter:image" content="${img}">

${ld.map((o) => `  <script type="application/ld+json">\n${JSON.stringify(o, null, 2)}\n  </script>`).join('\n')}

${headAssets(P)}
</head>

<body class="blog-details-page">

${header(P)}

  <main class="main">

    <div class="page-title">
      <div class="heading">
        <div class="container">
          <div class="row d-flex justify-content-center text-center">
            <div class="col-lg-9">
              <h1>${esc(post.title)}</h1>
              <p class="mb-0">${esc(post.snippet)}</p>
            </div>
          </div>
        </div>
      </div>
      <nav class="breadcrumbs">
        <div class="container">
          <ol>
            <li><a href="${P}index.html">Home</a></li>
            <li><a href="${P}blog.html">Blog</a></li>
            <li class="current">${esc(post.category)}</li>
          </ol>
        </div>
      </nav>
    </div>

    <div class="container section">
      <div class="row gy-5">

        <div class="col-lg-8">
          <article class="blog-details-article">
            <div class="post-img mb-4 overflow-hidden rounded shadow-sm" style="max-height: 500px;">
              <img src="${P}${post.image}" alt="${esc(post.title)}" class="img-fluid w-100 object-fit-cover">
            </div>

            <div class="meta-top mb-4 text-muted text-uppercase small">
              <ul class="list-inline mb-0">
                <li class="list-inline-item me-4"><i class="bi bi-person me-1"></i> ${esc(post.author)}</li>
                <li class="list-inline-item me-4"><i class="bi bi-calendar me-1"></i> ${post.updated ? `Updated <time datetime="${modified}">${esc(post.updated)}</time>` : `<time datetime="${date}">${esc(post.date)}</time>`}</li>
                <li class="list-inline-item"><i class="bi bi-folder me-1"></i> <a href="${catUrl(post.category, P)}">${esc(post.category)}</a></li>
              </ul>
            </div>

            <div class="content dropcap-content">
${rewriteContent(post.content)}
            </div>

            <div class="wa-cta-box">
              <div class="wa-cta-text">
                <h5>Looking for a plot, land or house? Chat with us now!</h5>
                <p>Our agents are available 7 days a week — get a free consultation on WhatsApp.</p>
              </div>
              <a href="${waLink(`Hello SN Estate, I read "${post.title}" and I am interested in a property. Please share details.`)}" target="_blank" rel="noopener" class="wa-cta-btn">
                <i class="bi bi-whatsapp"></i> Quick Enquiry
              </a>
            </div>
          </article>

${byCeo(post) ? `          <div class="author-bio mt-5 p-4 rounded">
            <div class="d-flex align-items-start">
              <img src="${P}assets/img/team/team-1.jpg" class="rounded-circle me-3" alt="Sardar Naseer, CEO of SN Estate"
                style="width: 80px; height: 80px; object-fit: cover;" loading="lazy">
              <div>
                <h2 class="h4 mb-1">${esc(post.author)}</h2>
                <p class="text-muted mb-2">CEO, SN Estate Pvt. Ltd.</p>
                <p class="mb-0 small">Over two decades of experience buying and selling plots, land and houses in
                  Makhniyal, Pir Sohawa, Haripur, Murree, Abbottabad and Islamabad.
                  <a href="${P}about.html#sardar-naseer">About the author</a></p>
              </div>
            </div>
          </div>
` : ''}
          <div class="related-posts mt-5">
            <h2 class="h3 mb-4">Related Posts</h2>
            <div class="row g-3">
${relatedCards}
            </div>
          </div>
        </div>

        <aside class="col-lg-4 sidebar">
          <div class="widgets-container">

${featuredWidget(P)}

          <div class="blog-widget recent-posts-widget mb-4">
            <h4 class="widget-title">Recent Posts</h4>
${recentList(P, post.slug)}
          </div>

          <div class="blog-widget categories-widget mb-4">
            <h4 class="widget-title">Properties by Location</h4>
            <ul>
${locationsList(P)}
            </ul>
          </div>

          <div class="blog-widget categories-widget mb-4">
            <h4 class="widget-title">Categories</h4>
            <ul>
${categoriesList(P)}
            </ul>
          </div>

          </div>
        </aside>

      </div>
    </div>

  </main>

${footer(P)}

</body>

</html>
`;
}

// ---------------------------------------------------------------- write posts
fs.mkdirSync(OUT_DIR, { recursive: true });
const keep = new Set();
for (const post of blogPosts) {
  const file = `${post.slug}.html`;
  keep.add(file);
  fs.writeFileSync(path.join(OUT_DIR, file), renderPost(post));
}
for (const f of fs.readdirSync(OUT_DIR)) {
  if (f.endsWith('.html') && !keep.has(f)) fs.unlinkSync(path.join(OUT_DIR, f)); // post removed from data
}

// ---------------------------------------------------------------- generated regions
function replaceRegion(file, name, body) {
  const p = path.join(ROOT, file);
  const s = fs.readFileSync(p, 'utf8');
  const re = new RegExp(`(<!-- ${name}:START[^>]*-->)[\\s\\S]*?(\\s*<!-- ${name}:END -->)`);
  if (!re.test(s)) throw new Error(`Markers ${name}:START/END not found in ${file}`);
  fs.writeFileSync(p, s.replace(re, (_, a, b) => `${a}\n${body}${b}`));
}

// blog.html — static list so crawlers see every post without JavaScript
replaceRegion('blog.html', 'BLOG-LIST', blogPosts.map((post) => `                            <div class="blog-post-card card mb-4">
                                <div class="row g-0">
                                    <div class="col-md-4">
                                        <img src="${post.image}" class="img-fluid rounded-start h-100 object-fit-cover" alt="${esc(post.title)}" loading="lazy">
                                    </div>
                                    <div class="col-md-8">
                                        <div class="card-body">
                                            <div class="post-meta text-muted mb-2">
                                                <span class="d-inline-flex align-items-center me-3"><i class="bi bi-person me-1"></i> ${esc(post.author)}</span>
                                                <span class="d-inline-flex align-items-center"><i class="bi bi-calendar me-1"></i> ${esc(post.date)}</span>
                                            </div>
                                            <h2 class="card-title h3"><a href="blog/${post.slug}.html" class="text-dark text-decoration-none">${esc(post.title)}</a></h2>
                                            <p class="card-text">${esc(post.snippet)}</p>
                                            <a href="blog/${post.slug}.html" class="readmore stretched-link">Read More <i class="bi bi-arrow-right"></i></a>
                                        </div>
                                    </div>
                                </div>
                            </div>`).join('\n'));
replaceRegion('blog.html', 'BLOG-FEATURED', featuredWidget(''));
replaceRegion('blog.html', 'BLOG-CATEGORIES', categoriesList(''));
replaceRegion('blog.html', 'BLOG-RECENT', recentList('', null));
replaceRegion('blog.html', 'BLOG-TAGS', tagsList(''));

// sitemap.xml
replaceRegion('sitemap.xml', 'BLOG-POSTS', blogPosts.map((p) => `  <url>
    <loc>${postUrl(p)}</loc>
    <lastmod>${isoDate(p.updated || p.date)}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.8</priority>
    <image:image>
      <image:loc>${SITE}/${p.image}</image:loc>
    </image:image>
  </url>`).join('\n'));

console.log(`Built ${blogPosts.length} posts into blog/, refreshed blog.html and sitemap.xml`);
