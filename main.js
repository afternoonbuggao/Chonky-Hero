/* แมวลุงเหินเวหา: flight, missions, camera and interface. */
'use strict';
const $ = id => document.getElementById(id), snd = new Sound();
const KITS = ['#f2923a', '#e9e4dc', '#4a4650', '#d9b27a'];
const RANKS = [0, 6000, 18000, 45000, 95000, 180000];
let ren, pipe, scene, cam, city, cat, cape, sparks, trails, strk, fish, rings, drones, bubbles, beam, wave, kits = [], shRT, shCam, shScene;
const S = { mode: 'title', t: 0, time: 60, score: 0, combo: 0, comboT: 0, fuel: .6, meow: .5, saved: 0, near: 0, yaw: 0, pitch: 0, roll: 0, speed: 30, boost: 0, hurt: 0, spin: 0, fishN: 0, wave: -1, best: 0, bestCombo: 0, vel: new THREE.Vector3(), knock: new THREE.Vector3(), tut: 0 };
const inp = { x: 0, y: 0, alt: 0, boost: false, key: {} };
const P = new THREE.Vector3(), fwd = new THREE.Vector3(0, 0, 1), v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), camP = new THREE.Vector3(), camL = new THREE.Vector3();
let items = [], drs = [], target = null, followers = [], hist = [], routeN = 0;
try { S.best = +localStorage.getItem('uncle-cat-best') || 0; } catch (e) { }

async function boot() {
  const bar = p => { $('bar').style.width = p + '%'; return new Promise(r => setTimeout(r, 20)); }; await bar(8);
  try { ren = new THREE.WebGLRenderer({ canvas: $('c'), antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: !!window.TEST }); if (!ren.capabilities.isWebGL2) throw 0; } catch (e) { $('load').classList.add('err'); $('loadt').textContent = tx.noGl; return; }
  ren.autoClear = true; ren.setPixelRatio(1); pipe = new Pipeline(ren); scene = new THREE.Scene(); cam = new THREE.PerspectiveCamera(64, 1, .25, 2200);
  const img = new Image(); img.src = SKYJPG; await img.decode(); const st = new THREE.Texture(img); st.wrapS = THREE.RepeatWrapping; st.minFilter = THREE.LinearMipmapLinearFilter; st.magFilter = THREE.LinearFilter; st.generateMipmaps = true; st.needsUpdate = true; U.uSky.value = st; U.uNoise.value = noiseTexture(); await bar(25);
  scene.add(skyMesh()); city = buildCity(scene); await bar(62);
  cat = new Cat({ hero: 1, scale: 1.55, shells: 16 }); scene.add(cat.grp); cat.pos.copy(P); cape = new Cape(cat); scene.add(cape.mesh); await bar(74);
  for (let i = 0; i < 4; i++) { const k = new Cat({ scale: .8, shells: 5, low: 1, tint: KITS[i] }); k.scl[2] = 1.5; k.u.uDens.value = 120; k.grp.visible = false; scene.add(k.grp); kits.push(k); }
  shRT = new THREE.WebGLRenderTarget(1024, 1024); shRT.depthTexture = new THREE.DepthTexture(1024, 1024); shRT.depthTexture.type = THREE.UnsignedIntType; shCam = new THREE.OrthographicCamera(-2.1, 2.1, 2.1, -2.1, .1, 16); shScene = new THREE.Scene(); shScene.add(cat.shadow, cape.dm);
  props(); birds(scene); puffs(scene); strk = streaks(scene); sparks = new Sparks(scene); trails = [new Trail(scene, .05, [1.6, .9, .45]), new Trail(scene, .05, [1.6, .9, .45])]; await bar(90);
  resize(); addEventListener('resize', resize); $('c').addEventListener('webglcontextlost', () => location.reload()); controls(); titleSpot(); frame(1 / 60, 1); await bar(100); $('load').classList.add('gone'); $('title').classList.add('on'); words();
  window.READY = 1; let last = performance.now(); const loop = n => { requestAnimationFrame(loop); if (window.TEST) return; const dt = Math.min((n - last) / 1000, .05); perf(n - last); last = n; if (document.hidden) return; frame(dt); }; requestAnimationFrame(loop);
}

function props() {
  // fish-shaped treats
  const sh = new THREE.Shape(); sh.moveTo(.95, 0); sh.bezierCurveTo(.6, .55, -.1, .55, -.45, .12); sh.lineTo(-.95, .48); sh.quadraticCurveTo(-.78, 0, -.95, -.48); sh.lineTo(-.45, -.12); sh.bezierCurveTo(-.1, -.55, .6, -.55, .95, 0); const ho = new THREE.Path(); ho.absellipse(.52, .12, .075, .075, 0, 6.28); sh.holes.push(ho);
  const f = new GB(); f.add(new THREE.ExtrudeGeometry(sh, { depth: .16, bevelEnabled: true, bevelSize: .07, bevelThickness: .07, bevelSegments: 2, curveSegments: 7 }).translate(0, 0, -.08), '#e08a2c', .32, 0, .55);
  fish = propMesh(f.geo(), 260, { vert: 'a.y+=sin(uTime*3.+iA.x+iA.z)*.18;', post: 'float rm=pow(1.-sat(abs(dot(N,V))),2.);c+=vec3(1.7,.75,.18)*(rm*1.1+.10);' }); scene.add(fish);
  const r = new GB(); r.add(new THREE.TorusGeometry(5, .26, 10, 56), '#ff9d1e', .22, 1, .22); r.add(new THREE.TorusGeometry(5.6, .07, 6, 56), '#fff0c0', .2, 0, 3); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; r.add(new THREE.OctahedronGeometry(.34), '#ffe9a8', .1, 0, 3.2, new THREE.Matrix4().setPosition(Math.cos(a) * 5, Math.sin(a) * 5, 0)); }
  rings = propMesh(r.geo(), 24, { post: 'c+=vec3(1.5,.62,.10)*(.16+.16*sin(uTime*6.+atan(vL.y,vL.x)*4.))*vI.z;' }); scene.add(rings);
  // flying robot vacuum
  const d = new GB(); d.add(new THREE.LatheGeometry([[0, -.42], [1.35, -.42], [1.62, -.3], [1.7, 0], [1.66, .26], [1.5, .42], [.9, .5], [0, .52]].map(p => new THREE.Vector2(...p)), 36), '#1b1d22', .22, .0); d.rod([0, .5, 0], [0, .62, 0], .62, '#3a3e46', .3, .6, 0, 24, .55); d.add(new THREE.TorusGeometry(1.7, .05, 6, 40).rotateX(Math.PI / 2), '#ff2a18', .3, 0, 6); d.rod([0, .62, 0], [0, .66, 0], .3, '#ff3a20', .3, 0, 7, 20);
  for (const s of [-1, 1]) { d.add(new THREE.SphereGeometry(.2, 12, 8), '#ff4a22', .3, 0, 9, new THREE.Matrix4().compose(new THREE.Vector3(s * .5, .12, 1.58), new THREE.Quaternion(), new THREE.Vector3(1.3, .55, .5))); d.box(s * 2.25, .1, 0, 1.1, .1, .2, '#565b66', .4, .8); d.rod([s * 2.75, 0, 0], [s * 2.75, .35, 0], .12, '#2a2d33', .4, .5, 0, 8); d.rod([s * 2.75, .36, 0], [s * 2.75, .38, 0], .95, '#8a90a0', .3, .2, 0, 20); } for (let i = 0; i < 7; i++) d.box(-.45 + i * .15, -.5, 1.2, .05, .3, .06, '#d9d2c0', .9); d.box(0, -.5, 1.2, 1.2, .1, .22, '#33363d', .6);
  drones = propMesh(d.geo(), 24, { post: 'c=mix(c,vec3(7.,2.,.6),vI.z);' }); scene.add(drones);
  bubbles = propMesh(new GB().add(new THREE.SphereGeometry(1, 40, 28), '#ffffff', .05).geo(), 6, { frag: '', post: 'float q=pow(1.-sat(dot(N,V)),2.2); vec3 ir=.5+.5*cos(6.28*(q*1.4+vL.y*.6+uTime*.15+vec3(0.,.33,.67))); c=skyTex(normalize(vec3(rf.x,abs(rf.y),rf.z)),1.)*(.10+q)+ir*q*.75; c+=SUNC*ggx(N,V,uSun,.12)*.25; gl_FragColor=vec4(c,1.); return;' }); bubbles.material.transparent = true; bubbles.material.depthWrite = false; bubbles.material.blending = THREE.CustomBlending; bubbles.material.blendSrc = THREE.OneFactor; bubbles.material.blendDst = THREE.OneMinusSrcColorFactor; bubbles.renderOrder = 7; scene.add(bubbles);
  beam = propMesh(new GB().add(new THREE.CylinderGeometry(1, 1, 1, 20, 1, true).translate(0, .5, 0), '#fff', .5).geo(), 1, { nohaze: 1, side: THREE.DoubleSide, post: 'float q=pow(sat(abs(dot(N,V))),2.5)*pow(1.-vL.y,1.4)*smoothstep(0.,.02,vL.y)*smoothstep(12.,60.,distance(uCam.xz,vW.xz)); c=vec3(.55,1.25,1.5)*q*(.55+.2*sin(vW.y*.35-uTime*5.));' }); beam.material.transparent = true; beam.material.depthWrite = false; beam.material.blending = THREE.AdditiveBlending; beam.renderOrder = 6; scene.add(beam);
  wave = propMesh(new GB().add(new THREE.SphereGeometry(1, 40, 24), '#fff', .5).geo(), 1, { nohaze: 1, side: THREE.DoubleSide, post: 'float q=pow(1.-sat(abs(dot(N,V))),3.); c=(vec3(1.6,.9,.3)*q+vec3(2.4,1.3,.45)*(exp(-pow(vL.y*34.,2.))+.3*exp(-pow((vL.y-.2)*50.,2.))+.3*exp(-pow((vL.y+.2)*50.,2.)))+vec3(.5,.25,.1)*q*step(.5,fract(vL.y*6.+q*3.)))*vI.z;' }); wave.material.transparent = true; wave.material.depthWrite = false; wave.material.blending = THREE.AdditiveBlending; wave.renderOrder = 8; scene.add(wave);
}

/* ---- quality scales itself to hold the frame rate ---- */
const Q = { px: 1, shells: 16, acc: 0, n: 0, lock: 0 };
function resize() { const w = innerWidth, h = innerHeight, d = Math.min(devicePixelRatio || 1, 2.2) * Q.px, k = Math.min(1, Math.sqrt(2.3e6 / (w * h * d * d))); ren.setSize(Math.round(w * d * k), Math.round(h * d * k), false); pipe.size(ren.domElement.width, ren.domElement.height); cam.aspect = w / h; sparks && (sparks.k.value = ren.domElement.height * .8); }
function perf(ms) {
  if (ms > 200 || document.hidden) return; Q.acc += ms; if (++Q.n < 50) return; const a = Q.acc / Q.n; Q.acc = Q.n = 0; if (Q.lock-- > 0 || Q.cap) return;
  // a phone in low-power mode is held at 30 fps whatever we draw: put the quality back
  if (Q.was && Math.abs(a - 33.3) < 1.6 && Math.abs(a - Q.was) < 1.2) { Q.cap = 1; Q.px = Q.px0; Q.shells = Q.sh0; resize(); cat.setShells(Q.shells, S.mode === 'play'); return; }
  if (a > 21 && Q.px > .5) { Q.px0 = Q.px; Q.sh0 = Q.shells; Q.was = a; Q.px = Math.max(.5, Q.px * (a > 32 ? .78 : .88)); Q.shells = Math.max(7, Q.shells - 3); Q.lock = 1; resize(); cat.setShells(Q.shells, S.mode === 'play'); }
}

/* ---- missions ---- */
const yawVec = (y, p, o) => o.set(Math.sin(y) * Math.cos(p), Math.sin(p), Math.cos(y) * Math.cos(p));
function newRoute(first) {
  routeN++; const cand = [], want = first ? 380 : 330 + Math.min(260, routeN * 25); let best = null, bs = 1e9;
  for (let i = 0; i < 260; i++) { const r = city.roofs[Math.random() * city.roofs.length | 0], x = wrapN(r.x, P.x), z = wrapN(r.z, P.z), dx = x - P.x, dz = z - P.z, d = Math.hypot(dx, dz), a = Math.abs(Math.atan2(Math.sin(Math.atan2(dx, dz) - S.yaw), Math.cos(Math.atan2(dx, dz) - S.yaw))); const sc = Math.abs(d - want) + a * (first ? 420 : 160) + (r.h > 110 ? 200 : 0) + Math.random() * 90; if (sc < bs) { bs = sc; best = { x, y: r.y + 7, z }; } }
  const T = target = { x: best.x, y: best.y, z: best.z, kit: kits.find(k => !followers.includes(k) && k !== (target && target.kit)) || kits[0], got: 0 }; const ki = kits.indexOf(T.kit); T.ki = ki; T.kit.grp.visible = true;
  // bend from the current heading to the kitten, then lift the line clear of the roofs
  const c1x = P.x + fwd.x * 140, c1z = P.z + fwd.z * 140, n = Math.ceil(Math.hypot(T.x - P.x, T.z - P.z) * 1.08 / 8), pt = []; for (let i = 0; i <= n; i++) { const t = i / n, a = (1 - t) ** 2, b = 2 * t * (1 - t), c = t * t; pt.push([P.x * a + c1x * b + T.x * c, 0, P.z * a + c1z * b + T.z * c]); }
  const h = pt.map(p => Math.max(city.heightAt(p[0], p[2]), city.heightAt(p[0] + 6, p[2]), city.heightAt(p[0] - 6, p[2]), city.heightAt(p[0], p[2] + 6), city.heightAt(p[0], p[2] - 6)) + 8), y = h.map((_, i) => { let m = 13; for (let j = Math.max(0, i - 45); j < Math.min(h.length, i + 45); j++) m = Math.max(m, h[j] - 4.6 * Math.abs(i - j)); return m; });
  let s = y.slice(); for (let k = 0; k < 3; k++) s = s.map((v, i) => Math.max(h[i] - 2, (s[Math.max(0, i - 2)] + s[Math.max(0, i - 1)] + v + s[Math.min(n, i + 1)] + s[Math.min(n, i + 2)]) / 5)); for (let i = 0; i <= n; i++) pt[i][1] = lerp(P.y, s[i], Math.min(1, i / 9)); for (let i = 0; i <= n; i++) if (pt[i][1] < h[i] - 3) pt[i][1] = h[i];
  items = items.filter(q => !q.got && Math.hypot(q.x - P.x, q.z - P.z) < 160 && items.length < 120); const w = i => Math.sin(i * .55) * 2.6;
  for (let i = 5; i < n - 2; i++) { const p = pt[i], q = pt[Math.min(n, i + 1)], dx = q[0] - p[0], dy = q[1] - p[1], dz = q[2] - p[2], yaw = Math.atan2(dx, dz), L = Math.hypot(dx, dz) || 1; if (i % 11 === 8) items.push({ k: 1, x: p[0], y: p[1], z: p[2], yaw, pit: -Math.atan2(dy, L), pop: 0 }); else if (i % 11 !== 7 && i % 11 !== 9 && i % 11 < 6 || i % 11 === 9) items.push({ k: 0, x: p[0] + dz / L * w(i), y: p[1], z: p[2] - dx / L * w(i) }); }
  // robots guard the way
  drs = drs.filter(d => d.dead < 0 && Math.hypot(d.x - P.x, d.z - P.z) < 200); const m = first ? 2 : Math.min(9, 2 + routeN); for (let i = 0; i < m; i++) { const p = pt[Math.floor(lerp(first ? .55 : .3, .95, (i + Math.random() * .7) / m) * n)]; drs.push({ bx: p[0], by: p[1], bz: p[2], x: p[0], y: p[1], z: p[2], r: 5 + Math.random() * 7, a: Math.random() * 6, w: (Math.random() < .5 ? -1 : 1) * (.7 + .09 * routeN), hunt: routeN > 3 && Math.random() < .4, dead: -1, yaw: 0, vx: 0, vy: 0, vz: 0 }); }
}
function start() { trails.forEach(t => { t.h = []; t.a = 0; });
  snd.start(); snd.meow(1, .45); Object.assign(S, { mode: 'play', time: 60, score: 0, combo: 0, comboT: 0, fuel: .7, meow: 1, saved: 0, yaw: YAW0, pitch: .12, roll: 0, speed: 24, hurt: 0, spin: 0, fishN: 0, wave: -1, bestCombo: 0, tut: 0, tt: 0, launch: 1, cp: null, yr: 0 }); S.knock.set(0, 7, 0); pipe.mOut.uniforms.fade.value = 1; const again = cam.position.clone(); S.qf = cam.quaternion.clone(); S.pf = again; S.ff = cam.fov;
  P.y = city.perch.y + 1.0; yawVec(YAW0, 0, fwd); cat.u.uDens.value = 190; followers.forEach(k => k.grp.visible = false); kits.forEach(k => k.grp.visible = false); followers = []; hist = []; items = []; drs = []; target = null; routeN = 0; cat.setShells(Math.min(Q.shells, 14), true); newRoute(true);
  $('title').classList.remove('on'); $('over').classList.remove('on'); $('hud').classList.add('on'); say(tx.startA, tx.startB); hud(1);
}
function over() {
  S.mode = 'over'; S.ot = 0; snd.end(); snd.meow(.7, .3, .9, .7); inp.boost = false; inp.alt = 0; const nb = S.score > S.best; if (nb) { S.best = S.score; try { localStorage.setItem('uncle-cat-best', S.best); } catch (e) { } }
  S.rank = RANKS.filter(r => S.score >= r).length - 1; S.nb = nb && S.score; words(); $('fs').textContent = S.score.toLocaleString(); $('fk').textContent = S.saved; $('ff').textContent = S.fishN; $('fc').textContent = S.bestCombo; $('hud').classList.remove('on'); $('over').classList.add('on'); titleSpot();
}
const words = () => { $('rank').textContent = tx.rank[S.rank || 0]; $('fb').textContent = S.nb ? tx.newBest : tx.best(S.best.toLocaleString()); $('tbest').textContent = S.best ? tx.best(S.best.toLocaleString()) : ''; };
const YAW0 = .93, STAND_H = .452;
function titleSpot() {
  trails.forEach(t => { t.h = []; t.a = 0; }); cat.setShells(Math.min(Q.shells + 4, 20), false); cat.u.uDens.value = 215; const p = city.perch, sl = S.mode === 'over'; S.yaw = YAW0; S.pitch = 0; S.roll = 0; yawVec(YAW0, 0, fwd);
  P.set(p.x - fwd.x * .12, p.y + (sl ? .30 : STAND_H) * cat.scale, p.z - fwd.z * .12); S.py = P.y; items = []; drs = []; target = null; kits.forEach(k => k.grp.visible = false); followers = []; cat.st = sl ? 0 : 1; cat.pos.copy(P); cat.quat.setFromEuler(new THREE.Euler(0, YAW0, 0)); cape.last.copy(P); cape.reset(); S.shot = -1; S.ct0 = S.t;
}
/* three slow film shots on the title; the results screen keeps the close one */
const az = (a, d, y, o) => o.set(P.x + Math.sin(a) * d, S.py + y, P.z + Math.cos(a) * d);
function filmShot(T, por, dt) {
  const t = (T - S.ct0) % 25, n = S.mode === 'over' ? 1 : t < 9 ? 0 : t < 17 ? 1 : 2, k = S.mode === 'over' ? .5 + .4 * Math.sin((T - S.ct0) * .2) : (t - [0, 9, 17][n]) / [9, 8, 8][n], D = U.uDof.value; let f, side; if (n !== S.shot) S.shot = n;
  if (n === 0) { const a = .60 + .16 * k; az(a + Math.PI, (por ? 8.2 : 6.2) - 1.2 * k, 1.55 - .25 * k, camP); az(a, 1, por ? .85 : .75, camL); f = por ? 50 : 42; side = 1.5; D.set(0, 1.6, 60, .13); }
  else if (n === 1) { const a = YAW0 + .62 - .34 * k, sl = S.mode === 'over'; az(a, (por ? 6.7 : 4.8) - .5 * k, sl ? .95 : .25 + .2 * k, camP); az(YAW0, .55, por ? (sl ? -.30 : .62) : .38, camL); f = por ? 40 : 34; side = -1.25; D.set(0, 1.1, 26, .85); }
  else { const a = -.42 + .14 * k; az(a + Math.PI, por ? 9.2 : 5.2, -.10 + .25 * k, camP); az(a, .2, por ? .75 : .5, camL); f = por ? 44 : 38; side = 1.3; D.set(0, 1.2, 34, .6); }
  D.x = camP.distanceTo(P); if (!por) { v1.subVectors(camL, camP); v1.set(-v1.z, 0, v1.x).normalize(); camL.addScaledVector(v1, -Math.abs(side)); } cam.fov = f; const e = [9, 8, 8][n] * (1 - k), b = [9, 8, 8][n] * k; pipe.mOut.uniforms.fade.value = S.mode === 'over' ? 1 : Math.min(1, clamp(e / .35, 0, 1), clamp(b / .45, 0, 1));
}
let sayT = 0; function say(a, b = '') { $('say').innerHTML = ''; const x = document.createElement('b'), y = document.createElement('span'); x.textContent = a; y.textContent = b; $('say').append(x, y); $('say').classList.remove('on'); void $('say').offsetWidth; $('say').classList.add('on'); sayT = 2.1; }
function pop(t, c) { const e = document.createElement('i'); e.textContent = t; if (c) e.className = c; e.style.left = 50 + (Math.random() - .5) * 26 + '%'; $('pops').append(e); setTimeout(() => e.remove(), 800); if ($('pops').childElementCount > 7) $('pops').firstChild.remove(); }
function add(n, t, c) { const m = 1 + Math.min(4, S.combo / 10 | 0); S.score += n * m; if (t) pop(t, c); }
function meow() { if (S.mode !== 'play') return; if (S.meow < 1) { pop(tx.more); return; } S.meow = 0; S.wave = 0; snd.boom(); snd.meow(.72, .9, .95); S.wx = P.x; S.wy = P.y; S.wz = P.z; if (S.tut === 3) S.tut = 4; }

let hd = {}; const set = (k, v, f) => { if (hd[k] !== v) { hd[k] = v; f(v); } };
function hud() {
  const t = Math.max(0, Math.ceil(S.time)); set('t', t, v => { $('time').textContent = v; $('time').classList.toggle('low', v <= 10); }); set('s', S.score, v => $('score').textContent = v.toLocaleString()); set('k', S.saved, v => $('saved').textContent = v); const m = 1 + Math.min(4, S.combo / 10 | 0); set('c', S.combo > 2 ? S.combo + '|' + m : '', v => { $('combo').textContent = v ? tx.combo(S.combo, m) : ''; });
  set('f', Math.round(S.fuel * 50), v => $('boost').style.setProperty('--v', v / 50)); set('m', Math.round(Math.min(1, S.meow) * 50), v => { $('meow').style.setProperty('--v', v / 50); $('meow').classList.toggle('full', v >= 50); });
  set('h', Math.round(P.y), v => $('alt').textContent = v + tx.m);
  if (target) { // arrow to the kitten
    v1.set(target.x, target.y, target.z); const d = v1.distanceTo(P); v1.project(cam); v2.set(target.x, target.y, target.z).applyMatrix4(cam.matrixWorldInverse); let x = v1.x, y = v1.y; const beh = v2.z > 0; if (beh) { x = -x; y = -y; const k = 1 / Math.max(Math.abs(x), Math.abs(y), .001); x *= k; y *= k; } const lx = .80, ly = .60, off = beh || Math.abs(x) > lx || Math.abs(y) > ly; if (off) { const k = Math.min(lx / Math.abs(x || 1e-3), ly / Math.abs(y || 1e-3)); x *= Math.min(1, k); y *= Math.min(1, k); } const e = $('mark'); e.style.transform = `translate(${(x * .5 + .5) * innerWidth}px,${(.5 - y * .5) * innerHeight}px)`; e.classList.toggle('off', off); $('arrow').style.transform = `rotate(${Math.atan2(x * innerWidth, y * innerHeight)}rad)`; set('d', Math.round(d / 5) * 5, v => $('dist').textContent = v + tx.m); }
}

/* ---- input: drag anywhere to steer ---- */
function controls() {
  let id = null, sx = 0, sy = 0; const st = $('stick'), R = 62, c = $('touch');
  c.addEventListener('pointerdown', e => { if (id !== null) return; id = e.pointerId; try { c.setPointerCapture(id); } catch (_) { } sx = e.clientX; sy = e.clientY; st.style.left = sx + 'px'; st.style.top = sy + 'px'; st.classList.add('on'); $('nub').style.transform = ''; });
  c.addEventListener('pointermove', e => { if (e.pointerId !== id) return; let x = e.clientX - sx, y = e.clientY - sy, l = Math.hypot(x, y); if (l > R) { sx += x * (1 - R / l); sy += y * (1 - R / l); x *= R / l; y *= R / l; st.style.left = sx + 'px'; st.style.top = sy + 'px'; } inp.x = x / R; inp.y = -y / R; $('nub').style.transform = `translate(${x}px,${y}px)`; if (S.tut === 0 && l > 25) S.tut = 1; });
  const up = e => { if (e.pointerId !== id) return; id = null; inp.x = inp.y = 0; st.classList.remove('on'); }; c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up);
  const b = $('boost'), on = e => { e.preventDefault(); inp.boost = true; b.classList.add('dn'); try { b.setPointerCapture(e.pointerId); } catch (_) { } }, off = () => { inp.boost = false; b.classList.remove('dn'); }; b.addEventListener('pointerdown', on); for (const k of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(k, off);
  for (const [n, v] of [['up', 1], ['down', -1]]) { const e = $(n), rel = () => { if (inp.alt === v) inp.alt = 0; e.classList.remove('dn'); }; e.addEventListener('pointerdown', q => { q.preventDefault(); inp.alt = v; e.classList.add('dn'); if (S.tut === 1) S.tut = 2; try { e.setPointerCapture(q.pointerId); } catch (_) { } }); for (const k of ['pointerup', 'pointercancel', 'lostpointercapture']) e.addEventListener(k, rel); }
  $('meow').addEventListener('pointerdown', e => { e.preventDefault(); meow(); }); $('go').addEventListener('click', start); for (const b of document.querySelectorAll('#lang button')) b.addEventListener('click', () => { setLang(b.dataset.l, 1); words(); hd = {}; }); $('again').addEventListener('click', start);
  const mu = $('mute'); mu.addEventListener('click', () => { snd.mute(snd.on); mu.setAttribute('aria-pressed', !snd.on); mu.setAttribute('aria-label', snd.on ? tx.mute : tx.unmute); });
  const kd = (e, d) => { const k = e.key.toLowerCase(), m = { arrowleft: 'l', a: 'l', arrowright: 'r', d: 'r', arrowup: 'u', w: 'u', arrowdown: 'd', s: 'd', shift: 'b', ' ': 'b', m: 'm' }[k]; if (!m || S.mode !== 'play') return; e.preventDefault(); if (m === 'm') { if (d && !e.repeat) meow(); return; } inp.key[m] = d; if (d && S.tut === 0) S.tut = 1; }; addEventListener('keydown', e => kd(e, 1)); addEventListener('keyup', e => kd(e, 0)); addEventListener('blur', () => { inp.key = {}; inp.boost = false; inp.alt = 0; });
  for (const k of ['touchstart', 'touchmove', 'gesturestart', 'contextmenu']) document.addEventListener(k, e => { if (S.mode === 'play' && e.cancelable) e.preventDefault(); }, { passive: false }); document.addEventListener('visibilitychange', () => { if (snd.c) document.hidden ? snd.c.suspend() : snd.c.resume(); });
}

/* ---- simulation ---- */
const eul = new THREE.Euler(), wind = new THREE.Vector3();
function play(dt) {
  const K = inp.key, ix = clamp(inp.x + (K.r || 0) - (K.l || 0), -1, 1), iy = clamp(Math.sign(inp.y) * Math.max(0, Math.abs(inp.y) - .45) / .55 + inp.alt + (K.u || 0) - (K.d || 0), -1, 1); const cu = v => Math.sign(v) * Math.pow(Math.abs(v), 1.35);
  const wb = (inp.boost || K.b) && S.fuel > (S.boost > .3 ? 0 : .08) && S.spin <= 0; if (wb && !S.wb) { snd.whoosh(); if (S.tut === 2) S.tut = 3; } S.wb = wb; S.boost = damp(S.boost, wb ? 1 : 0, 4, dt); S.fuel = clamp(S.fuel + dt * (wb ? -.20 : .045), 0, 1);
  S.yr = damp(S.yr || 0, -cu(ix) * 1.3, 4.5, dt); S.yaw += S.yr * dt; const up = city.heightAt(P.x + fwd.x * 14, P.z + fwd.z * 14); S.pitch = damp(S.pitch, cu(iy) * .85, 3.6, dt); S.roll = damp(S.roll, -S.yr * .42, 4, dt);
  yawVec(S.yaw, S.pitch, fwd); const sp = lerp(31, 64, S.boost) - S.pitch * 7; S.speed = damp(S.speed, S.spin > 0 ? 16 : sp, 2.4, dt); S.vel.copy(fwd).multiplyScalar(S.speed).add(S.knock); S.knock.multiplyScalar(Math.exp(-3 * dt)); P.addScaledVector(S.vel, dt);
  if (P.y < 2.6) { P.y = 2.6; S.pitch = Math.max(S.pitch, .05); } if (P.y > 330) { P.y = 330; S.pitch = Math.min(S.pitch, 0); }
  S.launch = Math.max(0, S.launch - dt / 1.5); const h = S.launch > .35 ? null : city.collide(P, 1.7); if (h && S.spin <= 0) { const into = -h.dot(S.vel); if (into > 9) { S.knock.addScaledVector(h, into * .95 + 6); S.speed *= .45; const nv = v1.copy(fwd).addScaledVector(h, -1.4 * h.dot(fwd)); if (Math.abs(h.y) < .5) { const a = Math.atan2(nv.x, nv.z) - S.yaw; S.yaw += Math.atan2(Math.sin(a), Math.cos(a)); } else S.pitch = h.y * .3; if (into > 24) { S.spin = .7; S.combo = 0; S.hurt = .6; } snd.hit(); snd.meow(1.35, .3, .28, .05); sparks.burst(P, 26, 14, [1.6, 1.1, .7], .5, .8); pop(tx.ouch, 'bad'); } }
  // skimming the river and squeezing past buildings
  S.nearT = (S.nearT || 0) - dt; const wx = ((P.x % CITY) + CITY) % CITY, river = wx > RIV0 + 4 && wx < RIV1 - 4; if (river && P.y < 7) { if (Math.random() < .8) for (const s of [-1, 1]) sparks.emit(P.x + fwd.z * s * .9, .4, P.z - fwd.x * s * .9, fwd.z * s * 5 + S.vel.x * .3, 4 + Math.random() * 5, -fwd.x * s * 5 + S.vel.z * .3, [.9, .75, .7], .7, .7, 1); if (S.nearT < 0) { S.nearT = .8; add(50, tx.water); } }
  else if (S.nearT < 0 && !h && S.speed > 40 && city.inside(P.x, P.y, P.z, 5)) { S.nearT = .9; add(80, tx.wall); S.fuel = Math.min(1, S.fuel + .08); }
  // pickups
  const mag = 3.6 + 3 * S.boost; for (const q of items) { if (q.got) { q.pop += dt * 3; continue; } const dx = P.x - q.x, dy = P.y - q.y, dz = P.z - q.z, d = Math.hypot(dx, dy, dz); if (q.k) { if (d < 9) { const ax = Math.sin(q.yaw), az = Math.cos(q.yaw), al = Math.abs(dx * ax + dz * az); if (al < 2.4 && d < 6) { q.got = 1; q.pop = 0; S.time += S.saved < 4 ? 2 : 1; S.fuel = Math.min(1, S.fuel + .3); S.combo++; S.comboT = 4; add(150, tx.secs(S.saved < 4 ? 2 : 1), 'good'); snd.ring(); S.speed += 14; sparks.burst(P, 34, 16, [1.8, 1.0, .35], .5, .8, S.vel); } } } else if (d < mag * 3) { if (d < mag * 1.9) { const k = Math.min(1, dt * 11); q.x += dx * k; q.y += dy * k; q.z += dz * k; } if (d < mag) { q.got = 1; q.pop = 9; S.fishN++; S.combo++; S.comboT = 3.2; S.meow = Math.min(1, S.meow + .07); S.fuel = Math.min(1, S.fuel + .035); add(25); snd.fish(S.combo); sparks.burst(v1.set(q.x, q.y, q.z), 7, 5, [1.8, .9, .25], .32, .5, S.vel); cat.belly.v += 1.5; } } }
  S.bestCombo = Math.max(S.bestCombo, S.combo); if ((S.comboT -= dt) < 0) S.combo = 0; items = items.filter(q => q.got ? q.pop < 1 : true);
  // robots
  S.scare = 0; if (S.wave >= 0) { S.wave += dt * 1.25; if (S.wave > 1) S.wave = -1; }
  for (const d of drs) { if (d.dead >= 0) { d.dead += dt; d.x += d.vx * dt; d.y += d.vy * dt; d.z += d.vz * dt; d.vy -= 22 * dt; if (Math.random() < .5) sparks.emit(d.x, d.y, d.z, 0, 2, 0, [1.2, .5, .2], .9, .6); continue; } d.a += d.w * dt; let tx = d.bx + Math.cos(d.a) * d.r, ty = d.by + Math.sin(d.a * 1.7) * 3, tz = d.bz + Math.sin(d.a) * d.r; const px = P.x - d.x, py = P.y - d.y, pz = P.z - d.z, dd = Math.hypot(px, py, pz); if (d.hunt && dd < 90) { d.bx += px / dd * 13 * dt; d.by += py / dd * 13 * dt; d.bz += pz / dd * 13 * dt; } d.x = damp(d.x, tx, 4, dt); d.y = damp(d.y, ty, 4, dt); d.z = damp(d.z, tz, 4, dt); d.yaw = Math.atan2(px, pz); if (dd < 45) S.scare = Math.max(S.scare, 1 - dd / 45);
    if (S.wave >= 0 && Math.hypot(d.x - S.wx, d.y - S.wy, d.z - S.wz) < S.wave * 75) { kill(d, d.x - S.wx, d.y - S.wy, d.z - S.wz, dd); } else if (dd < 3.4) { if (S.boost > .75) { kill(d, S.vel.x, S.vel.y, S.vel.z, S.speed); snd.hit(); } else if (S.spin <= 0) { S.time -= 4; S.spin = 1; S.hurt = 1; S.combo = 0; S.knock.set(-px, -py, -pz).multiplyScalar(-9 / dd); d.hunt = 0; snd.hit(); snd.meow(1.5, .45, .35); pop(tx.sucked, 'bad'); sparks.burst(P, 30, 12, [1.5, .5, .3], .5, .8); } } }
  drs = drs.filter(d => d.dead < 2.5); S.spin = Math.max(0, S.spin - dt); S.hurt = damp(S.hurt, 0, 3, dt);
  // kitten
  const T = target; if (T && Math.hypot(P.x - T.x, P.y - T.y, P.z - T.z) < 6.5) { const k = T.kit; S.saved++; const bonus = Math.max(4, 13 - S.saved); S.time += bonus; S.combo += 5; S.comboT = 5; add(1000, tx.secs(bonus), 'good'); S.fuel = 1; snd.ring(); snd.meow(2, .35, .3, .15); snd.meow(1.1, .35, .4, .5); say(tx.rescue(tx.kit[T.ki]), tx.hold); sparks.burst(v1.set(T.x, T.y, T.z), 60, 18, [.7, 1.4, 1.7], .6, 1.1, S.vel); followers.unshift(k); if (followers.length > 2) followers.pop().grp.visible = false; newRoute(); }
  else if (T && Math.hypot(P.x - T.x, P.z - T.z) > 900) newRoute();
  const tips = tx.tips; S.tt = (S.tt || 0) + dt; set('tip', S.tt > 2.4 ? tips[Math.min(4, S.tut + (S.tut === 3 && S.meow < 1 ? 1 : 0))] : '', v => { $('tip').textContent = v; $('tip').classList.toggle('on', !!v); });
  const before = Math.ceil(S.time); S.time -= dt; if (Math.ceil(S.time) < before && S.time < 10 && snd.c) snd.osc('square', 880, snd.c.currentTime, .002, .06, .05); if (S.time <= 0) over();
}
function kill(d, x, y, z, l) { l = Math.hypot(x, y, z) || 1; d.dead = 0; d.vx = x / l * 45 + S.vel.x * .5; d.vy = Math.abs(y) / l * 20 + 16; d.vz = z / l * 45 + S.vel.z * .5; S.combo += 3; S.comboT = 4; add(400, tx.robot, 'good'); sparks.burst(v2.set(d.x, d.y, d.z), 40, 22, [2, .8, .25], .8, 1); snd.boom(); }

const qA = new THREE.Quaternion(), qB = new THREE.Quaternion(), pawV = new THREE.Vector3(), kv = new THREE.Vector3();
function frame(dt, snap) {
  S.t += dt; U.uTime.value = S.t; const T = S.t, pl = S.mode === 'play'; if (pl) play(dt); if (S.mode === 'over') S.ot += dt;
  // cat
  if (!pl) { P.y = S.py; S.boost = damp(S.boost, 0, 3, dt); S.scare = 0; S.hurt = 0; S.spin = 0; S.vel.set(0, 0, 0); }
  cat.pos.copy(P); const spin = S.spin > 0 ? Math.pow(S.spin, 1.5) * 12.6 : 0; eul.set(-S.pitch * .9 , S.yaw, S.roll + spin, 'YXZ'); cat.quat.setFromEuler(eul); const sl = S.mode === 'over' ? 1 : 0;
  cat.pose(T, dt, { stand: S.mode === 'title' ? 1 : 0, speed: pl ? clamp(S.speed / 60, 0, 1) : .05, boost: S.boost, bank: S.roll, scare: S.scare, idle: 0, gy: S.pitch, sleep: sl, paddle: sl ? .03 : 1, headX: pl ? -S.pitch * .3 : sl ? .30 : -.05 + .05 * Math.sin(T * .7), headY: pl ? -(S.yr || 0) * -.12 : sl ? 0 : .30 * Math.sin(T * .42) + .12 * Math.sin(T * 1.1), headZ: sl ? .22 : .06 * Math.sin(T * .9) });
  cat.u.uFlash.value = S.hurt * .7; cat.u.uLook.value.set(pl ? 0 : .22 * Math.sin(T * .8), pl ? 0 : .04, 1).normalize(); wind.copy(fwd).multiplyScalar(pl ? -(7 + S.speed * .42) : -4.2); if (pl) wind.y += 1.5 - S.vel.y * .3; else { wind.x -= 5.5 + 2 * Math.sin(T * .8); wind.z += 2; wind.y += 6 + 2.5 * Math.sin(T * 1.7); } cape.step(dt, T, wind); U.uCat.value.copy(P);
  hist.unshift([P.x, P.y, P.z, S.yaw, S.pitch, S.roll]); if (hist.length > 70) hist.pop(); followers.forEach((k, i) => { let acc = 0, w = .3 + .5 * i, j = 0, sd = i ? -1 : 1; while (j < hist.length - 2 && acc < w) { acc += Math.hypot(hist[j][0] - hist[j + 1][0], hist[j][1] - hist[j + 1][1], hist[j][2] - hist[j + 1][2]); j++; } const q = hist[j]; kv.set(q[0] + Math.cos(q[3]) * 1.75 * sd, q[1] - .15 + Math.sin(T * 3 + i * 2) * .3, q[2] - Math.sin(q[3]) * 1.75 * sd); k.scale = damp(k.scale, .72, 3, dt); k.f = Math.min(1, (k.f ?? 0) + dt * 1.2); k.pos.lerpVectors(k.from || kv, kv, k.f * k.f * (3 - 2 * k.f)); k.quat.setFromEuler(eul.set(-q[4], q[3], q[5], 'YXZ')); k.pose(T, dt, { speed: 1, boost: 0, bank: q[5] }); });
  if (target) { const k = target.kit; k.f = 0; k.scale = 1.2; k.pos.set(target.x, target.y + Math.sin(T * 1.6) * .5, target.z); k.from = k.pos.clone(); k.quat.setFromEuler(eul.set(-.3 + .2 * Math.sin(T), Math.atan2(P.x - target.x, P.z - target.z), .25 * Math.sin(T * 1.3), 'YXZ')); k.pose(T, dt, { speed: .3, boost: 0, idle: 1 }); }
  // camera
  const asp = innerWidth / innerHeight, por = asp < 1; if (pl) {
    // steady chase camera: level horizon, no shake; it only eases round behind the cat
    if (!S.cp || snap) { S.cp = 1; S.cy = S.yaw; S.cv = 0; S.ct = S.pitch * .4; S.cg = 1; S.cd = 0; }
    S.cv += ((S.yaw - S.cy) * 49 - 14 * S.cv) * dt; S.cy += S.cv * dt; S.ct = damp(S.ct, S.pitch * .4, 2.2, dt); S.cd = damp(S.cd, S.boost, 1.6, dt);
    const D = (por ? 7.6 : 6.8) + .9 * S.cd, H = por ? 2.1 : 1.75; yawVec(S.cy, S.ct, v1); let g = 1; for (; g > .3; g -= .1) { v2.copy(P).addScaledVector(v1, -D * g); if (!city.inside(v2.x, v2.y + H, v2.z, .6)) break; }
    S.cg = damp(S.cg, g, g < S.cg ? 14 : 1.5, dt); camP.copy(P).addScaledVector(v1, -D * S.cg); camP.y = Math.max(camP.y + H, 1.2); camL.copy(P).addScaledVector(v1, 11); camL.y += por ? 1.7 : 1.3; cam.fov = (por ? 68 : 56) + 6 * S.cd;
  } else filmShot(T, por, dt); U.uKey.value = damp(U.uKey.value, pl ? 0 : 1, pl ? 1.5 : 99, dt); if (pl) U.uDof.value.w = Math.max(0, U.uDof.value.w - dt * 1.2);
  cam.position.copy(camP); cam.up.set(0, 1, 0); cam.lookAt(camL); if (pl && S.launch > 0) { const k = 1 - S.launch, e = k * k * (3 - 2 * k); cam.position.lerpVectors(S.pf, camP, e); cam.quaternion.slerpQuaternions(S.qf, qA.copy(cam.quaternion), e); cam.fov = lerp(S.ff, cam.fov, e); }cam.updateProjectionMatrix(); cam.updateMatrixWorld(); U.uCam.value.copy(cam.position);
  // props
  fish.n = rings.n = drones.n = bubbles.n = beam.n = wave.n = 0; for (const q of items) { if (q.k) { const s = 1 + (q.got ? q.pop * 1.3 : 0); rings.put(q.x, q.y, q.z, q.yaw, s, s, s * (q.got ? 1 - q.pop * .9 : 1), 0, q.pit, T * .5, q.got ? 1 - q.pop : 1); } else if (!q.got) fish.put(q.x, q.y, q.z, T * 2.6 + q.x, .85); } for (const d of drs) drones.put(d.x, d.y, d.z, d.yaw, 1.15, 1.15, 1.15, 0, d.dead >= 0 ? d.dead * 9 : .12, d.dead >= 0 ? d.dead * 6 : Math.sin(T * 5 + d.a) * .1, d.dead >= 0 ? Math.max(0, .5 - d.dead) : 0);
  if (target) { bubbles.put(target.x, target.kit.pos.y, target.z, 0, 1.95 + .05 * Math.sin(T * 3)); beam.put(target.x, target.y + 2, target.z, 0, 2.2, 190, 2.2); } if (S.wave >= 0) { const r = S.wave * 75; wave.put(S.wx, S.wy, S.wz, 0, r, r, r, 0, 0, 0, 1 - S.wave); } for (const m of [fish, rings, drones, bubbles, beam, wave]) m.flush();
  if (!pl && Math.random() < dt * 14) { const a = Math.random() * 6.28, r = 1 + Math.random() * 5; sparks.emit(P.x + Math.sin(a) * r, P.y - .6 + Math.random() * 3, P.z + Math.cos(a) * r, -.5 - Math.random(), .15 + Math.random() * .3, .3, [1.1, .7, .35], .035 + Math.random() * .04, 4, .1); }
  sparks.step(dt); trails.forEach((t, i) => { cat.point(10 + i, i ? -.16 : .16, -.115, -.9, pawV); t.step(pawV, S.boost > .3 ? 1 : 0, dt, cam.position); }); strk.vel.value.copy(S.vel); strk.on.value = pl ? clamp((S.speed - 28) / 50, 0, 1) * .3 : 0;
  // the cat's own shadow
  shCam.position.copy(P).addScaledVector(SUN, 7); shCam.up.set(0, 1, 0); shCam.lookAt(P); shCam.updateMatrixWorld(); U.uShM.value.multiplyMatrices(shCam.projectionMatrix, shCam.matrixWorldInverse); U.uShT.value = null; ren.setRenderTarget(shRT); ren.clear(); ren.render(shScene, shCam); U.uShT.value = shRT.depthTexture;
  const O = pipe.mOut.uniforms; O.boost.value = pl ? S.boost * .3 : 0; O.hurt.value = S.hurt; if (!window.TEST || window.DRAW) pipe.render(scene, cam); snd.tick(pl ? S.speed / 64 : 0, S.boost, pl); if (pl) hud(); if (sayT > 0 && (sayT -= dt) <= 0) $('say').classList.remove('on');
}
boot().catch(e => { console.error(e); $('loadt').textContent = tx.fail; });
