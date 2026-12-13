// Transições premium — camada leve, sem 3D.
// Princípios: CTA nunca espera animação, conteúdo visível sem JS,
// prefers-reduced-motion desliga tudo, parallax só com transform.
const root = document.documentElement;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

if (reduced || !root.classList.contains('js-anim')) {
  root.classList.remove('js-anim');
} else {
  window.__animReady = true;
  const finePointer =
    matchMedia('(min-width: 768px)').matches &&
    matchMedia('(pointer: fine)').matches;

  // --- Hero: título palavra a palavra (preserva <br> e <span>) ---
  const splitWords = (node) => {
    [...node.childNodes].forEach((child) => {
      if (child.nodeType === Node.ELEMENT_NODE && child.tagName !== 'BR') {
        splitWords(child);
      } else if (child.nodeType === Node.TEXT_NODE && child.textContent.trim()) {
        const frag = document.createDocumentFragment();
        child.textContent.split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) return frag.append(' ');
          const mask = document.createElement('span');
          mask.className = 'word-mask';
          const word = document.createElement('span');
          word.className = 'word';
          word.textContent = part;
          mask.append(word);
          frag.append(mask);
        });
        child.replaceWith(frag);
      }
    });
  };
  const title = document.querySelector('.hero-title');
  if (title) {
    splitWords(title);
    title.querySelectorAll('.word').forEach((w, i) =>
      w.style.setProperty('--d', `${0.08 + i * 0.085}s`)
    );
  }
  document
    .querySelectorAll('.hero-strip > *')
    .forEach((el, i) => el.style.setProperty('--d', `${0.75 + i * 0.09}s`));
  // Dois frames para o estado inicial pintar antes de animar.
  requestAnimationFrame(() =>
    requestAnimationFrame(() => root.classList.add('hero-in'))
  );

  // --- Reveal por seção + cascatas (antes×hoje, condições, processo…) ---
  document.querySelectorAll('[data-stagger]').forEach((group) => {
    [...group.children].forEach((el, i) => {
      el.classList.add('stagger-item');
      el.style.setProperty('--d', `${Math.min(i, 7) * 0.09}s`);
    });
  });
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        io.unobserve(entry.target);
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -6% 0px' }
  );
  document
    .querySelectorAll('.reveal, [data-stagger], .antes-hoje, .triagem-linhas')
    .forEach((el) => io.observe(el));

  // --- Scroll: progresso, header que encolhe e parallax leve ---
  const progress = document.getElementById('scroll-progress');
  const header = document.querySelector('.site-header');
  const parallaxImgs = [...document.querySelectorAll('[data-parallax]')];
  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      const max = document.documentElement.scrollHeight - innerHeight;
      if (progress)
        progress.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
      header?.classList.toggle('is-scrolled', scrollY > 72);
      const ampScale = finePointer ? 1 : 0.45; // celular: parallax contido
      for (const img of parallaxImgs) {
        const r = img.parentElement.getBoundingClientRect();
        if (r.bottom < 0 || r.top > innerHeight) continue;
        const rel = (r.top + r.height / 2 - innerHeight / 2) / innerHeight;
        const amp = Number(img.dataset.parallax) || 10;
        img.style.setProperty('--py', `${(-rel * amp * ampScale).toFixed(1)}px`);
      }
    });
  };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll, { passive: true });
  onScroll();

  // --- Rolagem suave só no desktop (Lenis); celular fica nativo ---
  if (finePointer) {
    import('lenis')
      .then(({ default: Lenis }) => {
        const lenis = new Lenis({ duration: 1.12, smoothWheel: true });
        window.__lenis = lenis;
        if (window.__scrollTriggerUpdate)
          lenis.on('scroll', window.__scrollTriggerUpdate);
        const raf = (time) => {
          lenis.raf(time);
          requestAnimationFrame(raf);
        };
        requestAnimationFrame(raf);
        document.querySelectorAll('a[href^="#"]').forEach((a) => {
          a.addEventListener('click', (e) => {
            const target = document.querySelector(a.getAttribute('href'));
            if (!target) return;
            e.preventDefault();
            lenis.scrollTo(target, { offset: -72, duration: 1.15 });
            history.replaceState(null, '', a.getAttribute('href'));
          });
        });
      })
      .catch(() => {}); // sem Lenis, scroll-behavior: smooth cobre
  }
}
