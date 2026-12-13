// Dinâmicas fortes, camada leve (sem biblioteca nova):
// palavra gigante que anda com a rolagem, tilt 3D nos cards e
// botões magnéticos — só com ponteiro fino; celular fica com marquee,
// snap nos benefícios e as transições de reveal.
// Qualificador: 3 toques montam a mensagem do WhatsApp (funciona sempre)
const qual = document.querySelector('[data-qualificador]');
if (qual) {
  const answers = {};
  const send = qual.querySelector('[data-q-send]');
  qual.querySelectorAll('[data-q]').forEach((group) => {
    group.addEventListener('click', (e) => {
      const chip = e.target.closest('.chip');
      if (!chip) return;
      group.querySelectorAll('.chip').forEach((c) => { c.classList.remove('is-on'); c.setAttribute('aria-pressed','false'); });
      chip.classList.add('is-on'); chip.setAttribute('aria-pressed','true');
      answers[group.dataset.q] = chip.textContent.trim();
      const parts = [];
      if (answers.local) parts.push(`dor em: ${answers.local.toLowerCase()}`);
      if (answers.tempo) parts.push(`há: ${answers.tempo.toLowerCase()}`);
      if (answers.objetivo) parts.push(`objetivo: ${answers.objetivo.toLowerCase()}`);
      const msg = parts.length
        ? `Olá, Gabriel! Vim pelo site. Meu caso — ${parts.join('; ')}. Quero agendar uma avaliação.`
        : 'Olá, Gabriel! Vim pelo site e quero agendar uma avaliação.';
      send.href = `https://wa.me/5598988273260?text=${encodeURIComponent(msg)}`;
    });
  });
}

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(pointer: fine)').matches && matchMedia('(min-width: 768px)').matches;

if (!reduced) {
  // Palavra gigante de fundo desliza conforme a seção atravessa a tela
  const words = [...document.querySelectorAll('[data-bigword]')];
  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      for (const w of words) {
        const r = w.parentElement.getBoundingClientRect();
        if (r.bottom < 0 || r.top > innerHeight) continue;
        const p = (innerHeight - r.top) / (innerHeight + r.height); // 0→1
        w.style.transform = `translateX(${(-6 + p * 12).toFixed(2)}%)`;
      }
    });
  };
  addEventListener('scroll', onScroll, { passive: true });
  const ambient=document.documentElement;const onAmbient=()=>{const max=document.documentElement.scrollHeight-innerHeight;ambient.style.setProperty('--ambient-p',max>0?(scrollY/max).toFixed(3):0)};addEventListener('scroll',onAmbient,{passive:true});onAmbient();
  onScroll();

  if (fine) {
    // Tilt 3D discreto nos cards (antes×hoje, benefícios)
    document.querySelectorAll('[data-tilt]').forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect();
        const rx = ((e.clientY - r.top) / r.height - 0.5) * -5;
        const ry = ((e.clientX - r.left) / r.width - 0.5) * 6;
        card.style.setProperty('--gx',((e.clientX-r.left)/r.width*100)+'%');card.style.setProperty('--gy',((e.clientY-r.top)/r.height*100)+'%');card.style.transform = `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-4px)`;
      });
      card.addEventListener('pointerleave', () => { card.style.transform = ''; });
    });

    // Botões magnéticos: seguem o cursor de leve e voltam
    document.querySelectorAll('.btn').forEach((btn) => {
      btn.addEventListener('pointermove', (e) => {
        const r = btn.getBoundingClientRect();
        const dx = (e.clientX - r.left - r.width / 2) * 0.14;
        const dy = (e.clientY - r.top - r.height / 2) * 0.22;
        btn.style.transform = `translate(${dx.toFixed(1)}px, ${(dy - 2).toFixed(1)}px)`;
      });
      btn.addEventListener('pointerleave', () => { btn.style.transform = ''; });
    });
  }
}

// Performance: pausa animações contínuas fora da tela (halo/marquee)
if (!reduced && 'IntersectionObserver' in window) {
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    e.target.classList.toggle('anim-paused', !e.isIntersecting);
  }), { rootMargin: '80px' });
  document.querySelectorAll('.hero-halo,.halo-flow,.marquee-track').forEach((el) => io.observe(el));
}

// Elemento-assinatura: coração-pulso + capítulo atual da história
(() => {
  const rail = document.querySelector('.cap-rail');
  const label = document.getElementById('capLabel');
  const caps = document.querySelectorAll('[data-cap]');
  if (!rail || !label || !caps.length) return;
  const io = new IntersectionObserver((es) => {
    es.forEach((e) => { if (e.isIntersecting) { label.textContent = e.target.dataset.cap; rail.classList.add('on'); } });
  }, { rootMargin: '-45% 0px -45% 0px' });
  caps.forEach((c) => io.observe(c));
})();
