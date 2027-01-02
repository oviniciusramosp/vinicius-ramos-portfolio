# Nutri Carol Agostini: case brief

- **Slug / rota:** `carol-agostini`, `/projects/carol-agostini`
- **Ano:** 2026
- **Status:** página publicada, com card na home (`size: wide`, `priority: 85`). Para tirar da home, usar `unlisted: true`.
- **Idioma:** inglês, como o resto do site

## Ideia central

O mesmo plano alimentar visto dos dois lados: a nutricionista que escreve (dashboard) e o paciente que segue (app).

## Decisões editoriais

- Um case só para os dois produtos, porque um não faz sentido sem o outro.
- Sem métricas, depoimentos ou motivos da cliente: não há fonte confirmada.
- O app foi enviado para a App Store e ainda não está disponível (janeiro de 2027). Quando for lançado, trocar a seção "Where it stands" e incluir o botão da loja.
- O app é apresentado como iPhone e Android, com a mesma linguagem visual. Widgets, Apple Watch, Apple Health e Apple Intelligence aparecem só como recursos do iPhone.
- O produto é em português. As telas foram traduzidas para o inglês só nas capturas, sem mudar o app nem o dashboard, e a nota no fim da página diz isso.
- "Small celebrations" descreve o que as microinterações fazem. O motivo de cada escolha só entra com fonte confirmada.
- A identidade visual não é atribuída a ninguém no texto.

## Imagens (`src/assets/projects/carol-agostini/`)

Todas vêm dos produtos reais com pacientes inventados. Nunca usar uma tela com dados de pacientes de verdade.

| Arquivo | Origem |
|---|---|
| `app-*.png` | telas do app na moldura de iPhone de `src/assets/devices`, recolorida de laranja para prata |
| `screen-diet.jpg` | tela da dieta, sem moldura, para o iPhone 3D |
| `widgets.png` | os widgets do iPhone, desenhados pelo código deles com dados inventados |
| `watch-screens.png` | as três telas do app do Apple Watch, na moldura oficial do Series 11 (titânio natural, pulseira cinza), sem corte nem recolorização |
| `dash-*.jpg` | dashboard rodando localmente com um banco de teste |
| `cover.png` | card da home, camada de trás: iPhone prata em 3D, em pé, com a tela inicial do app, fundo transparente |
| `cover-front.png` | card da home, camada da frente: Apple Watch Series 11 na moldura oficial da Apple (sem corte, inclinação ou recolorização), com a tela de água, fundo transparente (horário trocado para 09:41, como no iPhone) |
| `share.jpg` | as duas camadas juntas sobre o grafite, para a prévia do link |

As microinterações ficam em `public/projects/carol-agostini/`: `goals-done` (1320 × 660, três metas marcadas uma de cada vez, a última com a onda) e `product-score` (880 × 880), cada uma com `.mp4` (sem som, em loop) e `-poster.jpg`. Foram gravadas no app de verdade, no simulador. O pôster é o que aparece para quem usa "reduzir movimento".

O relógio do Apple Watch foi acertado para 12:10 na imagem, para combinar com a próxima refeição.

A tela do assistente de fotos usa uma parede desenhada no lugar da câmera: nunca usar foto de pessoa real ali.

Molduras do Apple Watch: Apple Design Resources. A licença da Apple permite usá-las só em mock-ups de interfaces para sistemas da Apple, e a moldura vazia não pode ser redistribuída; por isso o repositório guarda apenas as imagens já montadas com a tela do app.
