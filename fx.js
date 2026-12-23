/* Frame pipeline (HDR, bloom, sun shafts, grade), particles, contrails, clouds and sound. */
'use strict';
class Pipeline {
  constructor(r) {
    this.r = r; const gl = r.getContext(); this.hdr = !!(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float')); this.type = this.hdr ? THREE.HalfFloatType : THREE.UnsignedByteType;
    this.scene = new THREE.Scene(); this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.q.frustumCulled = false; this.scene.add(this.q);
    const P = (f, u) => new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: Object.assign({ t: { value: null }, px: { value: new THREE.Vector2() } }, u), vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'precision highp float;varying vec2 u;uniform sampler2D t;uniform vec2 px;' + f });
    this.mPre = P(`void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(i%2,i/2)*2.-1.;vec3 s=min(texture2D(t,u+o*px).rgb,vec3(24.));c+=s/(1.+max(s.r,max(s.g,s.b))*.25);}c*=.25;float l=max(c.r,max(c.g,c.b));c*=smoothstep(.9,2.2,l);gl_FragColor=vec4(c,1.);}`);
    this.mDown = P(`void main(){vec3 c=texture2D(t,u).rgb*4.;for(int i=0;i<4;i++){vec2 o=vec2(i%2,i/2)*2.-1.;c+=texture2D(t,u+o*px).rgb;}gl_FragColor=vec4(c*.125,1.);}`);
    this.mUp = P(`void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(i%2,i/2)*2.-1.;c+=texture2D(t,u+o*px*.5).rgb*2.;}vec2 a=vec2(px.x,0.),b=vec2(0.,px.y);c+=texture2D(t,u+a).rgb+texture2D(t,u-a).rgb+texture2D(t,u+b).rgb+texture2D(t,u-b).rgb;gl_FragColor=vec4(c/12.,1.);}`, {}); this.mUp.blending = THREE.CustomBlending; this.mUp.blendSrc = this.mUp.blendDst = THREE.OneFactor;
    this.mRay = P(`uniform vec2 sun;uniform float on;void main(){vec3 c=vec3(0.);vec2 d=(sun-u)*.86/22.,p=u;p+=d*fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))));float w=1.;for(int i=0;i<22;i++){c+=texture2D(t,p).rgb*w;w*=.95;p+=d;}gl_FragColor=vec4(c*on/14.,1.);}`, { sun: { value: new THREE.Vector2() }, on: { value: 0 } });
    this.mDof = P(`uniform float R,asp;void main(){vec4 c0=texture2D(t,u);vec3 c=vec3(0.);float w=0.;float j=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))*6.28;for(int i=0;i<40;i++){float r=sqrt((float(i)+.5)/40.),a=float(i)*2.39996+j;vec4 s=texture2D(t,u+vec2(cos(a)/asp,sin(a))*r*R);float k=smoothstep(r-.12,r+.12,s.a)+.0005;vec3 q=min(s.rgb,vec3(18.));k*=1.+.35*max(q.r,max(q.g,q.b));c+=q*k;w+=k;}gl_FragColor=vec4(c/w,1.);}`, { R: { value: .016 }, asp: { value: 1 } });
    this.mOut = P(`uniform sampler2D bl,ry,df;uniform float dofOn;uniform float boost,time,hurt,fade,asp;uniform vec2 sun;
      vec3 tm(vec3 x){x*=.80;return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
      void main(){vec2 q=u-.5;float r=dot(q,q);vec3 c;float b=boost*smoothstep(.05,.45,r);
        if(b>.01||hurt>.01){c=vec3(0.);float j=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))));for(int i=0;i<7;i++){float k=(float(i)+j)/7.;vec2 o=q*k*(b*.13+hurt*.015);vec3 s=vec3(texture2D(t,u-o*1.05).r,texture2D(t,u-o).g,texture2D(t,u-o*.95).b);c+=min(s,vec3(12.));}c/=7.;}else c=min(texture2D(t,u).rgb,vec3(40.));
        if(dofOn>.01){vec4 s=texture2D(t,u);c=mix(c,texture2D(df,u).rgb,smoothstep(.03,.30,s.a));}
        c+=texture2D(bl,u).rgb*.085+texture2D(ry,u).rgb*vec3(1.,.72,.45)*.55; c*=1.-r*.62; c+=vec3(.9,.06,.02)*hurt*r;
        c=tm(c); float l=dot(c,vec3(.3,.59,.11)); c=mix(vec3(l),c,1.13); c=mix(c,c*c*(3.-2.*c),.22); c+=vec3(-.006,.0,.018)*(1.-l)+vec3(.012,.004,-.012)*l;
        c=pow(max(c,0.),vec3(1./2.2)); c+=(fract(sin(dot(gl_FragCoord.xy+time*60.,vec2(12.9898,78.233)))*43758.5)-.5)*.016; gl_FragColor=vec4(c*fade,1.);}`, { df: { value: null }, dofOn: { value: 0 }, bl: { value: null }, ry: { value: null }, boost: { value: 0 }, time: U.uTime, hurt: { value: 0 }, fade: { value: 1 }, sun: { value: new THREE.Vector2() }, asp: { value: 1 } });
    this.rts = [];
  }
  size(w, h) {
    this.rts.forEach(x => x.dispose()); const mk = (w, h, o) => { const t = new THREE.WebGLRenderTarget(Math.max(2, w | 0), Math.max(2, h | 0), Object.assign({ type: this.type, depthBuffer: false }, o)); this.rts.push(t); return t; }; this.rts = [];
    this.main = mk(w, h, { depthBuffer: true, samples: 4 }); this.b = []; for (let i = 0; i < 6; i++) this.b.push(mk(w >> (i + 2), h >> (i + 2))); this.ray = mk(w >> 3, h >> 3); this.dof = mk(w >> 1, h >> 1);
  }
  pass(m, src, dst) { m.uniforms.t.value = src.texture; m.uniforms.px.value.set(1 / src.width, 1 / src.height); this.q.material = m; this.r.setRenderTarget(dst); this.r.render(this.scene, this.cam); }
  render(scene, cam) {
    const r = this.r, b = this.b; r.setRenderTarget(this.main); r.clear(); r.render(scene, cam);
    this.pass(this.mPre, this.main, b[0]); const v = new THREE.Vector3().copy(SUN).multiplyScalar(500).add(cam.position).project(cam), f = SUN.dot(cam.getWorldDirection(new THREE.Vector3()));
    this.mRay.uniforms.sun.value.set(v.x * .5 + .5, v.y * .5 + .5); this.mRay.uniforms.on.value = clamp((f - .25) * 1.8, 0, 1); this.pass(this.mDown, b[0], this.ray); const tmp = b[1]; this.pass(this.mRay, this.ray, tmp); this.pass(this.mDown, tmp, this.ray);
    for (let i = 1; i < 6; i++) this.pass(this.mDown, b[i - 1], b[i]); r.autoClear = false; for (let i = 5; i > 0; i--) this.pass(this.mUp, b[i], b[i - 1]);
    const dn = U.uDof.value.w; this.mOut.uniforms.dofOn.value = dn; if (dn > .01) { this.mDof.uniforms.asp.value = this.main.width / this.main.height; this.pass(this.mDof, this.main, this.dof); this.mOut.uniforms.df.value = this.dof.texture; }
    this.mOut.uniforms.bl.value = b[0].texture; this.mOut.uniforms.ry.value = this.ray.texture; this.pass(this.mOut, this.main, null); r.autoClear = true;
  }
}

/* additive sparks */
class Sparks {
  constructor(scene, n = 420) { this.n = n; this.i = 0; this.p = new Float32Array(n * 3); this.v = new Float32Array(n * 3); this.c = new Float32Array(n * 4); this.s = new Float32Array(n * 2); const g = this.g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(this.p, 3)); g.setAttribute('c', new THREE.BufferAttribute(this.c, 4)); g.setAttribute('s', new THREE.BufferAttribute(this.s, 2)); this.k = { value: 800 };
    const m = new THREE.Points(g, mat({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { k: this.k }, vertexShader: `attribute vec4 c;attribute vec2 s;uniform float k;varying vec4 vC;void main(){vC=c;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=c.a>0.?min(s.x*k/max(-p.z,.5),160.):0.;}`, fragmentShader: `varying vec4 vC;void main(){float d=length(gl_PointCoord-.5)*2.;float a=exp(-d*d*5.)-.007;if(a<=0.)discard;gl_FragColor=vec4(vC.rgb*a*vC.a,1.);}` })); m.frustumCulled = false; scene.add(m); this.life = new Float32Array(n); this.max = new Float32Array(n); this.dr = new Float32Array(n); }
  emit(x, y, z, vx, vy, vz, col, size, life, drag = 2) { const i = this.i = (this.i + 1) % this.n; this.p.set([x, y, z], i * 3); this.v.set([vx, vy, vz], i * 3); this.c.set([col[0], col[1], col[2], 1], i * 4); this.s[i * 2] = size; this.life[i] = this.max[i] = life; this.dr[i] = drag; }
  burst(p, n, sp, col, size, life, base) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, b = Math.random() * 2 - 1, c = Math.sqrt(1 - b * b), s = sp * (.3 + .7 * Math.random()); this.emit(p.x, p.y, p.z, Math.cos(a) * c * s + (base ? base.x : 0), b * s + (base ? base.y : 0), Math.sin(a) * c * s + (base ? base.z : 0), col, size * (.5 + Math.random()), life * (.5 + Math.random() * .6)); } }
  step(dt) { for (let i = 0; i < this.n; i++) if (this.life[i] > 0) { this.life[i] -= dt; const k = i * 3, d = Math.exp(-this.dr[i] * dt); for (let c = 0; c < 3; c++) { this.v[k + c] *= d; this.p[k + c] += this.v[k + c] * dt; } this.c[i * 4 + 3] = Math.max(0, this.life[i] / this.max[i]); } else this.c[i * 4 + 3] = 0; for (const k in this.g.attributes) this.g.attributes[k].needsUpdate = true; }
}
/* fading ribbon behind a paw */
class Trail {
  constructor(scene, w, col) { this.N = 34; this.w = w; this.h = []; this.a = 0; const g = this.g = new THREE.BufferGeometry(); this.p = new Float32Array(this.N * 6); this.k = new Float32Array(this.N * 4); g.setAttribute('position', new THREE.BufferAttribute(this.p, 3)); g.setAttribute('k', new THREE.BufferAttribute(this.k, 2)); const I = []; for (let i = 0; i < this.N - 1; i++) I.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); g.setIndex(I);
    this.m = new THREE.Mesh(g, mat({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { col: { value: new THREE.Vector3(...col) } }, vertexShader: 'attribute vec2 k;varying vec2 vK;void main(){vK=k;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 vK;uniform vec3 col;void main(){float e=1.-abs(vK.x);gl_FragColor=vec4(col*vK.y*e*e*(1.+2.*smoothstep(.7,1.,e)),1.);}' })); this.m.frustumCulled = false; scene.add(this.m); }
  step(pt, on, dt, cam) { this.a = damp(this.a, on, 7, dt); this.h.unshift([pt.x, pt.y, pt.z, this.a]); if (this.h.length > this.N) this.h.pop(); this.m.visible = this.a > .01 || this.h.some(h => h[3] > .01); if (!this.m.visible) return; const h = this.h, t = new THREE.Vector3(), v = new THREE.Vector3(); for (let i = 0; i < this.N; i++) { const a = h[Math.min(i, h.length - 1)], b = h[Math.min(i + 1, h.length - 1)]; t.set(a[0] - b[0], a[1] - b[1], a[2] - b[2]); v.set(a[0] - cam.x, a[1] - cam.y, a[2] - cam.z); t.cross(v).normalize().multiplyScalar(this.w * (1 + i * .05)); this.p.set([a[0] + t.x, a[1] + t.y, a[2] + t.z, a[0] - t.x, a[1] - t.y, a[2] - t.z], i * 6); const f = a[3] * Math.pow(1 - i / (this.N - 1), 1.4); this.k.set([-1, f, 1, f], i * 4); } this.g.attributes.position.needsUpdate = this.g.attributes.k.needsUpdate = true; }
}
/* soft cloud puffs to fly through, and wind streaks near the camera */
function puffs(scene) {
  const n = 46, g = new THREE.InstancedBufferGeometry(), b = new THREE.PlaneGeometry(1, 1), A = new Float32Array(n * 4), B = new Float32Array(n * 2), R = mulberry(77); for (let i = 0; i < n; i++) { A.set([R() * CITY, 150 + R() * 150, R() * CITY, 50 + R() * 95], i * 4); B.set([R() * 9, R()], i * 2); }
  g.setAttribute('position', b.attributes.position); g.setIndex(b.index); g.setAttribute('iA', new THREE.InstancedBufferAttribute(A, 4)); g.setAttribute('iB', new THREE.InstancedBufferAttribute(B, 2)); g.instanceCount = n;
  const m = new THREE.Mesh(g, mat({ transparent: true, depthWrite: false, vertexShader: WRAP + `attribute vec4 iA;attribute vec2 iB;varying vec3 vW;varying vec2 vU;varying vec2 vS;void main(){vec3 a=wrapP(iA.xyz+vec3(uTime*2.,0.,0.));vec3 r=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]),u=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);vU=position.xy*2.;vS=iB;vW=a+(r*position.x*1.7+u*position.y*.62)*iA.w;gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}`,
    fragmentShader: `varying vec3 vW;varying vec2 vU,vS;void main(){vec2 q=vU*.16+vS*3.;float n=texture(uNoise,q).r*.6+texture(uNoise,q*3.1).g*.3+texture(uNoise,q*7.).g*.12;float r=length(vU);float a=smoothstep(.30,.75,n+.42*(1.-r)-.16)*smoothstep(1.,.55,r);float d=distance(uCam,vW);a*=smoothstep(8.,70.,d)*.62;if(a<.004)discard;vec3 V=normalize(vW-uCam);float s=sat(dot(V,uSun));vec3 c=mix(vec3(.46,.40,.50),vec3(1.05,.72,.54),sat(vU.y*.5+.5+n-.4))+vec3(1.,.6,.3)*pow(s,6.)*(1.2-a);gl_FragColor=vec4(haze(c,vW),a);}` })); m.frustumCulled = false; m.renderOrder = 5; scene.add(m);
}
function streaks(scene) {
  const n = 90, g = new THREE.InstancedBufferGeometry(), A = new Float32Array(n * 4), R = mulberry(9); for (let i = 0; i < n * 4; i++) A[i] = R(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, -1, 1, 0, 1, 1, 0], 3)); g.setIndex([0, 1, 2, 1, 3, 2]); g.setAttribute('iA', new THREE.InstancedBufferAttribute(A, 4)); g.instanceCount = n;
  const u = { vel: { value: new THREE.Vector3(0, 0, 1) }, on: { value: 0 } }, m = new THREE.Mesh(g, mat({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: u, vertexShader: `attribute vec4 iA;uniform vec3 vel;uniform float on;varying vec2 k;void main(){vec3 s=vec3(36.,26.,36.);vec3 p=mod(iA.xyz*s-uCam+s*.5,s)-s*.5+uCam;vec3 d=normalize(vel);vec3 r=normalize(cross(d,p-uCam+.001));vec3 w=p+d*(position.y-.5)*length(vel)*.05+r*position.x*.012;k=vec2(position.x,position.y);float ds=length(p-uCam);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);k.y=on*smoothstep(2.,6.,ds)*smoothstep(18.,11.,ds)*(1.-abs(position.y*2.-1.)*.2);}`, fragmentShader: `varying vec2 k;void main(){gl_FragColor=vec4(vec3(1.,.86,.72)*k.y*(1.-abs(k.x)),1.);}` })); m.frustumCulled = false; scene.add(m); return u;
}

/* ---- sound: everything is synthesised ---- */
class Sound {
  constructor() { this.on = true; }
  start() {
    if (this.c) { this.c.resume(); return; } const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; const c = this.c = new AC(); this.out = c.createGain(); this.out.gain.value = this.on ? .8 : 0; const cp = c.createDynamicsCompressor(); cp.threshold.value = -16; cp.ratio.value = 5; this.out.connect(cp).connect(c.destination);
    const N = c.sampleRate * 2, b = this.nb = c.createBuffer(1, N, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < N; i++) d[i] = Math.random() * 2 - 1;
    const ir = c.createBuffer(2, c.sampleRate * 1.8, c.sampleRate); for (let ch = 0; ch < 2; ch++) { const x = ir.getChannelData(ch); for (let i = 0; i < x.length; i++) x[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / x.length, 2.6); } this.rv = c.createConvolver(); this.rv.buffer = ir; const rg = c.createGain(); rg.gain.value = .35; this.rv.connect(rg).connect(this.out);
    this.mus = c.createGain(); this.mus.gain.value = .5; this.mus.connect(this.out); this.mus.connect(this.rv);
    const w = c.createBufferSource(); w.buffer = b; w.loop = true; this.wf = c.createBiquadFilter(); this.wf.type = 'bandpass'; this.wf.Q.value = .6; this.wf.frequency.value = 400; this.wg = c.createGain(); this.wg.gain.value = 0; w.connect(this.wf).connect(this.wg).connect(this.out); w.start(); this.step = 0; this.next = c.currentTime + .1; this.inten = 0; c.resume();
  }
  mute(m) { this.on = !m; if (this.c) this.out.gain.setTargetAtTime(m ? 0 : .8, this.c.currentTime, .03); }
  env(g, t, a, d, v) { g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); }
  osc(type, f, t, a, d, v, dst, o = {}) { const c = this.c, x = c.createOscillator(), g = c.createGain(); x.type = type; x.frequency.setValueAtTime(f, t); if (o.to) x.frequency.exponentialRampToValueAtTime(o.to, t + a + d); if (o.det) x.detune.value = o.det; this.env(g, t, a, d, v); let n = x; if (o.lp) { const l = c.createBiquadFilter(); l.type = 'lowpass'; l.frequency.setValueAtTime(o.lp, t); if (o.lp2) l.frequency.exponentialRampToValueAtTime(o.lp2, t + a + d); x.connect(l); n = l; } n.connect(g).connect(dst || this.out); x.start(t); x.stop(t + a + d + .05); return x; }
  noise(t, d, v, f, q = 1, type = 'bandpass', dst, f2) { const c = this.c, s = c.createBufferSource(), g = c.createGain(), l = c.createBiquadFilter(); s.buffer = this.nb; l.type = type; l.frequency.setValueAtTime(f, t); if (f2) l.frequency.exponentialRampToValueAtTime(f2, t + d); l.Q.value = q; this.env(g, t, .004, d, v); s.connect(l).connect(g).connect(dst || this.out); s.start(t, Math.random()); s.stop(t + d + .05); }
  tick(speed, boost, play) {
    if (!this.c || this.c.state !== 'running') return; const c = this.c, n = c.currentTime; this.wg.gain.setTargetAtTime(.03 + .10 * speed + .16 * boost, n, .15); this.wf.frequency.setTargetAtTime(280 + 500 * speed + 900 * boost, n, .2);
    const s16 = 60 / 128 / 4, M = this.mus, hz = m => 440 * Math.pow(2, (m - 69) / 12); if (this.next < n - .3) this.next = n + .05;
    while (this.next < n + .14) {
      const t = this.next, k = this.step % 64, bar = k >> 4, b = k & 15, sec = (this.step >> 6) % 4, ch = [[50, 57, 62, 65], [46, 53, 58, 62], [41, 48, 57, 60], [48, 55, 60, 64]][bar];
      if (b === 0) for (const m of ch.slice(1)) for (const dt of [-7, 7]) this.osc('sawtooth', hz(m), t, .25, s16 * 16, .028, M, { det: dt, lp: play ? 1300 : 700 });
      if (play) { if (b % 2 === 0) this.osc('sawtooth', hz(ch[0] - 12 + (b === 14 ? 12 : 0)), t, .005, .16, .15, M, { lp: 700, lp2: 140 });
        if ([0, 6, 10].includes(b)) this.osc('sine', 130, t, .002, .28, .55, M, { to: 42 }); if (b === 4 || b === 12) { this.noise(t, .16, .22, 1700, .7, 'bandpass', M); this.osc('triangle', 190, t, .002, .1, .14, M, { to: 110 }); } if (sec > 0 && b % 2 === 0) this.noise(t, .035, .05, 8500, 1, 'highpass', M); }
      // mallet line in a pentatonic, like a ranat
      const mel = [[74, 0, 77, 79, 0, 81, 79, 77, 74, 0, 72, 74, 77, 0, 74, 0], [77, 0, 74, 72, 0, 70, 72, 74, 77, 0, 79, 81, 79, 0, 77, 0], [81, 0, 84, 81, 0, 79, 77, 79, 81, 0, 79, 77, 74, 0, 72, 0], [79, 0, 76, 79, 0, 84, 81, 79, 76, 0, 74, 72, 74, 76, 79, 81]][bar][b]; if (mel && (sec % 2 || !play)) { this.osc('sine', hz(mel), t, .002, .32, play ? .13 : .08, M); this.osc('triangle', hz(mel) * 3, t, .001, .07, .04, M); }
      if (play && sec >= 2 && b % 8 === 0) for (const dt of [-9, 0, 9]) this.osc('sawtooth', hz([[62, 69], [65, 70], [69, 72], [67, 72]][bar][b >> 3]), t, .03, s16 * 7, .034, M, { det: dt, lp: 2400, lp2: 900 });
      this.next += s16; this.step++;
    }
  }
  fish(n) { if (!this.c) return; const t = this.c.currentTime, s = [0, 2, 5, 7, 9][n % 5] + 12 * Math.min(2, n / 5 | 0), f = 660 * Math.pow(2, s / 12); this.osc('triangle', f, t, .002, .16, .16); this.osc('sine', f * 2, t + .03, .002, .2, .09, this.rv); }
  ring() { if (!this.c) return; const t = this.c.currentTime;[0, 4, 7, 12].forEach((s, i) => this.osc('triangle', 587 * Math.pow(2, s / 12), t + i * .045, .003, .4, .13, this.rv)); this.noise(t, .5, .16, 900, .8, 'bandpass', null, 5000); }
  hit() { if (!this.c) return; const t = this.c.currentTime; this.osc('sine', 160, t, .002, .4, .7, null, { to: 38 }); this.noise(t, .3, .4, 700, .5); }
  whoosh() { if (!this.c) return; const t = this.c.currentTime; this.noise(t, .8, .4, 300, .7, 'bandpass', null, 2600); this.osc('sine', 70, t, .02, .6, .5, null, { to: 34 }); }
  boom() { if (!this.c) return; const t = this.c.currentTime; this.osc('sine', 95, t, .003, .9, .8, null, { to: 28 }); this.noise(t, .9, .45, 1600, .4, 'lowpass', null, 120); }
  /* "me-ow": sawtooth glottis through two gliding formants */
  meow(p = 1, v = .5, len = .62, when = 0) { if (!this.c) return; const c = this.c, t = c.currentTime + when, o = c.createOscillator(), g = c.createGain(), l = c.createOscillator(), lg = c.createGain(); o.type = 'sawtooth'; const F = (a, ...pts) => { a.setValueAtTime(pts[0][1], t); for (const [x, y] of pts.slice(1)) a.linearRampToValueAtTime(y, t + x * len); }; F(o.frequency, [0, 480 * p], [.25, 760 * p], [.6, 640 * p], [1, 360 * p]); l.frequency.value = 7; lg.gain.value = 12 * p; l.connect(lg).connect(o.frequency); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + .07); g.gain.setValueAtTime(v, t + len * .55); g.gain.exponentialRampToValueAtTime(.0001, t + len); for (const [q, a, pts] of [[7, 1, [[0, 420], [.22, 950], [.6, 900], [1, 480]]], [9, .8, [[0, 2300], [.22, 1900], [.6, 1350], [1, 850]]], [8, .25, [[0, 3300], [1, 2800]]]]) { const f = c.createBiquadFilter(), fg = c.createGain(); f.type = 'bandpass'; f.Q.value = q; fg.gain.value = a; F(f.frequency, ...pts.map(([x, y]) => [x, y * Math.pow(p, .4)])); o.connect(f).connect(fg).connect(g); } g.connect(this.out); g.connect(this.rv); o.start(t); l.start(t); o.stop(t + len + .05); l.stop(t + len + .05); }
  end() { if (!this.c) return; const t = this.c.currentTime;[74, 70, 69, 62].forEach((m, i) => this.osc('triangle', 440 * Math.pow(2, (m - 69) / 12), t + i * .16, .01, .5, .2, this.rv)); }
}

function birds(scene) {
  const g = new GB(), T = (a, b, c, n) => { const t = new THREE.BufferGeometry(); t.setAttribute('position', new THREE.Float32BufferAttribute([...a, ...b, ...c], 3)); t.computeVertexNormals(); g.add(t, '#2b2730', .8); }; T([0, 0, .5], [0, 0, -.35], [1.15, 0, -.25]); T([0, 0, .5], [-1.15, 0, -.25], [0, 0, -.35]); T([0, .03, .55], [.09, 0, -.5], [-.09, 0, -.5]);
  const m = propMesh(g.geo(), 54, { side: THREE.DoubleSide, vert: 'p.y+=abs(p.x)*sin(uTime*(8.+3.*fract(iB.w*7.))+iB.w*40.)*.75; float an=uTime*iR.z+iB.w*.9; a.xz+=vec2(cos(an),sin(an))*iR.w; m=rY(-an);' }), R = mulberry(4);
  for (const [x, y, z, r, w] of [[1440, 92, 960, 70, .13], [1300, 78, 760, 55, -.15], [1250, 60, 1050, 90, .1], [1600, 150, 1200, 110, .08]]) for (let i = 0; i < 13; i++) m.put(x + R() * 26, y + R() * 14, z + R() * 26, 0, w > 0 ? .8 : .8, .8, w > 0 ? .8 : -.8, R() * .9, 0, 0, w, r + R() * 14); m.flush(); scene.add(m);
}
