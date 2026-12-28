import * as THREE from 'three';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {ShaderPass} from 'three/addons/postprocessing/ShaderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {dron,miotla,f16,heli,a380,pieszy,sylwetka,koza} from './pojazdy.js';
import {piraci,motorowka} from './statki.js';
import {bitwa,POZIOMY,MISJE,stopien,nastepny} from './bitwa.js';
const $=i=>document.getElementById(i),V3=THREE.Vector3,TAU=Math.PI*2,D2R=Math.PI/180;
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t;
let sd=1234;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
const W=7368.354,HW=W/2,Y0=140;            // kwadrat mapy w metrach; y gry = wysokość n.p.m. − 140
const touch=matchMedia('(pointer:coarse)').matches;
const store={get(k,d){try{return JSON.parse(localStorage.getItem('dwuplat.'+k))??d}catch{return d}},set(k,v){try{localStorage.setItem('dwuplat.'+k,JSON.stringify(v))}catch{}}};
const opt=Object.assign({poziom:'rekrut',akwen:'wisla',dokad:'stalowa',pora:'dzien',start:'lotnisko',ster:'latwe',os:'normal',jakosc:touch?'niska':'wysoka',dzwiek:true,pojazd:'samolot',miasto:'tarnobrzeg',postac:'rycerz',pilot:'',imie:'',wlosy:'rude',kapelusz:'tak'},store.get('opcje',{}));if(opt.postac!=='gladiator')opt.postac='rycerz';

// ---------- miejsca ----------
const MIEJSCA=[
 ['Zamek w Dzikowie',150,-1322,'Siedziba Tarnowskich, dziś muzeum miasta'],
 ['Rynek',-130,-745,'Plac Bartosza Głowackiego'],
 ['Klasztor Dominikanów',-245,-850,'Sanktuarium Matki Bożej Dzikowskiej'],
 ['Wieża ciśnień',-217,255,'Zbiornik wieżowy, 36 m'],
 ['Stadion Miejski',-460,-25,'Boisko Siarki Tarnobrzeg'],
 ['Szpital Wojewódzki',-304,-109,'Szpital im. Zofii z Zamoyskich Tarnowskiej'],
 ['Kościół św. Barbary',810,184,'Osiedla na południowym wschodzie'],
 ['Serbinów',1064,-781,'Największe osiedle bloków'],
 ['Dzików',790,-1950,'Kościół Miłosierdzia Bożego i okolice',],
 ['Miechocin',-810,1184,'Kościół św. Marii Magdaleny'],
 ['Wisła',-1512,10,'Leć nisko nad wodą'],
 ['Plaża',-1503,1594,'Północny brzeg jeziora'],
 ['Jezioro Tarnobrzeskie',-2100,2650,'Zalana kopalnia siarki Machów'],
 ['Mokrzyszów',3174,-78,'Kościół Chrystusa Dobrego Pasterza'],
 ['Grębów',14366,252,'Kościół św. Wojciecha, wieś w połowie drogi'],
 ['Jamnica',17743,-974,'Dalej droga prowadzi już przez puszczę'],
 ['Rozwadów',26300,-2715,'Rynek dawnego miasteczka'],
 ['Pałac Lubomirskich',25966,-2895,'Rozwadów'],
 ['Konkatedra',27753,-117,'Matki Bożej Królowej Polski w Stalowej Woli'],
 ['Huta Stalowa Wola',26885,2320,'Hale, od których zaczęło się miasto'],
 ['Elektrownia',28576,1522,'Najwyższy komin ma 120 m'],
 ['San',28870,-1007,'Rzeka na wschód od miasta'],
 ['Rynek w Sandomierzu',5292,-12433,'Ratusz i kamienice na wzgórzu'],
 ['Brama Opatowska',5297,-12670,'Średniowieczna brama miejska'],
 ['Zamek w Sandomierzu',5135,-12048,'Dziś muzeum'],
 ['Katedra w Sandomierzu',5301,-12129,'Bazylika na skraju skarpy'],
 ['Kościół św. Jakuba',4927,-12160,'Ceglana świątynia dominikanów'],
 ['Most na Wiśle',5870,-11785,'Tędy prowadzi trasa z Tarnobrzega'],
 ['Góry Pieprzowe',7703,-12949,'Stare łupki nad Wisłą'],
 ['Statek piracki',-2084,2172,'Strzeż się czarnych żagli!'],
 ['Strochcice',2984,-11292,'Wieś wśród sadów'],
 ['Wielowieś',5321,-7586,'Kościół i klasztor przy drodze do Sandomierza']];
// x, z, wysokość nad gruntem
const BRAMY=[[190,-1950,60],[150,-1322,62],[-130,-745,60],[420,-560,55],[1064,-700,60],[810,184,60],[-120,300,75],[-460,-25,50],[-1230,-420,28],[-1512,10,22],[-2000,680,22],[-2520,1268,24],[-2350,2300,30],[-1500,2350,30],[-1450,1650,35],[-810,1184,55],[-640,300,60],[-160,-430,65],[-60,-1050,65],[270,-1700,40]];
// wielkie koło nad miastem dla A380
const BRAMY8=[[230,-1300,200],[300,0,200],[900,1200,220],[2000,1900,220],[3000,1200,200],[3100,-100,220],[2400,-1300,260],[1200,-2100,260],[-100,-2300,240],[-1400,-1800,240],[-2200,-600,220],[-2100,700,220],[-1500,1900,200]],BR=()=>air8()?BRAMY8:BRAMY;
const POCZTA=[['Zamek w Dzikowie',150,-1262],['Rynek',-130,-745],['Stadion Miejski',-448,-20],['Plaża nad jeziorem',-1560,1600],['Miechocin',-770,1130],['Park Handlowy',1230,-560]];
const PAS={x0:262,z0:-1540,x1:295,z1:-1925,w:34};
// duże lotnisko dla A380 (umowne): początek, koniec i szerokość pasa
const PD={x0:2621,z0:3156,x1:3424,z1:683,w:60},pdL=Math.hypot(PD.x1-PD.x0,PD.z1-PD.z0),pdD=new V3((PD.x1-PD.x0)/pdL,0,(PD.z1-PD.z0)/pdL),pdHdg=Math.atan2(-pdD.x,-pdD.z),pdAt=(s,b)=>[PD.x0+pdD.x*s-pdD.z*b,PD.z0+pdD.z*s+pdD.x*b],pdW=(x,z)=>{const dx=x-PD.x0,dz=z-PD.z0;return[dx*pdD.x+dz*pdD.z,-dx*pdD.z+dz*pdD.x]},naPD=(x,z,m)=>{const [s,b]=pdW(x,z);return s>-m*2&&s<pdL+m*2&&Math.abs(b)<30+m||s>940-m&&s<1460+m&&b>0&&b<330+m};
const pasDir=new V3(PAS.x1-PAS.x0,0,PAS.z1-PAS.z0).normalize(),pasHdg=Math.atan2(-pasDir.x,-pasDir.z);

// ---------- pobieranie ----------
const prog=(p,t)=>{$('bar').style.width=p+'%';if(t)$('ltxt').textContent=t};
let got=0;const PLIKI=16,krok=t=>prog(Math.round(++got/PLIKI*80),t);
const json=async n=>{const r=await fetch(`data/${n}.json`);if(!r.ok)throw Error(n);const j=await r.json();krok('Wczytuję mapę miasta…');return j};
const bmp=async n=>{const r=await fetch('data/'+n);if(!r.ok)throw Error(n);const b=await createImageBitmap(await r.blob(),{colorSpaceConversion:'none',premultiplyAlpha:'none'});krok('Wczytuję zdjęcia lotnicze…');return b};

let renderer,scene,camera,dtm,ras,NB=3684,sun,hemi,sky,fogc,wmats=[],wallMat,lamps,envRT;
// Świat to pas: kwadrat Tarnobrzega (x od −HW do HW), a po doczytaniu także droga i Stalowa Wola (do XR)
const DW=2304,XE=HW+3.5*W;let XR=HW,DX=512,rasE=null;const NE=Math.ceil(NB*3.5);
// Część północna: Sandomierz, Strochcice i droga (x od NX0 do NX1, z od NZ0 do -HW)
const NX0=-.25*W,NX1=1.25*W,NZ0=-2.5*W,NDW=768,NDH=1025,RNW=Math.ceil(NB*1.5),RNH=NB*2;let NOR=false,dtmN=null,rasN=null,GN=null;
const smpA=(x,z)=>{let u=clamp((x/W+.5)*512-.5,0,DX-1.001),v=clamp((z/W+.5)*512-.5,0,510.999);const i=u|0,j=v|0;u-=i;v-=j;const k=j*DW+i;return(dtm[k]*(1-u)+dtm[k+1]*u)*(1-v)+(dtm[k+DW]*(1-u)+dtm[k+DW+1]*u)*v};
const smpN=(x,z)=>{let u=clamp((x-NX0)/W*512-.5,0,NDW-1.001),v=clamp((z-NZ0)/W*512-.5,0,NDH-1.001);const i=u|0,j=v|0;u-=i;v-=j;const k=j*NDW+i;return(dtmN[k]*(1-u)+dtmN[k+1]*u)*(1-v)+(dtmN[k+NDW]*(1-u)+dtmN[k+NDW+1]*u)*v};
const zanik=(h,o)=>lerp(h,7,1-Math.exp(-o/700));
const hsample=(x,z)=>{const a=Math.max(-HW-x,x-(DX>512?XE:HW),Math.abs(z)-HW);if(a<=0)return smpA(x,z);if(!dtmN)return zanik(smpA(x,z),a);const b=Math.max(NX0-x,x-NX1,NZ0-z,z+HW);if(b<=0)return smpN(x,z);const p=1/(a*a+1),q=1/(b*b+1);return(zanik(smpA(x,z),a)*p+zanik(smpN(x,z),b)*q)/(p+q)};
let GA=null,GB=null; // siatki terenu: wysokość dokładnie taka, jak narysowana
const hs=(x,z)=>{const u=(x/W+.5)*8192,v=(z/W+.5)*8192,G=v<0?GN:u<8192?GA:GB;if(!G||u<G.u0||v<G.v0||u>=G.u1||v>=G.v1)return hsample(x,z);const {US,VS,TH,uI,vI}=G;let i=uI[(u-G.u0)|0],j=vI[(v-G.v0)|0];while(US[i+1]<=u)i++;while(VS[j+1]<=v)j++;
 const a=(u-US[i])/(US[i+1]-US[i]),b=(v-VS[j])/(VS[j+1]-VS[j]),c=US.length,k=j*c+i;return a+b<=1?TH[k]+(TH[k+1]-TH[k])*a+(TH[k+c]-TH[k])*b:TH[k+c+1]+(TH[k+c]-TH[k+c+1])*(1-a)+(TH[k+1]-TH[k+c+1])*(1-b)};
const rasAt=(x,z)=>{if(z<-HW){if(!rasN||x<NX0||x>=NX1||z<NZ0)return 0;return rasN[(((z-NZ0)/W*NB)|0)*RNW+(((x-NX0)/W*NB)|0)]||0}const j=((z/W+.5)*NB)|0;if(j<0||j>=NB)return 0;if(x>=HW){if(!rasE)return 0;const i=((x/W-.5)*NB)|0;return i>=NE?0:rasE[j*NE+i]}const i=((x/W+.5)*NB)|0;return i<0||i>=NB?0:ras[j*NB+i]};
const fillPoly=(p,val)=>{ // p: [x,z,…] w dm
 const n=p.length/2,s=NB/W/10;let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(let i=0;i<n;i++){x0=Math.min(x0,p[i*2]);x1=Math.max(x1,p[i*2]);z0=Math.min(z0,p[i*2+1]);z1=Math.max(z1,p[i*2+1])}
 const N=(z0+z1)/20<-HW,E=!N&&(x0+x1)/20>=HW,R=N?rasN:E?rasE:ras,w=N?RNW:E?NE:NB,hh=N?RNH:NB,ox=N?-NX0*10*s:E?-NB/2:NB/2,o=N?-NZ0*10*s:NB/2;if(!R)return;const a=z0*s+o,b=z1*s+o;
 for(let y=Math.max(0,Math.ceil(a-.5));y<Math.min(hh,b);y++){const c=y+.5,xs=[];
  for(let i=0,j=n-1;i<n;j=i++){const y1=p[i*2+1]*s+o,y2=p[j*2+1]*s+o;if((y1<=c)!==(y2<=c))xs.push((p[i*2]+(c-y1)/(y2-y1)*(p[j*2]-p[i*2]))*s+ox)}
  xs.sort((q,r)=>q-r);for(let k=0;k+1<xs.length;k+=2)R.fill(val,y*w+clamp(Math.round(xs[k]),0,w),y*w+clamp(Math.round(xs[k+1]),0,w))}};
// długie budowanie oddaje sterowanie co kilkanaście ms, żeby gra się nie zacinała
let tT=0;const oddech=async()=>{if(performance.now()-tT>14){await new Promise(r=>setTimeout(r));tT=performance.now()}};
const MOSTY=[];const naMoscie=(x,z)=>{for(const m of MOSTY){if(x<m.x0||x>m.x1||z<m.z0||z>m.z1)continue;const p=m.p;for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i],dx=b[0]-a[0],dz=b[1]-a[1],l=dx*dx+dz*dz||1,t=((x-a[0])*dx+(z-a[1])*dz)/l;if(t<-.02||t>1.02)continue;if(Math.abs((x-a[0])*dz-(z-a[1])*dx)/Math.sqrt(l)<m.w/2)return a[2]+(b[2]-a[2])*t}}return null};const hd=(x,z)=>naMoscie(x,z)??hs(x,z);
const farL=[];const dal=(o,k=1)=>{const b=o.geometry.boundingSphere;o.userData.f=[b.center.x,b.center.z,b.radius,k];farL.push(o);return o};

const canvasTex=(w,h,fn,rep=true)=>{const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;return t};
const tick=()=>new Promise(r=>setTimeout(r));

// ---------- teren ----------
const CX=2376,CY=1032;let texs={};
const detail=canvasTex(256,256,(g,w,h)=>{const d=g.createImageData(w,h);for(let i=0;i<w*h;i++){const v=128+(Math.random()-.5)*150;d.data.set([v,v,v,255],i*4)}g.putImageData(d,0,0);g.globalAlpha=.55;for(let k=0;k<3;k++)g.drawImage(g.canvas,1,1)});
detail.colorSpace=THREE.NoColorSpace;
const terrMat=t=>{const m=new THREE.MeshLambertMaterial({map:t});m.onBeforeCompile=s=>{s.uniforms.dt={value:detail};
 s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>','#include <begin_vertex>\nvW=position;');
 s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vW;uniform sampler2D dt;').replace('#include <map_fragment>',`#include <map_fragment>
 float dd=distance(vW,cameraPosition);float gn=smoothstep(.0,.06,diffuseColor.g-max(diffuseColor.r,diffuseColor.b)*.93);float n1=texture2D(dt,vW.xz*.11).r,n2=texture2D(dt,vW.zx*.021).r;
 diffuseColor.rgb*=mix(1.,.55+.9*n1,(1.-smoothstep(40.,320.,dd))*(.45+.55*gn))*mix(1.,.7+.6*n2,(1.-smoothstep(200.,1500.,dd))*.55);
 float n3=texture2D(dt,vW.xz*.83).r*.6+texture2D(dt,vW.zx*2.9).r*.4,bl=1.-smoothstep(6.,75.,dd);diffuseColor.rgb*=mix(1.,.5+n3,bl*(.35+.45*gn));
 diffuseColor.rgb*=mix(vec3(1.),vec3(.93,1.05,.88),gn*(1.-smoothstep(60.,700.,dd))*.8);`)};return m};
const mkTex=(b)=>{const t=new THREE.Texture(b);t.flipY=false;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=renderer.capabilities.getMaxAnisotropy();t.needsUpdate=true;return t};
const CXB=28672+3440;
const NCX=7872,NCY=-11648,NSX=5824,NSY=-9600;
const texFor=(x,z)=>{const u=(x/W+.5)*8192,v=(z/W+.5)*8192,j=v>=4096?1:0;if(v<0){if(u>=NCX&&u<NCX+4096&&v>=NCY&&v<NCY+4096){const i=u>=NCX+2048?1:0,q=v>=NCY+2048?1:0;return['nc'+i+q,NCX+i*2048,NCY+q*2048,2048]}if(u>=NSX&&u<NSX+2048&&v>=NSY&&v<NSY+2048)return['ns',NSX,NSY,2048];const i=clamp((u-2048)/4096|0,0,2),q=clamp((v+16384)/4096|0,0,3);return['n'+i+q,2048+i*4096,-16384+q*4096,4096]} // [klucz, u0, v0, rozmiar]
 const sr=v>=CY&&v<CY+4096,q=v>=CY+2048?1:0;
 if(u<8192){if(u>=CX&&u<CX+4096&&sr){const i=u>=CX+2048?1:0;return['c'+i+q,CX+i*2048,CY+q*2048,2048]}const i=u>=4096?1:0;return['b'+i+j,i*4096,j*4096,4096]}
 if(u<28672){const i=clamp((u-8192)/4096|0,0,4);return['k'+i+j,8192+i*4096,j*4096,4096]}
 if(u>=CXB&&u<CXB+4096&&sr){const i=u>=CXB+2048?1:0;return['sc'+i+q,CXB+i*2048,CY+q*2048,2048]}const i=u>=32768?1:0;return['sb'+i+j,28672+i*4096,j*4096,4096]};
async function terrain(ext){
 const pn=ext==='n',srt=a=>[...new Set(a)].sort((p,q)=>p-q),bx=pn?srt([2048,6144,10240,14336,NCX,NCX+2048,NCX+4096,NSX,NSX+2048]):ext?[8192,12288,16384,20480,24576,28672,CXB,32768,CXB+2048,CXB+4096,36864]:[0,CX,4096,CX+2048,CX+4096,8192],bz=pn?srt([-16384,-12288,-8192,-4096,0,NCY,NCY+2048,NCY+4096,NSY,NSY+2048]):[0,CY,CY+2048,4096,CY+4096,8192],seg=ext&&opt.jakosc==='niska'?40:22;
 const sub=(a,b,sg)=>{const n=Math.max(1,Math.round((b-a)/8192*W/sg)),r=[];for(let i=0;i<=n;i++)r.push(a+(b-a)*i/n);return r};
 const ax=(b,sg)=>{const o=[];for(let i=0;i<b.length-1;i++){const q=sub(b[i],b[i+1],sg);if(i<b.length-2)q.pop();o.push(...q)}return o};const US=ax(bx,seg),VS=ax(bz,22),TH=new Float32Array(US.length*VS.length);VS.forEach((v,j)=>US.forEach((u,i)=>TH[j*US.length+i]=hsample((u/8192-.5)*W,(v/8192-.5)*W)));
 const ix=(q,n)=>{const o=new Uint16Array(n),z=q[0];let i=0;for(let k=0;k<n;k++){while(q[i+1]<=k+z)i++;o[k]=i}return o};const G={US,VS,TH,u0:bx[0],u1:bx.at(-1),v0:bz[0],v1:bz.at(-1),uI:ix(US,bx.at(-1)-bx[0]),vI:ix(VS,bz.at(-1)-bz[0])};pn?GN=G:ext?GB=G:GA=G;
 const mats={},gh=(x,z)=>hsample(x,z)-(rasAt(x,z)===255?1.2:0);
 const nrm=(x,z)=>{const e=16;return new V3(hsample(x-e,z)-hsample(x+e,z),2*e,hsample(x,z-e)-hsample(x,z+e)).normalize()};
 for(let a=0;a<bx.length-1;a++)for(let b=0;b<bz.length-1;b++){const us=sub(bx[a],bx[a+1],seg),vs=sub(bz[b],bz[b+1],22);
  const w=u=>(u/8192-.5)*W,[key,u0,v0,sz]=texFor(w((bx[a]+bx[a+1])/2),w((bz[b]+bz[b+1])/2));
  const P=[],N=[],U=[],I=[];for(const v of vs){for(const u of us){const x=w(u),z=w(v),n=nrm(x,z);P.push(x,gh(x,z),z);N.push(n.x,n.y,n.z);U.push((u-u0)/sz,(v-v0)/sz)}if(ext)await oddech()}
  const c=us.length;for(let j=0;j<vs.length-1;j++)for(let i=0;i<c-1;i++){const k=j*c+i;I.push(k,k+c,k+1,k+1,k+c,k+c+1)}
  if(pn){const m=vs.length,f=(q,z)=>{for(let i=0;i<q.length;i++){const k=q[i]*3,n=P.length/3;P.push(P[k],P[k+1]-25,P[k+2]);N.push(N[k],N[k+1],N[k+2]);U.push(U[q[i]*2],U[q[i]*2+1]);if(i)z?I.push(q[i-1],n-1,q[i],q[i],n-1,n):I.push(q[i-1],q[i],n-1,q[i],n,n-1)}},ro=j=>us.map((_,i)=>j*c+i),co=i=>vs.map((_,j)=>j*c+i);if(b===0)f(ro(0),0);if(b===bz.length-2)f(ro(m-1),1);if(a===0)f(co(0),1);if(a===bx.length-2)f(co(c-1),0)}
  rcv(add(geo(P,N,U,I),mats[key]??=terrMat(texs[key])))}
}
// okolica poza mapą: lustrzane odbicie pól i lasów
const zasieg=()=>[-HW,dtmN?NZ0:-HW,dtmN?Math.max(XR,NX1):XR,HW]; // prostokąt, w którym można latać
let ringO=null;function okolica(){if(ringO){scene.remove(ringO);ringO.geometry.dispose()}
 let m0=ringO?.material;if(!m0){const t=mkTex(texs.b11.image);t.wrapS=t.wrapT=THREE.MirroredRepeatWrapping;m0=terrMat(t);m0.side=THREE.DoubleSide}
 const [X0,Z0,X1,Z1]=zasieg(),L=X1-X0,H=Z1-Z0,cx=(X0+X1)/2,cz=(Z0+Z1)/2,hx=L/2,hz=H/2,nz=Math.round(64*H/W),nx=Math.round(64*L/W),edge=[];
 for(let i=0;i<nx;i++)edge.push([X0+L*i/nx,Z0]);for(let i=0;i<nz;i++)edge.push([X1,Z0+H*i/nz]);for(let i=0;i<nx;i++)edge.push([X1-L*i/nx,Z1]);for(let i=0;i<=nz;i++)edge.push([X0,Z1-H*i/nz]);
 const P=[],N=[],U=[],I=[],st=[-30,0,220,660,1650,4000,11000,29000],m=edge.length;
 for(const d of st)for(const [x,z] of edge){const X=cx+(x-cx)*(1+d/hx),Z=cz+(z-cz)*(1+d/hz);P.push(X,hsample(X,Z)-(d>0?0:d?4:.3),Z);N.push(0,1,0);U.push(X/HW,Z/HW)}
 for(let j=0;j<st.length-1;j++)for(let i=0;i<m-1;i++){const k=j*m+i;I.push(k,k+1,k+m,k+1,k+m+1,k+m)}
 // pola między wczytanymi częściami mapy
 const q=W/4,e=20;for(let zz=Z0;zz<Z1-1;zz+=q)for(let xx=X0;xx<X1-1;xx+=q){const x=xx+q/2,z=zz+q/2;if(z>-HW&&x<XR||dtmN&&z<-HW&&x>NX0&&x<NX1)continue;const k0=P.length/3;for(let j=0;j<=e;j++)for(let i=0;i<=e;i++){const X=xx+q*i/e,Z=zz+q*j/e,y=hsample(X,Z);P.push(X,y-.6,Z);const n=new V3(hsample(X-30,Z)-hsample(X+30,Z),60,hsample(X,Z-30)-hsample(X,Z+30)).normalize();N.push(n.x,n.y,n.z);U.push(X/HW,Z/HW);if(i&&j){const k=k0+j*(e+1)+i;I.push(k-e-2,k-1,k-e-1,k-e-1,k-1,k)}}}
 ringO=add(geo(P,N,U,I),m0)}
function geo(P,N,U,I,C){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));if(N)g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));if(U)g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));if(C)g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(I);if(!N)g.computeVertexNormals();g.computeBoundingSphere();return g}
const rcv=o=>{o.receiveShadow=true;return o},cst=o=>{o.castShadow=o.receiveShadow=true;return o};
const add=(g,m,p=scene)=>{const o=new THREE.Mesh(g,m);p.add(o);return o};

// ---------- budynki ----------
const lin=(r,g,b)=>new THREE.Color().setRGB(r,g,b,THREE.SRGBColorSpace);
const SCIANY=['#f6f1e6','#efe3c6','#fbf9f4','#e6d6bd','#e6ebec','#f0d8c8','#dde6d6','#f5ebca'].map(c=>new THREE.Color(c));
function wallTex(noc){return canvasTex(1024,1024,(g,w)=>{g.fillStyle=noc?'#000':'#fff';g.fillRect(0,0,w,w);sd=77;g.scale(2,2);const s=128;
 if(!noc){for(let i=0;i<9000;i++){g.fillStyle=`rgba(70,60,45,${rnd()*.07})`;g.fillRect(rnd()*512,rnd()*512,1+rnd()*3,1+rnd()*9)}}
 for(let j=0;j<4;j++)for(let i=0;i<4;i++){const x=i*s,y=j*s,bal=i===2,lit=rnd()<.4,col=['#ffd48a','#ffe7b8','#ffc36b','#dfe9ff'][rnd()*4|0],cu=rnd(),dk=rnd()*.35;
  if(noc){if(lit){g.fillStyle=col;g.fillRect(x+35,y+31,25,54);g.fillRect(x+66,y+31,27,54);g.fillStyle='rgba(0,0,0,.35)';g.fillRect(x+35,y+31+30*cu,14,54-30*cu)}continue}
  g.fillStyle='rgba(0,0,0,.22)';g.fillRect(x+26,y+22,76,5);g.fillStyle='#cfccc4';g.fillRect(x+28,y+25,72,67);
  const q=g.createLinearGradient(0,y+30,0,y+86);q.addColorStop(0,'#8fb0c4');q.addColorStop(.45,'#4b6474');q.addColorStop(1,'#1e2a32');g.fillStyle=q;g.fillRect(x+34,y+30,60,56);
  if(cu<.55){g.fillStyle='rgba(244,240,230,.6)';g.fillRect(x+34,y+30,9+cu*12,56);g.fillRect(x+85-cu*12,y+30,9+cu*12,56)}g.fillStyle=`rgba(10,16,22,${dk})`;g.fillRect(x+34,y+30,60,56);
  g.fillStyle='rgba(255,255,255,.16)';g.beginPath();g.moveTo(x+40,y+86);g.lineTo(x+62,y+30);g.lineTo(x+74,y+30);g.lineTo(x+52,y+86);g.fill();
  g.fillStyle='#f3f2ee';g.fillRect(x+61,y+30,5,56);g.fillRect(x+34,y+30,60,3);g.fillStyle='#a9a69d';g.fillRect(x+25,y+90,78,5);g.fillStyle='rgba(0,0,0,.2)';g.fillRect(x+27,y+95,74,4);
  if(bal){g.fillStyle='#c6c1b5';g.fillRect(x+8,y+74,112,34);g.fillStyle='rgba(0,0,0,.12)';for(let k=0;k<11;k++)g.fillRect(x+12+k*10,y+77,2,28);g.fillStyle='rgba(0,0,0,.34)';g.fillRect(x+8,y+108,112,9)}
  g.fillStyle='rgba(0,0,0,.10)';g.fillRect(x,y+125,s,3)}})}
const tileTex=canvasTex(128,128,(g)=>{g.fillStyle='#fff';g.fillRect(0,0,128,128);for(let j=0;j<8;j++)for(let i=0;i<8;i++){const x=i*16+(j%2)*8,y=j*16,v=205+Math.random()*50|0;g.fillStyle=`rgb(${v},${v},${v})`;g.fillRect(x,y,16,16);g.fillRect(x-128,y,16,16);g.fillStyle='rgba(0,0,0,.3)';g.fillRect(x,y+13,16,3);g.fillRect(x-128,y+13,16,3);g.fillStyle='rgba(0,0,0,.13)';g.fillRect(x+14,y,2,16);g.fillRect(x-114,y,2,16)}});
let rmM=null;const flM={};
async function buildings(L){
 const G=10,ch=[],get=(o,k)=>o[k]??={P:[],N:[],U:[],I:[],C:[]};const walls={},roofs={},flat={};
 const quad=(b,p,n,uv,col,colB)=>{const k=b.P.length/3;for(let i=0;i<4;i++){b.P.push(p[i*3],p[i*3+1],p[i*3+2]);b.N.push(n[0],n[1],n[2]);b.U.push(uv[i*2],uv[i*2+1]);const c=i<2?colB:col;b.C.push(c.r,c.g,c.b)}b.I.push(k,k+1,k+2,k,k+2,k+3)};
 const tri=(b,p,col,d)=>{const k=b.P.length/3,a=new V3(p[3]-p[0],p[4]-p[1],p[5]-p[2]),c=new V3(p[6]-p[0],p[7]-p[1],p[8]-p[2]);a.cross(c).normalize();const f=a.y<0;if(f)a.negate();for(let i=0;i<3;i++){b.P.push(p[i*3],p[i*3+1],p[i*3+2]);b.N.push(a.x,a.y,a.z);d?b.U.push((p[i*3]*d[0]+p[i*3+2]*d[1])/2.6,(p[i*3]*-d[1]+p[i*3+2]*d[0])/2.2):b.U.push(.03,.03);b.C.push(col.r,col.g,col.b)}f?b.I.push(k,k+2,k+1):b.I.push(k,k+1,k+2)};
 const box=(b,x,y0,z,r,y1,c)=>{const q=[.01,.01,.01,.01,.01,.01,.01,.01],P=[[-r,-r],[r,-r],[r,r],[-r,r]];for(let i=0;i<4;i++){const a=P[i],d=P[(i+1)%4],nx=(a[0]+d[0])/2/r,nz=(a[1]+d[1])/2/r;quad(b,[x+d[0],y0,z+d[1],x+a[0],y0,z+a[1],x+a[0],y1,z+a[1],x+d[0],y1,z+d[1]],[nx,0,nz],q,c,c)}quad(b,[x-r,y1,z+r,x+r,y1,z+r,x+r,y1,z-r,x-r,y1,z-r],[0,1,0],q,c,c)};const GZ=new THREE.Color('#a8a49a'),CHM=new THREE.Color('#9c6a55');
 for(const [kind,h10,rgb,wi,p,tw] of L){
  const n=p.length/2,h=h10/10;let cx=0,cz=0,by=1e9;for(let i=0;i<n;i++){cx+=p[i*2]/10;cz+=p[i*2+1]/10;by=Math.min(by,hs(p[i*2]/10,p[i*2+1]/10))}cx/=n;cz/=n;
  await oddech();const key=(((cx/W+.5)*G)|0)+'_'+(((cz/W+.5)*G)|0),w=get(walls,key),rf=get(roofs,key);
  const top=hs(cx,cz)+h;by-=1;fillPoly(p,clamp(Math.round(h*4),4,254));
  let ar=0;for(let i=0,j=n-1;i<n;j=i++)ar+=p[j*2]*p[i*2+1]-p[i*2]*p[j*2+1];
  let r=(rgb>>16&255)/255,g=(rgb>>8&255)/255,b=(rgb&255)/255;
  const red=r>g*1.18,rc=kind===3?lin(.72,.3,.2):kind&&red?lin(clamp(r*1.05,.5,.8),g*.78,b*.7):lin(r*.95,g*.93,b*.95);
  const wc=kind===2?SCIANY[2]:kind===3?lin(.93,.86,.74):kind===4?lin(.75,.86,.88):SCIANY[wi],wb=wc.clone().multiplyScalar(.7);
  const pit=kind===1||kind===2,ev=pit?top-(kind===2?0:Math.min(2.6,h*.38)):top;
  const plain=h<3.4||kind===2||kind===4,fl=Math.max(1,Math.round((ev-by-1)/2.95));
  for(let i=0;i<n;i++){let a=i,c=(i+1)%n;if(ar>0){a=c;c=i}
   const x1=p[a*2]/10,z1=p[a*2+1]/10,x2=p[c*2]/10,z2=p[c*2+1]/10,dx=x2-x1,dz=z2-z1,l=Math.hypot(dx,dz);if(l<.2)continue;
   const nx=dz/l,nz=-dx/l,u=Math.max(1,Math.round(l/3.4))/4,v=fl/4,q=plain||l<2.4?[.01,.01,.01,.01,.01,.01,.01,.01]:[0,0,u,0,u,v,0,v];
   quad(w,[x2,by,z2,x1,by,z1,x1,ev,z1,x2,ev,z2],[-nx,0,-nz].map(t=>-t),q,wc,wb)}
  if(pit){ // dach dwuspadowy wzdłuż dłuższej osi
   const c=[0,1,2,3].map(i=>[p[i*2]/10,p[i*2+1]/10]),o=.5;const ux=(c[1][0]-c[0][0]),uz=(c[1][1]-c[0][1]),L1=Math.hypot(ux,uz)||1,vx=(c[2][0]-c[1][0]),vz=(c[2][1]-c[1][1]),L2=Math.hypot(vx,vz)||1;
   const e=(i,a,b)=>[c[i][0]+ux/L1*o*a+vx/L2*o*b,c[i][1]+uz/L1*o*a+vz/L2*o*b],A=e(0,-1,-1),B=e(1,1,-1),C=e(2,1,1),Dd=e(3,-1,1);
   const rh=kind===2?Math.min(L2*.55,9):top-ev+.6,hip=kind===1&&wi%3===0?Math.min(L2/2,L1*.35):0,yr=ev+rh,ye=ev-.15;
   const m=(P,Q,s)=>[(P[0]+Q[0])/2+ux/L1*hip*s,(P[1]+Q[1])/2+uz/L1*hip*s],R1=m(A,Dd,1),R2=m(B,C,-1);
   const T=(a,b,c)=>tri(rf,[a[0],a[2],a[1],b[0],b[2],b[1],c[0],c[2],c[1]],rc,[ux/L1,uz/L1]);const E=(q,y)=>[q[0],q[1],y];
   T(E(A,ye),E(B,ye),E(R2,yr));T(E(A,ye),E(R2,yr),E(R1,yr));T(E(C,ye),E(Dd,ye),E(R1,yr));T(E(C,ye),E(R1,yr),E(R2,yr));
   const gt=hip?T:(a,b,c)=>{const k=w.P.length/3;const q=[a,b,c];const nn=[(c[0]-cx),(c[1]-cz)],l=Math.hypot(...nn)||1;for(const v of q){w.P.push(v[0],v[2],v[1]);w.N.push(nn[0]/l,0,nn[1]/l);w.U.push(.01,.01);w.C.push(wc.r,wc.g,wc.b)}w.I.push(k,k+1,k+2,k,k+2,k+1)};
   gt(E(Dd,ye),E(A,ye),E(R1,yr));gt(E(B,ye),E(C,ye),E(R2,yr));
   if(kind===1&&L1>7){const t=.28+wi*.05,x=lerp(R1[0],R2[0],t)+vx/L2*.7,z=lerp(R1[1],R2[1],t)+vz/L2*.7;box(w,x,yr-1.2,z,.38,yr+.85,CHM)}
   if(kind===2){ // wieża kościoła
    const nave=yr,S=clamp(L2*.32,3.5,7)/2;let tx=c[0][0]+(vx+0)/2+ux/L1*S,tz=c[0][1]+vz/2+uz/L1*S,th=h+rh+9;if(tw&&tw[2]/10>h+rh*.5){tx=tw[0]/10;tz=tw[1]/10;th=clamp(tw[2]/10*.72,h+3,45)}
    const y1=hs(tx,tz)+th,cr=[[-S,-S],[S,-S],[S,S],[-S,S]].map(([a,b])=>[tx+ux/L1*a+vx/L2*b,tz+uz/L1*a+vz/L2*b]);
    for(let i=0;i<4;i++){const a=cr[i],b=cr[(i+1)%4],nx=(a[0]+b[0])/2-tx,nz=(a[1]+b[1])/2-tz,l=Math.hypot(nx,nz),k=w.P.length/3;for(const v of[[a[0],by,a[1]],[b[0],by,b[1]],[b[0],y1,b[1]],[a[0],y1,a[1]]]){w.P.push(...v);w.N.push(nx/l,0,nz/l);w.U.push(.01,.01);w.C.push(wc.r,wc.g,wc.b)}w.I.push(k,k+1,k+2,k,k+2,k+3,k,k+2,k+1,k,k+3,k+2);
     tri(rf,[a[0]*1.0,y1,a[1],b[0],y1,b[1],tx,y1+S*3.6,tz],lin(.28,.42,.38))}
    fillPoly(cr.flat().map(v=>v*10),clamp(Math.round((th+S*2)*4),4,254))}
  }else{if(h>4.5&&kind!==4)for(let i=0;i<n;i++){let a=i,c=(i+1)%n;if(ar>0){a=c;c=i}const x1=p[a*2]/10,z1=p[a*2+1]/10,x2=p[c*2]/10,z2=p[c*2+1]/10,l=Math.hypot(x2-x1,z2-z1);if(l<.6)continue;const nx=-(z2-z1)/l*-1,nz=(x2-x1)/l*-1,o=.16,X1=x1+nx*o,Z1=z1+nz*o,X2=x2+nx*o,Z2=z2+nz*o,q=[.01,.01,.01,.01,.01,.01,.01,.01],m=[nx,0,nz].map(t=>-t);
     quad(w,[X2,top-.45,Z2,X1,top-.45,Z1,X1,top+.35,Z1,X2,top+.35,Z2],[nx,0,nz],q,GZ,GZ);quad(w,[X1,top+.35,Z1,x1-nx*.2,top+.35,z1-nz*.2,x2-nx*.2,top+.35,z2-nz*.2,X2,top+.35,Z2],[0,1,0],q,GZ,GZ);quad(w,[x1-nx*.2,top,z1-nz*.2,x2-nx*.2,top,z2-nz*.2,x2-nx*.2,top+.35,z2-nz*.2,x1-nx*.2,top+.35,z1-nz*.2],[-nx,0,-nz],q,GZ,GZ)}
   if(h>10&&n===4){for(const t of[.25,.5,.75]){const x=lerp((p[0]+p[6])/20,(p[2]+p[4])/20,t),z=lerp((p[1]+p[7])/20,(p[3]+p[5])/20,t);box(w,x,top,z,1.1,top+1.5,GZ)}}
   const s=[];for(let i=0;i<n;i++)s.push(new THREE.Vector2(p[i*2]/10,p[i*2+1]/10));const f=THREE.ShapeUtils.triangulateShape(s,[]);
   const photo=h<17&&kind!==3,[tk,u0,v0,sz]=texFor(cx,cz),R=photo?get(flat,tk):rf,k=R.P.length/3;
   for(const q of s){R.P.push(q.x,top,q.y);R.N.push(0,1,0);R.U.push(((q.x/W+.5)*8192-u0)/sz,((q.y/W+.5)*8192-v0)/sz);photo?R.C.push(1,1,1):R.C.push(rc.r,rc.g,rc.b)}
   for(const t of f){const o=(s[t[1]].x-s[t[0]].x)*(s[t[2]].y-s[t[0]].y)-(s[t[1]].y-s[t[0]].y)*(s[t[2]].x-s[t[0]].x);o>0?R.I.push(k+t[0],k+t[2],k+t[1]):R.I.push(k+t[0],k+t[1],k+t[2])}
   if(kind===3){ // zamek: wieżyczka nad wejściem
    const x=cx,z=cz;const t=add(new THREE.BoxGeometry(6,8,6),new THREE.MeshLambertMaterial({color:'#eadbbd'}));t.position.set(x,top+3,z);const c=add(new THREE.ConeGeometry(5.2,7,4),new THREE.MeshLambertMaterial({color:'#8a3a28',flatShading:true}));c.position.set(x,top+10.5,z);c.rotation.y=Math.PI/4}
   if(h>17&&n>=4){const bx=cst2(new THREE.BoxGeometry(4,2.6,4),boxM);bx.position.set(cx,top+1.3,cz)}}
 }
 if(!wallMat){wallMat=new THREE.MeshLambertMaterial({map:wallTex(false),vertexColors:true,emissiveMap:wallTex(true),emissive:'#000',side:THREE.DoubleSide});rmM=new THREE.MeshLambertMaterial({vertexColors:true,map:tileTex})}
 for(const k in walls){dal(cst2(geo(walls[k].P,walls[k].N,walls[k].U,walls[k].I,walls[k].C),wallMat));delete walls[k];await oddech()}
 for(const k in roofs)if(roofs[k].P.length){dal(cst2(geo(roofs[k].P,roofs[k].N,roofs[k].U,roofs[k].I,roofs[k].C),rmM));await oddech()}
 for(const k in flat){dal(cst2(geo(flat[k].P,flat[k].N,flat[k].U,flat[k].I),flM[k]??=new THREE.MeshLambertMaterial({map:texs[k]})),1.4);await oddech()}
}
const cst2=(g,m)=>cst(add(g,m));
const boxM=new THREE.MeshLambertMaterial({color:'#b8b2a6'});

// ---------- woda ----------
const wavN=canvasTex(256,256,(g,w,h)=>{const H=[],wv=[];sd=555;for(let i=0;i<34;i++){const f=2+rnd()*rnd()*26,a=rnd()*TAU;wv.push([Math.round(Math.cos(a)*f),Math.round(Math.sin(a)*f),1.5/(1.5+f*.55),rnd()*TAU])}for(let y=0;y<h;y++)for(let x=0;x<w;x++){let v=0;for(const [a,b,c,p] of wv)v+=c*Math.sin((a*x+b*y)/w*TAU+p);H.push(v)}
 const d=g.createImageData(w,h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const q=(X,Y)=>H[((Y+h)%h)*w+(X+w)%w],i=(y*w+x)*4;d.data.set([128+(q(x-1,y)-q(x+1,y))*190,128+(q(x,y-1)-q(x,y+1))*190,255,255],i)}g.putImageData(d,0,0)});
wavN.colorSpace=THREE.NoColorSpace;
const wT={value:0};
// Wisła: środek koryta z poziomem lustra [x,z,y], od Tarnobrzega do Sandomierza
let RZ=[],rzD=0,rzT=[0,1];const JEZ=5.67,PIR={x:-2084,z:2732,rx:620,rz:560};
function rzekaY(x,z){let b=1e18,y=0;for(let i=1;i<RZ.length;i++){const p=RZ[i-1],q=RZ[i],dx=q[0]-p[0],dz=q[1]-p[1],l=dx*dx+dz*dz||1,t=clamp(((x-p[0])*dx+(z-p[1])*dz)/l,0,1),d=(x-p[0]-dx*t)**2+(z-p[1]-dz*t)**2;if(d<b){b=d;y=p[2]+(q[2]-p[2])*t;const n=Math.sqrt(l);rzT=[dx/n,dz/n]}}rzD=Math.sqrt(b);return y}
// dno pod lustrem, żeby teren nie wystawał z wody
function koryto(D,w,h,ox,oz,R){for(let j=0;j<h;j++)for(let i=0;i<w;i++){const x=ox+(i+.5)/512*W,z=oz+(j+.5)/512*W;if(R(x,z)!==255)continue;const k=j*w+i;const y=rzekaY(x,z);if(rzD<420)D[k]=Math.min(D[k],y-.35)}}
function water(L){const cols=['#3f5a50','#4d5748','#12568a'];if(!wmats.length)wmats=cols.map((c,i)=>{const t=wavN.clone();t.repeat.set(1/75,1/61);t.needsUpdate=true;const m=new THREE.MeshStandardMaterial({color:c,roughness:.09,metalness:0,transparent:true,opacity:[.6,.8,.6][i],normalMap:t,normalScale:new THREE.Vector2(.13,.13),envMapIntensity:.62,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});m.onBeforeCompile=s=>{s.uniforms.wt=wT;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>','#include <begin_vertex>\nvW=position;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vW;uniform float wt;').replace('#include <normal_fragment_maps>',`float wd=distance(vW,cameraPosition);vec2 wp=vW.xz;
 vec3 a1=texture2D(normalMap,mat2(.94,-.34,.34,.94)*wp*.019+vec2(wt*.012,wt*.007)).xyz-.5,a2=texture2D(normalMap,mat2(.8,.6,-.6,.8)*wp*.0047-vec2(wt*.003,wt*.004)).xyz-.5,a3=texture2D(normalMap,wp*.13+vec2(-wt*.05,wt*.04)).xyz-.5;
 vec2 wn=a1.xy*.55*(1.-smoothstep(200.,1500.,wd))+a2.xy*.6*(1.-smoothstep(500.,2600.,wd))+a3.xy*.5*(1.-smoothstep(30.,260.,wd));
 normal=normalize((viewMatrix*vec4(normalize(vec3(wn.x*.32,1.,wn.y*.32)),0.)).xyz);`)};return m});
 for(const [k,p,lv] of L){const s=[];for(let i=0;i<p.length;i+=2)s.push(new THREE.Vector2(p[i]/10,p[i+1]/10));const y=lv-Y0+.35,P=[],U=[],N=[],I=[];for(const q of s){let Y=y;if(k===1){const e=rzekaY(q.x,q.y);if(rzD<420)Y=e}P.push(q.x,Y,Math.abs(q.y+HW)<3?-HW:q.y);U.push(q.x,q.y);N.push(0,1,0)}
  for(const t of THREE.ShapeUtils.triangulateShape(s,[])){const o=(s[t[1]].x-s[t[0]].x)*(s[t[2]].y-s[t[0]].y)-(s[t[1]].y-s[t[0]].y)*(s[t[2]].x-s[t[0]].x);o>0?I.push(t[0],t[2],t[1]):I.push(...t)}
  rcv(add(geo(P,N,U,I),wmats[k])).renderOrder=1}}

// ---------- drzewa ----------
const treeChunks=[];
let TRG=null;
function treeInit(){
 const TT=canvasTex(1024,1024,(g)=>{sd=31;const dab=(cx,cy,rx,ry,n,hue,top,cone)=>{for(let i=0;i<n;i++){let a=rnd()*TAU,q=Math.sqrt(rnd()),x,y,l;if(cone){const t=i/n;y=cy+ry-(1-t)*0-t*ry*2;const wd=rx*(1-t)*(.55+.45*((t*9)%1<.5?1:.72));x=cx+(rnd()*2-1)*wd;y+=rnd()*14;l=.2+.45*(.5+(x-cx)/(rx*2.4)*-1)+rnd()*.18}else{const w=.86+.14*Math.sin(a*5+hue);x=cx+Math.cos(a)*q*rx*w;y=cy+Math.sin(a)*q*ry*w;l=top?.55+rnd()*.4-q*.22:.62-(y-cy)/ry*.38+rnd()*.26-(x-cx)/rx*.08}
    const v=clamp(l,.12,1)*255|0,s=(cone?7:9)+rnd()*12;g.fillStyle=`rgb(${v},${v},${v*.94|0})`;g.beginPath();g.ellipse(x,y,s*.62,s*.42,rnd()*3,0,TAU);g.fill()}};
  g.fillStyle='rgb(95,78,62)';g.fillRect(243,360,26,150);g.save();g.lineWidth=11;g.strokeStyle='rgb(90,74,58)';for(const [x,y] of[[150,250],[360,240],[256,150]]){g.beginPath();g.moveTo(256,400);g.lineTo(x,y);g.stroke()}g.restore();
  for(const [x,y,rx,ry,n] of[[256,215,205,190,1500],[160,290,130,95,500],[355,285,130,95,500],[256,120,130,95,500]])dab(x,y,rx,ry,n,x);
  dab(768,256,215,215,2300,2,true);for(let i=0;i<7;i++)dab(768+Math.cos(i*.9)*120,256+Math.sin(i*.9)*120,85,85,240,i,true);
  g.fillStyle='rgb(86,68,54)';g.fillRect(246,930,20,94);dab(256,768,165,225,2600,1,false,true);
  for(let k=0;k<11;k++){const a=k/11*TAU;g.save();g.translate(768,768);g.rotate(a);g.translate(-768,-768);dab(768,690,38,110,240,k,true);g.restore()}dab(768,768,70,70,240,3,true)},false);
 const mk=(con)=>{const P=[],N=[],U=[],I=[],C=[],q=(v,uv,c)=>{const k=P.length/3;v.forEach((p,i)=>{P.push(...p);const l=Math.hypot(p[0],.55,p[2]);N.push(p[0]/l*.8,.75,p[2]/l*.8);U.push(...uv[i]);const s=c[i];C.push(s,s,s)});I.push(k,k+1,k+2,k,k+2,k+3,k,k+2,k+1,k,k+3,k+2)};
  const v0=con?.0:.5,r=con?.34:.5;for(let i=0;i<3;i++){const a=i/3*Math.PI,x=Math.cos(a)*r,z=Math.sin(a)*r;q([[-x,0,-z],[x,0,z],[x,1,z],[-x,1,-z]],[[0,v0],[.5,v0],[.5,v0+.5],[0,v0+.5]],[.62,.62,1.1,1.1])}
  const f=(y,r,c)=>q([[-r,y,-r],[r,y,-r],[r,y+.02,r],[-r,y+.02,r]],[[.5,v0],[1,v0],[1,v0+.5],[.5,v0+.5]],[c,c,c,c]);if(con){f(.22,.36,.7);f(.5,.23,.95)}else{f(.5,.5,.8);f(.76,.4,1.1)}
  return geo(P,N,U,I,C)};
 TRG=[[mk(false),mk(true)],new THREE.MeshLambertMaterial({vertexColors:true,map:TT,alphaTest:.42})]}
async function trees(A,ndsm){if(!TRG)treeInit();const [gs,mat]=TRG,bins={},G=12,skip=opt.jakosc==='niska'?3:1;
 for(let i=0;i<A.length;i+=3*skip){const x=(A[i]/4096-.5)*W,z=(A[i+1]/4096-.5)*W;if(nearPas(x,z,45)||naPD(x,z,28))continue;const ex=x>HW||z<-HW,con=ex?(A[i+2]>=100?1:0):rnd()<(z>600&&x>600?.75:.22)?1:0,k=con+'_'+((x/W+.5)*G|0)+'_'+((z/W+.5)*G|0);(bins[k]??=[]).push(x,z,A[i+2]%100)}
 const M=new THREE.Matrix4(),Q=new THREE.Quaternion(),c=new THREE.Color(),up=new V3(0,1,0);
 for(const k in bins){await oddech();const b=bins[k],con=+k[0],m=new THREE.InstancedMesh(gs[con],mat,b.length/3);let sx=0,sz=0;for(let i=0;i<b.length;i+=3){const h=b[i+2]*(ndsm?1.05:1),r=h*(con?1:.88+rnd()*.3);sx+=b[i];sz+=b[i+1];M.compose(new V3(b[i],hs(b[i],b[i+1])-.2,b[i+1]),Q.setFromAxisAngle(up,rnd()*6),new V3(r,h,r));m.setMatrixAt(i/3,M);con?c.setHSL(.29+rnd()*.07,.32,.23+rnd()*.08):c.setHSL(.19+rnd()*.09,.42+rnd()*.14,.3+rnd()*.13);m.setColorAt(i/3,c)}
  m.castShadow=m.receiveShadow=true;m.computeBoundingSphere();m.userData.c=[sx/b.length*3,sz/b.length*3];scene.add(m);treeChunks.push(m)}}
const nearPas=(x,z,r)=>{const dx=PAS.x1-PAS.x0,dz=PAS.z1-PAS.z0,t=clamp(((x-PAS.x0)*dx+(z-PAS.z0)*dz)/(dx*dx+dz*dz),-.1,1.1);return Math.hypot(x-PAS.x0-dx*t,z-PAS.z0-dz*t)<r};

// ---------- ruch uliczny, latarnie, obiekty ----------
const fleets=[],lampsL=[],slupy=[];const nodes={};
const swieci=(x,z)=>Math.hypot(x-300,z+400)<3300||Math.hypot(x-27200,z+300)<3700||Math.hypot(x-14200,z)<1500||Math.hypot(x-5500,z-700)<900||Math.hypot(x-5000,z+12700)<2300||Math.hypot(x-2984,z+11292)<1100||Math.hypot(x-5450,z+7400)<1000||Math.hypot(x-6300,z+10860)<900;
let MTR=null;
async function ribbons(L){const SZ={3:[8.5,.22],2:[7.2,.19],1:[5.6,.16],4:[3.8,.13],5:[2,.1],6:[2.3,.11],7:[4.2,.12],9:[3.4,.2]},G={};
 const asf=(main)=>canvasTex(256,512,(g,w,h)=>{g.fillStyle=main?'#77767a':'#85837f';g.fillRect(0,0,w,h);for(let i=0;i<16000;i++){const v=70+Math.random()*110|0;g.fillStyle=`rgba(${v},${v},${v},.17)`;g.fillRect(Math.random()*w,Math.random()*h,2,2)}g.fillStyle='rgba(30,30,34,.13)';for(const x of[44,92,146,194])g.fillRect(x,0,20,h);g.fillStyle='#b9b5aa';g.fillRect(0,0,9,h);g.fillRect(w-9,0,9,h);if(main){g.fillStyle='#eeece4';g.fillRect(17,0,4,h);g.fillRect(w-21,0,4,h);g.fillRect(w/2-3,60,6,210)}for(let i=0;i<5;i++){g.strokeStyle='rgba(35,35,38,.35)';g.lineWidth=1.5;g.beginPath();let x=Math.random()*w,y=Math.random()*h;g.moveTo(x,y);for(let k=0;k<7;k++)g.lineTo(x+=(Math.random()-.5)*34,y+=22);g.stroke()}});
 const kost=c=>canvasTex(128,128,(g)=>{g.fillStyle=c;g.fillRect(0,0,128,128);for(let j=0;j<16;j++)for(let i=0;i<8;i++){const v=Math.random()*.16;g.fillStyle=`rgba(${Math.random()<.5?'0,0,0':'255,255,255'},${v})`;g.fillRect(i*16+(j%2)*8,j*8,15,7)}});
 const tor=canvasTex(128,128,(g)=>{g.fillStyle='#7d766b';g.fillRect(0,0,128,128);for(let i=0;i<2200;i++){const v=70+Math.random()*110|0;g.fillStyle=`rgba(${v},${v-6},${v-14},.5)`;g.fillRect(Math.random()*128,Math.random()*128,3,3)}g.fillStyle='#4e4640';for(let i=0;i<4;i++)g.fillRect(14,i*32+6,100,11);g.fillStyle='#b9bdc0';g.fillRect(32,0,5,128);g.fillRect(91,0,5,128);g.fillStyle='#5b3d2c';g.fillRect(37,0,3,128);g.fillRect(96,0,3,128)});
 const MT=MTR??{a:asf(true),b:asf(false),f:kost('#aaa59a'),c:kost('#b0705c'),t:tor},of={3:'a',2:'a',1:'b',4:'b',5:'f',6:'c',7:'f',9:'t'},vl={a:9,b:9,f:2,c:2,t:2.4};
 for(const r of L){await oddech();const k=r[0],[wd,y]=SZ[k],m=of[k],q=[];for(let i=1;i+3<r.length+0;i+=2){const a=r[i]/10,b=r[i+1]/10,c=r[i+2]/10,d=r[i+3]/10,l=Math.hypot(c-a,d-b),n=Math.max(1,Math.ceil(l/7));for(let j=0;j<n;j++)q.push([lerp(a,c,j/n),lerp(b,d,j/n)])}q.push([r[r.length-2]/10,r[r.length-1]/10]);
  const [mx,mz]=q[q.length>>1],key=m+'_'+((mx/W+.5)*7|0)+'_'+((mz/W+.5)*7|0),o=G[key]??={P:[],N:[],U:[],I:[]};let s=0;const nq=q.length;if(nq<2)continue;
  for(let i=0;i<nq;i++){const a=q[Math.max(0,i-1)],b=q[Math.min(nq-1,i+1)];let dx=b[0]-a[0],dz=b[1]-a[1];const l=Math.hypot(dx,dz)||1;dx/=l;dz/=l;if(i)s+=Math.hypot(q[i][0]-q[i-1][0],q[i][1]-q[i-1][1]);const e=(i===0?-1:i===nq-1?1:0)*wd*.28;
   for(const t of[-1,1]){const x=q[i][0]-dz*t*wd/2+dx*e,z=q[i][1]+dx*t*wd/2+dz*e;o.P.push(x,hd(q[i][0],q[i][1])===hs(q[i][0],q[i][1])?hs(x,z)+y:hd(q[i][0],q[i][1])+y,z);o.N.push(0,1,0);o.U.push((t+1)/2,s/vl[m])}
   if(i){const j=o.P.length/3-4;o.I.push(j,j+1,j+2,j+1,j+3,j+2)}}}
 const pr={f:-1,c:-1,b:-2,a:-3,t:-3};if(!MTR){for(const k in MT)MT[k]=new THREE.MeshLambertMaterial({map:MT[k],polygonOffset:true,polygonOffsetFactor:pr[k],polygonOffsetUnits:pr[k]*4,transparent:true,opacity:k==='f'?.82:.94,depthWrite:false});MTR=MT}
 for(const k in G)if(G[k].I.length){const m=dal(rcv(add(geo(G[k].P,G[k].N,G[k].U,G[k].I),MT[k[0]])),.55);m.renderOrder=-pr[k[0]]*.1}}
// przechodnie na chodnikach
function piesi(L,n){const R=L.filter(r=>(r[0]===5||r[0]===7||r[0]===1)&&r.length>5&&swieci(r[1]/10,r[2]/10)).map(r=>({c:0,p:r.slice(1).map(v=>v/10)}));if(!R.length)return;const nd={},key=(r,e)=>{const n=r.p.length;return e?Math.round(r.p[n-2])+','+Math.round(r.p[n-1]):Math.round(r.p[0])+','+Math.round(r.p[1])};R.forEach(r=>{(nd[key(r,0)]??=[]).push([r,1]);(nd[key(r,1)]??=[]).push([r,-1]);r.k=[key(r,0),key(r,1)]});
 const m=new THREE.InstancedMesh(sylwetka(),new THREE.MeshLambertMaterial({vertexColors:true}),n),l=[],cc=['#b3322e','#2d5f8a','#e6e2d6','#3b3f45','#4d7a4a','#d9a441','#7b4a7e','#c96f8c'];for(let i=0;i<n;i++){const r=R[rnd()*R.length|0],d=rnd()<.5?1:-1;l.push({r,d,i:d>0?0:r.p.length-2,t:rnd()*20,v:.9+rnd()*.7});m.setColorAt(i,new THREE.Color(cc[rnd()*cc.length|0]))}m.castShadow=true;m.frustumCulled=false;fleets.push([m,l,{nd,off:.5,y:.14}]);scene.add(m)}
async function roads(L,n){await ribbons(L);piesi(L,opt.jakosc==='niska'?120:700);L=L.filter(r=>r[0]<4);const carL=[];
 const roadL=L.map(r=>({c:r[0],p:r.slice(1).map(v=>v/10)}));const key=(r,e)=>{const n=r.p.length;return e?Math.round(r.p[n-2])+','+Math.round(r.p[n-1]):Math.round(r.p[0])+','+Math.round(r.p[1])};
 roadL.forEach(r=>{(nodes[key(r,0)]??=[]).push([r,1]);(nodes[key(r,1)]??=[]).push([r,-1]);r.k=[key(r,0),key(r,1)]});
 const main=roadL.filter(r=>r.c>1),P=[];
 for(const r of roadL){const st=r.c>1?34:46;let acc=0;for(let i=0;i+3<r.p.length;i+=2){const [a,b,c,d]=r.p.slice(i,i+4),l=Math.hypot(c-a,d-b)||1;while(acc<l){const x=a+(c-a)*acc/l-(d-b)/l*5,z=b+(d-b)*acc/l+(c-a)/l*5;if(swieci(x,z))P.push(x,hs(x,z)+7,z);acc+=st}acc-=l}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));const lamps=new THREE.Points(g,new THREE.PointsMaterial({map:glow,color:'#ffbe6a',size:20,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));lampsL.push(lamps);scene.add(lamps);
 {const G=new THREE.CylinderGeometry(.05,.09,7,6);G.translate(0,-3.5,0);const B={},c=new THREE.MeshLambertMaterial({color:'#6d747a'}),M=new THREE.Matrix4();for(let i=0;i<P.length;i+=3)(B[(P[i]/500|0)+'_'+(P[i+2]/500|0)]??=[]).push(P[i],P[i+1],P[i+2]);for(const k in B){const b=B[k],m=new THREE.InstancedMesh(G,c,b.length/3);for(let i=0;i<b.length;i+=3)m.setMatrixAt(i/3,M.makeTranslation(b[i],b[i+1],b[i+2]));m.castShadow=true;m.computeBoundingSphere();m.userData.f=[m.boundingSphere.center.x,m.boundingSphere.center.z,m.boundingSphere.radius];m.visible=false;slupy.push(m);scene.add(m)}}
 const body=(()=>{const P=[],N=[],C=[],I=[];const bx=(x0,x1,y0,y1,z0,z1,c,tp=0)=>{const g=new THREE.BoxGeometry(x1-x0,y1-y0,z1-z0).toNonIndexed();g.translate((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);const p=g.attributes.position;for(let i=0;i<p.count;i++){if(tp&&p.getY(i)>(y0+y1)/2){p.setX(i,p.getX(i)*.84);p.setZ(i,(p.getZ(i)-(z0+z1)/2)*.68+(z0+z1)/2)}I.push(P.length/3);P.push(p.getX(i),p.getY(i),p.getZ(i));C.push(...c)}};
  bx(-.9,.9,.32,.88,-2.1,2.1,[1,1,1]);bx(-.8,.8,.88,1.42,-1.5,.95,[.1,.13,.16],1);bx(-.62,.62,1.42,1.46,-1.1,.55,[1,1,1]);for(const x of[-.85,.85])for(const z of[-1.35,1.35])bx(x-.1,x+.1,0,.6,z-.3,z+.3,[.05,.05,.05]);return geo(P,null,null,I,C)})();const cars=new THREE.InstancedMesh(body,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.35,metalness:.1,envMapIntensity:.7}),n);cst(cars);cars.frustumCulled=false;const cc=['#d8d8d8','#22262b','#8f969c','#a81c22','#25508c','#e9e6dc','#50565b','#c9a227'];
 for(let i=0;i<n;i++){const r=main[rnd()*main.length|0];carL.push({r,d:rnd()<.5?1:-1,i:0,t:rnd()*30,v:9+rnd()*6});carL[i].i=carL[i].d>0?0:r.p.length-2;cars.setColorAt(i,new THREE.Color(cc[rnd()*cc.length|0]))}fleets.push([cars,carL]);scene.add(cars)}
const cm=new THREE.Matrix4(),cq=new THREE.Quaternion(),cu=new V3(0,1,0),cp=new V3(),cs=new V3(1,1,1);
function moveCars(dt){for(const [cars,carL,F] of fleets){if(F&&S.pos.y-hs(S.pos.x,S.pos.z)>120&&S.mode){cars.visible=false;continue}cars.visible=true;const nds=F?F.nd:nodes,of=F?F.off:1.7,yo=F?F.y:.24;carL.forEach((c,k)=>{c.t+=c.v*dt;let g=0;while(g++<6){const p=c.r.p,j=c.i+2*c.d;if(j<0||j>=p.length){const kk=c.r.k[c.d>0?1:0],o=nds[kk].filter(n=>n[0]!==c.r||nds[kk].length<2),n=o[Math.random()*o.length|0]||[c.r,-c.d];c.r=n[0];c.d=n[1];c.i=c.d>0?0:c.r.p.length-2;continue}
  const x=p[c.i],z=p[c.i+1],dx=p[j]-x,dz=p[j+1]-z,l=Math.hypot(dx,dz)||.01;if(c.t>l){c.t-=l;c.i=j;continue}
  const X=x+dx*c.t/l-dz/l*of,Z=z+dz*c.t/l+dx/l*of;cm.compose(cp.set(X,hd(X,Z)+yo,Z),cq.setFromAxisAngle(cu,Math.atan2(dx,dz)+(F?Math.PI:0)),cs);cars.setMatrixAt(k,cm);break}});cars.instanceMatrix.needsUpdate=true}}
const glow=canvasTex(64,64,(g)=>{const r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.2,'rgba(255,255,255,.7)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,64,64)},false);
let sock;
function objects(){
 const mark=scene.children.length;
 const L=c=>new THREE.MeshLambertMaterial({color:c}),cyl=(x,z,r1,r2,h,y,m)=>{const o=add(new THREE.CylinderGeometry(r1,r2,h,16),m);o.position.set(x,hs(x,z)+y+h/2,z);return o},ob=(x,z,r,h)=>{const p=[];for(let i=0;i<8;i++)p.push((x+Math.cos(i*.785)*r)*10,(z+Math.sin(i*.785)*r)*10);fillPoly(p,Math.min(254,h*4))};
 // wieża ciśnień
 cyl(-217,255,3.2,4,24,0,L('#d9d5cb'));cyl(-217,255,8.5,3.4,5,23,L('#cfcabd'));cyl(-217,255,8.5,8.5,6,28,L('#e4e0d5'));cyl(-217,255,.5,8.7,2,34,L('#7a4a3b'));ob(-217,255,8,36);
 // kominy
 for(const [x,z] of[[1380.8,-648.4],[1449.5,-2320.6]]){const h=45;for(let i=0;i<6;i++)cyl(x,z,2-i*.13-.13,2-i*.13,h/6,i*h/6,L(i%2?'#c9302c':'#eee9df'));ob(x,z,2.5,h)}
 // maszty
 for(const [x,z] of[[1872.4,-580.1],[1390.1,-2077.2],[-38.1,225.6],[71.8,379.9]]){const h=44;for(let i=0;i<8;i++)cyl(x,z,.7-i*.06,.76-i*.06,h/8,i*h/8,L(i%2?'#c9302c':'#eceae4'));ob(x,z,2,h)}
 // lotnisko trawiaste
 const P=[],U=[],N=[],I=[],n=40,sx=-pasDir.z*PAS.w/2,sz=pasDir.x*PAS.w/2;for(let i=0;i<=n;i++){const x=lerp(PAS.x0,PAS.x1,i/n),z=lerp(PAS.z0,PAS.z1,i/n);for(const s of[-1,1]){const X=x+sx*s,Z=z+sz*s;P.push(X,hs(X,Z)+.35,Z);U.push((s+1)/2,i/n);N.push(0,1,0)}if(i<n){const k=i*2;I.push(k,k+1,k+2,k+1,k+3,k+2)}}
 const t=canvasTex(128,1024,(g,w,h)=>{for(let i=0;i<32;i++){g.fillStyle=i%2?'#6f7f45':'#7b8b50';g.fillRect(0,i*32,w,32)}for(let i=0;i<7000;i++){g.fillStyle=`rgba(${40+Math.random()*60|0},70,20,.16)`;g.fillRect(Math.random()*w,Math.random()*h,2,3)}g.fillStyle='#f6f4ec';for(let i=0;i<16;i++){g.fillRect(3,i*64+20,5,24);g.fillRect(w-8,i*64+20,5,24)}for(const y of[30,h-70])for(let i=0;i<5;i++)g.fillRect(26+i*17,y,8,40)},false);
 add(geo(P,N,U,I),new THREE.MeshLambertMaterial({map:t,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}));
 const at=(f,s)=>[lerp(PAS.x0,PAS.x1,f)-pasDir.z*s,lerp(PAS.z0,PAS.z1,f)+pasDir.x*s];
 for(const [f,c] of[[.16,'#a63a2b'],[.24,'#4b6b7c']]){const [x,z]=at(f,-52),g=new THREE.Group();const h=new THREE.Mesh(new THREE.CylinderGeometry(10,10,22,18,1,false,0,Math.PI),new THREE.MeshLambertMaterial({color:c,side:THREE.DoubleSide}));h.rotation.set(0,0,Math.PI/2);h.scale.set(.75,1,1);g.add(h);const d=new THREE.Mesh(new THREE.BoxGeometry(.4,5.4,13),L('#2d3338'));d.position.set(11,2.7,0);g.add(d);g.position.set(x,hs(x,z)-.2,z);g.rotation.y=pasHdg;scene.add(g);ob(x,z,10,7)}
 {const [x,z]=at(.06,-34),y=hs(x,z);const m=add(new THREE.CylinderGeometry(.08,.1,7,6),L('#eee'));m.position.set(x,y+3.5,z);sock=new THREE.Group();const cn=[];for(let i=0;i<5;i++){const o=new THREE.Mesh(new THREE.CylinderGeometry(.55-i*.07,.62-i*.07,.8,10,1,true),new THREE.MeshLambertMaterial({color:i%2?'#fff':'#d8202a',side:THREE.DoubleSide}));o.rotation.z=-Math.PI/2;o.position.x=.4+i*.8;sock.add(o)}sock.position.set(x,y+6.8,z);scene.add(sock)}
 scene.children.slice(mark).forEach(o=>o.traverse(q=>{if(q.isMesh){q.receiveShadow=true;q.castShadow=!q.material.polygonOffset}}));
}

const WYS=[];
// tablica z logo studia przy pasach
function tablica(x,z,a,w,nad){const h=w/1.5,y=hs(x,z),t=new THREE.TextureLoader().load('data/logo.webp');t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;const g=new THREE.Group(),st=new THREE.MeshLambertMaterial({color:'#39444b'}),B=(a,b,c,x,y,z,m=st)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(a,b,c),m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;g.add(o)};B(w*1.03,h*1.045,w*.02,0,nad+h/2,-w*.012);for(const s of[-1,1])B(w*.025,nad+1,w*.025,s*w*.32,nad/2-.5,-w*.012);const o=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t}));o.position.set(0,nad+h/2,w*.004);g.add(o);g.position.set(x,y,z);g.rotation.y=a;scene.add(g);
 const c=Math.cos(a),n=Math.sin(a),q=[];for(const [u,v]of[[-w/2,-1],[w/2,-1],[w/2,1],[-w/2,1]])q.push((x+u*c+v*n)*10,(z-u*n+v*c)*10);fillPoly(q,Math.round((nad+h)*4))}
// ---------- lotnisko dla A380 ----------
let PDL=null;
function lotnisko(){const mk=c=>new THREE.MeshLambertMaterial({color:c}),yy=(x,z)=>hs(x,z)+.4,M=m=>{m.side=THREE.DoubleSide;m.polygonOffset=true;m.polygonOffsetFactor=-3;m.polygonOffsetUnits=-3;return m};
 const pas=(s0,s1,b0,b1,m,ns,nb,uv)=>{const P=[],U=[],N=[],I=[];for(let i=0;i<=ns;i++)for(let j=0;j<=nb;j++){const s=lerp(s0,s1,i/ns),b=lerp(b0,b1,j/nb),[x,z]=pdAt(s,b);P.push(x,yy(x,z)+(uv?.06:0),z);N.push(0,1,0);U.push(uv?j/nb:b/40,uv?i/ns:s/40);if(i&&j){const k=i*(nb+1)+j,c=nb+1;I.push(k-c-1,k-c,k-1,k-c,k,k-1)}}const o=add(geo(P,N,U,I),m);o.receiveShadow=true;return o};
 const beton=canvasTex(256,256,(g,w,h)=>{g.fillStyle='#8d9092';g.fillRect(0,0,w,h);for(let i=0;i<2600;i++){g.fillStyle=`rgba(${Math.random()<.5?30:220},${Math.random()<.5?30:220},${Math.random()<.5?30:210},.05)`;g.fillRect(Math.random()*w,Math.random()*h,3,3)}g.strokeStyle='rgba(40,44,46,.4)';g.lineWidth=1.5;for(let i=0;i<=4;i++){g.strokeRect(i*64,0,0,h);g.strokeRect(0,i*64,w,0)}});beton.wrapS=beton.wrapT=THREE.RepeatWrapping;
 const mb=M(new THREE.MeshLambertMaterial({map:beton}));pas(-60,pdL+60,-38,38,M(mk('#77797a')),130,4);pas(1000,1400,75,235,mb,20,8);for(const s of[1040,1360])pas(s-15,s+15,28,80,mb,2,4);pas(120,2480,75,98,mb,110,1);for(const s of[132,2468])pas(s-12,s+12,28,80,mb,2,4);
 const t=canvasTex(512,4096,(g,w,h)=>{const m=h/pdL,q=w/60;g.fillStyle='#4a4d50';g.fillRect(0,0,w,h);for(let i=0;i<9000;i++){g.fillStyle=`rgba(${Math.random()<.5?0:200},${Math.random()<.5?0:200},${Math.random()<.5?0:200},.05)`;g.fillRect(Math.random()*w,Math.random()*h,4,5)}g.fillStyle='rgba(18,18,20,.35)';for(const y of[h*.1,h*.9-190]){g.fillRect(w/2-11*q,y,7*q,190);g.fillRect(w/2+4*q,y,7*q,190)}g.fillStyle='#f3f2ec';g.fillRect(1.5*q,0,.9*q,h);g.fillRect(w-2.4*q,0,.9*q,h);for(let s=150;s<pdL-150;s+=60)g.fillRect(w/2-.45*q,s*m,.9*q,30*m);for(const e of[0,1]){g.save();if(e){g.translate(w,h);g.rotate(Math.PI)}for(let i=0;i<16;i++){const x=4+i*1.9+(i>7?22:0);g.fillRect(x*q,8*m,1.1*q,34*m)}for(const x of[9,41])g.fillRect(x*q,330*m,10*q,50*m);for(const [d,k]of[[180,3],[500,2],[640,1]])for(let i=0;i<k;i++)for(const s of[-1,1])g.fillRect(w/2+s*(10+i*3)*q-q,d*m,2*q,24*m);g.save();g.translate(w/2,72*m);g.scale(1,m/q*2.2);g.scale(1,-1);g.font=`800 ${11*q}px Arial`;g.textAlign='center';g.textBaseline='middle';g.fillText(e?'20':'02',0,0);g.restore();g.restore()}},false);t.anisotropy=16;pas(0,pdL,-30,30,M(new THREE.MeshLambertMaterial({map:t})),130,2,true);
 // światła pasa
 {const P=[],C=[];const L=(s,b,c,h=.5)=>{const [x,z]=pdAt(s,b);P.push(x,yy(x,z)+h,z);C.push(...c)};for(let s=0;s<=pdL;s+=50)for(const b of[-31.5,31.5])L(s,b,s>pdL-600?[1,.72,.2]:[1,.95,.8]);for(let b=-28;b<=28;b+=4){L(-2,b,[.2,1,.4]);L(pdL+2,b,[1,.15,.15])}for(let s=40;s<600;s+=30){L(-s,0,[1,.96,.85],2);if(s===310||s===280)for(let b=-15;b<=15;b+=5)L(-s,b,[1,.96,.85],2)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));const o=new THREE.Points(g,PDL=new THREE.PointsMaterial({size:9*Math.min(2,devicePixelRatio),fog:false,sizeAttenuation:false,map:glow,vertexColors:true,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));o.renderOrder=4;scene.add(o)}
 // terminal, rękawy i wieża
 const bryla=(s,b,l,g,h,m,y0=0)=>{const [x,z]=pdAt(s,b),o=cst2(new THREE.BoxGeometry(g,h,l),m);o.position.set(x,hs(x,z)+h/2+y0-.5,z);o.rotation.y=pdHdg;return o},szklo=new THREE.MeshStandardMaterial({color:'#5f8fa6',roughness:.12,metalness:.6,envMapIntensity:1.1}),bi=mk('#e9eae6'),sz=mk('#8f979b'),czw=mk('#c4161c');
 bryla(1200,275,230,38,13,szklo);bryla(1200,275,238,46,1.6,bi,13);bryla(1200,275,232,40,2.2,sz);for(let i=0;i<14;i++)bryla(1093+i*16.5,255.8,1,.8,13,bi);for(const s of[1130,1200,1270]){bryla(s,243,5,30,3.6,bi,5);bryla(s,230,3,3,7,sz);const q=[];for(const [a,c]of[[-3,227],[3,227],[3,257],[-3,257]]){const [x,z]=pdAt(s+a,c);q.push(x*10,z*10)}fillPoly(q,32)}
 {const q=[];for(const [a,c]of[[-119,252],[119,252],[119,298],[-119,298]]){const [x,z]=pdAt(1200+a,c);q.push(x*10,z*10)}fillPoly(q,60)}
 const nap=canvasTex(1024,128,(g,w,h)=>{g.fillStyle='#c4161c';g.fillRect(0,0,w,h);g.fillStyle='#fff';g.font='800 92px Arial';g.textAlign='center';g.textBaseline='middle';g.fillText('TARNOBRZEG TBG',w/2,h/2+6)},false);{const [x,z]=pdAt(1200,251.4),o=cst2(new THREE.PlaneGeometry(56,7),new THREE.MeshBasicMaterial({map:nap,side:THREE.FrontSide}));o.position.set(x,hs(x,z)+18.5,z);o.rotation.y=pdHdg-Math.PI/2;o.updateMatrixWorld()}
 {const [x,z]=pdAt(1390,268),y=hs(x,z),c=(a,b,h,Y,m)=>{const o=cst2(new THREE.CylinderGeometry(a,b,h,20),m);o.position.set(x,y+Y+h/2,z)};c(2.6,3.4,32,0,bi);c(6.2,4.2,2,32,bi);c(6.8,5.8,4,34,szklo);c(7.2,7.2,.8,38,bi);c(.15,.2,8,38.8,czw);WYS.push([x,z,7,44]);for(let a=0;a<4;a++){const q=[];for(const [u,v]of[[-3,-3],[3,-3],[3,3],[-3,3]])q.push((x+u)*10,(z+v)*10);fillPoly(q,170);break}}
 // cysterny i schodki
 for(const [s,b,m]of[[1165,215,czw],[1235,212,bi],[1300,205,mk('#e0a92a')]]){bryla(s,b,9,2.6,2.6,m,1);bryla(s-6,b,2.6,2.5,2.4,bi,.8)}}
function objects2(L){const mk=c=>new THREE.MeshLambertMaterial({color:c}),cR=mk('#c9302c'),cW=mk('#eee9df'),cG=mk('#d5d0c5'),cyl=(x,z,r1,r2,h,y,m)=>{const o=cst2(new THREE.CylinderGeometry(r1,r2,h,18),m);o.position.set(x,hs(x,z)+y+h/2,z)};
 for(const [t,x,z,h] of L){if(t==='w'){const r=h*.17;cyl(x,z,r*.45,r*.55,h*.7,0,cG);cyl(x,z,r,r*.45,h*.14,h*.6,cG);cyl(x,z,r,r,h*.18,h*.74,cW);cyl(x,z,.4,r,h*.08,h*.92,cR);WYS.push([x,z,r,h]);continue}
  const k=t==='c',r=k?1.2+h*.03:.8,n=k?Math.round(h/12):8,w=i=>r*(1-.4*i/n);for(let i=0;i<n;i++)cyl(x,z,w(i+1),w(i),h/n,i*h/n,k?(i>n*.55&&(n-i)%2?cR:h>60?cG:cW):i%2?cR:cW);WYS.push([x,z,r+.5,h])}}

// ---------- droga i Stalowa Wola: doczytywane po starcie ----------
let EXT=false,extP=null,TRA=[],mapE=null,extT='',extPr=0;
const postep=(p,t)=>{extPr=p;extT=t;if(!$('lad').hidden)prog(p,t)};
function dolacz(){return extP??=(async()=>{const lo=opt.jakosc==='niska',names=[];for(let i=0;i<5;i++)names.push('k'+i+'0','k'+i+'1');for(const c of['sb','sc'])for(const q of['00','10','01','11'])names.push(c+q);let n=0;const all=names.length+7,kr=v=>{postep(Math.round(++n/all*60),'Wczytuję drogę i Stalową Wolę…');return v};
 const J=async f=>{const r=await fetch(`data/${f}.json`);if(!r.ok)throw Error(f);return kr(await r.json())},I=async(f,m)=>{const r=await fetch('data/'+f);if(!r.ok)throw Error(f);return kr(await createImageBitmap(await r.blob(),{colorSpaceConversion:'none',premultiplyAlpha:'none',...(m?{resizeWidth:m,resizeHeight:m,resizeQuality:'high'}:{})}))};
 const [bud,wod,dro,drz,ob,tra,ter]=await Promise.all([J('budynki2'),J('woda2'),J('drogi2'),J('drzewa2'),J('obiekty2'),J('trasa'),I('teren2.png')]);const im=[];for(let i=0;i<names.length;i+=3)im.push(...await Promise.all(names.slice(i,i+3).map(f=>I(f+'.webp',lo?1024:0))));
 {const c=document.createElement('canvas');c.width=1792;c.height=512;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(ter,0,0);const d=g.getImageData(0,0,1792,512).data;for(let j=0;j<512;j++)for(let i=0;i<1792;i++){const k=(j*1792+i)*4;dtm[j*DW+512+i]=(d[k]*256+d[k+1])/50}}
 mapE=document.createElement('canvas');mapE.width=2688;mapE.height=768;{const g=mapE.getContext('2d');names.forEach((f,i)=>{const j=+f.at(-1),c=f[0]==='k'?+f[1]:f[1]==='b'?5+ +f[2]:-1;if(c>=0)g.drawImage(im[i],c*384,j*384,384,384)})}
 for(let i=0;i<names.length;i++){texs[names[i]]=mkTex(im[i]);renderer.initTexture(texs[names[i]]);await new Promise(r=>setTimeout(r,16))}
 rasE=new Uint8Array(NB*NE);DX=DW;for(const w of wod)fillPoly(w[1],255);postep(64,'Rzeźbię teren…');await terrain(true);XR=XE;okolica();water(wod);postep(72,'Buduję drogi…');await roads(dro,lo?90:380);postep(80,'Stawiam Stalową Wolę…');await buildings(bud);postep(92,'Sadzę puszczę…');await trees(drz,true);objects2(ob);
 TRA=tra;linie.e=trasaLinia(tra);EXT=true;setPora(opt.pora);postep(100,'');if(!S.mode)menu()})().catch(e=>{extP=null;throw e})}
let mapN=null,norP=null,TRN=[],linie={};
// ratusz i Brama Opatowska
function zabytki(){const mt=c=>new THREE.MeshLambertMaterial({color:c}),ce=mt('#8d6250'),jas=mt('#eee2c8'),bl=mt('#4d6b5c'),da=mt('#7a4334'),b=(x,z,a,w,h,d,y0,m)=>{const o=cst2(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y0+h/2,z);o.rotation.y=a;return o},att=(x,z,a,w,d,y,m)=>{const c=Math.cos(a),s=Math.sin(a);for(const [L,k,q] of[[w,d/2,0],[d,w/2,1]]){const n=Math.round(L/2.2);for(let i=0;i<=n;i++)for(const t of[-1,1]){const u=q?t*k:-L/2+L*i/n,v=q?-L/2+L*i/n:t*k;b(x+u*c+v*s,z-u*s+v*c,a,.9,1.5,.9,y,m)}}},stoz=(x,z,r,h,y,m,n=8)=>{const o=cst2(new THREE.ConeGeometry(r,h,n),m);o.position.set(x,y+h/2,z);return o};
 {const [x,z,a,w,d]=[5292.87,-12432.49,-1.68,34.72,13.58],y=hs(x,z);b(x,z,a,w+.3,13.4,d+.3,y,ce);att(x,z,a,w,d,y+13.4,jas);const c=Math.cos(a),s=Math.sin(a),u=-w/2+2.6,v=d/2+1.6,X=x+u*c+v*s,Z=z-u*s+v*c;b(X,Z,a,4.6,24,4.6,y,jas);stoz(X,Z,3.1,2.4,y+24,bl);const l=cst2(new THREE.CylinderGeometry(1.1,1.1,2.4,8),jas);l.position.set(X,y+27,Z);stoz(X,Z,1.5,4.5,y+28.2,bl);WYS.push([X,Z,2.6,32])}
 {const [x,z,a,w,d]=[5297.33,-12670.49,2.92,9.02,6.99],y=hs(x,z);b(x,z,a,w+.3,27,d+.3,y,ce);att(x,z,a,w,d,y+27,jas);b(x,z,a,3.4,5,d+.7,y,mt('#2b211c'))}}
function mosty(L){const P=[],N=[],C=[],I=[],q=(a,b,c,d,n,k)=>{const i=P.length/3;for(const v of[a,b,c,d]){P.push(...v);N.push(...n);C.push(k,k,k*.97)}I.push(i,i+1,i+2,i,i+2,i+3)};
 for(const [w,...p] of L){const pt=[];for(let i=0;i<p.length;i+=3)pt.push([p[i]/10,p[i+1]/10,p[i+2]/10]);for(let e=0;e<2;e++){pt.reverse();const a=pt[0],b=pt[1],l=Math.hypot(a[0]-b[0],a[1]-b[1])||1,dx=(a[0]-b[0])/l,dz=(a[1]-b[1])/l,H=t=>hs(a[0]+dx*t,a[1]+dz*t)+.1;for(const t of[8,16,24,32])a[2]=Math.max(a[2],Math.min(H(t)+.2,a[2]+4));let t=4;while(t<130&&Math.abs(a[2]-H(t))/t>.08)t+=2;pt.unshift([a[0]+dx*t,a[1]+dz*t,H(t)])}const xs=pt.map(v=>v[0]),zs=pt.map(v=>v[1]);MOSTY.push({p:pt,w,x0:Math.min(...xs)-w,x1:Math.max(...xs)+w,z0:Math.min(...zs)-w,z1:Math.max(...zs)+w});let s=20;
  for(let i=1;i<pt.length;i++){const a=pt[i-1],b=pt[i],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,dx=(b[0]-a[0])/l,dz=(b[1]-a[1])/l,o=w/2,e=(v,t,y)=>[v[0]-dz*t*o,v[2]+y,v[1]+dx*t*o];
   q(e(a,-1,0),e(a,1,0),e(b,1,0),e(b,-1,0),[0,1,0],.62);q(e(a,1,-1.5),e(a,-1,-1.5),e(b,-1,-1.5),e(b,1,-1.5),[0,-1,0],.4);
   for(const t of[-1,1]){const n=[-dz*t,0,dx*t];q(e(a,t,-1.5),e(b,t,-1.5),e(b,t,.05),e(a,t,.05),n,.72);for(const y of[.55,1.05])q(e(a,t*.98,y),e(b,t*.98,y),e(b,t*.98,y+.09),e(a,t*.98,y+.09),n,.85)}
   for(;s<l;s+=42){const x=a[0]+dx*s,z=a[1]+dz*s,y=lerp(a[2],b[2],s/l)-1.5,g=hs(x,z)-3;if(y-g>5)for(const [u,v,f] of[[-1,0,0],[1,0,0],[0,-1,1],[0,1,1]]){const m=o*.72,h=1.1,X=(p,k)=>[x+dx*p-dz*k,0,z+dz*p+dx*k],A=f?X(-h,v*m):X(u*h,-m),B=f?X(h,v*m):X(u*h,m),n=f?[-dz*v,0,dx*v]:[dx*u,0,dz*u];A[1]=B[1]=g;q(A,B,[B[0],y,B[2]],[A[0],y,A[2]],n,.6)}}s-=l}}
 if(P.length)cst(add(geo(P,N,null,I,C),new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide})))}
function dolaczN(){return norP??=(async()=>{const lo=opt.jakosc==='niska',names=[];for(let j=0;j<4;j++)for(let i=0;i<3;i++)names.push('n'+i+j);names.push('nc00','nc10','nc01','nc11','ns');let n=0;const all=names.length+7,kr=v=>{postep(Math.round(++n/all*60),'Wczytuję Sandomierz i okolice…');return v};
 const J=async f=>{const r=await fetch(`data/${f}.json`);if(!r.ok)throw Error(f);return kr(await r.json())},I=async(f,m)=>{const r=await fetch('data/'+f);if(!r.ok)throw Error(f);return kr(await createImageBitmap(await r.blob(),{colorSpaceConversion:'none',premultiplyAlpha:'none',...(m?{resizeWidth:m,resizeHeight:m,resizeQuality:'high'}:{})}))};
 const [bud,wod,dro,drz,ob,tra,ter]=await Promise.all([J('budynki3'),J('woda3'),J('drogi3'),J('drzewa3'),J('obiekty3'),J('trasa3'),I('teren3.png')]);const im=[];for(let i=0;i<names.length;i+=3)im.push(...await Promise.all(names.slice(i,i+3).map(f=>I(f+'.webp',lo?1024:0))));
 const H=new Float32Array(NDW*NDH);{const c=document.createElement('canvas');c.width=NDW;c.height=NDH;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(ter,0,0);const d=g.getImageData(0,0,NDW,NDH).data;for(let i=0;i<NDW*NDH;i++)H[i]=(d[i*4]*256+d[i*4+1])/50}
 mapN=document.createElement('canvas');mapN.width=1152;mapN.height=1536;{const g=mapN.getContext('2d');for(let i=0;i<12;i++)g.drawImage(im[i],(i%3)*384,(i/3|0)*384,384,384)}
 for(let i=0;i<names.length;i++){texs[names[i]]=mkTex(im[i]);renderer.initTexture(texs[names[i]]);await new Promise(r=>setTimeout(r,16))}
 rasN=new Uint8Array(RNW*RNH);dtmN=H;for(const w of wod)fillPoly(w[1],255);koryto(H,NDW,1024,NX0,NZ0,rasAt);for(let i=0;i<NDW;i++)if(i+128<DX)H[1024*NDW+i]=2*dtm[i+128]-H[1023*NDW+i];postep(64,'Rzeźbię skarpę nad Wisłą…');await terrain('n');okolica();water(wod);mosty(ob.mosty);postep(72,'Buduję drogi…');await roads(dro,lo?90:380);postep(80,'Stawiam Sandomierz…');await buildings(bud);postep(92,'Sadzę sady…');await trees(drz,true);objects2(ob.wieze);zabytki();
 TRN=tra;linie.n=trasaLinia(tra);NOR=true;setPora(opt.pora);postep(100,'');if(!S.mode)menu()})().catch(e=>{norP=null;throw e})}
// miasta startowe: środek, kurs i miejsce spaceru
const MIASTA={tarnobrzeg:{n:'Tarnobrzeg',dop:'Tarnobrzega',ok:()=>true},stalowa:{n:'Stalowa Wola',dop:'Stalowej Woli',ok:()=>EXT,wcz:()=>dolacz(),sp:{x:25300,z:-180,a:-Math.PI/2,h:130},sr:[27450,-450],pi:[27700,-40]},sandomierz:{n:'Sandomierz',dop:'Sandomierza',ok:()=>NOR,wcz:()=>dolaczN(),sp:{x:7000,z:-10800,a:.81,h:150},sr:[5300,-12400],pi:[5335,-12420]}};
const MI=()=>MIASTA[mia()]||MIASTA.tarnobrzeg,obce=()=>mia()!=='tarnobrzeg'&&MI().ok(),cel2=()=>mia()==='tarnobrzeg'?MIASTA[lodz()?'sandomierz':opt.dokad]||MIASTA.stalowa:MIASTA.tarnobrzeg,pnTr=()=>lodz()||opt.miasto==='sandomierz'||opt.miasto==='tarnobrzeg'&&opt.dokad==='sandomierz';
const kluczTr=()=>rekord('trasa')+(opt.miasto==='sandomierz'?'.m':opt.miasto==='stalowa'?'.t':pnTr()?'.n':'.s');
let linia=null;function trasaLinia(TRA){const P=[],N=[],I=[],q=[];for(let i=0;i+1<TRA.length;i++){const [a,b]=TRA[i],[c,d]=TRA[i+1],n=Math.max(1,Math.ceil(Math.hypot(c-a,d-b)/9));for(let j=0;j<n;j++)q.push([lerp(a,c,j/n),lerp(b,d,j/n)])}
 q.forEach(([x,z],i)=>{const a=q[Math.max(0,i-1)],b=q[Math.min(q.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,dx=(b[0]-a[0])/l,dz=(b[1]-a[1])/l;for(const t of[-1,1]){const X=x-dz*t*2.2,Z=z+dx*t*2.2;P.push(X,hd(X,Z)+.7,Z);N.push(0,1,0)}if(i){const k=i*2-2;I.push(k,k+1,k+2,k+1,k+3,k+2)}});
 const o=add(geo(P,N,null,I),new THREE.MeshBasicMaterial({color:'#ff2a33',transparent:true,opacity:.6,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-6,polygonOffsetUnits:-24}));o.renderOrder=3;o.visible=false;return o}

// ---------- niebo i chmury ----------
const PORY={dzien:{top:'#2a78c4',mid:'#8cc3e8',hor:'#d5e6ec',fog:'#c3d9e4',sun:'#fff3da',si:4.1,hs:'#c4dcf7',hg:'#9a9278',hi:1.55,el:34,az:150,cl:'#ffffff',cs:'#b9c9d6',win:0,far:11000,ex:1},
 zachod:{top:'#33508c',mid:'#e59a72',hor:'#ffcb82',fog:'#e6ae85',sun:'#ff9c52',si:4.2,hs:'#b9a7cc',hg:'#6d5a48',hi:1.15,el:9,az:250,cl:'#ffd9b5',cs:'#9d7f95',win:.55,far:9500,ex:1},
 noc:{top:'#050b1e',mid:'#0f2142',hor:'#28406a',fog:'#14233f',sun:'#9fb8ff',si:.8,hs:'#4a659c',hg:'#1b2130',hi:.62,el:38,az:120,cl:'#33456b',cs:'#121c34',win:1.25,far:9000,ex:1.1}};
let clouds,cloudU;const smokeN=520;let smoke,smokeI=0,smokeD=[];
const puffT=canvasTex(128,128,(g)=>{sd=9;for(let i=0;i<60;i++){const a=rnd()*TAU,r=Math.sqrt(rnd())*38,x=64+Math.cos(a)*r,y=66+Math.sin(a)*r*.8,s=7+rnd()*17,q=g.createRadialGradient(x,y,0,x,y,s);q.addColorStop(0,'rgba(255,255,255,.34)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,128,128)}},false);
const bbMat=(U)=>new THREE.ShaderMaterial({uniforms:{bl:{value:new THREE.Vector2(4,60)},...U},transparent:true,depthWrite:false,vertexShader:`attribute vec4 a;attribute vec4 c;varying vec2 u;varying vec4 vc;varying float d;
 void main(){u=uv;vc=c;vec4 m=viewMatrix*vec4(a.xyz,1.);d=-m.z;m.xy+=position.xy*a.w;gl_Position=projectionMatrix*m;}`,fragmentShader:`uniform sampler2D t;uniform vec3 lo,hi,fog;uniform float far;uniform vec2 bl;varying vec2 u;varying vec4 vc;varying float d;
 void main(){float a=texture2D(t,u).a*vc.a;if(a<.004)discard;vec3 q=vc.rgb*mix(lo,hi,smoothstep(.1,.85,u.y));float f=smoothstep(far*.3,far*1.25,d);gl_FragColor=vec4(mix(q,fog,f*.8),a*(1.-f*.35)*smoothstep(bl.x,bl.y,d));
 #include <colorspace_fragment>
 }`});
const bbGeo=n=>{const g=new THREE.InstancedBufferGeometry(),p=new THREE.PlaneGeometry(1,1);g.index=p.index;g.setAttribute('position',p.attributes.position);g.setAttribute('uv',p.attributes.uv);g.setAttribute('a',new THREE.InstancedBufferAttribute(new Float32Array(n*4),4));g.setAttribute('c',new THREE.InstancedBufferAttribute(new Float32Array(n*4).fill(1),4));g.instanceCount=n;return g};
function skyInit(){
 sky=new THREE.Mesh(new THREE.SphereGeometry(20000,32,20),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:{top:{value:new THREE.Color()},mid:{value:new THREE.Color()},hor:{value:new THREE.Color()},sc:{value:new THREE.Color()},sd:{value:new V3()},st:{value:0}},
 vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`uniform vec3 top,mid,hor,sc,sd;uniform float st;varying vec3 v;float h(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}
 void main(){vec3 d=normalize(v);float y=max(d.y,0.);vec3 c=mix(hor,mid,smoothstep(0.,.16,y));c=mix(c,top,smoothstep(.1,.75,y));float s=max(dot(d,sd),0.);c+=sc*(smoothstep(.9994,.9998,s)*3.+pow(s,420.)*.7+pow(s,14.)*.16);
 if(st>0.){vec3 g=floor(d*210.);float r=h(g);c+=st*step(.9965,r)*smoothstep(.05,.3,d.y)*(.4+.6*h(g+3.))*(1.-smoothstep(.1,.45,length(fract(d*210.)-.5)));}
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`}));sky.renderOrder=-10;sky.frustumCulled=false;scene.add(sky);
 sun=new THREE.DirectionalLight();hemi=new THREE.HemisphereLight();scene.add(sun,hemi);scene.fog=new THREE.Fog('#fff',1500,11000);
 cloudU={t:{value:puffT},lo:{value:new THREE.Color()},hi:{value:new THREE.Color()},fog:{value:new THREE.Color()},far:{value:9000}};sd=42;
 const cl=[];for(let i=0;i<52;i++){const x=(rnd()-.5)*15000,z=(rnd()-.5)*15000,y=620+rnd()*420,s=110+rnd()*210,n=opt.jakosc==='niska'?7:18;for(let k=0;k<n;k++){const a=rnd()*TAU,q=Math.sqrt(rnd());cl.push([x+Math.cos(a)*q*s*1.5,y+(1-q)*s*(.15+rnd()*.5),z+Math.sin(a)*q*s*1.1,s*(.55+(1-q)*.8+rnd()*.25),x,z])}}
 clouds=add(bbGeo(cl.length),bbMat(cloudU));clouds.frustumCulled=false;clouds.renderOrder=5;clouds.userData=cl;cl.forEach((c,i)=>{clouds.geometry.attributes.a.setXYZW(i,...c.slice(0,4));clouds.geometry.attributes.c.setW(i,.8)});
 smoke=add(bbGeo(smokeN),bbMat({...cloudU,lo:{value:new THREE.Color('#ddd')},hi:{value:new THREE.Color('#fff')}}));smoke.frustumCulled=false;smoke.renderOrder=6;for(let i=0;i<smokeN;i++){smokeD.push({l:0});smoke.geometry.attributes.c.setW(i,0)}
}
let sortT=0;function sortClouds(){const c=camera.position,A=clouds.geometry.attributes.a,l=clouds.userData;for(const q of l){q[6]=q[0]+Math.round((c.x-q[4])/15000)*15000;q[7]=q[2]+Math.round((c.z-q[5])/15000)*15000;q[8]=(q[6]-c.x)**2+(q[7]-c.z)**2}l.sort((a,b)=>b[8]-a[8]);l.forEach((q,i)=>A.setXYZW(i,q[6],q[1],q[7],q[3]));A.needsUpdate=true}
function setPora(k){const p=PORY[k],u=sky.material.uniforms;for(const n of['top','mid','hor'])u[n].value.set(p[n]);u.sc.value.set(p.sun).multiplyScalar(k==='noc'?.5:1);u.st.value=k==='noc'?1:0;
 u.sd.value.setFromSphericalCoords(1,(90-p.el)*D2R,-p.az*D2R+Math.PI);sun.color.set(p.sun);sun.intensity=p.si;sunD.copy(u.sd.value);sun.position.copy(sunD).multiplyScalar(1000);if(bloom)bloom.strength=k==='noc'?.75:k==='zachod'?.42:.16;if(grade)grade.uniforms.k.value.set(k==='zachod'?1.05:1.01,1,k==='zachod'?.95:.985);hemi.color.set(p.hs);hemi.groundColor.set(p.hg);hemi.intensity=p.hi;
 scene.fog.color.set(p.fog);scene.fog.near=k==='dzien'?1800:900;scene.fog.far=p.far;cloudU.hi.value.set(p.cl);cloudU.lo.value.set(p.cs);cloudU.fog.value.set(p.fog);cloudU.far.value=p.far;
 wallMat.emissive.set('#fff');wallMat.emissiveIntensity=p.win;if(PDL){PDL.opacity=k==='dzien'?.6:.5;PDL.size=(k==='dzien'?9:8)*Math.min(2,devicePixelRatio)}for(const l of lampsL){l.visible=p.win>.3;l.material.opacity=k==='noc'?1:.55}renderer.toneMappingExposure=p.ex;for(const l of navL)l.visible=k!=='dzien';
 const s=new THREE.Scene(),c=sky.clone();s.add(c);const pm=new THREE.PMREMGenerator(renderer);envRT?.dispose();envRT=pm.fromScene(s,0,1,30000);scene.environment=envRT.texture;pm.dispose()}

// ---------- samolot ----------
let plane,prop,disc,parts={},navL=[],blob;
function buildPlane(){
 plane=new THREE.Group();const S=(c,r=.55,m=0)=>new THREE.MeshPhysicalMaterial({color:c,roughness:r,metalness:m,envMapIntensity:.45,clearcoat:r<.5&&!m?.3:0,clearcoatRoughness:.15}),red=S('#c4161c',.38),wood=S('#7a4a24',.5),steel=S('#9aa3a8',.3,.8),dark=S('#23282c',.6),leather=S('#5b3420',.8);
 const wt=canvasTex(1024,192,(g,w,h)=>{g.fillStyle='#f4efe2';g.fillRect(0,0,w,h);g.fillStyle='#c4161c';g.fillRect(0,0,150,h);g.fillRect(w-150,0,150,h);g.fillStyle='rgba(60,40,20,.13)';for(let i=0;i<w;i+=32)g.fillRect(i,0,2,h);g.fillStyle='rgba(255,255,255,.35)';for(let i=16;i<w;i+=32)g.fillRect(i,0,6,h);g.fillStyle='rgba(60,40,20,.25)';g.fillRect(0,h*.72,w,3);g.fillStyle='#1d2a33';g.font='800 92px Saira,sans-serif';g.textAlign='center';g.fillText('SP',290,128);g.fillText('PMM',745,128)},false);
 const wing=(sp,ch)=>{const s=new THREE.Shape();const h=.075;s.moveTo(-ch/2,0);s.bezierCurveTo(-ch/2,h*1.5,-ch*.2,h*1.7,0,h*1.25);s.lineTo(ch/2,.0);s.lineTo(0,-h*.35);s.quadraticCurveTo(-ch/2,-h*.6,-ch/2,0);const g=new THREE.ExtrudeGeometry(s,{depth:sp,bevelEnabled:false,steps:14,curveSegments:8});g.translate(0,0,-sp/2);const p=g.attributes.position,u=g.attributes.uv;
  for(let i=0;i<p.count;i++){const x=p.getZ(i),z=p.getX(i),y=p.getY(i),e=Math.abs(x)/(sp/2),k=e>.86?Math.sqrt(1-((e-.86)/.14)**2*.75):1;u.setXY(i,.5-x/sp,.5-z/ch);p.setXYZ(i,-x,y+e*.13,z*k)}g.computeVertexNormals();return new THREE.Mesh(g,new THREE.MeshStandardMaterial({map:wt,roughness:.62,side:THREE.DoubleSide,envMapIntensity:.5}))};
 const M=(g,m,x=0,y=0,z=0,rx=0,ry=0,rz=0,p=plane)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);p.add(o);return o};
 // kadłub
 const pr=[[0,-3.02],[.3,-2.98],[.5,-2.8],[.56,-2.45],[.56,-1.6],[.53,-.4],[.47,.6],[.34,1.9],[.2,3.1],[.08,3.7],[0,3.72]].map(([r,z])=>new THREE.Vector2(r,z));const f=new THREE.LatheGeometry(pr,18);f.rotateX(Math.PI/2);f.scale(1,1.12,1);M(f,red);
 M(new THREE.CylinderGeometry(.6,.6,.62,20,1,true),S('#f4efe2',.4),0,0,-2.45,Math.PI/2);M(new THREE.CircleGeometry(.5,20),dark,0,0,-2.99,0,Math.PI);
 for(let i=0;i<9;i++){const a=i/9*TAU;M(new THREE.CylinderGeometry(.075,.075,.34,6),steel,Math.cos(a)*.4,Math.sin(a)*.4,-2.96,0,0,a-Math.PI/2)}
 M(new THREE.CylinderGeometry(.045,.045,1.5,6),steel,.45,-.42,-1.9,Math.PI/2-.12);
 // skrzydła i zastrzały
 const uw=wing(9.4,1.45);uw.position.set(0,1.32,-1.25);plane.add(uw);const lw=wing(8.4,1.35);lw.position.set(0,-.36,-.95);plane.add(lw);
 const rod=(a,b,r,m)=>{const A=new V3(...a),B=new V3(...b),o=new THREE.Mesh(new THREE.CylinderGeometry(r,r,A.distanceTo(B),5),m);o.position.copy(A).add(B).multiplyScalar(.5);o.quaternion.setFromUnitVectors(new V3(0,1,0),B.clone().sub(A).normalize());plane.add(o)};
 for(const s of[-1,1]){rod([s*3.1,-.25,-1.35],[s*3.3,1.42,-1.65],.045,wood);rod([s*3.1,-.25,-.55],[s*3.3,1.42,-.85],.045,wood);rod([s*.42,.5,-1.6],[s*.75,1.36,-1.65],.035,wood);rod([s*.42,.5,-.8],[s*.75,1.36,-.85],.035,wood);
  rod([s*.5,-.3,-.95],[s*3.3,1.4,-1.25],.009,steel);rod([s*.75,1.34,-1.25],[s*3.1,-.25,-.95],.009,steel);
  rod([s*.35,-.5,-1.75],[s*.85,-1.28,-1.7],.045,dark);rod([s*.35,-.5,-1.05],[s*.85,-1.28,-1.7],.04,dark);
  M(new THREE.TorusGeometry(.3,.085,8,20),dark,s*.92,-1.3,-1.7,0,Math.PI/2);M(new THREE.CylinderGeometry(.27,.27,.05,16),S('#f4efe2'),s*.92,-1.3,-1.7,0,0,Math.PI/2)}
 rod([-.92,-1.3,-1.7],[.92,-1.3,-1.7],.035,steel);
 // ogon
 const tail=(pts,d=.05)=>{const s=new THREE.Shape(pts.map(p=>new THREE.Vector2(...p)));const g=new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:false});g.translate(0,0,-d/2);return g};
 const st=tail([[-1.5,.5],[-1.2,0],[1.2,0],[1.5,.5],[1.35,.8],[-1.35,.8]]);st.rotateX(Math.PI/2);M(st,S('#f4efe2'),0,.12,2.62);
 const el=tail([[-1.4,0],[1.4,0],[1.2,.42],[-1.2,.42]]);el.rotateX(Math.PI/2);parts.el=M(el,red,0,.12,3.42);
 const fin=tail([[0,0],[.9,0],[.9,1.05],[.55,1]]);fin.rotateY(-Math.PI/2);M(fin,S('#f4efe2'),0,.2,2.65);const ru=tail([[0,-.35],[.5,-.15],[.55,.7],[.25,1.02],[0,1.05]]);ru.rotateY(-Math.PI/2);parts.ru=M(ru,red,0,.2,3.56);
 M(new THREE.CylinderGeometry(.03,.04,.5,5),dark,0,-.32,3.3,.5);
 // kabina i pilot
 const rim=M(new THREE.TorusGeometry(.33,.06,8,20),leather,0,.55,.1,Math.PI/2);rim.scale.z=1;M(new THREE.CircleGeometry(.33,20),dark,0,.555,.1,-Math.PI/2);
 const ws=M(new THREE.CylinderGeometry(.36,.4,.28,12,1,true,Math.PI*.7,Math.PI*.6),new THREE.MeshStandardMaterial({color:'#cfe9f5',transparent:true,opacity:.16,roughness:.05,envMapIntensity:.3,side:THREE.DoubleSide}),0,.72,-.12);
 parts.pilot=new THREE.Group();plane.add(parts.pilot);parts.pilot.position.set(0,.8,.16);M(new THREE.SphereGeometry(.17,14,10),leather,0,.02,0,0,0,0,parts.pilot);M(new THREE.SphereGeometry(.13,12,8),S('#e0ac86'),0,-.02,-.07,0,0,0,parts.pilot);for(const s of[-1,1])M(new THREE.TorusGeometry(.045,.016,6,12),steel,s*.055,.035,-.185,0,0,0,parts.pilot);
 M(new THREE.TorusGeometry(.13,.05,8,14),S('#f7f3ea',.9),0,-.17,0,Math.PI/2,0,0,parts.pilot);parts.scarf=M(new THREE.PlaneGeometry(.16,1.1,1,8),new THREE.MeshStandardMaterial({color:'#f7f3ea',side:THREE.DoubleSide,roughness:.9}),0,-.12,.62,-Math.PI/2,0,0,parts.pilot);
 // śmigło
 prop=new THREE.Group();prop.position.set(0,0,-3.12);plane.add(prop);const bl=new THREE.BoxGeometry(.17,1.12,.045,1,6);{const p=bl.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i)/.56,a=(y+1)*.35,x=p.getX(i)*(1-Math.max(0,y)*.4);p.setX(i,x*Math.cos(a));p.setZ(i,p.getZ(i)+x*Math.sin(a))}bl.computeVertexNormals()}
 for(const s of[0,Math.PI]){const g=new THREE.Group();g.rotation.z=s;M(bl,wood,0,.6,0,0,0,0,g);prop.add(g)}M(new THREE.ConeGeometry(.15,.3,12),steel,0,0,-.12,-Math.PI/2,0,0,prop);
 disc=M(new THREE.CircleGeometry(1.18,32),new THREE.MeshBasicMaterial({map:canvasTex(128,128,(g)=>{const r=g.createRadialGradient(64,64,6,64,64,63);r.addColorStop(0,'rgba(90,60,35,.5)');r.addColorStop(.85,'rgba(120,90,60,.2)');r.addColorStop(.9,'rgba(240,220,120,.35)');r.addColorStop(1,'rgba(240,220,120,0)');g.fillStyle=r;g.fillRect(0,0,128,128)},false),transparent:true,depthWrite:false,side:THREE.DoubleSide}),0,0,-3.14);
 for(const [x,y,z,c] of[[4.7,1.45,-1.25,'#3dff7a'],[-4.7,1.45,-1.25,'#ff3b30'],[0,.6,3.9,'#ffffff']]){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:glow,color:c,blending:THREE.AdditiveBlending,depthWrite:false}));s.position.set(x,y,z);s.scale.setScalar(z>3?.4:.8);plane.add(s);navL.push(s)}
 plane.traverse(o=>{if(o.isMesh&&o!==disc)o.castShadow=o.receiveShadow=true});plane.rotation.order='YXZ';scene.add(plane);
 blob=add(new THREE.PlaneGeometry(9,8),new THREE.MeshBasicMaterial({map:canvasTex(128,128,(g)=>{g.filter='blur(4px)';g.fillStyle='#000';g.fillRect(8,40,112,24);g.fillRect(56,20,16,88);g.fillRect(40,92,48,12)},false),transparent:true,opacity:.45,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}));blob.rotation.order='YXZ';blob.renderOrder=2;
}

// ---------- wybór pojazdu ----------
// hg: wysokość nad ziemią w spoczynku; tyl, gora: kamera za pojazdem
const POJ={airbus:{hg:6.8,tyl:96,gora:21,patrz:120,tyl3:190},motorowka:{hg:0,tyl:11.5,gora:3.7,patrz:15,tyl3:26},heli:{hg:1.55,tyl:21,gora:5.4,patrz:24,tyl3:44},pieszy:{hg:0,tyl:3.7,gora:1.75,patrz:4,tyl3:8,ziemia:1,pr:[2.4,7],skok:5.2,stopien:.55,r:.45},koza:{hg:0,tyl:5.2,gora:2.3,patrz:5,tyl3:11,ziemia:1,pr:[6,20],skok:8,stopien:1,r:.7},f16:{hg:1.75,tyl:20,gora:4.3,patrz:34,tyl3:44},samolot:{hg:1.6,tyl:13.5,gora:3.6,patrz:16,tyl3:30},dron:{hg:.09,tyl:2.3,gora:.62,patrz:5,tyl3:9},miotla:{hg:1.1,tyl:7,gora:1.75,patrz:9,tyl3:17}};
let veh={},poj='samolot';const air8=()=>poj==='airbus',lodz=()=>poj==='motorowka',mia=()=>lodz()&&(opt.miasto==='stalowa')?'tarnobrzeg':opt.miasto,smig=()=>poj==='dron'||poj==='heli';const PV=()=>POJ[poj],hgt=()=>POJ[poj].hg;
// imię pilota na burcie: siatka napisu dopasowana promieniami do kształtu maszyny
const NAP={samolot:[1.02,.14,1.8,.33,'#fff6e2'],airbus:[-31.5,-.15,3.6,.72,'#17252d'],f16:[-3.6,.32,1.7,.24,'#f4f4f0'],heli:[-1.9,-.17,1.8,.3,'#f0ead2'],motorowka:[-.75,.6,2,.32,'#c4161c']},napisy=[];
function napis(k,g){const [z0,y0,w,h,kol]=NAP[k],nx=18,ny=4,cel=[],rc=new THREE.Raycaster();g.updateMatrixWorld(true);g.traverse(o=>{if(!o.isMesh||[].concat(o.material).some(m=>m.transparent))return;for(let p=o;p;p=p.parent)if(!p.visible)return;cel.push(o)});
 const c=document.createElement('canvas');c.width=1024;c.height=Math.round(1024*h/w);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;const m=new THREE.MeshStandardMaterial({map:t,transparent:true,depthWrite:false,roughness:.5,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}),L=[];
 for(const s of[-1,1]){const P=[],U=[],I=[];let osx=null;for(let i=0;i<=nx;i++)for(let j=0;j<=ny;j++){const u=i/nx,v=j/ny,z=z0-s*(u-.5)*w,y=y0+(v-.5)*h;rc.set(new V3(s*60,y,z),new V3(-s,0,0));const q=rc.intersectObjects(cel,false).find(q=>q.point.x*s>0&&q.point.x*s<(k==='airbus'?4:1.6));const x=q?q.point.x:osx??0;osx=x;P.push(x+s*w*.006,y,z);U.push(u,v);if(i&&j){const e=i*(ny+1)+j,d=ny+1;I.push(e-d-1,e-1,e-d,e-d,e-1,e)}}
  const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(P,3));G.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));G.setIndex(I);G.computeVertexNormals();const o=new THREE.Mesh(G,m);o.userData.napis=true;(k==='airbus'||k==='heli'?g.children[0]:g).add(o);L.push(o)}
 napisy.push({c,t,L,kol})}
let napT=null;function podpisz(){const n=opt.pilot.trim();if(n===napT)return;napT=n;for(const {c,t,L,kol} of napisy){for(const o of L)o.visible=!!n;if(!n)continue;const g=c.getContext('2d'),W=c.width,H=c.height;g.clearRect(0,0,W,H);g.font=`italic 800 ${H*.78}px Saira,Arial,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillStyle=kol;g.fillText(n,W/2,H*.53,W*.96);t.needsUpdate=true}}
const pil=()=>nogi()?'':(poj==='miotla'?opt.imie:opt.pilot).trim(),podp=()=>{const n=pil();return n?(poj==='miotla'?n:(lodz()?'Za sterem: ':'Pilot: ')+n)+'. ':''};
function buildVehicles(){const b=new THREE.Group();while(plane.children.length)b.add(plane.children[0]);veh={samolot:b,dron:dron(),miotla:miotla(),f16:f16(),airbus:a380(),heli:heli(),motorowka:motorowka(),pieszy:pieszy(),koza:koza()};for(const k in NAP)napis(k,veh[k]);for(const k in veh){plane.add(veh[k]);if(k!=='samolot')veh[k].traverse(o=>{if(o.isMesh&&!o.material.transparent)o.castShadow=o.receiveShadow=true})}setPoj()}
// ukryte postacie odblokowuje hasło wpisane w menu
const HASLA={rycerz:['pieszy','Rycerz odblokowany! X: zamach mieczem','rycerz'],gladiator:['pieszy','Gladiator odblokowany! X: zamach mieczem','gladiator'],koza:['koza','Koza odblokowana! Spacja: skok, także na dachy']},ukryte=new Set(store.get('ukryte',[]));
const wojownicy=()=>['rycerz','gladiator'].filter(k=>ukryte.has(k)),dostepny=k=>k==='koza'?ukryte.has('koza'):k!=='pieszy'||wojownicy().length>0;
const nogi=()=>!!POJ[poj].ziemia;
function setPoj(){poj=S.boj?'samolot':POJ[opt.pojazd]&&dostepny(opt.pojazd)?opt.pojazd:'samolot';if(!S.boj&&opt.pojazd!==poj){opt.pojazd=poj;document.querySelectorAll('[data-o=pojazd] button').forEach(b=>b.setAttribute('aria-pressed',b.value===poj))}for(const k of['koza','pieszy'])document.querySelector(`[value=${k}]`).hidden=!dostepny(k);{const w=wojownicy();if(w.length&&!w.includes(opt.postac))opt.postac=w[0];document.documentElement.classList.toggle('dwaj',w.length>1);document.querySelectorAll('[data-o=postac] button').forEach(b=>b.setAttribute('aria-pressed',b.value===opt.postac))}document.documentElement.classList.toggle('nogi',nogi());$('zrzut').textContent=S.boj?'Ogień':nogi()?'Skok':lodz()?'Klakson':'Zrzut / dym';$('gaz').lastElementChild.textContent=nogi()?'Tempo':poj==='heli'?'Skok':'Gaz';for(const k in veh)veh[k].visible=k===poj;look();document.documentElement.dataset.pojazd=poj;S.tp=S.tr=0;S.snap=true}
function look(){veh.pieszy?.userData.setLook(opt.postac);document.querySelector('[value=pieszy]').textContent=opt.postac==='gladiator'?'Gladiator':'Rycerz';veh.miotla?.userData.setLook(opt.imie,opt.wlosy,opt.kapelusz);podpisz();$('lpil').textContent=lodz()?'Imię sternika':'Imię pilota'}
const rekord=k=>poj==='samolot'?k:k+'.'+poj;

// ---------- stan i sterowanie ----------
const S={mode:null,run:false,paused:false,pos:new V3(),vel:new V3(),q:new THREE.Quaternion(),w:new V3(),thr:0,ground:true,crash:0,cam:0,t:0,smoke:false,alpha:0,phi:0,theta:0,spd:0};
const keys={},inp={p:0,r:0,y:0},joy={x:0,y:0,on:false,yaw:0,thr:null};
const HG=1.6;
// najbliższe wolne miejsce (bez budynku i wody) wokół punktu
function wolne(x,z){for(let d=0;d<120;d+=2)for(let i=0;i<(d?16:1);i++){const X=x+Math.cos(i*.3927)*d,Z=z+Math.sin(i*.3927)*d;if(![[0,0],[2,0],[-2,0],[0,2],[0,-2]].some(([a,b])=>rasAt(X+a,Z+b)))return[X,Z]}return[x,z]}
function spawnZiemia(){const sw=obce(),p=S.sp||(sw?{x:MI().pi[0],z:MI().pi[1],a:0}:{x:-112,z:-742,a:-2.2}),[x,z]=wolne(p.x,p.z);if(!S.sp){let bd=0;for(let i=0;i<24;i++){const a=i*.2618;let d=0;while(d<140&&!rasAt(x-Math.sin(a)*d,z-Math.cos(a)*d))d+=2;if(d>bd){bd=d;p.a=a}}}S.pos.set(x,hs(x,z),z);S.q.setFromEuler(EU.set(0,p.a,0));S.vel.set(0,0,0);S.thr=touch?.35:0;S.ground=true;S.vy=0;S.mx=0;S.cp=0;S.suche={x,z,a:p.a};S.dk='';S.tp=S.tr=0;camP.set(0,0,0);S.snap=true;sortT=0}
function spawnLodz(){S.crash=0;S.w.set(0,0,0);plane.visible=true;S.jez=!S.sp&&opt.akwen==='jezioro';const w=mia()==='sandomierz',n=RZ.length,p=S.sp||(S.jez?{x:-1950,z:3120,a:.25}:w?{x:RZ[n-1][0],z:RZ[n-1][1],a:Math.atan2(-(RZ[n-3][0]-RZ[n-1][0]),-(RZ[n-3][1]-RZ[n-1][1]))}:{x:RZ[0][0],z:RZ[0][1],a:Math.atan2(-(RZ[2][0]-RZ[0][0]),-(RZ[2][1]-RZ[0][1]))});S.pos.set(p.x,0,p.z);S.pos.y=S.jez?JEZ:rzekaY(p.x,p.z);S.q.setFromEuler(EU.set(0,p.a,0));S.vel.set(0,0,0);S.thr=0;S.bv=0;S.ground=false;S.tp=S.tr=0;S.mw=0;slad.length=0;camP.set(0,0,0);S.snap=true;sortT=0}
function spawn(air){if(lodz())return spawnLodz();if(nogi()){S.crash=0;S.w.set(0,0,0);plane.visible=true;return spawnZiemia()}S.crash=0;S.w.set(0,0,0);plane.visible=true;
 if(air){const {x,z,a,h}=S.sp||{x:290,z:-2150,a:Math.PI,h:150};S.pos.set(x,hs(x,z)+h,z);S.q.setFromEuler(new THREE.Euler(0,a,0));S.vel.set(-Math.sin(a)*33,0,-Math.cos(a)*33);S.thr=.7;S.ground=false}
 else if(air8()){const [x,z]=pdAt(55,0);S.pos.set(x,hs(x,z)+hgt(),z);S.q.setFromEuler(EU.set(0,pdHdg,0));S.vel.set(0,0,0);S.thr=0;S.ground=true}
 else{S.pos.set(PAS.x0+pasDir.x*18,0,PAS.z0+pasDir.z*18);S.pos.y=hs(S.pos.x,S.pos.z)+hgt();S.q.setFromEuler(new THREE.Euler(poj==='samolot'?7*D2R:0,pasHdg,0,'YXZ'));S.vel.set(0,0,0);S.thr=0;S.ground=true}
 if(poj==='heli'){S.thr=opt.ster==='latwe'||air?.5:0;S.w.set(0,0,0);if(air)S.vel.multiplyScalar(.9)}if(poj==='dron'){S.thr=opt.ster==='latwe'?.5:air?.3:0;if(air)S.vel.multiplyScalar(.5)}if(poj==='miotla'){S.thr=air?.6:0;S.ground=false}if(air8()){S.g=1;S.vr=S.kom=0;S.gear=!air;S.thr=air?.42:0;if(air){S.vel.multiplyScalar(112/33);S.pos.y+=150}}if(poj==='f16'){S.g=1;S.gear=!air;S.thr=air?.45:0;if(air){S.vel.multiplyScalar(130/33);S.pos.y+=90}}S.tp=S.tr=0;S.bv=null;S.top=-999;S.gd=false;camP.set(0,0,0);S.snap=true;sortT=0}
const fw=new V3(),up=new V3(),rt=new V3(),vd=new V3(),acc=new V3(),tv=new V3(),dq=new THREE.Quaternion(),iq=new THREE.Quaternion();
// zderzenia drona i miotły: z góry można usiąść na dachu, z boku jest kraksa
function kolizja(co,wys,zapas){const H=co==='heli';const gh=hs(S.pos.x,S.pos.z),r=rasAt(S.pos.x,S.pos.z),dach=r&&r<255?r/4:0,top=gh+dach;S.top=top;
 if(r===255&&(H?S.pos.y<gh+wys+.03:co==='dron'&&S.pos.y<gh+.5)){crash(H?'Śmigłowiec w wodzie!':'Woda! Dron zatonął');return true}
 if(S.pos.y<top+wys){if(dach&&top-S.pos.y>zapas){crash(H?'Uderzenie w budynek':co==='dron'?'Dron uderzył w budynek':(opt.imie.trim()?opt.imie.trim()+': kraksa z budynkiem!':'Miotła zahaczyła o budynek'));return true}
  const vs=S.vel.y,h=Math.hypot(S.vel.x,S.vel.z);if(H||co==='dron'){if(H?vs<-5.5||h>11||up.y<.88:vs<-7.5||h>13||up.y<.35){crash(H?'Twarde lądowanie!':'Dron rozbity');return true}S.vel.x*=.8;S.vel.z*=.8;S.ground=h<1.5}S.pos.y=top+wys;if(vs<0)S.vel.y=0;return false}
 if(S.pos.y>top+wys+.12)S.ground=false;return false}
const EU=new THREE.Euler(0,0,0,'YXZ');
const osie=()=>{fw.set(0,0,-1).applyQuaternion(S.q);up.set(0,1,0).applyQuaternion(S.q);rt.set(1,0,0).applyQuaternion(S.q)};
function fizDron(dt){const G=9.81;osie();S.spd=S.vel.length();S.alpha=0;
 if(opt.ster==='latwe'){let r=inp.r;if(S.back!=null)r=clamp(S.back*1.3,-1,1);const f=-inp.p,yaw=Math.atan2(-fw.x,-fw.z)-r*1.95*dt,sy=Math.sin(yaw),cy=Math.cos(yaw);
  const v=f>0?f*36:f*14,s=inp.y*13;let ax=(-sy*v+cy*s-S.vel.x)*1.7,az=(-cy*v-sy*s-S.vel.z)*1.7;const l=Math.hypot(ax,az),m=17;if(l>m){ax*=m/l;az*=m/l}
  const wyzej=S.pos.y-(S.top??-999),cel=Math.max((S.thr-.5)*2,-.09-Math.max(0,wyzej)*.045),ay=clamp(((cel>0?cel*13:cel*9)-S.vel.y)*4.5,-14,16);S.vel.x+=ax*dt;S.vel.y+=ay*dt;S.vel.z+=az*dt;
  const tx=ax+S.vel.x*.17,tz=az+S.vel.z*.17,fa=-sy*tx-cy*tz,ra=cy*tx-sy*tz,k=1-Math.exp(-dt*9);S.tp+=(clamp(-Math.atan(fa/G)*.85,-.85,.7)-S.tp)*k;S.tr+=(clamp(Math.atan(ra/G)*.85+r*Math.min(.5,S.spd*.018),-.95,.95)-S.tr)*k;
  if(S.ground&&S.thr<.55){S.tp*=.9;S.tr*=.9;S.vel.x*=.95;S.vel.z*=.95}S.q.setFromEuler(EU.set(S.tp,yaw,-S.tr));S.rev=clamp(.38+ay*.03+S.spd*.008,.2,1)}
 else{const k=1-Math.exp(-dt*16);S.w.x+=(inp.p*5.4-S.w.x)*k;S.w.y+=(-inp.y*3-S.w.y)*k;S.w.z+=(-inp.r*6.2-S.w.z)*k;if(S.back!=null&&S.ground===false&&S.out>900){const l=Math.hypot(S.bx,S.bz)||1;S.vel.multiplyScalar(1-dt*1.2);S.vel.x+=S.bx/l*12*dt;S.vel.z+=S.bz/l*12*dt}
  const a=S.w.length()*dt;if(a>1e-7&&!(S.ground&&S.thr<.2))S.q.multiply(dq.setFromAxisAngle(tv.copy(S.w).normalize(),a)).normalize();
  if(S.ground&&S.thr<.27){EU.setFromQuaternion(S.q);EU.x*=.9;EU.z*=.9;S.q.setFromEuler(EU)}
  S.vel.y-=G*dt;S.vel.addScaledVector(up,S.thr*37*dt);S.vel.addScaledVector(S.vel,-(.012*S.spd+.05)*dt);S.rev=.2+S.thr*.8}
 S.pos.addScaledVector(S.vel,dt);osie();S.phi=Math.atan2(-rt.y,up.y);S.theta=Math.asin(clamp(fw.y,-1,1));kolizja('dron',hgt(),.7)}
// śmigłowiec: łatwe sterowanie samo utrzymuje zawis, realistyczne to skok ogólny i pochylanie wirnika
function fizHeli(dt){const G=9.81;osie();S.alpha=0;const V=S.spd=S.vel.length();
 if(opt.ster==='latwe'||S.back!=null){let r=inp.r;if(S.back!=null)r=clamp(S.back*1.3,-1,1);const f=S.ground?0:S.back!=null?Math.max(-inp.p,.35):-inp.p;let yaw=Math.atan2(-fw.x,-fw.z);const Vf=Math.max(0,-S.vel.x*Math.sin(yaw)-S.vel.z*Math.cos(yaw)),om=S.ground&&S.thr<.55?0:r*Math.min(1.15,19/Math.max(Vf,1)),d=-om*dt,sp=clamp(Vf/12,0,1);yaw+=d;
  {const c=Math.cos(d*sp),s=Math.sin(d*sp),x=S.vel.x;S.vel.x=x*c+S.vel.z*s;S.vel.z=-x*s+S.vel.z*c}const sy=Math.sin(yaw),cy=Math.cos(yaw),v=f>0?f*82:f*13,s=S.ground?0:inp.y*11;
  let ax=(-sy*v+cy*s-S.vel.x)*.75,az=(-cy*v-sy*s-S.vel.z)*.75;const l=Math.hypot(ax,az),m=7.2;if(l>m){ax*=m/l;az*=m/l}
  const agl=S.pos.y-(S.top>-900?S.top:hs(S.pos.x,S.pos.z))-hgt(),k0=(S.thr-.5)*2,cel=k0>0?k0*12:k0*Math.min(10,1.3+Math.max(0,agl)*.5)-(S.ground?0:0),ay=clamp((cel-S.vel.y)*2.2,-7,8);S.vel.x+=ax*dt;S.vel.y+=ay*dt;S.vel.z+=az*dt;
  const fa=-sy*ax-cy*az,k=1-Math.exp(-dt*3.2),g=S.ground&&S.thr<.55;S.tp+=((g?0:clamp(-Math.atan(fa/G)*.8-Vf*.0022,-.6,.4))-S.tp)*k;S.tr+=((g?0:clamp(Math.atan(om*Vf/G)+Math.atan((cy*ax-sy*az)/G)*.5+r*.06,-1.05,1.05))-S.tr)*k;if(g){S.vel.x*=1-Math.min(1,dt*4);S.vel.z*=1-Math.min(1,dt*4)}S.q.setFromEuler(EU.set(S.tp,yaw,-S.tr));S.rev=lerp(S.rev||.3,1,1-Math.exp(-dt*.9))}
 else{const k=1-Math.exp(-dt*4.5),g=S.ground&&S.thr<.46;EU.setFromQuaternion(S.q);S.w.x+=(inp.p*1.1-(Math.abs(inp.p)<.05?EU.x*.35:0)-S.w.x)*k;S.w.y+=(-inp.y*1-Math.sin(-EU.z)*clamp(V/45,0,1)*.42-S.w.y)*k;S.w.z+=(-inp.r*1.5-(Math.abs(inp.r)<.05?EU.z*.35:0)-S.w.z)*k;const a=S.w.length()*dt;if(a>1e-7&&!g)S.q.multiply(dq.setFromAxisAngle(tv.copy(S.w).normalize(),a)).normalize();
  if(S.ground){EU.setFromQuaternion(S.q);EU.x*=.9;EU.z*=.9;S.q.setFromEuler(EU);if(g){S.vel.x*=.96;S.vel.z*=.96}}osie();S.vel.y-=G*dt;S.vel.addScaledVector(up,S.thr*2*G*dt);S.vel.addScaledVector(S.vel,-(.00095*V+.02)*dt);S.vel.y-=S.vel.y*.12*dt;S.rev=lerp(S.rev||.3,S.ground&&S.thr<.05?.55:1,1-Math.exp(-dt*.9))}
 S.pos.addScaledVector(S.vel,dt);osie();S.phi=Math.atan2(-rt.y,up.y);S.theta=Math.asin(clamp(fw.y,-1,1));if(kolizja('heli',hgt(),1.6))return;
 for(let i=0;i<8;i++){const x=S.pos.x+Math.cos(i*.785)*6.5,z=S.pos.z+Math.sin(i*.785)*6.5,q=rasAt(x,z);if(q&&q<255&&hs(x,z)+q/4>S.pos.y+2.1){crash('Wirnik zahaczył o budynek');return}}
 // podmuch wirnika
 const w=S.pos.y-S.top-hgt();if(w<14&&!S.crash){S.pw=(S.pw||0)+dt*(1-w/14)*46;while(S.pw>1){S.pw--;const a=Math.random()*TAU,b=4+Math.random()*4,wo=rasAt(S.pos.x,S.pos.z)===255;tv.set(S.pos.x+Math.cos(a)*b,S.top+.3,S.pos.z+Math.sin(a)*b);emit(tv,acc.set(Math.cos(a)*9,.8+Math.random(),Math.sin(a)*9),wo?'#e3f0f5':'#b5a988',.9,1.1,2.2)}}}
// motorówka: gaz, ślizg, znoszenie w zakręcie, prąd Wisły i brzegi
const slad=[];let sladM=null;const woda1=(x,z)=>rasAt(x,z)===255||NOR&&Math.abs(z+HW)<7&&rasAt(x,-HW+8)===255&&rasAt(x,-HW-8)===255;
function fizLodz(dt){osie();let yaw=Math.atan2(-fw.x,-fw.z),V=S.bv||0;const lv=S.jez?JEZ:rzekaY(S.pos.x,S.pos.z),wst=S.thr<.02&&inp.p>.3,cel=wst?-4.5*inp.p:S.thr*37;V+=clamp((cel-V)*(cel<V?.55:.42),wst&&V>0?-11:-7,6.5)*dt;S.bv=V;const om=inp.r*clamp(V/6,-1,1)*Math.min(1,20/Math.max(Math.abs(V),1));yaw-=om*dt;
 const plan=clamp((V-6)/12,0,1),garb=Math.exp(-(((V-11)/6)**2)),t=S.t,fa=S.jez?.6:1;S.tp+=(garb*.13+plan*.035+Math.sin(t*(2+V*.12))*(.012+plan*.012)*fa-S.tp)*Math.min(1,dt*3.5);S.tr+=(om*Math.min(V,30)*.022+Math.sin(t*1.7)*.02-S.tr)*Math.min(1,dt*4);S.q.setFromEuler(EU.set(S.tp,yaw,-S.tr));osie();
 tv.set(-Math.sin(yaw),0,-Math.cos(yaw)).multiplyScalar(V);S.vel.y=0;S.vel.lerp(tv,1-Math.exp(-dt*(2.6-plan*1.1)));const ox=S.pos.x,oz=S.pos.z,pr=S.jez?0:1.1;S.pos.x+=(S.vel.x+rzT[0]*pr)*dt;S.pos.z+=(S.vel.z+rzT[1]*pr)*dt;
 let zle=false;for(const [a,b]of[[3.6,0],[1.5,1.2],[1.5,-1.2],[-3.4,1.1],[-3.4,-1.1]])if(!woda1(S.pos.x-Math.sin(yaw)*a+Math.cos(yaw)*b,S.pos.z-Math.cos(yaw)*a-Math.sin(yaw)*b))zle=true;
 if(zle){let nx=0,nz=0;for(let i=0;i<16;i++)for(const q of[5,10,16]){const a=i*.3927;if(woda1(S.pos.x+Math.cos(a)*q,S.pos.z+Math.sin(a)*q)){nx+=Math.cos(a);nz+=Math.sin(a)}}const l=Math.hypot(nx,nz)||1;nx/=l;nz/=l;const vn=S.vel.x*nx+S.vel.z*nz;if(vn<0){if(vn<-4&&(S.mw||0)<t){S.mw=t+3;msg('Mielizna! Odbij od brzegu',true);beep(120,.18)}S.vel.x-=nx*vn*1.35;S.vel.z-=nz*vn*1.35}S.pos.x=ox+(nx*2.5+S.vel.x*.4)*dt;S.pos.z=oz+(nz*2.5+S.vel.z*.4)*dt;S.bv=V*(1-dt*(2.2+Math.max(0,-vn)*.12));const cr=fw.x*nz-fw.z*nx;yaw-=clamp(cr*1.6,-1,1)*dt*.9*(V>=-.5?1:0);S.q.setFromEuler(EU.set(S.tp,yaw,-S.tr));osie()}
 if(PI&&S.jez&&PI.h<4){const c=Math.cos(PI.a),q=Math.sin(PI.a),dx=S.pos.x-PI.x,dz=S.pos.z-PI.z,lx=dx*c-dz*q,lz=dx*q+dz*c;if(Math.abs(lx)<6.4&&Math.abs(lz)<21){const s=Math.sign(lx)||1;S.pos.x+=c*s*(6.4-Math.abs(lx));S.pos.z-=q*s*(6.4-Math.abs(lx));S.bv*=1-dt*3;if((S.mw||0)<t){S.mw=t+5;msg('Abordaż! Otarłeś się o burtę piratów');beep(140,.2)}}}
 S.pos.y=lv+plan*.2+Math.sin(t*1.9)*.05+Math.abs(Math.sin(t*(3+V*.16)))*.07*plan;S.spd=Math.hypot(S.vel.x,S.vel.z);S.phi=Math.atan2(-rt.y,up.y);S.theta=S.tp;S.alpha=0;S.ground=false;S.rev=.3+S.thr*.7;
 S.pw=(S.pw||0)+dt*clamp((V-5)/16,0,1)*52;while(S.pw>1){S.pw--;const b=Math.random()<.5?-1:1,z=Math.random()*3.4-.2;tv.copy(S.pos).addScaledVector(rt,b*1.15).addScaledVector(fw,z*.6);tv.y=lv+.1;acc.copy(rt).multiplyScalar(b*(2+Math.random()*2.6)).addScaledVector(S.vel,.42);acc.y=1.4+Math.random()*2.1;emit(tv,acc,'#eef6f8',.2+Math.random()*.22,.6+Math.random()*.4,1.1);if(Math.random()<.35){tv.copy(S.pos).addScaledVector(fw,-3.9);tv.y=lv+.1;acc.copy(S.vel).multiplyScalar(.3);acc.y=2+Math.random()*2.5;emit(tv,acc,'#ffffff',.26,.8,1.2)}}
 if((S.sl=(S.sl||0)-dt)<0&&V>1.5){S.sl=.09;tv.copy(S.pos).addScaledVector(fw,-3.3);slad.unshift({x:tv.x,z:tv.z,y:lv+.06,dx:rt.x,dz:rt.z,t:0,s:clamp(V/18,.15,1)});if(slad.length>70)slad.pop()}}
// kilwater: gasnąca wstęga piany
function kilwater(dt){if(!sladM){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(72*6*3),3));g.setAttribute('color',new THREE.BufferAttribute(new Float32Array(72*6*4),4));const I=[];for(let i=0;i<71;i++)for(let k=0;k<5;k++){const a=i*6+k;I.push(a,a+1,a+6,a+1,a+7,a+6)}g.setIndex(I);sladM=add(g,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-6,polygonOffsetUnits:-12}));sladM.frustumCulled=false;sladM.renderOrder=2}
 smoke.material.uniforms.bl.value.set(lodz()?1.5:4,lodz()?8:60);sladM.visible=lodz()&&!!S.mode&&slad.length>1;for(const p of slad)p.t+=dt;while(slad.length&&slad.at(-1).t>6.5)slad.pop();if(!sladM.visible)return;const P=sladM.geometry.attributes.position,C=sladM.geometry.attributes.color,j=noc()?.35:.93;for(let i=0;i<72;i++){const p=slad[Math.min(i,slad.length-1)],w=.55+p.t*1.15*p.s,a=Math.max(0,1-p.t/6.5)*p.s*(i<slad.length?1:0);for(let k=0;k<6;k++){const q=[-1.35,-.95,-.3,.3,.95,1.35][k]*w;P.setXYZ(i*6+k,p.x+p.dx*q,p.y,p.z+p.dz*q);C.setXYZW(i*6+k,j,j,j,[0,.5,.12+.35*Math.exp(-p.t*1.3)][Math.min(k,5-k)]*a*Math.min(1,.35+p.t*2.5)*(.8+.2*Math.sin(p.x*3.1+k*2.3)))}}P.needsUpdate=C.needsUpdate=true}
const noc=()=>opt.pora==='noc';
// ---------- statek piracki: krąży po jeziorze, a co jakiś czas wzbija się nad wodę ----------
let PI=null;function pirat(dt){if(!PI){const o=piraci(glow);scene.add(o);PI={o,t:20,h:0,sa:4,m:MIEJSCA.find(m=>m[0]==='Statek piracki')}}const P=PI;P.t+=dt;const f=P.t*8.5/590,c=P.t%140,g=x=>{x=clamp(x,0,1);return x*x*(3-2*x)},h=52*(g((c-70)/18)-g((c-114)/20)),vh=(h-P.h)/Math.max(dt,.001);P.x=PIR.x+Math.cos(f)*PIR.rx;P.z=PIR.z+Math.sin(f)*PIR.rz;P.a=Math.atan2(Math.sin(f)*PIR.rx,-Math.cos(f)*PIR.rz);
 if(P.h<.4!==h<.4&&S.mode&&Math.hypot(P.x-camera.position.x,P.z-camera.position.z)<1500)for(let i=0;i<34;i++){const a=Math.random()*TAU;tv.set(P.x+Math.cos(a)*7,JEZ+.3,P.z+Math.sin(a)*9);emit(tv,acc.set(Math.cos(a)*6,3+Math.random()*7,Math.sin(a)*6),'#e6f2f5',1.2,1.7,2)}
 P.h=h;P.m[1]=P.x;P.m[2]=P.z;P.m.y=JEZ+h;P.o.position.set(P.x,JEZ+h,P.z);P.o.rotation.set(clamp(vh*.016,-.09,.12),P.a,-.03);const d=P.o.position.distanceTo(camera.position);P.o.visible=d<9000;if(d>9000)return;if(d<3500)P.o.userData.anim(P.t,h>2);if(!S.mode||S.paused)return;
 if(d<900&&(P.w=(P.w||0)-dt)<0){P.w=.13;for(const b of h<1?[-1,1]:[]){const p=Math.cos(P.a),q=Math.sin(P.a);tv.set(P.x+p*b*3.4-q*12,JEZ+.2,P.z-q*b*3.4-p*12);emit(tv,acc.set(p*b*1.5,.7,-q*b*1.5),'#e6f2f5',.8,1.5,1.6)}if(h>3&&h<45){tv.set(P.x+(Math.random()-.5)*7,JEZ+h-1.5,P.z+(Math.random()-.5)*7);emit(tv,acc.set(0,-6,0),'#cfe3ea',.35,1.6,.5)}}
 if(!P.hej&&d<700&&S.mode==='lot'){P.hej=true;msg('Piraci na jeziorze! Witają cię salwą z dział')}
 if(d<650&&S.mode!=='bitwa'&&(P.sa-=dt)<0){P.sa=13+Math.random()*7;const p=Math.cos(P.a),q=Math.sin(P.a),b=(S.pos.x-P.x)*p-(S.pos.z-P.z)*q>0?1:-1;P.sv=P.o.userData.lufy.filter(l=>l[0]===b).map((l,i)=>[i*.17,l[1]])}
 if(P.sv){P.sv=P.sv.filter(l=>{if((l[0]-=dt)>0)return true;P.o.updateMatrixWorld();tv.copy(l[1]).applyMatrix4(P.o.matrixWorld);const s=Math.sign(l[1].x),kx=Math.cos(P.a)*s,kz=-Math.sin(P.a)*s;for(let i=0;i<7;i++)emit(tv,acc.set(kx*(4+i*2.4)+(Math.random()-.5)*2,.6+Math.random(),kz*(4+i*2.4)+(Math.random()-.5)*2),i===0?'#ffb04a':'#dcd8d0',i===0?.5:.9,1.9,2.4);if(AC&&opt.dzwiek){const a=AC.createBufferSource(),n=AC.createGain(),fi=AC.createBiquadFilter();a.buffer=S.nb;fi.type='lowpass';fi.frequency.value=260;n.gain.setValueAtTime(clamp(1.3-d/600,.1,1),AC.currentTime);n.gain.exponentialRampToValueAtTime(.001,AC.currentTime+.9);a.connect(fi).connect(n).connect(mst);a.start();a.stop(AC.currentTime+1)}return false});if(!P.sv.length)P.sv=null}
 if(!S.crash&&!nogi()&&!lodz()&&S.run){const p=Math.cos(P.a),q=Math.sin(P.a),dx=S.pos.x-P.x,dz=S.pos.z-P.z,lx=dx*p-dz*q,lz=dx*q+dz*p,y=S.pos.y-JEZ-h;if(Math.abs(lx)<5.5&&Math.abs(lz)<19&&y<(Math.abs(lx)<1.2?26:Math.abs(lz)<14?20:9)&&y>-3)crash('Zderzenie ze statkiem pirackim!')}}
function fizMiotla(dt){osie();const V=S.bv??=Math.max(0,S.vel.dot(fw)),k=1-Math.exp(-dt*4.2);S.alpha=0;let r=inp.r;
 if(opt.ster==='latwe'||S.back!=null){if(S.back!=null)r=clamp(S.back*1.3,-1,1);S.tp+=(inp.p*(inp.p>0?.85:.8)-S.tp)*k;S.tr+=(r*.95-S.tr)*k;const yaw=Math.atan2(-fw.x,-fw.z)-(S.tr*1.35+inp.y*.8)*dt;S.q.setFromEuler(EU.set(S.tp,yaw,-S.tr))}
 else{const j=1-Math.exp(-dt*7);S.w.x+=(inp.p*1.9-S.w.x)*j;S.w.z+=(-inp.r*3.2-S.w.z)*j;S.w.y+=(-inp.y*1.1-Math.sin(Math.atan2(-rt.y,up.y))*.55-S.w.y)*j;const a=S.w.length()*dt;if(a>1e-7)S.q.multiply(dq.setFromAxisAngle(tv.copy(S.w).normalize(),a)).normalize();S.tp=S.tr=0}
 osie();const V2=S.bv=Math.max(0,V+(S.thr*42-fw.y*7*Math.min(1,V/8)-V)*dt*.95),zaw=clamp(1-V2/14,0,1);tv.copy(fw).multiplyScalar(V2);tv.y+=inp.p*6*zaw;S.vel.lerp(tv,1-Math.exp(-dt*9));S.pos.addScaledVector(S.vel,dt);S.spd=S.vel.length();S.phi=Math.atan2(-rt.y,up.y);S.theta=Math.asin(clamp(fw.y,-1,1));kolizja('miotla',hgt(),2.6);S.ground=false}
function fizF16(dt){const G=9.81;osie();const gh=hs(S.pos.x,S.pos.z),agl=S.pos.y-gh-hgt(),easy=opt.ster==='latwe'||S.back!=null;let V=S.bv??=Math.max(0,S.vel.length());S.alpha=0;S.ab=clamp((S.thr-.88)/.12,0,1);
 const mil=Math.min(1,S.thr/.88),cel=S.ground?(S.thr<.04?0:mil*300+S.ab*110):78+mil*182+S.ab*115,ham=keys.KeyB||(S.ground&&S.thr<.04)?(S.ground?11:16):0;
 V+=(clamp((cel-V)*.3,S.ground?-1.5:-9,S.thr<.04&&S.ground?0:7+S.ab*9)-ham-fw.y*G*.55)*dt;V=S.bv=Math.max(S.ground?0:25,V);const wolno=clamp((66-V)/22,0,1);S.prze=!S.ground&&wolno>.12;
 let yaw=Math.atan2(-fw.x,-fw.z);
 if(S.ground){S.tp+=((V>66&&inp.p>0?.2*inp.p:V>92?.07:0)-S.tp)*Math.min(1,dt*4);S.tr*=1-Math.min(1,dt*6);yaw-=(inp.r||inp.y)*clamp(V/6,0,1)*clamp(26/Math.max(V,1),.05,.8)*dt;S.q.setFromEuler(EU.set(S.tp,yaw,-S.tr));S.g=1}
 else if(easy){let r=inp.r;if(S.back!=null)r=clamp(S.back*1.4,-1,1);let tp=inp.p*(inp.p>0?1.05:.85);tp=Math.max(tp,-(Math.min(.06,4.4/V)+Math.max(0,agl)*.62/V));if(wolno>0)tp=Math.min(tp,.25-wolno*.6);
  const k=1-Math.exp(-dt*3.4),mx=8.5*G/Math.max(V,70);S.tp+=clamp((tp-S.tp)*k,-mx*dt*1.1,mx*dt);S.tr+=(r*1.36-S.tr)*(1-Math.exp(-dt*4.6));const om=Math.sin(S.tr)*Math.min(mx,.95)*clamp(Math.abs(S.tr)/1.36+.12,0,1);yaw-=(om+inp.y*.12)*dt;S.q.setFromEuler(EU.set(S.tp,yaw,-S.tr));S.g=Math.hypot(1,om*V/G)}
 else{const j=1-Math.exp(-dt*6),mx=Math.min(1.25,9*G/Math.max(V,60))*(1-wolno*.6);S.w.x+=(inp.p*(inp.p>0?mx:mx*.45)-wolno*.35-S.w.x)*j;S.w.z+=(-inp.r*4.2-S.w.z)*j;S.w.y+=(-inp.y*.25-S.w.y)*j;const a=S.w.length()*dt;if(a>1e-7)S.q.multiply(dq.setFromAxisAngle(tv.copy(S.w).normalize(),a)).normalize();S.g=S.w.x*V/G+up.y;EU.setFromQuaternion(S.q);S.tp=EU.x;S.tr=-EU.z}
 osie();tv.copy(fw).multiplyScalar(V);tv.y-=wolno*17;if(S.ground&&S.tp<.05)tv.y=Math.min(0,tv.y);S.vel.lerp(tv,1-Math.exp(-dt*(S.ground?12:7)));S.pos.addScaledVector(S.vel,dt);S.spd=S.vel.length();S.phi=Math.atan2(-rt.y,up.y);S.theta=Math.asin(clamp(fw.y,-1,1));
 if(S.spd>340&&!S.mach){S.mach=true;boom();msg('Bariera dźwięku przekroczona!');for(let i=0;i<36;i++){const a=i/36*TAU;tv.copy(S.pos).addScaledVector(rt,Math.cos(a)*5).addScaledVector(up,Math.sin(a)*5);emit(tv,new V3().copy(rt).multiplyScalar(Math.cos(a)*14).addScaledVector(up,Math.sin(a)*14).addScaledVector(S.vel,.55),'#ffffff',3,1.1,9)}}else if(S.spd<320)S.mach=false;
 const h2=hs(S.pos.x,S.pos.z),r=rasAt(S.pos.x,S.pos.z),a2=S.pos.y-h2;if(r&&r<255&&a2<r/4+.8)return crash('F-16 uderzył w budynek');if(r===255&&a2<1.8)return crash('Woda! F-16 zatonął');
 for(const s of[-4.6,4.6]){tv.copy(S.pos).addScaledVector(rt,s);const q=rasAt(tv.x,tv.z);if(q&&q<255&&tv.y-hs(tv.x,tv.z)<q/4)return crash('Skrzydło trafiło w budynek')}
 if(a2<=hgt()){if(!S.ground){if(S.vel.y<-8.5||Math.abs(S.phi)>.42||S.theta<-.25)return crash(S.vel.y<-8.5?'Zbyt twarde lądowanie':'Kraksa');puff(8);beep(90,.12);S.ground=true;if(nearPas(S.pos.x,S.pos.z,22))msg('Lądowanie na pasie!')}S.pos.y=h2+hgt();if(S.vel.y<0)S.vel.y=0}else if(a2>hgt()+.4)S.ground=false;
 const dol=S.pos.y-h2;if(dol<90&&V<115)S.gear=true;else if(dol>25&&V>118||dol>130)S.gear=false}
// A380: dużo masy, spokojne reakcje. Komputer pilnuje przechyłu i pochylenia, jak w prawdziwym Airbusie
function fizAirbus(dt){const G=9.81;osie();const gh=hs(S.pos.x,S.pos.z),agl=S.pos.y-gh-hgt(),easy=opt.ster==='latwe'||S.back!=null;let V=S.bv??=Math.max(0,S.vel.length());S.alpha=0;const luz=S.thr<.04;
 const cel=S.ground?(luz?0:S.thr*270):58+S.thr*205,ham=keys.KeyB?(S.ground?5.2:2.6):S.ground&&luz?1.6:0;V+=(clamp((cel-V)*.11,S.ground?-.4:-1.9,S.ground?.4+S.thr*2.7:.8+S.thr*2.6)-ham-(S.ground?0:fw.y*G*.55))*dt;V=S.bv=Math.max(S.ground?0:20,V);const wolno=clamp((64-V)/18,0,1);S.prze=!S.ground&&wolno>.1;let yaw=Math.atan2(-fw.x,-fw.z),om=0;
 if(S.ground){S.tp+=((V>69&&inp.p>0?.19*inp.p:V>88?.085:0)-S.tp)*Math.min(1,dt*1.3);S.tr*=1-Math.min(1,dt*4);yaw-=(inp.r||inp.y)*Math.min(.24,V*.05,5/Math.max(V,1))*dt;S.q.setFromEuler(EU.set(S.tp,yaw,-S.tr));if(V>72&&!S.vr&&S.mode){S.vr=1;msg(touch?'Rotate! Drążek do siebie':opt.os==='odwr'?'Rotate! Strzałka w górę':'Rotate! Strzałka w dół');beep(880,.12)}}
 else{let r=inp.r,p=inp.p;if(S.back!=null)r=clamp(S.back*1.5,-1,1);const mb=easy?.84:1.17,sk=1-wolno*.5;
  if(easy){let tp=p*(p>0?.34:.26)+(p===0?.012:0);tp=Math.max(tp,-(Math.min(.05,3.4/V)+Math.max(0,agl)*.3/V));if(wolno>0)tp=Math.min(tp,.16-wolno*.5);S.tp+=clamp((tp-S.tp)*1.15,-.13,.15)*dt;S.tr+=clamp((r*mb-S.tr)*1.25,-.4,.4)*dt}
  else{S.w.x+=((p*.13-wolno*.1)*sk-S.w.x)*Math.min(1,dt*2.2);S.w.z+=(r*.36-S.w.z)*Math.min(1,dt*2.4);S.tp=clamp(S.tp+S.w.x*dt,-.27,.52);S.tr=clamp(S.tr+S.w.z*dt,-mb,mb);if(Math.abs(r)<.05&&Math.abs(S.tr)>.58)S.tr-=Math.sign(S.tr)*dt*.12}
  om=G*Math.tan(S.tr)/Math.max(V,60)+inp.y*.03;yaw-=om*dt;S.q.setFromEuler(EU.set(S.tp,yaw,-S.tr))}
 S.g=Math.hypot(1,om*V/G);osie();const pod=S.ground?0:clamp((95-V)/40,0,1)*.045;tv.copy(fw).multiplyScalar(V);tv.y-=pod*V+wolno*11;if(!S.ground&&agl<30&&tv.y<0)tv.y*=.72+agl/107;if(S.ground&&(S.tp<.06||V<66))tv.y=Math.min(0,tv.y);S.vel.lerp(tv,1-Math.exp(-dt*(S.ground?10:2.4)));S.pos.addScaledVector(S.vel,dt);S.spd=S.vel.length();S.phi=Math.atan2(-rt.y,up.y);S.theta=S.tp;
 const h2=hs(S.pos.x,S.pos.z),a2=S.pos.y-h2;if(rasAt(S.pos.x,S.pos.z)===255&&a2<hgt()+.2)return crash(S.vel.y>-4?'Wodowanie! Wszyscy cali, samolot do suszenia':'Airbus w wodzie');
 for(const [a,b,c]of[[34,0,-3],[12,0,-4.2],[-10,0,-4],[-30,0,0],[0,14,-4],[0,-14,-4],[-8,27,-2.4],[-8,-27,-2.4],[-18,39,1],[-18,-39,1]]){tv.copy(S.pos).addScaledVector(fw,a).addScaledVector(rt,b).addScaledVector(up,c);const q=rasAt(tv.x,tv.z),h=tv.y-hs(tv.x,tv.z);if(q&&q<255&&h<q/4)return crash(b?'Skrzydło trafiło w budynek':'Airbus uderzył w budynek');if(!S.ground&&h<-1.2)return crash(b?'Skrzydło zahaczyło o ziemię':'Kraksa')}
 if(a2<=hgt()){if(!S.ground){const v=-S.vel.y;if(v>6||Math.abs(S.phi)>.2||S.theta<-.07)return crash(v>6?'Zbyt twarde lądowanie':'Kraksa');S.ground=true;S.vr=1;puff(18,'#e8e8e8');beep(v>3?70:110,.2);if(S.mode){const [s,b]=pdW(S.pos.x,S.pos.z);msg(s>-60&&s<pdL+60&&Math.abs(b)<34?(v<1.6?'Jak po maśle! Pasażerowie biją brawo':v<3.6?'Lądowanie na pasie. Dziękujemy za wspólny lot':'Twardo, ale wszyscy cali')+(V>40?(touch?'':'. B: hamulce'):''):'Lądowanie w polu. Pasażerowie proszą o autobus')}}S.pos.y=h2+hgt();if(S.vel.y<0)S.vel.y=0}else if(a2>hgt()+.5)S.ground=false;
 const dol=S.pos.y-h2;if(dol<320&&V<118&&S.vel.y<1)S.gear=true;else if(dol>45&&S.vel.y>1||V>125)S.gear=false;if(S.mode&&!S.ground&&!S.kom&&dol>420){S.kom=1;beep(990,.18);setTimeout(()=>beep(784,.3),190);msg('Tu kapitan'+(pil()?' '+pil():'')+'. Można odpiąć pasy')}
 if(dol>1100&&!S.crash){S.sm=(S.sm||0)+dt;while(S.sm>.035){S.sm-=.035;for(const [x,z]of[[14.9,-3],[-14.9,-3],[25.7,-10],[-25.7,-10]]){tv.copy(S.pos).addScaledVector(rt,x).addScaledVector(fw,z).addScaledVector(S.vel,-S.sm);tv.y-=2.5;emit(tv,acc.set(0,0,0),'#ffffff',1.5,3.4,1.2)}}}}
// dokładna wysokość dachu pod stopami: promień w dół w siatki budynków
const promien=new THREE.Raycaster(new V3(),new V3(0,-1,0),0,60);
function dach(x,z,h){const k=(x*2|0)+'_'+(z*2|0);if(S.dk===k)return S.dy;S.dk=k;const gh=hs(x,z);promien.ray.origin.set(x,gh+h+4,z);const m=farL.filter(o=>{const f=o.userData.f;return f[3]>=1&&Math.hypot(f[0]-x,f[1]-z)<f[2]});const q=promien.intersectObjects(m,false).find(q=>q.face.normal.y>.2);return S.dy=q?q.point.y:gh+h}
function podloga(x,z,nogY){const mo=naMoscie(x,z);if(mo!=null&&nogY>mo-1.4)return mo+.12;const gh=hs(x,z)+.12,r=rasAt(x,z);if(!r)return gh;if(r===255)return gh;const g=gh+r/4;return nogY<g-Math.min(4,r/8)-1.2?g:dach(x,z,r/4)}
function fizNogi(dt){S.cios=Math.max(0,(S.cios||0)-dt*1.9);const P=PV(),K=poj==='koza';osie();const bieg=keys.ShiftLeft||keys.ShiftRight||keys.KeyR,mx=touch?lerp(P.pr[0],P.pr[1],S.thr):bieg?P.pr[1]:P.pr[0];
 const f=-inp.p,yaw=Math.atan2(-fw.x,-fw.z)-inp.r*(K?2.2-S.spd*.035:2.5)*dt-S.mx;S.mx=0;const sy=Math.sin(yaw),cy=Math.cos(yaw),v=f*(f>0?mx:P.pr[0]*.7),b=inp.y*P.pr[0]*.8,k=1-Math.exp(-dt*(S.ground?(K?3.5:9):1.1));
 S.vel.x+=(-sy*v+cy*b-S.vel.x)*k;S.vel.z+=(-cy*v-sy*b-S.vel.z)*k;const y=S.pos.y;
 // ściany i woda zatrzymują, z ześlizgiem wzdłuż przeszkody
 const wolno=(x,z)=>{{const g=zasieg();if(x<g[0]+20||z<g[1]+20||x>g[2]-20||z>g[3]-20)return false}for(const [a,c] of[[0,0],[P.r,0],[-P.r,0],[0,P.r],[0,-P.r]]){const q=rasAt(x+a,z+c);if(q===255&&naMoscie(x,z)!=null&&y>naMoscie(x,z)-1.4)continue;if(q===255&&S.ground&&!a&&!c){if((S.wm=(S.wm||0)-1)<0){S.wm=500;msg(K?'Koza nie lubi wody':'Dalej jest woda')}return false}if(q&&q<255&&podloga(x+a,z+c,y)>y+P.stopien)return false}return true};
 const nx=S.pos.x+S.vel.x*dt,nz=S.pos.z+S.vel.z*dt,uw=!wolno(S.pos.x,S.pos.z);if(uw||wolno(nx,nz)){S.pos.x=nx;S.pos.z=nz}else if(wolno(nx,S.pos.z)){S.pos.x=nx;S.vel.z*=.8}else if(wolno(S.pos.x,nz)){S.pos.z=nz;S.vel.x*=.8}else{S.vel.x*=.5;S.vel.z*=.5}
 if(uw&&S.ground){const w=wolne(S.pos.x,S.pos.z);if(Math.hypot(w[0]-S.pos.x,w[1]-S.pos.z)<14&&rasAt(S.pos.x,S.pos.z)<255&&podloga(S.pos.x,S.pos.z,y)>y+P.stopien){S.pos.x=lerp(S.pos.x,w[0],.05);S.pos.z=lerp(S.pos.z,w[1],.05)}}
 const p=podloga(S.pos.x,S.pos.z,y),r=rasAt(S.pos.x,S.pos.z),nad=p<=y+P.stopien;
 if(S.ground){if(nad&&y-p<.75){S.pos.y=lerp(y,p,1-Math.exp(-dt*18));if(!r)Object.assign(S.suche,{x:S.pos.x,z:S.pos.z,a:yaw})}else if(nad){S.ground=false;S.vel.y=0}}
 else{S.vel.y-=16*dt;S.pos.y+=S.vel.y*dt;if(nad&&S.pos.y<=p&&S.vel.y<=0){if(r===255&&p<=hs(S.pos.x,S.pos.z)+.2){crash(K?'Plusk! Koza nie umie pływać':'Plusk! Trzeba było iść mostem');return}if(!K&&S.vel.y<-17){crash('Au! Za wysoki skok');return}if(K&&S.vel.y<-12)beep(80,.1);S.pos.y=p;S.ground=true;S.vel.y=0}}
 S.tr=lerp(S.tr,K?inp.r*clamp(S.spd/20,0,1)*.22:0,.05);S.q.setFromEuler(EU.set(0,yaw,-S.tr));S.spd=Math.hypot(S.vel.x,S.vel.z);S.phi=S.theta=S.alpha=0}
function cios(){if(poj!=='pieszy'||!S.run||S.paused||S.crash||S.cios>0)return;S.cios=1;if(AC){const s=AC.createBufferSource(),g=AC.createGain(),f=AC.createBiquadFilter(),t=AC.currentTime+.12;s.buffer=S.nb;f.type='bandpass';f.Q.value=1.4;f.frequency.setValueAtTime(700,t);f.frequency.exponentialRampToValueAtTime(3200,t+.16);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.5,t+.08);g.gain.linearRampToValueAtTime(0,t+.24);s.connect(f).connect(g).connect(mst);s.start(t);s.stop(t+.3)}}
function skok(){if(!S.ground)return;const P=PV();S.vel.y=P.skok+S.spd*(poj==='koza'?.42:.09);S.ground=false;S.pos.y+=.05;poj==='koza'?mee():beep(150,.05)}
function mee(){if(!AC)return;const t=AC.currentTime,o=AC.createOscillator(),g=AC.createGain(),l=AC.createOscillator(),lg=AC.createGain(),f=AC.createBiquadFilter();o.type='sawtooth';const h=330+Math.random()*90;o.frequency.setValueAtTime(h*.9,t);o.frequency.linearRampToValueAtTime(h*1.1,t+.12);o.frequency.linearRampToValueAtTime(h*.82,t+.75);l.frequency.value=11;lg.gain.value=.16;f.type='bandpass';f.frequency.value=1150;f.Q.value=1.1;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.42,t+.06);g.gain.setValueAtTime(.42,t+.5);g.gain.linearRampToValueAtTime(0,t+.8);l.connect(lg).connect(g.gain);o.connect(f).connect(g).connect(mst);o.start(t);l.start(t);o.stop(t+.8);l.stop(t+.8)}
function physics(dt){if(nogi())return fizNogi(dt);if(poj==='f16')return fizF16(dt);if(air8())return fizAirbus(dt);if(poj==='dron')return fizDron(dt);if(poj==='heli')return fizHeli(dt);if(lodz())return fizLodz(dt);if(poj==='miotla')return fizMiotla(dt);
 const G=9.81,Q=.02,easy=opt.ster==='latwe';
 fw.set(0,0,-1).applyQuaternion(S.q);up.set(0,1,0).applyQuaternion(S.q);rt.set(1,0,0).applyQuaternion(S.q);
 const V=S.vel.length(),Vs=Math.max(V,1);S.spd=V;vd.copy(S.vel).divideScalar(Vs);
 tv.copy(S.vel).applyQuaternion(iq.copy(S.q).invert());const al=V>1.5?Math.atan2(-tv.y,Math.max(-tv.z,.01)):0,be=V>3?Math.atan2(tv.x,Math.max(-tv.z,.01)):0,ad=al/D2R;S.alpha=ad;
 let cl=.3+.09*ad;if(ad>14)cl=Math.max(.55,1.56-.09*(ad-14));if(ad<-14)cl=Math.min(-.5,-.96-.06*(ad+14)*-1);
 const phi=Math.atan2(-rt.y,up.y),theta=Math.asin(clamp(fw.y,-1,1));S.phi=phi;S.theta=theta;
 acc.set(0,-G,0);if(V>.5){tv.crossVectors(rt,vd).normalize();acc.addScaledVector(tv,Q*V*V*cl);acc.addScaledVector(vd,-Q*V*V*(.045+.06*cl*cl));acc.addScaledVector(rt,-.05*V*V*be*.6)}
 acc.addScaledVector(fw,S.thr*5.2*(1-V/88));
 const eff=clamp(V/28,.12,1.15);let pr,rr,yr;const sf=Math.sin(phi),cf=Math.cos(phi);
 if(S.ground){const tp=V<14?7:clamp(2.5+11*inp.p,0,13);pr=(tp*D2R-theta)*3;rr=-phi*4;yr=(inp.y||inp.r)*clamp(V/4,0,1)*.7}
 else if(easy){let pt=inp.r*62*D2R,gc=inp.p*(inp.p>0?26:34)*D2R;if(S.back!=null){let d=S.back;pt=clamp(d*1.2,-.8,.8)}
  if(V<23)gc=Math.min(gc,lerp(-.22,.12,clamp((V-16)/7,0,1)));const agl=S.pos.y-hs(S.pos.x,S.pos.z)-HG;if(agl<40)gc=Math.max(gc,-.05-agl*.013);
  const need=clamp((G*Math.cos(gc)/Math.max(.42,cf)/(Q*Math.max(V*V,250))-.3)/.09,-4,12.5)*D2R,wt=G*Math.tan(clamp(phi,-1.15,1.15))/Vs;
  pr=wt*sf+clamp((gc+need*cf-theta)*2.1,-.75,.75);rr=clamp((pt-phi)*2.7,-1.9,1.9);yr=wt*cf+inp.y*.45+be*2;S.gc=gc}
 else{const wt=G*sf/Vs;pr=inp.p*(inp.p>0?1.15*clamp(1-(ad-11)/7,.05,1):.85)*eff-(ad-3)*D2R*(ad>14?2.6:1.5)*eff+(Math.abs(phi)<1.4?wt*sf*.6:0);rr=inp.r*2.3*eff+(ad>14?Math.sin(S.t*7)*.5:0);yr=inp.y*.6*eff+be*2.2+wt*cf*.85}
 const k=1-Math.exp(-dt*(S.ground?8:6));S.w.x+=(pr-S.w.x)*k;S.w.y+=(-yr-S.w.y)*k;S.w.z+=(-rr-S.w.z)*k;
 const a=S.w.length()*dt;if(a>1e-7)S.q.multiply(dq.setFromAxisAngle(tv.copy(S.w).normalize(),a)).normalize();
 S.vel.addScaledVector(acc,dt);S.pos.addScaledVector(S.vel,dt);
 const gh=hs(S.pos.x,S.pos.z),r=rasAt(S.pos.x,S.pos.z),agl=S.pos.y-gh;
 if(r&&r<255&&agl<r/4+.5)return crash('Zahaczyłeś o budynek');
 if(r===255&&agl<1.6)return crash('Woda! Dwupłat nie pływa');
 for(const s of[-4,4]){tv.copy(S.pos).addScaledVector(rt,s);const q=rasAt(tv.x,tv.z);if(q&&q<255&&tv.y-hs(tv.x,tv.z)<q/4)return crash('Skrzydło trafiło w budynek')}
 if(agl<=HG){const vs=S.vel.y;if(!S.ground){if(vs<-5.5||Math.abs(phi)>.45||theta<-.28)return crash(vs<-5.5?'Zbyt twarde lądowanie':'Kraksa');if(V>12){beep(vs<-2.5?90:140,.12);puff(5);if(nearPas(S.pos.x,S.pos.z,20))msg('Czyste lądowanie na pasie!')}}
  S.ground=true;S.pos.y=gh+HG;if(S.vel.y<0)S.vel.y=0;const lat=S.vel.dot(rt);S.vel.addScaledVector(rt,-lat*Math.min(1,dt*7));const f=(keys.KeyB||S.thr<.03?3.2:.35)*dt,v2=Math.hypot(S.vel.x,S.vel.z);if(v2>0)S.vel.multiplyScalar(Math.max(0,1-f/Math.max(v2,f)));}
 else if(agl>HG+.25)S.ground=false;
}
const r255=()=>rasAt(S.pos.x,S.pos.z)===255;
function crash(t){if(S.crash)return;S.ha=Math.atan2(-fw.x,-fw.z);S.crash=2.6;S.vel.set(0,0,0);plane.visible=false;if(nogi()){puff(r255()?30:6,r255()?'#d8ecf5':'#d9cbb0')}else if(air8()){puff(90,'#4a4540');puff(40,'#ff9b45')}else if(poj==='samolot'||poj==='f16'||poj==='heli'){puff(46,'#4a4540');puff(16,'#ff9b45')}else if(poj==='dron'){puff(9,'#4a4540')}else{puff(26,'#b98cff');puff(16,'#ffd76a')}if(nogi()){if(poj==='koza')mee();else beep(110,.2)}else boom();msg(t,true);S.krak=(S.krak||0)+1}
function puff(n,c='#d9cbb0'){for(let i=0;i<n;i++)emit(S.pos,new V3((Math.random()-.5)*16,Math.random()*11,(Math.random()-.5)*16),c,2+Math.random()*3,1.6+Math.random()*1.6,5)}
const tc=new THREE.Color();function emit(p,v,c,s,l,g){const d=smokeD[smokeI];Object.assign(d,{x:p.x,y:p.y,z:p.z,vx:v.x,vy:v.y,vz:v.z,s,l,m:l,g});tc.set(c);smoke.geometry.attributes.c.setXYZ(smokeI,tc.r,tc.g,tc.b);smokeI=(smokeI+1)%smokeN}
function smokeStep(dt){const A=smoke.geometry.attributes.a,C=smoke.geometry.attributes.c;smokeD.forEach((d,i)=>{if(d.l<=0){C.setW(i,0);return}d.l-=dt;d.s+=d.g*dt;const k=1-dt*1.2;d.vx*=k;d.vy*=k;d.vz*=k;d.x+=d.vx*dt;d.y+=d.vy*dt;d.z+=d.vz*dt;A.setXYZW(i,d.x,d.y,d.z,d.s*2);C.setW(i,clamp(d.l/d.m,0,1)*.9)});A.needsUpdate=C.needsUpdate=true}

function readInput(dt){let p=0,r=0,y=0;const K=keys;if(K.ArrowDown||K.KeyS)p+=1;if(K.ArrowUp||K.KeyW)p-=1;if(K.ArrowRight||K.KeyD)r+=1;if(K.ArrowLeft||K.KeyA)r-=1;if(K.KeyE)y+=1;if(K.KeyQ)y-=1;
 if(joy.on){r=joy.x;p=joy.y}y+=joy.yaw;let t=0;if(K.ShiftLeft||K.ShiftRight||K.KeyR)t+=1;if(K.KeyF||K.KeyZ)t-=1;
 const gp=navigator.getGamepads?.()[0];if(gp){const d=v=>Math.abs(v)<.12?0:v;r+=d(gp.axes[0]||0);p+=d(gp.axes[1]||0);y+=d(gp.axes[2]||0);t+=(gp.buttons[7]?.value||0)-(gp.buttons[6]?.value||0);if(gp.buttons[0]?.pressed&&!S.gb)akcja();S.gog=S.gb=gp.buttons[0]?.pressed}
 if(opt.os==='odwr'&&!nogi()&&!lodz()&&!(smig()&&opt.ster==='latwe'))p=-p;const s=1-Math.exp(-dt*(poj==='dron'?13:7));inp.p+=(clamp(p,-1,1)-inp.p)*s;inp.r+=(clamp(r,-1,1)-inp.r)*s;inp.y+=(clamp(y,-1,1)-inp.y)*s;
 if(smig()&&opt.ster==='latwe'){if(!S.gd)S.thr+=(.5+clamp(t,-1,1)*.5-S.thr)*(1-Math.exp(-dt*9))}else if(!nogi())S.thr=clamp(S.thr+(t-(lodz()&&!joy.on?p:0))*dt*(poj==='dron'?1.1:.55),0,1)}

// ---------- kamera ----------
const fk=new V3(),camP=new V3(),camL=new V3(),ct=new V3(),fl=new V3();
const fpv=()=>poj==='dron'&&S.cam===1&&S.mode;
function cam(dt){const c=S.cam,P=PV();let f=62;if(S.mode==='bitwa'&&(keys.KeyV||S.pat)&&BB.cel){tv.copy(BB.cel.pos).sub(S.pos).normalize();parts.pilot.visible=true;ct.copy(S.pos).addScaledVector(tv,-14);ct.y+=3.6;ct.y=Math.max(ct.y,hs(ct.x,ct.z)+1.5);if(S.snap)camP.copy(ct);camP.addScaledVector(S.vel,dt).lerp(ct,1-Math.exp(-dt*7));camera.position.copy(camP);camera.up.set(0,1,0);camera.lookAt(BB.cel.pos);S.snap=false;return}if(nogi()){veh.pieszy.visible=poj==='pieszy'&&c!==1;veh.koza.userData.jezdziec.visible=c!==1;const K=poj==='koza',oy=K?1.95:1.62;ct.set(0,oy,K?-.05:-.12).applyQuaternion(S.q).add(S.pos);
  if(c===1){const k=S.snap?1:1-Math.exp(-dt*22);if(S.snap)camP.copy(ct);camP.lerp(ct,k);camP.x=ct.x;camP.z=ct.z;camera.position.copy(camP);camera.quaternion.copy(S.q).multiply(dq.setFromEuler(new THREE.Euler(-.04+(S.cp||0),0,0)));camera.up.set(0,1,0);f=72}
  else if(c===2){if(S.snap||fl.distanceTo(S.pos)>(K?60:32)){const q=wolne(S.pos.x+fw.x*(K?26:13)+rt.x*6,S.pos.z+fw.z*(K?26:13)+rt.z*6);fl.set(q[0],hs(q[0],q[1])+1.7,q[1])}camera.position.copy(fl);camera.up.set(0,1,0);camera.lookAt(ct);f=clamp(700/Math.max(9,fl.distanceTo(S.pos)),22,60)}
  else{const d=c===3?P.tyl3:P.tyl,cp=S.cp||0,h=(c===3?P.tyl3*.42:P.gora-oy+.1);tv.set(-fw.x*d*Math.cos(cp),h-Math.sin(cp)*d,-fw.z*d*Math.cos(cp));let q=1;for(let i=1;i<=10;i++){const u=i/10,x=ct.x+tv.x*u,z=ct.z+tv.z*u,y=ct.y+tv.y*u,g=hs(x,z),r=rasAt(x,z);if(y<g+.3||r&&r<255&&y<g+r/4+.2&&S.pos.y<g+r/4-1.5){q=Math.max(.16,u-.12);break}}
   S.cq=S.snap?q:q<(S.cq??1)?q:lerp(S.cq,q,1-Math.exp(-dt*3));tv.multiplyScalar(S.cq).add(ct);const k=S.snap?1:1-Math.exp(-dt*12);if(S.snap)camP.copy(tv);else{camP.x+=S.vel.x*dt;camP.z+=S.vel.z*dt;camP.lerp(tv,k)}camP.y=Math.max(camP.y,hs(camP.x,camP.z)+.25);camera.position.copy(camP);camL.copy(ct).addScaledVector(fw,P.patrz);camL.y+=Math.sin(cp)*P.patrz-.15;camera.up.set(0,1,0);camera.lookAt(camL);f=62+S.spd*.5}
  if(camera.aspect<.8)f*=1.15;if(Math.abs(camera.fov-f)>.05){camera.fov=S.snap?f:lerp(camera.fov,f,.08);camera.updateProjectionMatrix()}S.snap=false;return}parts.pilot.visible=c!==1;veh.dron.visible=poj==='dron'&&c!==1;veh.f16.userData.kabina(c===1);veh.heli.userData.kabina(c===1);veh.airbus.userData.kabina(S.mode&&!S.crash?c:0);veh.motorowka.userData.kabina(c===1);veh.miotla.userData.rider.visible=c!==1;
 if(c===1&&poj==='dron'){ct.set(0,.07,-.1).applyQuaternion(S.q).add(S.pos);camera.position.copy(ct);if(opt.ster==='latwe'){EU.setFromQuaternion(S.q);camera.quaternion.setFromEuler(EU.set(EU.x*.42-.03,EU.y,EU.z*.85))}else camera.quaternion.copy(S.q).multiply(dq.setFromEuler(new THREE.Euler(.4,0,0)));f=camera.aspect<1?88:82}
 else if(c===1&&poj==='miotla'){ct.set(0,.66,-.02).applyQuaternion(S.q).add(S.pos);camera.position.copy(ct);camera.quaternion.copy(S.q).multiply(dq.setFromEuler(new THREE.Euler(-.12,-inp.r*.15,0)));f=74}
 else if(c===1&&air8()){ct.set(-.5,1.52,-32.1).applyQuaternion(S.q).add(S.pos);camera.position.copy(ct);camera.quaternion.copy(S.q).multiply(dq.setFromEuler(new THREE.Euler(-.1,0,0)));f=74}
 else if(c===2&&air8()){const o=veh.airbus.userData.okno;tv.set(-3.72,2.42,11.5);ct.copy(tv).applyQuaternion(S.q).add(S.pos);camera.position.copy(ct);dq.setFromEuler(new THREE.Euler(-.2,Math.PI*.36,0,'YXZ'));camera.quaternion.copy(S.q).multiply(dq);o.quaternion.copy(dq);o.position.set(0,0,-.32).applyQuaternion(dq).add(tv);f=60}
 else if(c===1&&lodz()){ct.set(-.5,1.72,.42).applyQuaternion(S.q).add(S.pos);camera.position.copy(ct);camera.quaternion.copy(S.q).multiply(dq.setFromEuler(new THREE.Euler(-.05-S.tp*.6,-inp.r*.18,0)));f=74}
 else if(c===1&&poj==='heli'){ct.set(.5,.62,-2.75).applyQuaternion(S.q).add(S.pos);camera.position.copy(ct);camera.quaternion.copy(S.q).multiply(dq.setFromEuler(new THREE.Euler(-.05-S.theta*.35,-inp.r*.12,0)));f=74}
 else if(c===1&&poj==='f16'){ct.set(0,1.34,-3.9).applyQuaternion(S.q).add(S.pos);camera.position.copy(ct);camera.quaternion.copy(S.q).multiply(dq.setFromEuler(new THREE.Euler(-.05,-inp.r*.05,0)));f=72+S.ab*5}
 else if(c===1){ct.set(0,1.02,.32).applyQuaternion(S.q).add(S.pos);camera.position.copy(ct);camera.quaternion.copy(S.q);camera.quaternion.multiply(dq.setFromEuler(new THREE.Euler(-.06+inp.p*.05,-inp.r*.12,0)));f=74}
 else if(c===2){if(S.snap||fl.distanceTo(S.pos)>PV().tyl*24){fl.copy(S.pos).addScaledVector(S.vel,Math.min(3.2,PV().tyl*.24,300/Math.max(1,S.spd))).addScaledVector(rt,PV().tyl*1.9);fl.y=Math.max(fl.y+PV().tyl*.4,hs(fl.x,fl.z)+(rasAt(fl.x,fl.z)%255)/4+1+PV().tyl*.2)}camera.position.copy(fl);camera.up.set(0,1,0);camera.lookAt(S.pos);f=clamp(PV().tyl*192/Math.max(PV().tyl*2.2,fl.distanceTo(S.pos)),14,60)}
 else{const dz=smig()||lodz(),back=c===3?P.tyl3:P.tyl,h=c===3?P.tyl3*.3:P.gora;ct.set(fw.x,dz?0:fw.y*.75,fw.z);const kx=dz?.35:.75;if(dz){const q=Math.hypot(fw.x,fw.z)||1;ct.set(fw.x/q,(lodz()?0:clamp(S.vel.y/Math.max(12,S.spd),-1,1)*kx),fw.z/q)}fk.copy(ct);if(ct.lengthSq()<.05)ct.copy(up);ct.normalize().multiplyScalar(-back).add(S.pos);ct.y+=h;const k=S.snap?1:1-Math.exp(-dt*5.2);if(S.snap)camP.copy(ct);else{camP.addScaledVector(S.vel,dt);camP.lerp(ct,k);if(poj!=='samolot'){tv.copy(camP).sub(S.pos);const l=tv.length(),mx=back*1.55;if(l>mx)camP.copy(S.pos).addScaledVector(tv,mx/l)}}
  const gh=hs(camP.x,camP.z)+(air8()?3:poj==='samolot'||poj==='f16'||poj==='heli'?1.4:.5);if(camP.y<gh)camP.y=gh;camera.position.copy(camP);camL.copy(S.pos).addScaledVector(dz?fk:fw,P.patrz);camL.y+=poj==='miotla'?-1.75:poj==='f16'?-1.6:air8()?-3:P.patrz*.069;camera.up.set(0,1,0).lerp(up,dz?.12:.28).normalize();camera.lookAt(camL);f=air8()?52+Math.min(10,S.spd*.04):poj==='f16'?58+Math.min(20,S.spd*.045)+S.ab*3:60+S.spd*(poj==='heli'?.13:.22);if(poj==='f16'&&!S.paused&&S.g>5.5){const a=(S.g-5.5)*.02;camera.position.x+=(Math.random()-.5)*a;camera.position.y+=(Math.random()-.5)*a}}
 if(camera.aspect<.8)f*=1.2;if(Math.abs(camera.fov-f)>.05){camera.fov=S.snap?f:lerp(camera.fov,f,.08);camera.updateProjectionMatrix()}S.snap=false}

// ---------- zadania ----------
let gates=[],gi=0,mt=0,beam,ring,pacz=[],pi=0,score=0;const odkryte=new Set(store.get('miejsca',[]));
const gM=[new THREE.MeshStandardMaterial({color:'#e0161f',emissive:'#e0161f',emissiveIntensity:.75,roughness:.4}),new THREE.MeshStandardMaterial({color:'#fff',emissive:'#fff',emissiveIntensity:.3,roughness:.5,transparent:true,opacity:.6})];
// droga 871: punkty z odległością od startu
let TP=[],TL=0;function ustawTrase(){const T=lodz()?RZ:pnTr()?TRN:TRA,q=mia()!=='tarnobrzeg'?[...T].reverse():T;linia=lodz()?null:linie[pnTr()?'n':'e'];let d=0;TP=q.map(([x,z],i)=>{if(i)d+=Math.hypot(x-q[i-1][0],z-q[i-1][1]);return[x,z,d]});TL=d}
function naTrasie(d){let i=1;while(i<TP.length-1&&TP[i][2]<d)i++;const a=TP[i-1],b=TP[i],t=clamp((d-a[2])/(b[2]-a[2]||1),0,1);return{x:lerp(a[0],b[0],t),z:lerp(a[1],b[1],t),a:Math.atan2(-(b[0]-a[0]),-(b[1]-a[1]))}}
function postepTrasy(){let best=1e9,pd=S.prog;for(let i=1;i<TP.length;i++){const a=TP[i-1],b=TP[i];if(b[2]<S.prog-600||a[2]>S.prog+2600)continue;const dx=b[0]-a[0],dz=b[1]-a[1],l=dx*dx+dz*dz||1,t=clamp(((S.pos.x-a[0])*dx+(S.pos.z-a[1])*dz)/l,0,1),d=Math.hypot(S.pos.x-a[0]-dx*t,S.pos.z-a[1]-dz*t);if(d<best){best=d;pd=a[2]+(b[2]-a[2])*t}}S.zbocz=best;if(best<(air8()?1300:700))S.prog=Math.max(S.prog,pd)}
const mkGate=(x,y,z,a)=>{const o=new THREE.Mesh(new THREE.TorusGeometry(19,1.3,10,40),gM[1]);o.position.set(x,y,z);o.rotation.y=a;scene.add(o);gates.push(o);return o};
let BB=null;function clearMission(){BB?.sprzataj();for(const k in linie)linie[k].visible=false;S.sp=null;gates.forEach(g=>scene.remove(g));gates=[];pacz.forEach(p=>scene.remove(p.o));pacz=[];beam.visible=ring.visible=false;gi=pi=score=mt=0}
function startMode(m){const cz=m==='trasa'?(pnTr()?MIASTA.sandomierz:MIASTA.stalowa):m==='lot'||m==='bitwa'?MI():null;if(cz&&!cz.ok()){$('lad').hidden=false;prog(extPr,extT||'Wczytuję mapę…');cz.wcz().then(()=>{$('lad').hidden=true;startMode(m)}).catch(e=>{console.error(e);$('lad').hidden=true;msg('Nie udało się wczytać tej części mapy. Spróbuj ponownie.',true)});return}
 S.boj=m==='bitwa';S.og=false;clearMission();setPoj();if((nogi()||lodz())&&(m==='wyscig'||m==='poczta'))m='lot';S.cam=poj==='dron'?1:0;S.mode=m;S.run=true;S.paused=false;S.t=0;S.krak=0;document.body.className='gra';sizeHud();$('menu').hidden=$('koniec').hidden=$('pauza').hidden=true;
 if(m==='wyscig'){BR().forEach((b,i)=>{const o=new THREE.Mesh(new THREE.TorusGeometry(19,1.3,10,40),gM[1]);const y=hs(b[0],b[1])+b[2]+(poj==='f16'?45:0),a=BR()[Math.max(0,i-1)],c=BR()[Math.min(BR().length-1,i+1)];o.position.set(b[0],y,b[1]);o.rotation.y=Math.atan2(c[0]-a[0],c[1]-a[1]);scene.add(o);gates.push(o)});markGate();spawn(true);
  S.pos.set(230,hs(230,-2450)+75,-2450);msg('Przeleć przez '+BR().length+' bram. Czerwona to następna.');if(poj==='f16')S.pos.y+=60;if(air8())S.pos.y+=130}
 else if(m==='bitwa'){S.smoke=false;BB.start()}
 else if(m==='trasa'){ustawTrase();if(linia)linia.visible=true;S.prog=0;S.traf=0;S.wt=0;const od=poj==='f16',co=air8()?3000:od?2000:nogi()?500:lodz()?700:1000;for(let d=co;d<TL-300;d+=co){const p=naTrasie(d);mkGate(p.x,lodz()?rzekaY(p.x,p.z)+.5:hs(p.x,p.z)+(air8()?170:od?95:nogi()?3.2:poj==='samolot'||poj==='heli'?55:42),p.z,p.a).userData.d=d}markGate();S.sp={...naTrasie(0),h:air8()?60:od?40:75};spawn(true);if(lodz())msg(`Płyń Wisłą do ${cel2().dop}. ${touch?'Suwak: gaz, drążek: ster':'W: gaz, A i D: ster'}`);else msg(`${nogi()?'Ruszaj':'Leć'} wzdłuż głównej drogi do ${cel2().dop}. To ${Math.round(TL/1000)} km`)}
 else{const sw=m==='lot'&&obce()&&!nogi()&&!lodz();if(sw)S.sp={...MI().sp};spawn(sw||opt.start==='powietrze');if(sw)msg(MI().n+' na wprost. Miejsca do odkrycia są na mapie');else if(m==='poczta'){setTarget();msg('Zrzuć paczkę w czerwony krąg – '+(touch?'przycisk Zrzut':'klawisz spacja'))}else if(air8())msg(S.ground?(touch?'Suwak gazu do końca i czekaj na komendę Rotate':'Trzymaj Shift i czekaj na komendę Rotate'):'Skręcaj wcześnie: to 500 ton');else if(lodz())msg(touch?'Suwak: gaz. Drążek: ster. W dół przy zerowym gazie: wstecz':'W: więcej gazu, S: mniej i wstecz, A i D: ster');else msg(nogi()?(touch?'Drążek: ruch i skręt. Suwak: tempo':'Strzałki lub WASD: ruch. Shift: '+(poj==='koza'?'galop. Spacja: skok':'bieg. Spacja: skok. X: miecz')):poj==='f16'?(S.ground?(touch?'Gaz do końca, a po rozpędzeniu drążek do siebie':'Trzymaj Shift do pełnego dopalacza, przy 240 km/h strzałka w dół'):'Pełny gaz włącza dopalacz. B – hamulec aerodynamiczny'):poj==='heli'?(touch?'Prawy suwak: góra i dół. Drążek: lot i skręt':opt.ster==='latwe'?'Shift – w górę, strzałka w górę – do przodu, F – lądowanie':'Shift – większy skok wirnika, F – mniejszy. Zawis jest mniej więcej w połowie'):poj==='dron'?(touch?'Prawy suwak: góra i dół. Drążek: lot i skręt':opt.ster==='latwe'?'Shift – w górę, strzałka w górę – do przodu':'Shift – gaz. Tryb akrobacyjny: dron sam się nie poziomuje'):poj==='miotla'?(opt.imie.trim()?`Leci ${opt.imie.trim()}! `:'')+(touch?'Gaz w górę, drążek do siebie':'Shift – szybciej, strzałka w dół – w górę'):S.ground?(touch?'Przesuń gaz w górę, a potem drążek do siebie':'Shift – pełny gaz, potem strzałka w dół'):'Miłego lotu! Odkryj miejsca oznaczone na mapie')}
 if(m!=='bitwa'&&poj!=='miotla'&&pil())$('msg').textContent=pil()+'! '+$('msg').textContent;audio();info()}
const GS=()=>air8()?4.6:poj==='f16'?2.3:poj==='heli'?1.25:nogi()?.24:lodz()?.62:1;
function markGate(){gates.forEach((g,i)=>{g.material=gM[i===gi?0:1];g.visible=i>=gi&&i<gi+3;g.scale.setScalar(GS())})}
function setTarget(){const t=POCZTA[pi],y=hs(t[1],t[2]);beam.position.set(t[1],y+130,t[2]);ring.position.set(t[1],y+1.2,t[2]);beam.visible=ring.visible=true}
function akcja(){if(!S.run||S.paused||S.crash||S.mode==='bitwa')return;if(nogi())return skok();if(lodz()){beep(233,.4);beep(294,.4);return}if(S.mode==='poczta'){if(S.ground||pacz.some(p=>!p.done))return;const o=new THREE.Group();const b=new THREE.Mesh(new THREE.BoxGeometry(1.4,1.1,1.4),new THREE.MeshLambertMaterial({color:'#b98247'}));const h=new THREE.Mesh(new THREE.SphereGeometry(2.6,14,6,0,TAU,0,1.3),new THREE.MeshLambertMaterial({color:'#e0161f',side:THREE.DoubleSide}));h.position.y=3;h.scale.setScalar(.1);o.add(b,h);o.position.copy(S.pos).addScaledVector(up,-2);scene.add(o);pacz.push({o,h,v:S.vel.clone(),t:0});beep(420,.08)}
 else{S.smoke=!S.smoke;const n=poj==='miotla'?'Magiczny pył':'Dym';msg(n+(S.smoke?' włączony':' wyłączony'))}}
function mission(dt){mt+=dt;if(S.mode==='bitwa')BB.krok(dt);
 if(S.mode==='wyscig'){const g=gates[gi];if(g){g.scale.setScalar(GS()*(1+Math.sin(S.t*4)*.03));tv.copy(S.pos).sub(g.position);if(tv.length()<23*GS()+(poj==='f16'?4:0)){gi++;beep(660,.09);setTimeout(()=>beep(990,.14),90);if(gi===gates.length)endMode();else markGate()}}}
 if(S.mode==='trasa'){postepTrasy();const g=gates[gi];if(g){g.scale.setScalar(GS()*(1+Math.sin(S.t*4)*.03));if(tv.copy(S.pos).sub(g.position).length()<23*GS()+(poj==='f16'?4:nogi()?4:lodz()?3:0)){S.traf++;gi++;beep(660,.09);markGate()}else if(S.prog>g.userData.d+70){gi++;markGate()}}
  if(S.zbocz>(air8()?1600:900)&&(S.wt-=dt)<0){S.wt=9;msg('Zboczyłeś z trasy. Wróć nad czerwoną linię')}if(S.prog>TL-(air8()?700:160))return endMode()}
 if(S.mode==='poczta'){ring.scale.setScalar(1+Math.sin(S.t*3)*.05);for(const p of pacz){if(p.done)continue;p.t+=dt;const k=Math.min(1,p.t*1.6);p.h.scale.setScalar(Math.max(.1,k));p.v.y-=9.81*dt;const d=1+k*2.2;p.v.x*=1-dt*.55*d;p.v.z*=1-dt*.55*d;p.v.y*=1-dt*(k*1.0);p.o.position.addScaledVector(p.v,dt);const q=p.o.position,gh=hs(q.x,q.z)+(rasAt(q.x,q.z)%255)/4+.6;if(q.y<=gh){q.y=gh;p.done=true;p.h.visible=false;const t=POCZTA[pi],e=Math.hypot(q.x-t[1],q.z-t[2]);
   if(e<90){const pt=Math.max(10,Math.round(100-e));score+=pt;msg(`${e<15?'W punkt!':'Dostarczona'} ${Math.round(e)} m od celu, +${pt} pkt`);beep(880,.15);pi++;if(pi===POCZTA.length)return endMode();setTarget()}else{msg(`Pudło: ${Math.round(e)} m od celu. Podejdź jeszcze raz`);beep(180,.2)}}}}
 for(const m of MIEJSCA)if(!odkryte.has(m[0])&&(!S.ground||nogi())&&Math.hypot(S.pos.x-m[1],S.pos.z-m[2])<(nogi()?95:lodz()?230:170)&&S.pos.y-hs(m[1],m[2])<260){odkryte.add(m[0]);store.set('miejsca',[...odkryte]);if(S.mode==='lot'){msg(`${m[0]} – ${m[3]}`);beep(780,.1);if(odkryte.size===MIEJSCA.length)setTimeout(()=>msg('Znasz już całą okolicę z góry!'),4500)}}
}
const czas=t=>`${Math.floor(t/60)}:${(t%60).toFixed(1).padStart(4,'0')}`;
function endMode(){S.run=false;let h,p;if(S.mode==='bitwa'){[h,p]=BB.wynik();$('kh').textContent=h;$('kp').textContent=podp()+p;$('koniec').hidden=false;$('znowu').focus();return}if(S.mode==='trasa'){const k=kluczTr(),b=store.get(k,null),rec=b==null||mt<b;if(rec)store.set(k,mt);$('kh').textContent=cel2().n+'!';$('kp').textContent=podp()+`${Math.round(TL/1000)} km w ${czas(mt)}, bramki: ${S.traf} z ${gates.length}. ${rec?'Nowy rekord!':'Rekord: '+czas(b)}`;$('koniec').hidden=false;$('znowu').focus();return}if(S.mode==='wyscig'){const b=store.get(rekord('wyscig'),null),rec=b==null||mt<b;if(rec)store.set(rekord('wyscig'),mt);h=czas(mt);p=rec?'Nowy rekord trasy!':`Rekord trasy: ${czas(b)}`}else{const all=score-Math.round(mt/6)-S.krak*20,fin=Math.max(0,all),b=store.get(rekord('poczta'),0);if(fin>b)store.set(rekord('poczta'),fin);h=fin+' pkt';p=`Sześć paczek w ${czas(mt)}. ${fin>b?'Nowy rekord!':'Rekord: '+b+' pkt'}`}
 $('kh').textContent=h;$('kp').textContent=podp()+p;$('koniec').hidden=false;$('znowu').focus()}
function menu(){S.boj=false;$('odprawa').hidden=true;document.body.classList.remove('fpv','odrz');S.run=false;S.mode=null;clearMission();document.body.className='menu';setPoj();sortT=0;for(const k in veh)veh[k].visible=k===poj;if(veh.miotla)veh.miotla.userData.rider.visible=true;$('menu').hidden=false;$('msg').className='';$('koniec').hidden=$('pauza').hidden=true;S.smoke=false;const b=store.get(rekord('wyscig'),null),c=store.get(rekord('poczta'),0);$('r1').textContent=`Odkryte miejsca: ${odkryte.size} z ${MIEJSCA.length}`;$('r2').textContent=b==null?BR().length+' bram, brak rekordu':'Rekord: '+czas(b);{const k=kluczTr(),t=store.get(k,null),pn=pnTr();const lo=lodz();$('fdo').hidden=opt.miasto!=='tarnobrzeg'||lo;$('fak').hidden=!lo;document.querySelector('[data-o=miasto] [value=stalowa]').disabled=lo;$('t5').textContent=lo?'Prawdziwym korytem rzeki, z prądem albo pod prąd.':pn?'Drogą 723 przez Wielowieś i mostem na Wiśle.':'Prawdziwą drogą 871 przez Grębów i puszczę.';$('r4').textContent=t==null?(lo?'14':pn?'16':30)+' km, brak rekordu':'Rekord: '+czas(t);{const z=nogi()||lo;for(const b of document.querySelectorAll('[data-tryb=wyscig],[data-tryb=poczta]'))b.disabled=z;$('t1').textContent=lo?(opt.akwen==='jezioro'?'Rejs po jeziorze':'Rejs po Wiśle'):z?'Spacer po mieście':'Lot swobodny'}$('t4').textContent=(lo?'Wisłą do ':'Trasa do ')+cel2().dop}$('ile').textContent=MIEJSCA.length;{const n=store.get('zestrzelenia',0);$('r5').textContent=n?`${stopien(n)}, zestrzelenia: ${n}`:'3 misje, stopień: Kadet'}$('r3').textContent=c?`Rekord: ${c} pkt`:'6 zrzutów, brak rekordu'}
let mT;function msg(t,z){$('msg').textContent=t;$('msg').className=z?'zle on':'on';clearTimeout(mT);mT=setTimeout(()=>$('msg').className='',4200)}
const KL={pieszy:[['Strzałka w górę / W','idź'],['Strzałka w dół / S','cofaj się'],['Lewo, prawo / A, D','skręcaj'],['Mysz z wciśniętym przyciskiem','rozglądaj się'],['Q, E','krok w bok'],['Shift','biegnij'],['X','zamach mieczem']],koza:[['Strzałka w górę / W','jedź'],['Strzałka w dół / S','cofaj'],['Lewo, prawo / A, D','skręcaj'],['Mysz z wciśniętym przyciskiem','rozglądaj się'],['Shift','galop'],['Spacja w galopie','skok nawet na dach']],
 airbus:[['Strzałka w dół / S','nos w górę (drążek do siebie)'],['Strzałka w górę / W','nos w dół'],['Lewo, prawo / A, D','przechylenie, na ziemi skręt kołem'],['Q, E','ster kierunku'],['Shift lub R','więcej gazu'],['F lub Z','mniej gazu'],['B','hamulce i ciąg wsteczny, w locie hamulce aerodynamiczne']],
 f16:[['Strzałka w dół / S','nos w górę (drążek do siebie)'],['Strzałka w górę / W','nos w dół'],['Lewo, prawo / A, D','przechylenie i skręt'],['Q, E','ster kierunku'],['Shift lub R','więcej gazu, na końcu dopalacz'],['F lub Z','mniej gazu'],['B','hamulec w locie i na ziemi']],
 samolot:[['Strzałka w dół / S','nos w górę (drążek do siebie)'],['Strzałka w górę / W','nos w dół'],['Lewo, prawo / A, D','przechylenie i skręt'],['Q, E','ster kierunku'],['Shift lub R','więcej gazu'],['F lub Z','mniej gazu'],['B','hamulec na ziemi']],
 dron:[['Strzałka w górę / W','lot do przodu (akro: nos w dół)'],['Strzałka w dół / S','hamowanie i lot do tyłu (akro: nos w górę)'],['Lewo, prawo / A, D','skręt (akro: beczka)'],['Q, E','lot w bok (akro: obrót)'],['Shift lub R','w górę (akro: więcej gazu)'],['F lub Z','w dół (akro: mniej gazu)']],
 heli:[['Strzałka w górę / W','lot do przodu (realistyczne: nos w dół)'],['Strzałka w dół / S','hamowanie i lot do tyłu (realistyczne: nos w górę)'],['Lewo, prawo / A, D','skręt (realistyczne: przechylenie)'],['Q, E','lot w bok (realistyczne: obrót ogonem)'],['Shift lub R','w górę (realistyczne: większy skok wirnika)'],['F lub Z','w dół i lądowanie (realistyczne: mniejszy skok)']],
 motorowka:[['Strzałka w górę / W, Shift','więcej gazu'],['Strzałka w dół / S, F','mniej gazu, a na zerowym gazie bieg wsteczny'],['Lewo, prawo / A, D','ster']],
 miotla:[['Strzałka w dół / S','w górę'],['Strzałka w górę / W','w dół'],['Lewo, prawo / A, D','skręt'],['Q, E','lekki obrót'],['Shift lub R','szybciej'],['F lub Z','wolniej, aż do zawisu']]};
function klawisze(){const d=$('klaw');d.textContent='';for(const [a,b] of[...KL[poj],...(S.boj?[['Spacja','ogień z karabinów'],['V','patrz na wroga']]:[]),['Spacja',nogi()?'skok':lodz()?'klakson':poj==='miotla'?'zrzut paczki, a w innych trybach magiczny pył':'zrzut paczki, a w innych trybach biało-czerwony dym'],['C','zmiana kamery'],['Backspace','powrót na start'],['M, P','dźwięk, pauza']].filter((q,i,A)=>A.findIndex(z=>z[0]===q[0])===i&&!(S.boj&&q[0]==='Backspace'))){const t=document.createElement('dt'),e=document.createElement('dd');t.textContent=a;e.textContent=b;d.append(t,e)}}
function pauza(v=!S.paused){if(!S.run)return;klawisze();S.paused=v;$('pauza').hidden=!v;if(v)$('dalej').focus()}

// ---------- dźwięk ----------
let AC,eng,egn,wnd,wgn,mst,lp;function audio(){if(AC){AC.resume();return}try{AC=new(window.AudioContext||webkitAudioContext)();mst=AC.createGain();mst.gain.value=opt.dzwiek?.5:0;mst.connect(AC.destination);lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.value=600;egn=AC.createGain();egn.gain.value=0;lp.connect(egn).connect(mst);
 eng=[1,.5,1.51].map((m,i)=>{const o=AC.createOscillator();o.type=i===1?'square':'sawtooth';const g=AC.createGain();g.gain.value=[.3,.22,.1][i];o.connect(g).connect(lp);o.start();return[o,m]});
 const b=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;wnd=AC.createBufferSource();wnd.buffer=b;wnd.loop=true;const f=AC.createBiquadFilter();f.type='bandpass';f.frequency.value=700;f.Q.value=.5;wgn=AC.createGain();wgn.gain.value=0;wnd.connect(f).connect(wgn).connect(mst);wnd.start();S.nb=b}catch{}}
function sound(){if(!AC)return;const t=AC.currentTime,on=S.run&&!S.paused&&!S.crash,r=.35+S.thr*.65;const od=poj==='f16',dr=poj==='dron',mi=poj==='miotla',he=poj==='heli',rv=S.rev||.3;eng.forEach(([o,m],i)=>o.frequency.setTargetAtTime(air8()?(105+S.thr*150)*[1,.502,2.51][i]:od?(520+S.thr*620)*[1,.503,1.498][i]:he?[17.6*rv,35.2*rv,640*rv+S.thr*60][i]:dr?(150+rv*330)*[1,1.012,2.03][i]:mi?[196,294,392][i]*(1+Math.sin(t*3+i)*.006):(38+r*52+S.spd*.25)*m,t,dr?.04:.12));lp.frequency.setTargetAtTime(air8()?520+S.thr*500:od?1500:he?620:dr?900+rv*2600:mi?420:280+r*900,t,.1);egn.gain.setTargetAtTime(on&&!nogi()?(air8()?(.05+S.thr*.07)*(S.cam===1||S.cam===2?.5:1):od?.018+S.thr*.02:he?(.3+S.thr*.18)*rv:dr?(S.ground&&S.thr<.55?.03:.05+rv*.1)*(S.cam===1?1:.7):mi?.018:.12+r*.2):0,t,.1);wgn.gain.setTargetAtTime(on?(od?.3+S.thr*.55+(S.ab||0)*.9:clamp((S.spd/50)**2*.35,0,.5)):0,t,.15)}
function beep(f,l){if(!AC)return;const o=AC.createOscillator(),g=AC.createGain();o.frequency.value=f;o.type='triangle';g.gain.setValueAtTime(.35,AC.currentTime);g.gain.exponentialRampToValueAtTime(.001,AC.currentTime+l*2);o.connect(g).connect(mst);o.start();o.stop(AC.currentTime+l*2)}
function boom(){if(!AC)return;const s=AC.createBufferSource(),g=AC.createGain(),f=AC.createBiquadFilter();s.buffer=S.nb;f.type='lowpass';f.frequency.value=420;g.gain.setValueAtTime(1.4,AC.currentTime);g.gain.exponentialRampToValueAtTime(.001,AC.currentTime+1.4);s.connect(f).connect(g).connect(mst);s.start();s.stop(AC.currentTime+1.5)}

// ---------- przyrządy ----------
const hud=$('zegary'),hg=hud.getContext('2d'),mm=$('mapa'),mg=mm.getContext('2d');let mapC;const DPR=Math.min(2,devicePixelRatio||1);
function sizeHud(){for(const c of[hud,mm]){const r=c.getBoundingClientRect();if(r.width){c.width=r.width*DPR;c.height=r.height*DPR}}}
function dial(x,y,r,max,step,big,val,lab,unit){const g=hg,A=v=>(-210+240*v/max)*D2R;g.save();g.translate(x,y);face(g,r);g.strokeStyle=g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';g.font=`600 ${r*.2}px Saira,sans-serif`;
 for(let v=0;v<=max+.01;v+=step){const a=A(v),b=Math.round(v/step)%big===0;g.lineWidth=b?r*.04:r*.018;g.beginPath();g.moveTo(Math.cos(a)*r*.88,Math.sin(a)*r*.88);g.lineTo(Math.cos(a)*r*(b?.74:.8),Math.sin(a)*r*(b?.74:.8));g.stroke();if(b)g.fillText(v,Math.cos(a)*r*.57,Math.sin(a)*r*.57)}
 const a=A(clamp(val,0,max));g.strokeStyle='#ff3b3f';g.lineWidth=r*.055;g.lineCap='round';g.beginPath();g.moveTo(-Math.cos(a)*r*.16,-Math.sin(a)*r*.16);g.lineTo(Math.cos(a)*r*.76,Math.sin(a)*r*.76);g.stroke();g.fillStyle='#fff';g.beginPath();g.arc(0,0,r*.08,0,TAU);g.fill();
 g.font=`800 ${r*.28}px Saira,sans-serif`;g.fillText(Math.round(val),0,r*.53);g.font=`500 ${r*.165}px Saira,sans-serif`;g.fillStyle='#cfe0e6';g.fillText(unit,0,r*.74);g.restore()}
const face=(g,r)=>{g.fillStyle='#e9edee';g.beginPath();g.arc(0,0,r,0,TAU);g.fill();g.fillStyle='#10262f';g.beginPath();g.arc(0,0,r*.94,0,TAU);g.fill()};
function drawHud(){const g=hg,w=hud.width,h=hud.height;g.clearRect(0,0,w,h);const r=h*.47,c=w/2;const agl=S.pos.y-hs(S.pos.x,S.pos.z)-hgt();osd(agl);
 const od=poj==='f16';dial(c-r*2.12,h/2,r,air8()?1000:od?1500:poj==='heli'?360:220,air8()?50:od?100:poj==='heli'?15:10,od?5:4,S.spd*3.6,'','km/h');lodz()?dial(c+r*2.12,h/2,r,60,5,2,(S.run?8:0)+S.thr*44+Math.sin(S.t*9)*.3,'','×100 obr/min'):dial(c+r*2.12,h/2,r,air8()?3000:od?2000:800,air8()?200:od?100:50,od?5:4,Math.max(0,agl),'','m nad ziemią');
 g.save();g.translate(c,h/2);face(g,r);g.beginPath();g.arc(0,0,r*.92,0,TAU);g.clip();g.rotate(-S.phi);const py=S.theta/D2R*r*.022;g.fillStyle='#3f9fd6';g.fillRect(-r,-r*2+py,r*2,r*2);g.fillStyle='#7d6b3c';g.fillRect(-r,py,r*2,r*3);g.strokeStyle='#fff';g.lineWidth=r*.025;g.beginPath();g.moveTo(-r,py);g.lineTo(r,py);for(const d of[-20,-10,10,20]){const y=py-d*r*.022,l=Math.abs(d)===20?.3:.18;g.moveTo(-r*l,y);g.lineTo(r*l,y)}g.stroke();g.restore();
 g.strokeStyle='#ff3b3f';g.lineWidth=r*.06;g.beginPath();g.moveTo(c-r*.5,h/2);g.lineTo(c-r*.16,h/2);g.lineTo(c,h/2+r*.12);g.lineTo(c+r*.16,h/2);g.lineTo(c+r*.5,h/2);g.stroke();
 $('gaz').firstElementChild.style.height=S.thr*100+'%'}
function drawMap(){const g=mg,w=mm.width,h=mm.height,r=w/2,sc=r/950,hd=Math.atan2(fw.x,-fw.z);g.save();g.clearRect(0,0,w,h);g.translate(r,r);g.beginPath();g.arc(0,0,r*.97,0,TAU);g.clip();g.fillStyle='#5b6b45';g.fillRect(-r,-r,w,h);g.save();g.rotate(-hd);g.scale(sc,sc);g.translate(-S.pos.x,-S.pos.z);g.drawImage(mapC,-HW,-HW,W,W);if(mapE)g.drawImage(mapE,HW,-HW,3.5*W,W);if(mapN)g.drawImage(mapN,NX0,NZ0,1.5*W,2*W);if(S.mode==='trasa'){g.strokeStyle='#ff2a33';g.lineWidth=26;g.lineJoin='round';g.beginPath();for(const p of TP)if(Math.abs(p[2]-S.prog)<4000)g.lineTo(p[0],p[1]);g.stroke()}g.restore();
 const P=(x,z)=>{const dx=(x-S.pos.x)*sc,dz=(z-S.pos.z)*sc,c=Math.cos(-hd),s=Math.sin(-hd);return[dx*c-dz*s,dx*s+dz*c]};
 const dot=(x,z,c,s,cl)=>{let [a,b]=P(x,z);const l=Math.hypot(a,b),m=r*.88;if(l>m){if(!cl)return;a*=m/l;b*=m/l}g.fillStyle='#fff';g.beginPath();g.arc(a,b,s*1.45,0,TAU);g.fill();g.fillStyle=c;g.beginPath();g.arc(a,b,s,0,TAU);g.fill()};
 if(!nogi()){const [a,b]=P(PD.x0,PD.z0),[c,d]=P(PD.x1,PD.z1);g.strokeStyle='#fff';g.lineWidth=r*.07;g.beginPath();g.moveTo(a,b);g.lineTo(c,d);g.stroke()}const [a,b]=P(PAS.x0,PAS.z0),[c,d]=P(PAS.x1,PAS.z1);g.strokeStyle='#fff';g.lineWidth=r*.05;g.beginPath();g.moveTo(a,b);g.lineTo(c,d);g.stroke();
 if(S.mode==='bitwa')BB.mapa((x,z,c,s,q)=>dot(x,z,c,r*s,q));if(S.mode==='lot')for(const m of MIEJSCA)dot(m[1],m[2],odkryte.has(m[0])?'#10262f':'#e0161f',r*.045,false);if((S.mode==='wyscig'||S.mode==='trasa')&&gates[gi])dot(gates[gi].position.x,gates[gi].position.z,'#e0161f',r*.07,true);if(S.mode==='poczta'&&POCZTA[pi])dot(POCZTA[pi][1],POCZTA[pi][2],'#e0161f',r*.07,true);
 g.fillStyle='#e0161f';g.strokeStyle='#fff';g.lineWidth=r*.03;g.beginPath();g.moveTo(0,-r*.13);g.lineTo(r*.09,r*.1);g.lineTo(0,r*.05);g.lineTo(-r*.09,r*.1);g.closePath();g.stroke();g.fill();
 const n=P(S.pos.x,S.pos.z-1e6),l=Math.hypot(...n);g.fillStyle='#fff';g.font=`800 ${r*.2}px Saira,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.shadowColor='#000';g.shadowBlur=6;g.fillText('N',n[0]/l*r*.82,n[1]/l*r*.82);g.restore()}
// obraz z gogli FPV
function osd(agl){const od=poj==='f16'&&S.cam===1&&S.mode,on=!!fpv()||!!od;document.body.classList.toggle('fpv',on);document.body.classList.toggle('odrz',!!od);if(!on)return;const dx=PAS.x0-S.pos.x,dz=PAS.z0-S.pos.z,d=Math.hypot(dx,dz);$('o1').textContent=(pil()?pil().toUpperCase()+'   ':'')+`${opt.ster==='latwe'?'ANGLE':'ACRO'}  ${Math.floor(S.t/60)}:${String(S.t%60|0).padStart(2,'0')}`;$('o2').textContent=`BAZA ${d>999?(d/1000).toFixed(1)+' km':Math.round(d)+' m'}`;$('o3').textContent=`${Math.round(S.spd*3.6)} km/h`;$('o4').textContent=`${Math.max(0,agl).toFixed(agl<20?1:0)} m`;
 if(od){const m=S.spd/340;$('o1').textContent=`G ${S.g.toFixed(1)}   M ${m.toFixed(2)}${S.ab>.05?'   DOPALACZ':''}${S.gear?'   PODWOZIE':''}`}
 $('strz').style.transform=`rotate(${Math.atan2(dx,-dz)-Math.atan2(fw.x,-fw.z)}rad)`;EU.setFromQuaternion(camera.quaternion);const px=innerHeight/(camera.fov*D2R)*(grade&&fpv()?1.2:1);$('hor').style.transform=`translate(-50%,-50%) rotate(${EU.z}rad) translateY(${clamp(EU.x*px,-innerHeight*.4,innerHeight*.4)}px)`}
const lab=$('etykiety');const labE=MIEJSCA.map(m=>{const d=document.createElement('div');d.textContent=m[0];lab.append(d);return d});const labC=document.createElement('div');labC.className='cel';lab.append(labC);
function labels(){const w=innerWidth,h=innerHeight;const put=(e,x,y,z,t)=>{tv.set(x,y,z).project(camera);if(tv.z>1||Math.abs(tv.x)>1.02||Math.abs(tv.y)>1){e.style.display='none';return}e.style.display='block';if(fpv()&&grade){let a=tv.x/2,b=tv.y/2;const X=a,Y=b;for(let i=0;i<3;i++){const g=1+(a*a+b*b)*.42-.17;a=X/g;b=Y/g}tv.x=a*2;tv.y=b*2}e.style.transform=`translate(-50%,-100%) translate(${(tv.x*.5+.5)*w}px,${(-tv.y*.5+.5)*h}px)`;if(t)e.textContent=t};
 const zaj=[],ord=MIEJSCA.map((m,i)=>[i,Math.hypot(S.pos.x-m[1],S.pos.z-m[2])]).sort((a,b)=>a[1]-b[1]);
 for(const [i,d] of ord){const m=MIEJSCA[i],e=labE[i];if(S.mode!=='lot'||d>1900||d<90){e.style.display='none';continue}e.className=odkryte.has(m[0])?'ok':'';put(e,m[1],(m.y!=null?m.y-14:hs(m[1],m[2]))+48,m[2]);if(e.style.display==='none')continue;
  const x=(tv.x*.5+.5)*w,y=(-tv.y*.5+.5)*h,hw=m[0].length*4.4+12;if(zaj.some(q=>Math.abs(q[0]-x)<q[2]+hw&&Math.abs(q[1]-y)<27))e.style.display='none';else zaj.push([x,y,hw])}
 let c=null;if((S.mode==='wyscig'||S.mode==='trasa')&&gates[gi])c=gates[gi].position.clone().add(new V3(0,26*GS(),0));if(S.mode==='poczta'&&POCZTA[pi])c=new V3(POCZTA[pi][1],hs(POCZTA[pi][1],POCZTA[pi][2])+50,POCZTA[pi][2]);
 if(c){const d=c.distanceTo(S.pos);put(labC,c.x,c.y,c.z,(S.mode==='poczta'?POCZTA[pi][0]+', ':'')+(d>1000?(d/1000).toFixed(1)+' km':Math.round(d/10)*10+' m'))}else labC.style.display='none'}
function info(){let t='';if(S.mode==='wyscig')t=`<b>${czas(mt)}</b> brama ${Math.min(gi+1,gates.length)} z ${gates.length}`;if(S.mode==='trasa')t=`<b>${Math.max(0,(TL-S.prog)/1000).toFixed(1)} km</b> do celu, bramki ${S.traf} z ${gates.length}`;if(S.mode==='bitwa')t=BB.info();if(S.mode==='poczta')t=`<b>${score} pkt</b> paczka ${pi+1} z ${POCZTA.length}`;if(S.mode==='lot')t=`<b>${odkryte.size} z ${MIEJSCA.length}</b> miejsc`;if(nogi())t+=` <span class="g">${Math.round(S.spd*3.6)} km/h</span>`;if(air8()&&S.mode==='lot'){const d=Math.hypot(PD.x0-S.pos.x,PD.z0-S.pos.z);if(!S.ground)t+=` <span class="g">Pas ${(d/1000).toFixed(1)} km</span>`}if(poj==='f16')t+=` <span class="g">${Math.max(0,S.g||1).toFixed(1)} G</span>`;$('info').innerHTML=t;
 const st=!S.ground&&(S.alpha>13.5&&S.spd<24||(poj==='f16'||air8())&&S.prze);$('stall').hidden=!st}

// ---------- cienie i efekty ----------
const sunD=new V3(),SQ={niska:0,wysoka:560,ultra:900};let comp=null,bloom=null,grade=null,shOn=false;
function efekty(){const q=opt.jakosc;shOn=SQ[q]>0;renderer.shadowMap.enabled=shOn;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
 if(shOn){sun.castShadow=true;const c=sun.shadow.camera,s=SQ[q],m=Math.min(4096,renderer.capabilities.maxTextureSize);sun.shadow.mapSize.set(m,m);c.left=c.bottom=-s;c.right=c.top=s;c.near=10;c.far=2600;c.updateProjectionMatrix();sun.shadow.normalBias=.5;sun.shadow.bias=-.0004;scene.add(sun.target)}
 if(q!=='niska'){const rt=new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,samples:4});comp=new EffectComposer(renderer,rt);comp.addPass(new RenderPass(scene,camera));bloom=new UnrealBloomPass(new THREE.Vector2(256,256),.16,.55,.86);comp.addPass(bloom);
  grade=new ShaderPass({uniforms:{tDiffuse:{value:null},k:{value:new V3(1,1,1)},g:{value:0},tm:{value:0}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`uniform sampler2D tDiffuse;uniform vec3 k;uniform float g,tm;varying vec2 u;
   void main(){vec2 p=u-.5;float r2=dot(p,p);vec2 q=.5+p*(1.+g*(r2*.42-.17)),ab=p*r2*g*.012;vec3 c=max(vec3(texture2D(tDiffuse,q+ab).r,texture2D(tDiffuse,q).g,texture2D(tDiffuse,q-ab).b),0.)*k;c=mix(c,1.-exp(-(c-.6)/.4)*.4,step(.6,c));vec3 s=mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));
   float l=dot(s,vec3(.3,.59,.11));s=mix(vec3(l),s,1.12);s=mix(s,s*s*(3.-2.*s),.22);float v=length(u-.5);s*=1.-.34*smoothstep(.42,.9,v);s+=g*(fract(sin(dot(u+tm,vec2(12.9898,78.233)))*43758.5)-.5)*.035;gl_FragColor=vec4(s,1.);}`});comp.addPass(grade)}}
const LM=new THREE.Matrix4(),LI=new THREE.Matrix4(),foc=new V3();
function cienie(){if(!shOn)return;const s=nogi()?130:air8()?Math.max(360,SQ[opt.jakosc]):SQ[opt.jakosc],c=camera.position,sc=sun.shadow.camera;if(sc.right!==s){sc.left=sc.bottom=-s;sc.right=sc.top=s;sc.updateProjectionMatrix();sun.shadow.normalBias=nogi()?.06:.5}camera.getWorldDirection(foc);foc.y=0;foc.normalize().multiplyScalar(s*.62).add(c);foc.y=hs(foc.x,foc.z);
 LM.lookAt(sunD,new V3(0,0,0),new V3(0,1,0));LI.copy(LM).invert();const px=2*s/sun.shadow.mapSize.x;foc.applyMatrix4(LI);foc.x=Math.round(foc.x/px)*px;foc.y=Math.round(foc.y/px)*px;foc.applyMatrix4(LM);sun.target.position.copy(foc);sun.position.copy(foc).addScaledVector(sunD,1300);sun.target.updateMatrixWorld()}
const rysuj=()=>{cienie();if(grade){grade.uniforms.g.value=fpv()?1:0;grade.uniforms.tm.value=S.t%7}comp?comp.render():renderer.render(scene,camera)};

// ---------- pętla ----------
let last=0,acu=0,hudT=0,slow=0,pxr;const DT=1/120;
function frame(now){requestAnimationFrame(frame);const dt=Math.min(.05,(now-last)/1000||.016);last=now;step(dt);rysuj();
 // samoczynne dopasowanie rozdzielczości
 slow=lerp(slow,(dt>.03?1:dt<.019?-1:0),.02);if(slow>.6&&pxr>.85){pxr*=.85;renderer.setPixelRatio(pxr);comp?.setPixelRatio(pxr);slow=0}else if(slow>.6&&comp&&!S.lite){S.lite=true;slow=0;bloom.enabled=false;const m=sun.shadow;m.map?.dispose();m.map=null;m.mapSize.set(1024,1024)}}
function step(dt){
 if(S.run&&!S.paused){S.t+=dt;readInput(dt);
  if(S.crash){S.crash-=dt;if(S.crash<=0&&nogi()){const o=S.sp;S.sp={...S.suche};spawn(false);S.sp=o}else if(S.crash<=0&&S.mode==='bitwa'&&BB.poKraksie())endMode();else if(S.crash<=0){if(S.mode==='trasa'||S.mode==='lot'&&(S.pos.x>HW-300||S.pos.z<-HW+300)||S.sp){const p=S.mode==='trasa'?naTrasie(Math.max(0,S.prog-120)):{x:S.pos.x,z:S.pos.z,a:S.ha||0},o=S.sp;S.sp={...p,h:S.mode==='trasa'?110:160};spawn(true);S.sp=o}else if(S.mode==='lot'&&opt.start!=='powietrze')spawn(false);else{spawn(true);if(S.mode==='wyscig'&&gi>0){const g=gates[gi-1].position,n=gates[gi].position;S.pos.copy(g);S.pos.y+=15;const a=Math.atan2(-(n.x-g.x),-(n.z-g.z));S.q.setFromEuler(new THREE.Euler(0,a,0));const v=poj==='samolot'?33:poj==='f16'?115:15;if(poj==='f16')S.pos.y+=25;S.vel.set(-Math.sin(a)*v,0,-Math.cos(a)*v)}}}}
  else{const [gx,gz,gX,gZ]=zasieg(),o=Math.max(gx-S.pos.x,S.pos.x-gX,gz-S.pos.z,S.pos.z-gZ);S.out=o;if(!NOR&&!norP&&S.pos.z<-HW+1000&&S.pos.x>NX0-900&&S.pos.x<HW){dolaczN().catch(()=>{});msg('Wczytuję okolice Sandomierza…')}S.back=null;if(!EXT&&S.pos.x>HW-1500&&S.pos.z>-HW-1500&&!extP){dolacz().catch(()=>{});if(!air8()||!S.ground)msg('Wczytuję drogę do Stalowej Woli…')}if(o>(air8()?2200:poj==='f16'?1500:350)){const cx=S.bx=clamp(S.pos.x,gx+1500,gX-1500)-S.pos.x,cz=S.bz=clamp(S.pos.z,gz+1500,gZ-1500)-S.pos.z,cr=fw.x*cz-fw.z*cx,dtp=fw.x*cx+fw.z*cz;S.back=Math.atan2(cr,dtp);if(!S.bm){S.bm=true;msg('Koniec mapy – zawracamy')}}else S.bm=false;
   acu+=dt;while(acu>=DT){acu-=DT;if(!S.crash)physics(DT)}if(!S.crash&&!nogi()&&!lodz()&&MOSTY.length){const y=naMoscie(S.pos.x,S.pos.z);if(y!=null&&S.pos.y<y+hgt()*.8&&S.pos.y>y-2.6)crash('Uderzenie w most')}if(!S.crash&&!nogi()&&!lodz()&&(S.pos.x>HW||S.pos.z<-HW||naPD(S.pos.x,S.pos.z,60)))for(const [x,z,q,h] of WYS)if(Math.hypot(S.pos.x-x,S.pos.z-z)<q+1.2&&S.pos.y<hs(x,z)+h){crash('Zderzenie z wieżą lub kominem');break}}
  mission(dt)}
 if(!S.mode){ // lot pokazowy w menu
  if(lodz()&&RZ.length){S.t+=dt;const jz=opt.akwen==='jezioro',L=26,od=mia()==='sandomierz'&&NOR?RZ.length-L-1:3,u=(S.t*.15)%L,i=od+(u|0),k=u%1,A=RZ[i],B=RZ[i+1];let x=lerp(A[0],B[0],k),z=lerp(A[1],B[1],k),y=lerp(A[2],B[2],k),a=Math.atan2(-(RZ[i+2][0]-A[0]),-(RZ[i+2][1]-A[1]));if(jz){const f=S.t*.035;x=PIR.x+Math.cos(f)*330;z=PIR.z+Math.sin(f)*300;y=JEZ;a=Math.atan2(Math.sin(f),-Math.cos(f))}S.ma=S.ma==null||Math.abs(S.ma-a)>1?a:lerp(S.ma,a,.03);S.pos.set(x,y+.15,z);S.q.setFromEuler(EU.set(.05,S.ma,Math.sin(S.t*1.7)*.03));S.spd=10;S.bv=0;S.thr=.4;S.vel.set(0,0,0);osie();const wide=innerWidth>820;tv.copy(rt).multiplyScalar(-6.8).addScaledVector(fw,3.6);camera.position.copy(S.pos).add(tv);camera.position.y+=2.1;camera.up.set(0,1,0);camL.copy(S.pos).addScaledVector(fw,wide?3.4:0);camL.y+=wide?-.9:-1.6;camera.lookAt(camL);if(camera.fov!==58){camera.fov=58;camera.updateProjectionMatrix()}veh.motorowka.userData.kierowca.visible=true;S.snap=true}
  else if(nogi()&&ras){S.t+=dt;const K=poj==='koza',sw=obce(),R=K?9:4,v=K?5:1.5,m=S.mc&&S.mc[2]===(sw&&opt.miasto)?S.mc:S.mc=[...wolne(sw?MI().pi[0]:-112,sw?MI().pi[1]:-742),sw&&opt.miasto],a=S.t*v/R,x=m[0]+Math.cos(a)*R,z=m[1]+Math.sin(a)*R;S.pos.set(x,hs(x,z)+.12,z);S.q.setFromEuler(EU.set(0,-a+Math.PI,0));S.spd=v;S.ground=true;S.vel.set(0,0,0);osie();
   const wide=innerWidth>820,d=K?6.4:4.4;tv.set(Math.cos(a*.0+2.4),0,Math.sin(2.4));camera.position.copy(S.pos).addScaledVector(tv,d);camera.position.y+=K?1.9:1.6;camera.up.set(0,1,0);camL.copy(S.pos);tv.set(-tv.z,0,tv.x);camL.addScaledVector(tv,wide?(K?2.2:1.5):0);camL.y+=wide?(K?-.35:-.25):(K?-.9:-.6);camera.lookAt(camL);if(camera.fov!==58){camera.fov=58;camera.updateProjectionMatrix()}veh.pieszy.visible=poj==='pieszy';veh.koza.userData.jezdziec.visible=true;S.snap=true}
  else{S.t+=dt;const a=S.t*.055+2.3,R=560,sw=obce(),ox=sw?MI().sr[0]:60,oz=sw?MI().sr[1]:-560,x=ox+Math.cos(a)*R,z=oz+Math.sin(a)*R,y=hs(ox,oz)+(air8()?190:112)+Math.sin(S.t*.4)*5;S.pos.set(x,y,z);S.q.setFromEuler(new THREE.Euler(.03,-a+Math.PI,-.33,'YXZ'));S.vel.set(-Math.sin(a),0,Math.cos(a)).multiplyScalar(30);S.thr=.8;S.spd=30;S.ground=false;
  fw.set(0,0,-1).applyQuaternion(S.q);rt.set(1,0,0).applyQuaternion(S.q);up.set(0,1,0).applyQuaternion(S.q);const wide=innerWidth>820,m=air8()?6.1:poj==='samolot'?1:poj==='f16'?1.45:poj==='heli'?1.6:poj==='dron'?.12:.46;tv.set(Math.cos(a),0,Math.sin(a));camera.position.copy(S.pos).addScaledVector(tv,15.5*m).addScaledVector(fw,8*m);camera.position.y+=(poj==='miotla'?3:5.4)*m;camera.up.set(0,1,0);camL.copy(S.pos).addScaledVector(fw,(wide?6.5:0)*m);camL.y+=(wide?-4.6:-5.5)*m;camera.lookAt(camL);if(camera.fov!==58){camera.fov=58;camera.updateProjectionMatrix()}parts.pilot.visible=true;S.snap=true}}
 else if(!S.paused){if(!S.crash||S.snap)cam(dt)}
 plane.position.copy(S.pos);plane.quaternion.copy(S.q);if(poj!=='samolot'&&!S.paused){if(!S.mode)S.rev=.6;veh[poj].userData.anim(S.t,dt,{rev:S.rev||.3,spd:S.spd,r:S.mode?inp.r:0,p:S.mode?inp.p:0,y:inp.y,thr:S.thr,ab:S.mode?S.ab||0:.75,gear:!!S.mode&&S.gear,lot:!!S.mode&&!S.ground,vy:S.vel.y,tyl:!!S.mode&&inp.p>.1,cios:S.cios||0})}const rp=S.crash?0:.3+S.thr;prop.rotation.z-=dt*(8+rp*34);disc.material.opacity=clamp(rp*1.1,0,1);parts.el.rotation.x=inp.p*.4;parts.ru.rotation.y=inp.y*.45;{const p=parts.scarf.geometry.attributes.position;for(let i=0;i<p.count;i++){const k=.5-p.getY(i)/1.1;p.setZ(i,Math.sin(S.t*13-k*7)*.12*k)}p.needsUpdate=true}
 const gh=hs(S.pos.x,S.pos.z)+(rasAt(S.pos.x,S.pos.z)%255)/4,agl=S.pos.y-gh;blob.visible=!shOn&&plane.visible&&agl<220;{const n=nogi();blob.userData.m??=[blob.material,new THREE.MeshBasicMaterial({color:'#000',map:glow,transparent:true,opacity:.5,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4})];blob.material=blob.userData.m[n?1:0]}blob.position.set(S.pos.x,gh+(nogi()?.18:.45),S.pos.z);blob.rotation.set(-Math.PI/2,Math.atan2(-fw.x,-fw.z),0);blob.material.opacity=.5*(1-agl/220);blob.scale.setScalar((1+agl/160)*(air8()?8:poj==='samolot'?1:poj==='f16'?1.35:poj==='heli'?1.4:lodz()?.4:poj==='dron'?.09:nogi()?.13:.22));
 if(poj==='f16'&&S.mode&&S.run&&!S.crash&&!S.paused&&S.g>4.5){S.ve=(S.ve||0)+dt;while(S.ve>.03){S.ve-=.03;for(const q of[-4.8,4.8]){tv.copy(S.pos).addScaledVector(rt,q).addScaledVector(fw,-3).addScaledVector(S.vel,-S.ve);emit(tv,new V3(),'#ffffff',.35+S.g*.05,.7,.5)}}}
 if(S.smoke&&!S.crash&&!S.paused&&S.run){S.se=(S.se||0)+dt;while(S.se>.025){S.se-=.025;if(poj==='miotla'){tv.copy(S.pos).addScaledVector(fw,-1.7);tv.x+=(Math.random()-.5)*.5;tv.y+=(Math.random()-.5)*.5;tv.z+=(Math.random()-.5)*.5;emit(tv,new V3((Math.random()-.5)*2,Math.random()*1.2,(Math.random()-.5)*2),['#ffd76a','#ff9de2','#c79bff','#fff3c4'][Math.random()*4|0],.16+Math.random()*.22,2.4,.12);continue}tv.copy(S.pos).addScaledVector(fw,poj==='dron'?-.6:poj==='f16'?-9:air8()?-39:poj==='heli'?-10.5:-4.5);if(poj==='f16'||air8())tv.addScaledVector(S.vel,-S.se);emit(tv,new V3(S.vel.x*.1,0,S.vel.z*.1),Math.floor(S.t*1.1)%2?'#ffffff':'#e0242c',air8()?6:poj==='f16'?2.6:1.1,5.5,poj==='f16'?2.6:1.7)}}
 if(!S.paused){pirat(dt);kilwater(dt);BB?.on&&BB.klatka(dt);smokeStep(dt);moveCars(dt);wT.value+=dt}
 sky.position.copy(camera.position);if(sock)sock.rotation.set(0,.5+Math.sin(performance.now()*.001)*.12,-.12+Math.sin(performance.now()*.002)*.05);
 if((sortT-=dt)<0){sortT=2;sortClouds();const lim={niska:1600,wysoka:3200,ultra:5200}[opt.jakosc];for(const t of treeChunks)t.visible=Math.hypot(t.userData.c[0]-camera.position.x,t.userData.c[1]-camera.position.z)<lim;const lf={niska:4500,wysoka:9000,ultra:13000}[opt.jakosc];for(const o of slupy){const f=o.userData.f;o.visible=camera.position.y-hs(camera.position.x,camera.position.z)<90&&Math.hypot(f[0]-camera.position.x,f[1]-camera.position.z)-f[2]<700}for(const o of farL){const f=o.userData.f;o.visible=Math.hypot(f[0]-camera.position.x,f[1]-camera.position.z)-f[2]<lf*f[3]}}
 if(S.mode){labels();if((hudT-=dt)<0){hudT=.033;drawHud();drawMap();info()}}
 sound()}

// ---------- start ----------
async function init(){
 try{renderer=new THREE.WebGLRenderer({canvas:$('c'),antialias:!touch,powerPreference:'high-performance',logarithmicDepthBuffer:false})}catch{$('ltxt').textContent='Ta przeglądarka nie obsługuje grafiki 3D (WebGL). Otwórz grę w aktualnym Chrome, Edge, Firefoksie lub Safari.';return}
 pxr=Math.min(devicePixelRatio||1,opt.jakosc==='niska'?1:1.75);renderer.setPixelRatio(pxr);renderer.toneMapping=THREE.NoToneMapping;scene=new THREE.Scene();camera=new THREE.PerspectiveCamera(60,1,.35,26000);
 const names=['b00','b10','b01','b11','c00','c10','c01','c11'];
 const [rze,bud,wod,dro,drz,ter,...im]=await Promise.all([json('rzeka'),json('budynki'),json('woda'),json('drogi'),json('drzewa'),bmp('teren.png'),...names.map(n=>bmp(n+'.webp'))]);
 {const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(ter,0,0);const d=g.getImageData(0,0,512,512).data;dtm=new Float32Array(DW*512);for(let j=0;j<512;j++)for(let i=0;i<512;i++){const k=(j*512+i)*4;dtm[j*DW+i]=(d[k]*256+d[k+1])/50}}
 // wyrównanie pasa
 {const sr=[];for(let k=0;k<=20;k++)sr.push(hs(...pdAt(pdL*k/20,0)));const n=sr.length,mx=(n-1)/2,my=sr.reduce((a,b)=>a+b)/n;let c=0,v=0;sr.forEach((y,k)=>{c+=(k-mx)*(y-my);v+=(k-mx)**2});const sl=c/v/(pdL/20);for(let j=0;j<512;j++)for(let i=0;i<512;i++){const x=((i+.5)/512-.5)*W,z=((j+.5)/512-.5)*W;if(!naPD(x,z,95))continue;const [q,b]=pdW(x,z),y=my+(clamp(q,0,pdL)-pdL/2)*sl+.4,o=naPD(x,z,34)?1:naPD(x,z,60)?.6:.25;dtm[j*DW+i]=lerp(dtm[j*DW+i],y,o)}}
 {const a=hs(PAS.x0,PAS.z0),b=hs(PAS.x1,PAS.z1);for(let j=0;j<512;j++)for(let i=0;i<512;i++){const x=((i+.5)/512-.5)*W,z=((j+.5)/512-.5)*W;if(nearPas(x,z,50)){const t=clamp((z-PAS.z0)/(PAS.z1-PAS.z0),-.1,1.1);dtm[j*DW+i]=lerp(a,b,t)}}}
 names.forEach((n,i)=>texs[n]=mkTex(im[i]));mapC=document.createElement('canvas');mapC.width=mapC.height=1536;{const g=mapC.getContext('2d');[[0,0],[1,0],[0,1],[1,1]].forEach(([x,y],i)=>g.drawImage(im[i],x*768,y*768,768,768))}
 RZ=rze;ras=new Uint8Array(NB*NB);for(const w of wod)fillPoly(w[1],255);koryto(dtm,DW,512,-HW,-HW,(x,z)=>x<HW?rasAt(x,z):0);
 prog(83,'Rzeźbię teren…');await tick();skyInit();await terrain(false);okolica();water(wod);prog(88,'Stawiam budynki…');await tick();await buildings(bud);prog(94,'Sadzę drzewa…');await tick();await trees(drz,true);await roads(dro,opt.jakosc==='niska'?70:220);objects();lotnisko();tablica(PAS.x0+pasDir.x*105-pasDir.z*33,PAS.z0+pasDir.z*105+pasDir.x*33,pasHdg-.3,15,2.5);tablica(...pdAt(430,-82),pdHdg+.25,42,6);prog(97,'Składam dwupłat…');await tick();buildPlane();buildVehicles();prop.userData.smiglo=true;BB=bitwa({S,scene,camera,hs,rasAt,emit,msg,beep,store,opt,keys,fw,up,rt,glow,canvasTex,touch,spawn,crash,miasto:()=>MI(),wzor:veh.samolot,disc,naPasie:()=>nearPas(S.pos.x,S.pos.z,24),audio:()=>({AC,mst,nb:S.nb}),koniec:endMode});
 beam=add(new THREE.CylinderGeometry(3,3,260,12,1,true),new THREE.MeshBasicMaterial({color:'#ff2a33',transparent:true,opacity:.28,side:THREE.DoubleSide,depthWrite:false}));ring=add(new THREE.RingGeometry(26,34,48),new THREE.MeshBasicMaterial({color:'#ff2a33',transparent:true,opacity:.85,side:THREE.DoubleSide,depthTest:false}));ring.rotation.x=-Math.PI/2;ring.renderOrder=4;
 efekty();setPora(opt.pora);const rs=()=>{renderer.setSize(innerWidth,innerHeight,false);if(comp){comp.setPixelRatio(pxr);comp.setSize(innerWidth,innerHeight)}camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();sizeHud()};addEventListener('resize',rs);rs();
 menu();step(.016);prog(100);$('lad').hidden=true;window.__gra={BB,S,step,renderer,scene,camera,spawn,startMode,opt,setPora,keys,akcja,ap:(x,y)=>{if(x===false){joy.on=false;joy.x=joy.y=0;return}joy.on=true;if(x!=null)joy.x=x;if(y!=null)joy.y=y},dolacz,dolaczN,rzekaY,RZ:()=>RZ,pir:()=>PI,slad,naMoscie,PD,pdAt,pdW,zasieg,setPoj,look,emitN:()=>smokeI,tr:()=>({TP,TL}),gates:()=>gates.map(g=>g.position),fw:()=>fw,cel:()=>POCZTA[Math.min(pi,5)],render:rysuj,hsample:hs,rasAt,plane,cios,podloga:(x,z)=>podloga(x,z,S.pos.y),skok,odsw:()=>{sortT=0}};if(!window.__test){requestAnimationFrame(frame);if(opt.miasto==='sandomierz'||opt.jakosc!=='niska'||opt.miasto==='stalowa')setTimeout(()=>(opt.miasto==='sandomierz'?dolaczN():dolacz()).catch(e=>console.warn(e)),1500)}}

// ---------- interfejs ----------
function odprawa(){$('odprawa').hidden=false;const n=store.get('zestrzelenia',0),d=nastepny(n);$('ods').textContent=`Stopień: ${stopien(n)}. Zestrzelenia: ${n}${d?`, następny stopień (${d[1]}) od ${d[0]}`:''}.`;document.querySelectorAll('[data-misja]').forEach(b=>{const r=store.get(BB.klucz(b.dataset.misja),0);b.lastElementChild.textContent=r?`Rekord: ${r} pkt`:'Brak rekordu'})}
document.querySelectorAll('[data-misja]').forEach(b=>{const m=MISJE[b.dataset.misja];b.children[0].textContent=m.n;b.children[1].textContent=m.o;b.onclick=()=>{BB.rodz=b.dataset.misja;$('odprawa').hidden=true;startMode('bitwa');sizeHud();b.blur()}});$('odwroc').onclick=()=>$('odprawa').hidden=true;
document.querySelectorAll('[data-tryb]').forEach(b=>b.onclick=()=>{if(b.dataset.tryb==='bitwa'){odprawa();return}startMode(b.dataset.tryb);sizeHud();b.blur()});
document.querySelectorAll('[data-o]').forEach(f=>{const k=f.dataset.o;const upd=()=>f.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.value===opt[k]));f.onclick=e=>{const b=e.target.closest('button');if(!b)return;opt[k]=b.value;store.set('opcje',opt);upd();if(k==='pora'&&wallMat)setPora(opt.pora);if(k==='poziom'&&BB)odprawa();if(k==='jakosc')$('jinfo').hidden=false;if((k==='pojazd'||k==='miasto'||k==='dokad'||k==='akwen')&&veh.dron)menu();if((k==='miasto'||k==='dokad')&&ras)(k==='miasto'?MI():cel2()).wcz?.().catch(()=>{});if(k==='wlosy'||k==='kapelusz'||k==='postac')look()};upd()});
for(const k of['imie','pilot']){const i=$(k);i.value=opt[k];i.oninput=()=>{opt[k]=i.value.slice(0,16);store.set('opcje',opt);look()};i.onkeydown=e=>{if(e.key==='Enter')i.blur()}}
const CAMN=()=>['z tyłu',{airbus:'z kokpitu',motorowka:'oczami sternika',heli:'z kabiny',pieszy:'oczami wojownika',koza:'oczami jeźdźca',samolot:'z kabiny',f16:'z kabiny',dron:'gogle FPV',miotla:'oczami pilotki'}[poj],air8()?'z okna pasażera':'z boku','daleka'];const kam=()=>{S.cam=(S.cam+1)%4;S.snap=true;msg('Kamera: '+CAMN()[S.cam])};
const dzw=()=>{opt.dzwiek=!opt.dzwiek;store.set('opcje',opt);if(mst)mst.gain.value=opt.dzwiek?.5:0;$('bdz').setAttribute('aria-pressed',opt.dzwiek);$('bdz').textContent=opt.dzwiek?'Dźwięk':'Cisza'};$('bdz').textContent=opt.dzwiek?'Dźwięk':'Cisza';
$('bdz').onclick=dzw;$('bkam').onclick=kam;$('bpa').onclick=()=>pauza();$('dalej').onclick=()=>pauza(false);$('domenu').onclick=$('domenu2').onclick=menu;$('odnowa').onclick=$('znowu').onclick=()=>startMode(S.mode);
addEventListener('keydown',e=>{if(e.metaKey||e.ctrlKey||e.altKey)return;if(!S.run)return;if(/^(Arrow|Space)/.test(e.code)&&!S.paused)e.preventDefault();if(e.repeat)return;keys[e.code]=true;if(e.code==='KeyP'||e.code==='Escape')return pauza();if(S.paused)return;if(e.code==='KeyC')kam();if(e.code==='KeyM')dzw();if(e.code==='Space')akcja();if(e.code==='KeyX')cios();if(e.code==='Backspace'&&S.mode!=='bitwa'){msg('Powrót na start');{if(S.mode==='trasa')return startMode('trasa');spawn(!!S.sp||opt.start==='powietrze'||S.mode==='wyscig')}}});
addEventListener('keyup',e=>keys[e.code]=false);addEventListener('blur',()=>{for(const k in keys)keys[k]=false});document.addEventListener('visibilitychange',()=>{if(document.hidden){pauza(true);AC?.suspend()}else AC?.resume()});
if(touch)document.documentElement.classList.add('dotyk');
{const c=$('c');let d=null;c.onpointerdown=e=>{if(nogi()&&S.run){d=[e.clientX,e.clientY];c.setPointerCapture(e.pointerId)}};c.onpointermove=e=>{if(!d||!nogi())return;S.mx=(S.mx||0)+(e.clientX-d[0])*.005;S.cp=clamp((S.cp||0)-(e.clientY-d[1])*.004,-.6,.7);d=[e.clientX,e.clientY]};c.onpointerup=c.onpointercancel=()=>d=null}
$('kod').onsubmit=e=>{e.preventDefault();const i=$('haslo'),h=HASLA[i.value.trim().toLowerCase()];if(!h){msg('To hasło niczego nie odblokowuje');return}i.value='';i.blur();ukryte.add(h[2]||h[0]);store.set('ukryte',[...ukryte]);audio();if(h[2]){opt.postac=h[2];store.set('opcje',opt)}setPoj();document.querySelector(`[value=${h[0]}]`).click();h[0]==='koza'?mee():beep(520,.25);msg(h[1]);setTimeout(()=>AC&&!S.run&&AC.suspend?.(),1500)};
{const j=$('joy'),n=j.firstElementChild;const mv=e=>{const r=j.getBoundingClientRect();let x=(e.clientX-r.left)/r.width*2-1,y=(e.clientY-r.top)/r.height*2-1;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}joy.x=x;joy.y=y;n.style.transform=`translate(${x*42}px,${y*42}px)`};
 j.onpointerdown=e=>{j.setPointerCapture(e.pointerId);joy.on=true;mv(e)};j.onpointermove=e=>joy.on&&mv(e);j.onpointerup=j.onpointercancel=()=>{joy.on=false;joy.x=joy.y=0;n.style.transform=''};
 const g=$('gaz');const gm=e=>{const r=g.getBoundingClientRect();S.thr=clamp(1-(e.clientY-r.top)/r.height,0,1)};g.onpointerdown=e=>{g.setPointerCapture(e.pointerId);S.gd=true;gm(e)};g.onpointermove=e=>S.gd&&gm(e);g.onpointerup=g.onpointercancel=()=>S.gd=false;$('zrzut').onclick=akcja;$('zrzut').onpointerdown=e=>{if(S.mode==='bitwa'){$('zrzut').setPointerCapture(e.pointerId);S.og=true}};$('zrzut').onpointerup=$('zrzut').onpointercancel=()=>S.og=false;$('patrz').onpointerdown=()=>S.pat=true;$('patrz').onpointerup=$('patrz').onpointercancel=$('patrz').onpointerleave=()=>S.pat=false}
init().catch(e=>{console.error(e);$('ltxt').textContent='Nie udało się wczytać mapy. Odśwież stronę, a jeśli to nie pomoże, sprawdź połączenie z internetem.'});
