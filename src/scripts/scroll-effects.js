// Efeitos de rolagem com GSAP ScrollTrigger (skill gsap_scrolltrigger,
// GreenSock oficial adaptada). Revisão estreita sobre o Site 3 aprovado:
// 1) pin curto antes×hoje (só desktop), 2) clip-path nas figuras dos cards,
// 3) linha do processo desenhando no scrub, 4) contadores nos preços reais.
// Travas: reduced-motion desliga, sem JS conteúdo visível, CTA nunca espera,
// celular sem pin. Marquee já existia — não duplicar.
const root = document.documentElement;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

if (!reduced && root.classList.contains('js-anim')) {
  Promise.all([import('gsap'), import('gsap/ScrollTrigger')])
    .then(([{ default: gsap }, { ScrollTrigger }]) => {
      gsap.registerPlugin(ScrollTrigger);
      root.classList.add('gsap-on');
      window.__scrollTriggerUpdate = ScrollTrigger.update;
      if (window.__lenis) window.__lenis.on('scroll', ScrollTrigger.update);

      const mm = gsap.matchMedia();

      // 1) Antes × hoje: pin curto só no desktop; cards entram dos lados
      //    e os itens acendem em sequência conforme a rolagem (scrub).
      mm.add('(min-width: 768px) and (pointer: fine)', () => {
        const wrap = document.querySelector('.antes-hoje');
        if (!wrap) return;
        const tl = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            trigger: wrap,
            start: 'center 58%',
            end: '+=42%',
            pin: true,
            pinSpacing: true,
            scrub: 0.6,
            anticipatePin: 1,
          },
        });
        tl.fromTo('.card-antes', { x: -56, opacity: 0.25 }, { x: 0, opacity: 1, duration: 0.45 }, 0)
          .fromTo('.card-hoje', { x: 56, opacity: 0.25 }, { x: 0, opacity: 1, duration: 0.45 }, 0.08)
          .fromTo(
            '.antes-hoje li',
            { opacity: 0.25, y: 14 },
            { opacity: 1, y: 0, duration: 0.3, stagger: 0.09 },
            0.25
          );
      });

      // 2) Figuras dos cards (condições + benefícios): máscara clip-path
      //    abre e a imagem assenta, amarrado à rolagem (scrub).
      gsap.utils.toArray('.condicao-fig').forEach((fig) => {
        const img = fig.querySelector('img');
        const tl = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            trigger: fig,
            start: 'top 96%',
            end: 'top 52%',
            scrub: 0.5,
          },
        });
        tl.fromTo(
          fig,
          { clipPath: 'inset(0% 0% 88% 0% round 1.75rem)' },
          { clipPath: 'inset(0% 0% 0% 0% round 1.75rem)', duration: 1 },
          0
        );
        if (img)
          tl.fromTo(img, { scale: 1.18 }, { scale: 1.02, duration: 1 }, 0);
      });

      // 3) Processo (Cap. 02): linha desenha no scrub e cada passo acende
      //    na sequência — conecta avaliação → evolução.
      const lista = document.querySelector('.processo-lista');
      const barra = document.querySelector('.processo-progress span');
      if (lista && barra) {
        const passos = gsap.utils.toArray('.processo-step');
        const tl = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            trigger: lista,
            start: 'top 78%',
            end: 'bottom 45%',
            scrub: 0.5,
          },
        });
        tl.fromTo(
          barra,
          { scaleX: 0, scaleY: 0 },
          { scaleX: 1, scaleY: 1, duration: 1 },
          0
        );
        passos.forEach((passo, i) => {
          const numero = passo.querySelector('p');
          const chip = passo.querySelector('.icone-chip');
          const at = i / passos.length;
          if (numero)
            tl.fromTo(
              numero,
              { color: 'rgba(255,255,255,.15)' },
              { color: 'rgba(163,230,53,.55)', duration: 0.18 },
              at
            );
          if (chip)
            tl.fromTo(
              chip,
              { scale: 0.82, opacity: 0.55 },
              { scale: 1, opacity: 1, duration: 0.18 },
              at
            );
        });
      }

      // 4) Contadores: só número real (preços do Pilates), uma vez,
      //    sem atrasar o botão — o valor final já está no HTML.
      gsap.utils.toArray('[data-count]').forEach((el) => {
        const alvo = Number(el.dataset.count);
        if (!Number.isFinite(alvo)) return;
        const obj = { v: 0 };
        gsap.to(obj, {
          v: alvo,
          duration: 1.1,
          ease: 'power2.out',
          scrollTrigger: { trigger: el, start: 'top 88%', once: true },
          onUpdate: () => {
            el.textContent = String(Math.round(obj.v));
          },
          onComplete: () => {
            el.textContent = String(alvo);
          },
        });
      });

      // Layout pode mudar com imagens/fonte: recalcula posições.
      addEventListener('load', () => ScrollTrigger.refresh(), { once: true });
    })
    .catch(() => {
      root.classList.remove('gsap-on'); // sem GSAP, reveals atuais cobrem
    });
}
