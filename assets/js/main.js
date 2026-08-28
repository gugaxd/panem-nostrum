/* =========================================================
   PANEM NOSTRUM — motor de scrollytelling (sem dependências)
   Uma única volta de requestAnimationFrame comanda tudo.
   ========================================================= */
(() => {
  'use strict';

  const doc  = document.documentElement;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasIO = 'IntersectionObserver' in window;
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);

  /* ---------- estado de viewport ---------- */
  let vw = window.innerWidth;
  let vh = window.innerHeight;

  /* =========================================================
     1. CARREGAMENTO — libera as animações de entrada do hero
     ========================================================= */
  const boot = () => document.body.classList.add('is-loaded');
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(boot);
    setTimeout(boot, 1200); // rede lenta não trava a entrada
  } else {
    window.addEventListener('load', boot);
  }

  /* =========================================================
     2. MANIFESTO — quebra o texto em palavras animáveis
     ========================================================= */
  const wordsEl = document.querySelector('[data-words]');
  if (wordsEl) {
    const words = wordsEl.textContent.trim().split(/\s+/);
    wordsEl.innerHTML = words
      .map((w, i) => `<span class="w" style="--i:${i}">${w}</span>`)
      .join(' ');
    wordsEl.style.setProperty('--n', words.length);
  }

  /* =========================================================
     3. MARQUEE — duplica a fila para o loop não abrir buraco
     ========================================================= */
  const marquee = document.querySelector('[data-marquee]');
  if (marquee) {
    const row = marquee.querySelector('.marquee__row');
    // as fotos da faixa só ganham endereço aqui (ver bloco 3a)
    const hydrate = () => row && row.querySelectorAll('img[data-src]').forEach(loadDeferred);
    let ready = false;

    if (!hasIO) {
      hydrate();
    } else {
      // A cópia da fila só nasce quando a faixa se aproxima da tela: clonar de
      // saída faria o navegador baixar as sete fotos no carregamento inicial.
      // Fora da tela, a animação também pausa para não gastar bateria.
      new IntersectionObserver(
        ([e]) => {
          if (e.isIntersecting && !ready) {
            ready = true;
            hydrate();
            if (!reduceMotion && row) {
              const clone = row.cloneNode(true);
              clone.setAttribute('aria-hidden', 'true');
              marquee.appendChild(clone);
            }
          }
          if (reduceMotion) return;   // sem animação, nada a pausar
          marquee.querySelectorAll('.marquee__row').forEach((r) => {
            r.style.animationPlayState = e.isIntersecting ? 'running' : 'paused';
          });
        },
        { rootMargin: '400px 0px' }
      ).observe(marquee);
    }
  }

  /* =========================================================
     3a. IMAGENS ADIADAS
     O loading="lazy" nativo não é confiável dentro de containers
     que transbordam na horizontal: o navegador baixava as fotos da
     faixa de doces já no primeiro carregamento. Aqui o endereço só é
     entregue quando a imagem se aproxima da tela.
     ========================================================= */
  function loadDeferred(img) {
    if (!img.dataset.src) return;
    if (img.dataset.srcset) img.srcset = img.dataset.srcset;
    img.src = img.dataset.src;
    delete img.dataset.src;
    delete img.dataset.srcset;
  }

  const deferred = [...document.querySelectorAll('img[data-src]')].filter(
    (i) => !i.closest('[data-marquee]')   // a faixa tem tratamento próprio
  );
  if (!hasIO) {
    // navegador antigo: melhor baixar tudo do que deixar buraco na página
    document.querySelectorAll('img[data-src]').forEach(loadDeferred);
  } else if (deferred.length) {
    const ioImg = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          loadDeferred(e.target);
          ioImg.unobserve(e.target);
        });
      },
      { rootMargin: '500px 0px' }
    );
    deferred.forEach((i) => ioImg.observe(i));
  }

  /* =========================================================
     3b. MENU DO CELULAR — painel de tela cheia
     ========================================================= */
  const hdrEl  = document.querySelector('[data-hdr]');
  const navBtn = document.querySelector('[data-navbtn]');

  if (hdrEl && navBtn) {
    const setMenu = (open) => {
      hdrEl.classList.toggle('is-open', open);
      navBtn.setAttribute('aria-expanded', String(open));
      // trava a rolagem do fundo enquanto o painel está aberto
      doc.style.overflow = open ? 'hidden' : '';
      document.body.style.overflow = open ? 'hidden' : '';
    };

    navBtn.addEventListener('click', () =>
      setMenu(!hdrEl.classList.contains('is-open'))
    );

    // qualquer link fecha o painel antes de rolar até a seção
    hdrEl.querySelectorAll('.nav a').forEach((a) =>
      a.addEventListener('click', () => setMenu(false))
    );

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && hdrEl.classList.contains('is-open')) {
        setMenu(false);
        navBtn.focus();
      }
    });

    // ao voltar para o layout largo o painel não faz sentido
    window.addEventListener('resize', () => {
      if (window.innerWidth > 1000 && hdrEl.classList.contains('is-open')) setMenu(false);
    });
  }

  /* =========================================================
     4. REVEAL — entrada dos blocos por IntersectionObserver
     ========================================================= */
  const revealables = document.querySelectorAll('.reveal');
  if (reduceMotion || !hasIO) {
    revealables.forEach((el) => el.classList.add('is-in'));
  } else {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('is-in');
            io.unobserve(e.target);
          }
        });
      },
      { rootMargin: '0px 0px -12% 0px', threshold: 0.08 }
    );
    revealables.forEach((el) => io.observe(el));
  }

  /* =========================================================
     5. MOVIMENTO REDUZIDO — desliga as cenas presas
     ========================================================= */
  if (reduceMotion) doc.classList.add('no-scenes');

  /* =========================================================
     6. CENAS — progresso 0→1 de cada seção presa (--p)
     ========================================================= */
  const scenes = [...document.querySelectorAll('[data-scene]')];

  /* --- 6a. trilho horizontal dos bolos --- */
  const railSection = document.querySelector('.rail');
  const railTrack   = document.querySelector('[data-rail-track]');
  let railDistance  = 0;

  function measureRail() {
    if (!railSection || !railTrack) return;
    if (reduceMotion) { railSection.style.height = ''; return; }
    railTrack.style.transform = 'translate3d(0,0,0)';
    railDistance = Math.max(0, railTrack.scrollWidth - vw);
    railSection.style.height = vh + railDistance + 'px';
  }

  /* --- 6b. etapas do processo --- */
  const procSteps  = [...document.querySelectorAll('[data-proc-step]')];
  const procImgs   = [...document.querySelectorAll('.proc__img')];
  const procCount  = document.querySelector('[data-proc-count]');
  let procActive   = -1;

  function updateProc() {
    if (!procSteps.length) return;
    // no celular a foto ocupa o topo da tela: o texto "ativo" está mais abaixo
    const mid = vw <= 1000 ? vh * 0.74 : vh * 0.5;
    let best = 0;
    let bestDist = Infinity;
    procSteps.forEach((s, i) => {
      const r = s.getBoundingClientRect();
      const d = Math.abs(r.top + r.height / 2 - mid);
      if (d < bestDist) { bestDist = d; best = i; }
    });
    if (best === procActive) return;
    procActive = best;
    procSteps.forEach((s, i) => s.classList.toggle('is-active', i === best));
    procImgs.forEach((f, i) => f.classList.toggle('is-active', i === best));
    if (procCount) procCount.textContent = String(best + 1).padStart(2, '0');
  }

  /* --- 6c. paralaxe leve das sobremesas --- */
  const parallaxEls = [...document.querySelectorAll('[data-parallax]')].map((el) => ({
    el,
    amount: parseFloat(el.dataset.parallax) || 0
  }));

  /* --- 6d. cabeçalho e barra de progresso --- */
  const hdr      = document.querySelector('[data-hdr]');
  const progress = document.querySelector('[data-progress]');

  /* =========================================================
     7. VOLTA DE ANIMAÇÃO
     ========================================================= */
  let ticking = false;

  function frame() {
    ticking = false;
    const y = window.scrollY || window.pageYOffset;

    /* progresso geral da página */
    if (progress) {
      const max = doc.scrollHeight - vh;
      progress.style.transform = `scaleX(${max > 0 ? clamp(y / max) : 0})`;
    }

    /* cabeçalho */
    if (hdr) hdr.classList.toggle('is-stuck', y > vh * 0.7);

    /* progresso por cena */
    for (const sc of scenes) {
      const r = sc.getBoundingClientRect();
      const span = r.height - vh;
      const p = span > 0 ? clamp(-r.top / span) : (r.top < 0 ? 1 : 0);
      sc.style.setProperty('--p', p.toFixed(4));

      if (sc === railSection && railTrack && !reduceMotion) {
        railTrack.style.transform = `translate3d(${-(railDistance * p).toFixed(2)}px,0,0)`;
      }
    }

    /* paralaxe */
    if (!reduceMotion) {
      for (const { el, amount } of parallaxEls) {
        const r = el.getBoundingClientRect();
        if (r.bottom < -200 || r.top > vh + 200) continue;
        const rel = (r.top + r.height / 2 - vh / 2) / vh; // -1 … 1
        // em coluna única o deslocamento precisa ser discreto para nada se sobrepor
        const scale = vw <= 640 ? 0.3 : 1;
        el.style.transform = `translate3d(0,${(rel * amount * scale).toFixed(2)}px,0)`;
      }
    }

    updateProc();
  }

  function onScroll() {
    if (!ticking) { ticking = true; requestAnimationFrame(frame); }
  }

  function onResize() {
    vw = window.innerWidth;
    vh = window.innerHeight;
    measureRail();
    onScroll();
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onResize);
  window.addEventListener('orientationchange', onResize);

  /* imagens grandes mudam a altura do trilho ao carregar */
  window.addEventListener('load', onResize);

  measureRail();
  frame();

  /* =========================================================
     8. MIUDEZAS
     ========================================================= */
  const yearEl = document.querySelector('[data-year]');
  if (yearEl) yearEl.textContent = new Date().getFullYear();
})();
