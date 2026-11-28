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
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) setBtn(false);
    else video.play().then(() => setBtn(true)).catch(() => setBtn(false));
    vbtn.addEventListener('click', () => { if (video.paused) { video.play(); setBtn(true); } else { video.pause(); setBtn(false); } });
  }

  // Ano no rodapé
  const ano = document.getElementById('ano');
  if (ano) ano.textContent = String(new Date().getFullYear());
})();
