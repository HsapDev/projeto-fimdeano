# APMON — O Apocalipse Agêntico

[Jogar no GitHub Pages](https://hsapdev.github.io/projeto-fimdeano/)

Às 23h45 de 31 de dezembro de 2026, os Deuses do Código cortaram a IA de três amigos. Escolha uma campanha, recupere seus poderes e enfrente Produtivus em São Paulo. A virada segue o horário de Brasília e o jogo continua disponível depois da meia-noite.

## Como jogar

- **Daniel** corre até o carregador, sintoniza o sinal, caça bugs, monta o scraper, recorta anúncios e envia um SOS batendo coxa.
- **Cauã** monta a Rodo-1, salva servidores, pilota a nuvem, dirige os agentes e enfrenta a Nuvem Presidencial.
- **Henrique** fecha o circuito do PC, monta seu primeiro programa, invade a biblioteca, cria receitas, enfrenta o Compilador e muda as leis do universo.
- No computador, use WASD ou as setas para se mover. A faixa inferior indica os atalhos de cada fase. Esc pausa. No laboratório, use os atalhos dos ingredientes, Enter para combinar e Backspace para desfazer. Na última fase de Henrique, segure E para automatizar os poderes durante o movimento.
- No celular, mova o joystick à esquerda e acione os poderes à direita. Toque nas peças para girá-las no circuito e nas respostas durante a fiscalização.
- Na arena, alterne os heróis com Q e use K para quebrar o selo indicado. Aproxime-se com W, ataque com J e esquive com X. O golpe final exige segurar o ataque.
- As campanhas têm checkpoints independentes. Após três derrotas no mesmo trecho, há ajuda opcional. Cada vitória libera um wallpaper. As três liberam os créditos secretos e o prêmio do trio. Dados ficam no armazenamento local do navegador, sem conta.
- As falas do jogo usam a voz em português disponível no dispositivo. Os textos continuam visíveis se a síntese de voz não estiver disponível. Ative ou silencie pelo ícone de som.

## Desenvolvimento

O jogo é estático. Para testar com downloads e armazenamento funcionando como no Pages, rode `python -m http.server 8000 --bind 127.0.0.1` na raiz e acesse [a página local](http://127.0.0.1:8000/). Não há etapa de build. O Three.js local carrega sob demanda na luta final. A arena usa resolução adaptativa e há visualização 2D de contingência sem WebGL.

O diretório `arcade` contém a interface, a lógica das missões, a arte e o combate. Os wallpapers horizontais de 3840 × 2160 e verticais de 1440 × 2560 foram ampliados a partir das ilustrações. A capa e os pôsteres usam ImageGen, a música original usa Sound e as fontes locais vêm acompanhadas das suas licenças.

Para verificar navegação, teclas, toques simultâneos, checkpoints, arena e downloads, instale Playwright e Pillow no Python, instale o Chromium do Playwright e rode `python tests/arcade.py`. O teste usa um servidor local temporário e dados separados do jogador.

## Extras • Virada do APMON

Retrospectiva interativa de 2026 para Daniel, Henrique e Cauã. Uma paródia entre amigos com narração fictícia, ilustrações e um trecho do [meme de setembro](https://www.youtube.com/watch?v=EDpQTsjTw7U).

[Abrir a retrospectiva](https://hsapdev.github.io/projeto-fimdeano/retrospectiva.html)

## Áudio

O tour, a versão por rolagem e o filme usam as 19 gravações com volume equilibrado, os efeitos e três trilhas extraídas do filme original. A música baixa durante a narração e volta gradualmente nos intervalos. No tour, a próxima cena começa 400 ms depois que a fala termina. Você ainda pode avançar manualmente. Se uma fala não carregar, o site tenta recuperá-la e oferece o botão **Retomar áudio**.

Para ver o filme com o novo áudio, abra **filme.html**. O player sincroniza a imagem de APMON.mp4 com a faixa assets/filme.m4a. Se o navegador não conseguir abrir a faixa, o player usa o som original do vídeo.

## Como assistir

Abra retrospectiva.html no navegador, sem instalação. O tour passa por 15 ambientes. Em **Explorar cenários**, escolha um ato, arraste para girar a câmera ou use a roda do mouse para ajustar o zoom. Os personagens, objetos e efeitos são renderizados com Three.js sobre fundos ilustrados. Recomenda-se um navegador com WebGL.

Na mesa, abra a caneca, o bombom e a garrafa para liberar a auditoria simulada. A prévia da virada também está disponível na página inicial. A contagem regressiva segue o horário de Brasília.

A versão por rolagem fica disponível em rolagem.html. Nenhuma cena usa dados de produção ou serviços internos do APMON.

## Estrutura

- retrospectiva.html, virada.css e virada.js controlam a navegação, as falas, a contagem e o tour.
- escritorio.js monta o escritório interativo e os personagens. cenarios.js cuida das locações, dos objetos e das ações dos 15 atos.
- trilha.js controla a música de fundo e ajusta o volume conforme a narração.
- dublagem.js controla a reprodução, a pausa, o pré-carregamento e a recuperação das falas do tour e da versão por rolagem.
- assets contém os recursos locais, incluindo Three.js, GSAP, Fredoka, Nunito e Barlow Condensed.
- O GitHub Pages publica os arquivos estáticos da raiz de main.
