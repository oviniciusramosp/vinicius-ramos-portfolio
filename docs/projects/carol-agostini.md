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
- A identidade visual não é atribuída a ninguém no texto.

## Imagens (`src/assets/projects/carol-agostini/`)

Todas vêm dos produtos reais com pacientes inventados. Nunca usar uma tela com dados de pacientes de verdade.

| Arquivo | Origem |
|---|---|
| `app-*.png` | telas do app na moldura de iPhone de `src/assets/devices`, recolorida de laranja para prata |
| `screen-diet.jpg` | tela da dieta, sem moldura, para o iPhone 3D |
| `widgets.png` | os widgets do iPhone, desenhados pelo código deles com dados inventados |
| `watch-screens.png` | as três telas do app do Apple Watch, em caixa prata desenhada, com coroa e pulseira |
| `dash-*.jpg` | dashboard rodando localmente com um banco de teste |
| `cover.jpg` | montagem do editor de dietas com a tela do app |

A tela do assistente de fotos usa uma parede desenhada no lugar da câmera: nunca usar foto de pessoa real ali.
