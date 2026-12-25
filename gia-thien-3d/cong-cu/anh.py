"""Vẽ các ảnh dùng chung: chi tiết đất đá, mây, tinh vân, bề mặt tinh cầu."""
import numpy as np, numba as nb, sys, os
from PIL import Image
from scipy.ndimage import gaussian_filter, map_coordinates
RA=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','web','dl','anh'); os.makedirs(RA,exist_ok=True)
def ss(a,b,x):
    t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
@nb.njit(cache=True)
def _h(x,y,z,s):
    h=(x*374761393+y*668265263+z*2147483647+s*982451653)&0xffffffff; h=((h^(h>>13))*1274126177)&0xffffffff; h^=h>>16
    h=(h*2246822519)&0xffffffff; return ((h^(h>>13))&0xffffff)/16777216.0*2-1
@nb.njit(cache=True)
def _n(x,y,z,s,p):
    ix=int(np.floor(x));iy=int(np.floor(y));iz=int(np.floor(z));fx=x-ix;fy=y-iy;fz=z-iz
    u=fx*fx*fx*(fx*(fx*6-15)+10);v=fy*fy*fy*(fy*(fy*6-15)+10);w=fz*fz*fz*(fz*(fz*6-15)+10);r=0.0
    for a in range(2):
        for b in range(2):
            for c in range(2):
                i=ix+a;j=iy+b;k=iz+c
                if p>0: i%=p;j%=p
                g=_h(i,j,k,s)*(fx-a)+_h(i,j,k,s+31)*(fy-b)+_h(i,j,k,s+67)*(fz-c)
                r+=(u if a else 1-u)*(v if b else 1-v)*(w if c else 1-w)*g
    return r*1.6
@nb.njit(cache=True,parallel=True)
def f3(x,y,z,oct,s,rid,per,g):
    """Nhiễu 3 chiều; rid=1: sống núi; per>0: lặp theo x,y."""
    o=np.zeros(x.shape)
    for i in nb.prange(x.shape[0]):
        for j in range(x.shape[1]):
            a=1.0;f=1.0;t=0.0;n=0.0;q=per
            for k in range(oct):
                v=_n(x[i,j]*f,y[i,j]*f,z[i,j]*f+k*13.7,s+k,q)
                if rid: v=1-abs(v)*1.6; v=max(v,0.0)**2
                t+=a*v;n+=a;a*=g;f*=2;q*=2
            o[i,j]=t/n
    return o
def tron(n):
    a=np.arange(n)/n; return np.meshgrid(a,a)
def lap(per,oct,s,n,rid=0,g=.5,wx=0,wy=0):
    x,y=tron(n); return f3((x+wx)*per,(y+wy)*per,np.zeros_like(x)+s*.37,oct,s,rid,per,g)
def chuan(a,lo=1,hi=99):
    p,q=np.percentile(a,[lo,hi]); return np.clip((a-p)/(q-p),0,1)
def luu(ten,a,q=88): Image.fromarray((np.clip(a,0,1)*255).astype(np.uint8)).save(f'{RA}/{ten}',quality=q,subsampling=0); print(ten,os.path.getsize(f'{RA}/{ten}')//1024,'KB',flush=True)
def phap(h,k):
    gx=(np.roll(h,-1,1)-np.roll(h,1,1))*k; gy=(np.roll(h,-1,0)-np.roll(h,1,0))*k; n=np.dstack([-gx,gy,np.ones_like(h)]); n/=np.linalg.norm(n,axis=2,keepdims=True); return n*.5+.5

def chi_tiet():
    n=1024; w1=lap(4,4,3,n)*.09; w2=lap(4,4,5,n)*.09
    da=.55*lap(5,8,11,n,1,.6,w1,w2)+.45*lap(12,6,17,n,0,.6,w2,w1); nut=np.abs(lap(7,3,19,n,0,.45,w1*1.6,w2*1.6)); da=chuan(da)-.42*np.exp(-(nut/.018)**2); da=chuan(da,.3,99.7)
    rng=np.random.default_rng(1); co=np.zeros((n,n)); m=70000
    x=rng.uniform(0,n,m);y=rng.uniform(0,n,m);a=rng.normal(-np.pi/2,.75,m);l=rng.uniform(5,17,m);c=rng.uniform(.25,1,m)
    for t in np.linspace(0,1,14):
        px=(x+np.cos(a)*l*t).astype(int)%n;py=(y+np.sin(a)*l*t).astype(int)%n; co[py,px]=np.maximum(co[py,px]*.6,c*(.35+.65*t))
    co=gaussian_filter(co,.7,mode='wrap'); co=chuan(co+.35*lap(6,5,23,n))
    dat=chuan(.6*lap(8,8,29,n,0,.62)+.25*lap(40,3,31,n,1)); soi=lap(48,2,37,n); dat=chuan(dat+.5*ss(.22,.36,soi))
    luu('chi-tiet.jpg',np.dstack([da,co,dat]),90); N1=phap(gaussian_filter(da,.8,mode='wrap'),7); N2=phap(gaussian_filter(dat*.6+co*.4,.8,mode='wrap'),4)
    luu('phap.jpg',np.dstack([N1[...,0],N1[...,1],N2[...,0]]),90)
    x,y=tron(512); d=lap(4,5,41,512)*.05; g=np.sin((y*26+x*3+lap(3,3,43,512)*1.3)*2*np.pi)*.5+.5; luu('gon-cat.jpg',chuan(g**1.6+.25*lap(20,4,47,512)),88)
    f1=lap(8,5,51,512); f2=lap(8,5,53,512); luu('nuoc.jpg',phap(f1+.5*lap(20,4,57,512),7),88)
def may():
    n=1024; w=lap(3,5,61,n)*.16; v=lap(3,5,63,n)*.16; a=lap(4,8,65,n,0,.56,w,v); b=1-lap(6,6,67,n,1,.55,v,w); luu('may.jpg',np.dstack([chuan(a+.25*b,2,98),chuan(lap(9,7,69,n,0,.6,w,v),1,99),chuan(b)]),88)

def cau(w,h):
    lo=(np.arange(w)+.5)/w*2*np.pi-np.pi; la=np.pi/2-(np.arange(h)+.5)/h*np.pi; L,A=np.meshgrid(lo,la); return np.cos(A)*np.sin(L),np.sin(A),np.cos(A)*np.cos(L),L,A
def mix(a,b,k): return a*(1-k[...,None])+b*k[...,None]
C=lambda s: (np.array([int(s[i:i+2],16) for i in(1,3,5)])/255)
def nen():
    x,y,z,L,A=cau(3072,1536); w=f3(x*1.4,y*1.4,z*1.4,6,71,0,0,.55); w2=f3(x*1.4+9,y*1.4,z*1.4,6,73,0,0,.55)
    d=f3(x*1.7+w*1.3,y*2.3+w2*1.2,z*1.7+w*1.1,9,75,0,0,.56); r=f3(x*2.2+w2*.9,y*3+w*.9,z*2.2,8,77,1,0,.55); bui=f3(x*3+w*1.6,y*4+w2*1.6,z*3,8,79,1,0,.56)
    band=np.exp(-((y+.12*np.sin(L*1.0+.6)+.10*w)/.46)**2); D=np.clip(d*1.5+.36,0,1)*(.20+1.05*band)
    c=np.zeros(x.shape+(3,))+C('#1b0c08'); c=mix(c,C('#5a2214'),ss(.08,.55,D)); c=mix(c,C('#a8481c'),ss(.36,.86,D)*.85); c=mix(c,C('#f0a452'),ss(.62,1.12,D)*.8); c=mix(c,C('#ffe6b4'),ss(.88,1.3,D)*.7)
    k=ss(.0,.42,f3(x*1.2-4,y*1.6+3,z*1.2,6,83,0,0,.5))*band; c=mix(c,c*.35+C('#7a2f4e')*.75*np.clip(D[...,None]*1.2,0,1),k*.62); c=mix(c,C('#c98a5a')*np.clip(D[...,None],0,1),ss(.5,.95,r)*band*.35)
    c*=1-(ss(.42,.85,bui)*band*.72)[...,None]
    rng=np.random.default_rng(5); H,W=x.shape; S=np.zeros((H,W)); m=52000; u=rng.uniform(-1,1,m); la=np.arcsin(np.where(rng.random(m)<.55,np.clip(rng.normal(0,.2,m),-1,1),u)); py=((np.pi/2-la)/np.pi*H).astype(int).clip(0,H-1); px=rng.integers(0,W,m); np.maximum.at(S,(py,px),rng.pareto(2.6,m).clip(0,5)*.28)
    c+=(S+gaussian_filter(S,1.1)*1.6)[...,None]*C('#ffe9c8'); luu('nen.jpg',c**.92,87)
def dat_lien(x,y,z,s,f=1.6,w=.7):
    a=f3(x*f+s,y*f,z*f,6,s,0,0,.55);b=f3(x*f,y*f+s,z*f,6,s+5,0,0,.55); return f3(x*f+a*w,y*f+b*w,z*f+a*w*.6,10,s+9,0,0,.55),a,b
def xuat(ten,c,h,W=2048):
    h=chuan(h,.2,99.8); gx=np.roll(h,-1,1)-np.roll(h,1,1); c=c*(1-np.clip(gx*2.6,-.25,.32))[...,None]; luu(ten+'.jpg',c,86); Image.fromarray((h*255).astype(np.uint8)).resize((1024,512),Image.LANCZOS).save(f'{RA}/{ten}-c.jpg',quality=86)
def bac_dau():
    x,y,z,L,A=cau(2048,1024); lo=np.degrees(L); la=np.degrees(A); n,a,b=dat_lien(x,y,z,101,2.2,.9); m=f3(x*5+a,y*5+b,z*5,9,103,1,0,.56); mi=f3(x*14,y*14,z*14,6,105,0,0,.6)
    def vung(lo0,la0,rx,ry):
        dl=(lo-lo0+180)%360-180; return 1-np.hypot(dl*np.cos(np.radians(la*.6+la0*.4))/rx,(la-la0)/ry)
    V=dict(d=vung(58,2,34,33),t=vung(-58,2,34,33),c=vung(0,3,27,24),n=vung(3,-46,46,21),b=vung(-3,46,52,21),x1=vung(150,20,30,18)*.8-.1,x2=vung(-150,-20,28,20)*.8-.1)
    n2=f3(x*6+b*1.2,y*6+a*1.2,z*6,8,117,0,0,.58); P=np.stack([v+.42*f3(x*3+a+i*5,y*3+b,z*3-i*3,7,120+i,0,0,.56) for i,v in enumerate(V.values())])+(n*.75+n2*.30)[None]; id_=P.argmax(0); top=P.max(0); land=ss(-.015,.03,top); e=np.clip(top,0,1)
    c=np.zeros(x.shape+(3,)); bien=mix(np.zeros_like(c)+C('#12414a'),C('#3f8a86'),ss(-.22,-.0,top)); 
    def to(k,c1,c2,c3,t1=.2,t2=.7):
        q=mix(np.zeros_like(c)+C(c1),C(c2),ss(-.3,.3,mi+n*.8)); return mix(q,C(c3),ss(t1+.25,t2+.18,m))
    nam_bac=ss(-6,10,la+n*26)      # Đông Hoang: bắc đất đỏ, nam xanh
    dh=mix(to(0,'#4c6b35','#7d8a4a','#a08a62'),to(0,'#a5502e','#c2703e','#7a3524'),nam_bac)
    M=[dh,to(0,'#d3a35a','#e6c27e','#a8743e'),to(0,'#7f8c46','#b3a45c','#a88d63'),to(0,'#2f5a2c','#47733a','#5d6a45'),to(0,'#a89c6a','#c2b27c','#efe6d6'),to(0,'#6f7c4a','#94925c','#a59a7c'),to(0,'#6f7c4a','#94925c','#a59a7c')]
    dat=np.zeros_like(c)
    w=np.stack([ss(-.12,.0,P[i]-top) for i in range(7)]); w/=w.sum(0)
    for i in range(7): dat+=M[i]*w[i][...,None]
    dat*=(.72+.5*m+.22*mi)[...,None]; c=bien*(1-land[...,None])+dat*land[...,None]; c=mix(c,C('#f4f1ea'),ss(66,76,np.abs(la)+n*14)); c=mix(c,C('#e8cf9c'),np.exp(-((top-.012)/.014)**2)*.35)
    xuat('bac-dau',c,land*(.25+.75*m)+.02*mi)
def tu_vi():
    x,y,z,L,A=cau(2048,1024); n,a,b=dat_lien(x,y,z,201,1.7,.9); m=f3(x*5+a,y*5+b,z*5,9,203,1,0,.56); mi=f3(x*14,y*14,z*14,6,205,0,0,.6); land=ss(-.01,.035,n+.01); c=mix(np.zeros(x.shape+(3,))+C('#2a1c4e'),C('#6a56a8'),ss(-.25,0,n))
    d=mix(np.zeros_like(c)+C('#7b5a8e'),C('#b98fb4'),ss(-.3,.3,mi+n)); d=mix(d,C('#e3bfae'),ss(.45,.9,m)); d*=(.7+.5*m+.2*mi)[...,None]; c=c*(1-land[...,None])+d*land[...,None]; c=mix(c,C('#f5e3f5'),ss(68,78,np.abs(np.degrees(A))+n*14)); xuat('tu-vi',c,land*(.25+.75*m))
def vinh_hang():
    x,y,z,L,A=cau(2048,1024); n,a,b=dat_lien(x,y,z,301,1.5,.8); m=f3(x*5+a,y*5+b,z*5,9,303,1,0,.56); mi=f3(x*14,y*14,z*14,6,305,0,0,.6); land=ss(-.01,.03,n+.05); c=mix(np.zeros(x.shape+(3,))+C('#1d5560'),C('#6fb0a4'),ss(-.25,0,n))
    d=mix(np.zeros_like(c)+C('#b08c5a'),C('#dcc390'),ss(-.3,.3,mi+n)); d=mix(d,C('#7c8c54'),ss(.05,.4,b)*.7); d=mix(d,C('#f3e2c0'),ss(.5,.95,m)); d*=(.72+.45*m+.2*mi)[...,None]; c=c*(1-land[...,None])+d*land[...,None]; c=mix(c,C('#fff6e6'),ss(70,80,np.abs(np.degrees(A))+n*14))
    # đèn thành thị: kênh riêng
    g=ss(.62,.95,f3(x*26,y*26,z*26,4,307,1,0,.6))*ss(.0,.3,f3(x*4,y*4,z*4,4,309,0,0,.5)+.06)*land; luu('vinh-hang-d.jpg',np.dstack([g]*3)[::2,::2],80); xuat('vinh-hang',c,land*(.25+.6*m))
def tien_vu():
    x,y,z,L,A=cau(1024,512); n,a,b=dat_lien(x,y,z,401,1.8,.9); m=f3(x*5+a,y*5+b,z*5,8,403,1,0,.56); land=ss(-.01,.03,n+.02); c=mix(np.zeros(x.shape+(3,))+C('#6b3f2a'),C('#a86a44'),ss(-.25,0,n)); d=mix(np.zeros_like(c)+C('#d9ae7c'),C('#f3dcb6'),m); c=c*(1-land[...,None])+d*land[...,None]; xuat('tien-vu',c*(.75+.4*m)[...,None],land*(.3+.7*m))
def sao_hoa():
    x,y,z,L,A=cau(1536,768); n,a,b=dat_lien(x,y,z,501,1.5,1.0); m=f3(x*4+a,y*4+b,z*4,9,503,0,0,.6); r=f3(x*6+b,y*6+a,z*6,8,505,1,0,.55); c=mix(np.zeros(x.shape+(3,))+C('#5e2b1c'),C('#b85a33'),ss(-.25,.12,n)); c=mix(c,C('#e39a63'),ss(.05,.35,n+m*.5)); c*=(.8+.3*r+.4*m)[...,None]; c=mix(c,C('#fbeee0'),ss(76,83,np.abs(np.degrees(A))+n*16))
    h=n+.3*r; rng=np.random.default_rng(6); v=rng.normal(size=(150,3)); v/=np.linalg.norm(v,axis=1,keepdims=True)
    for i,(p,q,s) in enumerate(v):
        e=np.arccos(np.clip(x*p+y*q+z*s,-1,1))/(.012+.07*rng.pareto(3)); h+=np.where(e<1,-.12*(1-e*e),.10*np.exp(-(e-1)*5))
    xuat('huynh-hoac',c,h)
def dia_cau():
    im=Image.open('/home/user/gt/tx/package/example/img/earth-blue-marble.jpg').convert('RGB').resize((2048,1024),Image.LANCZOS); c=(np.asarray(im)/255.)**.86*1.18; luu('dia-cau.jpg',c,84); Image.open('/home/user/gt/tx/package/example/img/earth-topology.png').convert('L').resize((1024,512)).save(f'{RA}/dia-cau-c.jpg',quality=85)
if __name__=='__main__':
    for t in sys.argv[1:]: globals()[t]()
