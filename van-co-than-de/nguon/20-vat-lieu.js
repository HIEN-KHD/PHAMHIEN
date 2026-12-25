/* ===== Vật liệu, bầu trời, sương, mặt nước ===== */
const U = {   // uniform dùng chung cho cảnh bước vào
  uTime: { value: 0 }, uSun: { value: v3(0, 1, 0) }, uSunC: { value: col('#fff') }, uFogC: { value: col('#caa') }, uFogS: { value: col('#fc8') },
  uFogP: { value: v3(.0008, 0, .004) }, uTop: { value: col('#246') }, uMid: { value: col('#79a') }, uCl: { value: col('#fff') }, uClB: { value: col('#a87') },
  uClA: { value: v3(.5, .5, 1) }, uStar: { value: 0 }, uNeb: { value: col('#000') }, uNeb2: { value: col('#000') }, uNh: { value: null },
};
const GL_SUONG = `
uniform vec3 uSun,uSunC,uFogC,uFogS,uFogP;
vec3 suong(vec3 c,vec3 wp){vec3 d=wp-cameraPosition;float L=length(d);vec3 r=d/L;
 float f=1.-exp(-pow(L*uFogP.x,1.3));float h=exp(-max(wp.y-uFogP.y,0.)*uFogP.z);
 f=clamp(f*mix(.42,1.,h)+ (1.-exp(-L*uFogP.x*2.2))*h*.22,0.,1.);
 return mix(c,mix(uFogC,uFogS,pow(max(dot(r,uSun),0.),5.)*.85),f);}
`;
const GL_TROI = `
uniform vec3 uTop,uMid;
vec3 troi(vec3 d){float h=max(d.y,0.),s=max(dot(d,uSun),0.);
 vec3 c=mix(uFogC,uMid,smoothstep(0.,.22,h));c=mix(c,uTop,smoothstep(.12,.75,h));
 c=mix(c,uFogS,pow(s,5.)*.85*(1.-smoothstep(0.,.55,h)));
 return c+uSunC*(pow(s,60.)*.16+pow(s,10.)*.05);}
`;
let SO_VL = 0;
/* Vật liệu PBR có sương theo hướng nắng. x.vs/x.fs: chèn thêm, x.u: uniform thêm */
function std(o = {}, x = {}) {
  const m = new THREE.MeshStandardMaterial(Object.assign({ roughness: .85, metalness: 0 }, o)), key = x.key || 'v' + (x.vs || x.fs ? ++SO_VL : 0);
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U, x.u || {});
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nvarying vec3 vWP;varying vec3 vWN;uniform float uTime;${x.vh || ''}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n${x.vs || ''}`)
      .replace('#include <project_vertex>', `#include <project_vertex>
      vec4 w4=vec4(transformed,1.);vec3 wn=objectNormal;
      #ifdef USE_INSTANCING
      w4=instanceMatrix*w4;wn=mat3(instanceMatrix)*wn;
      #endif
      vWP=(modelMatrix*w4).xyz;vWN=normalize(mat3(modelMatrix)*wn);`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vWP;varying vec3 vWN;uniform float uTime;${GL_SUONG}${x.fh || ''}`)
      .replace('#include <tonemapping_fragment>', `gl_FragColor.rgb=suong(gl_FragColor.rgb,vWP);\n#include <tonemapping_fragment>`);
    if (x.fs) s.fragmentShader = x.fs(s.fragmentShader);
  };
  m.customProgramCacheKey = () => key; return m;
}
/* Đất núi: màu theo độ dốc, độ cao; chi tiết lấy từ vân nhiễu chiếu ba mặt */
function matDat(o) {
  const c = k => ({ value: col(k) });
  const u = { uNh: { value: T.nhieu }, cCat: c(o.cat || '#b79a6a'), cCo: c(o.co || '#5d6b30'), cCo2: c(o.co2 || '#8a7c3c'), cDa: c(o.da || '#7a6a58'), cDa2: c(o.da2 || '#4c4038'), cTuyet: c(o.tuyet || '#fff4e6'), uNg: { value: v3(o.yCat ?? 2, o.yTuyet ?? 9999, o.doc ?? .74) }, uVia: { value: o.via ?? .5 }, uTs: { value: o.ts ?? 1 }, cSang: c(o.sang || '#000') };
  return std({ roughness: o.bong ?? .93, metalness: 0, side: o.side || THREE.FrontSide }, { key: 'dat', u, fh: `
uniform sampler2D uNh;uniform vec3 cCat,cCo,cCo2,cDa,cDa2,cTuyet,uNg,cSang;uniform float uVia,uTs;
vec4 ba(vec3 p,vec3 w){return texture2D(uNh,p.zy)*w.x+texture2D(uNh,p.xz)*w.y+texture2D(uNh,p.xy)*w.z;}`,
    fs: f => f.replace('#include <color_fragment>', `
 vec3 gN=normalize(vWN),bw=pow(abs(gN),vec3(4.));bw/=bw.x+bw.y+bw.z;vec3 wp=vWP*uTs;
 vec4 n1=ba(wp*.0041,bw),n2=ba(wp*.027,bw),n3=ba(wp*.21,bw);
 float doc=gN.y+(n2.r-.5)*.34+(n1.g-.5)*.2;
 float via=sin(wp.y*.11+n1.r*9.+n2.r*3.)*.5+.5;
 vec3 da=mix(cDa2,cDa,clamp(n2.r*.8+n3.g*.45+(via-.5)*uVia,0.,1.));
 vec3 co=mix(cCo,cCo2,smoothstep(.38,.66,n1.r*.6+n2.g*.5));co*=.62+.75*n3.r;
 float kD=smoothstep(uNg.z-.1,uNg.z+.07,doc);vec3 dc=mix(da,co,kD);
 float kC=1.-smoothstep(uNg.x,uNg.x+3.,vWP.y+(n2.r-.5)*4.);dc=mix(dc,cCat*(.75+.5*n3.g),kC*smoothstep(.55,.8,gN.y));
 float kT=smoothstep(uNg.y-30.,uNg.y+40.,vWP.y+(n1.r-.5)*160.)*smoothstep(.42,.66,doc);dc=mix(dc,cTuyet*(.85+.2*n3.r),kT);
 diffuseColor.rgb=dc*(.55+.75*smoothstep(.2,.62,n2.r*.5+n3.r*.5));`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
 {float L=length(vWP-cameraPosition);vec2 g=(n3.ba-.5)*1.7*exp(-L*.006)+(n2.ba-.5)*1.5*exp(-L*.0011)+(n1.ba-.5)*.9;
 vec3 t=vec3(g.x,0.,g.y)*bw.y+vec3(0.,g.y,g.x)*bw.x+vec3(g.x,g.y,0.)*bw.z;vec3 nn=normalize(gN-t*mix(1.25,.5,kD));normal=normalize((viewMatrix*vec4(nn,0.)).xyz);}`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\n totalEmissiveRadiance+=cSang*smoothstep(.57,.66,n2.r)*(1.-kD)*(.7+.3*sin(uTime*.8+vWP.x*.02));`) });
}
/* Mặt nước. o.dai: biển nhiều dải màu */
function matNuoc(o) {
  const u = Object.assign({ uNh: { value: T.nhieu }, uH: { value: o.hTex }, uS: { value: o.S }, uY: { value: o.y || 0 }, cSau: { value: col(o.sau || '#0d3b44') }, cNong: { value: col(o.nong || '#3f8f86') }, uSong: { value: o.song ?? 1 }, uPX: { value: o.phan ?? 1 }, uDong: { value: new V2(...(o.dong || [.3, 1])) }, uSangN: { value: o.sang ?? 0 }, uDai: { value: o.dai ? 1 : 0 }, cBot: { value: col(o.bot || '#fff3df') } }, U);
  return new THREE.ShaderMaterial({ uniforms: u, transparent: !!o.trong, vertexShader: `varying vec3 vP;uniform float uTime,uSong;
 void main(){vec4 w=modelMatrix*vec4(position,1.);float L=length(w.xz-cameraPosition.xz);float k=uSong*exp(-L*.0016);
 w.y+=k*(sin(w.x*.035+uTime*.8)*.9+sin(w.z*.05-uTime*.95+w.x*.02)*.7+sin((w.x+w.z)*.11+uTime*1.5)*.28);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader: `varying vec3 vP;uniform sampler2D uNh,uH;uniform float uTime,uS,uY,uSong,uPX,uSangN,uDai;uniform vec3 cSau,cNong,cBot;uniform vec2 uDong;${GL_SUONG}${GL_TROI}
 vec3 dai(float i){vec3 a=.5+.5*cos(6.2831*(i*.1+vec3(.0,.33,.67))+vec3(.4,.2,.1));return a;}
 void main(){vec3 V=normalize(cameraPosition-vP);float L=length(cameraPosition-vP);vec2 p=vP.xz,d=uDong*uTime;
 vec2 g=(texture2D(uNh,p*.012+d*.012).ba-.5)*1.4+(texture2D(uNh,p*.037-d*.017+.3).ba-.5)*1.+(texture2D(uNh,p*.13+d*.05).ba-.5)*.7*exp(-L*.01);
 g*=mix(.55,1.2,clamp(uSong*.6,0.,1.))/(1.+L*.0012);vec3 N=normalize(vec3(-g.x,1.,-g.y));
 float F=.03+.97*pow(1.-max(dot(N,V),0.),5.);vec3 R=reflect(-V,N);R.y=abs(R.y);
 vec2 hu=vP.xz/(2.*uS)+.5;float dat=(hu.x>0.&&hu.x<1.&&hu.y>0.&&hu.y<1.)?texture2D(uH,hu).r:-60.;float sau=max(uY-dat,0.);
 vec3 nen=mix(cNong,cSau,1.-exp(-sau*.09));vec3 sg=cNong*uSangN;
 if(uDai>.5){float i=clamp(floor((-vP.z-20.)/110.),0.,9.);vec3 k=i>8.5?vec3(1.,.68,.16):dai(i);nen=mix(k*.16,k*.5,exp(-sau*.05));sg=k*(.1+.35*smoothstep(.55,.75,texture2D(uNh,p*.01+d*.01).r));}
 nen*=.55+.6*max(uSun.y+.25,0.);nen+=sg*(.6+.8*smoothstep(.45,.7,texture2D(uNh,p*.02+d*.03).r));
 vec3 c=mix(nen,troi(R)*uPX,F);c+=uSunC*pow(max(dot(R,uSun),0.),420.)*3.;
 float bn=texture2D(uNh,p*.06+d*.03).r+texture2D(uNh,p*.15-d*.05).g*.6;
 float bot=smoothstep(3.6,0.,sau+sin(uTime*.9+p.x*.05)*.8)*smoothstep(.62,.95,bn)+uSong*.35*smoothstep(1.06,1.2,bn)*exp(-L*.003);
 c=mix(c,cBot*(uFogS*.5+.5),clamp(bot,0.,.85));
 gl_FragColor=vec4(suong(c,vP),1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }` });
}
/* Vòm trời có mây được chiếu nắng, sao, tinh vân */
function vomTroi() {
  return new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, depthTest: false, uniforms: Object.assign({}, U, { uNh: { value: T.nhieu } }),
    vertexShader: `varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}`,
    fragmentShader: `varying vec3 vD;uniform sampler2D uNh;uniform float uTime,uStar;uniform vec3 uCl,uClB,uClA,uNeb,uNeb2;${GL_SUONG}${GL_TROI}${GL_NHIEU3}
 float may(vec2 p){return texture2D(uNh,p).r*.62+texture2D(uNh,p*2.7+.2).r*.27+texture2D(uNh,p*7.3).g*.13;}
 void main(){vec3 d=normalize(vD);vec3 c=troi(d);float s=max(dot(d,uSun),0.);
 c+=uSunC*(smoothstep(.9994,.9997,s)*5.+pow(s,900.)*1.2);
 if(uStar>0.){vec3 q=d*190.,i=floor(q);float h=h31(i);vec3 f=fract(q)-.5;float t=step(.985,h)*smoothstep(.32,.0,length(f))*fract(h*913.);c+=uStar*t*mix(vec3(1.,.75,.5),vec3(.8,.9,1.),fract(h*77.))*2.4*smoothstep(-.02,.25,d.y);
  float nb=fb(d*2.3+3.),n2=fb(d*3.1+9.);c+=uNeb*pow(smoothstep(.38,.8,nb),1.6)*1.6+uNeb2*pow(smoothstep(.42,.8,n2),1.6)*1.5;}
 if(d.y>.0&&uClA.x>0.){vec2 p=d.xz/(d.y+.13)*.085*uClA.z+uTime*vec2(.0009,.0004);float a=may(p),b=may(p+uSun.xz*.022);
  float k=smoothstep(1.-uClA.x*.62,1.-uClA.x*.62+.28,a+.2);float l=clamp(.55+(a-b)*4.2,0.,1.);
  vec3 m=mix(uClB,uCl,l)+uFogS*pow(s,8.)*.9*(1.-k*.5);c=mix(c,m,k*uClA.y*smoothstep(.0,.13,d.y));}
 gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }` }));
}
/* Tấm phát sáng / màn sáng / thác */
function matSang(c, o = {}) {
  return new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: o.thuong ? THREE.NormalBlending : THREE.AdditiveBlending, uniforms: Object.assign({ c: { value: col(c) }, c2: { value: col(o.c2 || c) }, a: { value: o.a ?? .6 }, uNh: { value: T.nhieu }, k: { value: new V2(...(o.k || [1, 1])) }, v: { value: new V2(...(o.v || [0, .06])) }, kieu: { value: o.kieu || 0 } }, U),
    vertexShader: `varying vec2 vU;varying vec3 vP;void main(){vU=uv;vec4 w=vec4(position,1.);
    #ifdef USE_INSTANCING
    w=instanceMatrix*w;
    #endif
    w=modelMatrix*w;vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader: `varying vec2 vU;varying vec3 vP;uniform vec3 c,c2,uFogC;uniform vec3 uFogP;uniform float a,uTime;uniform int kieu;uniform vec2 k,v;uniform sampler2D uNh;
 void main(){float n=texture2D(uNh,vU*k+v*uTime).r*.65+texture2D(uNh,vU*k*3.1+v*uTime*1.7).g*.45;float m=1.;
 if(kieu==0)m=smoothstep(0.,.18,vU.x)*smoothstep(1.,.82,vU.x)*pow(1.-vU.y,1.3);          // cột sáng
 else if(kieu==1){float r=length(vU-.5)*2.;float t=atan(vU.y-.5,vU.x-.5);n=texture2D(uNh,vec2(t*.3183,r*.55-uTime*.09)).r*.8+texture2D(uNh,vec2(t*.6366+uTime*.03,r*1.3-uTime*.14)).g*.5;m=smoothstep(1.,.86,r)*(.35+.65*r);} // xoáy cổng
 else if(kieu==2)m=smoothstep(0.,.06,vU.y)*(1.-vU.y*.75);                                // màn sáng ngang
 else if(kieu==3)m=smoothstep(0.,.12,vU.x)*smoothstep(1.,.88,vU.x)*smoothstep(0.,.03,vU.y);// thác
 else if(kieu==9)m=smoothstep(.42,.7,n);
 float f=smoothstep(.3,.85,n);gl_FragColor=vec4(mix(c,c2,f),m*a*(.35+.9*f)*exp(-pow(length(vP-cameraPosition)*uFogP.x*.7,1.3)));
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }` });
}
/* Thiên thể treo trên trời, chìm vào màu trời ở phần khuất nắng */
function thienThe(r, c1, c2, o = {}) {
  return new THREE.Mesh(new THREE.SphereGeometry(r, 48, 32), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: Object.assign({ a: { value: col(c1) }, b: { value: col(c2) }, uNh: { value: T.nhieu }, kk: { value: o.k || 1 }, mo: { value: o.mo ?? .92 }, ls: { value: (o.sang || U.uSun.value).clone() } }, U),
    vertexShader: `varying vec3 n,p,w;void main(){n=normalize(mat3(modelMatrix)*normal);p=normalize(position);w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
    fragmentShader: `varying vec3 n,p,w;uniform vec3 a,b,ls;uniform float kk,mo;uniform sampler2D uNh;${GL_SUONG}${GL_TROI}
 void main(){vec3 V=normalize(cameraPosition-w),N=normalize(n);vec2 u=vec2(atan(p.z,p.x)*.3183,p.y*.9)*kk;float t=texture2D(uNh,u*vec2(.5,1.)).r*.6+texture2D(uNh,u*vec2(2.,3.)).g*.5;
 float l=clamp(dot(N,ls)*1.1+.25,0.,1.);vec3 s=troi(-V);vec3 c=mix(a,b,smoothstep(.35,.75,t))*l*1.25;float r=1.-max(dot(N,V),0.);
 c+=uFogS*pow(r,3.)*l*.8;float A=mo*smoothstep(0.,.45,l)*smoothstep(1.,.93,r)*smoothstep(-.02,.16,-V.y);gl_FragColor=vec4(mix(s,c+s*.25,A),max(A,0.));
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }` }));
}
