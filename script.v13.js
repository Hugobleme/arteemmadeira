// Arte em Madeira, v13
(() => {
  const WA = 'https://wa.me/5531988860150';
  const PRICE_PER_M = 1200;
  const PIX_DISCOUNT = 0.05;
  const FREE_SHIPPING_FROM_CM = 300;

  const waLink = (text) => `${WA}?text=${encodeURIComponent(text)}`;
  const brl = (n) => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });

  // Links de WhatsApp com mensagem pronta
  document.querySelectorAll('a[data-wa]').forEach((a) => {
    a.href = waLink(a.dataset.wa);
  });

  // Menu no celular
  const toggle = document.getElementById('menu-toggle');
  const nav = document.getElementById('main-nav');
  if (toggle && nav) {
    const setOpen = (open) => {
      nav.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    };
    toggle.addEventListener('click', () => setOpen(!nav.classList.contains('is-open')));
    nav.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => setOpen(false)));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setOpen(false); });
  }

  // Calculadora da mesa prancha
  const range = document.getElementById('calc-range');
  if (range) {
    const out = document.getElementById('calc-m');
    const price = document.getElementById('calc-price');
    const extra = document.getElementById('calc-extra');
    const frete = document.getElementById('calc-frete');
    const cta = document.getElementById('calc-cta');

    const update = () => {
      const cm = Number(range.value);
      const m = cm / 100;
      const total = Math.round(m * PRICE_PER_M);
      const pix = Math.round(total * (1 - PIX_DISCOUNT));
      const mText = m.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

      out.textContent = mText;
      price.textContent = brl(total);
      extra.textContent = `No Pix ${brl(pix)}, ou em até 12x no cartão`;
      frete.innerHTML = cm >= FREE_SHIPPING_FROM_CM
        ? '<strong>Frete incluso</strong> na Grande BH para mesas a partir de 3 m.'
        : 'Frete de R$ 300 na Grande BH. A partir de 3 m, o frete é por nossa conta.';
      cta.href = waLink(`Olá! Quero orçamento de uma mesa prancha de ${mText} m (valor no site: ${brl(total)}).`);

      const pct = ((cm - range.min) / (range.max - range.min)) * 100;
      range.style.setProperty('--pct', `${pct}%`);
      range.setAttribute('aria-valuetext', `${mText} metros, ${brl(total)}`);
    };

    range.addEventListener('input', update);
    update();
  }


  // Vídeo do galpão: toca sem som, fica parado para quem pede menos movimento, e pode ser pausado
  const video = document.querySelector('video[data-autoplay]');
  const vbtn = document.querySelector('.video-toggle');
  if (video && vbtn) {
    const setBtn = (playing) => { vbtn.textContent = playing ? 'Pausar vídeo' : 'Tocar vídeo'; vbtn.setAttribute('aria-pressed', String(!playing)); };
    // o cliente pediu o vídeo sempre rodando; o botão permite pausar
    video.play().then(() => setBtn(true)).catch(() => setBtn(false));
    vbtn.addEventListener('click', () => { if (video.paused) { video.play(); setBtn(true); } else { video.pause(); setBtn(false); } });
  }

  // Catálogo: passa sozinho a cada 3,5 s, para quando a pessoa passa o mouse, toca, foca ou pausa
  const track = document.querySelector('.cat-track');
  if (track) {
    const slides = [...track.querySelectorAll('.cat-slide')];
    const bar = document.querySelector('.cat-progress span');
    const pauseBtn = document.querySelector('[data-cat="pause"]');
    const DELAY = 3500;
    let userPaused = false, hovering = false, visible = false, timer = null;

    const current = () => {
      const left = track.scrollLeft;
      let best = 0;
      slides.forEach((s, i) => { if (Math.abs(s.offsetLeft - slides[0].offsetLeft - left) < Math.abs(slides[best].offsetLeft - slides[0].offsetLeft - left)) best = i; });
      return best;
    };
    const go = (i) => {
      const n = (i + slides.length) % slides.length;
      track.scrollTo({ left: slides[n].offsetLeft - slides[0].offsetLeft, behavior: 'smooth' });
    };
    const next = () => {
      const atEnd = track.scrollLeft + track.clientWidth >= track.scrollWidth - 4;
      go(atEnd ? 0 : current() + 1);
    };
    const runBar = () => {
      if (!bar) return;
      bar.style.transition = 'none'; bar.style.width = '0';
      void bar.offsetWidth;
      if (!userPaused && !hovering && visible) { bar.style.transition = `width ${DELAY}ms linear`; bar.style.width = '100%'; }
    };
    const schedule = () => {
      clearTimeout(timer);
      runBar();
      if (!userPaused && !hovering && visible) timer = setTimeout(() => { next(); schedule(); }, DELAY);
    };
    const setPaused = (p) => {
      userPaused = p;
      pauseBtn?.setAttribute('aria-pressed', String(p));
      pauseBtn?.setAttribute('aria-label', p ? 'Continuar o catálogo' : 'Pausar o catálogo');
      if (pauseBtn) pauseBtn.innerHTML = p
        ? '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>'
        : '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>';
      schedule();
    };

    document.querySelector('[data-cat="next"]')?.addEventListener('click', () => { next(); schedule(); });
    document.querySelector('[data-cat="prev"]')?.addEventListener('click', () => { go(current() - 1); schedule(); });
    pauseBtn?.addEventListener('click', () => setPaused(!userPaused));
    track.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { hovering = true; schedule(); } });
    track.addEventListener('pointerleave', () => { hovering = false; schedule(); });
    track.addEventListener('touchstart', () => { hovering = true; schedule(); }, { passive: true });
    track.addEventListener('touchend', () => { setTimeout(() => { hovering = false; schedule(); }, 2500); }, { passive: true });
    track.addEventListener('focusin', () => { hovering = true; schedule(); });
    track.addEventListener('focusout', () => { hovering = false; schedule(); });

    new IntersectionObserver(([e]) => { visible = e.isIntersecting; schedule(); }, { threshold: 0.35 }).observe(track);

    // vídeos do catálogo tocam só quando estão na tela
    const vio = new IntersectionObserver((entries) => entries.forEach((e) => {
      const v = e.target;
      if (e.isIntersecting) { v.preload = 'auto'; v.play().catch(() => {}); } else v.pause();
    }), { threshold: 0.5 });
    track.querySelectorAll('video').forEach((v) => vio.observe(v));
  }

  // Ano no rodapé
  const ano = document.getElementById('ano');
  if (ano) ano.textContent = String(new Date().getFullYear());
})();
