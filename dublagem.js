// Um único reprodutor mantém a autorização do primeiro clique também nos atos automáticos.
function criarDublagem() {
  const audio = new Audio();
  const proxima = new Audio();
  audio.preload = proxima.preload = 'auto';
  const repetir = document.createElement('button');
  repetir.type = 'button';
  repetir.className = 'repetir-audio';
  repetir.textContent = '▶ Retomar áudio';
  let tentativa = 0, operacao = 0, espera, aoTerminar, ativo = false;

  function pausar() {
    ativo = false;
    operacao++;
    clearTimeout(espera);
    repetir.remove();
    audio.pause();
  }

  function parar() {
    pausar();
    aoTerminar = null;
    audio.onended = audio.ontimeupdate = audio.onerror = null;
  }

  function falha(id, erro) {
    if (!ativo || id !== operacao || audio.ended) return;
    pausar();
    if (erro?.name !== 'NotAllowedError' && tentativa++ === 0) {
      recarregar();
      return;
    }
    console.warn('Não foi possível reproduzir', audio.src, erro);
    (document.querySelector('dialog[open]') || document.body).append(repetir);
  }

  function recarregar() {
    const ponto = audio.currentTime;
    audio.load();
    if (ponto > 0) audio.currentTime = ponto;
    continuar();
  }

  function continuar() {
    if (ativo || !audio.src || audio.ended) return;
    ativo = true;
    const id = ++operacao;
    function vigiar() {
      clearTimeout(espera);
      espera = setTimeout(() => falha(id, 'Carregamento interrompido'), 10000);
    }
    audio.ontimeupdate = vigiar;
    audio.onerror = () => falha(id, audio.error);
    audio.onended = () => {
      if (!audio.ended || id !== operacao) return;
      const concluir = aoTerminar;
      parar();
      concluir?.();
    };
    vigiar();
    audio.play().catch(erro => falha(id, erro));
  }

  repetir.onclick = () => {
    repetir.remove();
    tentativa = 0;
    recarregar();
  };

  return {
    audio, pausar, continuar, parar,
    tocar(arquivo, fim) {
      parar();
      tentativa = 0;
      aoTerminar = fim;
      audio.src = 'assets/' + arquivo + '.mp3';
      continuar();
    },
    preparar(n) {
      if (n >= 0) proxima.src = 'assets/v' + n + '.mp3';
    }
  };
}
