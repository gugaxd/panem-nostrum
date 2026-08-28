# Panem Nostrum

Site-vitrine em *scrollytelling* para uma padaria/confeitaria sem loja física.
Não é e-commerce: não há carrinho, preço nem checkout — os pedidos são fechados por WhatsApp.

HTML, CSS e JavaScript puros. Sem build, sem dependências, sem framework.

---

## Como rodar

Abrir `index.html` direto no navegador já funciona. Para ficar igual ao ambiente real
(caminhos relativos, cache, fontes), sirva a pasta:

```bash
npx --yes serve -p 5599 .
```

Depois acesse `http://localhost:5599`.

Para publicar, basta jogar a pasta inteira em qualquer hospedagem estática
(Netlify, Vercel, GitHub Pages, Hostinger, S3…). Não há passo de build.

---

## Estrutura

```
index.html              todo o conteúdo e os textos
assets/css/style.css    estilo único, comentado por seção
assets/js/main.js       motor de scroll (uma volta de requestAnimationFrame)
assets/img/             fotos, logo e favicon
```

---

## Trocar o logo

O logo aparece em dois lugares e os dois usam **o mesmo arquivo**:
`assets/img/logo.svg`.

1. Substitua `assets/img/logo.svg` pelo arquivo definitivo (SVG ou PNG com fundo
   transparente). Se usar PNG, ajuste a extensão nas duas tags marcadas com
   `<!-- LOGO: ... -->` no `index.html`.
2. O arquivo atual é uma **marca provisória** (um pão desenhado em traço) só para
   o site não ficar sem nada.
3. No cabeçalho o logo aparece ao lado do texto "Panem *Nostrum*". Se o seu logo já
   trouxer o nome escrito, remova o `<span class="brand__txt">…</span>` do cabeçalho
   para não duplicar.
4. O tamanho é controlado pelo CSS (`.brand__mark`, altura 30px; `.foot__mark`,
   altura 44px) — mude ali se o logo pedir mais respiro.
5. Troque também `assets/img/favicon.svg` pelo ícone da aba.

---

## Trocar as fotos

As imagens atuais são de banco (Unsplash e Pexels) e servem só como **espaço
reservado** até chegarem as fotos reais dos produtos.

Para trocar, sobrescreva o arquivo mantendo o mesmo nome — nada mais precisa mudar:

| Arquivo                    | Onde aparece                        |
|----------------------------|-------------------------------------|
| `hero-croissants.jpg`      | abertura (tela cheia)               |
| `origem-trigo.jpg`         | processo, etapa 01                  |
| `maos-massa.jpg`           | processo, etapa 02                  |
| `forno-fornadas.jpg`       | processo, etapa 03                  |
| `caixas-entrega.jpg`       | processo, etapa 04                  |
| `bolo-*.jpg`               | trilho horizontal de bolos          |
| `empadao.jpg`, `quiche.jpg`, `torta-trelica.jpg` | empadões e salgados |
| `sobremesa-*.jpg`          | sobremesas                          |
| `trufas.jpg`, `cookies.jpg`, `cupcakes*.jpg`, `rolls-canela.jpg`, `doces-picole.jpg`, `pao-fatiado.jpg` | faixa de doces de festa |
| `rolls-canela.jpg`         | também é o fundo de "Onde estamos"  |

### Cada foto tem três tamanhos

Para o celular não baixar imagem de desktop, cada foto existe em três larguras:

```
bolo-chocolate-800.jpg      celular
bolo-chocolate-1200.jpg     celular grande / tablet
bolo-chocolate.jpg          desktop (1600px)
```

O `srcset` no `index.html` já aponta para os três; o navegador escolhe sozinho.
**Ao trocar uma foto, gere as três larguras** — se faltar alguma, o navegador
que a escolher fica sem imagem. Qualidade ~70, JPG.

(`rolls-canela` tem ainda um `-480` porque, no fundo da seção "Onde estamos",
a imagem entra a 42% de brilho — não precisa de detalhe.)

Ao trocar uma foto, atualize também o `alt` correspondente no `index.html` — é o
que descreve a imagem para quem usa leitor de tela.

### Fotos com carregamento adiado

A faixa de doces e o fundo de "Onde estamos" usam `data-src`/`data-srcset` em vez
de `src`/`srcset`, e o JavaScript preenche quando elas se aproximam da tela. Isso
existe porque o `loading="lazy"` nativo falha dentro de contêineres que
transbordam na horizontal: sem isso, o celular baixava ~1,2 MB de fotos que estão
a quatro telas de distância. **Se editar essas imagens, mantenha o prefixo
`data-`** — trocar para `src` faz o peso voltar. Há uma cópia estática dentro de
`<noscript>` para quem navega sem JavaScript.

---

## Trocar os dados de contato

Estão como **placeholder** e aparecem em quatro lugares do `index.html`
(dois botões "Encomendar", o link do rodapé e o botão grande):

- WhatsApp: `https://wa.me/5548900000000` → troque pelo número real, no formato
  `55` + DDD + número, sem espaços nem símbolos.
- Instagram: `https://instagram.com/panemnostrum`
- E-mail: `ola@panemnostrum.com.br`
- Área de entrega: a lista `Florianópolis / São José / Palhoça / Biguaçu` na
  seção "Onde estamos".

---

## Como o scroll funciona

Tudo passa por `assets/js/main.js`, numa única volta de `requestAnimationFrame`:

- **Cenas presas** — cada seção com `data-scene` recebe uma variável CSS `--p`
  que vai de `0` a `1` conforme ela atravessa a tela. O CSS usa esse número para
  mover, escalar e clarear os elementos. Para criar uma cena nova, basta dar
  altura maior que a tela à seção, prender o filho com `position:sticky` e usar
  `var(--p)` no CSS.
- **Manifesto** — o texto é quebrado em palavras pelo JS; cada uma acende
  conforme `--p` avança.
- **Trilho de bolos** — a altura da seção é calculada em JS a partir da largura
  real das fichas, e a rolagem vertical vira deslocamento horizontal.
- **Processo** — a etapa mais próxima do centro da tela fica ativa e troca a foto.
- **Entradas** — blocos com a classe `reveal` sobem e aparecem via
  `IntersectionObserver`.

Quem tiver "reduzir movimento" ligado no sistema recebe a versão estática: as
seções presas viram blocos comuns e o trilho vira rolagem lateral manual.
Sem JavaScript, o site também continua inteiro e legível.

---

## No celular

Abaixo de 1000px de largura o site muda de forma:

- **Menu** — os links do topo viram um painel de tela cheia, aberto pelo botão
  "Menu". O botão "Encomendar" sai do cabeçalho e vira um **botão flutuante** no
  canto inferior direito, que aparece depois da primeira tela e some quando o
  menu está aberto.
- **Processo** — a foto fica presa no topo da tela e as etapas passam por baixo
  dela; a etapa considerada "ativa" é a que está a 74% da altura da tela, já que
  o terço de cima está coberto pela foto.
- **Bolos** — a ficha ocupa 76% da largura, deixando a próxima espiando na borda
  para o gesto ficar óbvio.
- **Manifesto** — o texto usa a largura toda, com menos linhas.
- **Abertura** — o véu sobre a foto é mais escuro, porque no celular o texto
  ocupa quase toda a imagem.
- **Custo de bateria** — o desfoque do cabeçalho (`backdrop-filter`) é trocado
  por fundo sólido, e a faixa de doces pausa a animação quando sai da tela.
- Áreas de toque com no mínimo ~44px, sem efeitos de `hover` que grudam depois
  do toque, e respeito ao entalhe e à barra gestual (`env(safe-area-inset-*)`).

Primeiro carregamento no celular: **uma imagem** (a de abertura, ~94 KB). Todo o
resto entra conforme você rola.

---

## O que ainda falta

- [ ] Logo definitivo (`assets/img/logo.svg` + `favicon.svg`)
- [ ] Fotos reais dos produtos
- [ ] Número de WhatsApp, Instagram e e-mail verdadeiros
- [ ] Conferir a lista de produtos e as descrições (hoje são um rascunho plausível)
- [ ] Domínio e `og:image` apontando para a URL final
