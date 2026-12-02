# Auditoria de SEO do Restaurante Batal

## Diagnóstico e prioridades

1. **Alta — SEO local e conversão.** O site HTML estático já apresentava endereço, horários e links de contato, mas almoço, jantar e retirada apareciam com pouca clareza na abertura. A pesquisa pública encontrou horários divergentes no Linktree e no cardápio Brendi. O site segue os horários oficiais fornecidos pelo restaurante.
2. **Alta — rastreamento e consistência.** A página inicial já tinha canonical, sitemap, robots.txt e Schema Restaurant. O schema incluía coordenadas sem confirmação independente. Havia metadados de compartilhamento incompletos e redirecionamentos que podiam exigir mais de um salto.
3. **Média — carregamento e mensuração.** A página já usava WebP, fontes locais e lazy loading na galeria. Três scripts eram síncronos no fim do documento. O vídeo decorativo Full HD é o maior recurso e mantém a reprodução automática solicitada para o site. A medição de conversões depende de uma integração autorizada.

## Pesquisa local e estratégia

O [cardápio público do Batal](https://pedido.brendi.com.br/casa-batal-massas-libanesas/) e o [Linktree da marca](https://linktr.ee/batalrestaurante) associam o negócio à Av. Carlos Grimaldi, 300, mas exibem horários diferentes dos fornecidos. O [Di Paolo Campinas](https://dipaolo.com.br/restaurantes/campinas/) usa localização no Galleria e cardápio para atender à intenção de visita. Para o Batal, a oportunidade é combinar Jardim Conceição, almoço e jantar, pratos efetivamente apresentados e retirada. A pesquisa é qualitativa, sem dados de volume, ranking ou competitividade. A presença no Google Business Profile e os dados do Instagram exigem conferência pelo responsável pela conta.

- **Marca e localização** — Restaurante Batal Campinas, cozinha multicultural em Campinas, restaurante no Jardim Conceição, Av. Carlos Grimaldi.
- **Visita** — almoço em Campinas, jantar em Campinas, região do Shopping Galleria, restaurante que aceita vale-refeição.
- **Cardápio e pedido** — esfihas, beirutes, shawarmas e pratos executivos em Campinas, cardápio do Batal, pedido para retirada.

## Implementação

- `index.html` — título, descrição, Open Graph e Twitter Cards. JSON-LD com entidades Restaurant, WebSite e WebPage interligadas, mapa por endereço, cardápio, pagamentos e dois turnos de segunda a sábado. Coordenadas omitidas até confirmação. Texto de abertura e de pedidos mais explícito, com o slogan e a estrutura visual preservados.
- `404.html` — descrição própria e instrução noindex mantida.
- `.htaccess`, `sitemap.xml` — host canônico HTTPS, redirecionamentos da página inicial e sitemap restrito à URL canônica. O robots.txt já apontava para o sitemap e foi preservado.
- `assets/js/site.js` — eventos locais `batal:conversion` para WhatsApp, telefone, cardápio e rotas. Links com intenção de retirada emitem `intent: pickup`. Os eventos não enviam dados, não gravam cookies e não incluem destino, telefone ou texto da mensagem. Os scripts passaram a carregar com `defer`, na ordem anterior.
- Informações sobre localização, horários, pagamento e pedidos já têm seções visíveis e rastreáveis. Guias do Google para [negócios locais](https://developers.google.com/search/docs/appearance/structured-data/local-business), [sitemaps](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap) e [recursos de IA](https://developers.google.com/search/docs/appearance/ai-features) orientaram a implementação.

## Checklist para publicação e indexação

- [x] Revisar metadados, idioma, canonical e hierarquia de títulos.
- [x] Validar o JSON-LD e os caminhos locais referenciados.
- [ ] Verificar a propriedade no Google Search Console, enviar o sitemap e inspecionar a URL canônica.
- [ ] Conferir horários, telefone, link de cardápio e retirada no Google Business Profile, Instagram, Linktree e cardápio digital. Corrigir divergências nas plataformas administradas pelo restaurante.
- [ ] Revisar os dados no Bing Webmaster Tools e enviar o sitemap.
- [ ] Conectar GA4 ou GTM a partir de IDs reais e de uma solução de consentimento. Registrar os eventos somente quando o envio estiver habilitado. Evento de clique representa intenção, não confirma venda.
- [ ] Acompanhar Search Console e PageSpeed Insights. Metas de campo no percentil 75: LCP até 2,5 s, INP até 200 ms e CLS até 0,1. Conferir páginas rastreadas, cliques de marca e buscas locais a cada mês.

O cardápio em batal.com.br permanece um sistema externo. Alterações de indexação, categorias, checkout ou analytics nesse sistema dependem do acesso ao projeto correspondente.

## Testes locais

Sintaxe JavaScript e XML, JSON-LD, horários, URL canônica, sitemap, âncoras e arquivos locais validados. O projeto usa HTML estático e dispensa etapa de compilação.

## Validação em produção

- Deploy na DreamHost com sucesso pelo [GitHub Actions](https://github.com/bravobrconsultoria/restaurantebatal-prime/actions/runs/46493143537).
- A URL canônica, o sitemap e o robots.txt responderam HTTP 200. Uma rota inexistente retornou HTTP 404. O HTTP sem www com /index.html chegou à URL canônica após dois redirecionamentos observados em produção. O cardápio oficial respondeu HTTP 200 ao redirecionar para o menu hospedado na Brendi.
- No navegador, o título, o logotipo e o autoplay foram conferidos. A categoria Itália exibiu os três pratos esperados. Em viewport de 390 px, a página ficou sem rolagem horizontal e manteve o atributo autoplay.
- O Lighthouse móvel inicial marcou SEO 100, acessibilidade 97 e performance 78. O teste seguinte, após dar prioridade à capa e corrigir a semântica das abas do cardápio, marcou SEO 100, acessibilidade 100 e performance 83. LCP 4,19 s, CLS 0 e TBT 98 ms no segundo teste.
- O LCP de laboratório segue acima da meta de 2,5 s. O teste não mede o INP de usuários reais. Use PageSpeed Insights ou Search Console para avaliar dados de campo quando disponíveis.

## Ampliação do cardápio em dezembro de 2026

A seção /cardapio/ reúne oito categorias e 87 opções com base no menu fornecido. Cada página tem canonical, metadados próprios, dados estruturados e navegação por categoria. O sitemap inclui a home, o índice e as oito categorias. As fotos dos pratos foram usadas nas opções correspondentes. Itens sem foto identificada aparecem em texto.

Para editar os itens, atualize scripts/build-cardapio.mjs e execute node scripts/build-cardapio.mjs. O comando recria as páginas estáticas e o sitemap. Atualize a data de modificação no gerador ao mudar o conteúdo.

Validação local concluída para as dez URLs, títulos, descrições, canonical, sintaxe de JSON-LD e sitemap, links e imagens. O arquivo de verificação do Google permanece no deploy.
