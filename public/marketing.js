/* ═══════════════════════════════════════════════
   SellMax — main.js  (Enhanced 3D Edition)
   Three.js hero · GSAP scroll · Counters · Tilt
═══════════════════════════════════════════════ */

/* ── THREE.JS HERO SCENE ─────────────────────── */
function initHeroScene() {
  const canvas = document.getElementById('hero-canvas');
  if (!canvas || typeof THREE === 'undefined') return;

  const W = () => window.innerWidth;
  const H = () => document.querySelector('.hero').offsetHeight || window.innerHeight;
  const isMobile = W() < 768;

  const scene    = new THREE.Scene();
  const camera   = new THREE.PerspectiveCamera(55, W() / H(), 0.1, 1000);
  camera.position.z = 30;

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setSize(W(), H());
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setClearColor(0x000000, 0);

  /* — Particles — */
  const COUNT = isMobile ? 80 : 220;
  const pGeo  = new THREE.BufferGeometry();
  const pPos  = new Float32Array(COUNT * 3);
  const pCol  = new Float32Array(COUNT * 3);

  for (let i = 0; i < COUNT; i++) {
    pPos[i*3]   = (Math.random() - 0.5) * 70;
    pPos[i*3+1] = (Math.random() - 0.5) * 45;
    pPos[i*3+2] = (Math.random() - 0.5) * 25;

    // Sky blue → cyan → teal gradient (vivid on white)
    const t = Math.random();
    const r2 = Math.random();
    if (r2 < 0.6) {
      // Sky blue range
      pCol[i*3]   = 0.012 + t * 0.08;
      pCol[i*3+1] = 0.45  + t * 0.25;
      pCol[i*3+2] = 0.72  + t * 0.22;
    } else if (r2 < 0.85) {
      // Blue range
      pCol[i*3]   = 0.08  + t * 0.15;
      pCol[i*3+1] = 0.35  + t * 0.20;
      pCol[i*3+2] = 0.85  + t * 0.15;
    } else {
      // Teal/accent range
      pCol[i*3]   = 0.02  + t * 0.05;
      pCol[i*3+1] = 0.65  + t * 0.20;
      pCol[i*3+2] = 0.60  + t * 0.20;
    }
  }
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  pGeo.setAttribute('color',    new THREE.BufferAttribute(pCol, 3));

  const pMat = new THREE.PointsMaterial({
    size: isMobile ? 0.22 : 0.15,
    vertexColors: true,
    transparent: true,
    opacity: 0.9,
    sizeAttenuation: true,
  });
  const points = new THREE.Points(pGeo, pMat);
  scene.add(points);

  /* — Connecting lines — */
  if (!isMobile) {
    const maxDist = 11;
    const linePts = [];
    for (let i = 0; i < COUNT; i++) {
      for (let j = i + 1; j < COUNT; j++) {
        const dx = pPos[i*3]   - pPos[j*3];
        const dy = pPos[i*3+1] - pPos[j*3+1];
        const dz = pPos[i*3+2] - pPos[j*3+2];
        if (dx*dx + dy*dy + dz*dz < maxDist * maxDist) {
          linePts.push(pPos[i*3], pPos[i*3+1], pPos[i*3+2]);
          linePts.push(pPos[j*3], pPos[j*3+1], pPos[j*3+2]);
        }
      }
    }
    const lGeo = new THREE.BufferGeometry();
    lGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(linePts), 3));
    const lMat = new THREE.LineBasicMaterial({ color: 0x0EA5E9, transparent: true, opacity: 0.22 });
    const lines = new THREE.LineSegments(lGeo, lMat);
    scene.add(lines);
    window._linesMesh = lines;
  }

  /* — Floating wireframe shapes — */
  const shapeConfigs = [
    { geo: new THREE.IcosahedronGeometry(2.6, 0), pos: [20,  6, -14], rx: 0.008, ry: 0.011, color: 0x0EA5E9, opacity: 0.25 },
    { geo: new THREE.OctahedronGeometry(2.0, 0),  pos: [-22, -5,  -8], rx: 0.012, ry: 0.006, color: 0x38BDF8, opacity: 0.20 },
    { geo: new THREE.TetrahedronGeometry(2.2, 0), pos: [ 14, -9, -18], rx: 0.005, ry: 0.014, color: 0x0284C7, opacity: 0.22 },
    { geo: new THREE.OctahedronGeometry(1.2, 0),  pos: [-12, 12, -10], rx: 0.014, ry: 0.009, color: 0x10B981, opacity: 0.18 },
    { geo: new THREE.IcosahedronGeometry(1.0, 0), pos: [ 24, -14, -6], rx: 0.007, ry: 0.016, color: 0x60A5FA, opacity: 0.20 },
  ];

  const shapes = shapeConfigs.map(({ geo, pos, rx, ry, color, opacity }) => {
    const mat  = new THREE.MeshBasicMaterial({ color, wireframe: true, transparent: true, opacity });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(...pos);
    mesh.userData = { rx, ry, basePos: [...pos], drift: Math.random() * Math.PI * 2 };
    scene.add(mesh);
    return mesh;
  });

  /* — Torus ring (decorative) — */
  if (!isMobile) {
    const ringGeo = new THREE.TorusGeometry(14, 0.08, 4, 80);
    const ringMat = new THREE.MeshBasicMaterial({ color: 0x0EA5E9, transparent: true, opacity: 0.06 });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = Math.PI / 3;
    ring.rotation.z = Math.PI / 6;
    scene.add(ring);

    const ring2Geo = new THREE.TorusGeometry(20, 0.05, 4, 100);
    const ring2Mat = new THREE.MeshBasicMaterial({ color: 0x38BDF8, transparent: true, opacity: 0.04 });
    const ring2 = new THREE.Mesh(ring2Geo, ring2Mat);
    ring2.rotation.x = -Math.PI / 4;
    ring2.rotation.y = Math.PI / 5;
    scene.add(ring2);
    window._rings = [ring, ring2];
  }

  /* — Mouse parallax — */
  const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  window.addEventListener('mousemove', e => {
    mouse.tx = (e.clientX / W() - 0.5) * 2;
    mouse.ty = -(e.clientY / H() - 0.5) * 2;
  });

  /* — Resize — */
  window.addEventListener('resize', () => {
    camera.aspect = W() / H();
    camera.updateProjectionMatrix();
    renderer.setSize(W(), H());
  });

  /* — Animation loop — */
  function animate() {
    requestAnimationFrame(animate);
    const t = Date.now() * 0.0005;

    // Gentle particle wave
    const pa = pGeo.attributes.position.array;
    for (let i = 0; i < COUNT; i++) {
      pa[i*3+1] += Math.sin(t * 0.9 + i * 0.4) * 0.003;
      pa[i*3]   += Math.cos(t * 0.6 + i * 0.25) * 0.001;
    }
    pGeo.attributes.position.needsUpdate = true;

    // Sync line mesh rotation with particles
    if (window._linesMesh) {
      window._linesMesh.rotation.y = points.rotation.y;
      window._linesMesh.rotation.x = points.rotation.x;
    }

    // Slow particle rotation
    points.rotation.y = t * 0.035;
    points.rotation.x = Math.sin(t * 0.3) * 0.05;

    // Shape rotation + orbital drift
    shapes.forEach((s, idx) => {
      s.rotation.x += s.userData.rx;
      s.rotation.y += s.userData.ry;
      // Subtle orbital float
      const d = s.userData.drift;
      s.position.y = s.userData.basePos[1] + Math.sin(t * 0.7 + d) * 1.5;
      s.position.x = s.userData.basePos[0] + Math.cos(t * 0.4 + d) * 1.0;
    });

    // Rotate torus rings
    if (window._rings) {
      window._rings[0].rotation.z += 0.003;
      window._rings[1].rotation.y += 0.002;
    }

    // Smooth camera parallax
    mouse.x += (mouse.tx - mouse.x) * 0.04;
    mouse.y += (mouse.ty - mouse.y) * 0.04;
    camera.position.x = mouse.x * 5;
    camera.position.y = mouse.y * 2.5;
    camera.lookAt(0, 0, 0);

    renderer.render(scene, camera);
  }
  animate();
}

/* ── SCROLL REVEAL ────────────────────────────── */
function initScrollReveal() {
  const reveals = document.querySelectorAll('.reveal');
  if (!reveals.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        const siblings = entry.target.parentElement.querySelectorAll('.reveal');
        let delay = 0;
        siblings.forEach((sib, idx) => { if (sib === entry.target) delay = idx * 80; });
        setTimeout(() => entry.target.classList.add('visible'), Math.min(delay, 400));
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  reveals.forEach(el => observer.observe(el));
}

/* ── COUNTER ANIMATION ───────────────────────── */
function initCounters() {
  const counters = document.querySelectorAll('.stat-num[data-target]');
  if (!counters.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el     = entry.target;
      const target = parseInt(el.dataset.target, 10);
      const dur    = 2000;
      const start  = performance.now();

      function step(now) {
        const progress = Math.min((now - start) / dur, 1);
        const ease = 1 - Math.pow(1 - progress, 3);
        const val  = Math.round(ease * target);
        el.textContent = val >= 1000 ? val.toLocaleString('en-IN') : val;
        if (progress < 1) requestAnimationFrame(step);
        else el.textContent = target >= 1000 ? target.toLocaleString('en-IN') : target;
      }
      requestAnimationFrame(step);
      observer.unobserve(el);
    });
  }, { threshold: 0.5 });

  counters.forEach(el => observer.observe(el));
}

/* ── VANILLA TILT ─────────────────────────────── */
function initTilt() {
  if (typeof VanillaTilt === 'undefined') return;
  const tiltEls = document.querySelectorAll('[data-tilt]');
  if (tiltEls.length) VanillaTilt.init(tiltEls);
}

/* ── REVENUE CALCULATOR ──────────────────────── */
function initCalculator() {
  const custSlider   = document.getElementById('custSlider');
  const aovSlider    = document.getElementById('aovSlider');
  const onlineSlider = document.getElementById('onlineSlider');
  if (!custSlider) return;

  const custVal   = document.getElementById('custVal');
  const aovVal    = document.getElementById('aovVal');
  const onlineVal = document.getElementById('onlineVal');
  const curRev    = document.getElementById('currentRevenue');
  const potRev    = document.getElementById('potentialRevenue');

  function fmt(n) {
    if (n >= 100000) return '₹' + (n/100000).toFixed(1) + 'L';
    if (n >= 1000)   return '₹' + (n/1000).toFixed(1) + 'K';
    return '₹' + n.toLocaleString('en-IN');
  }

  function update() {
    const cust   = parseInt(custSlider.value, 10);
    const aov    = parseInt(aovSlider.value, 10);
    const online = parseInt(onlineSlider.value, 10);

    custVal.textContent   = cust.toLocaleString('en-IN');
    aovVal.textContent    = '₹' + aov.toLocaleString('en-IN');
    onlineVal.textContent = online + '%';

    const current   = Math.round(cust * (online / 100) * aov);
    const potential = Math.round(cust * Math.min((online * 2) / 100, 0.9) * aov) - 2999;

    curRev.textContent = fmt(current);
    potRev.textContent = fmt(Math.max(potential, 0));
  }

  custSlider.addEventListener('input', update);
  aovSlider.addEventListener('input', update);
  onlineSlider.addEventListener('input', update);
  update();
}

/* ── FAQ ACCORDION ───────────────────────────── */
function initFAQ() {
  document.querySelectorAll('.faq-q').forEach(btn => {
    btn.addEventListener('click', () => {
      const item    = btn.parentElement;
      const isOpen  = item.classList.contains('open');
      document.querySelectorAll('.faq-item.open').forEach(el => el.classList.remove('open'));
      if (!isOpen) item.classList.add('open');
    });
  });
}

/* ── NAVBAR SCROLL ───────────────────────────── */
function initNavbar() {
  const navbar = document.getElementById('navbar');
  if (!navbar) return;
  const onScroll = () => navbar.classList.toggle('scrolled', window.scrollY > 40);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

/* ── MOBILE MENU ─────────────────────────────── */
function initMobileMenu() {
  const toggle    = document.getElementById('menuToggle');
  const navLinks  = document.getElementById('navLinks');
  if (!toggle || !navLinks) return;

  toggle.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('open');
    toggle.setAttribute('aria-expanded', isOpen);
    document.body.style.overflow = isOpen ? 'hidden' : '';
  });

  navLinks.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      navLinks.classList.remove('open');
      document.body.style.overflow = '';
    });
  });
}

/* ── HERO ENTRANCE ANIMATION ─────────────────── */
function initHeroAnimation() {
  const content = document.getElementById('heroContent');
  if (!content) return;
  const els = content.children;
  Array.from(els).forEach((el, i) => {
    el.style.opacity    = '0';
    el.style.transform  = 'translateY(32px)';
    el.style.transition = `opacity 0.75s ease ${i * 130}ms, transform 0.75s cubic-bezier(0.23,1,0.32,1) ${i * 130}ms`;
  });
  requestAnimationFrame(() => {
    setTimeout(() => {
      Array.from(els).forEach(el => {
        el.style.opacity   = '1';
        el.style.transform = 'translateY(0)';
      });
    }, 150);
  });
}

/* ── NOTIFICATION POP ANIMATION ─────────────── */
function initNotifPop() {
  const pop = document.getElementById('notifPop');
  if (!pop) return;
  pop.style.opacity   = '0';
  pop.style.transform = 'scale(0.8) translateY(10px) rotate(-2deg)';
  pop.style.transition = 'opacity 0.5s cubic-bezier(0.23,1,0.32,1), transform 0.5s cubic-bezier(0.23,1,0.32,1)';
  setTimeout(() => {
    pop.style.opacity   = '1';
    pop.style.transform = 'scale(1) translateY(0) rotate(-2deg)';
  }, 2200);
}

/* ── BOOT ────────────────────────────────────── */
function bootAll() {
  initNavbar();
  initMobileMenu();
  initHeroAnimation();
  initHeroScene();
  initScrollReveal();
  initCounters();
  initTilt();
  initCalculator();
  initFAQ();
  initNotifPop();
}
window.bootSellMax = bootAll;
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootAll);
} else {
  bootAll();
}
