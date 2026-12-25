"""Vẽ 4 loại cây từ khung cành 3 chiều: thông, lá rộng, tùng nhọn, bụi khô.
Cành mọc đệ quy, lá mọc ở đầu cành; mỗi lá sáng hay tối tùy số lá che nắng phía trên nó."""
import numpy as np, os
from PIL import Image, ImageDraw, ImageFilter
RA=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','web','dl','anh'); S=1536; O=768
rng=np.random.default_rng(11); NANG=np.array([-.45,.80,.40]); NANG/=np.linalg.norm(NANG)
nz=lambda v:v/(np.linalg.norm(v)+1e-9)
class Cay:
    def __init__(s): s.canh=[]; s.la=[]          # cành: (a,b,ra,rb); lá: (vị trí, hướng)
    def moc(s,p,h,dai,r,cap,ham,no=.5,gap=.12,len_=.0,chia=(2,4)):
        n=max(2,int(dai/16)); r2=r*.62
        for i in range(n):
            h=nz(h+rng.normal(0,gap,3)+np.array([0,len_,0])); q=p+h*dai/n; s.canh.append((p,q,r+(r2-r)*i/n,r+(r2-r)*(i+1)/n))
            if cap<=1: ham(s,q,h)
            elif i>n*.35 and rng.random()<.38: s.moc(q,nz(h+rng.normal(0,no*1.2,3)),dai*.5,r2*.5,cap-2,ham,no,gap,len_,chia)
            p=q
        if cap<=0: return
        for _ in range(rng.integers(*chia)): s.moc(p,nz(h+rng.normal(0,no,3)),dai*rng.uniform(.62,.86),r2,cap-1,ham,no,gap,len_,chia)
    def ve(s,la,cao0,m0,m1,dc,rong=None,go=((44,32,25),(150,118,88)),dam=.16,o=13):
        """la(d,x,y,h,c): vẽ một lá. dc: cách đo che khuất."""
        im=Image.new('RGBA',(S,S),(0,0,0,0)); d=ImageDraw.Draw(im); P=[]
        L=np.array([q[0] for q in s.la]) if s.la else np.zeros((0,3)); n=len(L)
        if n:
            u=nz(np.cross(NANG,[0,1,0])); v=np.cross(u,NANG); D=L@NANG; k=(np.floor(L@u/o).astype(int)+4000)*10000+np.floor(L@v/o).astype(int)+4000
            th=np.lexsort((-D,k)); hang=np.zeros(n); ks=k[th]; dau=np.r_[True,ks[1:]!=ks[:-1]]; vt=np.arange(n); hang[th]=vt-np.maximum.accumulate(np.where(dau,vt,0))
            tam=np.median(L,0); ra=np.linalg.norm((L-tam)/np.maximum(np.std(L,0)*1.9,1),axis=1); sang=.10+.90*np.exp(-hang*dam)*np.clip(.45+.6*ra,.35,1)
            sang=np.clip(sang*rng.normal(1,.13,n),0,1.1); am=rng.uniform(0,1,n)
            for i in range(n): P.append((L[i,2],0,i))
        for i,(a,b,ra_,rb) in enumerate(s.canh): P.append(((a[2]+b[2])/2,1,i))
        P.sort(key=lambda t:t[0]); f=lambda p:(S/2+p[0],cao0-p[1])
        for z,l,i in P:
            if l:
                a,b,r1,r2=s.canh[i]; A,B=f(a),f(b); w=max(1.2,r1+r2); g=go[0]; h=go[1]
                t=nz(np.array([B[0]-A[0],B[1]-A[1]])); nx,ny=-t[1],t[0]
                if w<4: q=.45+.2*rng.random(); d.line([A,B],fill=tuple(int(g[j]+(h[j]-g[j])*q*.7) for j in range(3))+(255,),width=max(2,int(w)))
                else:
                    m=max(4,int(w/2.2))
                    for j in range(m):       # vân vỏ cây: nhiều dải dọc, tròn khối
                        e=(j+.5)/m*2-1; sg=np.clip(.55-e*(.55 if nx>0 else -.55)*np.sign(nx or 1)*np.sign(nx or 1)+rng.normal(0,.13),.05,1)*(1-.35*e*e); c=tuple(int(g[k]+(h[k]-g[k])*sg) for k in range(3))+(255,)
                        d.line([(A[0]+nx*e*r1-t[0]*4,A[1]+ny*e*r1-t[1]*4),(B[0]+nx*e*r2+t[0]*4,B[1]+ny*e*r2+t[1]*4)],fill=c,width=int(w/m)+2)
            else:
                q=sang[i]; c=np.array(m0)+(np.array(m1[0])*(1-am[i])+np.array(m1[1])*am[i]-np.array(m0))*q; x,y=f(L[i]); la(d,x,y,s.la[i][1],tuple(int(np.clip(t,0,255)) for t in c)+(255,))
        return im
def la_tron(co):
    def f(d,x,y,h,c):
        t=np.arctan2(-h[1],h[0]); l=co*rng.uniform(.7,1.3); w=l*rng.uniform(.28,.5); ct,st=np.cos(t),np.sin(t); d.polygon([(x-ct*l*.5,y-st*l*.5),(x-st*w,y+ct*w),(x+ct*l*.6,y+st*l*.6),(x+st*w,y-ct*w)],fill=c)
    return f
def la_kim(co,n=6,mo=.8,day=2):
    def f(d,x,y,h,c):
        t0=np.arctan2(-h[1],h[0])
        for _ in range(n): t=t0+rng.normal(0,mo); l=co*rng.uniform(.6,1.2); d.line([(x,y),(x+np.cos(t)*l,y+np.sin(t)*l)],fill=c,width=day)
    return f
V=lambda *a:np.array(a,float)
def rong():
    c=Cay()
    def ham(s,p,h):
        for _ in range(26): s.la.append((p+rng.normal(0,24,3)*V(1,.8,1),nz(h+rng.normal(0,.9,3))))
    p=V(0,0,0); h=nz(V(.05,1,0)); r=46
    for i in range(11):
        h=nz(h+rng.normal(0,.05,3)); q=p+h*46; c.canh.append((p,q,r+(16 if i==0 else 0),r-2.4)); r-=2.4; p=q
        if i>4: a=i*2.4; c.moc(p,nz(V(np.cos(a),.42+i*.03,np.sin(a))),205-i*5,r*.46,3,ham,.52,.12,.03)
    for j in range(5): a=j*1.26; c.moc(p,nz(V(np.cos(a)*.75,1,np.sin(a)*.75)),190,r*.55,3,ham,.5,.12,.02)
    return c.ve(la_tron(11),S-14,(16,26,10),((168,176,84),(118,146,58)),0,dam=.12)
def thong():
    c=Cay(); p=V(-30,0,0); h=nz(V(.12,1,0)); r=40; N=20
    def ham(s,p,h):
        for _ in range(9): s.la.append((p+rng.normal(0,1,3)*V(22,7,22)+V(0,8,0),nz(V(h[0]*.4,1,0)+rng.normal(0,.35,3))))
    for i in range(N):
        h=nz(h+V(np.sin(i*.75)*.10,.05,0)+rng.normal(0,.05,3)); q=p+h*66; c.canh.append((p,q,r+(12 if i==0 else 0),r-1.75)); r-=1.75; p=q
        if i>5 and rng.random()<.86:
            for _ in range(1+(rng.random()<.5)): a=rng.uniform(0,6.28); c.moc(p,nz(V(np.cos(a),.10,np.sin(a)*.8)),(250-i*8.5)*rng.uniform(.6,1.15),r*.42,2,ham,.34,.13,.035,(2,4))
    for a in(0,2,4): c.moc(p,nz(V(np.cos(a)*.9,.5,np.sin(a)*.9)),95,7,2,ham,.4,.12,.03)
    return c.ve(la_kim(20,6,.75),S-14,(10,20,12),((136,150,80),(92,122,66)),0,go=((44,32,25),(150,118,94)),dam=.17)
def tung():
    c=Cay(); H=1440
    c.canh=[(V(0,i*48,0),V(0,(i+1)*48,0),24*(1-i/31)+3,24*(1-(i+1)/31)+3) for i in range(30)]
    def ham(s,p,h):
        for _ in range(4): s.la.append((p+rng.normal(0,8,3),nz(V(h[0],-.45,h[2])+rng.normal(0,.4,3))))
    y=150
    while y<H:
        t=y/H; R=(360*(1-t)**.95+5)
        for a in rng.uniform(0,6.28,7):
            l=R*rng.uniform(.62,1.08); p=V(0,y+rng.normal(0,9),0); h=nz(V(np.cos(a),.08+.5*t,np.sin(a))); n=max(3,int(l/17))
            for i in range(n):
                h=nz(h+V(0,-.035 if i<n*.6 else .05,0)+rng.normal(0,.05,3)); q=p+h*l/n; c.canh.append((p,q,4*(1-i/n)+1,4*(1-(i+1)/n)+1)); ham(c,q,h); w=(1-i/n)*l*.28+10*(1-t)
                for sg in(-1,1): u=nz(np.cross(h,V(0,1,0)))*sg+h*.5; [ham(c,q+nz(u)*w*f-V(0,w*f*.18,0),u) for f in(.35,.7,1.)]
                p=q
        y+=30+26*(1-t)
    return c.ve(la_kim(15,4,.6),S-10,(8,18,12),((112,134,76),(78,108,62)),0,dam=.24,o=15)
def bui():
    c=Cay()
    def ham(s,p,h):
        if rng.random()<.62:
            for _ in range(3): s.la.append((p+rng.normal(0,13,3),nz(h+rng.normal(0,.8,3))))
    for i in range(6): a=i*1.05; c.moc(V(rng.normal(0,12),0,rng.normal(0,12)),nz(V(np.cos(a)*.62,1,np.sin(a)*.62)),250,13,4,ham,.42,.12,.02,(2,4))
    return c.ve(la_tron(13),S-12,(58,42,24),((206,178,104),(168,128,70)),0,go=((56,40,30),(168,134,100)),dam=.12)
def vua(im):
    """Thu cho vừa khung, gốc cây chạm đáy và ở giữa."""
    a=np.asarray(im)[...,3]; ys,xs=np.where(a>40); x0,x1,y0=xs.min(),xs.max(),ys.min(); c=S/2; w=max(c-x0,x1-c)*2; k=min((S-24)/w,(S-24)/(S-y0),1.35); n=int(S*k); r=im.resize((n,n),Image.LANCZOS); o=Image.new('RGBA',(S,S),(0,0,0,0)); o.paste(r,(int(S/2-n/2),S-n)); return o
def dem(im):
    """Lan màu ra ngoài mép lá để không viền đen khi thu nhỏ."""
    a=np.asarray(im).astype(np.float32); al=a[...,3:]/255; c=a[...,:3].copy(); co=(al>.5)
    c=np.where(co,c,0); w=co.astype(np.float32); kq=c.copy(); da=co.copy()
    for r in(1.5,4,12,36,100):
        q=np.asarray(Image.fromarray(np.dstack([c,w*255]).clip(0,255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r))).astype(np.float32); ww=q[...,3:]/255; lay=(~da)&(ww>.03); kq=np.where(lay,q[...,:3]/np.maximum(ww,.03),kq); da=da|lay
    return Image.fromarray(np.dstack([kq.clip(0,255),a[...,3]]).astype(np.uint8))
if __name__=='__main__':
    A=Image.new('RGBA',(O*2,O*2))
    for i,f in enumerate((thong,rong,tung,bui)): A.paste(dem(vua(f()).resize((O,O),Image.LANCZOS)),((i%2)*O,(i//2)*O)); print(f.__name__,flush=True)
    A.save(f'{RA}/cay.png'); print(os.path.getsize(f'{RA}/cay.png')//1024,'KB')
    b=Image.new('RGBA',A.size,(214,180,140,255)); b.alpha_composite(A); b.convert('RGB').resize((1200,1200)).save('/tmp/cay.jpg')
