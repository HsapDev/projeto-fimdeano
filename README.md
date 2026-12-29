# Virada do APMON

Retrospectiva interativa de 2026 para Daniel, Henrique e Cauã. Uma paródia entre amigos com narração fictícia, ilustrações e um trecho do [meme de setembro](https://www.youtube.com/watch?v=EDpQTsjTw7U).

[Visitar o site](https://hsapdev.github.io/projeto-fimdeano/)

## Como assistir

Abra index.html no navegador, sem instalação. O tour passa por 15 ambientes. Em **Explorar cenários**, escolha um ato, arraste para girar a câmera ou use a roda do mouse para ajustar o zoom. Os personagens, objetos e efeitos são renderizados com Three.js sobre fundos ilustrados. Recomenda-se um navegador com WebGL.

Na mesa, abra a caneca, o bombom e a garrafa para liberar a auditoria simulada. A prévia da virada também está disponível na página inicial. A contagem regressiva segue o horário de Brasília.

O filme original e a versão por rolagem ficam disponíveis em filme.html e rolagem.html. Nenhuma cena usa dados de produção ou serviços internos do APMON.

## Estrutura

- index.html, virada.css e virada.js controlam a navegação, as falas, a contagem e o tour.
- escritorio.js monta o escritório interativo e os personagens. cenarios.js cuida das locações, dos objetos e das ações dos 15 atos.
- assets contém os recursos locais, incluindo Three.js, GSAP, Fredoka, Nunito e Barlow Condensed.
- O GitHub Pages publica os arquivos estáticos da raiz de main.
