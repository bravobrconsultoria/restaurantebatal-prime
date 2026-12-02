import fs from 'node:fs';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';

process.chdir(fileURLToPath(new URL('../', import.meta.url)));

const origin = 'https://www.arabeprime.com.br';
const base = '/cardapio/';
const orderUrl = 'https://batal.com.br';
const date = '2026-12-02';
const categories = [
  [
    "marmitas-executivas",
    "Pratos/Marmitas executivas",
    "Pratos executivos para almoço ou jantar no Jardim Conceição, em Campinas. Escolha entre frango, carnes, kafta e falafel vegetariano e confira os acompanhamentos no cardápio de pedidos.",
    "pratos/frango-grelhado",
    "Filé de frango grelhado|pratos/frango-grelhado\nFrango desfiado com especiarias|pratos/frango-desfiado\nFrango à milanesa crocante|pratos/frango-milanesa\nTulipas de frango com limão\nPernil desfiado defumado|pratos/pernil-desfiado\nBisteca suína com limão e cebola roxa|pratos/bisteca\nPanceta crocante com limão|pratos/panceta\nKafta árabe com cebola roxa e limão|pratos/kafta\nCarne de panela com cenoura e mandioca|pratos/carne-panela\nBife em tiras com cebola roxa|pratos/bife-tiras\nBife em tiras cremoso com Catupiry|pratos/bife-cremoso\nCarne moída de esfiha libanesa com limão|pratos/carne-moida\nBife em tiras a cavalo especial|pratos/bife-cavalo\nFalafel vegetariano de grão-de-bico|pratos/falafel"
  ],
  [
    "combos-executivos",
    "Combos de Pratos/Marmitas",
    "Combine uma marmita com bebida e sobremesa ou escolha opções para duas ou três pessoas. Consulte o cardápio de pedidos para ver disponibilidade e complementos.",
    "pratos/frango-grelhado",
    "Filé de frango grelhado + bebida + sobremesa\nFrango desfiado + bebida + sobremesa\nPernil defumado + bebida + sobremesa\nDupla Batal: frango BBQ e pernil BBQ\nDupla do Dia: duas marmitas de frango BBQ\nTrio Amigos: frango BBQ, pernil BBQ e bisteca suína"
  ],
  [
    "parmegianas-e-massas",
    "Parmegianas e massas",
    "Parmegianas de frango, kafta ou falafel, além de espaguete gratinado e massas da casa. A Massa Especial Batal e o gnocchi recheado servem até duas pessoas.",
    "pratos/parmegiana-frango",
    "Parmegiana de frango especial com arroz, fritas e salada|pratos/parmegiana-frango\nParmegiana de kafta libanesa com arroz, fritas e salada|pratos/parmegiana-kafta\nParmegiana vegetariana de falafel com arroz, fritas e salada|pratos/parmegiana-falafel\nEspaguete à bolonhesa gratinado com muçarela\nEspaguete ao sugo gratinado com muçarela\nMassa Especial Batal com arroz, fritas e salada|massa-batal\nGnocchi recheado com Catupiry, arroz, fritas e salada|pratos/gnocchi"
  ],
  [
    "burgueres-e-lanches",
    "Burgueres e lanches",
    "Do Blend de Costela ao American Pork, confira burgueres e lanches de frango, carne, kafta e falafel. Há também combos com fritas e bebida para retirada.",
    "burguer-blend-costela",
    "Hambúrguer Blend de Costela|burguer-blend-costela\nBurguer de kafta libanesa\nLanche de frango desfiado\nLanche de filé de frango grelhado\nLanche de frango coreano Yangnyeom\nLanche de pernil ao BBQ americano|american-pork\nLanche de carne em tiras\nBurguer vegetariano de falafel|burguer-falafel\nCombo Blend de Costela com fritas e bebida\nCombo de kafta libanesa\nCombo de frango desfiado com fritas e Coca-Cola\nCombo de frango coreano Yangnyeom com fritas e bebida\nCombo American Pork com fritas e bebida\nCombo de carne em tiras com fritas e bebida\nCombo vegetariano de falafel com fritas e bebida"
  ],
  [
    "shawarmas-e-beirutes",
    "Shawarmas e beirutes",
    "Shawarmas enrolados no pão e beirutes artesanais assados. Escolha recheios de kafta, frango, pernil, carne bovina ou falafel, conforme o lanche.",
    "shawarma",
    "Shawarma de kafta libanesa|shawarma\nShawarma de frango com especiarias\nShawarma de pernil defumado BBQ\nShawarma de carne bovina fatiada\nShawarma de falafel de grão-de-bico\nBeirute assado de kafta libanesa + sobremesa\nBeirute assado de frango + sobremesa\nBeirute assado de carne bovina fatiada + sobremesa\nBeirute de pernil ao barbecue pepper + sobremesa"
  ],
  [
    "lanches-no-pao-libanes",
    "Lanches no pão libanês",
    "Lanches no pão libanês com costela, frango, pernil BBQ, kafta ou falafel. As opções de combo incluem fritas e bebida.",
    "cut-lanche",
    "Blend de Costela no pão libanês\nFrango desfiado com molho BBQ no pão libanês\nPernil BBQ no pão libanês\nKafta libanesa no pão libanês\nBurguer vegetariano de falafel no pão libanês\nCombo Blend de Costela no pão libanês com fritas e bebida\nCombo de frango desfiado BBQ no pão libanês com fritas e bebida\nCombo American Pork no pão libanês com fritas e bebida\nCombo de kafta no pão libanês com fritas e bebida"
  ],
  [
    "esfihas-kibes-e-falafel",
    "Esfihas, kibes e falafel",
    "Esfihas artesanais de carne, muçarela, frango, pernil ou zaatar. Veja também combos de esfihas, kibes fritos e porções de falafel.",
    "esfiha-carne",
    "Esfiha de carne bovina|esfiha-carne\nEsfiha de carne com cebola roxa\nEsfiha de carne bovina com muçarela\nEsfiha de queijo muçarela\nEsfiha de muçarela com mel de laranjeira\nEsfiha de muçarela com zaatar|esfiha-queijo-zaatar\nEsfiha de frango barbecue pepper\nEsfiha de frango com muçarela\nEsfiha de zaatar\nEsfiha de pernil barbecue pepper\nEsfiha de pernil com muçarela\nEsfiha de pernil com geleia de pimenta|esfiha-pernil-geleia\nEsfiha de pernil com mel de laranjeira\nCombo de 9 esfihas de carne, frango BBQ e muçarela\nCombo de 15 esfihas de carne, frango BBQ e muçarela\nCombo de 30 esfihas de carne, frango BBQ e muçarela\nKibe frito de carne\nKibe frito de muçarela\nPorção de falafel de 150 g\nPorção de falafel de 300 g"
  ],
  [
    "esfihas-doces",
    "Esfihas doces",
    "Esfihas de sobremesa com doce de leite, chocolates, creme de avelã ou pistache. Compare as opções com banana ou morango.",
    "doce-pistache",
    "Doce de leite com banana|doce-leite-banana\nChocolate ao leite Diamante Negro\nChocolate branco Laka\nCreme de avelã com banana\nChocolate branco com morango|doce-chocolate-branco-morango\nCreme de avelã com morango|doce-avela-morango\nCreme de pistache e chocolate branco|doce-pistache"
  ]
];

const escape = value => String(value).replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[char]);
const photo = name => '/assets/img/' + name + '.webp';
const route = slug => base + slug + '/';
const label = (slug, title) => '<a href="' + route(slug) + '">' + escape(title) + '</a>';
const figure = (name, alt, main = false) => {
  const src = photo(name);
  assert.ok(fs.existsSync('.' + src), src);
  return '<img src="' + src + '" alt="' + escape(alt) + '"' +
    (main ? ' fetchpriority="high"' : ' loading="lazy" decoding="async"') + '>';
};
const actions = '<div class="catalog-actions"><a class="btn btn-primary" href="' + orderUrl + '">Pedir para retirada</a><a class="btn btn-secondary" href="/#visite">Horários e como chegar</a></div>';

function render({path, title, description, hero, alt, body, slug, menuItems = []}) {
  const url = origin + path;
  const crumbs = [{ name: 'Início', item: origin + '/' }, { name: 'Cardápio', item: origin + base }];
  if (slug) crumbs.push({ name: title, item: url });
  const graph = [
    { '@type': 'BreadcrumbList', itemListElement: crumbs.map((item, i) => ({ '@type': 'ListItem', position: i + 1, ...item })) },
    {
      '@type': slug ? 'MenuSection' : 'Menu', '@id': url + '#menu', name: title, description, url,
      ...(slug ? { hasMenuItem: menuItems.map(([name, image]) => ({ '@type': 'MenuItem', name, ...(image ? { image: origin + photo(image) } : {}) })) } :
        { hasMenuSection: categories.map(([key, name, desc]) => ({ '@type': 'MenuSection', name, description: desc, url: origin + route(key), '@id': origin + route(key) + '#menu' })) })
    },
    { '@type': 'WebPage', '@id': url + '#pagina', url, name: title, description, inLanguage: 'pt-BR', mainEntity: { '@id': url + '#menu' } }
  ];
  const pageTitle = title + ' em Campinas | Restaurante Batal';
  const summary = escape(description);
  return '<!doctype html>\n<html lang="pt-BR">\n<head>\n' +
    '  <meta charset="utf-8">\n  <meta name="viewport" content="width=device-width, initial-scale=1">\n' +
    '  <title>' + escape(pageTitle) + '</title>\n  <meta name="description" content="' + summary + '">\n' +
    '  <link rel="canonical" href="' + url + '">\n  <link rel="icon" href="/favicon.ico">\n' +
    '  <meta property="og:type" content="website">\n  <meta property="og:locale" content="pt_BR">\n' +
    '  <meta property="og:site_name" content="Restaurante Batal">\n  <meta property="og:url" content="' + url + '">\n' +
    '  <meta property="og:title" content="' + escape(pageTitle) + '">\n  <meta property="og:description" content="' + summary + '">\n' +
    '  <meta property="og:image" content="' + origin + photo(hero) + '">\n  <meta property="og:image:alt" content="' + escape(alt) + '">\n' +
    '  <meta name="twitter:card" content="summary_large_image">\n' +
    '  <link rel="stylesheet" href="/assets/css/tokens.css">\n  <link rel="stylesheet" href="/assets/css/site.css?v=logo-nitido">\n  <link rel="stylesheet" href="/assets/css/catalogo.css">\n' +
    '  <script type="application/ld+json">' + JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c') + '</script>\n</head>\n<body>\n' +
    '<a class="skip" href="#conteudo">Pular para o conteúdo</a>\n' +
    '<header class="site-header"><div class="wrap header-row catalog-header"><a class="brand" href="/"><img src="/assets/img/logo-batal-header.webp" alt="Restaurante Batal" width="480" height="392"></a><nav aria-label="Principal"><a href="' + base + '"' + (slug ? '' : ' aria-current="page"') + '>Cardápio</a><a href="/#visite">Visite</a></nav></div></header>\n' +
    '<main id="conteudo" class="wrap catalog"><nav aria-label="Caminho da página"><ol class="catalog-crumb"><li><a href="/">Início</a></li><li>' + (slug ? '<a href="' + base + '">Cardápio</a>' : '<span aria-current="page">Cardápio</span>') + '</li>' + (slug ? '<li aria-current="page">' + escape(title) + '</li>' : '') + '</ol></nav>\n' +
    '<div class="catalog-intro"><div><p class="kicker">Restaurante Batal · Jardim Conceição</p><h1>' + escape(title) + '</h1><p>' + summary + '</p>' + actions + '</div>' + figure(hero, alt, true) + '</div>\n' +
    body + '\n</main>\n<footer class="site-footer"><div class="wrap catalog-footer"><p>Restaurante Batal Cozinha Multicultural</p><p>Av. Carlos Grimaldi, 300 · Jardim Conceição · Campinas/SP</p><p>Segunda a sábado, das 11h às 14h e das 17h às 21h</p><a href="tel:+5519992379599">(19) 99237-9599</a></div></footer>\n</body>\n</html>\n';
}

const heroAlts = [
  'Filé de frango grelhado com arroz, fritas e salada',
  'Prato executivo de filé de frango grelhado',
  'Parmegiana de frango com arroz, fritas e salada',
  'Hambúrguer Blend de Costela com salada',
  'Shawarma de kafta enrolado no pão',
  'Lanche do Batal no pão, cortado ao meio',
  'Esfiha aberta de carne bovina',
  'Esfiha doce de pistache e chocolate branco'
];
const urls = [origin + '/', origin + base];
function writePage(path, html) {
  fs.mkdirSync('.' + path, { recursive: true });
  fs.writeFileSync('.' + path + 'index.html', html);
}

const grid = categories.map(([slug, title, desc, image], i) =>
  '<li class="catalog-card"><a href="' + route(slug) + '">' +
    figure(image, '') + '<div><h3>' + escape(title) + '</h3><p>' + escape(desc) + '</p></div></a></li>'
).join('\n');

writePage(base, render({
  path: base, title: 'Cardápio', description: 'Explore o cardápio do Restaurante Batal no Jardim Conceição, em Campinas. Veja pratos/marmitas, combos, parmegianas, lanches, shawarmas e esfihas para retirada.',
  hero: 'pratos/frango-grelhado', alt: heroAlts[0],
  body: '<section aria-labelledby="categorias"><h2 id="categorias">Categorias do cardápio</h2><ul class="catalog-grid" role="list">\n' + grid + '\n</ul></section>'
}));

let count = 0;
for (const [i, [slug, title, description, hero, list]] of categories.entries()) {
  const menuItems = list.split('\n').map(row => row.split('|'));
  count += menuItems.length;
  const cards = menuItems.map(([name, image]) =>
    '<li class="catalog-card">' + (image ? figure(image, name) : '') + '<div><h3>' + escape(name) + '</h3></div></li>'
  ).join('\n');
  const links = categories.filter(([key]) => key !== slug).map(([key, name]) => '<li>' + label(key, name) + '</li>').join('');
  const path = route(slug);
  writePage(path, render({ path, slug, title, description, hero, alt: heroAlts[i], menuItems,
    body: '<section aria-labelledby="opcoes"><h2 id="opcoes">Opções do cardápio</h2><ul class="catalog-grid" role="list">\n' + cards + '\n</ul></section>' +
      '<nav class="catalog-related" aria-label="Outras categorias"><h2>Explore outras categorias</h2><ul>' + links + '</ul></nav>'
  }));
  urls.push(origin + path);
}
fs.writeFileSync('sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  urls.map(url => '  <url><loc>' + url + '</loc><lastmod>' + date + '</lastmod></url>').join('\n') + '\n</urlset>\n');
console.log(categories.length + ' categorias, ' + count + ' itens e ' + urls.length + ' URLs canônicas.');
