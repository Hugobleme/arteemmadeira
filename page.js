// Arte em Madeira: WhatsApp links with a ready message, the plank calculator and the video toggle.
(() => {
  const WA = 'https://wa.me/5531988860150';
  const waLink = (text) => `${WA}?text=${encodeURIComponent(text)}`;
  const brl = (n) => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });

  document.querySelectorAll('a[data-wa]').forEach((a) => { a.href = waLink(a.dataset.wa); });

  const range = document.getElementById('calc-range');
  if (range) {
    const $ = (id) => document.getElementById(id);
    const update = () => {
      const cm = Number(range.value);
      const m = cm / 100;
      const total = Math.round(m * 1200);
      const mText = m.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
      $('calc-m').textContent = mText;
      $('calc-price').textContent = brl(total);
      $('calc-extra').textContent = `No Pix ${brl(Math.round(total * 0.95))}, ou em até 12x no cartão`;
      $('calc-frete').textContent = cm >= 300
        ? 'Frete incluso na Grande BH para mesas a partir de 3 m.'
        : 'Frete de R$ 300 na Grande BH. A partir de 3 m, o frete é por nossa conta.';
      $('calc-cta').href = waLink(`Olá! Quero orçamento de uma mesa prancha de ${mText} m (valor no site: ${brl(total)}).`);
      range.setAttribute('aria-valuetext', `${mText} metros, ${brl(total)}`);
    };
    range.addEventListener('input', update);
    update();
  }

  // the client's video plays muted on its own, rests under reduced motion, and can be paused
  const video = document.querySelector('video[data-autoplay]');
  const toggle = document.querySelector('.video-toggle');
  if (video && toggle) {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const set = (playing) => {
      toggle.textContent = playing ? 'Pausar vídeo' : 'Tocar vídeo';
      toggle.setAttribute('aria-pressed', String(!playing));
    };
    if (!reduced) video.play().then(() => set(true)).catch(() => set(false)); else set(false);
    toggle.addEventListener('click', () => { if (video.paused) { video.play(); set(true); } else { video.pause(); set(false); } });
  }

  const ano = document.getElementById('ano');
  if (ano) ano.textContent = String(new Date().getFullYear());
})();
