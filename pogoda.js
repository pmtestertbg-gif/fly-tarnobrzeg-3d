// Zima, pogoda i fajerwerki. Wszystko liczy się na karcie graficznej i w przeglądarce, nic nie jest pobierane.
import * as THREE from 'three';
const TAU=Math.PI*2,cl=(v,a,b)=>v<a?a:v>b?b:v,R=Math.random,V3=THREE.Vector3;
export const zimaU={value:0},mokroU={value:0},czasU={value:0};
let szumT=null;
// Dokłada śnieg do gotowego materiału. rodz: teren, droga, chodnik, drzewo, woda, reszta
export function sniezy(m,rodz='reszta'){
 if(m.userData.sn)return m;m.userData.sn=rodz;const st=m.onBeforeCompile;
 m.onBeforeCompile=(s,r)=>{st?.call(m,s,r);s.uniforms.zi=zimaU;s.uniforms.mk=mokroU;s.uniforms.zt={value:szumT};s.uniforms.zc=czasU;
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 zW;varying float zN;').replace('#include <begin_vertex>',`#include <begin_vertex>
 zN=normal.y;
 #ifdef USE_INSTANCING
 zW=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;
 #else
 zW=(modelMatrix*vec4(position,1.)).xyz;
 #endif`);
  const K={
   teren:`float zl=dot(diffuseColor.rgb,vec3(.3,.6,.1)),las=smoothstep(.105,.04,zl)*smoothstep(-.02,.02,diffuseColor.g-max(diffuseColor.r,diffuseColor.b));
 float za=texture2D(zt,zW.xz*.0031).r,zb=texture2D(zt,zW.zx*.045).r;float zp=clamp(1.02-las*.62-smoothstep(.58,.75,za+zb*.25)*.22,0.,1.);
 vec3 sn=vec3(.76,.79,.83)*(.80+.26*zb)*(.76+.58*smoothstep(.0,.33,zl));diffuseColor.rgb=mix(diffuseColor.rgb*(1.-mk*.22),mix(diffuseColor.rgb*vec3(.95,.92,.95),sn,zp),zi);`,
   droga:`float zx=abs(vMapUv.x-.5),zb=texture2D(zt,zW.xz*.06).r,ko=smoothstep(.07,.10,zx)*(1.-smoothstep(.24,.29,zx));
 float zp=clamp((smoothstep(.27,.45,zx)*1.1+(1.-smoothstep(.0,.07,zx))*.45+.26+(zb-.5)*.9)*(1.-ko*.72),0.,.95);diffuseColor.rgb*=1.-mk*.38;diffuseColor.rgb=mix(diffuseColor.rgb,mix(diffuseColor.rgb*.62,vec3(.55,.58,.62)*(.8+.35*zb),zp),zi);`,
   chodnik:`float zb=texture2D(zt,zW.xz*.09).r;diffuseColor.rgb*=1.-mk*.3;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.57,.61,.65)*(.8+.35*zb),zi*clamp(.55+(zb-.5)*1.6,0.,.95));`,
   drzewo:`float zg=dot(sampledDiffuseColor.rgb,vec3(.34)),ig=step(vMapUv.y,.5);vec3 sn=vec3(.66,.71,.77);
 vec3 li=mix(vec3(.115,.095,.085)*(.5+zg),sn*.85,.18+.5*smoothstep(.35,.85,zg)),co=mix(diffuseColor.rgb*vec3(.62,.72,.78),sn,smoothstep(.42,.8,zg)*.78);diffuseColor.rgb=mix(diffuseColor.rgb*(1.-mk*.15),mix(li,co,ig),zi);
 if(zi>.5&&ig<.5&&fract(sin(dot(floor(vMapUv*210.),vec2(12.9898,78.233)))*43758.5)<.34)discard;`,
   woda:`vec2 kp=zW.xz*.16+vec2(zc*.02,zc*.013);vec2 ki=floor(kp),kf=fract(kp);float d1=9.,d2=9.,kh=0.;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 g=vec2(float(i),float(j));vec2 h=fract(sin(vec2(dot(ki+g,vec2(127.1,311.7)),dot(ki+g,vec2(269.5,183.3))))*43758.5);vec2 q=g+h*.8+.1-kf;float e=dot(q,q);if(e<d1){d2=d1;d1=e;kh=h.x;}else if(e<d2)d2=e;}
 float ks=texture2D(zt,zW.xz*.0021).r,kr=step(.62-ks*.55,kh)*smoothstep(.05,.13,sqrt(d2)-sqrt(d1))*zi*(1.-smoothstep(900.,2600.,distance(zW,cameraPosition))*.35);
 diffuseColor.rgb=mix(mix(diffuseColor.rgb,vec3(.028,.045,.055),zi*.85),vec3(.55,.61,.66),kr);diffuseColor.a=mix(diffuseColor.a,1.,max(kr,zi*.9));`,
   reszta:`float zb=texture2D(zt,zW.xz*.12).r;diffuseColor.rgb*=1.-mk*.16;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62,.665,.72)*(.82+.28*zb),zi*smoothstep(.38,.62,zN+(zb-.5)*.22)*.95);`}[rodz];
  // po kolorze wierzchołków, żeby śnieg nie przejmował barwy ścian i dachów
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 zW;varying float zN;uniform float zi,mk,zc;uniform sampler2D zt;').replace('#include <color_fragment>','#include <color_fragment>\n'+K);
  if(rodz==='woda')s.fragmentShader=s.fragmentShader.replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.95,kr);')};
 m.customProgramCacheKey=()=>'sn_'+rodz+(st?'_'+st.toString().length:'');m.needsUpdate=true;return m}

// Jak pogoda zmienia światło i niebo. d: dzień, z: zachód, n: noc
const POG={
 slonce:null,
 deszcz:{szar:.86,ciem:.62,sl:.16,he:1.05,far:4200,near:300,wiatr:3.2,ch:0},
 burza:{szar:.95,ciem:.36,sl:.05,he:.85,far:3000,near:160,wiatr:8.5,ch:0},
 mgla:{szar:.92,ciem:.95,sl:.12,he:1.12,far:950,near:15,wiatr:.6,ch:0}};
const ZIM={deszcz:{szar:.8,ciem:.95,sl:.3,he:1.05,far:3000,near:120,wiatr:2,ch:0},burza:{szar:.92,ciem:.86,sl:.1,he:1.05,far:850,near:10,wiatr:9,ch:0},mgla:{szar:.92,ciem:1.05,sl:.15,he:1.1,far:800,near:10,wiatr:.5,ch:0}};
const A=new THREE.Color(),B=new THREE.Color();
export function swiatlo(p,k,pog,zima){
 const o={...p},W=(zima?ZIM:POG)[pog]||null;o.near=k==='dzien'?1800:900;o.ch=1;
 if(zima){o.hg=k==='noc'?'#46557a':k==='zachod'?'#a08f98':'#aebccc';o.si=p.si*(k==='noc'?1:.84);o.hi=p.hi*(k==='noc'?1:.92);if(k==='dzien'){o.el=21;o.sun='#ffe9cb';o.top='#3f7fbd';o.mid='#a4c8e2';o.hor='#e3ebee';o.fog='#ccd9e2'}}
 if(W){const jas=k==='noc'?.055:k==='zachod'?.34:.58;A.setRGB(jas*.97,jas,jas*1.04).multiplyScalar(W.ciem);for(const n of['top','mid','hor','fog','cl','cs'])o[n]='#'+B.set(o[n]).lerp(A,W.szar).getHexString();if(pog==='mgla'||zima&&pog==='burza')o.top=o.mid=o.hor=o.fog;else{o.hor=o.fog}
  o.sun='#'+B.set(o.sun).lerp(A.setRGB(.8,.85,.92),.6).getHexString();o.si*=W.sl;o.hi*=W.he*(k==='dzien'?1.15:1);o.hs='#'+B.set(o.hs).lerp(A.setRGB(.6,.63,.68),k==='noc'?.1:.7).getHexString();o.far=W.far;o.near=W.near;o.ch=W.ch;if(k==='dzien'&&pog!=='mgla')o.win=Math.max(o.win,pog==='burza'?.5:.22)}
 o.wiatr=W?.wiatr||0;return o}

export function pogoda({scene,camera,S,hs,rasAt,emit,opt,audio,msg,hemi,sky,cloudU,niska,glow}){
 {const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d'),n=256,H=new Float32Array(n*n);let a=.5,s=0;for(const q of[4,8,16,32,64]){const L=Array.from({length:q*q},R);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const u=x/n*q,v=y/n*q,i=u|0,j=v|0,f=u-i,h=v-j,fx=f*f*(3-2*f),fy=h*h*(3-2*h),P=(I,J)=>L[(J%q)*q+I%q];H[y*n+x]+=a*((P(i,j)*(1-fx)+P(i+1,j)*fx)*(1-fy)+(P(i,j+1)*(1-fx)+P(i+1,j+1)*fx)*fy)}s+=a;a*=.62}
  let lo=9,hi=0;for(const v of H){lo=Math.min(lo,v);hi=Math.max(hi,v)}const d=g.createImageData(n,n);H.forEach((v,i)=>{const q=(v-lo)/(hi-lo)*255;d.data.set([q,q,q,255],i*4)});g.putImageData(d,0,0);szumT=new THREE.CanvasTexture(c);szumT.wrapS=szumT.wrapT=THREE.RepeatWrapping;szumT.anisotropy=4}
 let st={pog:'slonce',zima:false,w:0,pora:'dzien'},baza=null;const wiatr=new V3(),pk=new V3(),vk=new V3(),t1=new V3(),t2=new V3();
 // ---- opady: pudełko kropli wokół kamery
 const ND=niska?1500:4200,NS=niska?2600:8000,U={cam:{value:new V3()},prz:{value:new V3()},smu:{value:new V3()},kol:{value:new THREE.Color()},moc:{value:1},b:{value:34},ps:{value:1}};
 const des=(()=>{const g=new THREE.BufferGeometry(),p=new Float32Array(ND*6),e=new Float32Array(ND*2);for(let i=0;i<ND;i++){const a=[R(),R(),R()];p.set(a,i*6);p.set(a,i*6+3);e[i*2+1]=1}g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('e',new THREE.BufferAttribute(e,1));
  const o=new THREE.LineSegments(g,new THREE.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,vertexShader:`uniform vec3 cam,prz,smu;uniform float b;attribute float e;varying float a;void main(){vec3 p=fract(position+(prz-cam)/b)*b-b*.5;float d=length(p);a=(1.-e*.75)*(1.-smoothstep(b*.3,b*.5,d))*smoothstep(.6,2.2,d);gl_Position=projectionMatrix*viewMatrix*vec4(p+cam+smu*e,1.);}`,fragmentShader:'uniform vec3 kol;uniform float moc;varying float a;void main(){gl_FragColor=vec4(kol,a*moc);}'}));o.frustumCulled=false;o.renderOrder=8;o.visible=false;scene.add(o);return o})();
 const sni=(()=>{const g=new THREE.BufferGeometry(),p=new Float32Array(NS*3);for(let i=0;i<p.length;i++)p[i]=R();g.setAttribute('position',new THREE.BufferAttribute(p,3));
  const o=new THREE.Points(g,new THREE.ShaderMaterial({uniforms:{...U,t:czasU},transparent:true,depthWrite:false,vertexShader:`uniform vec3 cam,prz;uniform float b,t,ps;varying float a;void main(){vec3 w=vec3(sin(t*1.3+position.y*40.),0.,cos(t*1.1+position.x*50.))*.02;vec3 p=fract(position+w+(prz-cam)/b)*b-b*.5;float d=length(p);a=(1.-smoothstep(b*.3,b*.5,d))*smoothstep(.4,1.4,d);vec4 q=viewMatrix*vec4(p+cam,1.);gl_Position=projectionMatrix*q;gl_PointSize=clamp(ps*(.045+.05*fract(position.x*91.))/-q.z,1.5,26.);}`,fragmentShader:'uniform vec3 kol;uniform float moc;varying float a;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(kol,a*moc*smoothstep(.5,.18,d));}'}));o.frustumCulled=false;o.renderOrder=8;o.visible=false;scene.add(o);return o})();
 // ---- piorun
 const blM=new THREE.MeshBasicMaterial({color:'#dfe6ff',transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false,side:THREE.DoubleSide});let bl=null,blt=0,nast=4,blysk=0;
 function piorun(){const a=R()*TAU,d=700+R()*1500,x=camera.position.x+Math.cos(a)*d,z=camera.position.z+Math.sin(a)*d,y0=hs(x,z),P=[],I=[];const px=-Math.sin(a),pz=Math.cos(a);
  const gal=(X,Y,Z,Ye,w,g)=>{let k=P.length/3;while(Y>Ye){P.push(X-px*w,Y,Z-pz*w,X+px*w,Y,Z+pz*w);const n=P.length/3;if(n-k>=4)I.push(n-4,n-3,n-2,n-3,n-1,n-2);const s=(R()-.5)*52;Y-=18+R()*28;X+=px*s;Z+=pz*s;if(g&&R()<.16)gal(X,Y,Z,Y-110-R()*130,w*.45,false),k=P.length/3}P.push(X-px*w,Math.max(Y,Ye),Z-pz*w,X+px*w,Math.max(Y,Ye),Z+pz*w);const n=P.length/3;if(n-k>=4)I.push(n-4,n-3,n-2,n-3,n-1,n-2)};
  gal(x,y0+620,z,y0,2.1,true);if(bl){scene.remove(bl);bl.geometry.dispose()}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);bl=new THREE.Mesh(g,blM);bl.frustumCulled=false;bl.renderOrder=7;scene.add(bl);blt=.42;blysk=1;grzmot(d)}
 // ---- dźwięk
 let W=null;const zr=()=>{const a=audio();return a.AC&&a.nb&&opt.dzwiek?a:null};
 function warstwy(){const a=audio();if(!a.AC||!a.nb)return null;if(!W){const m=(t,f,q)=>{const s=a.AC.createBufferSource(),w=a.AC.createBiquadFilter(),g=a.AC.createGain();s.buffer=a.nb;s.loop=true;w.type=t;w.frequency.value=f;w.Q.value=q;g.gain.value=0;s.connect(w).connect(g).connect(a.mst);s.start(0,R()*2);return{g:g.gain,f:w.frequency}};W={d:m('highpass',2600,.4),d2:m('bandpass',900,.4),w:m('bandpass',330,2.2),w2:m('bandpass',620,4)}}return a}
 const szu=(v,f,f2,dl,op=0,at=.01,typ='lowpass',q=.7)=>{const a=zr();if(!a)return;const {AC,nb,mst}=a,t=AC.currentTime+op,s=AC.createBufferSource(),w=AC.createBiquadFilter(),g=AC.createGain();s.buffer=nb;s.loop=true;w.type=typ;w.Q.value=q;w.frequency.setValueAtTime(f,t);w.frequency.exponentialRampToValueAtTime(f2,t+dl);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+at);g.gain.exponentialRampToValueAtTime(.0006,t+dl);s.connect(w).connect(g).connect(mst);s.start(t,R()*2);s.stop(t+dl+.05)};
 const ton=(v,f,f2,dl,op=0,typ='sine')=>{const a=zr();if(!a)return;const {AC,mst}=a,t=AC.currentTime+op,o=AC.createOscillator(),g=AC.createGain();o.type=typ;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f2,t+dl);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.008);g.gain.exponentialRampToValueAtTime(.0006,t+dl);o.connect(g).connect(mst);o.start(t);o.stop(t+dl+.05)};
 const grzmot=d=>{if(!S.run)return;const op=d/343*.6,v=cl(1.7-d/1800,.5,1.5);szu(v,900,60,1.1,op,.02);szu(v*.9,240,45,4.2,op+.15,.3);for(let i=0;i<4;i++)szu(v*.5*R(),300,50,1.4,op+.6+R()*2.2,.15)};
 let glosy=0;const huk=(d,s)=>{if(!S.run||glosy>14)return;glosy++;const op=Math.min(5,d/343),v=cl(s*220/(140+d),.02,1);setTimeout(()=>glosy--,(op+.7)*1000);szu(v*1.2,1400,70,.75,op,.004);ton(v*.8,95,34,.35,op)};
 const trzask=(d,s)=>{if(!S.run)return;const v=cl(s*120/(120+d),0,.35);if(v<.02)return;for(let i=0;i<9;i++)szu(v*(.4+R()*.6),3200,1500,.045,d/343+.25+R()*.9,.002,'bandpass',1.2)};
 const gwizd=d=>{const v=cl(9/(60+d),0,.09);if(S.run&&v>.012){ton(v,900,2600,1.1,d/343);szu(v*1.5,1800,3200,1.1,d/343,.05,'bandpass',2)}};
 const dzwon=op=>{for(const [f,v,l]of[[220,.22,3.2],[440,.12,2.4],[528,.1,2],[663,.07,1.4],[1108,.04,.8]])ton(v,f,f*.995,l,op)};

 // ---- fajerwerki: iskry liczone w całości na karcie
 const NF=niska?9000:26000,K=niska?3:5,F=new THREE.BufferGeometry(),fO=new Float32Array(NF*3),fV=new Float32Array(NF*3),fC=new Float32Array(NF*3),fT=new Float32Array(NF*4).fill(-99),fP=new Float32Array(NF*4);let fi=0,fmin=1e9,fmax=-1,ft=0;
 const at=(n,a,k)=>{const b=new THREE.BufferAttribute(a,k);b.setUsage(THREE.DynamicDrawUsage);F.setAttribute(n,b);return b},bO=at('position',fO,3),bV=at('v',fV,3),bC=at('c',fC,3),bT=at('w',fT,4),bP=at('p',fP,4);
 const fU={t:{value:0},ps:{value:1},far:{value:9000}};const fw=new THREE.Points(F,new THREE.ShaderMaterial({uniforms:fU,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,vertexShader:`attribute vec3 v,c;attribute vec4 w,p;uniform float t,ps,far;varying vec3 k;
 void main(){float a=t-w.x;float l=a/w.y;if(l<0.||l>1.){gl_Position=vec4(2.,2.,2.,1.);gl_PointSize=0.;k=vec3(0.);return;}
 float e=(1.-exp(-p.x*a))/p.x;vec3 q=position+v*e+vec3(0.,-p.y*(a-e)/p.x,0.);vec4 m=viewMatrix*vec4(q,1.);gl_Position=projectionMatrix*m;float s=ps*w.z/-m.z;
 float j=(1.-smoothstep(.45,1.,l))*w.w;if(p.z>0.)j*=step(.5,fract(sin(floor(t*18.)+p.w*91.7)*437.5))*(l>.4?2.2:1.);j*=min(1.,s/1.7)*(1.-.5*smoothstep(far*.3,far,-m.z));j*=.12+.88*smoothstep(20.,190.,-m.z);k=mix(vec3(1.),c,smoothstep(0.,.13,l))*j*2.1;gl_PointSize=clamp(s,1.7,ps*.03);}`,fragmentShader:'varying vec3 k;void main(){float d=length(gl_PointCoord-.5)*2.;float a=exp(-d*d*5.)-.0067;if(a<=0.)discard;gl_FragColor=vec4(k*a,1.);}'}));
 fw.frustumCulled=false;fw.renderOrder=9;fw.visible=false;scene.add(fw);
 const isk=(x,y,z,vx,vy,vz,c,o)=>{const i=fi;fi=(fi+1)%NF;fO[i*3]=x;fO[i*3+1]=y;fO[i*3+2]=z;fV[i*3]=vx;fV[i*3+1]=vy;fV[i*3+2]=vz;fC[i*3]=c.r;fC[i*3+1]=c.g;fC[i*3+2]=c.b;fT[i*4]=ft+(o.op||0);fT[i*4+1]=o.l;fT[i*4+2]=o.s;fT[i*4+3]=o.j??1;fP[i*4]=o.k||1.6;fP[i*4+1]=o.g??4;fP[i*4+2]=o.m||0;fP[i*4+3]=R();fmin=Math.min(fmin,i);fmax=Math.max(fmax,i)};
 const smuga=(x,y,z,vx,vy,vz,c,o,n=K)=>{for(let q=0;q<n;q++)isk(x,y,z,vx,vy,vz,c,{...o,op:(o.op||0)+q*(o.o||.045),j:(o.j??1)*Math.pow(.62,q),s:o.s*(1-q*.1)})};
 const PAL=['#ff2b3a','#ffb52e','#39ff6a','#3aa0ff','#c65bff','#ff5fc0','#ffffff','#38f0e6','#ffd76a'].map(c=>new THREE.Color(c)),zl=new THREE.Color('#ffb347'),bi=new THREE.Color('#ffffff'),rn=a=>a[R()*a.length|0];
 const kula=(n,f)=>{for(let i=0;i<n;i++){const y=1-2*(i+.5)/n,r=Math.sqrt(1-y*y),a=i*2.39996+R()*.2;f(Math.cos(a)*r,y,Math.sin(a)*r,i)}};
 let kol=[];
 const napisP={};function ksztalt(t){if(napisP[t])return napisP[t];const c=document.createElement('canvas');c.width=t.length*64+20;c.height=100;const g=c.getContext('2d',{willReadFrequently:true});g.font='800 92px "Saira Extra Condensed","Arial Narrow",Arial,sans-serif';const w=Math.ceil(g.measureText(t).width)+12;c.width=w;g.font='800 92px "Saira Extra Condensed","Arial Narrow",Arial,sans-serif';g.textBaseline='middle';g.fillText(t,6,54);const d=g.getImageData(0,0,w,100).data,o=[],q=t.length>5?4:5;for(let y=0;y<100;y+=q)for(let x=0;x<w;x+=q)if(d[(y*w+x)*4+3]>120)o.push([(x-w/2)/50,(50-y)/50]);return napisP[t]=o}
 function wybuch(x,y,z,o){const d=Math.hypot(x-camera.position.x,y-camera.position.y,z-camera.position.z),c=o.c||rn(PAL),c2=rn(PAL),s=o.s||1,m=o.typ||rn(['peonia','peonia','chryz','wierzba','pierscien','dwa','palma','trzask','serce']),N=Math.round((niska?46:84)*Math.min(1.5,s)*(o.gest||1));
  if(m==='napis'){t1.set(camera.position.x-x,0,camera.position.z-z).normalize();const rx=t1.z,rz=-t1.x,sk=(o.sk||50)*1.9;for(const [a,b]of ksztalt(o.t))for(let q=0;q<2;q++)isk(x,y,z,a*rx*sk+(R()-.5)*1.5,b*sk+(R()-.5)*1.5,a*rz*sk+(R()-.5)*1.5,c,{l:4.6+R()*.8,s:s*4.4,k:1.9,g:.7,j:q?.6:1.15,op:q*.05})}
  else if(m==='serce'){t1.set(camera.position.x-x,0,camera.position.z-z).normalize();const rx=t1.z,rz=-t1.x,cc=PAL[R()<.7?0:5];for(let i=0;i<N;i++){const a=i/N*TAU,u=16*Math.sin(a)**3/16,v=(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))/16;smuga(x,y,z,u*rx*62*s,v*62*s,u*rz*62*s,cc,{l:2.6,s:s*3.4,k:1.7,g:3})}}
  else if(m==='pierscien'){const q=new THREE.Quaternion().setFromEuler(new THREE.Euler(R()*3,R()*3,0));for(let i=0;i<N*.8;i++){const a=i/(N*.8)*TAU;t1.set(Math.cos(a),0,Math.sin(a)).applyQuaternion(q).multiplyScalar(78*s);smuga(x,y,z,t1.x,t1.y,t1.z,c,{l:2.2,s:s*3.6,k:1.8,g:4})}kula(N*.4|0,(a,b,e)=>smuga(x,y,z,a*32*s,b*32*s,e*32*s,c2,{l:1.9,s:s*3,k:1.7}))}
  else if(m==='wierzba')kula(N*.8|0,(a,b,e)=>smuga(x,y,z,a*(40+R()*16)*s,b*(40+R()*16)*s+10,e*(40+R()*16)*s,zl,{l:4.2+R(),s:s*3,k:1.15,g:9,o:.085,m:R()<.2?1:0},K+2));
  else if(m==='palma')for(let i=0;i<13;i++){const a=i/13*TAU,b=.25+R()*.75,v=66*s;for(let q=0;q<4;q++)smuga(x,y,z,Math.cos(a)*v*(1-q*.03)*Math.cos(b),v*Math.sin(b),Math.sin(a)*v*(1-q*.03)*Math.cos(b),q<2?c:zl,{l:3.1,s:s*(4.6-q*.7),k:1.3,g:8,o:.06},K+1)}
  else if(m==='trzask'){kula(N,(a,b,e)=>{const v=(48+R()*26)*s;smuga(x,y,z,a*v,b*v,e*v,bi,{l:2.5+R()*.9,s:s*3.4,k:1.7,g:3,m:1},2)});trzask(d,s)}
  else{const v=(m==='chryz'?72:64)*s;kula(N,(a,b,e)=>{const q=v*(.93+R()*.12);smuga(x,y,z,a*q,b*q,e*q,c,{l:(m==='chryz'?2.9:2.3)+R()*.5,s:s*3.7,k:1.6,g:4,o:m==='chryz'?.07:.045})});if(m==='dwa'||R()<.4)kula(N*.45|0,(a,b,e)=>smuga(x,y,z,a*v*.5,b*v*.5,e*v*.5,c2,{l:2.1,s:s*3.6,k:1.6,g:4}))}
  for(let i=0;i<3;i++)isk(x,y,z,0,0,0,bi,{l:.22,s:s*46,k:1,g:0,j:.9});bly.push({c:c.clone(),v:cl(s*260/(180+d),0,1)*(o.gest||1),t:1});huk(d,s*(o.cichy?.45:1))}
 // rakieta: smuga w górę, potem wybuch
 function rakieta(x,z,o={}){const y0=o.y0??hs(x,z)+2,h=o.h??(120+R()*110)*(o.s?Math.sqrt(o.s):1),T=o.T??1.05+R()*.35,s=o.s||1,sx=(R()-.5)*h*.12,sz=(R()-.5)*h*.12,k=1.5,e=(1-Math.exp(-k*T))/k;for(let q=0;q<(niska?7:14);q++)isk(x,y0,z,sx/e,(h+1)/e,sz/e,zl,{op:q*.028,l:T,s:2.6*s*(1-q*.05),k,g:0,j:.8*Math.pow(.84,q)});if(!o.cichy)gwizd(Math.hypot(x-camera.position.x,z-camera.position.z));kol.push({t:ft+T,x:x+sx,y:y0+h,z:z+sz,o})}
 const bly=[],hc=new THREE.Color(),pc=new THREE.Color();
 // ---- pokaz sylwestrowy
 let sy=null;const rok=()=>{const d=new Date();return d.getFullYear()+(d.getMonth()>5?1:0)};
 function sylwester(on,M){if(!on){sy=null;kol=[];fw.visible=false;const e=document.getElementById('odlicz');if(e)e.className='';return}
  const d=new Date(),pr=d.getMonth()===11&&d.getDate()===31&&d.getHours()===23&&d.getMinutes()>=50;sy={M,left:pr?3600-d.getMinutes()*60-d.getSeconds():60,t:0,n:0,m:0,po:0,b:new Set,rok:rok(),pr,cel:pr?new Date(d.getFullYear()+1,0,1).getTime():0};fw.visible=true}
 const miejsca=()=>{const p=S.pos;return sy.M.map(m=>[m,Math.hypot(m.x-p.x,m.z-p.z)]).filter(q=>q[1]<3600).sort((a,b)=>a[1]-b[1])};
 // punkt widoczny dla gracza: przed kamerą, nad miastem
 function przed(d,roz=.5){camera.getWorldDirection(t2);t2.y=0;t2.normalize();const a=Math.atan2(t2.x,t2.z)+(R()-.5)*roz;return[camera.position.x+Math.sin(a)*d,camera.position.z+Math.cos(a)*d]}
 function domowe(s){for(let i=0;i<6;i++){const a=R()*TAU,d=250+Math.sqrt(R())*2300;const p=i<4&&R()<.7?przed(d,1.7):[S.pos.x+Math.cos(a)*d,S.pos.z+Math.sin(a)*d],q=rasAt(p[0],p[1]);let dom=false;for(const [u,v]of[[14,0],[-14,0],[0,14],[0,-14],[28,28],[-28,28]]){const r=rasAt(p[0]+u,p[1]+v);if(r&&r<255){dom=true;break}}if(q===0&&dom){rakieta(p[0],p[1],{s,h:55+R()*45,T:.9,gest:.45,cichy:true,typ:rn(['peonia','chryz','trzask','dwa'])});return}}}
 function krokSyl(dt){const s=sy,p=s.left;if(s.pr&&p>0)s.left=(s.cel-Date.now())/1000;else s.left-=dt;s.t+=dt;const e=document.getElementById('odlicz');
  if(p>0){const n=Math.ceil(s.left);if(n<=10&&n>0){if(e.textContent!==''+n||e.className!=='on'){e.textContent=n;e.className='on';ton(.25,n===1?1046:784,n===1?1046:784,.35)}}
   if(s.left<=0){const f=e;f.textContent=`Szczęśliwego Nowego Roku ${s.rok}!`;f.className='on rok';for(let i=0;i<12;i++)dzwon(i*1.5);const [x,z]=przed(470,0);const y=Math.max(hs(x,z)+150,Math.min(camera.position.y+30,hs(x,z)+420));kol.push({t:ft+.5,x,y,z,o:{typ:'napis',t:''+s.rok,s:1.3,sk:58,c:PAL[1]}});s.po=0}
   if((s.n-=dt)<0){s.n=(s.left<20?.28:.5)*(.4+R());domowe(.42)}if((s.m-=dt)<0&&s.left>12){s.m=3+R()*3;const m=miejsca();{const [x,z]=przed(420+R()*500,1);rakieta(x,z,{s:.85})}}}
  else{s.po+=dt;if(s.po>7&&e.className==='on rok')e.className='rok';const f=s.po,moc=f<75?1:f<150?.45:.16,m=miejsca();if((s.n-=dt)<0){s.n=(niska?.36:.13)/moc*(.4+R()*1.2);domowe(.42+R()*.2)}
   if((s.m-=dt)<0){s.m=(niska?.85:.33)/moc*(.5+R());let x,z;const w=m.filter(q=>q[1]>220);if(w.length&&R()<.38){const q=w[Math.min(w.length-1,R()*R()*Math.min(6,w.length)|0)][0];x=q.x+(R()-.5)*90;z=q.z+(R()-.5)*90}else[x,z]=przed(330+R()*R()*900,1.25);rakieta(x,z,{s:.9+R()*.75});if(R()<.22*moc)for(let i=0;i<4;i++)rakieta(x+(i-1.5)*32,z+(R()-.5)*20,{s:.7,T:1+i*.12,c:rn(PAL)})}
   for(const [t,n,c]of[[9,'TBG',PAL[7]],[17,'RST',PAL[4]],[25,'TSA',PAL[2]],[36,'PM MIKER STUDIO',PAL[8]]])if(f>t&&!s.b.has(n)&&f<t+3){s.b.add(n);const [x,z]=przed(n.length>5?640:430,0),y=Math.max(hs(x,z)+130,Math.min(camera.position.y+40,hs(x,z)+400));wybuch(x,y,z,{typ:'napis',t:n,s:1.2,sk:n.length>5?44:52,c})}}}
 const zegar=()=>{if(!sy)return'';if(sy.left>0){const t=86400-Math.ceil(sy.left);return`${String(t/3600|0).padStart(2,'0')}:${String((t/60|0)%60).padStart(2,'0')}:${String(t%60).padStart(2,'0')}`}const t=sy.po|0;return`00:${String(t/60|0).padStart(2,'0')}:${String(t%60).padStart(2,'0')}`};
 let gust=0;
 return{sylwester,zegar,wiatr,rakieta,wybuch,get trwa(){return!!sy},stan:()=>st,iskier:()=>fi,sy:()=>sy,
  // gracz odpala własną rakietę
  odpal(p,f){const x=p.x+f.x*26,z=p.z+f.z*26,g=hs(x,z);const nis=p.y-g<12;rakieta(nis?x:p.x+f.x*60,nis?z:p.z+f.z*60,{y0:nis?g+2:p.y+4,h:nis?95:70,T:nis?1.1:.75,s:.95})},
  ustaw(k,pog,zima,p){st={pog,zima,pora:k,w:p.wiatr};zimaU.value=zima?1:0;mokroU.value=!zima&&(pog==='deszcz'||pog==='burza')?1:0;baza={c:hemi.color.clone(),i:hemi.intensity};const op=pog==='deszcz'||pog==='burza',n=k==='noc'?.32:k==='zachod'?.7:1;des.visible=op&&!zima;sni.visible=op&&zima;U.moc.value=zima?(k==='noc'?.55:.95):pog==='burza'?.5:.36;U.kol.value.set(zima?'#ffffff':'#c9d6e2').multiplyScalar(zima?Math.max(n,.5):Math.max(n,.45));U.b.value=zima?pog==='burza'?22:32:34;des.geometry.setDrawRange(0,pog==='burza'?ND*2:ND*1.1|0);sni.geometry.setDrawRange(0,pog==='burza'?NS:NS*.6|0);if(bl)bl.visible=false;blt=0},
  // poślizg i hamowanie samochodu
  przyczep:()=>st.zima?(st.pog==='burza'?.34:.42):mokroU.value?.74:1,
  klatka(dt,predk){czasU.value+=dt;ft+=dt;fU.t.value=ft;const H=innerHeight*Math.min(2,devicePixelRatio||1)*.5/Math.tan(camera.fov*Math.PI/360);fU.ps.value=U.ps.value=H;
   const t=czasU.value;gust=.7+.3*Math.sin(t*.53)+.35*Math.sin(t*1.31+1)*Math.sin(t*.27);const a=2.1+Math.sin(t*.05)*.35;wiatr.set(Math.cos(a),0,Math.sin(a)).multiplyScalar(st.w*gust);
   if(des.visible||sni.visible){vk.copy(wiatr).multiplyScalar(sni.visible?1.15:.8);vk.y=sni.visible?-1.5-st.w*.12:-19;pk.addScaledVector(vk,dt);const b=U.b.value*1000;for(const q of['x','y','z'])if(Math.abs(pk[q])>b)pk[q]%=U.b.value;U.prz.value.copy(pk);U.cam.value.copy(camera.position);U.smu.value.copy(vk).sub(predk).multiplyScalar(-.032)}
   // burza
   if(baza){hemi.color.copy(baza.c);hemi.intensity=baza.i}
   if(st.pog==='burza'&&!st.zima&&(nast-=dt)<0){nast=5+R()*11;piorun()}
   if(blt>0){blt-=dt;const m=blt>.3||blt<.2&&blt>.1?1:.25;blM.opacity=m;bl.visible=blt>0;blysk=m}else blysk*=Math.max(0,1-dt*7);if(blysk>.01){hemi.intensity=baza.i+blysk*2.6;hemi.color.lerp(hc.set('#cfdcff'),blysk*.8)}
   // rozbłyski fajerwerków na mieście
   if(bly.length){let v=0;hc.setRGB(0,0,0);for(const q of bly){q.t-=dt*2.6;const w=Math.max(0,q.t)*q.v;hc.r+=q.c.r*w;hc.g+=q.c.g*w;hc.b+=q.c.b*w;v+=w}for(let i=bly.length;i--;)if(bly[i].t<=0)bly.splice(i,1);if(v>.01){hc.multiplyScalar(1/v);const w=Math.min(1,v);hemi.color.lerp(hc,w*.5);hemi.intensity=baza.i*(1+w*1.15)}}
   if(sy)krokSyl(dt);if(kol.length){const L=kol.filter(q=>q.t<=ft);if(L.length){kol=kol.filter(q=>q.t>ft);for(const q of L)wybuch(q.x,q.y,q.z,q.o)}}},
  // wysyłka nowych iskier na kartę, tuż przed rysowaniem
  wyslij(){if(fmax>=0){for(const b of[bO,bV,bC,bT,bP]){b.clearUpdateRanges();if(fmax-fmin<NF*.6)b.addUpdateRange(fmin*b.itemSize,(fmax-fmin+1)*b.itemSize);b.needsUpdate=true}fmin=1e9;fmax=-1}},
  dzwiek(gra,wn){const x=st.zima,op=st.pog==='deszcz'||st.pog==='burza';if(!W&&!(gra&&(op||st.w>1)))return;const a=warstwy();if(!a)return;const t=a.AC.currentTime,g=gra?1:0,d=(p,v)=>p.setTargetAtTime(v,t,.25),bz=st.pog==='burza'?1:.55;d(W.d.g,g*(op&&!x?.1*bz*(wn?.5:1):0));d(W.d2.g,g*(op&&!x?.22*bz*(wn?1.3:1):0));const w=Math.min(1.2,st.w/9*gust);d(W.w.g,g*w*w*.75*(wn?.6:1));d(W.w.f,240+w*260);d(W.w2.g,g*w*w*(x?.34:.18));d(W.w2.f,480+w*420)}}
}
