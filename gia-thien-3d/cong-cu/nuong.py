"""Nướng địa hình 16 cảnh: python3 nuong.py [id...] -> web/dl/canh/<id>.png (cao độ 16 bit), <id>-m.jpg (dòng chảy, bồi, rừng), <id>.json"""
import sys, json, os, numpy as np, time
sys.path.insert(0, os.path.dirname(__file__))
from nhieu import *
from PIL import Image
RA=os.path.join(os.path.dirname(__file__),'..','web','dl','canh'); os.makedirs(RA,exist_ok=True)
X,Z=luoi()
def F(s,o,sc,g=.5): return fbm(X/sc+s*3.1,Z/sc-s*1.7,o,s,g)
def R(s,o,sc,g=.55,w=0,ws=900):
    if w: return ridged((X+w*F(s+50,3,ws))/sc+s*1.3,(Z+w*F(s+51,3,ws))/sc,o,s,g)
    return ridged(X/sc+s*1.3,Z/sc,o,s,g)
def D(x,z): return np.hypot(X-x,Z-z)
def ban(h,x,z,r,y,mem=90):
    """San phẳng một bãi tròn."""
    k=1-ss(r,r+mem,D(x,z)*(1+.16*BN*(mem>60))); return h*(1-k)+y*k
def song(h,pts,rong,day,bo=160):
    d,t=duong(X,Z,pts); k=1-ss(rong,rong+bo,d); return h*(1-k)+np.minimum(h,day+np.maximum(0,d-rong)*.12)*k, d
def mai(x,z,r,cao,nhon=1.6): return cao*np.clip(1-D(x,z)/r,0,1)**nhon

BN=F(77,4,330)+.4*F(78,4,110)
# mỗi hàm trả về: h, số giọt nước, góc sạt (độ), hàm sửa sau bào mòn, mật độ rừng (hàm của h, dốc)
def thai_son():
    d=np.hypot((X-0)*1.0,(Z+200)*.92); w=1+.30*F(3,4,700)
    core=1010*np.clip(1-(d*w)/1950,0,1)**1.75
    rg=R(5,7,1150,w=260); far=ss(900,2000,d)
    h=60+core*(.62+.62*rg)+far*(330*R(9,6,900,w=200)**1.4)+18*F(4,5,260)
    def sau(h):
        d2,_=duong(X,Z,[(0,1500),(60,1150),(-40,800),(0,640),(40,300),(-10,60),(0,-90)])
        h=h-(1-ss(6,46,d2))*6
        h=ban(h,0,-200,165,884,190)
        p=1-ss(26,44,D(-30,-200)); h=h-p*13
        h=ban(h,0,1500,210,72,200)
        h,_=song(h,[(-2100,-1500),(-1300,-1780),(-600,-1690),(200,-1860),(1100,-1650),(2100,-1820)],95,14,300)
        h,_=song(h,[(-2100,1900),(-900,1830),(200,1960),(900,1880),(2100,1760)],55,18,220)
        return h
    return h,190000,44,sau,lambda h,s:ss(.95,.45,s)*ss(20,40,h)*(.35+.65*ss(-.2,.35,F(21,4,240)))*(1-.55*ss(600,880,h))
def huynh_hoac():
    m=ss(.1,.42,F(2,4,900))*150; h=40+46*F(1,6,1300)+m*ss(700,1500,D(0,-500))+14*R(3,5,420)+7*F(8,5,120)
    rng=np.random.default_rng(4)
    for _ in range(26):
        x,z=rng.uniform(-1950,1950,2); r=rng.uniform(50,250)
        if np.hypot(x,z+500)<r+760: continue
        e=D(x,z)/r; h+=np.where(e<1,-r*.16*(1-e**2)+r*.05*e**4,r*.05*np.exp(-(e-1)*4))
    h+=ss(1450,2100,D(0,-300))*330*R(6,6,900,w=200)**1.6
    def sau(h):
        k=1-ss(1150,1500,D(0,-520)); h=h*(1-k)+(36+7*F(8,5,300)+3*F(9,4,60))*k
        h=ban(h,0,0,95,36,60); return ban(h,0,-1000,60,42,50)
    return h,60000,36,sau,lambda h,s:h*0
def cam_dia():
    cx,cz=0,-300; d=D(cx,cz); a=np.arctan2(Z-cz,X-cx)
    h=70+300*R(3,7,1000,w=260)**1.5*ss(950,1900,d)+26*F(4,5,420)
    for i in range(9):
        t=i/9*2*np.pi+.18; r=560+30*np.sin(i*2.3); x,z=cx+np.cos(t)*r,cz+np.sin(t)*r
        q=D(x,z)*(1+.25*F(30+i,4,180)); h=np.maximum(h,h*.4+(430+70*np.sin(i*1.9+1))*np.exp(-(q/170)**1.7)+40*R(12,5,260)*np.exp(-(q/260)**2))
    ring=np.exp(-((d-560)/130)**2); h=np.maximum(h,185*ring+60)
    def sau(h):
        k=1-ss(300,440,d*(1+.10*F(7,4,160))); h=h*(1-k)+(-420)*k
        h=ban(h,470,-80,10,h[int((-80+2048)/CELL),int((470+2048)/CELL)],22)
        h=ban(h,260,900,60,h[int((900+2048)/CELL),int((260+2048)/CELL)],80)
        d2=D(-1080,820)*(1+.18*F(9,3,300)); k=1-ss(250,430,d2); h=h*(1-k)+np.minimum(h,-6+ss(200,430,d2)*40)*k
        h=h*(1-(1-ss(430,640,d2))*.0); return h
    return h,120000,48,sau,lambda h,s:ss(1.3,.6,s)*(1-ss(420,300,d)*1)*ss(470,640,D(-1080,820))*(.45+.55*ss(-.25,.2,F(22,4,260)))*ss(330,250,h*(d<900)+0)
def linh_khu():
    rng=np.random.default_rng(12); h=48+30*F(1,5,700)+90*ss(1100,2000,D(0,200))*(.4+R(2,6,800))
    P=[(-420,-330,260,1230),(-760,-120,210,860),(-120,-760,230,1010),(420,-20,190,470),(700,-330,200,760),(-900,520,190,620),(-1240,-520,240,980),(260,-1080,240,900),(980,420,190,560),(-560,-1100,260,1080),(1250,60,180,640),(-1450,330,210,720),(-420,980,120,300),(620,980,140,380)]
    for _ in range(16):
        x,z=rng.uniform(-2000,2000,2)
        if np.hypot(x,z-500)<800 or np.hypot(x-1330,z+1290)<620: continue
        P.append((x,z,rng.uniform(110,220),rng.uniform(300,820)))
    wx=70*F(5,4,220); wz=70*F(6,4,220)
    for i,(x,z,r,c) in enumerate(P):
        q=np.hypot(X+wx-x,Z+wz-z)/r; h=np.maximum(h,h*.5+c*(1/(1+q**5.2))*(.86+.2*R(7,5,170))+c*.16*np.exp(-q*q*.5))
    v=D(1330,-1290)*(1+.12*F(8,4,300))
    h=h*(ss(380,760,v))+(1-ss(380,760,v))*np.maximum(60,430*np.exp(-(v/300)**1.6)+60)
    def sau(h):
        k=1-ss(70,105,v); h=h*(1-k)+(250)*k
        h=ban(h,0,1000,70,62,90); h=ban(h,120,1180,50,60,70); h=ban(h,430,170,60,470,46)
        d3=D(-250,190)*(1+.2*F(9,3,260)); k=1-ss(170,330,d3); h=h*(1-k)+np.minimum(h,22+ss(120,330,d3)*50)*k
        h,_=song(h,[(-250,200),(-200,480),(-330,760),(-250,1080),(-420,1400),(-300,2080)],26,30,120)
        # vách thác: cắt đứng mặt nam ngọn chính
        k=(1-ss(40,90,np.abs(X+330)))*ss(-190,-130,Z)*(1-ss(150,230,Z)); return h*(1-k)+np.minimum(h,44)*k
    return h,70000,66,sau,lambda h,s:ss(2.6,1.1,s)*ss(34,48,h)*(.5+.5*ss(-.3,.2,F(22,4,200)))*ss(250,520,v)
def tu_son():
    cx,cz=0,-420; d=D(cx,cz); a=np.arctan2(Z-cz,X-cx)
    h=50+40*F(1,6,900)+26*R(2,5,330)
    for i in range(9):
        t=i/9*2*np.pi+.35; p=[]
        for k in range(9):
            r=360+k*225; q=t+.26*np.sin(k*.9+i*1.7)+.04*k*np.sin(i); p.append((cx+np.cos(q)*r,cz+np.sin(q)*r))
        dd,tt=duong(X,Z,p); w=120+110*tt; c=(150+250*np.sin(np.clip(tt*1.15,0,1)*np.pi)**.8)*(.8+.35*R(20+i,5,240))
        h=np.maximum(h,50+c*np.exp(-(dd/w)**1.5))
    m=np.hypot((X-cx)*1.0,(Z-cz)*1.45)*(1+.16*F(5,4,160)); T=1180*np.clip(1-m/300,0,1)**1.12
    h=np.maximum(h,60+T*(.86+.2*R(6,5,150)))
    def sau(h):
        h=ban(h,1180,1010,150,64,140); h=ban(h,420,980,40,h[int((980+2048)/CELL),int((420+2048)/CELL)],70)
        e=D(-1020,860)*(1+.1*F(9,3,200)); b=64-np.floor(ss(190,30,e)*6)*17; k=1-ss(200,260,e); return h*(1-k)+b*k
    return h,130000,58,sau,lambda h,s:h*0
def thanh_thanh():
    h=60+70*F(1,6,1000)+180*ss(1300,2050,D(0,0))*R(2,7,620,w=160)**1.5
    def sau(h):
        h=ban(h,0,0,1010,58,330); h=ban(h,0,1330,120,56,160)
        d=D(-1480,-400)*(1+.22*F(9,3,420)); k=1-ss(330,560,d); h=h*(1-k)+np.minimum(h,-4+ss(260,560,d)*62)*k
        h,_=song(h,[(-1300,-150),(-1120,420),(-1150,900),(-820,1300),(-700,2080)],30,12,120); return h
    return h,70000,38,sau,lambda h,s:ss(.8,.35,s)*ss(24,32,h)*ss(2050,1500,D(-250,150))*ss(960,1030,D(0,0))*(.25+.75*ss(-.15,.25,F(22,4,260)))
def dao_tri():
    d=D(0,0)*(1+.20*F(3,3,600)); far=ss(900,1500,D(0,60))
    h=74+36*F(1,5,420)+far*(140+620*R(2,7,760,w=220)**1.25)
    def sau(h):
        k=1-ss(400,640,d); h=h*(1-k)+np.minimum(h,18+ss(360,640,d)*62)*k
        h=ban(h,-60,-690,190,82,110); h=ban(h,640,330,110,78,90); h=ban(h,330,820,70,84,90); h=ban(h,-700,120,90,80,90); h=ban(h,120,-120,46,66,46); return h
    return h,120000,62,sau,lambda h,s:ss(1.0,.5,s)*ss(62,68,h)*ss(1350,950,D(0,60))*(.35+.65*ss(-.25,.2,F(22,4,240)))
def bat_tu_son():
    rng=np.random.default_rng(3); h=60+45*F(1,6,700)+40*R(2,5,400); wx=60*F(5,4,200); wz=60*F(6,4,200); n=0
    for r,m,c in((640,24,620),(1120,38,860),(1640,46,1080)):
        for i in range(m):
            t=i/m*2*np.pi+rng.uniform(-.11,.11)+r; q=r+rng.uniform(-210,210); x,z=np.cos(t)*q,np.sin(t)*q-100
            if abs(np.arctan2(z+100,x)-np.pi/2-.17)<.17 and r<1200: q+=0; c2=c*.35
            else: c2=c*rng.uniform(.45,1.2)
            e=np.hypot(X+wx-x,Z+wz-z)/rng.uniform(95,165); h=np.maximum(h,h*.35+c2*np.clip(1-e*.42,0,1)**2.1*(.8+.3*R(8,5,140))); n+=1
    assert n==108
    def sau(h):
        k=1-ss(330,560,D(0,-100)); h=h*(1-k)+(28+10*F(9,4,200))*k; return ban(h,240,1420,70,h[int((1420+2048)/CELL),int((240+2048)/CELL)],110)
    return h,110000,64,sau,lambda h,s:h*0
def trung_chau():
    h=56+40*F(1,5,600)+ss(900,1900,D(0,300))*340*R(2,7,900,w=260)**1.5
    q=np.hypot(X+330,(Z+420)*1.1)*(1+.2*F(3,4,320)); h=np.maximum(h,60+980*np.clip(1-q/820,0,1)**1.5*(.74+.42*R(4,6,420)))
    q2=D(1060,-900)*(1+.18*F(5,4,320)); h=np.maximum(h,60+1080*np.clip(1-q2/760,0,1)**1.25*(.8+.3*R(6,6,360)))
    dd,tt=duong(X,Z,[(-2100,-700),(-1700,-1050),(-1300,-1300),(-800,-1500),(-200,-1560),(500,-1840),(1300,-1900)])
    h=np.maximum(h,60+(520+240*np.sin(tt*21))*np.exp(-(dd/270)**1.6)*(.7+.45*R(7,6,340)))
    def sau(h):
        h=ban(h,-60,360,260,150,170); h=ban(h,260,1280,60,h[int((1280+2048)/CELL),int((260+2048)/CELL)],90)
        k=1-ss(120,210,q2); h=h*(1-k)+(760+ss(60,200,q2)*40)*k
        d3=D(-420,60)*(1+.2*F(9,3,200)); k=1-ss(70,190,d3); h=h*(1-k)+np.minimum(h,120+ss(60,190,d3)*50)*k
        h,_=song(h,[(-420,80),(-520,330),(-430,640),(-560,980),(-380,1380),(-500,2080)],24,26,130)
        k=(1-ss(30,80,np.abs(X+420)))*ss(-210,-160,Z)*(1-ss(60,140,Z)); return h*(1-k)+np.minimum(h,128)*k
    return h,130000,60,sau,lambda h,s:ss(1.7,.8,s)*ss(38,50,h)*(.4+.6*ss(-.25,.2,F(22,4,260)))*ss(980,640,h)
def nam_linh():
    h=60+30*F(1,5,500)+(560*R(2,7,820,w=260)**1.25)*ss(380,1000,np.hypot(X,(Z-420)*1.05))
    q=np.hypot(X+40,Z+980)*(1+.2*F(3,4,260)); h=np.maximum(h,60+930*np.clip(1-q/620,0,1)**1.3*(.8+.3*R(4,6,300)))
    p=ss(1000,1220,X+120*F(6,4,500))*ss(400,150,Z+80*F(7,3,500)); h=h*(1-p)+p*(430+26*F(8,5,300)+30*R(9,5,240))
    def sau(h):
        k=1-ss(560,760,np.hypot(X,(Z-420)*1.1)); h=h*(1-k)+(66+18*F(10,4,380))*k
        ph,_=duong(X,Z,[(-200,330),(-90,420),(0,440),(110,410),(250,300)]); h+=78*np.exp(-(ph/62)**2)*ss(420,240,np.abs(X))
        ph,_=duong(X,Z,[(0,440),(10,560),(-30,650)]); h+=46*np.exp(-(ph/46)**2)
        h=ban(h,-40,-980,95,790,60); h=ban(h,90,1330,50,h[int((1330+2048)/CELL),int((90+2048)/CELL)],80)
        h,_=song(h,[(-2080,300),(-1500,480),(-900,760),(-700,1100),(-300,1420),(300,1640),(500,2080)],34,18,150); return h
    return h,130000,60,sau,lambda h,s:ss(2.0,1.0,s)*ss(32,42,h)*(1-p)*(.6+.4*ss(-.3,.1,F(22,4,240)))*(1-.8*(np.hypot(X,(Z-420)*1.1)<600))
def tu_di():
    cx,cz=0,-200; d=D(cx,cz)*(1+.16*F(3,4,520)); h=44+34*F(1,5,900)
    s=(X*.86+Z*.5+120*F(4,3,900))/210; dn=np.abs(((s)%1)*2-1); h=h+ss(1250,1600,d)*(58*(1-dn)**1.4+70*R(2,4,1300))
    M=1920*np.clip(1-d/1010,0,1); bac=M*(.80+.30*R(5,7,460,w=120)); h=np.maximum(h,30+bac)
    def sau(h):
        k=(1-ss(180,330,np.abs(d-1130)))*(d>820); h=h*(1-k)+np.minimum(h,-8+np.abs(d-1130)*.12)*k
        h=ban(h,0,-215,95,1610,70); h=ban(h,250,250,62,h[int((250+2048)/CELL),int((250+2048)/CELL)],60); h=ban(h,330,1560,80,40,100)
        dd,_=duong(X,Z,[(330,1560),(300,1330),(240,1040),(200,860)]); k=1-ss(16,60,dd); h=h*(1-k)+np.maximum(h,25)*k; return h
    return h,150000,57,sau,lambda h,s:ss(1.5,.8,s)*ss(20,27,h)*ss(1010,860,d)*ss(1250,820,h)*(.2+.8*ss(-.15,.25,F(22,4,240)))
def bac_nguyen():
    h=46+60*F(1,5,1300)+20*F(2,5,340)+ss(1150,2050,D(0,300))*ss(200,-900,Z)*820*R(3,7,900,w=260)**1.35
    def sau(h):
        h=ban(h,0,-120,440,64,330); h=ban(h,260,1180,60,58,120)
        h,_=song(h,[(-2080,900),(-1300,760),(-800,980),(-300,700),(400,640),(900,900),(1500,820),(2080,1050)],22,4,190); return h
    return h,90000,46,sau,lambda h,s:ss(.7,.3,s)*ss(14,24,h)*.10*ss(.1,.4,F(22,4,420))
def thang_coc():
    d=D(0,0)*(1+.24*F(3,4,520)); h=-70+0*X
    h=np.maximum(h,-70+330*np.exp(-(d/560)**2.6)*(.7+.5*R(4,6,420)))
    rng=np.random.default_rng(8)
    for _ in range(30):
        x,z=rng.uniform(-1950,1950,2)
        if np.hypot(x,z)<850: continue
        r=rng.uniform(60,230); h=np.maximum(h,-70+(110+r*1.5)*np.exp(-(D(x,z)*(1+.25*F(5,4,200))/r)**2.4)*(.7+.5*R(6,5,260)))
    def sau(h):
        k=1-ss(150,300,D(0,-20)*(1+.12*F(9,3,200))); h=h*(1-k)+58*k
        dd,_=duong(X,Z,[(0,-20),(120,260),(250,560),(330,900)]); k=1-ss(40,120,dd); h=h*(1-k)+np.minimum(h,46)*k
        return ban(h,250,560,40,44,50)
    return h,90000,56,sau,lambda h,s:ss(1.3,.7,s)*ss(38,50,h)*ss(210,300,D(0,-20))*(.35+.65*ss(-.2,.2,F(22,4,200)))
def nguyen_thanh():
    h=52+50*F(1,5,900)+ss(1200,2050,D(0,0))*460*R(2,7,900,w=260)**1.5
    def sau(h):
        h=ban(h,0,0,960,56,420); h=ban(h,620,-460,120,104,120)
        h,_=song(h,[(-2080,-900),(-1300,-760),(-1040,-100),(-1100,500),(-760,980),(100,1040),(900,900),(1300,1200),(2080,1150)],46,8,120); return ban(h,0,1240,60,58,80)
    return h,80000,44,sau,lambda h,s:ss(.9,.4,s)*ss(28,36,h)*(.15+.85*ss(-.1,.3,F(22,4,300)))*(.12+.88*ss(840,980,D(0,0)))
def dao_da(rx,cao):
    d=np.hypot(X,Z*.94)*(1+.14*F(3,5,520)); k=ss(rx+240,rx-60,d); return d,k
def nhan_toc():
    d,k=dao_da(1050,0); h=40+16*F(1,5,420)+ss(700,1050,d)*160*R(2,6,420)**1.4
    def sau(h):
        h=ban(h,0,-60,690,44,120); dd,_=duong(X,Z,[(0,600),(0,1500)]); q=1-ss(60,150,dd); h=h*(1-q)+40*q
        return h*k+(1-k)*-900
    return h,40000,58,sau,lambda h,s:h*0
def hoang_kim():
    h=40+34*F(1,5,600)+ss(900,1900,D(0,0))*330*R(2,7,700,w=200)**1.5+12*R(4,5,220)
    def sau(h):
        h=ban(h,0,-80,760,46,240); dd,_=duong(X,Z,[(0,600),(30,1000),(-40,1500),(0,2090)]); q=1-ss(60,190,dd); return h*(1-q)+44*q
    return h,90000,46,sau,lambda h,s:h*0

def nuong(ten):
    t0=time.time(); f=globals()[ten.replace('-','_')]; h,so,goc,sau,rung=f(); h=h.astype(float)/CELL
    h0=h.copy(); lang=xoi(h,so,7); h=np.clip(h,h0-70/CELL,h0+26/CELL); truot(h,np.tan(np.radians(goc)),6); h=sau(h*CELL)/CELL
    fl=np.log1p(dong(h)); fl=np.clip((fl-2.2)/6.2,0,1); lg=np.clip(lang/(np.percentile(lang,97)+1e-6),0,1)
    h*=CELL; gy,gx=np.gradient(h,CELL); s=np.hypot(gx,gy); rg=np.clip(rung(h,s),0,1)
    a,b=float(h.min()),float(h.max()); q=np.round((h-a)/(b-a)*65535).astype(np.uint16)
    Image.fromarray(np.dstack([(q>>8).astype(np.uint8),(q&255).astype(np.uint8),np.zeros_like(q,np.uint8)])).save(f'{RA}/{ten}.png')
    Image.fromarray((np.dstack([fl,lg,rg])*255).astype(np.uint8)).save(f'{RA}/{ten}-m.jpg',quality=86,subsampling=0)
    json.dump({'min':a,'max':b,'n':N,'sz':SZ},open(f'{RA}/{ten}.json','w'))
    # ảnh xem thử
    n=np.dstack([-gx,-gy,np.ones_like(h)]); n/=np.linalg.norm(n,axis=2,keepdims=True); l=np.clip(n@(np.array([-.6,-.5,.62])),0,1)
    im=(40+l*200)[...,None]*np.array([1,.95,.85]); im[rg>.4]*=[.6,.85,.55]; Image.fromarray(np.clip(im,0,255).astype(np.uint8)).save(f'/tmp/xem_{ten}.png')
    print(ten,f'{time.time()-t0:.1f}s',round(a),round(b),os.path.getsize(f'{RA}/{ten}.png')//1024,'KB',flush=True)
if __name__=='__main__':
    ds=sys.argv[1:] or [c['id'] for c in json.load(open(os.path.join(RA,'..','gia-thien.json')))['canh']]
    for t in ds: nuong(t)
