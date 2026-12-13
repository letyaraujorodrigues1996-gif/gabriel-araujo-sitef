// Site 3 — primeira parte do Site 1: anel de movimento 3D circulando atrás da foto.
// Extraído do fluid.js do Site 1, sem as animações do restante daquela página.
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
if (!reduced) {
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
}
