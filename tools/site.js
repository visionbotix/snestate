/*
 * Shared facts and page furniture for snestate.com.
 *
 * Company details live HERE and nowhere else: the header, footer, structured data
 * and llms.txt are all generated from this file, so the name, address, phone and
 * hours stay identical on every page (search engines and AI assistants compare them).
 *
 * After editing, run:  node tools/build-site.js && node tools/build-blog.js
 */
const SITE = 'https://snestate.com';
const ASSET_VERSION = '20261212b'; // bump when main.css or main.js changes

const COMPANY = {
  name: 'SN Estate Pvt. Ltd.',
  legalName: 'SN Estate (Private) Limited',
  alternateName: ['SN Estate', 'SN Estate (Pvt) Ltd', 'SN Estate Islamabad', 'ایس این اسٹیٹ'],
  ceo: 'Sardar Naseer',
  phone: '+92 302 8866000',
  tel: '+923028866000',
  phone2: '+92 343 8866000', // the number on the Google Maps profile; calls only, WhatsApp uses the first
  tel2: '+923438866000',
  wa: '923028866000',
  email: 'info@snestate.com',
  street: 'Monal Pir Sohawa Road, Near Dino Valley',
  city: 'Islamabad',
  cuin: '0202573',
  incorporated: '2022-05-24',
  incorporatedText: '24 May 2022',
  map: 'https://www.google.com/maps?cid=13414102937075618294',
  geo: { lat: 33.80337, lng: 73.12769 },
  google: { rating: '5.0', reviews: 26, asOf: 'December 2026' }, // from the Google Maps profile; update by hand
  hours: { week: ['10:00', '22:00', '10AM - 10PM'], sunday: ['11:00', '21:00', '11AM - 9PM'] },
  social: {
    youtube: 'https://www.youtube.com/@snestates',
    facebook: 'https://www.facebook.com/snestate1',
    instagram: 'https://www.instagram.com/snestate1/',
  },
  description: 'SN Estate Pvt. Ltd., led by CEO Sardar Naseer, is an SECP-registered real estate consultancy on Pir Sohawa Road, Islamabad. It helps clients buy, sell and invest in residential, commercial and agricultural land in Makhniyal, Pir Sohawa, Haripur, Khanpur, Murree, Abbottabad, Islamabad and Rawalpindi.',
};

const AREAS = [
  ['properties-makhniyal.html', 'Makhniyal', 'Land in Makhniyal'],
  ['properties-pir-sohawa.html', 'Pir Sohawa', 'Plots & Land in Pir Sohawa'],
  ['properties-haripur.html', 'Haripur', 'Land & Plots in Haripur'],
  ['properties-khanpur.html', 'Khanpur', 'Plots near Khanpur Dam'],
  ['properties-murree.html', 'Murree', 'Houses & Plots in Murree'],
  ['properties-abbottabad.html', 'Abbottabad', 'Plots & Houses in Abbottabad'],
];

const ORG_ID = `${SITE}/#organization`;
const CEO_ID = `${SITE}/about.html#sardar-naseer`;

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const waLink = (text) => `https://wa.me/${COMPANY.wa}?text=${encodeURIComponent(text)}`;
const ldScript = (o) => `  <script type="application/ld+json">\n${JSON.stringify(o, null, 2)}\n  </script>`;

// ------------------------------------------------------------ structured data
const orgNode = {
  '@type': 'RealEstateAgent',
  '@id': ORG_ID,
  name: COMPANY.name,
  legalName: COMPANY.legalName,
  alternateName: COMPANY.alternateName,
  url: `${SITE}/`,
  logo: { '@type': 'ImageObject', url: `${SITE}/assets/img/logo.png`, width: 440, height: 340 },
  image: `${SITE}/assets/img/banners/sn-estate-share-card.jpg`,
  description: COMPANY.description,
  telephone: [COMPANY.tel, COMPANY.tel2],
  email: COMPANY.email,
  foundingDate: COMPANY.incorporated,
  identifier: { '@type': 'PropertyValue', propertyID: 'SECP Corporate Unique Identification No. (CUIN)', value: COMPANY.cuin },
  employee: { '@id': CEO_ID },
  address: {
    '@type': 'PostalAddress',
    streetAddress: COMPANY.street,
    addressLocality: COMPANY.city,
    addressRegion: 'Islamabad Capital Territory',
    addressCountry: 'PK',
  },
  geo: { '@type': 'GeoCoordinates', latitude: COMPANY.geo.lat, longitude: COMPANY.geo.lng },
  hasMap: COMPANY.map,
  contactPoint: [COMPANY.tel, COMPANY.tel2].map((t) => ({ '@type': 'ContactPoint', telephone: t, contactType: 'sales', areaServed: 'PK' })),
  openingHoursSpecification: [
    { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], opens: COMPANY.hours.week[0], closes: COMPANY.hours.week[1] },
    { '@type': 'OpeningHoursSpecification', dayOfWeek: 'Sunday', opens: COMPANY.hours.sunday[0], closes: COMPANY.hours.sunday[1] },
  ],
  areaServed: [
    { '@type': 'Place', name: 'Makhniyal, Haripur District, Khyber Pakhtunkhwa', sameAs: 'https://en.wikipedia.org/wiki/Makhniyal' },
    { '@type': 'Place', name: 'Pir Sohawa', sameAs: 'https://en.wikipedia.org/wiki/Pir_Sohawa' },
    { '@type': 'AdministrativeArea', name: 'Haripur District', sameAs: 'https://en.wikipedia.org/wiki/Haripur_District' },
    { '@type': 'Place', name: 'Khanpur, Haripur District' },
    { '@type': 'City', name: 'Murree' },
    { '@type': 'City', name: 'Abbottabad' },
    { '@type': 'City', name: 'Islamabad' },
    { '@type': 'City', name: 'Rawalpindi' },
  ],
  knowsAbout: ['Land for sale in Makhniyal', 'Plots and land in Pir Sohawa', 'Land in Haripur and Khanpur', 'Farmhouse land', 'Commercial property', 'Agricultural land', 'Property resale', 'Land ownership verification in Pakistan'],
  sameAs: Object.values(COMPANY.social),
};

const ceoNode = {
  '@type': 'Person',
  '@id': CEO_ID,
  name: COMPANY.ceo,
  jobTitle: 'Chief Executive Officer',
  worksFor: { '@id': ORG_ID },
  image: `${SITE}/assets/img/team/team-1.jpg`,
  url: `${SITE}/about.html`,
};

const websiteNode = {
  '@type': 'WebSite',
  '@id': `${SITE}/#website`,
  url: `${SITE}/`,
  name: 'SN Estate',
  alternateName: COMPANY.name,
  publisher: { '@id': ORG_ID },
};

const orgGraph = () => ldScript({ '@context': 'https://schema.org', '@graph': [orgNode, ceoNode, websiteNode] });

// ------------------------------------------------------------ page furniture
// P is the path prefix back to the site root ('' for root pages, '../' inside blog/).
const headAssets = (P) => `  <meta name="theme-color" content="#0150A0">
  <link href="${P}assets/img/favicon.ico" rel="icon">
  <link href="${P}assets/img/apple-touch-icon.png" rel="apple-touch-icon">
  <link href="https://fonts.googleapis.com" rel="preconnect">
  <link href="https://fonts.gstatic.com" rel="preconnect" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Raleway:wght@500;600;700;800&family=Roboto:wght@400;500;700&display=swap" rel="stylesheet">
  <link href="${P}assets/vendor/bootstrap/css/bootstrap.min.css" rel="stylesheet">
  <link href="${P}assets/vendor/bootstrap-icons/bootstrap-icons.min.css" rel="stylesheet">
  <link href="${P}assets/vendor/aos/aos.css" rel="stylesheet">
  <link href="${P}assets/css/main.css?v=${ASSET_VERSION}" rel="stylesheet">
  <noscript><style>[data-aos] { opacity: 1 !important; transform: none !important; }</style></noscript>`;

const NAV = [
  ['index.html', 'Home'],
  ['about.html', 'About'],
  ['services.html', 'Services'],
  ['properties.html', 'Properties'],
  ['blog.html', 'Blog'],
  ['contact.html', 'Contact'],
];

function header(P, active) {
  const inProperties = active === 'properties.html' || /^(properties-|100-kanal)/.test(active);
  const cls = (u) => (u === active ? ' class="active"' : '');
  const items = NAV.map(([u, t]) => {
    if (u !== 'properties.html') return `          <li><a href="${P}${u}"${cls(u)}>${t}</a></li>`;
    const sub = [['properties.html', 'All Properties'], ['100-kanal-land-for-sale-pir-sohawa.html', '100 Kanal, Pir Sohawa (Featured)'], ...AREAS.map(([a, , l]) => [a, l])];
    return `          <li class="dropdown"><a href="${P}${u}"${inProperties ? ' class="active"' : ''}><span>${t}</span> <i class="bi bi-chevron-down toggle-dropdown"></i></a>
            <ul>
${sub.map(([su, st]) => `              <li><a href="${P}${su}"${su === active && su !== 'properties.html' ? ' class="active"' : ''}>${esc(st)}</a></li>`).join('\n')}
            </ul>
          </li>`;
  }).join('\n');
  return `  <header id="header" class="header d-flex align-items-center fixed-top">
    <div class="container-fluid container-xl position-relative d-flex align-items-center justify-content-between">
      <a href="${P}index.html" class="logo d-flex align-items-center">
        <img src="${P}assets/img/logo.png" alt="SN Estate Pvt. Ltd. logo" class="navbar-logo" width="440" height="340">
      </a>
      <a href="tel:${COMPANY.tel}" class="header-call order-xl-last"><i class="bi bi-telephone-fill"></i><span>0302 8866000</span></a>
      <nav id="navmenu" class="navmenu" aria-label="Main">
        <ul>
${items}
          <li><a href="${P}urdu.html" lang="ur" class="nav-urdu${active === 'urdu.html' ? ' active' : ''}">اردو</a></li>
        </ul>
        <i class="mobile-nav-toggle d-xl-none bi bi-list" role="button" tabindex="0" aria-label="Open menu"></i>
      </nav>
    </div>
  </header>`;
}

const footer = (P, waText) => `  <footer id="footer" class="footer">
    <div class="container">
      <div class="row gy-4">
        <div class="col-lg-4 col-md-6">
          <img src="${P}assets/img/logo-reverse.png" alt="SN Estate Pvt. Ltd." class="footer-logo" width="411" height="322" loading="lazy">
          <p class="footer-about"><strong>${COMPANY.name}</strong> is a real estate consultancy led by CEO ${COMPANY.ceo}, based on Pir Sohawa Road, Islamabad.</p>
          <div class="social-links d-flex">
            <a href="${COMPANY.social.youtube}" target="_blank" rel="noopener" aria-label="SN Estate on YouTube"><i class="bi bi-youtube"></i></a>
            <a href="${COMPANY.social.facebook}" target="_blank" rel="noopener" aria-label="SN Estate on Facebook"><i class="bi bi-facebook"></i></a>
            <a href="${COMPANY.social.instagram}" target="_blank" rel="noopener" aria-label="SN Estate on Instagram"><i class="bi bi-instagram"></i></a>
            <a href="https://wa.me/${COMPANY.wa}" target="_blank" rel="noopener" aria-label="SN Estate on WhatsApp"><i class="bi bi-whatsapp"></i></a>
          </div>
        </div>
        <div class="col-lg-3 col-md-6">
          <h4>Areas we cover</h4>
          <ul class="footer-links">
${AREAS.map(([u, , l]) => `            <li><a href="${P}${u}">${esc(l)}</a></li>`).join('\n')}
          </ul>
        </div>
        <div class="col-lg-2 col-md-6">
          <h4>Company</h4>
          <ul class="footer-links">
${NAV.map(([u, t]) => `            <li><a href="${P}${u}">${t}</a></li>`).join('\n')}
            <li><a href="${P}urdu.html" lang="ur">اردو</a></li>
          </ul>
        </div>
        <div class="col-lg-3 col-md-6">
          <h4>Contact</h4>
          <address class="footer-contact">
            <p><i class="bi bi-geo-alt"></i><a href="${COMPANY.map}" target="_blank" rel="noopener">${COMPANY.street}, ${COMPANY.city}</a></p>
            <p><i class="bi bi-telephone"></i><span><a href="tel:${COMPANY.tel}">${COMPANY.phone}</a><br><a href="tel:${COMPANY.tel2}">${COMPANY.phone2}</a></span></p>
            <p><i class="bi bi-envelope"></i><a href="mailto:${COMPANY.email}">${COMPANY.email}</a></p>
            <p><i class="bi bi-clock"></i><span>Mon-Sat: ${COMPANY.hours.week[2]}<br>Sunday: ${COMPANY.hours.sunday[2]}</span></p>
          </address>
        </div>
      </div>
    </div>
    <div class="footer-bottom">
      <div class="container d-flex flex-wrap justify-content-between gap-2">
        <p>© ${COMPANY.legalName}. SECP CUIN ${COMPANY.cuin}.</p>
        <p>Designed by <a href="https://visionbotix.com/">Visionbotix</a></p>
      </div>
    </div>
  </footer>

  <a href="${esc(waLink(waText))}" class="whatsapp-float" target="_blank" rel="noopener" aria-label="Chat with SN Estate on WhatsApp">
    <span class="wa-label">Quick Enquiry</span>
    <i class="bi bi-whatsapp"></i>
  </a>
  <a href="#" id="scroll-top" class="scroll-top d-flex align-items-center justify-content-center" aria-label="Back to top"><i class="bi bi-arrow-up-short"></i></a>

  <script src="${P}assets/vendor/bootstrap/js/bootstrap.bundle.min.js"></script>
  <script src="${P}assets/vendor/aos/aos.js"></script>
  <script src="${P}assets/js/main.js?v=${ASSET_VERSION}"></script>`;

module.exports = { SITE, COMPANY, AREAS, ORG_ID, CEO_ID, esc, waLink, ldScript, orgGraph, headAssets, header, footer };
