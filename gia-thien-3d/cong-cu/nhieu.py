"""Hàm nhiễu, bào mòn và dòng chảy dùng để nướng địa hình."""
import numpy as np, numba as nb
N=512; SZ=4096.0; CELL=SZ/N

@nb.njit(cache=True)
def _g(ix,iy,s):
    h=(ix*374761393+iy*668265263+s*982451653)&0xffffffff
    h=((h^(h>>13))*1274126177)&0xffffffff
    a=((h^(h>>16))&0xffff)/65536.0*6.2831853
    return np.cos(a),np.sin(a)

@nb.njit(cache=True)
def _p(x,y,s):
    ix=int(np.floor(x)); iy=int(np.floor(y)); fx=x-ix; fy=y-iy
    u=fx*fx*fx*(fx*(fx*6-15)+10); v=fy*fy*fy*(fy*(fy*6-15)+10)
    a=_g(ix,iy,s); b=_g(ix+1,iy,s); c=_g(ix,iy+1,s); d=_g(ix+1,iy+1,s)
    n0=a[0]*fx+a[1]*fy; n1=b[0]*(fx-1)+b[1]*fy; n2=c[0]*fx+c[1]*(fy-1); n3=d[0]*(fx-1)+d[1]*(fy-1)
    return 1.5*((n0*(1-u)+n1*u)*(1-v)+(n2*(1-u)+n3*u)*v)

@nb.njit(cache=True,parallel=True)
def fbm(X,Y,oct,s,gain=0.5):
    o=np.zeros(X.shape)
    for i in nb.prange(X.shape[0]):
        for j in range(X.shape[1]):
            a=1.0;f=1.0;t=0.0;n=0.0
            for k in range(oct):
                t+=a*_p(X[i,j]*f,Y[i,j]*f,s+k*7); n+=a; a*=gain; f*=2.03
            o[i,j]=t/n
    return o

@nb.njit(cache=True,parallel=True)
def ridged(X,Y,oct,s,gain=0.55):
    o=np.zeros(X.shape)
    for i in nb.prange(X.shape[0]):
        for j in range(X.shape[1]):
            a=1.0;f=1.0;t=0.0;n=0.0;w=1.0
            for k in range(oct):
                r=1-abs(_p(X[i,j]*f,Y[i,j]*f,s+k*11)); r=r*r*w; w=min(1.0,max(0.0,r*1.8))
                t+=a*r; n+=a; a*=gain; f*=2.07
            o[i,j]=t/n
    return o

def luoi():
    a=(np.arange(N)+0.5)/N*SZ-SZ/2
    return np.meshgrid(a,a)            # X đông, Z nam

def ss(a,b,x):
    t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)

@nb.njit(cache=True)
def xoi(h,so,seed,suc=4.0,xoi_=0.32,boi=0.28,bayhoi=0.012,trong=4.0,r=3,buoc=64):
    """Bào mòn bằng giọt nước. h tính theo đơn vị ô lưới."""
    n=h.shape[0]; np.random.seed(seed); lang=np.zeros_like(h)
    ws=0.0; W=np.zeros((2*r+1,2*r+1))
    for a in range(-r,r+1):
        for b in range(-r,r+1):
            d=np.sqrt(a*a+b*b); W[a+r,b+r]=max(0.0,r-d); ws+=W[a+r,b+r]
    W/=ws
    for _ in range(so):
        x=np.random.random()*(n-3)+1; y=np.random.random()*(n-3)+1
        dx=0.0;dy=0.0;v=1.0;nc=1.0;s=0.0
        for _k in range(buoc):
            ix=int(x);iy=int(y);u=x-ix;w=y-iy
            a=h[iy,ix];b=h[iy,ix+1];c=h[iy+1,ix];d=h[iy+1,ix+1]
            gx=(b-a)*(1-w)+(d-c)*w; gy=(c-a)*(1-u)+(d-b)*u
            z=a*(1-u)*(1-w)+b*u*(1-w)+c*(1-u)*w+d*u*w
            dx=dx*0.06-gx*0.94; dy=dy*0.06-gy*0.94
            l=np.sqrt(dx*dx+dy*dy)
            if l<1e-9: break
            dx/=l;dy/=l;x2=x+dx;y2=y+dy
            if x2<1 or y2<1 or x2>=n-2 or y2>=n-2: break
            jx=int(x2);jy=int(y2);u2=x2-jx;w2=y2-jy
            z2=h[jy,jx]*(1-u2)*(1-w2)+h[jy,jx+1]*u2*(1-w2)+h[jy+1,jx]*(1-u2)*w2+h[jy+1,jx+1]*u2*w2
            dz=z2-z; cap=max(-dz,0.012)*v*nc*suc
            if s>cap or dz>0:
                m=min(dz,s) if dz>0 else (s-cap)*boi
                s-=m
                h[iy,ix]+=m*(1-u)*(1-w);h[iy,ix+1]+=m*u*(1-w);h[iy+1,ix]+=m*(1-u)*w;h[iy+1,ix+1]+=m*u*w
                lang[iy,ix]+=m
            else:
                m=min((cap-s)*xoi_,-dz)
                for p in range(-r,r+1):
                    for q in range(-r,r+1):
                        yy=iy+p;xx=ix+q
                        if 0<=yy<n and 0<=xx<n: h[yy,xx]-=m*W[p+r,q+r]
                s+=m
            v=np.sqrt(max(0.0,v*v-dz*trong)); nc*=1-bayhoi; x=x2;y=y2
    return lang

@nb.njit(cache=True)
def truot(h,goc,lan):
    """Sạt lở: sườn dốc hơn 'goc' (theo ô) thì đất trượt xuống."""
    n=h.shape[0]
    for _ in range(lan):
        for i in range(1,n-1):
            for j in range(1,n-1):
                md=0.0;mi=0;mj=0
                for a in range(-1,2):
                    for b in range(-1,2):
                        if a==0 and b==0: continue
                        d=(h[i,j]-h[i+a,j+b])/np.sqrt(a*a+b*b)
                        if d>md: md=d;mi=a;mj=b
                if md>goc:
                    m=(md-goc)*0.25; h[i,j]-=m; h[i+mi,j+mj]+=m

@nb.njit(cache=True)
def dong(h):
    """Lượng nước dồn về mỗi ô (D8)."""
    n=h.shape[0]; o=np.argsort(-h.ravel()); f=np.ones(n*n)
    for k in o:
        i=k//n;j=k%n;md=0.0;t=-1
        for a in range(-1,2):
            for b in range(-1,2):
                y=i+a;x=j+b
                if (a or b) and 0<=y<n and 0<=x<n:
                    d=(h[i,j]-h[y,x])/np.sqrt(a*a+b*b)
                    if d>md: md=d;t=y*n+x
        if t>=0: f[t]+=f[k]
    return f.reshape(n,n)

def duong(X,Z,pts,vong=False):
    """Khoảng cách tới đường gấp khúc và tham số dọc đường 0..1."""
    p=np.array(pts,float)
    if len(p)>2:                       # làm mềm bằng Catmull-Rom
        q=[]; P=np.vstack([2*p[0]-p[1],p,2*p[-1]-p[-2]])
        for i in range(1,len(P)-2):
            for t in np.linspace(0,1,12,endpoint=False):
                a,b,c,d=P[i-1],P[i],P[i+1],P[i+2]
                q.append(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
        q.append(P[-2]); p=np.array(q)
    D=np.full(X.shape,1e9); T=np.zeros(X.shape); L=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))]
    for i in range(len(p)-1):
        a,b=p[i],p[i+1]; d=b-a; l=(d@d)+1e-9
        t=np.clip(((X-a[0])*d[0]+(Z-a[1])*d[1])/l,0,1)
        e=np.hypot(X-a[0]-t*d[0],Z-a[1]-t*d[1]); m=e<D
        D=np.where(m,e,D); T=np.where(m,(L[i]+t*np.sqrt(l))/L[-1],T)
    return D,T
