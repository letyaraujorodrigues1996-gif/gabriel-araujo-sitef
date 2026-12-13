// Etapa 1 — fluidez premium (GSAP + ScrollTrigger + Lenis)
// Regras: nunca atrasar o CTA, respeitar prefers-reduced-motion,
// Lenis só no desktop (ponteiro fino) e fallback total sem JS.
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
// Desktop sem toque como ponteiro principal (celular/tablet ficam na rolagem nativa)
const finePointer =
  window.matchMedia('(min-width: 768px)').matches &&
  !window.matchMedia('(pointer: coarse)').matches;

if (reduced) {
  document.documentElement.classList.remove('fluid');
  document.querySelectorAll('.reveal').forEach((el) => el.classList.add('is-visible'));
} else {
  window.__fluidReady = true;
  gsap.registerPlugin(ScrollTrigger);
  gsap.defaults({ ease: 'power3.out' });

  // --- Lenis: rolagem suave só no desktop ---
  let lenis = null;
  if (finePointer) {
    lenis = new Lenis({ duration: 1.15, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
    document.documentElement.classList.add('has-lenis');
  }

  // Âncoras internas respeitando o header fixo
  document.querySelectorAll('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const target = document.querySelector(a.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      if (lenis) lenis.scrollTo(target, { offset: -76, duration: 1.2 });
      else target.scrollIntoView({ behavior: 'smooth' });
      history.replaceState(null, '', a.getAttribute('href'));
    });
  });

  // --- Hero: título revelando palavra a palavra ---
  const title = document.querySelector('.hero-title');
  if (title) {
    const split = (node) => {
      [...node.childNodes].forEach((child) => {
        if (child.nodeType === Node.TEXT_NODE) {
          const frag = document.createDocumentFragment();
          child.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) frag.append(' ');
            else {
              const mask = document.createElement('span');
              mask.className = 'word-mask';
              const word = document.createElement('span');
              word.className = 'word';
              word.textContent = part;
              mask.append(word);
              frag.append(mask);
            }
          });
          child.replaceWith(frag);
        }
      });
    };
    split(title);
  }

  // fromTo explícito: o estado inicial escondido (CSS) não pode
  // ser gravado pelo GSAP como valor final.
  gsap.set('.hero-anim', { opacity: 1 });
  const heroTl = gsap.timeline({ defaults: { ease: 'power3.out' } });
  heroTl
    .fromTo('.hero-eyebrow', { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7 }, 0)
    .fromTo('.hero-title .word', { yPercent: 115 }, { yPercent: 0, duration: 0.95, stagger: 0.09, ease: 'power4.out' }, 0.08)
    .fromTo('.hero-sub', { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8 }, 0.38)
    .fromTo('.hero-ctas > *', { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, stagger: 0.08 }, 0.5)
    .fromTo('.hero-cred', { y: 14, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7 }, 0.66)
    .fromTo('.hero-photo', { y: 44, opacity: 0, scale: 0.97 }, { y: 0, opacity: 1, scale: 1, duration: 1.05 }, 0.25)
    .fromTo('.hero-strip > *', { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, stagger: 0.08 }, 0.8);

  // --- Parallax leve na foto (fundo vermelho) ---
  const mm = gsap.matchMedia();
  mm.add(
    { desktop: '(min-width: 768px)', mobile: '(max-width: 767px)' },
    (ctx) => {
      const amp = ctx.conditions.desktop ? 7 : 3.5;
      gsap.fromTo(
        '.hero-photo img',
        { yPercent: -amp },
        {
          yPercent: amp,
          ease: 'none',
          scrollTrigger: { trigger: '#inicio', start: 'top top', end: 'bottom top', scrub: true },
        }
      );
      // Brilhos do fundo se movem em ritmos diferentes (profundidade)
      gsap.utils.toArray('[data-parallax]').forEach((el) => {
        gsap.to(el, {
          yPercent: Number(el.dataset.parallax) || 10,
          ease: 'none',
          scrollTrigger: { trigger: el.closest('section'), start: 'top bottom', end: 'bottom top', scrub: true },
        });
      });
    }
  );

  // --- Reveals suaves das seções + cascata nos cards ---
  gsap.utils.toArray('[data-stagger]').forEach((group) => {
    gsap.from(group.children, {
      y: 42,
      opacity: 0,
      duration: 0.9,
      stagger: 0.12,
      clearProps: 'transform,opacity',
      scrollTrigger: { trigger: group, start: 'top 85%', once: true },
    });
  });

  gsap.utils.toArray('.reveal:not(.is-visible)').forEach((el) => {
    if (el.closest('[data-stagger]')) return; // já entra em cascata
    gsap.from(el, {
      y: 36,
      opacity: 0,
      duration: 0.95,
      clearProps: 'transform,opacity',
      scrollTrigger: { trigger: el, start: 'top 88%', once: true },
    });
  });

  // --- Barra de progresso de leitura + header que encolhe ---
  gsap.fromTo(
    '#scroll-progress',
    { scaleX: 0 },
    {
      scaleX: 1,
      ease: 'none',
      scrollTrigger: { start: 0, end: 'max', scrub: 0.3 },
    }
  );

  const header = document.querySelector('header');
  ScrollTrigger.create({
    start: 80,
    onEnter: () => header.classList.add('is-scrolled'),
    onLeaveBack: () => header.classList.remove('is-scrolled'),
  });

  // WhatsApp flutuante entra depois do hero, sem competir com o CTA
  gsap.from('.whatsapp-pulse', {
    scale: 0,
    opacity: 0,
    duration: 0.6,
    ease: 'back.out(1.7)',
    delay: 1.1,
    clearProps: 'transform,opacity',
  });
}

// ===== Site completo: microinterações + assinatura 3D (Etapas 2 e 3) =====
if (!reduced) {
  // Parallax nas imagens de Pilates (profundidade sem pesar)
  gsap.utils.toArray('.img-parallax').forEach((img) => {
    gsap.fromTo(img, { yPercent: -6 }, {
      yPercent: 6, ease: 'none',
      scrollTrigger: { trigger: img.closest('figure, article, section') || img, start: 'top bottom', end: 'bottom top', scrub: true },
    });
  });

  // Tilt 3D nos cards + botões magnéticos (só desktop com mouse)
  if (finePointer) {
    document.querySelectorAll('.tilt').forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        gsap.to(card, { rotateY: x * 7, rotateX: -y * 7, transformPerspective: 900, duration: 0.5, ease: 'power2.out' });
      });
      card.addEventListener('pointerleave', () => gsap.to(card, { rotateX: 0, rotateY: 0, duration: 0.7, ease: 'elastic.out(1, 0.5)' }));
    });
    document.querySelectorAll('.magnetic').forEach((btn) => {
      btn.addEventListener('pointermove', (e) => {
        const r = btn.getBoundingClientRect();
        gsap.to(btn, { x: (e.clientX - r.left - r.width / 2) * 0.22, y: (e.clientY - r.top - r.height / 2) * 0.32, duration: 0.4, ease: 'power2.out' });
      });
      btn.addEventListener('pointerleave', () => gsap.to(btn, { x: 0, y: 0, duration: 0.6, ease: 'elastic.out(1, 0.4)' }));
    });
  }

  // --- Etapa 2+3: anel de movimento 3D (Three.js preguiçoso) ---
  // Carrega só depois do conteúdo, pausa fora da tela, DPR limitado,
  // menos partículas no celular e fallback silencioso sem WebGL.
  const start3D = async () => {
    const canvas = document.getElementById('hero-3d');
    if (!canvas) return;
    try {
      const THREE = await import('three');
      const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
      camera.position.z = 9;

      const group = new THREE.Group();
      scene.add(group);

      // Anel orgânico principal (torus knot) em teal/lima
      const knot = new THREE.Mesh(
        new THREE.TorusKnotGeometry(2.15, 0.52, 180, 28),
        new THREE.MeshStandardMaterial({ color: 0x0e7c86, emissive: 0x0a4a52, roughness: 0.22, metalness: 0.55 })
      );
      knot.position.set(3.1, 0.4, 0);
      group.add(knot);

      // Anéis orbitais finos (assinatura autoral)
      const rings = [];
      [[3.4, 0x2dd4bf, 0.5], [4.05, 0xa3e635, 0.34], [4.7, 0x22c55e, 0.22]].forEach(([r, c, o], i) => {
        const ring = new THREE.Mesh(
          new THREE.TorusGeometry(r, 0.018, 8, 160),
          new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o })
        );
        ring.position.copy(knot.position);
        ring.rotation.set(1.1 + i * 0.35, 0.4 * i, 0.2 * i);
        group.add(ring); rings.push(ring);
      });

      // Partículas de energia
      const mobile = window.innerWidth < 768;
      const count = mobile ? 260 : 650;
      const pos = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        pos[i * 3] = (Math.random() - 0.5) * 16;
        pos[i * 3 + 1] = (Math.random() - 0.5) * 9;
        pos[i * 3 + 2] = (Math.random() - 0.5) * 5;
      }
      const pGeo = new THREE.BufferGeometry();
      pGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      const particles = new THREE.Points(pGeo, new THREE.PointsMaterial({ color: 0xa3e635, size: 0.045, transparent: true, opacity: 0.75 }));
      scene.add(particles);

      scene.add(new THREE.AmbientLight(0xffffff, 0.75));
      const key = new THREE.DirectionalLight(0x2dd4bf, 2.4); key.position.set(5, 6, 6); scene.add(key);
      const fill = new THREE.PointLight(0xa3e635, 18, 30); fill.position.set(-5, -3, 4); scene.add(fill);

      const resize = () => {
        const w = canvas.clientWidth, h = canvas.clientHeight;
        if (!w || !h) return;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        knot.position.x = w < 768 ? 1.7 : 3.1;
        knot.scale.setScalar(w < 768 ? 0.72 : 1);
        rings.forEach((r) => { r.position.x = knot.position.x; r.scale.setScalar(w < 768 ? 0.72 : 1); });
      };
      resize();
      window.addEventListener('resize', resize, { passive: true });

      let mx = 0, my = 0, visible = true;
      window.addEventListener('pointermove', (e) => {
        mx = (e.clientX / window.innerWidth - 0.5) * 2;
        my = (e.clientY / window.innerHeight - 0.5) * 2;
      }, { passive: true });
      new IntersectionObserver(([en]) => { visible = en.isIntersecting; }).observe(canvas);

      canvas.style.opacity = '1';
      const clock = new THREE.Clock();
      renderer.setAnimationLoop(() => {
        if (!visible || document.hidden) return;
        const t = clock.getElapsedTime();
        const scroll = Math.min(window.scrollY / Math.max(window.innerHeight, 1), 1);
        knot.rotation.set(t * 0.16 + my * 0.35, t * 0.22 + mx * 0.45, t * 0.07);
        knot.position.y = 0.4 + Math.sin(t * 0.8) * 0.16 + scroll * 1.6;
        rings.forEach((r, i) => { r.rotation.z = t * (0.08 + i * 0.045); r.rotation.x += 0.0016 * (i + 1); r.position.y = knot.position.y; });
        particles.rotation.y = t * 0.025;
        particles.position.y = scroll * 2.2;
        group.rotation.y += ((mx * 0.14) - group.rotation.y) * 0.04;
        group.rotation.x += ((-my * 0.1) - group.rotation.x) * 0.04;
        renderer.render(scene, camera);
      });
    } catch (e) {
      // Sem WebGL: hero segue bonito com gradientes e parallax.
      canvas.remove();
    }
  };
  if ('requestIdleCallback' in window) requestIdleCallback(start3D, { timeout: 1800 });
  else setTimeout(start3D, 900);

  // --- Avatar: olhar/cabeça seguem mouse ou toque (tracking leve) ---
  // Vale para o avatar da página (seção de fisioterapia).
  document.querySelectorAll('.avatar-track').forEach((avatarTrack) => {
    const card = avatarTrack.querySelector('.avatar-card');
    const head = avatarTrack.querySelector('.avatar-head');
    const eyes = avatarTrack.querySelector('.avatar-eyes');
    const img = avatarTrack.querySelector('.avatar-img');
    const badges = avatarTrack.querySelectorAll('.avatar-badge');
    const clamp = gsap.utils.clamp(-1, 1);
    gsap.set(card, { transformPerspective: 900 });
    const look = (cx, cy) => {
      const r = avatarTrack.getBoundingClientRect();
      // Direção a partir da cabeça do avatar: pescoço vira de verdade
      // (rotação perceptível a partir do pescoço), olhos acompanham —
      // amplitude contida para continuar natural, sem torcer.
      const x = clamp((cx - (r.left + r.width * 0.617)) / (window.innerWidth / 2.4));
      const y = clamp((cy - (r.top + r.height * 0.187)) / (window.innerHeight / 2.4));
      gsap.to(head, { x: x * 12.5, y: y * 7.5, rotation: x * 7.5, skewX: x * -2.6, scale: 1.045, duration: 0.65, ease: 'power3.out', overwrite: 'auto' });
      gsap.to(eyes, { x: x * 9.5, y: y * 5, rotation: x * 3.6, scale: 1.025, duration: 0.45, ease: 'power3.out', overwrite: 'auto' });
      gsap.to(card, { rotationY: x * 4, rotationX: -y * 3, duration: 0.8, ease: 'power3.out', overwrite: 'auto' });
      gsap.to(img, { x: x * -6, y: y * -5, scale: 1.04, duration: 0.8, ease: 'power3.out', overwrite: 'auto' });
      badges.forEach((b) => {
        const d = Number(b.dataset.depth) || 10;
        gsap.to(b, { x: x * d, y: y * d * 0.6, rotation: d > 12 ? -2 : 2, duration: 0.8, ease: 'power3.out', overwrite: 'auto' });
      });
    };
    window.addEventListener('pointermove', (e) => look(e.clientX, e.clientY), { passive: true });
    avatarTrack.addEventListener('pointerdown', (e) => look(e.clientX, e.clientY), { passive: true });
    // Dedo no celular: pescoço e olhos seguem o toque onde ele passar
    window.addEventListener('touchmove', (e) => {
      const t = e.touches[0];
      if (t) look(t.clientX, t.clientY);
    }, { passive: true });
    // Celular: sem mouse, o olhar acompanha a rolagem da seção
    if (!finePointer) {
      ScrollTrigger.create({
        trigger: avatarTrack,
        start: 'top bottom',
        end: 'bottom top',
        scrub: 0.6,
        onUpdate: (self) => {
          const y = self.progress * 2 - 1;
          gsap.to(head, { x: y * 6, y: y * 6, rotation: y * 4.5, skewX: y * -1.5, scale: 1.045, duration: 0.4, overwrite: 'auto' });
          gsap.to(eyes, { x: y * 5, y: y * 4, rotation: y * 2.2, scale: 1.025, duration: 0.4, overwrite: 'auto' });
        },
      });
    }
  });
}
