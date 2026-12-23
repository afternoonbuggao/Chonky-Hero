/* Shared lighting. The city repeats every CITY metres; the sun never moves, so its shadow is a baked height map. */
'use strict';
const CITY = 2400, SUN = new THREE.Vector3(0.30, 0.262, 1).normalize();
const U = { // uniforms every material shares
  uSun: { value: SUN }, uTime: { value: 0 }, uCam: { value: new THREE.Vector3() },
  uSky: { value: null }, uCity: { value: null }, uNoise: { value: null },
  uKey: { value: 0 }, // 1 = the title's evening sun always reaches the cat
  uDof: { value: new THREE.Vector4(8, 1, 30, 0) },
  uShT: { value: null }, uShM: { value: new THREE.Matrix4() }, uCat: { value: new THREE.Vector3() }
};
const GLSL = /* glsl */`
precision highp float; precision highp int;
uniform vec3 uSun, uCam, uCat; uniform float uTime;
uniform sampler2D uSky, uCity, uNoise; uniform float uKey; uniform vec4 uDof; // focus distance, sharp range, falloff, strength
#define PI 3.14159265
#define CITY 2400.
#define sat(x) clamp(x,0.,1.)
const vec3 SUNC = vec3(1.0,.57,.27)*6.6;
float h11(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
vec3 h33(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
// smooth air colour, used for haze and for the sky behind the clouds
vec3 atmo(vec3 d){
  float y=max(d.y,0.), s=sat(dot(d,uSun)), az=sat(dot(normalize(d.xz+1e-5),normalize(uSun.xz))*.5+.5);
  vec3 hor=mix(vec3(.50,.40,.50),vec3(1.30,.68,.36),az*az);
  vec3 mid=mix(vec3(.30,.36,.56),vec3(.72,.52,.46),az*az);
  vec3 zen=vec3(.115,.20,.43);
  vec3 c=mix(hor,mid,1.-exp(-y*6.5)); c=mix(c,zen,1.-exp(-y*2.3));
  return c+vec3(1.,.52,.22)*(pow(s,8.)*.20+pow(s,64.)*.6);
}
vec3 skyTex(vec3 d,float lod){
  vec2 uv=vec2(atan(d.x,d.z)/(2.*PI)+.5, sqrt(sat(d.y)));
  uv.y=clamp(uv.y,.004,.996); vec3 c=textureLod(uSky,uv,lod).rgb; c*=c; return c*4.;
}
vec3 hemi(vec3 n){ // ambient light
  vec3 up=vec3(.30,.37,.60), side=mix(vec3(.27,.26,.37),vec3(.62,.38,.28),sat(dot(n,normalize(vec3(uSun.x,0.,uSun.z)))*.5+.5)), dn=vec3(.24,.17,.13);
  return n.y>0.?mix(side,up,n.y):mix(side,dn,-n.y);
}
float dofA(vec3 p){float d=distance(p,uCam)-uDof.x;return uDof.w*sat((abs(d)-uDof.y)/(d<0.?uDof.x*.6:uDof.z));}
vec4 cityT(vec3 p){return texture(uCity,p.xz/CITY);}
float cityShadow(vec3 p){float s=cityT(p).r;return max(smoothstep(-1.5,2.5+.02*max(p.y,0.),p.y-s),uKey*smoothstep(17.,9.,distance(p,uCat)));}
vec3 haze(vec3 c,vec3 p){
  vec3 v=p-uCam; float d=length(v); v/=d;
  float k=.00047, H=230.; // thicker near the ground
  float t=v.y/H; float od=k*exp(-max(uCam.y,0.)/H)*(abs(t*d)<1e-3?d:(1.-exp(-t*d))/t);
  float f=1.-exp(-od*1.55); f=max(f,smoothstep(820.,1190.,length(p.xz-uCam.xz)));
  return mix(c,atmo(normalize(vec3(v.x,max(v.y,.0)+.015,v.z))),f);
}
float ggx(vec3 n,vec3 v,vec3 l,float r){vec3 h=normalize(v+l);float a=r*r,nh=sat(dot(n,h)),d=nh*nh*(a*a-1.)+1.;float k=a*.5+.08;
  return a*a/(PI*d*d)*sat(dot(n,l))/(4.*mix(sat(dot(n,l)),1.,k)*mix(sat(dot(n,v)),1.,k));}
`;
function mat(o) {
  return new THREE.ShaderMaterial(Object.assign({}, o, {
    uniforms: Object.assign({}, U, o.uniforms), vertexShader: GLSL + o.vertexShader, fragmentShader: GLSL + o.fragmentShader
  }));
}
function b64(s, T) { const b = atob(s), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return new T(a.buffer); }
function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t, damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
