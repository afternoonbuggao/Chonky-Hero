# Ray-marches a sunset cloudscape once into an equirect panorama (v = sqrt(elevation)). Output ../sky.js
import numpy as np, base64, io
from scipy.ndimage import gaussian_filter, map_coordinates
from scipy.spatial import cKDTree
from PIL import Image
W,H=2560,640
sun=np.array([.30,.262,1.]);sun/=np.linalg.norm(sun)
rng=np.random.default_rng(11);N=96
def pn(s,sd): n=gaussian_filter(np.random.default_rng(sd).standard_normal((N,)*3),s,mode='wrap');return n/n.std()
def worley(k,sd):
    pts=np.random.default_rng(sd).random((k**3,3)); g=np.stack(np.meshgrid(*[np.arange(N)/N]*3,indexing='ij'),-1).reshape(-1,3)
    d,_=cKDTree(pts,boxsize=1).query(g); return (1-np.clip(d*k*1.05,0,1)).reshape(N,N,N)
base=(pn(9,1)*.5+pn(5,2)*.3).astype(np.float32); wl=(worley(6,3)*.6+worley(12,4)*.3+worley(22,5)*.15).astype(np.float32); det=(worley(9,6)*.6+worley(20,7)*.4).astype(np.float32)
S=lambda a,p,f:map_coordinates(a,((p*f)%1*N).reshape(-1,3).T,order=1,mode='grid-wrap').reshape(p.shape[:-1])
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
mix=lambda a,b,t:a*(1-t)+b*t
def atmo(d):
    y=np.maximum(d[...,1:2],0);s=np.clip(d@sun,0,1)[...,None]
    h=d[...,[0,2]]/np.maximum(np.linalg.norm(d[...,[0,2]],axis=-1,keepdims=True),1e-5);sh=sun[[0,2]]/np.linalg.norm(sun[[0,2]])
    az=np.clip((h@sh)[...,None]*.5+.5,0,1)**2
    hor=mix(np.array([.50,.40,.50]),np.array([1.30,.68,.36]),az);mid=mix(np.array([.30,.36,.56]),np.array([.72,.52,.46]),az)
    c=mix(hor,mid,1-np.exp(-y*6.5));c=mix(c,np.array([.115,.20,.43]),1-np.exp(-y*2.3))
    return c+np.array([1.,.52,.22])*(s**8*.20+s**64*.6)
B0,B1=1100.,3000.;R=900e3
def dens(p,hi=True):
    h=(np.linalg.norm(p[...,[0,2]],axis=-1)**2/(2*R)+p[...,1]-B0)/(B1-B0)
    c=S(base,p*np.array([1,.6,1]),1/26000.)*.55+S(base,p,1/9000.)*.25
    w=S(wl,p,1/7000.)
    prof=ss(0,.10,h)*ss(1.,.25,h)
    d=(c*.5+w*.95-.43-.30*h)*prof
    if hi: d=d-.16*S(det,p,1/1500.)*(1-np.clip(d*2.2,0,1))-.05*S(det,p,1/520.)
    return np.clip(d*3.2,0,1)
u=(np.arange(W)+.5)/W;v=1-(np.arange(H)+.5)/H
out=np.zeros((H,W,3),np.float32)
def run(rows):
    y=(v[rows]**2)[:,None]*np.ones((1,W));a=(u[None]-.5)*2*np.pi;r=np.sqrt(1-y*y)
    d=np.stack([np.sin(a)*r,y,np.cos(a)*r],-1);c=atmo(d)
    # cirrus
    t=9000/np.maximum(y+.06,.02);p=d*t[...,None];st=p*np.array([1,0,.28]);ci=ss(.45,1.7,S(base,st,1/30000.)+.6*S(base,st[...,[2,1,0]],1/9000.)+.35*S(wl,st,1/6000.))*ss(.02,.25,y)
    cs=np.clip(d@sun,0,1)[...,None];c=mix(c,np.array([1.25,.72,.52])*(.62+.9*cs**6),(ci*.55)[...,None])
    # cumulus slab over a curved earth
    def hit(h):return (-y+np.sqrt(y*y+2*h/R*(1-y*y)+1e-12))/np.maximum((1-y*y)/R,1e-12)
    t0,t1=hit(B0),hit(B1);t0=np.minimum(t0,90000);t1=np.minimum(t1,t0+14000);n=52;dt=(t1-t0)/n
    T=np.ones_like(y);L=np.zeros_like(c);jit=np.random.default_rng(5).random(y.shape);D=np.zeros_like(y)
    g=.72;mu=(d@sun);hg=lambda g:(1-g*g)/(1+g*g-2*g*mu)**1.5
    ph=(.55*np.minimum(hg(.72),9)+.55*hg(-.15))[...,None]
    for i in range(n):
        t=t0+(i+jit)*dt;p=d*t[...,None];de=dens(p);m=(de>.002)&(T>.01)
        if not m.any():continue
        q=p[m];od=np.zeros(len(q))
        for s_,w_ in((90,140),(260,240),(620,480),(1300,900)):od+=dens(q+sun*s_,s_<300)*w_
        h=np.clip((np.linalg.norm(q[:,[0,2]],axis=-1)**2/(2*R)+q[:,1]-B0)/(B1-B0),0,1)[:,None]
        be=np.exp(-od*.010)*.75+np.exp(-od*.0022)*.25
        sc=np.array([1.,.47,.22])*1.75*(be[:,None])*ph[m]*(1-np.exp(-de[m]*7))[:,None]+mix(np.array([.30,.24,.34]),np.array([.40,.42,.64]),h)*.62
        a_=1-np.exp(-de[m]*dt[m]*.011);L[m]+=(T[m]*a_)[:,None]*sc;D[m]+=T[m]*a_*t[m];T[m]*=1-a_
    al=1-T;tm=D/np.maximum(al,1e-4);f=np.exp(-tm/26000.)[...,None]
    c=c*T[...,None]+L*f+atmo(d)*(1-f)*al[...,None]
    # far hills and a hazy skyline on the horizon
    x=a[0];hill=.018+.012*np.sin(x*3+1)+.007*np.sin(x*7.3)+.003*np.sin(x*19)+.0015*np.sin(x*47)
    hz=atmo(np.stack([d[...,0],np.full_like(y,.015),d[...,2]],-1))
    c=mix(c,hz*np.array([.86,.84,.90]),ss(.0012,-.0012,y-hill[None])[...,None]*.8)
    k=np.floor(u*720).astype(int);rr=np.random.default_rng(3).random(720);gr=np.interp(np.arange(720),np.arange(0,721,24),np.r_[np.random.default_rng(8).random(30),0.4]) 
    th=.012+.05*rr**2*gr;hh=th[k%720]*(np.abs((u*720)%1-.5)<.36+.14*(rr[k%720]>.5))
    c=mix(c,hz*np.array([.80,.77,.84]),ss(.0008,-.0008,y-hh[None])[...,None]*.75)
    return c
for i in range(0,H,64): out[i:i+64]=run(np.arange(i,min(i+64,H)));print(i,end=' ',flush=True)
e=np.sqrt(np.clip(out/4,0,1))*255+np.random.default_rng(1).random(out.shape)-.5
im=Image.fromarray(np.clip(np.round(e),0,255).astype(np.uint8));b=io.BytesIO();im.save(b,'JPEG',quality=88,subsampling=0);print(len(b.getvalue()))
open('../sky.js','w').write("window.SKYJPG='data:image/jpeg;base64,"+base64.b64encode(b.getvalue()).decode()+"';")
x=out*1.0;x=x*(2.51*x+.03)/(x*(2.43*x+.59)+.14);Image.fromarray((np.clip(x,0,1)**.4545*255).astype(np.uint8)).resize((1600,640)).save('/tmp/v/sky.jpg')
