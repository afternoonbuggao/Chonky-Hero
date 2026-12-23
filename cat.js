/* แมวลุง: skinned mesh, shell fur, costume, eyes and a cloth cape. */
'use strict';
const SKIN = /* glsl */`
uniform mat4 uB[23]; uniform mat4 uM; attribute vec4 aBI, aBW;
mat4 skinM(){return uB[int(aBI.x)]*(1.-aBW.y-aBW.z-aBW.w)+uB[int(aBI.y)]*aBW.y+uB[int(aBI.z)]*aBW.z+uB[int(aBI.w)]*aBW.w;}
`;
const SELF = /* glsl */`
uniform sampler2D uShT; uniform mat4 uShM; uniform float uShOn;
float selfSh(vec3 p,float bias){
  if(uShOn<.5) return 1.;
  vec3 q=(uShM*vec4(p,1.)).xyz*.5+.5; if(any(lessThan(q,vec3(0.)))||any(greaterThan(q,vec3(1.)))) return 1.;
  float s=0.; float a=h21(gl_FragCoord.xy)*6.28; mat2 r=mat2(cos(a),sin(a),-sin(a),cos(a));
  for(int i=0;i<5;i++){float t=float(i)*2.4; vec2 o=r*vec2(cos(t),sin(t))*sqrt(float(i)+.3)*.0032; s+=step(q.z-bias,texture(uShT,q.xy+o).r);}
  return s*.2;
}`;
let CATGEO = null;
function catGeo() {
  if (CATGEO) return CATGEO; const C = CATMESH, G = {};
  const mk = (p, n, c, bi, bw, i, extra) => {
    const g = new THREE.InstancedBufferGeometry(); g.instanceCount = 1;
    g.setAttribute('position', new THREE.BufferAttribute(b64(p, Int16Array), 4, true)); g.setAttribute('aN', new THREE.BufferAttribute(b64(n, Int8Array), 4, true));
    g.setAttribute('aC', new THREE.BufferAttribute(b64(c, Uint8Array), 4, true)); g.setAttribute('aBI', new THREE.BufferAttribute(b64(bi, Uint8Array), 4, false));
    g.setAttribute('aBW', new THREE.BufferAttribute(b64(bw, Uint8Array), 4, true)); if (extra) g.setAttribute('aD', new THREE.BufferAttribute(b64(extra, Int8Array), 4, true));
    g.setIndex(new THREE.BufferAttribute(b64(i, Uint16Array), 1)); return g;
  };
  G.body = mk(C.p, C.n, C.c, C.bi, C.bw, C.i, C.d); G.low = mk(C.lp, C.ln, C.lc, C.lbi, C.lbw, C.li, C.ld);
  G.gear = mk(C.gp, C.gn, C.gc, C.gbi, C.gbw, C.gi);
  return CATGEO = G;
}
const BODY_V = SKIN + /* glsl */`
attribute vec4 aN, aC, aD; uniform float uN, uWind; varying vec3 vB, vW, vNn, vDd, vBn; varying vec4 vC; varying float vH, vAo;
void main(){
  float h=float(gl_InstanceID)/uN; vH=h; vec3 p=position.xyz*1.2; vB=p; vC=vec4(aC.rgb*aC.rgb,aC.a); vAo=aN.w*127./127.; vBn=aN.xyz;
  mat4 m=uM*skinM(); vec3 n=normalize(mat3(m)*aN.xyz), d=normalize(mat3(m)*aD.xyz+n*.001);
  float L=aC.a*.08*length(m[0].xyz);
  float fl=sin(uTime*11.+dot(p,vec3(9.,13.,17.)))*.5+sin(uTime*17.+p.z*31.)*.3;
  vec3 w=(m*vec4(p,1.)).xyz + n*L*h*(1.-.32*h) + d*L*h*h*(1.05+uWind*(.25+.3*fl));
  vW=w; vNn=n; vDd=normalize(d*(.4+h)+n*.7); gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);
}`;
const BODY_F = SELF + /* glsl */`
uniform float uDens; uniform vec3 uTint; uniform float uTintA, uFlash;
varying vec3 vB, vW, vNn, vDd, vBn; varying vec4 vC; varying float vH, vAo;
void main(){
  vec3 q=vB*uDens, id=floor(q), r=h33(id); float hr=1.;
  if(vH>0.){
    vec3 f=fract(q)-.5-(r-.5)*.5, n=normalize(vBn); f-=n*dot(f,n);
    hr=.45+.55*r.x; float t=vH/hr; if(t>1.||dot(f,f)>.36*(1.02-t*t*.92)||vC.a<.03) discard;
  }
  vec3 V=normalize(uCam-vW), N=normalize(vNn), T=normalize(vDd);
  float len=sat(vC.a*3.);
  vec3 alb=vC.rgb; alb=mix(alb,uTint*(.35+1.3*dot(alb,vec3(.33))),uTintA);
  alb*=mix(1.,.72+.5*r.y,len); alb*=mix(mix(1.,.34,len),1.18,vH);
  float sh=cityShadow(vW)*selfSh(vW+N*.012,.004);
  float nl=dot(N,uSun), nv=sat(dot(N,V));
  float dif=sat((nl+.28)/1.28); dif*=dif*.6+.4;
  vec3 c=alb*SUNC*dif*sh*.40;
  c+=alb*hemi(N)*(vAo*.85+.05)*(.55+.45*vH)*1.2;
  // light combed through the hair tips, strongest against the sun
  float back=pow(sat(dot(-V,uSun)*.5+.5),3.), rim=pow(1.-nv,2.6);
  c+=(alb*.7+.12)*SUNC*rim*back*sh*(.25+.75*vH)*len*.62;
  c+=(alb*.5+.05)*hemi(normalize(N+vec3(0.,.6,0.)))*rim*.5*len;
  float th=dot(T,normalize(uSun+V)); c+=SUNC*(alb+.04)*pow(sqrt(1.-th*th),38.)*.10*sh*sat(nl+.3)*vH;
  if(vC.a<.05){c+=SUNC*ggx(N,V,uSun,.42)*.05*sh; c+=skyTex(reflect(-V,N),6.)*.03;}
  c+=uFlash*vec3(1.6,.25,.12)*(rim+.2);
  gl_FragColor=vec4(c,dofA(vW));
}`;
const GEAR_V = SKIN + /* glsl */`
attribute vec4 aN, aC; varying vec3 vW, vNn, vB; varying vec4 vC;
void main(){ mat4 m=uM*skinM(); vB=position.xyz*1.2; vec4 w=m*vec4(vB,1.); vW=w.xyz; vNn=normalize(mat3(m)*aN.xyz); vC=vec4(aC.rgb*aC.rgb,aC.a); gl_Position=projectionMatrix*viewMatrix*w; }`;
const GEAR_F = SELF + /* glsl */`
varying vec3 vW, vNn, vB; varying vec4 vC;
void main(){
  vec3 V=normalize(uCam-vW), N=normalize(vNn); float met=step(.5,vC.a), ro=max((vC.a-met*.5)*2.,.12);
  // woven / leather grain
  vec3 g=vB*420.; float gr=(sin(g.x)*sin(g.y)+sin(g.y)*sin(g.z)+sin(g.z)*sin(g.x))*.33; float leather=h31(floor(vB*260.))*.5+h31(floor(vB*120.))*.5;
  vec3 alb=vC.rgb*(1.+.07*gr)*(.9+.2*leather);
  float sh=cityShadow(vW)*selfSh(vW+N*.012,.004), nl=dot(N,uSun);
  vec3 c=(alb*(1.-met))*(SUNC*sat((nl+.12)/1.12)*sh*.36+hemi(N)*.9);
  vec3 f0=mix(vec3(.04),alb,met); float fr=pow(1.-sat(dot(N,V)),5.);
  c+=SUNC*ggx(N,V,uSun,ro)*f0*sh*1.2+skyTex(normalize(reflect(-V,N)+vec3(0.,.05,0.)),2.+5.*ro)*(f0+(1.-ro)*fr*.6)*(met>.5?1.4:.7);
  c+=alb*SUNC*pow(sat(dot(-V,uSun)),2.)*pow(1.-sat(dot(N,V)),2.)*.25*sh*(1.-met);
  gl_FragColor=vec4(c,dofA(vW));
}`;
const EYE_V = /* glsl */`
uniform mat4 uB[23]; uniform mat4 uM; varying vec3 vW, vL, vNn; 
void main(){ mat4 m=uM*uB[2]; vL=normal; vec4 w=m*vec4(position,1.); vW=w.xyz; vNn=normalize(mat3(m)*normal); gl_Position=projectionMatrix*viewMatrix*w; }`;
const EYE_F = /* glsl */`
varying vec3 vW, vL, vNn; uniform vec3 uLook; uniform float uBlink, uPupil, uTintA; uniform vec3 uTint;
void main(){
  vec3 V=normalize(uCam-vW), N=normalize(vNn), l=normalize(vL);
  vec3 f=normalize(uLook), r=normalize(cross(vec3(0.,1.,0.),f)), u=cross(f,r); vec2 e=vec2(dot(l,r),dot(l,u)); float R=length(e);
  float an=atan(e.y,e.x), fib=h11(floor(an*26.))*.5+h11(floor(an*61.))*.5;
  vec3 iris=mix(vec3(.62,.50,.07),vec3(.30,.46,.10),smoothstep(.30,.72,R+.1*fib))*(.65+.6*fib)*1.15;
  iris*=1.-.75*smoothstep(.66,.84,R);
  float pw=mix(.10,.42,uPupil), pu=length(e/vec2(pw,.56)); iris=mix(vec3(.004),iris,smoothstep(.88,1.06,pu));
  vec3 c=mix(iris,vec3(.10,.06,.04),smoothstep(.80,.9,R));
  float sh=cityShadow(vW); float lid=smoothstep(.5,.15,l.y)*.75+.25;
  c*=(hemi(N)*1.3+SUNC*.30*sat(dot(N,uSun)*.6+.4)*sh)*lid;
  c+=pow(sat(dot(-V,uSun)),2.)*iris*.4;
  vec3 rf=reflect(-V,N); c+=skyTex(normalize(vec3(rf.x,abs(rf.y),rf.z)),3.)*(.05+.6*pow(1.-sat(dot(N,V)),5.));
  c+=vec3(1.,.95,.88)*4.*smoothstep(.985,.993,dot(l,normalize(vec3(.42*sign(uLook.x+.0001)*0.+.30,.42,.86))))*(1.-uBlink);
  float lidY=mix(1.1,-1.1,uBlink); vec3 fur=mix(vec3(.34,.24,.16),uTint*.6,uTintA)*(hemi(N)+SUNC*.3*sat(dot(N,uSun))*sh); fur*=1.-.93*uBlink*smoothstep(.13,.06,abs(l.y+.30-.55*l.x*l.x));
  c=mix(c,fur,smoothstep(lidY-.04,lidY+.04,l.y));
  gl_FragColor=vec4(c,dofA(vW));
}`;
const DEPTH_F = `void main(){gl_FragColor=vec4(1.);}`;

const STAND = (br, sw, t, st) => ({ 0: [-.22, 0, 0], 1: [-.07 + .012 * br, .03 * sw, 0], 2: [.02 + (st.headX || 0), st.headY || 0, st.headZ || 0], 4: [1.36, 0, -.05], 5: [1.30, 0, .05], 6: [.12, 0, 0], 7: [.16, 0, 0], 19: [-1.25, 0, 0], 20: [-1.22, 0, 0], 8: [-1.75, 0, 0], 9: [-1.62, 0, 0], 10: [.62, 0, 0], 11: [.52, 0, 0], 21: [1.2, Math.PI, 0], 22: [1.2, Math.PI, 0],
  12: [-.35, .10 * sw, 0], 13: [.10, .14 * Math.sin(t * .9 - .5), 0], 14: [.18, .18 * Math.sin(t * .9 - 1), 0], 15: [.22, .22 * Math.sin(t * .9 - 1.5), 0], 16: [.26, .28 * Math.sin(t * .9 - 2), 0] });
class Cat {
  constructor(o = {}) {
    const G = catGeo(); this.o = o; this.grp = new THREE.Group(); this.M = new THREE.Matrix4(); this.scale = o.scale || 1;
    this.pos = new THREE.Vector3(); this.quat = new THREE.Quaternion();
    this.B = Array.from({ length: 23 }, () => new THREE.Matrix4()); this.rot = Array.from({ length: 23 }, () => [0, 0, 0]); this.scl = Array(23).fill(1); this.off = Array.from({ length: 23 }, () => [0, 0, 0]);
    const u = this.u = { uB: { value: this.B }, uM: { value: this.M }, uN: { value: 16 }, uDens: { value: 190 }, uWind: { value: 1 }, uTint: { value: new THREE.Color(o.tint || '#fff') }, uTintA: { value: o.tint ? .85 : 0 }, uFlash: { value: 0 },
      uShOn: { value: o.hero ? 1 : 0 }, uLook: { value: new THREE.Vector3(0, 0, 1) }, uBlink: { value: 0 }, uPupil: { value: .35 } };
    const add = (g, m) => { const x = new THREE.Mesh(g, m); x.frustumCulled = false; this.grp.add(x); return x; };
    const bodyM = mat({ uniforms: u, vertexShader: BODY_V, fragmentShader: BODY_F });
    const inst = g => { const c = new THREE.InstancedBufferGeometry(); for (const k in g.attributes) c.setAttribute(k, g.attributes[k]); c.setIndex(g.index); c.instanceCount = 1; return c; };
    this.hi = add(inst(G.body), bodyM); this.lo = add(inst(G.low), bodyM); this.setShells(o.shells || 14, !!o.low);
    const E = CATMESH.eye, eg = new THREE.BufferGeometry(), P = [], N = [], I = [];
    for (const s of [1, -1]) { const g = new THREE.SphereGeometry(E[3], 28, 20), b = P.length / 3; for (let i = 0; i < g.attributes.position.count; i++) { P.push(g.attributes.position.getX(i) + E[0] * s, g.attributes.position.getY(i) + E[1], g.attributes.position.getZ(i) + E[2] - .003); N.push(g.attributes.normal.getX(i), g.attributes.normal.getY(i), g.attributes.normal.getZ(i)); } for (const i of g.index.array) I.push(i + b); }
    eg.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); eg.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); eg.setIndex(I);
    this.eyes = add(eg, mat({ uniforms: u, vertexShader: EYE_V, fragmentShader: EYE_F }));
    if (o.hero) {
      this.gear = add(G.gear, mat({ uniforms: u, vertexShader: GEAR_V, fragmentShader: GEAR_F, side: THREE.DoubleSide }));
      const dep = new THREE.ShaderMaterial({ uniforms: u, vertexShader: `precision highp float;` + SKIN + `void main(){gl_Position=projectionMatrix*viewMatrix*(uM*skinM()*vec4(position.xyz*1.2,1.));}`, fragmentShader: DEPTH_F });
      this.shadow = new THREE.Group(); for (const g of [G.low, G.gear]) { const m = new THREE.Mesh(g, dep); m.frustumCulled = false; this.shadow.add(m); }
    }
    this.scl[2] = 1.15; this.phase = Math.random() * 9; this.belly = { y: 0, v: 0 }; this.blinkT = 2; this._m = new THREE.Matrix4(); this._e = new THREE.Euler(); this._q = new THREE.Quaternion(); this._v = new THREE.Vector3(); this._s = new THREE.Vector3();
  }
  setShells(n, low) { this.u.uN.value = n; this.hi.visible = !low; this.lo.visible = !!low; (low ? this.lo : this.hi).geometry.instanceCount = n + 1; }
  /* st: speed 0..1, boost 0..1, bank, pitch, idle 0..1 (hovering), scare */
  pose(t, dt, st) {
    const R = this.rot, s = Math.sin, p = t * 1 + this.phase, b = st.boost || 0, idle = st.idle || 0, pad = (1 - b) * (st.paddle ?? 1);
    const k = p * (5 + 2 * (st.speed || 0));
    R[0] = [.05 * s(k * .5) * (1 - b), .06 * (st.bank || 0), 0]; R[1] = [-.08 * s(k * .5) * (1 - b) - .10 * b, .10 * s(p * 1.3) * (1 - b) + .16 * (st.bank || 0), 0];
    R[2] = [-.10 - .12 * b + .05 * s(p * 1.7) + (st.headX || 0), .16 * (st.bank || 0) + (st.headY || 0), (st.headZ || 0) - .10 * (st.bank || 0)];
    for (let i = 0; i < 2; i++) { // doggy paddle, straightening into the superhero pose
      const sg = i ? -1 : 1, a = k + i * Math.PI, one = i === 0 ? 1 : .55;
      R[4 + i] = [lerp(.10 + .55 * s(a) * pad, -.34 * one, b), lerp(-.05 * sg, -.10 * sg, b), .12 * sg * (1 - b)];
      R[6 + i] = [lerp(.30 + .42 * s(a - 1.1) * pad, -.10, b), 0, 0];
      R[8 + i] = [lerp(-.10 + .42 * s(a + 1.4) * pad, -.02, b), lerp(.12 * sg, 0, b), 0]; R[10 + i] = [lerp(-.05 + .4 * s(a + .3) * pad, .12, b), 0, 0];
      R[17 + i] = [-.25 * b - .10 * (st.speed || 0) + (st.scare || 0) * -.6, 0, .05 * sg * s(p * 2.3) + (h => h > .97 ? .25 : 0)(s(p * .9 + i))];
    }
    for (let i = 0; i < 5; i++) R[12 + i] = [lerp(.15 * s(p * 2.6 - i * .7), .05 * s(p * 14 - i), b) - (i ? .20 : .34) * (1 - idle) - (i ? .02 : .12) * b, lerp(.24, .08, b) * s(p * 1.9 - i * .6) - .10 * (st.bank || 0), 0];
    const B = this.belly, F = -B.y * 130 - B.v * 5 + (st.gy || 0) * 8 + 5 * s(k); B.v += F * Math.min(dt, .033); B.y = clamp(B.y + B.v * Math.min(dt, .033), -.8, .8); this.off[3] = [.018 * B.y * s(k * .5), .045 * B.y - .01, 0]; this.scl[3] = 1 + .05 * B.y;
    for (let i = 19; i < 23; i++) R[i] = [0, 0, 0];
    const w = this.st = damp(this.st ?? (st.stand || 0), st.stand || 0, 5, dt); if (w > .001) { // four paws on the ground, tail up, looking about
      const br = s(t * 1.7), sw = s(t * .9), X = STAND(br, sw, t, st); for (const i in X) for (let c = 0; c < 3; c++) R[i][c] = lerp(R[i][c], X[i][c], w); }
    this.blinkT -= dt; if (this.blinkT < -.16) this.blinkT = 1.5 + Math.random() * 3.5; this.u.uBlink.value = Math.max(st.sleep || 0, .16 * (1 - (st.scare || 0)), this.blinkT < 0 ? 1 - Math.abs(this.blinkT + .08) / .08 : 0);
    this.u.uPupil.value = damp(this.u.uPupil.value, (st.scare || 0) > .1 ? 1 : .25 + .4 * b, 6, dt); this.u.uWind.value = .3 + .7 * (st.speed || 0) + .5 * b;
    this.update();
  }
  update() {
    const J = CATMESH.joints, P = CATMESH.parent;
    for (let i = 0; i < 23; i++) {
      const j = J[i], r = this.rot[i], o = this.off[i], m = this._m; this._q.setFromEuler(this._e.set(r[0], r[1], r[2]));
      m.compose(this._v.set(j[0] + o[0], j[1] + o[1], j[2] + o[2]), this._q, this._s.setScalar(this.scl[i])); const e = m.elements; // times T(-j)
      for (let c = 0; c < 3; c++) e[12 + c] -= e[c] * j[0] + e[4 + c] * j[1] + e[8 + c] * j[2];
      P[i] < 0 ? this.B[i].copy(m) : this.B[i].multiplyMatrices(this.B[P[i]], m);
    }
    this.M.compose(this.pos, this.quat, this._s.setScalar(this.scale));
  }
  point(b, x, y, z, out) { return out.set(x, y, z).applyMatrix4(this.B[b]).applyMatrix4(this.M); }
}

/* Verlet cloth pinned round the scarf. Runs in world units. */
class Cape {
  constructor(cat) {
    this.cat = cat; const W = this.W = 15, H = this.H = 20, n = W * H; this.p = new Float32Array(n * 3); this.q = new Float32Array(n * 3); this.acc = 0;
    const g = this.g = new THREE.BufferGeometry(), I = [], uv = []; g.setAttribute('position', new THREE.BufferAttribute(this.p, 3).setUsage(THREE.DynamicDrawUsage));
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { uv.push(i / (W - 1), j / (H - 1)); if (i < W - 1 && j < H - 1) { const a = j * W + i; I.push(a, a + W, a + 1, a + 1, a + W, a + W + 1); } }
    g.setIndex(I); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals();
    this.mesh = new THREE.Mesh(g, mat({ side: THREE.DoubleSide, uniforms: { uShOn: { value: 1 } },
      vertexShader: `varying vec3 vW,vNn;varying vec2 vU;void main(){vW=position;vNn=normal;vU=uv;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
      fragmentShader: SELF + /* glsl */`varying vec3 vW,vNn;varying vec2 vU;void main(){
        vec3 V=normalize(uCam-vW),N=normalize(vNn); if(dot(N,V)<0.)N=-N; float nl=dot(N,uSun), sh=cityShadow(vW)*selfSh(vW+N*.03,.006);
        vec2 e=min(vU,1.-vU)*vec2(1.,1.4); float hem=smoothstep(.030,.022,min(e.x,e.y))*smoothstep(.012,.02,min(e.x,e.y)); float wv=sin(vU.x*900.)*sin(vU.y*1200.)*.05;
        vec2 pw=(vU-vec2(.5,.60))*vec2(1.25,1.); float rr=length(pw); vec2 a=vec2(abs(pw.x),pw.y);
        float paw=min(length((pw-vec2(0.,.045))/vec2(1.15,.9))-.058,min(length((a-vec2(.030,-.058))/vec2(1.,1.3))-.022,length((a-vec2(.078,-.022))/vec2(1.,1.3))-.021));
        float aa=fwidth(rr)*.8+.002, disc=smoothstep(aa,-aa,rr-.150), ink=smoothstep(aa,-aa,min(paw,abs(rr-.134)-.007));
        vec3 alb=mix(vec3(.60,.012,.018),mix(vec3(.88,.47,.02),vec3(.50,.008,.012),ink),disc)*(1.+wv)*(1.-.45*hem);
        vec3 c=alb*(SUNC*sat(nl)*sh*.27+hemi(N)*.85); c+=vec3(.62,.022,.012)*SUNC*sat(-nl)*cityShadow(vW)*.22; // sun glowing through the cloth
        float f=pow(1.-sat(dot(N,V)),3.); c+=(vec3(.5,.05,.05)*hemi(N)+.02)*f*.6; c+=SUNC*ggx(N,V,uSun,.5)*.035*sh; gl_FragColor=vec4(c,dofA(vW));}` }));
    this.mesh.frustumCulled = false; this.dm = new THREE.Mesh(g, new THREE.ShaderMaterial({ side: THREE.DoubleSide, vertexShader: 'void main(){gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}', fragmentShader: DEPTH_F })); this.dm.frustumCulled = false;
    this.v = new THREE.Vector3(); this.last = new THREE.Vector3(); this.reset();
  }
  rest(i, j, o) { const u = i / (this.W - 1) * 2 - 1, k = j / (this.H - 1), a = u * 1.25 * (1 - k * .2); return this.cat.point(1, Math.sin(a) * (.195 + .22 * k), .062 + Math.cos(a) * .195 + .20 * k - .03 * Math.abs(u), .40 - .07 * Math.cos(a) - k * .82, o); }
  reset() { this.cat.update(); for (let j = 0; j < this.H; j++) for (let i = 0; i < this.W; i++) { const k = (j * this.W + i) * 3; this.rest(i, j, this.v); this.v.toArray(this.p, k); this.v.toArray(this.q, k); } this.last.copy(this.cat.pos); }
  /* move the cloth with the cat, so only relative wind acts on it */
  step(dt, t, wind) {
    const { W, H, p, q, cat, v } = this, S = cat.scale, dx = cat.pos.x - this.last.x, dy = cat.pos.y - this.last.y, dz = cat.pos.z - this.last.z; this.last.copy(cat.pos);
    for (let k = 0; k < p.length; k += 3) { p[k] += dx; q[k] += dx; p[k + 1] += dy; q[k + 1] += dy; p[k + 2] += dz; q[k + 2] += dz; }
    this.acc = Math.min(this.acc + dt, .05); const h = 1 / 90, L0 = S * .046, C = [[0, .0, .18, .25], [0, -.04, -.08, .335], [0, .01, -.33, .29], [.16, -.06, -.42, .17], [-.16, -.06, -.42, .17], [0, .1, -.56, .1]].map(c => { cat.point(c[2] < -.2 ? 0 : 1, c[0], c[1], c[2], v); return [v.x, v.y, v.z, c[3] * S]; }), hd = cat.point(2, 0, .2, .6, v).toArray();
    while (this.acc >= h) {
      this.acc -= h; t += h;
      for (let j = 1; j < H; j++) for (let i = 0; i < W; i++) {
        const k = (j * W + i) * 3, w = wind.length(), g = Math.sin(t * 7 - j * .55 + i * .35) + .6 * Math.sin(t * 12.3 - j * .8 - i * .5), a = h * h;
        const f = .06 * w * g * (j / H), dr = .975;
        for (let c = 0; c < 3; c++) { const x = p[k + c]; p[k + c] += (x - q[k + c]) * dr + a * ((c === 1 ? -5 * S + f * 9 : 0) + (c ? wind.getComponent(c) : wind.x + f * 4) * 1.6); q[k + c] = x; }
      }
      for (let i = 0; i < W; i++) { this.rest(i, 0, v); v.toArray(p, i * 3); v.toArray(q, i * 3); }
      for (let it = 0; it < 5; it++) {
        for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const a = j * W + i; if (j) this.link(a - W, a, L0, j === 1); if (i) this.link(a - 1, a, S * lerp(.0385, .066, j / H), j === 0); if (j > 1) this.link(a - 2 * W, a, L0 * 1.94, j === 2, 1); }
      }
      for (let k = W * 3; k < p.length; k += 3) for (const c of C) { const x = p[k] - c[0], y = p[k + 1] - c[1], z = p[k + 2] - c[2], d = Math.hypot(x, y, z); if (d < c[3]) { const m = c[3] / d; p[k] = c[0] + x * m; p[k + 1] = c[1] + y * m; p[k + 2] = c[2] + z * m; } }
    }
    this.g.attributes.position.needsUpdate = true; this.g.computeVertexNormals();
  }
  link(a, b, L, pin, min) { const p = this.p; a *= 3; b *= 3; const x = p[b] - p[a], y = p[b + 1] - p[a + 1], z = p[b + 2] - p[a + 2], d = Math.hypot(x, y, z) || 1e-6; if (min && d > L) return; const f = (d - L) / d * (pin ? 1 : .5) * (min ? .3 : 1); if (!pin) { p[a] += x * f; p[a + 1] += y * f; p[a + 2] += z * f; } p[b] -= x * f; p[b + 1] -= y * f; p[b + 2] -= z * f; }
}
