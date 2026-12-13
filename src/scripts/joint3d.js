// Elemento 3D discreto: articulação com órbitas de movimento.
// Three.js só carrega quando a seção se aproxima da tela; pausa fora dela,
// DPR limitado no celular e nada roda com prefers-reduced-motion
// (nesse caso fica o desenho estático em CSS).
const box = document.querySelector('[data-joint3d]');
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

if (box && !reduced) {
  let started = false;
  const io = new IntersectionObserver(
    (entries) => {
      if (!entries.some((e) => e.isIntersecting) || started) return;
      started = true;
      io.disconnect();
      start().catch(() => {}); // sem WebGL, o fallback CSS permanece
    },
    { rootMargin: '420px 0px' }
  );
  io.observe(box);
}

async function start() {
  const THREE = await import('three');
  const canvas = box.querySelector('canvas');
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  const mobile = matchMedia('(max-width: 767px)').matches;
  renderer.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1.4 : 1.8));

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 50);
  camera.position.set(0, 0.35, 6.4);
  camera.lookAt(0, 0, 0);

  scene.add(new THREE.AmbientLight(0xbfd9e8, 1.15));
  const key = new THREE.DirectionalLight(0xffffff, 2.4);
  key.position.set(3.5, 4, 5);
  scene.add(key);
  const rim = new THREE.PointLight(0xa3e635, 14, 14);
  rim.position.set(-3.4, -1.6, 2.6);
  scene.add(rim);
  const fill = new THREE.PointLight(0x2dd4bf, 10, 14);
  fill.position.set(3.2, -2.2, 2.2);
  scene.add(fill);

  const group = new THREE.Group();
  scene.add(group);

  // Núcleo: a articulação (esfera premium teal, brilho suave)
  const core = new THREE.Mesh(
    new THREE.SphereGeometry(0.82, 48, 48),
    new THREE.MeshPhysicalMaterial({
      color: 0x0e7c86, roughness: 0.22, metalness: 0.08,
      clearcoat: 0.85, clearcoatRoughness: 0.3,
      emissive: 0x06333a, emissiveIntensity: 0.55,
    })
  );
  group.add(core);

  // Brilho interno discreto atrás do núcleo
  const glow = new THREE.Mesh(
    new THREE.SphereGeometry(1.02, 32, 32),
    new THREE.MeshBasicMaterial({ color: 0x2dd4bf, transparent: true, opacity: 0.1 })
  );
  group.add(glow);

  // Órbitas: planos de movimento (mobilidade em todas as direções)
  const orbits = [];
  const ringDefs = [
    { r: 1.42, tube: 0.02, color: 0xa3e635, opacity: 0.95, rot: [Math.PI / 2.25, 0.25, 0], speed: 0.32 },
    { r: 1.58, tube: 0.014, color: 0x2dd4bf, opacity: 0.8, rot: [Math.PI / 1.75, -0.5, 0.45], speed: -0.22 },
    { r: 1.74, tube: 0.011, color: 0xffffff, opacity: 0.38, rot: [Math.PI / 2.6, 0.85, -0.35], speed: 0.15 },
  ];
  for (const def of ringDefs) {
    const pivot = new THREE.Group();
    pivot.rotation.set(...def.rot);
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(def.r, def.tube, 12, 140),
      new THREE.MeshBasicMaterial({ color: def.color, transparent: true, opacity: def.opacity })
    );
    ring.rotation.x = Math.PI / 2;
    pivot.add(ring);
    // Satélite que percorre a órbita
    const sat = new THREE.Mesh(
      new THREE.SphereGeometry(0.075, 20, 20),
      new THREE.MeshStandardMaterial({ color: def.color, roughness: 0.3, emissive: def.color, emissiveIntensity: 0.45 })
    );
    pivot.add(sat);
    group.add(pivot);
    orbits.push({ pivot, sat, r: def.r, speed: def.speed, phase: Math.random() * Math.PI * 2 });
  }

  // Partículas esparsas (profundidade, sem poluir)
  const count = mobile ? 70 : 130;
  const pos = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const v = new THREE.Vector3().randomDirection().multiplyScalar(2.15 + Math.random() * 0.9);
    pos.set([v.x, v.y, v.z], i * 3);
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const points = new THREE.Points(
    pGeo,
    new THREE.PointsMaterial({ color: 0x9fd8e8, size: 0.028, transparent: true, opacity: 0.55 })
  );
  group.add(points);

  const resize = () => {
    const s = box.clientWidth;
    renderer.setSize(s, s, false);
  };
  resize();
  addEventListener('resize', resize, { passive: true });

  // Inclinação suave seguindo o ponteiro (só desktop) e a rolagem
  let tx = 0, ty = 0, cx = 0, cy = 0;
  if (matchMedia('(pointer: fine)').matches) {
    box.addEventListener('pointermove', (e) => {
      const r = box.getBoundingClientRect();
      ty = ((e.clientX - r.left) / r.width - 0.5) * 0.55;
      tx = ((e.clientY - r.top) / r.height - 0.5) * 0.4;
    });
    box.addEventListener('pointerleave', () => { tx = 0; ty = 0; });
  }

  let visible = true;
  new IntersectionObserver((es) => { visible = es[0].isIntersecting; }).observe(box);

  const clock = new THREE.Clock();
  box.classList.add('is-live');
  renderer.setAnimationLoop(() => {
    if (!visible) return;
    const t = clock.getElapsedTime();
    cx += (tx - cx) * 0.045;
    cy += (ty - cy) * 0.045;
    group.rotation.x = cx + Math.sin(t * 0.35) * 0.06;
    group.rotation.y = cy + t * 0.14;
    core.position.y = Math.sin(t * 0.9) * 0.045;
    glow.position.y = core.position.y;
    for (const o of orbits) {
      const a = o.phase + t * o.speed * Math.PI;
      o.sat.position.set(Math.cos(a) * o.r, 0, Math.sin(a) * o.r);
    }
    points.rotation.y = -t * 0.03;
    renderer.render(scene, camera);
  });
}
