# Builds แมวลุง as an SDF, polygonises it, paints it and skins it. Output: ../catmesh.js
import numpy as np, base64, json
from skimage.measure import marching_cubes
from scipy.ndimage import map_coordinates, gaussian_filter
V=lambda *a:np.array(a,np.float32)
rng=np.random.default_rng(7)
NG=48
noises=[]
for k in range(4):
    n=gaussian_filter(rng.standard_normal((NG,NG,NG)),1.1,mode='wrap'); noises.append((n/n.std()).astype(np.float32))
def noise(p,f,k=0): # ~[-1,1]
    q=(p*f*8+13.7*k)%NG
    return np.clip(map_coordinates(noises[k],q.T,order=1,mode='wrap')*.6,-1.4,1.4)
def fbm(p,f,k=0): return noise(p,f,k)*.6+noise(p,f*2.1,(k+1)%4)*.28+noise(p,f*4.3,(k+2)%4)*.14
def ell(p,c,r):
    r=V(*r); q=(p-V(*c))/r; k0=np.linalg.norm(q,axis=1); k1=np.linalg.norm(q/r,axis=1)
    return np.where(k0<1e-3,-r.min(),k0*(k0-1)/np.maximum(k1,1e-6))
def cap(p,a,b,ra,rb):
    a=V(*a);b=V(*b); ba=b-a; t=np.clip(((p-a)@ba)/(ba@ba),0,1)
    return np.linalg.norm(p-a-t[:,None]*ba,axis=1)-(ra+(rb-ra)*t),t
def smin(a,b,k):
    h=np.maximum(k-np.abs(a-b),0)/k; return np.minimum(a,b)-h*h*k*.25
def smax(a,b,k): return -smin(-a,-b,k)
def ss(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
mir=lambda c,s:(c[0]*s,c[1],c[2])
FL=[(.125,-.05,.27),(.165,-.125,.47),(.135,-.125,.71),(.13,-.13,.79)]
HL=[(.13,-.03,-.34),(.185,-.15,-.47),(.165,-.095,-.72),(.16,-.115,-.86)]
TL=[(0,.07,-.47),(0,.13,-.62),(0,.22,-.75),(0,.33,-.85),(0,.45,-.90),(0,.56,-.88)]
TR=[.062,.058,.055,.053,.05,.042]
EYE=(.071,.222,.752); ER=.047
HC=(0,.2,.62)
def torso(p):
    d=ell(p,(0,.0,.2),(.195,.2,.26))
    d=smin(d,ell(p,(0,-.06,-.07),(.255,.255,.33)),.12)
    d=smin(d,ell(p,(0,.0,-.33),(.205,.195,.23)),.12)
    d=smin(d,cap(p,(0,.03,.32),(0,.13,.5),.15,.125)[0],.1)
    return d
def head(p):
    x=np.abs(p[:,0]); q=np.c_[x,p[:,1],p[:,2]]
    d=ell(p,HC,(.178,.152,.165))
    d=smin(d,ell(q,(.095,.145,.655),(.082,.078,.09)),.06)
    d=smin(d,ell(p,(0,.13,.72),(.075,.052,.075)),.05)            # snout
    d=smin(d,ell(q,(.032,.137,.782),(.042,.034,.034)),.022)      # whisker pads
    d=smin(d,cap(p,(0,.25,.735),(0,.172,.803),.034,.024)[0],.05) # nose bridge
    d=smin(d,ell(p,(0,.098,.762),(.036,.024,.034)),.03)          # chin
    d=smin(d,ell(q,(.07,.268,.735),(.055,.022,.04)),.04)         # brow
    # mouth creases
    d=smax(d,-(cap(q,(0,.150,.826),(0,.128,.822),.004,.004)[0]),.008)
    d=smax(d,-(cap(q,(0,.126,.82),(.035,.114,.806),.006,.004)[0]),.01)
    d=smax(d,-(cap(q,(.035,.114,.806),(.066,.126,.78),.005,.003)[0]),.01)
    d=smin(d,ell(p,(0,.173,.825),(.025,.0165,.0145)),.008)        # nose pad
    d=smax(d,-(ell(q,(.0105,.168,.840),(.0055,.004,.006))),.004)
    # eye sockets
    d=smax(d,-ell(q,EYE,(.0475,.0415,.05)),.012)
    return d
def ear(p):
    x=np.abs(p[:,0]); q=np.c_[x,p[:,1],p[:,2]]-V(.108,.3,.605)
    a=.30; c,s=np.cos(a),np.sin(a)
    u=q[:,0]*c-q[:,1]*s; v=q[:,0]*s+q[:,1]*c; w=q[:,2]
    b=-.35; u,w=u*np.cos(b)+w*np.sin(b),-u*np.sin(b)+w*np.cos(b)
    # rounded triangle, thin
    hw=np.clip(.074*(1-np.clip(v,-.05,.2)/.17),0.004,.1)
    d2=np.maximum((np.abs(u)-hw)*.9,np.maximum(-v-.05,v-.158))
    bow=.030*(1-(u/np.maximum(hw,.02))**2).clip(0,1)*(1-v/.2).clip(0,1)
    dz=np.abs(w+bow)-.010
    return smax(d2,dz,.016)-.003, w+bow, v
def limb(p,P,R,s):
    ds=[];ts=[]
    for i in range(len(P)-1):
        d,t=cap(p,mir(P[i],s),mir(P[i+1],s),R[i],R[i+1]); ds.append(d);ts.append(i+t)
    ds=np.array(ds);k=ds.argmin(0)
    d=ds[0]
    for e in ds[1:]: d=smin(d,e,.05)
    return d,np.array(ts)[k,np.arange(len(p))]
def paw(p,c,s,dirz):
    c=V(*mir(c,s)); d=ell(p,c,(.058,.045,.066))
    for i,o in enumerate((-.036,-.013,.013,.036)):
        d=smin(d,ell(p,c+V(o,-.004,dirz*(.05+.011*(abs(o)<.02))),(.0185,.024,.03)),.012)
    return d
def parts(p):
    P={'torso':torso(p),'head':head(p)}
    P['ear'],P['earw'],P['earv']=ear(p)
    for s,n in((1,'L'),(-1,'R')):
        d,t=limb(p,FL,(.092,.068,.05,.046),s); P['F'+n]=smin(d,paw(p,FL[3],s,1),.03);P['tF'+n]=t
        d,t=limb(p,HL,(.135,.088,.046,.044),s); P['H'+n]=smin(d,paw(p,HL[3],s,-1),.03);P['tH'+n]=t
    d,t=limb(p,TL,TR,1); P['tail']=d;P['ttail']=t
    return P
def body(p,P=None):
    P=P or parts(p)
    d=smin(P['torso'],P['head'],.05); d=smin(d,P['ear'],.018)
    for k,r in(('FL',.07),('FR',.07),('HL',.09),('HR',.09),('tail',.06)): d=smin(d,P[k],r)
    return d
def grid(f,lo,hi,h):
    ax=[np.arange(a,b,h,np.float32) for a,b in zip(lo,hi)]
    out=np.empty([len(a) for a in ax],np.float32)
    Y,Z=np.meshgrid(ax[1],ax[2],indexing='ij')
    for i,x in enumerate(ax[0]):
        out[i]=f(np.c_[np.full(Y.size,x),Y.ravel(),Z.ravel()].astype(np.float32)).reshape(Y.shape)
    v,t,_,_=marching_cubes(out,0,spacing=(h,)*3)
    v=v.astype(np.float32)+V(*lo)
    return v,t[:,::-1].copy()
def grad(f,p,e=.003):
    g=np.stack([f(p+V(*(e*(k==j) for j in range(3))))-f(p-V(*(e*(k==j) for j in range(3)))) for k in range(3)],1)
    return g/np.maximum(np.linalg.norm(g,axis=1,keepdims=True),1e-8)
def orient(v,t,n):
    fn=np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]])
    if (fn*n[t[:,0]]).sum()<0: t=t[:,::-1]
    return t
# ---------- skin
NB=23
def weights(p,rigid=None):
    P=parts(p); W=np.zeros((len(p),NB),np.float32); T=P['torso']
    z=p[:,2]; ch=ss(-.28,.18,z); W[:,1]=ch; W[:,0]=1-ch
    b=ss(-.02,-.2,p[:,1])*ss(-.36,-.2,z)*ss(.24,.05,z)*.85
    W*=(1-b)[:,None]; W[:,3]=b
    def add(bones,amt,wts):
        nonlocal W
        W*=(1-amt)[:,None]
        for bb,w in zip(bones,wts): W[:,bb]+=amt*w
    hd=ss(.40,.52,z+.35*(p[:,1]-.1))*ss(-.06,-.01,p[:,1]-(-.02)*0)*(np.minimum(P['head'],P['ear'])<np.minimum(P['FL'],P['FR']))
    add([2],hd,[1])
    e=ss(.33,.40,p[:,1])*(np.abs(p[:,0])>.06)*(z>.5)
    add([17],e*(p[:,0]>0),[1]);add([18],e*(p[:,0]<0),[1])
    for i,n in enumerate('LR'):
        a=ss(-.05,.05,np.minimum(np.minimum(T,P['head']),P['F'+'RL'[i]])-P['F'+n])*(1-hd); l=ss(.7,1.3,P['tF'+n]); w=ss(1.8,2.15,P['tF'+n]); add([4+i,6+i,19+i],a,[1-l,l*(1-w),l*w])
        a=ss(-.06,.06,np.minimum(np.minimum(T,P['H'+'RL'[i]]),P['tail'])-P['H'+n]); l=ss(.7,1.3,P['tH'+n]); w=ss(1.8,2.15,P['tH'+n]); add([8+i,10+i,21+i],a,[1-l,l*(1-w),l*w])
    a=ss(-.03,.03,np.minimum(T,np.minimum(P['HL'],P['HR']))-P['tail']);t=P['ttail']
    add(range(12,17),a,[np.clip(1-np.abs(t-(k+.5)),0,1)+(k==0)*(t<.5)*(.5-t)+(k==4)*(t>4.5)*(t-4.5) for k in range(5)])
    if rigid is not None: W[:]=0; W[:,rigid]=1
    o=np.argsort(-W,1)[:,:4]; w=np.take_along_axis(W,o,1); w/=w.sum(1,keepdims=True)
    return o.astype(np.uint8),np.round(w*255).astype(np.uint8)
# ---------- gear SDFs
def eyehole(p):
    q=np.c_[np.abs(p[:,0]),p[:,1],p[:,2]]; return ell(q,(EYE[0],EYE[1],EYE[2]+.0),(.0555,.0475,.09))
def d_mask(p):
    hd=smin(head_ns(p),ear(p)[0]+.02,.01)
    yb=.222+.012*np.cos(p[:,0]*16)+.045*ss(.10,.2,np.abs(p[:,0]))*0
    band=np.abs(p[:,1]-yb)-(.052-.012*ss(.09,.19,np.abs(p[:,0])))+.0*p[:,0]
    d=smax(np.abs(hd-.016)-.0065,band,.01)
    return smax(d,-eyehole(p),.008)
def head_ns(p):
    q=np.c_[np.abs(p[:,0]),p[:,1],p[:,2]]
    d=ell(p,HC,(.178,.152,.165)); d=smin(d,ell(q,(.095,.145,.655),(.082,.078,.09)),.06)
    d=smin(d,cap(p,(0,.25,.735),(0,.172,.803),.034,.024)[0],.05)
    return smin(d,ell(q,(.07,.268,.735),(.055,.022,.04)),.04)
def neckc(p): # torus-ish scarf
    c=V(0,.07,.435); n=V(0,.42,.907); n/=np.linalg.norm(n)
    q=p-c; h=q@n; r=q-h[:,None]*n; R=np.linalg.norm(r,axis=1); a=np.arctan2(r[:,0],r[:,1])
    return q,h,R,a
def d_scarf(p):
    q,h,R,a=neckc(p)
    fold=.010*np.sin(a*5+h*70)+.006*np.sin(a*11-h*90)
    d=np.sqrt(((R-.178-.012*np.cos(a*2))/.9)**2+(h/1.5)**2)-(.036+fold*.6)
    # knot and two tails under the chin
    k=ell(p,(0,-.115,.545),(.042,.034,.034))+.004*np.sin(p[:,0]*140)
    d=smin(d*.8,k,.02)
    for s in(1,-1):
        t,_=cap(p,(.012*s,-.13,.55),(.075*s,-.235,.57),.018,.040); t=smax(t,np.abs(p[:,2]-.56-.01*np.sin(p[:,0]*70))-.009,.01)
        d=smin(d,t,.012)
    return d*.8
def bslab(p): # tilted belt plane
    n=V(.0,.16,1.); n/=np.linalg.norm(n); return (p-V(0,0,-.12))@n
def d_belt(p):
    t=torso(p); t=smin(t,np.minimum(limb(p,HL,(.135,.088,.046,.044),1)[0],limb(p,HL,(.135,.088,.046,.044),-1)[0]),.09)
    return smax(np.abs(t-.038)-.009,np.abs(bslab(p))-.034,.008)
def rbox(p,c,b,r):
    q=np.abs(p-V(*c))-V(*b)+r; return np.linalg.norm(np.maximum(q,0),axis=1)+np.minimum(q.max(1),0)-r
def d_pouch(p):
    d=rbox(p,(.30,.02,-.125),(.05,.075,.075),.022); f=rbox(p,(.312,.058,-.125),(.05,.05,.082),.02)
    b=ell(p,(.36,.022,-.125),(.012,.014,.014))
    return smin(smin(d,f,.004),b,.004)
def d_buckle(p):
    q=p-V(0,-.352,-.075); a=np.abs(q); fr=np.maximum(np.maximum(a[:,0]-.05,a[:,2]-.046),-np.maximum(a[:,0]-.034,a[:,2]-.030))
    return smax(fr,a[:,1]-.012,.008)
def d_badge(p):
    t=torso(p); q=p-V(0,-.1,.32); 
    r=np.abs(q[:,0]); y=q[:,1]+.0; sh=np.maximum(r*.86-y*.5-.085,np.maximum(y-.055,r-.085))
    return smax(np.abs(t-.045)-.008,sh,.008)
if __name__=='__main__':
    lo,hi=(-.42,-.5,-1.05),(.42,.66,.98)
    out={}
    def mix(a,b,m): return a*(1-m[:,None])+np.asarray(b,np.float32)*m[:,None]
    hexc=lambda h:np.array([(int(h[i:i+2],16)/255)**2.2 for i in(0,2,4)],np.float32)
    TAB,TABL,DK,OR,ORL,WH,BUF,PK=map(hexc,('7d6a55','a8937a','221b17','b8702f','d99a58','f4efe8','cfa57c','d79a92'))
    def put(k,a): out[k]=base64.b64encode(a.tobytes()).decode()
    def s16(a): return np.round(np.clip(a,-1.2,1.2)/1.2*32767).astype(np.int16)
    def s8(a): return np.round(np.clip(a,-1,1)*127).astype(np.int8)
    def u8(a): return np.round(np.clip(a,0,1)*255).astype(np.uint8)
    pad=lambda a:np.c_[a,np.zeros(len(a),a.dtype)]
    for pre,h0 in(('',.0112),('l',.0175)):
        v,t=grid(body,lo,hi,h0)
        for _ in range(2):
            g=grad(body,v,.002); v-=g*body(v)[:,None]*.9
        n=grad(body,v,.004); t=orient(v,t,n); P=parts(v)
        print('body',v.shape,t.shape)
        x,y,z=v.T; ax=np.abs(x); N=len(v)
        isF=[ss(-.03,.04,np.minimum(P['torso'],P['head'])-P['F'+k]) for k in 'LR']; isH=[ss(-.04,.04,P['torso']-P['H'+k]) for k in 'LR']
        isT=ss(-.02,.02,np.minimum(P['torso'],np.minimum(P['HL'],P['HR']))-P['tail'])
        isHd=ss(.44,.53,z+.3*(y-.1))*(P['head']<np.minimum(P['FL'],P['FR']))
        C=mix(np.tile(TAB,(N,1)),TABL,ss(-.6,.8,fbm(v,.7,2)))
        # orange patches
        o=fbm(v*V(1,1,.8),.42,1)+.34*np.sign(x)*ss(0,.05,ax)*isHd+.12*isF[0]
        om=ss(-.14,.08,o+.10*np.sin(z*9+2)*(1-isHd))
        C=mix(C,OR,om*.92); C=mix(C,ORL,om*ss(.1,.8,fbm(v,1.1,3))*.55)
        # stripes: torso along z, limbs along limb, tail rings
        w=fbm(v,.5,0)
        st=np.sin((z*1.0+.10*w+.10*ax*np.sign(1))*46+1.6*fbm(v,.9,3))
        sm=ss(.05,.62,st+.35*w)*ss(-.24,-.08,y+.05*w)
        sm=np.maximum(sm,ss(.05,.028,ax+.012*w)*ss(-.6,-.5,z)*ss(.05,.12,y)*(1-isHd))
        for k,(f,tt) in enumerate(((isF[0],P['tFL']),(isF[1],P['tFR']),(isH[0],P['tHL']),(isH[1],P['tHR']))):
            s2=ss(.1,.7,np.sin(tt*11.5+1.2*w)+.2*w); sm=sm*(1-f)+s2*f*.95
        tr=ss(-.1,.4,np.sin(P['ttail']*9.5)); tr=np.maximum(tr,ss(4.3,4.6,P['ttail'])); sm=sm*(1-isT)+tr*isT
        # head: forehead M, cheek lines
        hx=ax+.004*w
        M=np.maximum.reduce([ss(.011,.004,np.abs(hx-.028-.10*(y-.29)))*ss(.262,.285,y),ss(.011,.004,np.abs(hx-.066-.25*(y-.29)))*ss(.275,.295,y),ss(.008,.003,hx)*ss(.29,.31,y)])
        ck=np.maximum(ss(.011,.004,np.abs(y-.205+.55*(ax-.12)-.01*w)),ss(.011,.004,np.abs(y-.155+.45*(ax-.12)-.01*w)))*ss(.112,.135,ax)*ss(.76,.7,z)
        cr=ss(.1,.6,np.sin(ax*105+2*w))*ss(.33,.37,y)*ss(.68,.6,z)
        hs=np.maximum.reduce([M,ck,cr])*(z>.46); sm=sm*(1-isHd)+hs*isHd
        C=mix(C,DK,np.clip(sm,0,1)*(.93-.28*om))
        # buff belly, white parts
        bl=ss(-.12,-.24,y+.05*w)*(1-isHd)*(1-np.clip(sum(isF)+sum(isH),0,1)); C=mix(C,BUF,bl*.75); C=mix(C,WH,bl*ss(-.26,-.31,y+.03*w)*.8)
        wh=np.maximum.reduce([ss(.125,.08,ax+.03*w)*ss(.02,-.08,y)*ss(.12,.24,z)*ss(.62,.5,z)*(1-sum(isF)*.8), # bib
            ss(2.05,2.22,P['tFL']+.1*w)*isF[0],ss(1.95,2.12,P['tFR']+.1*w)*isF[1],ss(2.25,2.4,P['tHL']+.1*w)*isH[0],ss(2.1,2.3,P['tHR']+.1*w)*isH[1],
            isHd*ss(.158,.136,y+.02*w+.12*ax)*ss(.60,.70,z)])
        C=mix(C,WH,np.clip(wh,0,1))
        # pale spectacles round the eyes, orange muzzle side
        q=np.c_[ax,y,z]; ed=ell(q,EYE,(.047,.042,.05))
        C=mix(C,TABL*1.25,isHd*ss(.028,.012,ed)*.6); C=mix(C,DK*.6,isHd*ss(.0065,.002,ed))
        ns=ell(v,(0,.173,.825),(.025,.0165,.0145)); C=mix(C,hexc('9c5548'),ss(.006,.003,ns)*(z>.8))
        nh=np.minimum(cap(q,(0,.150,.826),(0,.128,.822),.004,.004)[0],np.minimum(cap(q,(0,.126,.82),(.035,.114,.806),.006,.004)[0],cap(q,(.035,.114,.806),(.066,.126,.78),.005,.003)[0]))
        C=mix(C,hexc('4a2a24'),ss(.004,.0,nh)*(z>.75)*.9)
        spots=np.zeros(N)
        for i in range(3):
            for j in range(4): spots=np.maximum(spots,ss(.005,.0025,np.linalg.norm(q[:,:2]-V(.028+.011*j,.130+.010*i),axis=1)))
        C=mix(C,DK,spots*(z>.76)*.6)
        earm=ss(.0,-.01,P['ear']-P['head'])*ss(.31,.33,y); inn=earm*ss(.004,.011,P['earw'])*0
        # inside of ear = front facing side
        inn=earm*ss(.15,.45,n[:,2]); C=mix(C,PK,inn*.9); C=mix(C,DK,earm*(1-inn)*.35)
        # AO from the SDF
        ao=np.ones(N)
        for h in(.03,.07,.14): ao-=np.clip(h-body(v+n*h),0,h)/h*.24
        # fur length
        L=np.full(N,.043)+.008*fbm(v,.9,2); L=L*(1-isHd)+.021*isHd
        L=np.where(isHd>.5,np.where(ax>.12,.034,L),L)
        L=L*(1-isT)+.05*isT
        for f,tt in((isF[0],P['tFL']),(isF[1],P['tFR'])): L=L*(1-f)+f*(.032-.018*ss(1.2,2.3,tt))
        for f,tt in((isH[0],P['tHL']),(isH[1],P['tHR'])): L=L*(1-f)+f*(.040-.026*ss(1.0,2.3,tt))
        L=np.where(isHd>.5,L*(1-.8*ss(.74,.79,z)),L); L*=1-.9*ss(.018,.004,ed)*isHd; L*=1-.75*earm; L*=1-ss(.012,.005,ns)
        L+= .02*bl
        for f,lim,k in((d_mask,.05,.004),(d_scarf,.05,.012),(d_belt,.05,.016),(d_pouch,.03,.016),(d_badge,.03,.016)):
            dd=f(v); L=np.minimum(L,k+np.clip(dd-.004,0,1)*1.1)
        # hair flow
        D=np.tile(V(0,-.12,-1),(N,1))
        def fl(D,a,m): return D*(1-m[:,None])+a*m[:,None]
        for i,s in enumerate((1,-1)):
            D=fl(D,V(.2*s,-.15,1),isF[i]); D=fl(D,V(.1*s,-.15,-1),isH[i])
        D=fl(D,np.c_[x*4,(y-.2)*4,np.full(N,-.7)],isHd)
        tp=np.array(TL,np.float32); k=np.clip(P['ttail'].astype(int),0,4); D=fl(D,tp[k+1]-tp[k],isT)
        D-= (D*n).sum(1,keepdims=True)*n; D/=np.maximum(np.linalg.norm(D,axis=1,keepdims=True),1e-5)
        bi,bw=weights(v)
        put(pre+'p',pad(s16(v)));put(pre+'n',np.c_[s8(n),u8(ao).astype(np.int16).__floordiv__(2).astype(np.int8)]);put(pre+'d',pad(s8(D)))
        put(pre+'c',np.c_[u8(np.sqrt(C)),u8(L/.08)]);put(pre+'bi',bi);put(pre+'bw',bw);put(pre+'i',t.astype(np.uint32 if N>65535 else np.uint16)); out[pre+'nv']=N
    # ---------- gear
    G=[]; YE,RD,BR,BL,GD=map(hexc,('f2bd1d','c8161c','6b3d1e','8d5a30','d9a441'))
    def gear(f,lo,hi,h,col,rough,metal,rigid=None,colf=None):
        v,t=grid(f,lo,hi,h); v-=grad(f,v,.002)*f(v)[:,None]*.8; n=grad(f,v,.0025); t=orient(v,t,n)
        c=np.tile(col,(len(v),1)); 
        if colf: c=colf(v,c)
        bi,bw=weights(v,rigid); G.append((v,n,c,np.c_[np.full(len(v),rough),np.full(len(v),metal)],bi,bw,t)); print('gear',len(v),len(t))
    gear(d_mask,(-.24,.12,.4),(.24,.34,.9),.0085,YE,.55,0,2)
    gear(d_scarf,(-.27,-.3,.25),(.27,.32,.66),.0095,RD,.7,0)
    def stitch(v,c):
        s=np.abs(bslab(v)); return mix(c,BL*1.9,ss(.004,.002,np.abs(s-.026))*(np.sin(np.arctan2(v[:,0],v[:,1])*70)>-.2)*.8)
    gear(d_belt,(-.36,-.4,-.3),(.36,.3,.06),.0098,BL,.5,0,None,stitch)
    gear(d_pouch,(.22,-.09,-.24),(.4,.13,-.01),.0085,BR*1.5,.55,0,0)
    gear(d_buckle,(-.07,-.38,-.14),(.07,-.33,-.01),.0068,GD,.25,1,3)
    def paw_c(v,c):
        q=v-V(0,-.105,.32); m=ell(q,(0,-.018,0),(.03,.024,9)).clip(-1,1)
        for a,b in((-.035,.008),(-.013,.026),(.013,.026),(.035,.008)): m=np.minimum(m,np.hypot((q[:,0]-a)/1.0,(q[:,1]-b)/1.3)-.0115)
        r=np.abs(q[:,0]);yy=q[:,1]-.005; e=np.maximum(r*.86-yy*.5-.085,np.maximum(yy-.055,r-.085))
        c=mix(c,RD,ss(.001,-.001,m)); return mix(c,RD,ss(-.012,-.009,e))
    gear(d_badge,(-.12,-.26,.2),(.12,-.02,.62),.0065,YE,.4,0,1,paw_c)
    # whiskers: thin crossed strips
    for s in(1,-1):
        for i in range(6):
            a=V(.048*s,.128+.011*(i%3),.79-.008*(i//3)); d=V(s*1.,.10*(i%3-1)+.05*(i//3),-.10-.35*(i//3)); d/=np.linalg.norm(d); L0=.19-.03*(i//3)
            pts=np.array([a+d*L0*u+V(0,-.05*u*u,-.05*u*u) for u in np.linspace(0,1,8)])
            for ax2 in(V(0,1,0),V(0,0,1)):
                wd=(.0014*(1-np.linspace(0,1,8)*.8))[:,None]; vv=np.r_[pts-ax2*wd,pts+ax2*wd].astype(np.float32)
                tt=np.array([[j,j+1,j+8] for j in range(7)]+[[j+1,j+9,j+8] for j in range(7)]); tt=np.r_[tt,tt[:,::-1]]
                bi=np.zeros((16,4),np.uint8);bi[:,0]=2;bw=np.zeros((16,4),np.uint8);bw[:,0]=255
                G.append((vv,np.tile(V(0,1,0),(16,1)),np.tile(WH,(16,1)),np.tile([[.4,0]],(16,1)),bi,bw,tt))
    off=0;cat=[[] for _ in range(7)]
    for g in G:
        for k in range(6): cat[k].append(g[k])
        cat[6].append(g[6]+off); off+=len(g[0])
    cat=[np.concatenate(a) for a in cat]
    put('gp',pad(s16(cat[0])));put('gn',pad(s8(cat[1])));put('gc',np.c_[u8(np.sqrt(np.clip(cat[2],0,1))),u8(cat[3][:,0]*.5+.5*(cat[3][:,1]>0))])
    put('gbi',cat[4]);put('gbw',cat[5]);put('gi',cat[6].astype(np.uint16));out['gnv']=off
    out['eye']=[*EYE,ER]
    out['joints']=[(0,0,-.25),(0,.02,.12),(0,.1,.47),(0,-.1,-.05),FL[0],mir(FL[0],-1),FL[1],mir(FL[1],-1),HL[0],mir(HL[0],-1),HL[1],mir(HL[1],-1),*TL[:5],(.11,.3,.6),(-.11,.3,.6),FL[2],mir(FL[2],-1),HL[2],mir(HL[2],-1)]
    out['parent']=[-1,0,1,0,1,1,4,5,0,0,8,9,0,12,13,14,15,2,2,6,7,10,11]
    s='window.CATMESH='+json.dumps(out)+';'; open('../catmesh.js','w').write(s); print('gearverts',off,'bytes',len(s))
