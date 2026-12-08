/* Hanging ID badge: a verlet rope with distance constraints, and a card that
   swings from its end. three.js draws it; the physics is ~40 lines below.
   Desktop only, loaded on demand, so phones download none of this. */
import * as THREE from '../vendor/three.module.js';

const MOUNT = document.getElementById('lanyard');
if (MOUNT) init(MOUNT);

function init(mount) {
  const ACCENT = '#4A2BE8', PAPER = '#F2F4FD', INK = '#11132B', INK2 = '#5A5F7D';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- card face, drawn once to a canvas ---------- */
  function drawCard(photo) {
    const W = 620, H = 880, c = document.createElement('canvas');
    c.width = W; c.height = H;
    const g = c.getContext('2d');

    g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, W, H);
    g.fillStyle = ACCENT; g.fillRect(0, 0, W, 34);

    // arched portrait, echoing the site
    const px = 70, py = 92, pw = W - 140, ph = 420, r = pw / 2;
    g.save();
    g.beginPath();
    g.moveTo(px, py + ph - 18);
    g.lineTo(px, py + r);
    g.arc(px + r, py + r, r, Math.PI, 0);
    g.lineTo(px + pw, py + ph - 18);
    g.quadraticCurveTo(px + pw, py + ph, px + pw - 18, py + ph);
    g.lineTo(px + 18, py + ph);
    g.quadraticCurveTo(px, py + ph, px, py + ph - 18);
    g.closePath();
    g.clip();
    g.fillStyle = '#EEEBFE'; g.fillRect(px, py, pw, ph);
    if (photo) {
      const s = Math.max(pw / photo.width, ph / photo.height);
      const dw = photo.width * s, dh = photo.height * s;
      g.drawImage(photo, px + (pw - dw) / 2, py - dh * 0.04, dw, dh);
    }
    g.restore();

    g.textAlign = 'center';
    g.fillStyle = INK;
    g.font = '600 52px "Instrument Sans", system-ui, sans-serif';
    g.fillText('Yogesh Meka', W / 2, py + ph + 86);
    g.fillStyle = ACCENT;
    g.font = '600 30px "Instrument Sans", system-ui, sans-serif';
    g.fillText('Data Analyst', W / 2, py + ph + 134);
    g.fillStyle = INK2;
    g.font = '400 24px "Instrument Sans", system-ui, sans-serif';
    g.fillText('Dallas-Fort Worth, open to remote', W / 2, py + ph + 182);

    // a few bars, the way a real badge carries an identifier
    let bx = 150;
    g.fillStyle = INK;
    for (let i = 0; i < 34 && bx < W - 150; i++) {
      const bw = 2 + (i * 7 % 5);
      g.fillRect(bx, H - 86, bw, 34);
      bx += bw + 3 + (i * 3 % 4);
    }
    g.fillStyle = INK2;
    g.font = '400 19px "Instrument Sans", system-ui, sans-serif';
    g.fillText('yogeshmeka.vercel.app', W / 2, H - 28);

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    return tex;
  }

  function roundedCard(w, h, rad) {
    const s = new THREE.Shape();
    const x = -w / 2, y = -h / 2;
    s.moveTo(x + rad, y);
    s.lineTo(x + w - rad, y); s.quadraticCurveTo(x + w, y, x + w, y + rad);
    s.lineTo(x + w, y + h - rad); s.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
    s.lineTo(x + rad, y + h); s.quadraticCurveTo(x, y + h, x, y + h - rad);
    s.lineTo(x, y + rad); s.quadraticCurveTo(x, y, x + rad, y);
    const geo = new THREE.ShapeGeometry(s, 10);
    const pos = geo.getAttribute('position'), uv = geo.getAttribute('uv');
    for (let i = 0; i < pos.count; i++) uv.setXY(i, (pos.getX(i) - x) / w, (pos.getY(i) - y) / h);
    return geo;
  }

  /* ---------- scene ---------- */
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 100);
  camera.position.set(0, 0, 15.5);

  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'default' });
  renderer.setClearAlpha(0);
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  mount.appendChild(renderer.domElement);

  scene.add(new THREE.AmbientLight(0xffffff, 2.1));
  const key = new THREE.DirectionalLight(0xffffff, 1.5); key.position.set(2, 4, 6); scene.add(key);

  /* ---------- verlet rope ---------- */
  const N = 13, SEG = 0.245;
  const TOP = new THREE.Vector3(0, 3.25, 0);
  const pts = [], prev = [];
  for (let i = 0; i < N; i++) {
    pts.push(new THREE.Vector3(TOP.x, TOP.y - i * SEG, 0));
    prev.push(pts[i].clone());
  }
  const GRAV = new THREE.Vector3(0, -0.011, 0);
  const tmp = new THREE.Vector3();

  let t = 0;
  function step() {
    t += 1 / 60;
    const breeze = Math.sin(t * 0.78) * 0.00055 + Math.sin(t * 0.31) * 0.00032;
    for (let i = 1; i < N; i++) {
      tmp.copy(pts[i]).sub(prev[i]).multiplyScalar(0.988);
      prev[i].copy(pts[i]);
      pts[i].add(tmp).add(GRAV);
      if (!dragging) pts[i].x += breeze * i;
    }
    for (let k = 0; k < 18; k++) {
      pts[0].copy(TOP);
      for (let i = 0; i < N - 1; i++) {
        const a = pts[i], b = pts[i + 1];
        tmp.copy(b).sub(a);
        const d = tmp.length() || 1e-6;
        tmp.multiplyScalar((d - SEG) / d * 0.5);
        if (i > 0) a.add(tmp);
        else a.copy(TOP);
        if (!(dragging && i + 1 === N - 1)) b.sub(tmp);
      }
      if (dragging) pts[N - 1].copy(dragTarget);
    }
  }

  const ropeMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(ACCENT), roughness: .5, metalness: .1 });
  const ropeMesh = new THREE.Mesh(new THREE.BufferGeometry(), ropeMat);
  ropeMesh.frustumCulled = false;
  scene.add(ropeMesh);

  const clip = new THREE.Mesh(
    new THREE.CylinderGeometry(0.062, 0.062, 0.34, 14),
    new THREE.MeshStandardMaterial({ color: 0x9AA4A1, roughness: .35, metalness: .75 })
  );
  scene.add(clip);

  const CARD_W = 2.1, CARD_H = 3.0;
  const cardGeo = roundedCard(CARD_W, CARD_H, 0.13);
  const cardMat = new THREE.MeshBasicMaterial({ toneMapped: false, side: THREE.DoubleSide });
  const card = new THREE.Mesh(cardGeo, cardMat);
  scene.add(card);

  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => { cardMat.map = drawCard(img); cardMat.needsUpdate = true; };
  img.onerror = () => { cardMat.map = drawCard(null); cardMat.needsUpdate = true; };
  img.src = mount.dataset.photo || 'img/yogesh.webp';

  /* ---------- drag ---------- */
  let dragging = false;
  const dragTarget = new THREE.Vector3();
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);

  function toWorld(e) {
    const r = renderer.domElement.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    ray.ray.intersectPlane(plane, tmp);
    return tmp;
  }
  renderer.domElement.addEventListener('pointerdown', e => {
    const p = toWorld(e);
    if (p && p.distanceTo(card.position) < 2.0) {
      dragging = true;
      renderer.domElement.setPointerCapture(e.pointerId);
      document.body.style.userSelect = 'none';
      mount.classList.add('grabbing');
    }
  });
  renderer.domElement.addEventListener('pointermove', e => {
    if (!dragging) return;
    const p = toWorld(e);
    if (p) dragTarget.set(p.x, p.y, 0);
  });
  const stop = e => {
    if (!dragging) return;
    dragging = false;
    try { renderer.domElement.releasePointerCapture(e.pointerId); } catch (_) {}
    document.body.style.userSelect = '';
    mount.classList.remove('grabbing');
  };
  renderer.domElement.addEventListener('pointerup', stop);
  renderer.domElement.addEventListener('pointercancel', stop);

  /* ---------- frame ---------- */
  const curve = new THREE.CatmullRomCurve3(pts);
  curve.curveType = 'chordal';
  let swing = 0;

  function resize() {
    const w = mount.clientWidth, h = mount.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(mount);
  resize();

  // a small nudge on load so it is visibly alive
  pts[N - 1].x += 1.15;
  pts[N - 2].x += 0.6;

  let raf = 0, visible = true;
  new IntersectionObserver(es => { visible = es[0].isIntersecting; }, { threshold: 0 }).observe(mount);

  function frame() {
    raf = requestAnimationFrame(frame);
    if (!visible) return;
    if (!reduce) step();

    const old = ropeMesh.geometry;
    ropeMesh.geometry = new THREE.TubeGeometry(curve, 40, 0.026, 8, false);
    old.dispose();

    const end = pts[N - 1], before = pts[N - 2];
    const ang = Math.atan2(end.x - before.x, -(end.y - before.y));
    clip.position.copy(end);
    clip.rotation.z = ang;

    /* Hang the card along the rope direction and give it the rope's own angle,
       so the clip sits exactly on the card's top centre at every swing angle. */
    const drop = CARD_H / 2 + 0.18;
    card.position.set(end.x + Math.sin(ang) * drop, end.y - Math.cos(ang) * drop, 0);
    card.rotation.z = ang;
    swing += 0.012;
    card.rotation.y = reduce ? 0 : Math.sin(swing) * 0.22 + (end.x - TOP.x) * 0.12;

    renderer.render(scene, camera);
  }
  frame();

  addEventListener('pagehide', () => cancelAnimationFrame(raf));
}
