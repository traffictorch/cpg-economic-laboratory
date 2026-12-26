import fs from 'fs';

const BASE = 'https://traffictorch.github.io/cpg-economic-laboratory';
const HOME_URL = `${BASE}/`;
const OG_IMAGE = `${BASE}/cpg-economic-laboratory.png`;
const OG_ALT = 'Collective Prosperity Governance — CPG Economic Laboratory';
const AUTHOR = 'Ylia Callan';
const LAST_MOD = '2026-12-26';

const faqData = JSON.parse(fs.readFileSync('data/faq.json', 'utf8'));
const defsData = JSON.parse(fs.readFileSync('data/definitions.json', 'utf8'));

function esc(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
function escAttr(s) {
  return esc(s);
}

const websiteId = `${BASE}/#website`;
const authorId = `${BASE}/#author`;

const websiteNode = {
  '@type': 'WebSite',
  '@id': websiteId,
  url: HOME_URL,
  name: 'CPG Economic Laboratory',
  description: 'Open-source economic modelling and experimentation platform for Collective Prosperity Governance, with six interactive simulators and 54 reproducible tests.',
  inLanguage: 'en',
  author: { '@id': authorId },
  publisher: { '@id': authorId }
};

const authorNode = {
  '@type': 'Person',
  '@id': authorId,
  name: AUTHOR,
  url: `${BASE}/book.html`,
  jobTitle: 'Author and independent researcher',
  description: 'Author of Collective Prosperity Governance: Reimagining Wealth, Work and Society in the Age of AI and Automation and creator of the CPG Economic Laboratory.'
};

function breadcrumbNode(pageUrl, crumbs) {
  return {
    '@type': 'BreadcrumbList',
    '@id': `${pageUrl}#breadcrumb`,
    itemListElement: crumbs.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: item.url
    }))
  };
}

const modelPages = [
  {
    path: 'models/public-equity.html',
    name: '01 · Public Equity Simulator',
    desc: 'Compare public ownership, conventional subsidies, reinvestment, debt financing and loss scenarios.',
    quick: 'Compare a conventional subsidy, public equity without reinvestment, and CPG reinvestment over a chosen horizon. Tracks closing public equity, distributed and retained returns, compounded debt and public net worth (equity minus debt); failure cases include negative net worth under low returns with high debt interest.'
  },
  {
    path: 'models/public-revenue.html',
    name: '02 · Public Revenue Simulator',
    desc: 'Simulate investment returns, capital-tax capture, labour-share decline, productivity savings and the primary fiscal balance.',
    quick: 'Implements the Appendix B fiscal identities: GDP growth, labour-share decline, effective labour and capital taxes, capital-tax capture theta, distributed equity income, productivity savings, public spending and new investment. Baseline year-30 balance is ~+0.36% to +0.39% of GDP; low capture (theta = 50%) gives ~-4.41%.'
  },
  {
    path: 'models/automation.html',
    name: '03 · Automation Transition Simulator',
    desc: 'Explore automation adoption, productivity growth, labour share, employment displacement, retraining and wage gaps.',
    quick: 'Models linear automation adoption, labour-share sensitivity, productivity uplift, gross displacement and new-job creation flows, retraining absorption, employment loss and wage gap versus a counterfactual. Baseline 30% adoption reaches a 52% labour share; 100% fast AI adoption reaches 45%.'
  },
  {
    path: 'models/distribution.html',
    name: '04 · Prosperity Distribution Simulator',
    desc: 'Compare universal, targeted, proportional, shared-services and reinvestment allocations using decile income and Gini measures.',
    quick: 'Compares five mechanisms for allocating public returns — universal cash dividend, targeted bottom-half cash, proportional, universal shared services and reinvest — against decile income shares and Australian-calibrated Gini anchors (~0.300 income, ~0.606 wealth).'
  },
  {
    path: 'models/governance.html',
    name: '05 · Governance & Institutional Risk Simulator',
    desc: 'Explore transparency, oversight, accountability, political interference, corruption exposure, misallocation and asset shocks.',
    quick: 'Translates explicitly labelled illustrative governance inputs — transparency, independent oversight, accountability, political interference, corruption exposure and investment misallocation — into return drag, misallocation loss, principal raids, scandal shocks and public net worth.'
  },
  {
    path: 'models/stress-test.html',
    name: '06 · Integrated Economic Stress Test',
    desc: 'Test simultaneous recession, asset crash, interest-rate shock, AI disappointment, displacement and governance stress against a baseline path.',
    quick: 'Connects all five modules and compares baseline vs stressed 30-year paths from identical conditions under simultaneous recession, asset crash, interest-rate shock, return haircut, falling capital-tax capture, automation displacement, governance stress and stabilising spending.'
  }
];

const pages = {
  'index.html': {
    title: 'CPG Economic Laboratory — Collective Prosperity Governance',
    desc: 'An open-source economic modelling platform exploring public equity, revenue, automation, distribution, governance risk and integrated stress testing for Collective Prosperity Governance.',
    ogType: 'website',
    quick: 'The CPG Economic Laboratory is an MIT-licensed open-source platform with six interactive models and 54 automated tests for exploring Collective Prosperity Governance by Ylia Callan. All calculations run locally in the browser; the book PDF, methodology, data anchors and failure scenarios are free to inspect and fork.',
    crumbs: [{ name: 'Home', url: HOME_URL }],
    entities: [
      {
        '@type': 'CollectionPage',
        '@id': `${HOME_URL}#webpage`,
        url: HOME_URL,
        name: 'CPG Economic Laboratory',
        description: 'Open-source economic modelling and experimentation platform for Collective Prosperity Governance.',
        isPartOf: { '@id': websiteId },
        author: { '@id': authorId },
        about: { '@type': 'Thing', name: 'Collective Prosperity Governance' },
        mainEntity: {
          '@type': 'ItemList',
          itemListElement: modelPages.map((m, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            item: {
              '@type': 'WebApplication',
              name: m.name,
              url: `${BASE}/${m.path}`,
              description: m.desc
            }
          }))
        }
      }
    ]
  },

  'book.html': {
    title: 'The Book — Collective Prosperity Governance | CPG Economic Laboratory',
    desc: 'Collective Prosperity Governance: Reimagining Wealth, Work and Society in the Age of AI and Automation by Ylia Callan. Free PDF edition with six companion models.',
    ogType: 'books.book',
    quick: 'Collective Prosperity Governance: Reimagining Wealth, Work and Society in the Age of AI and Automation by Ylia Callan (v1.0, 26 December 2026) is free to download as a PDF. This page includes the synopsis, full table of contents, chapter-to-simulator links and direct PDF access.',
    crumbs: [{ name: 'Home', url: HOME_URL }, { name: 'The Book', url: `${BASE}/book.html` }],
    entities: [
      {
        '@type': 'Book',
        '@id': `${BASE}/book.html#book`,
        name: 'Collective Prosperity Governance: Reimagining Wealth, Work and Society in the Age of AI and Automation',
        url: `${BASE}/book.html`,
        author: { '@id': authorId },
        publisher: { '@id': authorId },
        inLanguage: 'en',
        bookFormat: 'https://schema.org/EBook',
        isAccessibleForFree: true,
        license: 'https://opensource.org/licenses/MIT',
        datePublished: LAST_MOD,
        description: 'A mixed-economy institutional framework built on shared productive wealth, shared prosperity and democratic governance, with a companion open-source economic laboratory.',
        encoding: {
          '@type': 'MediaObject',
          contentUrl: `${BASE}/book/collective-prosperity-governance.pdf`,
          encodingFormat: 'application/pdf'
        }
      }
    ]
  },

  'methodology.html': {
    title: 'Methodology — CPG Economic Laboratory',
    desc: 'Accounting identities, baseline assumptions, exclusions, failure conditions, glossary and reproducibility rules for the CPG Economic Laboratory.',
    ogType: 'article',
    quick: 'The CPG Economic Laboratory uses explicit accounting identities: total investment return equals distributed income plus retained income, and only distributed income counts as recurring public revenue. Baseline assumptions are illustrative and can fail under adverse scenarios such as low returns, high debt interest, falling labour share or low capital-tax capture.',
    crumbs: [{ name: 'Home', url: HOME_URL }, { name: 'Methodology', url: `${BASE}/methodology.html` }],
    entities: [
      {
        '@type': 'TechArticle',
        '@id': `${BASE}/methodology.html#article`,
        headline: 'CPG Economic Laboratory Methodology',
        url: `${BASE}/methodology.html`,
        description: 'Accounting identities, assumptions, limitations and verification rules for the CPG Economic Laboratory.',
        author: { '@id': authorId },
        datePublished: LAST_MOD,
        dateModified: LAST_MOD,
        isPartOf: { '@id': websiteId },
        license: 'https://opensource.org/licenses/MIT',
        about: { '@type': 'Thing', name: 'Collective Prosperity Governance' }
      },
      {
        '@type': 'DefinedTermSet',
        '@id': `${BASE}/methodology.html#glossary`,
        name: defsData.name,
        description: defsData.description,
        url: `${BASE}/methodology.html#glossary`,
        hasDefinedTerm: defsData.terms.map((t) => ({
          '@type': 'DefinedTerm',
          name: t.term,
          description: t.definition,
          inDefinedTermSet: `${BASE}/methodology.html#glossary`
        }))
      }
    ]
  },

  'data.html': {
    title: 'Data — CPG Economic Laboratory',
    desc: 'Australian fiscal and distribution baseline, sovereign wealth benchmarks, and machine-readable datasets for CPG modelling.',
    ogType: 'website',
    quick: 'Australian empirical anchors include 2025–26 net debt of 34.8% of GDP, public debt interest of 1.7% of GDP, a 2024 labour share of 47.9%, an income Gini of 0.300 and a wealth Gini of 0.606. Sovereign wealth benchmarks include Alaska Permanent Fund 42-year real return of 6.06% and Norway GPFG 2024 return of 13.1%.',
    crumbs: [{ name: 'Home', url: HOME_URL }, { name: 'Data', url: `${BASE}/data.html` }],
    entities: [
      {
        '@type': 'Dataset',
        '@id': `${BASE}/data.html#dataset`,
        name: 'CPG Economic Laboratory Baseline and Benchmarks',
        description: 'Australian macro, fiscal and distribution anchors and sovereign wealth benchmarks with source provenance.',
        url: `${BASE}/data.html`,
        license: 'https://opensource.org/licenses/MIT',
        creator: { '@id': authorId },
        isAccessibleForFree: true,
        distribution: [
          { '@type': 'DataDownload', contentUrl: `${BASE}/data/baseline-au.json`, encodingFormat: 'application/json', name: 'Australian baseline JSON' },
          { '@type': 'DataDownload', contentUrl: `${BASE}/data/benchmarks.json`, encodingFormat: 'application/json', name: 'Sovereign wealth and Australian benchmarks JSON' },
          { '@type': 'DataDownload', contentUrl: `${BASE}/data/faq.json`, encodingFormat: 'application/json', name: 'FAQ JSON' },
          { '@type': 'DataDownload', contentUrl: `${BASE}/data/definitions.json`, encodingFormat: 'application/json', name: 'Definitions JSON' }
        ]
      }
    ]
  },

  'research.html': {
    title: 'Research — CPG Economic Laboratory',
    desc: 'Appendix B benchmark results, reproducible test suite, open research questions and evidence gaps for Collective Prosperity Governance.',
    ogType: 'article',
    quick: 'The Public Revenue Simulator reproduces Appendix B sensitivity: baseline 30-year primary balance is about +0.36% to +0.39% of GDP, rising to +0.64% with a 1% productivity saving, but falling to -0.21% with a 3% return, -0.31% with 45% labour share and -4.41% with 50% capital-tax capture.',
    crumbs: [{ name: 'Home', url: HOME_URL }, { name: 'Research', url: `${BASE}/research.html` }],
    entities: [
      {
        '@type': 'ScholarlyArticle',
        '@id': `${BASE}/research.html#article`,
        headline: 'CPG Economic Laboratory Research and Benchmark Findings',
        url: `${BASE}/research.html`,
        description: 'Appendix B fiscal model benchmark results, what the six modules test, reproducibility notes and open evidence gaps.',
        author: { '@id': authorId },
        datePublished: LAST_MOD,
        dateModified: LAST_MOD,
        isPartOf: { '@id': websiteId },
        license: 'https://opensource.org/licenses/MIT'
      }
    ]
  },

  'faq.html': {
    title: faqData.title,
    desc: faqData.description,
    ogType: 'website',
    quick: faqData.quickAnswer,
    crumbs: [{ name: 'Home', url: HOME_URL }, { name: 'FAQ', url: `${BASE}/faq.html` }],
    entities: [
      {
        '@type': 'FAQPage',
        '@id': `${BASE}/faq.html#faq`,
        url: `${BASE}/faq.html`,
        name: faqData.title,
        description: faqData.description,
        mainEntity: faqData.faqs.map((item) => ({
          '@type': 'Question',
          name: item.q,
          acceptedAnswer: { '@type': 'Answer', text: item.a }
        }))
      }
    ]
  },

  'contribute.html': {
    title: 'Contribute & Challenge CPG — CPG Economic Laboratory',
    desc: 'Reproducible failure scenarios and open-source contribution guidelines for testing and challenging Collective Prosperity Governance.',
    ogType: 'website',
    quick: 'Anyone can fork the MIT-licensed repository, edit pure calculation modules in js/engine/ with matching tests, or reproduce failure scenarios on this page — including low capital-tax capture (theta = 50%), a 30% portfolio loss, weak institutions, a captured fund, or an integrated perfect storm.',
    crumbs: [{ name: 'Home', url: HOME_URL }, { name: 'Contribute', url: `${BASE}/contribute.html` }],
    entities: [
      {
        '@type': 'WebPage',
        '@id': `${BASE}/contribute.html#webpage`,
        url: `${BASE}/contribute.html`,
        name: 'Contribute and Challenge CPG',
        description: 'Reproducible failure scenarios and contribution instructions for the CPG Economic Laboratory.',
        isPartOf: { '@id': websiteId },
        author: { '@id': authorId }
      },
      {
        '@type': 'HowTo',
        '@id': `${BASE}/contribute.html#howto`,
        name: 'How to challenge and contribute to CPG',
        description: 'Steps to fork, modify, test and submit improvements or competing scenarios to the CPG Economic Laboratory.',
        step: [
          { '@type': 'HowToStep', position: 1, name: 'Fork the repository', text: 'Fork traffictorch/cpg-economic-laboratory on GitHub.' },
          { '@type': 'HowToStep', position: 2, name: 'Change assumptions or add models', text: 'Edit pure calculation modules in js/engine/ and add matching tests in tests/.' },
          { '@type': 'HowToStep', position: 3, name: 'Introduce alternative theories', text: 'Add a new module page under models/ and document its identities on methodology.html.' },
          { '@type': 'HowToStep', position: 4, name: 'Upload alternative datasets', text: 'Add JSON files under data/ with source, date, definition and adjustments documented.' },
          { '@type': 'HowToStep', position: 5, name: 'Submit corrections or scenarios', text: 'Open an issue or pull request explaining the assumption, arithmetic and outcome.' }
        ]
      }
    ]
  }
};

for (const m of modelPages) {
  const url = `${BASE}/${m.path}`;
  pages[m.path] = {
    title: `${m.name} — CPG Economic Laboratory`,
    desc: m.desc,
    ogType: 'website',
    quick: m.quick,
    crumbs: [{ name: 'Home', url: HOME_URL }, { name: m.name, url }],
    entities: [
      {
        '@type': 'WebApplication',
        '@id': `${url}#app`,
        name: m.name,
        url,
        description: m.desc,
        applicationCategory: 'EducationalApplication',
        applicationSubCategory: 'Economic simulator',
        operatingSystem: 'Any modern web browser',
        browserRequirements: 'Requires JavaScript',
        isAccessibleForFree: true,
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        author: { '@id': authorId },
        isPartOf: { '@id': websiteId }
      }
    ]
  };
}

function ensureNav(html, prefix) {
  const bookHref = `${prefix}book.html`;
  const faqHref = `${prefix}faq.html`;
  const homeHref = `${prefix}index.html`;

  if (!html.includes(`href="${bookHref}"`)) {
    const anchor = `<a href="${homeHref}">CPG Economic Laboratory</a>`;
    if (html.includes(anchor)) {
      html = html.replace(anchor, anchor + `\n    <a href="${bookHref}">Book</a>`);
    }
  }
  if (!html.includes(`href="${faqHref}"`)) {
    const researchAnchor = `<a href="${prefix}research.html">Research</a>`;
    const bookAnchor = `<a href="${bookHref}">Book</a>`;
    if (html.includes(researchAnchor)) {
      html = html.replace(researchAnchor, researchAnchor + `\n    <a href="${faqHref}">FAQ</a>`);
    } else if (html.includes(bookAnchor)) {
      html = html.replace(bookAnchor, bookAnchor + `\n    <a href="${faqHref}">FAQ</a>`);
    }
  }
  return html;
}

const allPaths = Object.keys(pages);

for (const rel of allPaths) {
  if (!fs.existsSync(rel)) {
    console.log('MISSING', rel);
    continue;
  }
  let h = fs.readFileSync(rel, 'utf8');
  const isModel = rel.startsWith('models/');
  const prefix = isModel ? '../' : '';
  const cfg = pages[rel];
  const pageUrl = rel === 'index.html' ? HOME_URL : `${BASE}/${rel}`;

  // Strip old title/meta/canonical/icon/JSON-LD blocks for idempotency
  h = h.replace(/<title>[\s\S]*?<\/title>\s*/gi, '');
  h = h.replace(/<meta\s+(?:name|property)="(?:description|robots|theme-color|author|keywords|og:[^"]+|twitter:[^"]+)"[^>]*>\s*/gi, '');
  h = h.replace(/<link\s+rel="(?:canonical|icon|shortcut icon|apple-touch-icon)"[^>]*>\s*/gi, '');
  h = h.replace(/<script\s+type="application\/ld\+json">[\s\S]*?<\/script>\s*/gi, '');

  const graph = {
    '@context': 'https://schema.org',
    '@graph': [
      websiteNode,
      authorNode,
      breadcrumbNode(pageUrl, cfg.crumbs),
      ...cfg.entities
    ]
  };

  const headTags = `
  <title>${esc(cfg.title)}</title>
  <meta name="description" content="${escAttr(cfg.desc)}">
  <meta name="robots" content="index,follow">
  <meta name="author" content="${AUTHOR}">
  <meta name="theme-color" content="#1f5c2e">
  <link rel="canonical" href="${pageUrl}">
  <link rel="icon" href="${prefix}favicon.svg" type="image/svg+xml">
  <link rel="icon" href="${prefix}favicon-32x32.png" sizes="32x32" type="image/png">
  <link rel="shortcut icon" href="${prefix}favicon.ico">
  <link rel="apple-touch-icon" href="${prefix}apple-touch-icon.png">
  <meta property="og:site_name" content="CPG Economic Laboratory">
  <meta property="og:type" content="${cfg.ogType}">
  <meta property="og:locale" content="en_AU">
  <meta property="og:title" content="${escAttr(cfg.title)}">
  <meta property="og:description" content="${escAttr(cfg.desc)}">
  <meta property="og:url" content="${pageUrl}">
  <meta property="og:image" content="${OG_IMAGE}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="${escAttr(OG_ALT)}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${escAttr(cfg.title)}">
  <meta name="twitter:description" content="${escAttr(cfg.desc)}">
  <meta name="twitter:image" content="${OG_IMAGE}">
  <script type="application/ld+json">${JSON.stringify(graph)}</script>
`;

  if (!h.includes('</head>')) {
    console.log('WARN no </head> in', rel);
    continue;
  }
  h = h.replace('</head>', headTags + '</head>');

  // Nav
  h = ensureNav(h, prefix);

  // Quick answer box (skip if already present, e.g. faq.html)
  if (!h.includes('id="quick-answer"')) {
    const qa = `\n\n  <div class="note" id="quick-answer"><strong>Quick answer:</strong> ${esc(cfg.quick)}</div>`;
    h = h.replace(/(<p class="lede">[\s\S]*?<\/p>)/, `$1${qa}`);
  }

  // Glossary injection into methodology.html
  if (rel === 'methodology.html' && !h.includes('id="glossary"')) {
    const dl = defsData.terms
      .map((t) => `      <dt>${esc(t.term)}</dt>\n      <dd>${esc(t.definition)}</dd>`)
      .join('\n');
    const section = `\n  <section id="glossary">\n    <h2>Glossary of key definitions</h2>\n    <p>Core terms used in the book and the six simulators. Machine-readable definitions are published in <a href="data/definitions.json"><code>data/definitions.json</code></a>.</p>\n    <dl>\n${dl}\n    </dl>\n  </section>\n`;
    h = h.replace('</main>', section + '</main>');
  }

  // Machine-readable links on data.html
  if (rel === 'data.html' && !h.includes('data/definitions.json')) {
    const benchLine = '    <li><a href="data/benchmarks.json"><code>data/benchmarks.json</code></a> &mdash; Sovereign wealth and Australian indicator reference table.</li>';
    if (h.includes(benchLine)) {
      h = h.replace(benchLine, benchLine + `
    <li><a href="data/definitions.json"><code>data/definitions.json</code></a> &mdash; Glossary of key CPG definitions.</li>
    <li><a href="data/faq.json"><code>data/faq.json</code></a> &mdash; Machine-readable FAQ answers.</li>`);
    }
  }

  // Stable anchor for HowTo schema
  if (rel === 'contribute.html') {
    h = h.replace('<h2>How to contribute</h2>', '<h2 id="how-to-contribute">How to contribute</h2>');
  }

  fs.writeFileSync(rel, h);
  console.log('Updated SEO/AEO:', rel);
}

// Regenerate sitemap including FAQ and PDF
const sitemapPaths = [
  '',
  'book.html',
  'methodology.html',
  'data.html',
  'research.html',
  'faq.html',
  'contribute.html',
  ...modelPages.map((m) => m.path),
  'book/collective-prosperity-governance.pdf'
];
const urls = sitemapPaths
  .map((p) => `  <url>\n    <loc>${BASE}/${p}</loc>\n    <lastmod>${LAST_MOD}</lastmod>\n  </url>`)
  .join('\n');
const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
fs.writeFileSync('sitemap.xml', xml);
console.log('Wrote sitemap.xml with', sitemapPaths.length, 'URLs');
