# PepX: case brief (internal)

- **Slug / rota:** `pepx`, `/projects/pepx`
- **Ano:** 2026 (App Store desde 26/06/2026)
- **Status:** página publicada **sem card na home**, a pedido do Vini (29/12/2026). Nenhum outro case aponta para ela.
- **Idioma:** inglês, como o resto do site

## Colocar na home

Apagar `unlisted: true` em `src/data/projects.ts`. O card já tem capa, `size: wide` e `priority: 80`. Ajustar também o
teste "pepx has a case page but no homepage card" e, se fizer sentido, a cadeia de `nextSlug`.

## Decisões editoriais

- O texto descreve só o que está na versão da loja (2.8.5, conferida em 29/12/2026).
- O papel do Vini no projeto não está no texto, falta ele confirmar.
- Sem métricas, resultados, preço ou depoimentos: não há fonte confirmada.
- O texto diz que o app é um diário e não recomenda doses. Manter esse aviso.

## Imagens (`src/assets/projects/pepx/`)

| Arquivo | Origem (repositório do app) |
|---|---|
| `app-*.png`, `lang-*.png` | `AppStore/raw/`, as mesmas telas da loja, com moldura |
| `screen-home.jpg`, `next-dose.png` | recortes dessas telas |
| `app-icon.png` | ícone que está na loja hoje |
| `dose-forms.png` | as nove ilustrações de `assets/dosages/`, na escala dos cards da Home do app, em uma fila que se repete sem emenda (card em marquee) |
| `cover.jpg` | `AppStore/promo/en/` (capa do card e imagem de compartilhamento) |

O gráfico de peso (`WeightChart.astro`) e o corpo humano (`BodyMap.astro`, contorno em `src/data/pepx-body.txt`) são
desenhados em código, com as animações do app: a entrada do gráfico e o ponto pulsando. Os dados do gráfico são os da
demonstração do app.

## Quando sair uma versão nova

Conferir se o ícone e as telas da loja mudaram, e considerar uma imagem do Apple Watch e dos widgets.
