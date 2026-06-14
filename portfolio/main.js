/* ═══════════════════════════════════════════════════
   MIHIR KUMAR DAS — Portfolio JS
   Three.js 3D + GSAP Animations + Interactions
═══════════════════════════════════════════════════ */

// Progressive enhancement: the page must still load if CDN animation
// libraries are blocked or unavailable.
const hasGSAP = Boolean(window.gsap);
const hasScrollTrigger = Boolean(window.ScrollTrigger);
const hasTextPlugin = Boolean(window.TextPlugin);
const hasThree = Boolean(window.THREE);
const hasScrollMotion = hasGSAP && hasScrollTrigger;

document.body.classList.add('js-enabled');

if (hasGSAP) {
  const plugins = [hasScrollTrigger && ScrollTrigger, hasTextPlugin && TextPlugin].filter(Boolean);
  if (plugins.length) gsap.registerPlugin(...plugins);
}

/* ══════════════════════════════════
   1. LOADER
══════════════════════════════════ */
(function initLoader() {
  const bar   = document.getElementById('loaderBar');
  const text  = document.getElementById('loaderText');
  const loader= document.getElementById('loader');
  const msgs  = [
    'Booting AI Systems...',
    'Loading Neural Networks...',
    'Calibrating 3D Engine...',
    'Compiling Experience...',
    'Ready.'
  ];

  let pct = 0;
  let msgIdx = 0;

  const iv = setInterval(() => {
    pct += Math.random() * 18 + 4;
    if (pct > 100) pct = 100;
    bar.style.width = pct + '%';

    const newMsgIdx = Math.floor((pct / 100) * (msgs.length - 1));
    if (newMsgIdx !== msgIdx) {
      msgIdx = newMsgIdx;
      text.textContent = msgs[msgIdx];
    }

    if (pct >= 100) {
      clearInterval(iv);
      setTimeout(() => {
        const finishLoading = () => {
          loader.style.display = 'none';
          startAnimations();
        };

        if (hasGSAP) {
          gsap.to(loader, {
            opacity: 0, duration: 0.7, ease: 'power2.inOut',
            onComplete: finishLoading
          });
        } else {
          loader.style.opacity = '0';
          setTimeout(finishLoading, 300);
        }
      }, 400);
    }
  }, 80);
})();


/* ══════════════════════════════════
   2. CUSTOM CURSOR
══════════════════════════════════ */
(function initCursor() {
  const cur = document.getElementById('cursor');
  const fol = document.getElementById('cursorFollower');
  let mx = 0, my = 0, fx = 0, fy = 0;

  document.addEventListener('mousemove', e => {
    mx = e.clientX; my = e.clientY;
    cur.style.left = mx + 'px';
    cur.style.top  = my + 'px';
  });

  // follower lerp
  (function loop() {
    fx += (mx - fx) * 0.1;
    fy += (my - fy) * 0.1;
    fol.style.left = fx + 'px';
    fol.style.top  = fy + 'px';
    requestAnimationFrame(loop);
  })();

  document.querySelectorAll('a, button, .project-card, .skill-card, .tech-badge').forEach(el => {
    el.addEventListener('mouseenter', () => {
      cur.style.transform = 'translate(-50%,-50%) scale(2)';
      fol.style.transform = 'translate(-50%,-50%) scale(1.4)';
      fol.style.borderColor = 'rgba(168,85,247,0.8)';
    });
    el.addEventListener('mouseleave', () => {
      cur.style.transform = 'translate(-50%,-50%) scale(1)';
      fol.style.transform = 'translate(-50%,-50%) scale(1)';
      fol.style.borderColor = 'rgba(168,85,247,0.5)';
    });
  });
})();


/* ══════════════════════════════════
   3. NAV
══════════════════════════════════ */
(function initNav() {
  const nav    = document.getElementById('nav');
  const burger = document.getElementById('navBurger');
  const menu   = document.getElementById('mobileMenu');

  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 50);
  });

  burger.addEventListener('click', () => {
    menu.classList.toggle('open');
    const spans = burger.querySelectorAll('span');
    const open  = menu.classList.contains('open');
    spans[0].style.transform = open ? 'rotate(45deg) translate(5px,5px)' : '';
    spans[1].style.opacity   = open ? '0' : '1';
    spans[2].style.transform = open ? 'rotate(-45deg) translate(5px,-5px)' : '';
  });

  document.querySelectorAll('.mobile-link').forEach(l => {
    l.addEventListener('click', () => {
      menu.classList.remove('open');
      const spans = burger.querySelectorAll('span');
      spans.forEach(s => { s.style.transform=''; s.style.opacity=''; });
    });
  });
})();


/* ══════════════════════════════════
   4. HERO THREE.JS 3D
══════════════════════════════════ */
function initHeroCanvas() {
  if (!hasThree) return;
  const canvas = document.getElementById('heroCanvas');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;

  const scene  = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.set(0, 0, 5);

  // ── Particles field ──
  const particleCount = 2500;
  const positions = new Float32Array(particleCount * 3);
  const colors    = new Float32Array(particleCount * 3);
  const sizes     = new Float32Array(particleCount);

  const palette = [
    new THREE.Color('#a855f7'),
    new THREE.Color('#6366f1'),
    new THREE.Color('#22d3ee'),
    new THREE.Color('#ec4899'),
  ];

  for (let i = 0; i < particleCount; i++) {
    const i3 = i * 3;
    positions[i3]   = (Math.random() - 0.5) * 24;
    positions[i3+1] = (Math.random() - 0.5) * 24;
    positions[i3+2] = (Math.random() - 0.5) * 24;
    const c = palette[Math.floor(Math.random() * palette.length)];
    colors[i3]   = c.r;
    colors[i3+1] = c.g;
    colors[i3+2] = c.b;
    sizes[i] = Math.random() * 3 + 1;
  }

  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  pGeo.setAttribute('color',    new THREE.BufferAttribute(colors, 3));
  pGeo.setAttribute('size',     new THREE.BufferAttribute(sizes, 1));

  const pMat = new THREE.PointsMaterial({
    size: 0.06, vertexColors: true,
    transparent: true, opacity: 0.7,
    sizeAttenuation: true
  });
  const particles = new THREE.Points(pGeo, pMat);
  scene.add(particles);

  // ── Central icosahedron ──
  const icoGeo  = new THREE.IcosahedronGeometry(1.4, 1);
  const icoMat  = new THREE.MeshStandardMaterial({
    color: 0xa855f7,
    roughness: 0.1,
    metalness: 0.8,
    wireframe: false,
    transparent: true,
    opacity: 0.15,
    side: THREE.DoubleSide,
  });
  const ico = new THREE.Mesh(icoGeo, icoMat);
  ico.position.set(3, 0, 0);
  scene.add(ico);

  const icoWire = new THREE.Mesh(icoGeo, new THREE.MeshBasicMaterial({
    color: 0x8b5cf6, wireframe: true, transparent: true, opacity: 0.3
  }));
  icoWire.position.copy(ico.position);
  scene.add(icoWire);

  // ── Torus ring ──
  const torGeo = new THREE.TorusGeometry(1.0, 0.025, 12, 80);
  const torMat = new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.4 });
  const tor1   = new THREE.Mesh(torGeo, torMat);
  tor1.position.copy(ico.position);
  tor1.rotation.x = Math.PI / 3;
  scene.add(tor1);

  const tor2 = new THREE.Mesh(
    new THREE.TorusGeometry(1.4, 0.015, 12, 80),
    new THREE.MeshBasicMaterial({ color: 0xa855f7, transparent: true, opacity: 0.25 })
  );
  tor2.position.copy(ico.position);
  tor2.rotation.y = Math.PI / 4;
  scene.add(tor2);

  // ── Floating spheres ──
  const sphereMat = new THREE.MeshStandardMaterial({ color: 0x6366f1, roughness: 0.2, metalness: 0.9, transparent: true, opacity: 0.6 });
  const spheres = [];
  const sData = [
    { pos: [1.8, 1.5, -1], r: 0.22, speed: 0.7 },
    { pos: [4.5, -0.8, 0.5], r: 0.16, speed: 1.1 },
    { pos: [2.2, -1.8, -0.5], r: 0.28, speed: 0.5 },
    { pos: [-1, 0.5, -2], r: 0.12, speed: 1.4 },
  ];
  sData.forEach(d => {
    const m  = new THREE.Mesh(new THREE.SphereGeometry(d.r, 16, 16), sphereMat.clone());
    m.position.set(...d.pos);
    m.userData.baseY  = d.pos[1];
    m.userData.speed  = d.speed;
    scene.add(m);
    spheres.push(m);
  });

  // ── Lights ──
  scene.add(new THREE.AmbientLight(0xffffff, 0.3));
  const pLight1 = new THREE.PointLight(0xa855f7, 4, 12);
  pLight1.position.set(0, 2, 3);
  scene.add(pLight1);
  const pLight2 = new THREE.PointLight(0x22d3ee, 3, 12);
  pLight2.position.set(6, -2, 2);
  scene.add(pLight2);

  // ── Mouse interaction ──
  let targetX = 0, targetY = 0;
  let isDragging = false, prevMX = 0, prevMY = 0;
  let rotX = 0, rotY = 0;

  window.addEventListener('mousemove', e => {
    if (!isDragging) {
      targetX = (e.clientX / window.innerWidth  - 0.5) * 0.4;
      targetY = (e.clientY / window.innerHeight - 0.5) * 0.2;
    } else {
      rotY += (e.clientX - prevMX) * 0.005;
      rotX += (e.clientY - prevMY) * 0.005;
      prevMX = e.clientX; prevMY = e.clientY;
    }
  });
  canvas.addEventListener('mousedown', e => { isDragging = true; prevMX = e.clientX; prevMY = e.clientY; canvas.style.cursor = 'grabbing'; });
  window.addEventListener('mouseup',   () => { isDragging = false; canvas.style.cursor = 'default'; });

  // ── Animate ──
  const clock = new THREE.Clock();
  function tick() {
    const t = clock.getElapsedTime();

    particles.rotation.y = t * 0.02;
    particles.rotation.x = t * 0.008;

    ico.rotation.x = t * 0.3 + rotX;
    ico.rotation.y = t * 0.2 + rotY;
    icoWire.rotation.copy(ico.rotation);

    tor1.rotation.z = t * 0.5;
    tor2.rotation.x = t * 0.4;

    spheres.forEach(s => {
      s.position.y = s.userData.baseY + Math.sin(t * s.userData.speed) * 0.25;
      s.rotation.y += 0.01;
    });

    camera.position.x += (targetX * 1.5 - camera.position.x) * 0.05;
    camera.position.y += (-targetY * 1.0 - camera.position.y) * 0.05;
    camera.lookAt(0, 0, 0);

    pLight1.position.x = Math.sin(t * 0.5) * 4;
    pLight1.position.y = Math.cos(t * 0.3) * 3;
    pLight2.position.x = Math.cos(t * 0.4) * 5 + 2;

    renderer.render(scene, camera);
    requestAnimationFrame(tick);
  }
  tick();

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });
}


/* ══════════════════════════════════
   5. AVATAR CANVAS (About)
══════════════════════════════════ */
function initAvatarCanvas() {
  if (!hasThree) return;
  const canvas  = document.getElementById('avatarCanvas');
  if (!canvas) return;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(window.devicePixelRatio);
  renderer.setSize(280, 280);

  const scene  = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
  camera.position.z = 3.5;

  // Brain-like network of nodes
  const nodeCount = 60;
  const nodeMat   = new THREE.MeshBasicMaterial({ color: 0xa855f7 });
  const nodeGeo   = new THREE.SphereGeometry(0.04, 8, 8);
  const nodePositions = [];

  for (let i = 0; i < nodeCount; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi   = Math.acos(2 * Math.random() - 1);
    const r     = 0.6 + Math.random() * 0.8;
    const x = r * Math.sin(phi) * Math.cos(theta);
    const y = r * Math.sin(phi) * Math.sin(theta);
    const z = r * Math.cos(phi);
    nodePositions.push(new THREE.Vector3(x, y, z));
    const n = new THREE.Mesh(nodeGeo, nodeMat.clone());
    n.position.set(x, y, z);
    scene.add(n);
  }

  // Edges between nearby nodes
  const edgeMat = new THREE.LineBasicMaterial({ color: 0x6366f1, transparent: true, opacity: 0.2 });
  for (let i = 0; i < nodeCount; i++) {
    for (let j = i + 1; j < nodeCount; j++) {
      if (nodePositions[i].distanceTo(nodePositions[j]) < 0.65 && Math.random() > 0.4) {
        const geom = new THREE.BufferGeometry().setFromPoints([nodePositions[i], nodePositions[j]]);
        scene.add(new THREE.Line(geom, edgeMat));
      }
    }
  }

  // Central core glow sphere
  const coreMesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.35, 24, 24),
    new THREE.MeshStandardMaterial({ color: 0x7c3aed, roughness: 0.1, metalness: 0.9, transparent: true, opacity: 0.6 })
  );
  scene.add(coreMesh);

  scene.add(new THREE.AmbientLight(0xffffff, 0.5));
  const pl = new THREE.PointLight(0xa855f7, 4, 8);
  pl.position.set(2, 2, 2);
  scene.add(pl);

  const clock = new THREE.Clock();
  function tick() {
    const t = clock.getElapsedTime();
    scene.rotation.y = t * 0.3;
    scene.rotation.x = Math.sin(t * 0.2) * 0.2;
    coreMesh.material.opacity = 0.4 + Math.sin(t * 2) * 0.2;
    renderer.render(scene, camera);
    requestAnimationFrame(tick);
  }
  tick();
}


/* ══════════════════════════════════
   6. PROJECT CANVASES
══════════════════════════════════ */
function initProjectCanvases() {
  if (!hasThree) return;
  const configs = [
    { color1: 0xa855f7, color2: 0x22d3ee, type: 'wave' },
    { color1: 0xf59e0b, color2: 0x10b981, type: 'scatter' },
    { color1: 0x6366f1, color2: 0xec4899, type: 'grid' },
    { color1: 0xf43f5e, color2: 0x8b5cf6, type: 'helix' },
    { color1: 0xec4899, color2: 0x22d3ee, type: 'faceClone' },
    { color1: 0x22d3ee, color2: 0xa855f7, type: 'voice' },
  ];

  document.querySelectorAll('.proj-canvas').forEach((canvas, i) => {
    const cfg = configs[i % configs.length];
    canvas.width  = canvas.offsetWidth  || 600;
    canvas.height = canvas.offsetHeight || 240;

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(canvas.clientWidth || 600, 240);

    const scene  = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, (canvas.clientWidth || 600) / 240, 0.1, 100);
    camera.position.z = 4;

    const clock  = new THREE.Clock();
    const pCount = 600;
    const pos    = new Float32Array(pCount * 3);

    for (let j = 0; j < pCount; j++) {
      const j3 = j * 3;
      const t2 = (j / pCount) * Math.PI * 2;
      if (cfg.type === 'wave') {
        pos[j3] = (Math.random() - 0.5) * 8;
        pos[j3 + 1] = (Math.random() - 0.5) * 3;
        pos[j3 + 2] = (Math.random() - 0.5) * 3;
      } else if (cfg.type === 'scatter') {
        pos[j3] = Math.cos(t2) * (2 + Math.random());
        pos[j3 + 1] = Math.sin(t2) * (1 + Math.random());
        pos[j3 + 2] = (Math.random() - 0.5) * 2;
      } else if (cfg.type === 'grid') {
        pos[j3] = (Math.random() - 0.5) * 8;
        pos[j3 + 1] = (Math.random() - 0.5) * 4;
        pos[j3 + 2] = 0;
      } else if (cfg.type === 'helix') {
        const h = (j / pCount) * Math.PI * 8;
        pos[j3] = Math.cos(h) * 2;
        pos[j3 + 1] = (j / pCount) * 4 - 2;
        pos[j3 + 2] = Math.sin(h) * 2;
      } else if (cfg.type === 'clinical') {
        const ring = j % 3;
        const r = 0.9 + ring * 0.58 + Math.sin(j * 0.17) * 0.05;
        pos[j3] = Math.cos(t2 * 4 + ring) * r;
        pos[j3 + 1] = Math.sin(t2 * 4 + ring) * r * 0.58 + Math.sin(t2 * 12) * 0.18;
        pos[j3 + 2] = (Math.random() - 0.5) * 0.9;
      } else if (cfg.type === 'automl') {
        const cluster = j % 5;
        const angle = (cluster / 5) * Math.PI * 2;
        const cx = Math.cos(angle) * 2.2;
        const cy = Math.sin(angle) * 1.1;
        pos[j3] = cx + (Math.random() - 0.5) * 1.1;
        pos[j3 + 1] = cy + (Math.random() - 0.5) * 0.9;
        pos[j3 + 2] = (Math.random() - 0.5) * 1.8;
      } else if (cfg.type === 'voice') {
        const x = (j / pCount) * 7.6 - 3.8;
        const band = (j % 5) - 2;
        pos[j3] = x;
        pos[j3 + 1] = Math.sin(x * 3.4 + band) * (0.25 + Math.abs(band) * 0.18) + band * 0.22;
        pos[j3 + 2] = Math.cos(x * 1.7 + band) * 0.55;
      } else if (cfg.type === 'harvest') {
        const stem = j % 8;
        const h = (j / pCount) * 3.8 - 1.9;
        pos[j3] = (stem - 3.5) * 0.42 + Math.sin(h * 2 + stem) * 0.18;
        pos[j3 + 1] = h;
        pos[j3 + 2] = Math.cos(h * 2.4 + stem) * 0.45;
      } else if (cfg.type === 'faceClone') {
        const side = j % 2 === 0 ? -1 : 1;
        const r = 0.75 + Math.random() * 0.8;
        const a = t2 * 3;
        pos[j3] = side * 1.15 + Math.cos(a) * r * 0.48;
        pos[j3 + 1] = Math.sin(a) * r * 0.78;
        pos[j3 + 2] = side * 0.18 + Math.sin(a * 2) * 0.35;
      } else {
        const row = Math.floor(j / 26);
        const col = j % 26;
        const edge = row === 0 || row === 9 || col === 0 || col === 25 || (j % 37 < 2);
        pos[j3] = (col - 12.5) * 0.24 + (edge ? 0 : (Math.random() - 0.5) * 0.08);
        pos[j3 + 1] = (row - 4.5) * 0.24 + (edge ? 0 : (Math.random() - 0.5) * 0.08);
        pos[j3 + 2] = (Math.random() - 0.5) * 0.7;
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos.slice(), 3));

    const mat = new THREE.PointsMaterial({ color: cfg.color1, size: 0.06, transparent: true, opacity: 0.8 });
    const pts = new THREE.Points(geo, mat);
    scene.add(pts);

    // Second layer
    const pos2 = pos.slice();
    const geo2 = new THREE.BufferGeometry();
    geo2.setAttribute('position', new THREE.BufferAttribute(pos2, 3));
    const mat2 = new THREE.PointsMaterial({ color: cfg.color2, size: 0.04, transparent: true, opacity: 0.4 });
    const pts2 = new THREE.Points(geo2, mat2);
    scene.add(pts2);

    if (cfg.type === 'clinical') {
      const ringMat = new THREE.MeshBasicMaterial({ color: cfg.color2, wireframe: true, transparent: true, opacity: 0.28 });
      const ring = new THREE.Mesh(new THREE.TorusGeometry(1.55, 0.015, 8, 96), ringMat);
      ring.scale.y = 0.55;
      scene.add(ring);
      canvas._accentMesh = ring;
    } else if (cfg.type === 'automl') {
      const lineMat = new THREE.LineBasicMaterial({ color: cfg.color2, transparent: true, opacity: 0.24 });
      for (let k = 0; k < 5; k++) {
        const a = (k / 5) * Math.PI * 2;
        const b = ((k + 2) / 5) * Math.PI * 2;
        const line = new THREE.Line(
          new THREE.BufferGeometry().setFromPoints([
            new THREE.Vector3(Math.cos(a) * 2.2, Math.sin(a) * 1.1, 0),
            new THREE.Vector3(Math.cos(b) * 2.2, Math.sin(b) * 1.1, 0)
          ]),
          lineMat
        );
        scene.add(line);
      }
    } else if (cfg.type === 'faceDetect') {
      const boxMat = new THREE.LineBasicMaterial({ color: cfg.color2, transparent: true, opacity: 0.45 });
      const box = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(4.7, 1.8, 0.2)), boxMat);
      scene.add(box);
      canvas._accentMesh = box;
    }

    scene.add(new THREE.AmbientLight(0xffffff, 0.5));

    function tick() {
      const t = clock.getElapsedTime();
      if (['wave', 'scatter', 'grid', 'helix'].includes(cfg.type)) {
        pts.rotation.y = t * 0.15;
        pts.rotation.x = t * 0.08;
        pts2.rotation.y = -t * 0.1;
        pts2.rotation.z = t * 0.05;
      } else if (cfg.type === 'clinical') {
        pts.rotation.z = Math.sin(t * 0.7) * 0.08;
        pts.scale.setScalar(1 + Math.sin(t * 2.1) * 0.025);
        pts2.rotation.z = -t * 0.18;
        if (canvas._accentMesh) canvas._accentMesh.rotation.z = t * 0.35;
      } else if (cfg.type === 'automl') {
        pts.rotation.y = Math.sin(t * 0.4) * 0.45;
        pts2.rotation.z = -t * 0.12;
      } else if (cfg.type === 'voice') {
        pts.rotation.x = Math.sin(t * 0.55) * 0.18;
        pts.position.y = Math.sin(t * 1.4) * 0.08;
        pts2.rotation.y = t * 0.16;
      } else if (cfg.type === 'harvest') {
        pts.rotation.y = Math.sin(t * 0.45) * 0.25;
        pts.position.y = Math.sin(t * 0.9) * 0.08;
        pts2.rotation.z = Math.sin(t * 0.6) * 0.12;
      } else if (cfg.type === 'faceClone') {
        pts.rotation.y = Math.sin(t * 0.7) * 0.55;
        pts2.rotation.y = -pts.rotation.y;
        pts2.rotation.z = Math.sin(t * 1.1) * 0.08;
      } else {
        pts.rotation.z = Math.sin(t * 0.8) * 0.035;
        pts2.rotation.y = t * 0.22;
        if (canvas._accentMesh) {
          canvas._accentMesh.scale.x = 1 + Math.sin(t * 2) * 0.04;
          canvas._accentMesh.material.opacity = 0.32 + Math.sin(t * 3) * 0.12;
        }
      }
      renderer.render(scene, camera);
      requestAnimationFrame(tick);
    }
    tick();
  });
}


/* ══════════════════════════════════
   7. CONTACT CANVAS
══════════════════════════════════ */
function initContactCanvas() {
  if (!hasThree) return;
  const canvas   = document.getElementById('contactCanvas');
  if (!canvas) return;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, canvas.parentElement.offsetHeight || 800);

  const scene  = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, window.innerWidth / (canvas.parentElement.offsetHeight || 800), 0.1, 100);
  camera.position.z = 5;

  // Grid of connecting nodes
  const nodeCount = 80;
  const nodes = [];
  const nMat  = new THREE.MeshBasicMaterial({ color: 0x6366f1, transparent: true, opacity: 0.5 });

  for (let i = 0; i < nodeCount; i++) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 8), nMat.clone());
    m.position.set(
      (Math.random() - 0.5) * 16,
      (Math.random() - 0.5) * 10,
      (Math.random() - 0.5) * 6
    );
    m.userData.vel = new THREE.Vector3(
      (Math.random() - 0.5) * 0.005,
      (Math.random() - 0.5) * 0.005,
      0
    );
    nodes.push(m);
    scene.add(m);
  }

  // Dynamic edges
  const edgeMat = new THREE.LineBasicMaterial({ color: 0x4f46e5, transparent: true, opacity: 0.15 });
  const edges   = [];
  for (let i = 0; i < 120; i++) {
    const geo  = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]);
    const line = new THREE.Line(geo, edgeMat.clone());
    edges.push(line);
    scene.add(line);
  }

  scene.add(new THREE.AmbientLight(0xffffff, 0.2));

  const clock = new THREE.Clock();
  function tick() {
    clock.getElapsedTime();
    nodes.forEach(n => {
      n.position.add(n.userData.vel);
      if (Math.abs(n.position.x) > 8) n.userData.vel.x *= -1;
      if (Math.abs(n.position.y) > 5) n.userData.vel.y *= -1;
    });

    for (let i = 0; i < edges.length; i++) {
      const a = nodes[i % nodeCount];
      const b = nodes[(i + 7) % nodeCount];
      const d = a.position.distanceTo(b.position);
      if (d < 3.5) {
        const pts = [a.position.clone(), b.position.clone()];
        edges[i].geometry.setFromPoints(pts);
        edges[i].material.opacity = (1 - d / 3.5) * 0.2;
      } else {
        edges[i].material.opacity = 0;
      }
    }

    renderer.render(scene, camera);
    requestAnimationFrame(tick);
  }
  tick();
}


/* ══════════════════════════════════
   8. TYPEWRITER EFFECT
══════════════════════════════════ */
function initTypewriter() {
  const el    = document.getElementById('typewriterText');
  if (!el) return;
  const words = [
    'AI/ML Engineer',
    'Deep Learning Researcher',
    'Full-Stack Developer',
    'Computer Vision Specialist',
    'LLM Fine-tuner',
    'B.Tech CSE Student',
    'Open Source Contributor',
  ];
  let wordIdx = 0, charIdx = 0, deleting = false;

  function type() {
    const word = words[wordIdx];
    if (!deleting) {
      el.textContent = word.slice(0, charIdx + 1);
      charIdx++;
      if (charIdx === word.length) { deleting = true; setTimeout(type, 1800); return; }
    } else {
      el.textContent = word.slice(0, charIdx - 1);
      charIdx--;
      if (charIdx === 0) { deleting = false; wordIdx = (wordIdx + 1) % words.length; }
    }
    setTimeout(type, deleting ? 50 : 80);
  }
  type();
}


/* ══════════════════════════════════
   9. GSAP SCROLL ANIMATIONS
══════════════════════════════════ */
function initScrollAnimations() {
  if (!hasScrollMotion) {
    document.querySelectorAll('.title-word').forEach(el => {
      el.style.opacity = '1';
      el.style.transform = 'none';
    });
    document.querySelectorAll('.stat-num').forEach(el => {
      el.textContent = el.dataset.target || el.textContent;
    });
    document.querySelectorAll('.reveal-card').forEach(el => el.classList.add('visible'));
    document.querySelectorAll('.skill-fill').forEach(fill => {
      fill.style.width = (fill.dataset.w || 0) + '%';
    });
    return;
  }

  // Hero title words
  gsap.to('.title-word', {
    opacity: 1, y: 0,
    duration: 0.9, stagger: 0.12, ease: 'power3.out',
    delay: 0.3
  });

  // Hero sub elements
  gsap.from('.hero-badge', { opacity: 0, y: 20, duration: 0.7, ease: 'power2.out', delay: 0.2 });
  gsap.from('.hero-typewriter', { opacity: 0, y: 15, duration: 0.6, ease: 'power2.out', delay: 0.9 });
  gsap.from('.hero-subtitle',  { opacity: 0, y: 20, duration: 0.7, ease: 'power2.out', delay: 1.1 });
  gsap.from('.hero-actions',   { opacity: 0, y: 20, duration: 0.7, ease: 'power2.out', delay: 1.3 });
  gsap.from('.hero-stats',     { opacity: 0, y: 20, duration: 0.7, ease: 'power2.out', delay: 1.5 });
  gsap.from('.hero-scroll-hint',{ opacity: 0, duration: 1, delay: 2 });

  // Counter animation
  document.querySelectorAll('.stat-num').forEach(el => {
    const target = +el.dataset.target;
    gsap.to(el, {
      innerHTML: target, duration: 2, delay: 1.8,
      snap: { innerHTML: 1 }, ease: 'power2.out'
    });
  });

  // Reveal cards on scroll
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        setTimeout(() => entry.target.classList.add('visible'), i * 120);
      }
    });
  }, { threshold: 0.15 });

  document.querySelectorAll('.reveal-card').forEach(el => revealObserver.observe(el));

  // Skill bars
  const skillObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.querySelectorAll('.skill-fill').forEach(fill => {
          const w = fill.dataset.w;
          fill.style.width = w + '%';
        });
        skillObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.3 });

  document.querySelectorAll('.skill-card').forEach(el => skillObserver.observe(el));

  // Section titles
  gsap.utils.toArray('.section-title').forEach(el => {
    gsap.from(el, {
      scrollTrigger: { trigger: el, start: 'top 85%' },
      opacity: 0, y: 40, duration: 0.8, ease: 'power3.out'
    });
  });

  // About grid
  gsap.from('.about-visual', {
    scrollTrigger: { trigger: '.about-grid', start: 'top 80%' },
    opacity: 0, x: -60, duration: 1, ease: 'power3.out'
  });
  gsap.from('.about-content', {
    scrollTrigger: { trigger: '.about-grid', start: 'top 80%' },
    opacity: 0, x: 60, duration: 1, ease: 'power3.out'
  });

  // Marquee pause on hover
  const track = document.querySelector('.marquee-track');
  if (track) {
    track.parentElement.addEventListener('mouseenter', () => track.style.animationPlayState = 'paused');
    track.parentElement.addEventListener('mouseleave', () => track.style.animationPlayState = 'running');
  }
}


/* ══════════════════════════════════
   10. CONTACT FORM
══════════════════════════════════ */
function initContactForm() {
  const form = document.getElementById('contactForm');
  const btn  = document.getElementById('sendBtn');
  if (!form) return;

  form.addEventListener('submit', e => {
    e.preventDefault();
    const origText = btn.querySelector('.btn-text').textContent;
    btn.querySelector('.btn-text').textContent = 'Sending...';
    btn.disabled = true;

    setTimeout(() => {
      btn.querySelector('.btn-text').textContent = '✓ Message Sent!';
      btn.style.background = 'linear-gradient(135deg, #10b981, #059669)';
      setTimeout(() => {
        btn.querySelector('.btn-text').textContent = origText;
        btn.style.background = '';
        btn.disabled = false;
        form.reset();
      }, 3000);
    }, 1500);
  });

  // Floating label effect
  document.querySelectorAll('.form-group input, .form-group textarea, .form-group select').forEach(input => {
    input.addEventListener('focus', () => {
      input.parentElement.querySelector('label').style.color = '#a855f7';
    });
    input.addEventListener('blur', () => {
      input.parentElement.querySelector('label').style.color = '';
    });
  });
}


/* ══════════════════════════════════
   11. SMOOTH ANCHOR SCROLL
══════════════════════════════════ */
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const href = a.getAttribute('href');
      if (href === '#') return;
      const target = document.querySelector(href);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });
}


/* ══════════════════════════════════
   12. PARALLAX NAV GLOW
══════════════════════════════════ */
function initParallax() {
  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    document.querySelector('.hero-content').style.transform = `translateY(${y * 0.25}px)`;
    document.querySelector('.hero-content').style.opacity = Math.max(0, 1 - y / 600);
  });
}


/* ══════════════════════════════════
   13. PROJECT CARD TILT
══════════════════════════════════ */
function initCardTilt() {
  document.querySelectorAll('.project-card, .skill-card').forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const cx = rect.width  / 2;
      const cy = rect.height / 2;
      const rx = ((y - cy) / cy) * 6;
      const ry = ((x - cx) / cx) * -6;
      card.style.transform = `perspective(1000px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-6px)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });
}

function initFooterGlow() {
  const footer = document.querySelector('.footer');
  if (!footer) return;

  footer.addEventListener('pointermove', e => {
    const rect = footer.getBoundingClientRect();
    footer.style.setProperty('--footer-x', `${e.clientX - rect.left}px`);
    footer.style.setProperty('--footer-y', `${e.clientY - rect.top}px`);
  });
}


/* ══════════════════════════════════
   MAIN BOOT
══════════════════════════════════ */
function startAnimations() {
  initHeroCanvas();
  initAvatarCanvas();
  initTypewriter();
  initScrollAnimations();
  initContactForm();
  initSmoothScroll();
  initParallax();
  initCardTilt();
  initFooterGlow();

  // Project canvases — wait a bit for DOM layout
  setTimeout(() => {
    initProjectCanvases();
    initContactCanvas();
  }, 200);
}
