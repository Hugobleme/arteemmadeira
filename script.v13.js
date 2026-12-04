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

  // Pixel da Meta: todo clique em link do WhatsApp conta como "Contact", com o nome do botão
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href*="wa.me"]');
    if (!a || !window.fbq) return;
    const nome = a.dataset.pixel || a.textContent.trim() || a.getAttribute('aria-label') || 'WhatsApp';
    window.fbq('track', 'Contact', { content_name: nome });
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

  // Catálogo: anda sozinho devagar e sem parar; a pessoa arrasta com o dedo (rolagem nativa)
  // ou com o mouse (arrasto com inércia). Para enquanto o mouse está em cima, durante o toque e fora da tela.
  const track = document.querySelector('.cat-track');
  if (track) {
    const originals = [...track.children];
    // cada peça ganha um botão de WhatsApp com o nome dela na mensagem
    originals.forEach((el) => {
      const cap = el.querySelector('figcaption');
      if (!cap) return;
      const nome = cap.querySelector('strong')?.textContent.trim() || 'peça';
      const det = cap.querySelector('span')?.textContent.trim() || '';
      const a = document.createElement('a');
      a.className = 'cat-wa';
      a.href = waLink(`Olá! Vi no catálogo do site: ${nome}${det ? ` (${det})` : ''}. Quero saber mais.`);
      a.target = '_blank'; a.rel = 'noopener';
      a.dataset.pixel = `Catálogo: ${nome}`;
      a.textContent = 'Quero esta peça';
      cap.appendChild(a);
    });
    // uma cópia das peças no fim faz o catálogo dar a volta sem salto
    originals.forEach((el) => {
      const c = el.cloneNode(true);
      c.setAttribute('aria-hidden', 'true');
      c.querySelectorAll('img, video').forEach((m) => m.removeAttribute('aria-label'));
      c.querySelectorAll('a').forEach((l) => l.setAttribute('tabindex', '-1'));
      track.appendChild(c);
    });
    const loopW = () => track.children[originals.length].offsetLeft - track.children[0].offsetLeft;
    const SPEED = 40; // px por segundo
    let paused = false, visible = false, touching = false, dragging = false, moved = false;
    let pos = 0, last = 0, vel = 0, startX = 0, startPos = 0, lastX = 0, lastT = 0, resumeAt = 0;

    const wrap = () => {
      const w = loopW();
      if (pos >= w) pos -= w;
      if (pos < 0) pos += w;
    };
    const frame = (now) => {
      const dt = Math.min(0.25, (now - (last || now)) / 1000); // keeps the speed when frames drop
      last = now;
      if (!dragging && !touching && visible) {
        if (Math.abs(vel) > 5) {            // inércia depois de soltar o mouse
          pos -= vel * dt;
          vel *= Math.pow(0.04, dt);
          wrap(); track.scrollLeft = pos;
        } else if (!paused && now > resumeAt) {
          pos += SPEED * dt;
          wrap(); track.scrollLeft = pos;
        } else {
          // parado: a rolagem da pessoa (trackpad, roda) manda; só damos a volta nas pontas
          pos = track.scrollLeft;
          const w = loopW();
          if (pos >= w || pos <= 0) { wrap(); track.scrollLeft = pos; }
        }
      } else if (touching) {
        pos = track.scrollLeft;
      }
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);

    // mouse: arrastar com inércia
    track.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse') return;
      dragging = true; moved = false; vel = 0;
      startX = lastX = e.clientX; startPos = pos = track.scrollLeft; lastT = performance.now();
      try { track.setPointerCapture(e.pointerId); } catch {}
      track.classList.add('is-dragging');
    });
    track.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const now = performance.now();
      const dx = e.clientX - startX;
      if (Math.abs(dx) > 4) moved = true;
      pos = startPos - dx; wrap(); track.scrollLeft = pos;
      vel = (e.clientX - lastX) / Math.max(1, now - lastT) * 1000;
      lastX = e.clientX; lastT = now;
    });
    const endDrag = () => {
      if (!dragging) return;
      dragging = false; track.classList.remove('is-dragging');
      resumeAt = performance.now() + 1500;
    };
    track.addEventListener('pointerup', endDrag);
    track.addEventListener('pointercancel', endDrag);
    track.addEventListener('click', (e) => { if (moved) { e.preventDefault(); e.stopPropagation(); } }, true);
    track.addEventListener('mouseenter', () => { paused = true; });
    track.addEventListener('mouseleave', () => { paused = false; endDrag(); });

    // dedo e trackpad: a rolagem nativa manda; o automático espera e continua de onde a pessoa parou
    track.addEventListener('touchstart', () => { touching = true; vel = 0; }, { passive: true });
    track.addEventListener('touchend', () => { touching = false; pos = track.scrollLeft; resumeAt = performance.now() + 2500; }, { passive: true });
    track.addEventListener('wheel', () => { vel = 0; resumeAt = performance.now() + 2500; }, { passive: true });
    track.addEventListener('scroll', () => { if (touching) pos = track.scrollLeft; }, { passive: true });
    track.addEventListener('focusin', () => { paused = true; });
    track.addEventListener('focusout', () => { paused = false; });
    track.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      e.preventDefault();
      vel = e.key === 'ArrowRight' ? -900 : 900;
    });

    new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: 0.2 }).observe(track);

    // vídeos do catálogo tocam só quando estão na tela
    const vio = new IntersectionObserver((entries) => entries.forEach((e) => {
      const v = e.target;
      if (e.isIntersecting) { v.preload = 'auto'; v.play().catch(() => {}); } else v.pause();
    }), { threshold: 0.4 });
    track.querySelectorAll('video').forEach((v) => vio.observe(v));
  }

  // Ano no rodapé
  const ano = document.getElementById('ano');
  if (ano) ano.textContent = String(new Date().getFullYear());
})();
