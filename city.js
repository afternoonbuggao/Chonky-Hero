/* A repeating sunset city: facades, streets, river, temple, bridges, trees and traffic. */
'use strict';
const BX = 120, BZ = 100, NX = CITY / BX, NZ = CITY / BZ, STREET = 11, RIV0 = 1080, RIV1 = 1320;
const isRiver = c => c === 9 || c === 10, isPark = (c, r) => c >= 4 && c <= 6 && r >= 8 && r <= 11, isTemple = (c, r) => c === 8 && (r === 13 || r === 14);
const wrapN = (a, c) => a - CITY * Math.floor((a - c) / CITY + .5);

/* ---- facade textures painted once on canvases ---- */
const TILE = [[6.4, 7.0, 2, 2], [6.0, 7.2, 3, 2], [6.0, 7.6, 4, 2], [6.0, 7.6, 2, 2], [8.0, 6.4, 2, 2]]; // metres w,h, windows across, floors
function facadeTextures() {
  const S = 512, alb = new Uint8Array(S * S * 4 * 5), nrm = new Uint8Array(S * S * 4 * 5), R = mulberry(5), cv = () => { const c = document.createElement('canvas'); c.width = c.height = S; return c.getContext('2d', { willReadFrequently: true }); };
  const A = cv(), Hh = cv(), G = cv();
  const g3 = v => `rgb(${v | 0},${v | 0},${v | 0})`;
  for (let s = 0; s < 5; s++) {
    const [w, h, nx, ny] = TILE[s], px = S / w, py = S / h, rect = (x, y, W, H, col, ht, gl) => { x *= px; y *= py; W *= px; H *= py; if (col) { A.fillStyle = col; A.fillRect(x, y, W, H); } if (ht != null) { Hh.fillStyle = g3(ht); Hh.fillRect(x, y, W, H); } if (gl != null) { G.fillStyle = g3(gl); G.fillRect(x, y, W, H); } };
    G.fillStyle = '#000'; G.fillRect(0, 0, S, S);
    if (s === 0) { // brick
      rect(0, 0, w, h, '#8a8078', 118); const bw = .25, bh = .0875 * 1.0; let r = 0;
      for (let y = 0; y < h - .001; y += bh, r++) for (let x = r % 2 ? -bw / 2 : 0; x < w; x += bw) { const v = R(), k = .72 + .36 * v; rect(x + .008, y + .008, bw - .014, bh - .014, `rgb(${205 * k | 0},${188 * k | 0},${176 * k | 0})`, 138 + 14 * v); if (x < 0) rect(w + x + .008, y + .008, bw - .014, bh - .014, `rgb(${205 * k | 0},${188 * k | 0},${176 * k | 0})`, 138 + 14 * v); }
    } else if (s === 1) { rect(0, 0, w, h, '#cfc4b2', 140); for (let y = 0; y < h; y += .6) rect(0, y, w, .03, '#a3977f', 112); for (let i = 0; i < 6; i++) rect(i * 1 + (i % 2) * .2, 0, .025, h, '#ab9f88', 116); }
    else if (s === 2) rect(0, 0, w, h, '#8f9aa3', 170); else if (s === 3) rect(0, 0, w, h, '#4b4a4c', 170); else rect(0, 0, w, h, '#d9d3c8', 140);
    const cw = w / nx, ch = h / ny;
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const x = i * cw, y = j * ch;
      if (s === 0) { const a = x + cw / 2 - .68, b = y + .75; rect(a - .12, b - .3, 1.6, .3, '#e4dccd', 190); rect(a - .16, b + 1.85, 1.68, .2, '#ddd3c2', 205); rect(a, b, 1.36, 1.85, '#e9e4da', 96); rect(a + .09, b + .09, 1.18, .80, '#2b3338', 60, 255); rect(a + .09, b + .97, 1.18, .80, '#2b3338', 52, 255); }
      if (s === 1) { rect(x, 0, .34, h, '#d8cdba', 205); rect(x + .34, y + 2.75, cw - .34, .85, '#b7a88d', 128); rect(x + .56, y + 2.9, cw - .78, .5, '#c4b69c', 165); rect(x + .46, y + .35, cw - .58, 2.35, '#5d5648', 92); rect(x + .54, y + .43, cw - .74, 1.05, '#2b3338', 55, 255); rect(x + .54, y + 1.56, cw - .74, 1.06, '#2b3338', 55, 255); }
      if (s === 2) { rect(x + .05, y + .05, cw - .10, 2.75, '#33424c', 120, 255); rect(x + .05, y + 2.88, cw - .10, .84, '#5a6d78', 128, 150); }
      if (s === 3) { rect(x + .22, y + .12, cw - .30, ch - .55, '#1d2226', 90, 255); rect(x, 0, .16, h, '#6b665f', 215); }
      if (s === 4) { rect(x + .35, y + .25, 1.9, 2.3, '#8c867c', 90); rect(x + .43, y + .33, .84, 2.15, '#2b3338', 55, 255); rect(x + 1.33, y + .33, .84, 2.15, '#2b3338', 55, 255); rect(x + 2.75, y + .85, .85, 1.1, '#9b968c', 90); rect(x + 2.82, y + .92, .71, .96, '#2b3338', 58, 255); rect(x + .15, y + 2.55, 2.35, .16, '#f0ebe0', 235); rect(x + .15, y + 1.72, 2.35, .06, '#6d6a66', 225); for (let k = 0; k < 14; k++) rect(x + .17 + k * .172, y + 1.75, .03, .8, '#6d6a66', 215); }
    }
    // grime streaks
    A.globalAlpha = .05; for (let i = 0; i < 90; i++) { A.fillStyle = R() > .5 ? '#000' : '#fff'; const x = R() * S; A.fillRect(x, R() * S, 1 + R() * 5, 30 + R() * 200); } A.globalAlpha = 1;
    const a = A.getImageData(0, 0, S, S).data, hh = Hh.getImageData(0, 0, S, S).data, gg = G.getImageData(0, 0, S, S).data, H = (x, y) => hh[((y + S) % S * S + (x + S) % S) * 4];
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const q = (y * S + x) * 4, o = ((S - 1 - y) * S + x) * 4 + s * S * S * 4; alb[o] = a[q]; alb[o + 1] = a[q + 1]; alb[o + 2] = a[q + 2]; alb[o + 3] = gg[q];
      const dx = H(x - 1, y) - H(x + 1, y), dy = H(x, y + 1) - H(x, y - 1); nrm[o] = clamp(128 + dx * .9, 0, 255); nrm[o + 1] = clamp(128 + dy * .9, 0, 255);
      let oc = 0; for (const [u, v] of [[9, 0], [-9, 0], [0, 9], [0, -9], [18, -18], [-18, -18], [0, -26]]) oc += Math.max(0, H(x + u, y + v) - hh[q]); nrm[o + 2] = clamp(255 - oc * .34, 60, 255); nrm[o + 3] = 255; }
  }
  const mk = d => { const t = new THREE.DataArrayTexture(d, S, S, 5); t.format = THREE.RGBAFormat; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 6; t.needsUpdate = true; return t; };
  return [mk(alb), mk(nrm)];
}
function noiseTexture() { // rg: value noise at two scales, b: fine grain, a: water height
  const S = 256, d = new Uint8Array(S * S * 4), R = mulberry(3), oct = (n) => { const g = Float32Array.from({ length: n * n }, R); return (x, y) => { x *= n / S; y *= n / S; const i = x | 0, j = y | 0, s = t => t * t * (3 - 2 * t), a = s(x - i), b = s(y - j), G = (i, j) => g[(j % n) * n + i % n]; return lerp(lerp(G(i, j), G(i + 1, j), a), lerp(G(i, j + 1), G(i + 1, j + 1), a), b); }; };
  const o = [4, 8, 16, 32, 64, 128].map(oct); let k = 0;
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const v = o.map(f => f(x, y)); d[k++] = 255 * (v[0] * .5 + v[1] * .25 + v[2] * .15 + v[3] * .1); d[k++] = 255 * (v[2] * .5 + v[3] * .3 + v[4] * .2); d[k++] = 255 * (v[5] * .6 + R() * .4); d[k++] = 255 * (v[1] * .4 + v[2] * .3 + v[3] * .2 + v[4] * .1); }
  const t = new THREE.DataTexture(d, S, S); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
}

/* ---- geometry builder for props: colour + rough/metal/emissive per vertex ---- */
class GB {
  constructor() { this.P = []; this.N = []; this.C = []; this.M = []; this.I = []; this.m = new THREE.Matrix4(); }
  add(g, col, rough = .7, metal = 0, emi = 0, m) {
    const b = this.P.length / 3, c = new THREE.Color(col), p = g.attributes.position, n = g.attributes.normal, v = new THREE.Vector3(), nm = m && new THREE.Matrix3().getNormalMatrix(m);
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); if (m) v.applyMatrix4(m); this.P.push(v.x, v.y, v.z); v.fromBufferAttribute(n, i); if (m) v.applyMatrix3(nm).normalize(); this.N.push(v.x, v.y, v.z); this.C.push(c.r, c.g, c.b); this.M.push(rough, metal, emi); }
    if (g.index) for (const i of g.index.array) this.I.push(i + b); else for (let i = 0; i < p.count; i++) this.I.push(i + b); return this;
  }
  box(x, y, z, sx, sy, sz, col, r, me, e, ry = 0) { return this.add(new THREE.BoxGeometry(sx, sy, sz), col, r, me, e, new THREE.Matrix4().makeRotationY(ry).setPosition(x, y, z)); }
  rod(a, b, r, col, ro, me, e, seg = 5, r2 = r) { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), L = A.distanceTo(B), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize()); return this.add(new THREE.CylinderGeometry(r2, r, L, seg, 1), col, ro, me, e, new THREE.Matrix4().compose(A.add(B).multiplyScalar(.5), q, new THREE.Vector3(1, 1, 1))); }
  geo() { const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.N, 3)); g.setAttribute('aCol', new THREE.Float32BufferAttribute(this.C, 3)); g.setAttribute('aMat', new THREE.Float32BufferAttribute(this.M, 3)); g.setIndex(this.I); return g; }
}
const WRAP = `vec3 wrapP(vec3 p){p.xz-=CITY*floor((p.xz-uCam.xz)/CITY+.5);return p;}`;
/* instanced prop: iA = x y z yaw, iB = scale xyz + seed, iR = extra pitch/roll/tint/flash */
function propMesh(geo, max, o = {}) {
  const A = new Float32Array(max * 4), B = new Float32Array(max * 4), R = new Float32Array(max * 4), g = geo;
  g.setAttribute('iA', new THREE.InstancedBufferAttribute(A, 4)); g.setAttribute('iB', new THREE.InstancedBufferAttribute(B, 4)); g.setAttribute('iR', new THREE.InstancedBufferAttribute(R, 4)); g.instanceCount = 0;
  const m = new THREE.Mesh(g, mat({ side: o.side ?? THREE.FrontSide, uniforms: o.uniforms, vertexShader: WRAP + /* glsl */`
    attribute vec3 aCol,aMat; attribute vec4 iA,iB,iR; varying vec3 vW,vNn,vC,vM,vL; varying vec4 vI; varying float vSeed;
    mat3 rY(float a){float c=cos(a),s=sin(a);return mat3(c,0.,-s,0.,1.,0.,s,0.,c);} mat3 rX(float a){float c=cos(a),s=sin(a);return mat3(1.,0.,0.,0.,c,s,0.,-s,c);} mat3 rZ(float a){float c=cos(a),s=sin(a);return mat3(c,s,0.,-s,c,0.,0.,0.,1.);}
    void main(){ vec3 p=position*iB.xyz, n=normal/iB.xyz; vec3 a=iA.xyz; mat3 m=rY(iA.w)*rX(iR.x)*rZ(iR.y); vL=position; vI=iR; vSeed=iB.w; ${o.vert || ''}
      a=wrapP(a); vec3 w=a+m*p; vW=w; vNn=normalize(m*n); vC=aCol; vM=aMat; gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }`,
    fragmentShader: (o.pre || '') + /* glsl */`varying vec3 vW,vNn,vC,vM,vL; varying vec4 vI; varying float vSeed;
    void main(){ vec3 V=normalize(uCam-vW),N=normalize(vNn); vec3 alb=vC; float ro=vM.x,me=vM.y,em=vM.z; ${o.frag || ''}
      float sh=cityShadow(vW+N*1.)${o.sh || ''}; float bl=cityT(vW).g; float ao=mix(.45,1.,smoothstep(-22.,14.,vW.y-bl));
      vec3 c=alb*(1.-me)*(SUNC*sat(dot(N,uSun))*sh*.36+hemi(N)*ao);
      vec3 f0=mix(vec3(.04),alb,me); c+=SUNC*ggx(N,V,uSun,ro)*f0*sh; vec3 rf=reflect(-V,N); float fr=pow(1.-sat(dot(N,V)),5.);
      c+=mix(vec3(.16,.13,.12),skyTex(normalize(vec3(rf.x,abs(rf.y)+.02,rf.z)),1.+6.*ro),smoothstep(-.15,.1,rf.y))*(f0+(1.-ro)*fr*.8*(1.-f0))*ao; c+=alb*em; ${o.post || ''}
      gl_FragColor=vec4(${o.nohaze ? 'c' : 'haze(c,vW)'},${o.nohaze ? '1.' : 'dofA(vW)'}); }` })); m.frustumCulled = false;
  m.A = A; m.B = B; m.R = R; m.n = 0;
  m.put = (x, y, z, yaw = 0, sx = 1, sy = sx, sz = sx, seed = 0, a = 0, b = 0, c = 0, d = 0) => { const k = m.n * 4; if (m.n >= max) return; A[k] = x; A[k + 1] = y; A[k + 2] = z; A[k + 3] = yaw; B[k] = sx; B[k + 1] = sy; B[k + 2] = sz; B[k + 3] = seed; R[k] = a; R[k + 1] = b; R[k + 2] = c; R[k + 3] = d; m.n++; };
  m.flush = () => { g.instanceCount = m.n; g.attributes.iA.needsUpdate = g.attributes.iB.needsUpdate = g.attributes.iR.needsUpdate = true; }; return m;
}

function buildCity(scene) {
  const R = mulberry(20261), boxes = [], solids = [], roofs = [];
  // style: 0 brick 1 stone 2 glass 3 dark glass 4 flats 5 plain; seed carries the tint
  const box = (x, y, z, sx, sy, sz, st, seed, solid) => { boxes.push(x, y, z, seed, sx, sy, sz, st); if (solid) solids.push({ x, y, z, hx: sx / 2, hy: sy, hz: sz / 2 }); };
  const tank = [], q = (v, u) => Math.max(1, Math.round(v / u)) * u;
  const junk = (x, y, z, sx, sz, seed) => { const n = 1 + R() * 3 | 0; for (let i = 0; i < n; i++) box(x + (R() - .5) * sx * .6, y, z + (R() - .5) * sz * .6, 1.5 + R() * 3, 1 + R() * 2.4, 1.5 + R() * 3, 5, .2 + R() * .3); };
  const ledge = (x, y, z, sx, sz, h, st, seed) => { const t = .45; box(x, y, z - sz / 2 + t / 2, sx, h, t, st, seed); box(x, y, z + sz / 2 - t / 2, sx, h, t, st, seed); box(x - sx / 2 + t / 2, y, z, t, h, sz, st, seed); box(x + sx / 2 - t / 2, y, z, t, h, sz, st, seed); };
  const tower = (x, z, sx, sz, H, st) => {
    const T = TILE[st], seed = R(); let y = 0, w = q(sx, T[0]), d = q(sz, T[0]), tiers = st === 1 ? 2 + (R() * 3 | 0) : R() < .35 ? 2 : 1, left = q(H, T[1]);
    box(x, 0, z, w + .8, 5.2, d + .8, 5, .55 + R() * .3, 1); y = 5.2;
    for (let k = 0; k < tiers; k++) {
      const h = k === tiers - 1 ? left : q(left * (.45 + R() * .2), T[1]); left -= h; if (h <= 0) break; box(x, y, z, w, h, d, st, seed, 1); y += h;
      if (st === 1 || st === 4) box(x, y - .3, z, w + .7, .9, d + .7, 5, .8), y += .6; ledge(x, y, z, w, d, 1.1, 5, st === 2 || st === 3 ? .35 : .75);
      const nw = q(w * (.62 + R() * .16), T[0]), nd = q(d * (.62 + R() * .16), T[0]); if (k < tiers - 1) { w = Math.min(nw, w - T[0] * (w > T[0])); d = Math.min(nd, d - T[0] * (d > T[0])); }
    }
    box(x, y, z, w * .45, 3.6, d * .45, 5, .4, 1); junk(x, y, z, w, d); if (H > 120) { const s = 14 + R() * 30; box(x, y + 3, z, 1.1, s, 1.1, 5, .3); box(x, y + 3 + s, z, .4, s * .5, .4, 5, .3); if (st === 1) { box(x, y + 3.6, z, w * .3, 5, d * .3, 5, .7); } }
    roofs.push({ x, y: y + 4, z, w, h: y });
  };
  const brick = (x, z, sx, sz) => {
    const T = TILE[0], w = q(sx, 3.2), d = q(sz, 3.2), h = q(11 + R() * 17, 3.5), seed = R(); box(x, 0, z, w + .3, 4.2, d + .3, 5, .3 + R() * .5); box(x, 4.2, z, w, h, d, 0, seed); solids.push({ x, y: 0, z, hx: w / 2, hy: h + 5, hz: d / 2 });
    const y = 4.2 + h; box(x, y - .55, z, w + .9, .5, d + .9, 5, .85); ledge(x, y, z, w + .3, d + .3, 1.0, 0, seed); junk(x, y, z, w, d); if (R() < .3) tank.push([x + (R() - .5) * w * .4, y, z + (R() - .5) * d * .4]); roofs.push({ x, y: y + 1, z, w, h: y });
  };
  const trees = [], prng = [], tree = (x, z, s) => trees.push([x, z, s * (.8 + R() * .5), R()]);
  for (let c = 0; c < NX; c++) for (let r = 0; r < NZ; r++) {
    if (isRiver(c)) continue; const x0 = c * BX + STREET + 4, z0 = r * BZ + STREET + 4, W = BX - 2 * STREET - 8, D = BZ - 2 * STREET - 8, cx = x0 + W / 2, cz = z0 + D / 2;
    if (isPark(c, r)) { for (let i = 0; i < 34; i++) { const x = x0 - 8 + R() * (W + 16), z = z0 - 8 + R() * (D + 16); if (Math.hypot(x - 660, (z - 1000) * 1.3) > 70) tree(x, z, 1.25); } continue; }
    if (isTemple(c, r)) { for (let i = 0; i < 16; i++) tree(x0 + (i % 8) * W / 7, r === 13 ? z0 - 6 : z0 + D + 6, .9); continue; }
    const dd = (a, b, s) => Math.exp(-((c - a) ** 2 * 1.44 + (r - b) ** 2) / s), dt = Math.max(dd(14, 12, 13), dd(2.5, 3, 7), dd(6, 19, 5) * .8, dd(17, 22, 5) * .7), bank = c === 8 || c === 11;
    for (let i = 0; i < 5; i++) { if (R() < .4) tree(x0 + i * W / 4, z0 - 6.2, .8); if (R() < .4) tree(x0 + i * W / 4, z0 + D + 6.2, .75); } for (let i = 1; i < 4; i++) { if (R() < .3) tree(x0 - 6.2, z0 + i * D / 4, .8); if (R() < .3) tree(x0 + W + 6.2, z0 + i * D / 4, .75); }
    if (R() < .12 + dt * .95) { // towers
      const n = R() < .5 && dt > .4 ? 1 : 2; for (let i = 0; i < n; i++) { const w = n === 1 ? 36 + R() * 30 : 28 + R() * 10, d = 28 + R() * 24, x = n === 1 ? cx : x0 + W * (.25 + .5 * i); let H = 38 + 190 * dt * (.35 + .75 * R()) + R() * 22; if (bank) H = Math.min(H, 110); tower(x, cz + (R() - .5) * 8, w, d, H, [1, 2, 3, 4, 2, 1][R() * 6 | 0]); }
    } else for (const side of [0, 1]) { let x = x0; while (x < x0 + W - 9) { let w = Math.min(12.8 + (R() * 3 | 0) * 3.2, x0 + W - x), d = 22 + R() * 7; if (R() < .12) tower(x + w / 2, side ? z0 + D - d / 2 : z0 + d / 2, w, d, 28 + R() * 20, 4); else brick(x + w / 2, side ? z0 + D - d / 2 : z0 + d / 2, w - .3, d); x += w; } }
  }
  for (const x of [RIV0 + 1, RIV1 - 1]) for (let r = 0; r < NZ; r++) box(x, 0, r * BZ + BZ / 2, 1.6, 1.4, BZ, 5, .7);
  // ---- height, sun-shadow height and soft occlusion maps
  const S = 1024, H = new Float32Array(S * S), px = S / CITY;
  const stamp = (x, z, hx, hz, h) => { for (let j = Math.floor((z - hz) * px); j < Math.ceil((z + hz) * px); j++) for (let i = Math.floor((x - hx) * px); i < Math.ceil((x + hx) * px); i++) { const k = ((j + S) % S) * S + (i + S) % S; if (H[k] < h) H[k] = h; } };
  for (const b of solids) stamp(b.x, b.z, b.hx, b.hz, b.y + b.hy);
  const TEM = { x: 1020, z: 1400 }; const PR = [[0, 0, 1], [-28, -28, .42], [28, -28, .42], [-28, 28, .42], [28, 28, .42]];
  for (const [x, z, s] of PR) { for (let k = 0; k < 8; k++) stamp(TEM.x + x, TEM.z + z, s * (23 - k * 2.7), s * (23 - k * 2.7), s * 86 * (k + 1) / 8.5); solids.push({ x: TEM.x + x, y: 0, z: TEM.z + z, hx: 15 * s, hy: 40 * s, hz: 15 * s }, { x: TEM.x + x, y: 40 * s, z: TEM.z + z, hx: 5.5 * s, hy: 42 * s, hz: 5.5 * s }); }
  for (const t of trees) stamp(t[0], t[1], 2.4 * t[2], 2.4 * t[2], 7 * t[2]);
  let A = H.slice(), B = new Float32Array(S * S); const L = Math.hypot(SUN.x, SUN.z), dx = SUN.x / L, dz = SUN.z / L, tan = SUN.y / L / px; let st = 1;
  for (let i = 0; i < A.length; i++) A[i] -= tan * .7;
  for (let k = 0; k < 9; k++, st *= 2) { const ox = dx * st, oz = dz * st, ix = Math.floor(ox), iz = Math.floor(oz), fx = ox - ix, fz = oz - iz, drop = st * tan, M = S - 1; for (let j = 0; j < S; j++) { const a = ((j + iz) & M) * S, b = ((j + iz + 1) & M) * S; for (let i = 0; i < S; i++) { const p = (i + ix) & M, p1 = (p + 1) & M, v = (A[a + p] * (1 - fx) + A[a + p1] * fx) * (1 - fz) + (A[b + p] * (1 - fx) + A[b + p1] * fx) * fz - drop, o = A[j * S + i]; B[j * S + i] = v > o ? v : o; } } [A, B] = [B, A]; }
  let O = H.slice(), O2 = new Float32Array(S * S); for (let pass = 0; pass < 2; pass++) { const r = 7, n = 2 * r + 1, M = S - 1; for (let j = 0; j < S; j++) { let s = 0; for (let i = -r; i <= r; i++) s += O[j * S + (i & M)]; for (let i = 0; i < S; i++) { O2[j * S + i] = s / n; s += O[j * S + ((i + r + 1) & M)] - O[j * S + ((i - r) & M)]; } } for (let i = 0; i < S; i++) { let s = 0; for (let j = -r; j <= r; j++) s += O2[(j & M) * S + i]; for (let j = 0; j < S; j++) { O[j * S + i] = s / n; s += O2[((j + r + 1) & M) * S + i] - O2[((j - r) & M) * S + i]; } } }
  const hf = new Uint16Array(S * S * 4), f = THREE.DataUtils.toHalfFloat; for (let i = 0; i < S * S; i++) { hf[i * 4] = f(A[i]); hf[i * 4 + 1] = f(O[i]); hf[i * 4 + 2] = f(H[i]); }
  const ct = new THREE.DataTexture(hf, S, S, THREE.RGBAFormat, THREE.HalfFloatType); ct.wrapS = ct.wrapT = THREE.RepeatWrapping; ct.minFilter = ct.magFilter = THREE.LinearFilter; ct.needsUpdate = true; U.uCity.value = ct;
  const heightAt = (x, z) => { const i = ((Math.floor(x * px) % S) + S) % S, j = ((Math.floor(z * px) % S) + S) % S; return H[j * S + i]; };

  // ---- buildings
  const [ta, tn] = facadeTextures(), g = new THREE.InstancedBufferGeometry(), bg = new THREE.BoxGeometry(1, 1, 1); bg.translate(0, .5, 0);
  g.setAttribute('position', bg.attributes.position); g.setAttribute('normal', bg.attributes.normal); g.setIndex([...bg.index.array].filter((_, i) => i < 18 || i >= 24)); g.instanceCount = boxes.length / 8;
  const ib = new THREE.InstancedInterleavedBuffer(new Float32Array(boxes), 8); g.setAttribute('iA', new THREE.InterleavedBufferAttribute(ib, 4, 0)); g.setAttribute('iS', new THREE.InterleavedBufferAttribute(ib, 4, 4));
  const bm = new THREE.Mesh(g, mat({ uniforms: { tA: { value: ta }, tN: { value: tn } }, vertexShader: WRAP + /* glsl */`
    attribute vec4 iA,iS; varying vec3 vW,vLo; flat varying vec3 vNn; flat varying vec4 vS; flat varying float vId;
    void main(){ vec3 a=wrapP(iA.xyz); vLo=position*iS.xyz; vec3 w=a+vLo; vW=w; vNn=normal; vS=vec4(iS.xyz,iA.w); vId=iS.w; gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }`,
    fragmentShader: /* glsl */`precision highp sampler2DArray; uniform sampler2DArray tA,tN; varying vec3 vW,vLo; flat varying vec3 vNn; flat varying vec4 vS; flat varying float vId;
    vec3 brickTint(float s){ return s<.3?vec3(.62,.26,.17):s<.5?vec3(.50,.22,.17):s<.68?vec3(.72,.50,.34):s<.84?vec3(.80,.72,.60):vec3(.44,.32,.27); }
    void main(){
      vec3 N=vNn, V=uCam-vW; float dist=length(V); V/=dist; vec3 n=N; vec3 alb; float ro=.85, glass=0., ao=1.; vec3 emi=vec3(0.); float seed=vS.w; int id=int(vId+.5);
      vec3 T=abs(N.x)>.5?vec3(0.,0.,-N.x):vec3(N.z,0.,0.);
      if(N.y>.5){ vec4 q=texture(uNoise,vW.xz*.06), q2=texture(uNoise,vW.xz*.31); alb=id==5?vec3(mix(.12,.55,seed))*vec3(1.,.95,.88):mix(vec3(.20,.18,.17),vec3(.34,.30,.27),h11(seed*91.)); alb*=.65+.4*q.r+.3*q2.b*q2.g; ro=.95; }
      else if(id==5){ vec4 q=texture(uNoise,vec2(dot(vW,abs(T)),vW.y)*.05); alb=vec3(mix(.10,.62,seed))*vec3(1.,.93,.84)*(.75+.45*q.r); if(vW.y<5.3&&vS.y>3.9){ // shop fronts
          vec2 p=vec2(dot(vLo,T)+dot(vS.xyz,abs(T))*.5,vLo.y); float k=floor(p.x/4.3), fx=fract(p.x/4.3); float win=step(.06,fx)*step(fx,.94)*step(.5,p.y)*step(p.y,3.3); vec3 hue=.5+.5*cos(6.28*(h21(vec2(k,seed*77.))+vec3(0.,.33,.67)));
          float aw=step(3.35,p.y)*step(p.y,4.15); alb=mix(alb,mix(hue,vec3(.7,.6,.5),.35)*.55,aw); alb=mix(alb,vec3(.03),win); glass=win; emi=win*mix(vec3(1.4,.75,.3),vec3(1.1,1.,.85),h21(vec2(k,seed*31.)))*(.06+.9*pow(h21(vec2(k,seed*13.)),2.)+.5*texture(uNoise,vec2(k*.37,p.y*.02)+p*vec2(.05,.0)).g*.5)*(p.y>2.6?.6:1.)*(.5+.5*texture(uNoise,p*vec2(.13,.2)).g)+aw*hue*.10; } }
      else { vec2 tl=id==0?vec2(6.4,7.0):id==1?vec2(6.,7.2):id==4?vec2(8.,6.4):vec2(6.,7.6), cn=id==1?vec2(3.,2.):id==2?vec2(4.,2.):vec2(2.);
        vec2 p=vec2(dot(vLo,T)+dot(vS.xyz,abs(T))*.5,vLo.y), uv=p/tl; vec4 a=texture(tA,vec3(uv,vId)), m=texture(tN,vec3(uv,vId)); alb=a.rgb*a.rgb; glass=smoothstep(.35,.75,a.a); ao=m.b;
        vec3 tint=id==0?brickTint(seed)*1.35:id==1?mix(vec3(1.,.90,.76),vec3(.82,.80,.80),seed):id==4?mix(vec3(1.05,.98,.88),vec3(.95,.74,.58),step(.6,seed)*seed):vec3(1.); alb*=mix(tint,vec3(1.),step(.9,a.a)); alb*=.78+.4*texture(uNoise,vW.xz*.013+vW.y*.021).r;
        vec2 nn=(m.rg-.5)*2.; float fade=smoothstep(260.,40.,dist); vec3 B=vec3(0.,1.,0.); n=normalize(N+(T*nn.x+B*nn.y)*1.3*fade*(1.-glass));
        vec2 cell=floor(uv*cn), cf=fract(uv*cn); float hs=h21(cell+seed*131.+vNn.xz*17.), h2=h21(cell.yx*1.7+seed*57.);
        n=normalize(n+glass*(T*(h2-.5)+B*(hs-.5))*.022);
        if(glass>.01){ ro=.08; vec3 g=id==3?vec3(.018,.02,.024):id==2?mix(vec3(.02,.05,.065),vec3(.05,.05,.04),seed):vec3(.03); 
          float lit=step(id==2||id==3?.86:.74,hs); vec3 warm=mix(vec3(1.,.56,.22),vec3(1.,.82,.58),h2);
          if(dist<240.){ // rooms behind the glass
            vec3 rd=-V; vec3 r=vec3(dot(rd,T),rd.y,-dot(rd,N)); vec2 rs=tl/cn; vec3 dm=vec3(rs,4.5); vec3 o=vec3(cf*rs,0.); vec3 iv=1./(r+sign(r)*1e-4); vec3 t3=(step(0.,r)*dm-o)*iv; float t=min(min(t3.x,t3.y),t3.z); vec3 h=o+r*t; vec3 c=t==t3.z?mix(vec3(.55,.45,.36),vec3(.34,.40,.45),h2):t==t3.y?(r.y>0.?vec3(.75):vec3(.26,.17,.11)):vec3(.50,.44,.38);
            c*=.35+.65*smoothstep(4.6,.3,h.z); vec2 fu=h.xy/rs; if(t==t3.z) c*=.55+.45*step(.12,abs(fract(fu.x*2.+hs*3.)-.5))*step(.35,fu.y)+.2; float bl=step(.62,h2)*step(1.-fract(h2*7.)*.8,cf.y); vec3 rm=c*mix(vec3(.10,.10,.12),warm*1.35,lit); rm=mix(rm,vec3(.42,.38,.32)*(hemi(N)*.35+warm*lit*.7),bl*.9); g=mix(g+warm*lit*.36,rm,smoothstep(240.,120.,dist)*(id==3?.6:1.)); }
          else g+=warm*lit*.36;
          alb=mix(alb,vec3(0.),glass); emi=g*glass; } }
      float bh=cityT(vW+N*3.).g; ao*=mix(.38,1.,smoothstep(-34.,16.,vW.y-bh)); ao*=.72+.28*smoothstep(0.,9.,vW.y);
      float sh=cityShadow(vW+N*3.2+vec3(0.,.4,0.));
      vec3 c=alb*(SUNC*sat(dot(n,uSun))*sh*.36+hemi(n)*ao); c+=alb*vec3(1.,.55,.25)*.35*exp(-vW.y*.16)*(1.-sh); // warm street bounce
      if(glass>.01){ vec3 rf=reflect(-V,n); float fr=.05+.95*pow(1.-sat(dot(n,V)),5.); if(id==2)fr=max(fr,.20); if(id==3)fr=max(fr,.13);
        vec3 sk=skyTex(normalize(vec3(rf.x,abs(rf.y)+.01,rf.z)),1.5); float bld=smoothstep(.10,-.02,rf.y-(bh-vW.y)*.006); vec3 cy=mix(vec3(.20,.15,.15),vec3(.44,.27,.18),sat(dot(rf,-uSun)*.5+.5))*(.7+.6*texture(uNoise,rf.xy*2.+vW.xz*.01).g);
        c+=mix(sk,cy,bld)*fr*glass*mix(.5,1.,ao); c+=SUNC*ggx(n,V,uSun,.11)*sh*glass*.8; }
      else c+=SUNC*ggx(n,V,uSun,max(ro,.4))*.04*sh;
      gl_FragColor=vec4(haze(c+emi,vW),dofA(vW)); }` })); bm.frustumCulled = false; scene.add(bm);

  // ---- ground and river
  const gg = new THREE.PlaneGeometry(2 * CITY, 2 * CITY, 1, 1); gg.rotateX(-Math.PI / 2);
  const gm = new THREE.Mesh(gg, mat({ vertexShader: `varying vec3 vW; void main(){vW=position+vec3(uCam.x,0.,uCam.z);gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}`, fragmentShader: /* glsl */`varying vec3 vW;
    float ln(float d,float w){float f=fwidth(d)+.001;return smoothstep(w+f,w-f*.2,abs(d))*min(1.,w*2./f+.15);}
    void main(){ vec3 V=uCam-vW; float dist=length(V); V/=dist; vec2 p=mod(vW.xz,CITY); vec3 N=vec3(0.,1.,0.), alb; float ro=.9, sh=cityShadow(vW+vec3(0.,.3,0.)), ao=mix(.40,1.,smoothstep(34.,2.,cityT(vW).g)); vec3 c;
      if(p.x>${RIV0}.&&p.x<${RIV1}.){ // water
        vec2 q=vW.xz; float t=uTime; vec2 d=vec2(0.); float e=.004; float amp=1.;
        for(int i=0;i<3;i++){ float f=i==0?.009:i==1?.027:.085; vec2 u=q*f+t*vec2(.006,.011)*(i==1?-1.4:1.)*float(i+1); float a=texture(uNoise,u).a; d+=(vec2(texture(uNoise,u+vec2(e,0.)).a,texture(uNoise,u+vec2(0.,e)).a)-a)*(i==2?.55*smoothstep(500.,60.,dist):.9); }
        vec3 n=normalize(vec3(-d.x*2.6,1.,-d.y*2.6)); vec3 rf=reflect(-V,n); rf.y=abs(rf.y)+.004; rf=normalize(rf); float fr=.03+.97*pow(1.-sat(dot(n,V)),5.);
        vec3 sk=skyTex(rf,1.5); float hit=0.,s=9.; vec3 hp=vW; float jt=h21(gl_FragCoord.xy); for(int i=0;i<13;i++){ hp=vW+rf*s*(.85+.3*jt); float h=cityT(hp).b; if(h>hp.y){hit=1.;break;} s*=1.36; }
        if(hit>.5) sk=haze(mix(vec3(.15,.12,.13),vec3(.42,.25,.17),cityShadow(hp-rf*6.)*.6),hp);
        c=mix(vec3(.050,.066,.060)*(1.+.9*sh),sk,fr*.92+.04); c+=SUNC*min(ggx(n,V,uSun,.17),30.)*fr*3.2*(1.-hit); gl_FragColor=vec4(haze(c,vW),dofA(vW)); return; }
      vec2 bl=vec2(${BX}.,${BZ}.), id=floor(p/bl), f=p-id*bl; vec2 e=min(f,bl-f); vec4 n1=texture(uNoise,vW.xz*.021), n2=texture(uNoise,vW.xz*.17); float near=smoothstep(420.,60.,dist);
      float road=1.-step(${STREET}.,min(e.x,e.y)); bool park=id.x>3.5&&id.x<6.5&&id.y>7.5&&id.y<11.5, tem=id.x>7.5&&id.x<8.5&&id.y>12.5&&id.y<14.5; vec2 pc=vW.xz; 
      if(park){ vec2 g=p-vec2(480.,800.); road=1.-step(11.,min(min(g.x,360.-g.x),min(g.y,400.-g.y))); }
      if(tem&&p.y>1311.&&p.y<1489.&&e.x>11.) road=0.;
      if(road>.5){ alb=vec3(.075,.070,.072)*(.7+.5*n1.r+.45*(n2.b-.4)*near); ro=.75; bool cross=e.x<${STREET}.&&e.y<${STREET}.; if(!cross){ bool alongZ=e.x<${STREET}.; float a=alongZ?e.x:e.y,b=alongZ?f.y:f.x, l=alongZ?bl.y:bl.x; float m=ln(a-.18,.07); m=max(m,ln(a-5.4,.08)*step(.5,fract(b/9.))); float ed=min(b,l-b)-${STREET}.; m=max(m,step(1.2,ed)*step(ed,4.4)*smoothstep(.06,-.06,abs(fract(a/1.5)-.5)-.25)*step(a,10.)*.9); alb=mix(alb,vec3(.62,.56,.46),m*(.55+.4*n1.g)); } }
      else if(park){ float lake=length((p-vec2(660.,1000.))*vec2(1.,1.3)); if(lake<58.+8.*n1.r){ vec3 rf=reflect(-V,normalize(vec3((n2.a-.5)*.04,1.,(n2.r-.5)*.04))); c=mix(vec3(.03,.05,.045),skyTex(vec3(rf.x,abs(rf.y),rf.z),2.),.05+.95*pow(1.-sat(V.y),5.)); gl_FragColor=vec4(haze(c,vW),dofA(vW)); return; }
        float w=abs(fract((p.x+18.*sin(p.y*.03))/90.)-.5)*90.; w=min(w,abs(lake-72.)); alb=mix(vec3(.13,.19,.045),vec3(.24,.25,.07),n1.r)*(.6+.8*n2.g); alb=mix(alb,vec3(.50,.40,.28),smoothstep(2.6,2.,w)); }
      else { alb=vec3(.40,.35,.31)*(.7+.5*n1.g); if(tem) alb=vec3(.62,.52,.42)*(.75+.4*n1.r); vec2 s=abs(fract(vW.xz/(tem?3.:1.5))-.5); alb*=1.-.22*smoothstep(.47,.49,max(s.x,s.y))*near; if(min(e.x,e.y)<${STREET}.35) alb*=1.35; }
      c=alb*(SUNC*N.y*uSun.y*sh*.50+hemi(N)*ao);
      vec2 lp=mod(p,vec2(30.,25.))-vec2(15.,12.5); if(road<.5&&!park||road>.5) c+=alb*vec3(2.4,1.25,.45)*exp(-dot(lp,lp)*.035)*(1.-sh*.8)*.55;
      vec3 rf=reflect(-V,N); c+=skyTex(rf,5.)*pow(1.-sat(V.y),5.)*.28*(road>.5?1.:.4); c+=SUNC*ggx(normalize(N+vec3(n2.g-.5,0.,n2.r-.5)*.1),V,uSun,.45)*.05*sh;
      gl_FragColor=vec4(haze(c,vW),dofA(vW)); }` })); gm.frustumCulled = false; scene.add(gm);

  // ---- trees
  const tg = new GB(), blob = (x, y, z, r, s) => { const g = new THREE.IcosahedronGeometry(r, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = p.getX(i), b = p.getY(i), c = p.getZ(i), k = 1 + .30 * Math.sin(a * 2.1 + s) * Math.cos(b * 2.7 + s) + .22 * Math.sin(c * 3.3 + a * 2); p.setXYZ(i, a * k, b * k * .85, c * k); const l = Math.hypot(a, b, c); g.attributes.normal.setXYZ(i, a / l, b / l, c / l); } tg.add(g, '#4d6a22', .9, 0, 0, new THREE.Matrix4().setPosition(x, y, z)); };
  tg.rod([0, 0, 0], [0, 3.6, 0], .22, '#4a3626', .9, 0, 0, 5, .13); blob(.2, 5.2, 0, 2.2, 1); blob(1.5, 4.2, .9, 1.55, 3); blob(-1.3, 4.0, -.8, 1.5, 5);
  const tm = propMesh(tg.geo(), trees.length, { vert: 'p.xz+=vec2(sin(uTime*1.3+iA.x),cos(uTime*1.1+iA.z))*.02*max(p.y-2.,0.);', frag: /* glsl */`if(vL.y>2.9){ vec3 q=vW*2.4; float k=h31(floor(q)), k2=h31(floor(vW*5.)); float nv=sat(dot(N,V)); if(k2*.6+k*.4>nv*1.7+.12) discard; alb*=mix(vec3(.75,.8,.6),vec3(1.7,1.15,.45),vSeed)*(.45+.9*k2)*(.5+.5*smoothstep(3.,6.5,vL.y)); N=normalize(N+(h33(floor(vW*5.))-.5)*1.3); }`, post: 'if(vL.y>2.9) c+=alb*SUNC*pow(sat(dot(-V,uSun)),2.)*.35*sh;' });
  for (const t of trees) tm.put(t[0], 0, t[1], t[3] * 6.28, t[2], t[2], t[2], t[3]); tm.flush(); scene.add(tm);

  // ---- roof water tanks
  const wg = new GB(); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) wg.rod([a * 1.3, 0, b * 1.3], [a * 1.1, 3, b * 1.1], .11, '#3a2e26', .8); wg.rod([0, 3, 0], [0, 6.6, 0], 1.75, '#7a4f30', .85, 0, 0, 14); wg.add(new THREE.ConeGeometry(2, 1.5, 14), '#4d3a2c', .8, 0, 0, new THREE.Matrix4().setPosition(0, 7.35, 0)); for (const y of [3.5, 4.6, 5.7]) wg.rod([0, y, 0], [0, y + .09, 0], 1.8, '#2c2724', .6, 0, 0, 14);
  const wm = propMesh(wg.geo(), tank.length, { frag: 'if(length(vL.xz)>1.5&&vL.y>3.&&vL.y<6.6) alb*=.7+.5*h11(floor(atan(vL.x,vL.z)*9.)+vSeed*9.);' }); for (const t of tank) wm.put(...t, R() * 6, 1, 1, 1, R()); wm.flush(); scene.add(wm);

  // ---- temple prangs: a ribbed, redented tower with porcelain and gold bands
  const pg = new GB(), prof = [[23, 0], [23, 3], [20, 3.4], [20, 9], [17, 9.6], [17, 15], [14, 15.8], [14, 21], [11.5, 22], [11.5, 26], [8.4, 27], [8.0, 33], [7.2, 34], [7.6, 40], [7.7, 47], [7.2, 55], [6.1, 62], [4.4, 68], [2.4, 72], [1.1, 74], [.9, 77], [.35, 78], [.2, 86], [.01, 87]], P = [], I = [], C = [], M = [], ns = 48;
  prof.forEach(([r, y], j) => { for (let i = 0; i <= ns; i++) { const a = i / ns * Math.PI * 2, sq = Math.pow(Math.pow(Math.abs(Math.cos(a)), 3.2) + Math.pow(Math.abs(Math.sin(a)), 3.2), -1 / 3.2), rib = 1 + (y > 26 ? .06 : .02) * Math.sign(Math.cos(a * 12)), k = r * lerp(sq, 1, y > 60 ? .6 : 0) * rib; P.push(Math.cos(a) * k, y, Math.sin(a) * k); const gold = y > 68 || j % 4 === 1; C.push(...(gold ? [.95, .62, .20] : [.86, .78, .68])); M.push(gold ? .28 : .55, gold ? 1 : 0, 0); if (j && i < ns) { const b = (j - 1) * (ns + 1) + i, c = b + ns + 1; I.push(b, c, b + 1, b + 1, c, c + 1); } } });
  let pgeo = new THREE.BufferGeometry(); pgeo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); pgeo.setAttribute('aCol', new THREE.Float32BufferAttribute(C, 3)); pgeo.setAttribute('aMat', new THREE.Float32BufferAttribute(M, 3)); pgeo.setIndex(I); pgeo = pgeo.toNonIndexed(); pgeo.computeVertexNormals(); const pi = new THREE.InstancedBufferGeometry(); for (const k in pgeo.attributes) pi.setAttribute(k, pgeo.attributes[k]);
  const pm = propMesh(pi, 5, { side: THREE.DoubleSide, frag: /* glsl */`if(!gl_FrontFacing)N=-N; vec2 q=vec2(atan(vL.x,vL.z)*14.,vL.y*1.6); vec2 f=abs(fract(q)-.5); float k=h21(floor(q)); vec3 mo=k<.25?vec3(.12,.36,.40):k<.45?vec3(.62,.16,.10):k<.6?vec3(.90,.62,.16):vec3(.92,.86,.76); float fade=smoothstep(380.,60.,distance(uCam,vW)); if(me<.5) alb=mix(alb,mix(alb,mo,smoothstep(.42,.30,length(f)))*(.7+.3*smoothstep(.5,.44,max(f.x,f.y))),.75*fade);` });
  for (const [x, z, s] of PR) pm.put(TEM.x + x, 0, TEM.z + z, 0, s); pm.flush(); scene.add(pm);

  // ---- two cable-stayed bridges
  const bgB = new GB(), BL = 330, yD = 24; bgB.box(0, yD, 0, BL, 1.6, 20, '#6d6660', .8); bgB.box(0, yD + .85, 0, BL, .1, 17, '#2a2829', .8); for (const s of [-1, 1]) { bgB.box(0, yD + 1.5, s * 9.7, BL, 1, .25, '#d9b25c', .4, 1); for (let i = 0; i < 9; i++) bgB.box(-BL / 2 + 14 + i * 9, yD / 2, s * 6, 2.4, yD, 2.4, i > 2 ? '#7d746c' : '#7d746c', .9); }
  const tx = -70, tH = 112; for (const s of [-1, 1]) { bgB.rod([tx, 0, s * 17], [tx, 62, s * 3.4], 2.3, '#d8cdbd', .6, 0, 0, 8, 1.7); for (let i = 0; i < 15; i++) { const y = 64 + i * 2.6; bgB.rod([tx, y, s * 1.2], [tx + 26 + i * 13.4, yD + 1.4, s * 9], .16, '#e6bd55', .35, 1, .12, 4); bgB.rod([tx, y, s * 1.2], [tx - 12 - i * 5.4, yD + 1.4, s * 3], .16, '#e6bd55', .35, 1, .12, 4); } }
  bgB.rod([tx, 58, 0], [tx, tH - 6, 0], 3.2, '#d8cdbd', .6, 0, 0, 8, 2); bgB.add(new THREE.ConeGeometry(2.6, 12, 8), '#f0c04a', .25, 1, .1, new THREE.Matrix4().setPosition(tx, tH, 0)); bgB.box(tx, 40, 0, 3, 3, 18, '#d8cdbd', .7);
  const brm = propMesh(bgB.geo(), 2); for (const z of [500, 1900]) { brm.put(1200, 0, z); solids.push({ x: 1200, y: yD - 1.2, z, hx: BL / 2, hy: 3.5, hz: 10.5 }, { x: 1200 + tx, y: 58, z, hx: 3, hy: 58, hz: 3 }); } brm.flush(); scene.add(brm);

  // ---- the rooftop where แมวลุง keeps watch: stone corner pier, door hut, lights, plants
  const hs = solids.filter(b => Math.hypot(b.x - 1358, b.z - 847) < 12).sort((a, b) => b.y + b.hy - a.y - a.hy)[0], top = hs.y + hs.hy, perch = { x: hs.x + hs.hx - 1.5, y: top + 2.32, z: hs.z + hs.hz - 1.5 };
  const rg = new GB(), stone = '#a89a88', bx = (x, y, z, a, b, c, col, r, m, e, ry) => rg.box(x, y, z, a, b, c, col, r, m, e, ry); // origin: pier centre on the roof
  bx(0, .95, 0, 2.3, 1.9, 2.3, stone, .85); bx(0, .22, 0, 2.7, .44, 2.7, '#8e8172', .9); bx(0, 1.86, 0, 2.62, .16, 2.62, '#b6a894', .8); bx(0, 2.0, 0, 2.86, .14, 2.86, '#bfb19c', .8); bx(0, 2.2, 0, 2.66, .26, 2.66, '#b3a590', .85);
  for (const [a, b, r] of [[0, 1.16, 0], [1.16, 0, Math.PI / 2], [0, -1.16, 0], [-1.16, 0, Math.PI / 2]]) { bx(a, 1.1, b, 1.5, 1.0, .06, '#8f8271', .9, 0, 0, r); }
  const wire = (a, b, sag, n) => { let p = null; for (let i = 0; i <= n; i++) { const t = i / n, q = [lerp(a[0], b[0], t), lerp(a[1], b[1], t) - sag * 4 * t * (1 - t), lerp(a[2], b[2], t)]; if (p) rg.rod(p, q, .012, '#15110f', .8, 0, 0, 4); if (i % 2 === 1) { rg.rod(q, [q[0], q[1] - .12, q[2]], .03, '#1c1714', .6, 0, 0, 5); rg.add(new THREE.SphereGeometry(.075, 10, 8), '#ffb45a', .3, 0, 9, new THREE.Matrix4().setPosition(q[0], q[1] - .19, q[2])); } p = q; } };
  for (const [x, z] of [[-1.7, -8.5], [-8.5, -1.7], [-9, -9]]) rg.rod([x, 0, z], [x, 3.9, z], .05, '#2a2523', .5, .6, 0, 8); wire([-1.7, 3.85, -8.5], [-9, 3.85, -9], .5, 14); wire([-8.5, 3.85, -1.7], [-9, 3.85, -9], .5, 14); wire([-1.7, 3.85, -8.5], [-8.5, 3.85, -1.7], .7, 20);
  bx(-6.6, 1.5, -11.6, 4.4, 3, 3.4, '#8d5a44', .9); bx(-6.6, 3.08, -11.6, 4.9, .2, 3.9, '#574a42', .8); bx(-6.6, 1.1, -9.88, 1.1, 2.2, .1, '#27414a', .5); bx(-7.9, 1.8, -9.87, .8, .9, .08, '#ffc070', .3, 0, 2.6); bx(-5.3, 1.8, -9.87, .8, .9, .08, '#ffc070', .3, 0, 2.6); rg.add(new THREE.SphereGeometry(.13, 12, 8), '#ffd9a0', .3, 0, 8, new THREE.Matrix4().setPosition(-6.6, 2.5, -9.75));
  const pot = (x, z, s) => { rg.rod([x, 0, z], [x, .5 * s, z], .2 * s, '#a4552f', .8, 0, 0, 12, .28 * s); for (let i = 0; i < 26; i++) { const a = R() * 6.28, e = .5 + R() * .9, l = (.5 + R() * .7) * s, t = [x + Math.cos(a) * Math.cos(e) * l, .5 * s + Math.sin(e) * l, z + Math.sin(a) * Math.cos(e) * l]; rg.rod([x, .48 * s, z], t, .035 * s, ['#3f6a24', '#5a7f2c', '#2f5a28'][i % 3], .6, 0, 0, 3, .006); } };
  pot(-2.3, .1, 1.1); pot(-3.1, .3, .8); pot(.2, -2.6, 1.25); pot(.3, -3.7, .85); pot(-4.6, .2, 1.3); pot(.2, -5.4, 1.1);
  bx(-3.4, .45, -4.6, 1.9, .08, .5, '#6e4a2e', .7); for (const k of [-.8, .8]) bx(-3.4 + k, .2, -4.6, .08, .42, .45, '#2a2523', .5, .6); // bench
  rg.rod([-2.3, 0, -2.1], [-2.3, .13, -2.1], .26, '#d5dbe0', .25, .9, 0, 20, .3); // food bowl
  bx(-10.5, .9, -4.4, 1.5, 1.6, 1.1, '#9b9a96', .5, .4); bx(-10.5, .9, -6.2, 1.5, 1.6, 1.1, '#9b9a96', .5, .4); rg.rod([-9.2, 0, -12.5], [-9.2, 6.4, -12.5], .04, '#2a2523', .4, .8, 0, 6); for (let i = 0; i < 5; i++) rg.rod([-9.9 + i * .06, 5.2 + i * .26, -12.5], [-8.5 - i * .06, 5.2 + i * .26, -12.5], .018, '#3a3532', .4, .8, 0, 4);
  const rm = propMesh(rg.geo(), 1, { pre: SELF, uniforms: { uShOn: { value: 1 } }, sh: '*mix(1.,selfSh(vW+N*.02,.004),step(vL.y,2.6)*step(-2.,vL.x)*step(-2.,vL.z))', frag: /* glsl */`if(me<.1&&em<.1){ vec3 w=abs(N); w/=w.x+w.y+w.z; vec2 a=vL.zy,b=vL.xz,c2=vL.xy; vec4 q=texture(uNoise,a*.31)*w.x+texture(uNoise,b*.31)*w.y+texture(uNoise,c2*.31)*w.z, q2=texture(uNoise,a*1.9)*w.x+texture(uNoise,b*1.9)*w.y+texture(uNoise,c2*1.9)*w.z, q3=texture(uNoise,a*vec2(1.3,.12))*w.x+texture(uNoise,c2*vec2(1.3,.12))*w.z+q*w.y;
      float st=step(max(abs(vL.x),abs(vL.z)),1.45); alb*=mix(1.,(.62+.62*q.r)*(.78+.42*q2.g)*(.72+.45*q3.g),st*.9+.1); alb*=1.-st*.55*smoothstep(.60,.66,q2.b)*smoothstep(.45,.62,q.g); N=normalize(N+st*vec3(q2.r-.5,q2.g-.5,q2.b-.5)*.55); ro=mix(ro,ro-.35*smoothstep(.5,.7,q.r),st);
      vec3 r=vW-uCat; float ct=max(0.,1.-length(r.xz)/1.15); if(vL.y>2.3&&length(r)<4.) alb*=1.-.55*ct*ct*smoothstep(2.2,.6,uCat.y-vW.y); }` });
  rm.put(perch.x, top, perch.z); rm.flush(); scene.add(rm);

  // ---- traffic
  const cg = new GB(); const pro = [[-2.2, .35], [-2.25, .8], [-1.55, .95], [-1.0, 1.42], [.55, 1.42], [1.15, .95], [2.1, .82], [2.25, .4]]; { const sh = new THREE.Shape(pro.map(p => new THREE.Vector2(...p))), ex = new THREE.ExtrudeGeometry(sh, { depth: 1.7, bevelEnabled: false }); ex.translate(0, 0, -.85); ex.rotateY(-Math.PI / 2); cg.add(ex, '#ffffff', .28, .0); }
  cg.box(0, 1.18, -.2, 1.74, .34, 1.5, '#0b0d10', .1); cg.box(0, .3, 0, 1.6, .3, 3.9, '#0a0a0a', .9); for (const s of [-1, 1]) { cg.box(s * .6, .72, 2.22, .35, .16, .12, '#fff2d0', .4, 0, 7); cg.box(s * .6, .76, -2.22, .4, .14, .12, '#ff1a08', .4, 0, 5); }
  const nCar = 760, cm = propMesh(cg.geo(), nCar, { vert: 'float tr=uTime*iR.z; if(iR.w>.5){a.x=mod(a.x+tr,CITY);}else{a.z=mod(a.z+tr,CITY);}', frag: 'if(alb.r>.99&&em<.1&&alb.g>.99){ float s=vSeed; alb=s<.2?vec3(.75):s<.38?vec3(.03):s<.52?vec3(.85,.14,.35):s<.66?vec3(.85,.55,.03):s<.78?vec3(.05,.30,.12):s<.9?vec3(.05,.12,.35):vec3(.45,.03,.02);} em*=1.6;' });
  for (let i = 0; i < nCar; i++) { const alongX = R() < .35, dir = R() < .5 ? 1 : -1, ln = R() < .5 ? 2.8 : 7.6; if (alongX) { const r = [5, 19][R() * 2 | 0]; const y = yD + .9; const onB = R() < .5; if (onB) cm.put((R() * 4 | 0) * BX + 20 + R() * 80 + (R() < .5 ? 1320 : 0), 0, (R() * NZ | 0) * BZ + 7.8 * dir, dir > 0 ? Math.PI / 2 : -Math.PI / 2, 1, 1, 1, R(), 0, 0, 0, 1); else { const k = cm.n; cm.put(RIV0 + R() * 240 - 0, y, (R() < .5 ? 500 : 1900) + dir * 4, dir > 0 ? Math.PI / 2 : -Math.PI / 2, 1, 1, 1, R(), 0, 0, 0, 1); } } else { let c = R() * NX | 0; if ((c > 8 && c < 12) || c === 5 || c === 6) c = 13; cm.put(c * BX - ln * dir, 0, R() * CITY, dir > 0 ? 0 : Math.PI, 1, 1, 1, R(), 0, 0, dir * (9 + R() * 6), 0); } }
  cm.flush(); scene.add(cm);

  // ---- collision lookup
  const cellS = 40, NC = CITY / cellS, grid = Array.from({ length: NC * NC }, () => []); for (const b of solids) for (let i = Math.floor((b.x - b.hx - 3) / cellS); i <= Math.floor((b.x + b.hx + 3) / cellS); i++) for (let j = Math.floor((b.z - b.hz - 3) / cellS); j <= Math.floor((b.z + b.hz + 3) / cellS); j++) grid[((j + NC) % NC) * NC + (i + NC) % NC].push(b);
  const mod = v => ((v % CITY) + CITY) % CITY;
  /* pushes point p (radius r) out of buildings; returns the hit normal or null */
  const hitN = new THREE.Vector3(); const collide = (p, r) => { let hit = null; const x = mod(p.x), z = mod(p.z); for (const b of grid[(z / cellS | 0) * NC + (x / cellS | 0)]) { const dx = wrapN(x - b.x, 0), dz = wrapN(z - b.z, 0), ax = b.hx + r - Math.abs(dx), az = b.hz + r - Math.abs(dz), up = b.y + b.hy + r - p.y, dn = p.y - (b.y - r); if (ax > 0 && az > 0 && up > 0 && dn > 0) { const m = Math.min(ax, az, up, b.y > 5 ? dn : 1e9); hit = hitN; if (m === up) { p.y += up; hit.set(0, 1, 0); } else if (m === ax) { p.x += Math.sign(dx) * ax; hit.set(Math.sign(dx), 0, 0); } else if (m === az) { p.z += Math.sign(dz) * az; hit.set(0, 0, Math.sign(dz)); } else { p.y -= dn; hit.set(0, -1, 0); } } } return hit; };
  const inside = (x, y, z, r) => { x = mod(x); z = mod(z); for (const b of grid[(z / cellS | 0) * NC + (x / cellS | 0)]) if (Math.abs(wrapN(x - b.x, 0)) < b.hx + r && Math.abs(wrapN(z - b.z, 0)) < b.hz + r && y > b.y - r && y < b.y + b.hy + r) return true; return false; };
  solids.push({ x: perch.x, y: top, z: perch.z, hx: 1.35, hy: 2.3, hz: 1.35 }); { const k = solids[solids.length - 1]; for (let i = Math.floor((k.x - 5) / cellS); i <= Math.floor((k.x + 5) / cellS); i++) for (let j = Math.floor((k.z - 5) / cellS); j <= Math.floor((k.z + 5) / cellS); j++) grid[j * NC + i].push(k); }
  return { perch, boxes: boxes.length / 8, trees: trees.length, roofs, heightAt, collide, inside, meshes: { bm, gm, tm, cm } };
}
function skyMesh() {
  const m = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 16), mat({ side: THREE.BackSide, depthWrite: false, depthTest: false, vertexShader: `varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position*50.,1.);gl_Position=p;}`,
    fragmentShader: /* glsl */`varying vec3 vD;void main(){vec3 d=normalize(vD);vec3 c=skyTex(d,0.);if(d.y<.004)c=mix(atmo(vec3(d.x,.015,d.z)),c,smoothstep(-.01,.004,d.y));float s=dot(d,uSun);float cl=sat((dot(c,vec3(.33))-.2)*1.);c+=vec3(1.,.72,.42)*(smoothstep(.99955,.99972,s)*26.+pow(sat(s),900.)*2.2);gl_FragColor=vec4(c,uDof.w);}` })); m.frustumCulled = false; m.renderOrder = -10; return m;
}
