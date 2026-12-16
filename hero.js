// Fixtrace Console — home: a particle "X-ray" car built procedurally, split into the 8 repair systems.
// Scroll steps: scan -> x-ray -> exploded -> focus. Hover/click a system to see its (illustrative) data.
(() => {
const {SYS, R, TASKS, BI, BRANDS, agg, groupBy, L, nm, fh, fn, esc, $, $$, runSearch} = window.FX;
const NS = SYS.length, BODY = NS;
const H = {init: false, on: false, stage: 0, hover: -1, sel: -1, u: null, t0: 0, lastWheel: 0, wheelAcc: 0};
H.cur = {asm: 0, exp: 0, x: 0};

// ---------- procedural car (metres; x = forward, y = up, z = left/right) ----------
let rs = 20261216; const rnd = () => (rs = (Math.imul(rs, 1664525) + 1013904223) >>> 0) / 4294967296;
const P = [], E = [], S = [], RN = [], SC = [];
const ANCH = Array.from({length: NS}, () => [0, 0, 0]), EXP = {};
const SI = Object.fromEntries(SYS.map((s, i) => [s.id, i]));
function add(x, y, z, s, ex) { P.push(x, y, z); E.push(ex[0], ex[1], ex[2]); S.push(s); RN.push(rnd());
  const th = rnd() * 6.283, ph = Math.acos(2 * rnd() - 1), r = 5 + rnd() * 5; SC.push(r * Math.sin(ph) * Math.cos(th), .7 + r * Math.cos(ph) * .6, r * Math.sin(ph) * Math.sin(th)); }

const rbox = (px, py, pz, bx, by, bz, r) => { const qx = Math.abs(px) - bx + r, qy = Math.abs(py) - by + r, qz = Math.abs(pz) - bz + r; return Math.hypot(Math.max(qx, 0), Math.max(qy, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qy, qz), 0) - r; };
const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25; };
function sdf(x, y, z) {
  const ax = Math.abs(x), taper = 1 - .16 * Math.min(1, Math.max(0, (ax - 1.5) / .85)) ** 2, zf = z / taper;
  let lo = rbox(x, y - .6, zf, 2.3, .27, .9, .24);
  lo = Math.max(lo, (y + .12 * x - 1.02) / 1.007, (y - .05 * x - .96) / 1.001, (-y + .3 * x - .27) / 1.044, (-y - .32 * x - .37) / 1.05);
  const zs = zf * (1 + .5 * Math.max(0, y - .86));
  let ca = rbox(x + .45, y - 1.1, zs, 1.45, .3, .72, .22);
  ca = Math.max(ca, (y + .556 * x - 1.408) / 1.144, (y - .354 * x - 1.628) / 1.061, y - (1.39 - .07 * (x + .35) ** 2));
  let d = smin(lo, ca, .16);
  for (const wx of [1.38, -1.38]) d = Math.max(d, -(Math.hypot(x - wx, y - .34) - .42));
  return d;
}
function proj(x, y, z, fixX) {
  for (let i = 0; i < 7; i++) { const d = sdf(x, y, z), e = 1e-3, gx = fixX ? 0 : (sdf(x + e, y, z) - d) / e, gy = (sdf(x, y + e, z) - d) / e, gz = (sdf(x, y, z + e) - d) / e, g2 = gx * gx + gy * gy + gz * gz || 1;
    x -= d * gx / g2; y -= d * gy / g2; z -= d * gz / g2; }
  return [x, y, z, Math.abs(sdf(x, y, z))];
}
function buildBody(n) {
  let k = 0, guard = 0;
  while (k < n && guard++ < n * 20) {
    let x = (rnd() * 2 - 1) * 2.45, y = .15 + rnd() * 1.4, z = (rnd() * 2 - 1) * 1.0;
    const contour = rnd() < .42; if (contour) x = Math.round(x / .085) * .085;
    const [px, py, pz, err] = proj(x, y, z, contour);
    if (err > .004 || py < .2 || Math.abs(px) > 2.45) continue;
    add(px, py, pz, BODY, [px * .04, .45 + py * .05, pz * .12]); k++;
  }
}
// primitive samplers
const lerp3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
function line(a, b, n, s, ex, j = .006) { for (let i = 0; i < n; i++) { const p = lerp3(a, b, rnd()); add(p[0] + (rnd() - .5) * j, p[1] + (rnd() - .5) * j, p[2] + (rnd() - .5) * j, s, ex); } }
function tube(a, b, r, n, s, ex) { const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L0 = Math.hypot(...d), u = d.map(v => v / L0);
  const t0 = Math.abs(u[1]) < .9 ? [0, 1, 0] : [1, 0, 0], v1 = norm(cross(u, t0)), v2 = cross(u, v1);
  for (let i = 0; i < n; i++) { const t = rnd(), th = rnd() * 6.283, c = Math.cos(th) * r, sn = Math.sin(th) * r; add(a[0] + d[0] * t + v1[0] * c + v2[0] * sn, a[1] + d[1] * t + v1[1] * c + v2[1] * sn, a[2] + d[2] * t + v1[2] * c + v2[2] * sn, s, ex); } }
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = a => { const l = Math.hypot(...a) || 1; return a.map(v => v / l); };
function curve(pts, r, n, s, ex) { const segs = pts.length - 1; for (let i = 0; i < segs; i++) tube(pts[i], pts[i + 1], r, Math.ceil(n / segs), s, ex); }
function boxS(c, h, n, s, ex) { const A = [h[1] * h[2], h[0] * h[2], h[0] * h[1]], tot = A[0] + A[1] + A[2];
  for (let i = 0; i < n; i++) { let r = rnd() * tot, ax = r < A[0] ? 0 : r < A[0] + A[1] ? 1 : 2; const p = [(rnd() * 2 - 1) * h[0], (rnd() * 2 - 1) * h[1], (rnd() * 2 - 1) * h[2]]; p[ax] = (rnd() < .5 ? -1 : 1) * h[ax];
    if (rnd() < .35) { const o = (ax + 1 + (rnd() < .5 ? 0 : 1)) % 3; p[o] = (rnd() < .5 ? -1 : 1) * h[o]; } // emphasise edges
    add(c[0] + p[0], c[1] + p[1], c[2] + p[2], s, ex); } }
function disc(c, r0, r1, n, s, ex, zz = 0) { for (let i = 0; i < n; i++) { const th = rnd() * 6.283, r = Math.sqrt(r0 * r0 + rnd() * (r1 * r1 - r0 * r0)); add(c[0] + r * Math.cos(th), c[1] + r * Math.sin(th), c[2] + (rnd() - .5) * zz, s, ex); } }
function cylX(x0, x1, y, z, r0, r1, n, s, ex) { for (let i = 0; i < n; i++) { const t = rnd(), r = r0 + (r1 - r0) * t, th = rnd() * 6.283; add(x0 + (x1 - x0) * t, y + r * Math.cos(th), z + r * Math.sin(th), s, ex); } }

function buildSystems() {
  const W = SI.wheel, Bk = SI.brake, Su = SI.susp, En = SI.engine, Co = SI.cool, Dr = SI.drive, Ex = SI.exh, El = SI.elec;
  for (const wx of [1.38, -1.38]) for (const sz of [1, -1]) {
    const wz = sz * .79, cy = .34, front = wx > 0;
    // tyre + rim
    const exW = [0, 0, sz * .78];
    for (let i = 0; i < 3400; i++) { const th = rnd() * 6.283; let r, z;
      if (rnd() < .5) { r = .335 - (Math.sin(th * 70) > .55 ? .007 : 0); z = (rnd() - .5) * .22; } else { r = Math.sqrt(.23 * .23 + rnd() * (.335 * .335 - .23 * .23)); z = (rnd() < .5 ? -1 : 1) * (.11 - (r - .23) * .12); }
      add(wx + r * Math.cos(th), cy + r * Math.sin(th), wz + z, W, exW); }
    for (let i = 0; i < 900; i++) { const th = rnd() * 6.283, r = .19 + rnd() * .04; add(wx + r * Math.cos(th), cy + r * Math.sin(th), wz + sz * .085, W, exW); }
    for (let k = 0; k < 5; k++) { const a = k / 5 * 6.283 + .3; for (let i = 0; i < 160; i++) { const r = .05 + rnd() * .15, w = (rnd() - .5) * .035; add(wx + r * Math.cos(a) - w * Math.sin(a), cy + r * Math.sin(a) + w * Math.cos(a), wz + sz * .09, W, exW); } }
    // brake disc + caliper
    const exB = [0, 0, sz * .46], dz = wz - sz * .035;
    disc([wx, cy, dz], .075, .165, 1500, Bk, exB, .022);
    const ca = front ? 2.45 : .7, cc = [wx + .15 * Math.cos(ca), cy + .15 * Math.sin(ca), dz];
    boxS(cc, [.05, .05, .045], 650, Bk, exB);
    // suspension: coil spring, strut, lower arm
    const exS = [0, .3, sz * .2], sx = wx, sz0 = wz - sz * .24;
    for (let i = 0; i < 1500; i++) { const t = rnd(), th = t * 7 * 6.283, y = .5 + t * .36; add(sx + .068 * Math.cos(th), y + (rnd() - .5) * .006, sz0 + .068 * Math.sin(th), Su, exS); }
    tube([sx, .40, sz0], [sx, .98, sz0 + sz * .01], .022, 350, Su, exS);
    line([wx, .30, wz - sz * .12], [wx + .28, .27, sz * .22], 380, Su, exS);
    line([wx, .30, wz - sz * .12], [wx - .22, .27, sz * .22], 380, Su, exS);
    if (wz > 0) ANCH[W] = [wx, cy + .34, wz], ANCH[Bk] = [wx, cy, wz], ANCH[Su] = [sx, .9, sz0];
  }
  // steering rack + front anti-roll bar
  tube([1.22, .42, -.55], [1.22, .42, .55], .03, 900, Su, [0, .3, 0]);
  tube([1.62, .36, -.5], [1.62, .36, .5], .014, 500, Su, [0, .3, 0]);
  // engine block, head, cam covers, intake runners, pulleys
  const exE = [.25, .9, 0];
  boxS([1.35, .62, 0], [.38, .18, .30], 5200, En, exE);
  boxS([1.35, .87, 0], [.36, .07, .25], 2200, En, exE);
  for (let k = 0; k < 4; k++) disc([1.08 + k * .18, .95, .0], .0, .065, 300, En, exE, .01);
  for (let k = 0; k < 4; k++) curve([[1.08 + k * .18, .9, .22], [1.08 + k * .18, 1.0, .36], [1.18, 1.02, .46]], .022, 380, En, exE);
  for (const [y, z, r] of [[.72, .2, .07], [.5, 0, .09], [.62, -.18, .06]]) for (let i = 0; i < 380; i++) { const th = rnd() * 6.283; add(1.75 + (rnd() - .5) * .03, y + r * Math.cos(th), z + r * Math.sin(th), En, exE); }
  ANCH[En] = [1.35, .98, 0];
  // cooling: radiator core + tanks + hoses + reservoir
  const exC = [.75, .22, 0];
  for (let i = 0; i < 3600; i++) { const z = (rnd() * 2 - 1) * .6, y = .38 + rnd() * .4; const zz = Math.round(z / .03) * .03; add(1.98 + (rnd() - .5) * .03, y, rnd() < .7 ? zz : z, Co, exC); }
  boxS([1.98, .4, 0], [.03, .025, .62], 500, Co, exC); boxS([1.98, .8, 0], [.03, .025, .62], 500, Co, exC);
  curve([[1.98, .78, .45], [1.85, .86, .4], [1.65, .86, .18]], .028, 700, Co, exC);
  curve([[1.98, .42, -.45], [1.85, .38, -.35], [1.68, .46, -.12]], .028, 700, Co, exC);
  boxS([1.82, .86, .6], [.07, .06, .06], 400, Co, exC);
  ANCH[Co] = [1.98, .8, .45];
  // drivetrain: gearbox, axles, propshaft, rear diff, rear axles
  const exD = [0, -.4, 0];
  cylX(.45, .97, .5, 0, .14, .22, 3200, Dr, exD);
  for (const sz of [1, -1]) { tube([.9, .36, sz * .12], [1.38, .34, sz * .64], .028, 650, Dr, exD); tube([-1.38, .36, sz * .14], [-1.38, .34, sz * .64], .03, 600, Dr, exD); }
  tube([.45, .4, 0], [-1.22, .37, 0], .036, 1600, Dr, exD);
  for (let i = 0; i < 1300; i++) { const th = rnd() * 6.283, ph = Math.acos(2 * rnd() - 1), r = .13; add(-1.38 + r * Math.sin(ph) * Math.cos(th), .37 + r * Math.cos(ph) * .85, r * Math.sin(ph) * Math.sin(th), Dr, exD); }
  ANCH[Dr] = [.7, .5, .2];
  // exhaust: manifold, downpipe, cat, pipe, muffler, tip
  const exX = [0, -.62, -.12];
  curve([[1.45, .66, -.33], [1.4, .5, -.4], [1.2, .3, -.3], [.95, .26, -.25]], .03, 1100, Ex, exX);
  cylX(.55, .95, .26, -.25, .075, .075, 1400, Ex, exX);
  curve([[.55, .26, -.25], [-.4, .25, -.24], [-1.1, .27, -.28], [-1.58, .3, -.36]], .027, 2000, Ex, exX);
  boxS([-1.88, .3, -.36], [.26, .07, .17], 1800, Ex, exX);
  tube([-2.14, .3, -.46], [-2.36, .28, -.5], .03, 300, Ex, exX);
  ANCH[Ex] = [-1.88, .3, -.2];
  // electrical: battery, alternator, starter, harness runs
  const exL = [-.35, 1.0, -.75];
  boxS([1.66, .74, -.6], [.14, .1, .09], 1600, El, exL);
  cylX(1.62, 1.74, .58, .26, .065, .065, 500, El, exL);
  cylX(.98, 1.16, .45, -.3, .045, .045, 400, El, exL);
  for (const z of [-.55, .55]) curve([[1.9, .7, z], [1.2, .95, z * .95], [.6, .95, z * .9], [-.4, .7, z * .95], [-1.6, .72, z * .9], [-2.2, .82, z * .85]], .006, 1700, El, exL);
  curve([[1.66, .84, -.6], [1.4, 1.0, -.35], [.85, 1.02, 0], [.65, 1.0, .3]], .006, 600, El, exL);
  ANCH[El] = [1.66, .84, -.6];
  SYS.forEach((s, i) => EXP[i] = ({wheel: [0, 0, .78], brake: [0, 0, .46], susp: [0, .3, .2], engine: exE, cool: exC, drive: exD, exh: exX, elec: exL})[s.id]);
}

// ---------- shaders ----------
const VS = `
attribute vec3 aExp; attribute vec3 aSc; attribute float aSys; attribute float aRnd;
uniform float uT, uAsm, uExp, uX, uHov, uSel, uPix, uScan; uniform vec2 uMouse; uniform vec3 uCol[9];
varying vec3 vC; varying float vA;
void main(){
  float k = clamp(uAsm * 1.7 - aRnd * .7, 0., 1.); k = k * k * (3. - 2. * k);
  vec3 p = mix(aSc, position, k) + aExp * uExp;
  p += .0035 * vec3(sin(uT * 1.3 + aRnd * 40.), cos(uT * 1.1 + aRnd * 31.), sin(uT * .9 + aRnd * 23.));
  vec4 mv = modelViewMatrix * vec4(p, 1.);
  vec4 cp = projectionMatrix * mv;
  vec2 nd = cp.xy / cp.w - uMouse; float dl = length(nd * vec2(1.7, 1.));
  float push = smoothstep(.14, 0., dl) * .045;
  cp.xy += normalize(nd + 1e-5) * push * cp.w;
  gl_Position = cp;
  bool body = aSys > 7.5;
  int idx = int(aSys + .5);
  vec3 sc = vec3(0.);
  for (int i = 0; i < 9; i++) if (i == idx) sc = uCol[i];
  vec3 base = vec3(.58, .68, .80), ice = vec3(.78, .9, 1.), acc = vec3(0., .88, .54);
  vec3 c = body ? base : mix(base, ice, uX);
  float a = body ? mix(.30, .05, uX) : mix(.20, .75, uX);
  float act = (abs(aSys - uHov) < .5 || abs(aSys - uSel) < .5) ? 1. : 0.;
  float any = max(uHov, uSel) > -.5 ? 1. : 0.;
  if (any > .5) { if (act > .5) { c = acc * .42; a = .9; } else { a *= body ? .5 : .22; } }
  float sw = smoothstep(.07, 0., abs(p.x - uScan));
  c = mix(c, vec3(0., .88, .54), sw * .9); a += sw * .7;
  vC = c; vA = a * k;
  gl_PointSize = uPix * (.75 + aRnd * .7) * (body ? 1. : 1.25) * (1. + act * .35) * (9. / -mv.z);
}`;
const FS = `
precision mediump float; varying vec3 vC; varying float vA;
void main(){ vec2 q = gl_PointCoord - .5; float d = length(q); if (d > .5) discard; float s = smoothstep(.5, .05, d); gl_FragColor = vec4(vC * s * vA, 1.); }`;

// ---------- scene ----------
let R3, scene, cam, ctl, pts, pick = [];
function init() {
  buildBody(78000); buildSystems();
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('aExp', new THREE.Float32BufferAttribute(E, 3));
  g.setAttribute('aSc', new THREE.Float32BufferAttribute(SC, 3));
  g.setAttribute('aSys', new THREE.Float32BufferAttribute(S, 1));
  g.setAttribute('aRnd', new THREE.Float32BufferAttribute(RN, 1));
  const dpr = Math.min(devicePixelRatio || 1, 2);
  H.u = {uT: {value: 0}, uAsm: {value: 0}, uExp: {value: 0}, uX: {value: 0}, uHov: {value: -1}, uSel: {value: -1}, uPix: {value: 1.9 * dpr}, uScan: {value: -9}, uMouse: {value: new THREE.Vector2(9, 9)},
    uCol: {value: [...SYS.map(s => new THREE.Color(s.c)), new THREE.Color('#9fb4c8')].map(c => new THREE.Vector3(c.r, c.g, c.b))}};
  pts = new THREE.Points(g, new THREE.ShaderMaterial({uniforms: H.u, vertexShader: VS, fragmentShader: FS, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending}));
  pts.frustumCulled = false;
  scene = new THREE.Scene(); scene.add(pts);
  // floor: dot grid + ring
  const fl = []; for (let x = -7; x <= 7.001; x += .25) for (let z = -7; z <= 7.001; z += .25) { const r = Math.hypot(x, z); if (r < 7) fl.push(x, 0, z); }
  const fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.Float32BufferAttribute(fl, 3));
  scene.add(new THREE.Points(fg, new THREE.PointsMaterial({color: 0x2a3340, size: 1.6 * dpr, sizeAttenuation: false})));
  const ring = []; for (let i = 0; i < 720; i++) { const a = i / 720 * 6.283; ring.push(3.1 * Math.cos(a), .001, 3.1 * Math.sin(a)); }
  const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.Float32BufferAttribute(ring, 3));
  scene.add(new THREE.Points(rg, new THREE.PointsMaterial({color: 0x1f6f52, size: 1.5 * dpr, sizeAttenuation: false})));
  // pick set: subsample of system points
  for (let i = 0; i < S.length; i++) if (S[i] < BODY && i % 7 === 0) pick.push(i);
  const cv = $('#hx');
  R3 = new THREE.WebGLRenderer({canvas: cv, antialias: false, alpha: false, powerPreference: 'high-performance'});
  R3.setPixelRatio(dpr); R3.setClearColor(0x07080a, 1);
  cam = new THREE.PerspectiveCamera(28, 1, .1, 100);
  ctl = new THREE.OrbitControls(cam, cv); ctl.enableDamping = true; ctl.dampingFactor = .06; ctl.enablePan = false; ctl.enableZoom = false; ctl.rotateSpeed = .5;
  ctl.minPolarAngle = .6; ctl.maxPolarAngle = 1.52; ctl.autoRotate = true; ctl.autoRotateSpeed = .35;
  ctl.target.set(0, .62, 0); cam.position.set(7.4, 2.1, 5.4);
  H.tgt = new THREE.Vector3(0, .62, 0); H.dist = 10.6;
  cv.addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(); H.mx = e.clientX - r.left; H.my = e.clientY - r.top; H.u.uMouse.value.set(H.mx / r.width * 2 - 1, -(H.my / r.height * 2 - 1)); H.needPick = true; });
  cv.addEventListener('pointerleave', () => { H.u.uMouse.value.set(9, 9); setHover(-1); });
  cv.addEventListener('pointerdown', e => { H.down = [e.clientX, e.clientY]; });
  cv.addEventListener('pointerup', e => { if (!H.down || Math.hypot(e.clientX - H.down[0], e.clientY - H.down[1]) > 5) return; if (H.hover >= 0) select(H.hover); else if (H.sel >= 0) select(-1); });
  $('#v-home').addEventListener('wheel', e => { if (e.target.closest('#hxpanel')) return; e.preventDefault(); const now = performance.now(); if (now - H.lastWheel < 650) return; H.wheelAcc += e.deltaY; if (Math.abs(H.wheelAcc) > 40) { setStage(H.stage + Math.sign(H.wheelAcc)); H.lastWheel = now; H.wheelAcc = 0; } }, {passive: false});
  addEventListener('keydown', e => { if (!H.on || e.metaKey || e.ctrlKey || /INPUT|TEXTAREA/.test(document.activeElement.tagName)) return; if (e.key === 'ArrowDown' || e.key === 'PageDown' || e.key === ' ') { e.preventDefault(); setStage(H.stage + 1); } if (e.key === 'ArrowUp' || e.key === 'PageUp') { e.preventDefault(); setStage(H.stage - 1); } if (e.key === 'Escape' && H.sel >= 0) select(-1); });
  addEventListener('resize', size);
  H.init = true; H.t0 = performance.now(); size(); requestAnimationFrame(loop);
}
function size() { if (!R3) return; const cv = $('#hx'), w = cv.clientWidth, h = cv.clientHeight; R3.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); H.mob = w < 760; }

const V = new THREE.Vector3();
function scr(p, ex) { V.set(p[0] + ex[0] * H.cur.exp, p[1] + ex[1] * H.cur.exp, p[2] + ex[2] * H.cur.exp).project(cam); const cv = $('#hx'); return [(V.x + 1) / 2 * cv.clientWidth, (1 - V.y) / 2 * cv.clientHeight, V.z]; }
function doPick() {
  H.needPick = false; if (H.mx == null || H.cur.asm < .95) return; let best = -1, bd = 16 * 16;
  for (const i of pick) { const s = S[i], q = scr([P[3 * i], P[3 * i + 1], P[3 * i + 2]], [E[3 * i], E[3 * i + 1], E[3 * i + 2]]); const d = (q[0] - H.mx) ** 2 + (q[1] - H.my) ** 2; if (d < bd) { bd = d; best = s; } }
  setHover(best);
}
function setHover(i) { if (H.hover === i) return; H.hover = i; $('#hx').style.cursor = i >= 0 ? 'pointer' : 'grab'; $$('.hxlab').forEach(b => b.classList.toggle('hot', +b.dataset.s === i)); }

const ease = (c, t, k) => c + (t - c) * k;
function loop(now) {
  requestAnimationFrame(loop); if (!H.on) return;
  const t = (now - H.t0) / 1000, U = H.u;
  U.uT.value = t;
  const aT = Math.min(1, t / 2.6); H.cur.asm = aT;
  U.uAsm.value = aT < 1 ? aT * aT * (3 - 2 * aT) : 1;
  // laser scan sweeps during assembly, then every ~9 s on step 1
  const st = t < 3.2 ? t / 3.2 : ((t - 3.2) % 9) / 1.8; U.uScan.value = st <= 1 && (t < 3.2 || H.stage === 0) ? 2.6 - st * 5.2 : -9;
  const ex = H.stage >= 2 || H.sel >= 0 ? 1 : 0, xr = H.stage >= 1 || H.sel >= 0 ? 1 : 0;
  H.cur.exp = ease(H.cur.exp, ex, .055); H.cur.x = ease(H.cur.x, xr, .06);
  U.uExp.value = H.cur.exp; U.uX.value = H.cur.x;
  U.uHov.value = H.hover; U.uSel.value = H.sel;
  // camera framing
  ctl.target.lerp(H.tgt, .06);
  const off = cam.position.clone().sub(ctl.target), L0 = off.length(), want = H.dist * (H.mob ? 2.05 : 1); off.multiplyScalar((L0 + (want - L0) * .06) / L0); cam.position.copy(ctl.target).add(off);
  const cvw = $('#hx').clientWidth, cvh = $('#hx').clientHeight, voT = H.mob ? 0 : H.sel >= 0 ? .13 : H.stage === 0 ? -.11 : 0; H.vo = ease(H.vo == null ? voT : H.vo, voT, .05); cam.setViewOffset(cvw, cvh, H.vo * cvw, 0, cvw, cvh);
  ctl.autoRotate = H.sel < 0 && H.hover < 0; ctl.update();
  if (H.needPick) doPick();
  R3.render(scene, cam);
  labels();
  if ((now | 0) % 5 === 0) $('#hxframe').textContent = String(Math.floor(t * 30) % 10000).padStart(4, '0');
}

// ---------- overlay ----------
const ST = () => [['01', L('扫描', 'Scan')], ['02', L('透视', 'X-ray')], ['03', L('拆解', 'Explode')], ['04', L('聚焦', 'Focus')]];
function setStage(s) { s = Math.max(0, Math.min(2, s)); if (H.sel >= 0 && s < 3) select(-1, true); H.stage = s; H.dist = s === 2 ? 11.2 : s === 0 ? 10.6 : 9.4; H.tgt.set(0, s === 2 ? .85 : .62, 0); rail(); $('#v-home').dataset.stage = s; }
function rail() { const cur = H.sel >= 0 ? 3 : H.stage; $('#hxsteps').innerHTML = ST().map(([n, t], i) => `<li class="${i === cur ? 'on' : ''}${i < cur ? ' done' : ''}"${i < 3 ? ` data-st="${i}"` : ''}><span class="mono">${n}</span>${esc(t)}</li>`).join(''); }
const sysStat = id => { const a = agg(x => x.sys === id), br = groupBy(x => x.sys === id, x => x.b); return {h: a.h, n: a.n, br}; };
function labels() {
  const box = $('#hxlabels'); if (!box._built) { box._built = true; box.innerHTML = SYS.map((s, i) => `<button class="hxlab" data-s="${i}"><i></i><span class="mono">0${i + 1}</span><b>${esc(nm(s))}</b><em class="mono">${fh(sysStat(s.id).h)} h</em></button>`).join('');
    box.onmouseover = e => { const b = e.target.closest('.hxlab'); if (b) setHover(+b.dataset.s); }; box.onmouseout = e => { if (e.target.closest('.hxlab')) setHover(-1); };
    box.onclick = e => { const b = e.target.closest('.hxlab'); if (b) select(+b.dataset.s); }; }
  const vis = H.cur.exp, cv = $('#hx'), W = cv.clientWidth, lines = [], o = H.sel >= 0 ? 0 : vis;
  const L2 = $$('.hxlab').map(b => { const i = +b.dataset.s, [x, y] = scr(ANCH[i], EXP[i]), right = x > W * .5; return {b, i, x, y, right, ly: y - 30}; });
  for (const side of [true, false]) { const g = L2.filter(q => q.right === side).sort((p, q) => p.ly - q.ly); for (let k = 1; k < g.length; k++) if (g[k].ly - g[k - 1].ly < 34) g[k].ly = g[k - 1].ly + 34; }
  for (const q of L2) { const dx = q.right ? 46 : -46, lx = q.x + dx;
    q.b.style.transform = `translate(${lx}px,${q.ly}px) translate(${q.right ? '0' : '-100%'},-50%)`; q.b.style.opacity = o; q.b.style.pointerEvents = o > .5 ? 'auto' : 'none';
    const hot = q.i === H.hover, col = hot ? '#00E08A' : '#9fb4c8';
    if (o > .02) lines.push(`<path d="M${q.x.toFixed(1)} ${q.y.toFixed(1)}L${(q.x + dx * .45).toFixed(1)} ${q.ly.toFixed(1)}L${lx.toFixed(1)} ${q.ly.toFixed(1)}" stroke="${col}" stroke-opacity="${(o * (hot ? .95 : .35)).toFixed(2)}"/><circle cx="${q.x.toFixed(1)}" cy="${q.y.toFixed(1)}" r="${hot ? 3.5 : 2.2}" fill="${col}" fill-opacity="${o.toFixed(2)}"/>`); }
  $('#hxl').innerHTML = lines.join('');
}
function select(i, quiet) {
  H.sel = i; rail();
  const pn = $('#hxpanel');
  if (i < 0) { pn.classList.remove('on'); H.dist = H.stage === 2 ? 11.2 : H.stage === 0 ? 10.6 : 9.4; H.tgt.set(0, H.stage === 2 ? .85 : .62, 0); $('#v-home').classList.remove('focus'); return; }
  const s = SYS[i], a = ANCH[i], e = EXP[i]; H.tgt.set(a[0] + e[0] * .9, a[1] + e[1] * .9, a[2] * .5 + e[2] * .5); H.dist = 7.6;
  $('#v-home').classList.add('focus');
  const st = sysStat(s.id), tk = [...groupBy(x => x.sys === s.id, x => x.ti)].sort((p, q) => q[1].h - p[1].h), mx = tk[0]?.[1].h || 1;
  const br = [...st.br].sort((p, q) => q[1].h - p[1].h).slice(0, 6), bmx = br[0]?.[1].h || 1;
  pn.innerHTML = `<div class="hxp-top"><span class="mono">SYSTEM 0${i + 1} / 0${NS}</span><button class="x" aria-label="${L('关闭', 'Close')}">×</button></div>
    <h2 style="--c:#00E08A">${esc(nm(s))}</h2>
    <div class="hxp-k"><div><b class="mono">${fh(st.h)}</b><span>${L('小时', 'hours')}</span></div><div><b class="mono">${fn(st.n)}</b><span>${L('片段', 'clips')}</span></div><div><b class="mono">${st.br.size}</b><span>${L('品牌', 'brands')}</span></div></div>
    <p class="hxp-note"><span class="demo">${L('示意', 'Illustrative')}</span> ${L('目录数字是演示用的生成数据。', 'Catalog figures are generated for the demo.')}</p>
    <h4>${L('作业', 'Tasks')}</h4>${tk.map(([ti, v]) => `<button class="hxp-r" data-ti="${ti}"><span>${esc(nm(TASKS[ti]))}</span><i><u style="width:${v.h / mx * 100}%;background:#00E08A"></u></i><em class="mono">${fh(v.h)} h</em></button>`).join('')}
    <h4>${L('品牌', 'Brands')}</h4>${br.map(([b, v]) => `<button class="hxp-r" data-b="${b}"><span>${esc(nm(BI[b]))}</span><i><u style="width:${v.h / bmx * 100}%"></u></i><em class="mono">${fh(v.h)} h</em></button>`).join('')}
    <div class="hxp-go"><button class="kbtn pri" data-go="s">${L('检索这个系统的片段', 'Search clips for this system')} →</button></div><h4>${L('标准步骤', 'Standard steps')}</h4><ol class="hxp-steps">${s.steps.map(x => `<li>${esc(L(x[0], x[1]))}</li>`).join('')}</ol>`;
  pn.querySelector('.x').onclick = () => select(-1);
  pn.querySelectorAll('[data-ti]').forEach(b => b.onclick = () => runSearch({sys: s.id, task: +b.dataset.ti}));
  pn.querySelectorAll('[data-b]').forEach(b => b.onclick = () => runSearch({sys: s.id, b: b.dataset.b}));
  pn.querySelector('[data-go="s"]').onclick = () => runSearch({sys: s.id});
  pn.classList.add('on'); pn.scrollTop = 0;
}
function texts() {
  const all = agg(() => true), gens = new Set(R.filter(x => x.h).map(x => x.b + x.g)).size;
  $('#hxt').innerHTML = `<div class="hx-k mono">FIXTRACE / REPAIR ATLAS</div>
    <h1>${L('每一颗螺栓，<br>都有数据。', 'Every bolt,<br>on the record.')}</h1>
    <p>${L('汽车机械维修的具身数据。头部多目、双腕相机、双手 21 点、全身动捕、扭矩和音频，同一时钟采集。', 'Embodied data from real mechanical repair. Head stereo, wrist cams, 21-point hands, full-body mocap, torque and audio on one clock.')}</p>
    <div class="hx-s mono"><span><b>${fh(all.h)}</b> h</span><span><b>${fn(all.n)}</b> ${L('片段', 'clips')}</span><span><b>${BRANDS.length}</b> ${L('品牌', 'brands')}</span><span><b>${gens}</b> ${L('代车型', 'model gens')}</span><span class="demo">${L('示意', 'Illustrative')}</span></div>
    <div class="hx-cta"><button class="kbtn pri" id="hxgo">${L('拆开看看', 'Take it apart')} ↓</button><a class="kbtn" href="#/browse">${L('按品牌浏览', 'Browse by brand')}</a><a class="kbtn" href="#/episode">▶ ${L('真实样例片段', 'Real sample episode')}</a></div>`;
  $('#hxgo').onclick = () => setStage(2);
  $('#hxhint').textContent = L('滚动切换 · 拖拽旋转 · 点击系统查看数据', 'Scroll to step · drag to orbit · click a system');
  const lb = $('#hxlabels'); lb._built = false; rail();
  $('#hxsteps').onclick = e => { const li = e.target.closest('[data-st]'); if (li) setStage(+li.dataset.st); };
  if (H.sel >= 0) select(H.sel);
}
window.heroEnter = () => { document.body.classList.add('home'); H.on = true; if (!H.init) init(); else size(); texts(); setStage(H.stage); };
window.heroLeave = () => { document.body.classList.remove('home'); H.on = false; };
if (!location.hash || location.hash === '#/' || location.hash === '#') heroEnter();
})();
