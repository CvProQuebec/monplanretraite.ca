import { createServer } from 'vite';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
const origin = 'https://monplanretraite.ca';
const server = await createServer({
  configFile: false,
  appType: 'custom',
  server: { middlewareMode: true, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true },
});
const pages = new Map();
function add(path, en, title, desc, other, article = false) {
  if (!/^\/[a-z0-9/-]*$/i.test(path) || path.includes('..') || pages.has(path))
    throw Error(path);
  pages.set(path, {
    en,
    title: title + ' | MonPlanRetraite.ca',
    desc,
    other,
    article,
  });
}
try {
  const { getAllPosts } = await server.ssrLoadModule(
    '/src/pages/blog/utils/content.ts',
  );
  const { TOOLS_CATALOG } = await server.ssrLoadModule(
    '/src/config/tools-catalog.ts',
  );
  const pairs = [
    ['/confiance','/en/trust','Utiliser nos outils en confiance','Using our tools with confidence'],
    ['/mission','/en/mission','Notre mission au Québec','Our mission in Québec'],
    ['/bibliotheque','/en/library','Bibliothèque du lac','Lakeside library'],
    [
      '/',
      '/en',
      'Préparer sa retraite au Québec',
      'Retirement planning in Québec',
    ],
    [
      '/commencer',
      '/start-here',
      'Par où commencer pour ma retraite au Québec?',
      'Where to start planning retirement in Québec',
    ],
    [
      '/gratuit',
      '/free',
      '12 ressources gratuites pour la retraite au Québec',
      '12 free retirement resources for Québec',
    ],
    [
      '/outils',
      '/tools',
      'Calculateurs de retraite au Québec',
      'Québec retirement calculators',
    ],
    [
      '/blog',
      '/en/blog',
      'Magazine Horizon · Retraite au Québec',
      'Horizon magazine · Retirement in Québec',
    ],
    [
      '/tarifs',
      '/en/pricing',
      'Forfaits et tarifs en dollars canadiens',
      'Plans and pricing in Canadian dollars',
    ],
    [
      '/trousse',
      '/kit',
      'Trousse de protection familiale',
      'Family protection kit',
    ],
  ];
  for (const [fr, en, a, b] of pairs) {
    add(
      fr,
      false,
      a,
      a +
        '. Découvrez nos outils gratuits et nos guides pour préparer votre retraite et protéger vos proches au Québec.',
      en,
    );
    add(
      en,
      true,
      b,
      b +
        '. Explore free tools and guides to plan your retirement and protect your family in Québec.',
      fr,
    );
  }
  for (const x of TOOLS_CATALOG.filter((x) => x.plan === 'free')) {
    const both = x.routeFr !== x.routeEn;
    add(x.routeFr, false, x.titleFr, x.descFr, both ? x.routeEn : null);
    if (both) add(x.routeEn, true, x.titleEn, x.descEn, x.routeFr);
  }
  const french = getAllPosts('fr'),
    english = getAllPosts('en');
  const translations = new Map();
  for (const p of french) {
    const other = english.find(
      (e) => e.slug === p.relatedSlugEn || e.relatedSlugFr === p.slug,
    );
    if (other && !translations.has(other.slug)) {
      translations.set(other.slug, p.slug);
      add(
        '/blog/' + p.slug,
        false,
        p.title,
        p.excerpt,
        '/en/blog/' + other.slug,
        true,
      );
    } else add('/blog/' + p.slug, false, p.title, p.excerpt, null, true);
  }
  for (const p of english)
    add(
      '/en/blog/' + p.slug,
      true,
      p.title,
      p.excerpt,
      translations.has(p.slug) ? '/blog/' + translations.get(p.slug) : null,
      true,
    );
} finally {
  await server.close();
}
const html = readFileSync('dist/index.html', 'utf8');
const esc = (s) =>
  s
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
let sitemap =
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n';
for (const [path, { en, title, desc, other, article }] of pages) {
  const lang = en ? 'en-CA' : 'fr-CA';
  const alts = other
    ? [
        [lang, path],
        [en ? 'fr-CA' : 'en-CA', other],
      ]
    : [];
  if (other && pages.get(other)?.other !== path)
    throw Error('Unpaired path ' + path);
  const tags = [
    '<link rel="canonical" href="' + origin + path + '">',
    ...alts.map(
      ([l, url]) =>
        '<link rel="alternate" hreflang="' +
        l +
        '" href="' +
        origin +
        url +
        '">',
    ),
  ];
  const og = {
    title,
    description: desc,
    type: article ? 'article' : 'website',
    url: origin + path,
    image: origin + '/hero-couple.png',
    locale: lang.replace('-', '_'),
    site_name: 'MonPlanRetraite.ca',
  };
  for (const [key, value] of Object.entries(og))
    tags.push('<meta property="og:' + key + '" content="' + esc(value) + '">');
  const out = path === '/' ? 'dist/index.html' : 'dist' + path + '.html';
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(
    out,
    html
      .replace('<html lang="fr-CA">', '<html lang="' + lang + '">')
      .replace(/<title>.*?<\/title>/, () => '<title>' + esc(title) + '</title>')
      .replace(
        /<meta name="description"[^>]*>/,
        () =>
          '<meta name="description" content="' +
          esc(desc) +
          '">\n' +
          tags.join('\n'),
      ),
  );
  sitemap +=
    '<url><loc>' +
    origin +
    path +
    '</loc>' +
    alts
      .map(
        ([l, url]) =>
          '<xhtml:link rel="alternate" hreflang="' +
          l +
          '" href="' +
          origin +
          url +
          '"/>',
      )
      .join('') +
    '</url>\n';
}
writeFileSync('dist/sitemap.xml', sitemap + '</urlset>\n');
writeFileSync('dist/seo-map.json', JSON.stringify(Object.fromEntries(pages)));
console.log(pages.size + ' public URLs generated');
