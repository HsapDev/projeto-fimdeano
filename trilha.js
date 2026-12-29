// O fundo tem um reprodutor independente. Só a voz controla a passagem de ato.
function criarTrilha(voz) {
  const audio = new Audio();
  audio.loop = true;
  let faixa = null, volume = 1, transicao, espera, tentativa = 0, ativo = false;

  function ajustar(falando, imediato = false) {
    clearTimeout(espera);
    cancelAnimationFrame(transicao);
    const alvo = volume * (falando ? 0.45 : 1);
    if (imediato || audio.paused) {
      audio.volume = alvo;
      return;
    }
    const inicio = performance.now(), anterior = audio.volume;
    function animar(agora) {
      const t = Math.min(1, Math.max(0, (agora - inicio) / (falando ? 120 : 650)));
      audio.volume = t === 1 ? alvo : anterior + (alvo - anterior) * t;
      if (t < 1) transicao = requestAnimationFrame(animar);
    }
    transicao = requestAnimationFrame(animar);
  }

  voz.addEventListener('play', () => ajustar(true));
  voz.addEventListener('pause', () => {
    // Não aumentar o volume nos 400 ms entre duas falas do tour.
    clearTimeout(espera);
    espera = setTimeout(() => { if (voz.paused) ajustar(false) }, 500);
  });

  function continuar() {
    if (faixa === null || !audio.paused) return;
    ativo = true;
    const id = ++tentativa;
    ajustar(!voz.paused, true);
    audio.play().catch(erro => {
      if (!ativo || id !== tentativa || erro.name === 'AbortError') return;
      if (erro.name === 'NotAllowedError') {
        document.addEventListener('click', desbloquear, {once: true});
      } else {
        console.warn('Trilha indisponível', erro);
      }
    });
  }

  function desbloquear() {
    if (ativo) continuar();
  }

  function pausar() {
    ativo = false;
    tentativa++;
    document.removeEventListener('click', desbloquear);
    audio.pause();
  }

  function tocar(numero) {
    if (numero !== faixa || audio.error) {
      pausar();
      faixa = numero;
      audio.src = 'assets/trilha' + numero + '.mp3';
    }
    continuar();
  }

  return {
    audio, tocar, pausar, continuar,
    parar() { pausar(); faixa = null },
    nivel(valor) { volume = valor; ajustar(!voz.paused, true) }
  };
}
