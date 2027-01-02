# HexBeat: case brief

- **Slug / rota:** `hexbeat`, `/projects/hexbeat`
- **Ano:** 2026 (App Store desde 29/10/2026, só Apple Vision Pro)
- **Home:** card `wide`, `priority: 95`. O case da Moove aponta para este, e este para o Crypto Bros.
- **Idioma:** inglês, como o resto do site

## Ideia central

A máquina de boxe saiu da parede e virou luz: o que o jogador vê precisa dizer exatamente quando socar.

## Decisões editoriais

- O texto separa o que está na loja (1.0) do que está em teste (1.1: luz do pad igual à janela de acerto e luvas
  3D). Quando a 1.1 sair, atualizar as duas últimas seções.
- A inspiração é citada como "hexagonal music boxing machine", sem marca, e Beat Saber pelo nome.
- Sem métricas de uso nem avaliações. O único número de teste é "45 of 46", das gravações no aparelho.
- Os ambientes citam os filmes que os inspiraram. Cenários e figuras são originais, e no app os filmes não aparecem.
  Os quatro ambientes de filme ainda não foram lançados, por isso o texto diz "in the works". Atualizar quando saírem.
- O app não lista os segredos dos ambientes. A página conta só alguns.
- O papel do Vini não está descrito em uma seção própria; a primeira pessoa aparece só nos testes dele no headset.

## Imagens (`src/assets/projects/hexbeat/`)

| Arquivo | Origem |
|---|---|
| `boxing-machine.jpg` | ilustração gerada por IA para este case (aparelho sem marca, desenhado a partir de um modelo real à venda) |
| `player-room.jpg`, `share.jpg` (prévia do link) | ilustrações geradas por IA, da divulgação do app |
| `cover.png`, `cover-front.png` (computador), `cover-narrow.png`, `cover-front-narrow.png` (tablet e celular) | card da home em duas camadas, como o Bubble Habits: atrás, sala escurecida em oval e o hexágono do jogo; na frente, jogador com o headset, sem luvas, acertando um alvo com os efeitos do jogo. Gerados por IA (pessoa fictícia) a partir de capturas do app |
| `play-*.jpg`, `songs.jpg`, `results.jpg` | capturas do app no simulador, com dados de exemplo |
| `icon-back/middle/front.png` | as três camadas do ícone do app; no hover elas se separam, como no visionOS (`LayeredIcon.astro`) |
| `song-*.jpg` | capas das músicas do app, no Cover Flow (`CoverFlow.astro`) |
| `secret-*.jpg` | segredos dos ambientes, desenhados a partir dos arquivos 3D do jogo |
| `gloves-tab.jpg` | tela de luvas da 1.1, no simulador |
| `public/projects/hexbeat/360/*.webp` | panoramas dos seis ambientes (`Panorama360.astro`), desenhados a partir dos arquivos 3D do jogo. `-4k` para todos; `-6k` para telas grandes, menos no Soundstage, que alterna quatro cenários |
| `gloves.png` | as 14 luvas, montadas com as imagens do app |
| `public/projects/hexbeat/gameplay-room.mp4` | 14 s de partida na sala, no mosaico do topo, sem som |
| `public/projects/hexbeat/gameplay.mp4` | 12 s de partida na arena, no simulador, sem som |
