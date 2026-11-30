# Batal Cozinha Multicultural — site

Site executivo do restaurante Batal (Av. Carlos Grimaldi, 300 · Jardim Conceição · Campinas/SP).
HTML + CSS + JavaScript estático, sem back-end. GSAP 3.12.5 por CDN (versão fixa, com SRI).

**Conceito:** "Do totem à sua mesa". A cena do topo toca sozinha: o pedido é feito no totem,
vai para a cozinha (vídeo real da montagem) e chega à mesa. Depois a pessoa escolhe outro prato
no totem e vê o caminho dele.

## Ver a prévia

- Dois cliques no `index.html` já abrem o site.
- Ou, com servidor local (recomendado, simula a hospedagem):

```powershell
python -m http.server 8080
```

e abra http://localhost:8080

## Estrutura

```
index.html          página
404.html            página de erro com a cara do site
.htaccess           DreamHost: 404, HTTPS, sem www → www, cache
robots.txt / sitemap.xml
favicon.ico, favicon-48.png, apple-touch-icon.png
assets/css/tokens.css   cores, tipografia, espaços, raios, tempos (único lugar para mudar cor)
assets/css/site.css     layout e componentes (só usa tokens)
assets/js/site.js       cena, animações, cardápio, galeria, horário ao vivo
assets/img/             fotos otimizadas (WebP)
assets/video/           trechos curtos dos vídeos (MP4 sem som)
assets/fonts/           Montserrat e DM Sans (WOFF2, hospedadas no site)
.github/workflows/deploy-dreamhost.yml   publicação automática
```

A pasta `IMAGENS/` (materiais originais do cliente) **não** vai para publicação e está no `.gitignore`.

## Onde mudar o quê

- **Horário:** `SCHEDULE` em `assets/js/site.js`, a tabela em `index.html` (seção Visite),
  o rodapé e o `openingHoursSpecification` no `<head>`.
- **WhatsApp e mensagem inicial:** `WA` e `WA_MSG` em `assets/js/site.js`.
- **Pratos do cardápio:** lista `<ul class="dishes">` em `index.html` (`data-origin` = cozinha).

## Publicar (DreamHost)

O workflow roda a cada push na `main`: monta `publish/` só com os arquivos públicos, envia por
`rsync` via SSH e confere se o site e a 404 respondem.

Cadastrar no GitHub (Settings → Secrets and variables → Actions):

| Tipo | Nome | Valor |
|---|---|---|
| Secret | `DREAMHOST_SSH_KEY` | chave **privada** SSH (a pública vai em `~/.ssh/authorized_keys` na DreamHost) |
| Secret | `DREAMHOST_KNOWN_HOSTS` | saída de `ssh-keyscan SERVIDOR.dreamhost.com` |
| Variable | `DREAMHOST_USER` | usuário SSH do painel DreamHost |
| Variable | `DREAMHOST_HOST` | servidor do usuário (ex.: `iad1-shared-b8-12.dreamhost.com`) |
| Variable | `DREAMHOST_PATH` | `/home/USUARIO/www.arabeprime.com.br/` (pasta do domínio) |
| Variable | `SITE_URL` | `https://www.arabeprime.com.br/` |

Nunca coloque senha no código. O usuário da DreamHost precisa ter SSH habilitado.
