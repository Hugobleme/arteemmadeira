// Arte em Madeira, v15: animações com Motion (motion.dev).
// Sem a biblioteca, ou para quem pede menos movimento, a página fica parada e completa.
// Para quem pede menos movimento no sistema: só fades, sem deslocamento, zoom ou contagem.
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const move = (k) => (reduced ? {} : k);

{
  try {
    const { animate, inView, scroll, stagger } = await import('https://cdn.jsdelivr.net/npm/motion@11.18.2/+esm');
    const ease = [0.2, 0.7, 0.2, 1];

    // Entrada do topo, em sequência
    animate('.hero-place, .hero h1, .hero-lead, .hero-actions, .hero-facts',
      { opacity: [0, 1], ...move({ y: [28, 0] }) },
      { delay: stagger(0.09, { startDelay: 0.1 }), duration: 0.8, ease });
    animate('.stamp', { opacity: [0, 1], ...move({ scale: [1.4, 1], rotate: [-10, -4] }) }, { delay: 0.75, duration: 0.6, ease: [0.3, 1.5, 0.5, 1] });

    // A foto do topo sobe e cresce devagar enquanto a pessoa rola
    const hero = document.querySelector('.hero');
    if (hero && !reduced) {
      scroll(animate('.hero-photo img', { y: [0, 90], scale: [1, 1.08] }, { ease: 'linear' }),
        { target: hero, offset: ['start start', 'end start'] });
    }

    // Blocos que entram quando aparecem na tela (só os que ainda estão abaixo da dobra)
    const groups = [
      '.section-head', '.mesa', '.steps li', '.terms', '.quote', '.woods li', '.faq details',
      '.calc', '.prancha-copy', '.galpao-copy', '.comercio-inner > *', '.final-inner > *',
    ];
    const fold = innerHeight;
    const pending = [];
    groups.forEach((sel) => {
      const els = [...document.querySelectorAll(sel)].filter((el) => el.getBoundingClientRect().top > fold);
      els.forEach((el) => {
        el.classList.add('m-pre');
        pending.push(el);
        inView(el, () => {
          if (!el.classList.contains('m-pre')) return;
          const i = Math.max(0, [...el.parentElement.children].indexOf(el)) % 6;
          el.classList.remove('m-pre');
          // the keyframes start at 0, so there is no flash; at the end the inline styles go and the CSS hover works again
          animate(el, { opacity: [0, 1], ...move({ y: [36, 0] }) }, { duration: 0.8, delay: i * 0.08, ease })
            .then(() => { el.style.opacity = ''; el.style.transform = ''; });
        }, { amount: 0.1 });
      });
    });
    // safety net: nothing stays hidden if an observer never fires
    setTimeout(() => pending.forEach((el) => el.classList.remove('m-pre')), 6000);
    addEventListener('scroll', () => {
      pending.forEach((el) => { if (el.classList.contains('m-pre') && el.getBoundingClientRect().bottom < 0) el.classList.remove('m-pre'); });
    }, { passive: true });

    // Preços contam até o valor quando o card aparece
    if (!reduced) document.querySelectorAll('.mesa .price').forEach((p) => {
      const node = [...p.childNodes].find((n) => n.nodeType === 3 && /\d/.test(n.textContent));
      if (!node) return;
      const m = node.textContent.match(/([\d.]+)/);
      const target = Number(m[1].replace(/\./g, ''));
      inView(p, () => {
        animate(0, target, {
          duration: 1.1, ease,
          onUpdate: (v) => { node.textContent = node.textContent.replace(/[\d.]+/, Math.round(v).toLocaleString('pt-BR')); },
        });
      });
    });
  } catch (err) {
    // sem internet para a biblioteca: tudo continua visível
    document.querySelectorAll('[style*="opacity: 0"]').forEach((el) => { el.style.opacity = ''; });
  }
}
