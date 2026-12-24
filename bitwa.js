// Bitwy powietrzne: przeciwnicy, broń, misje i celownik
import * as THREE from 'three';
const V3=THREE.Vector3,TAU=Math.PI*2,$=i=>document.getElementById(i),clamp=(v,a,b)=>v<a?a:v>b?b:v,R=(a,b)=>a+Math.random()*(b-a),wrap=a=>{while(a>Math.PI)a-=TAU;while(a<-Math.PI)a+=TAU;return a};
const VB=330,ZAS=430; // prędkość pocisku i zasięg ognia (m)
export const POZIOMY={ // bank: jak ciasno skręca, spr: rozrzut ognia, uk: uniki na sekundę, asy: pomoc w celowaniu (rad)
 rekrut:{n:'Rekrut',bank:.72,v:34,hp:9,spr:.042,uk:.25,dmg:2.2,asy:.085,pkt:1},
 pilot:{n:'Pilot',bank:.9,v:37,hp:13,spr:.034,uk:.6,dmg:3.2,asy:.06,pkt:1.5},
 as:{n:'As',bank:1.03,v:40,hp:17,spr:.022,uk:1.1,dmg:4,asy:.034,pkt:2.2}};
export const MISJE={patrol:{n:'Patrol',o:'Pięć fal przeciwników. Masz skrzydłowego i trzy samoloty.',zyc:3},pojedynek:{n:'Pojedynek z asem',o:'Sam na sam z czarnym trójpłatowcem. Jedno życie.',zyc:1},balony:{n:'Balony',o:'Strąć pięć balonów obserwacyjnych. Pilnują ich działa i myśliwce.',zyc:3}};
const STOPNIE=[[0,'Kadet'],[3,'Kapral'],[8,'Sierżant'],[15,'Chorąży'],[25,'Porucznik'],[40,'Kapitan'],[60,'Major'],[90,'Pułkownik'],[130,'As przestworzy']];
export const stopien=n=>STOPNIE.filter(s=>s[0]<=n).pop()[1],nastepny=n=>STOPNIE.find(s=>s[0]>n);
const ASY=['Czarny Kruk','Szary Wilk','Nocna Sowa','Żelazny Jastrząb'],FALE=[['a'],['a','b'],['b','b'],['a','b','a'],['as','b']];
const LICZ=['','Jeden przeciwnik','Dwóch przeciwników','Trzech przeciwników'];

export function bitwa(K){
 const {S,scene,camera,hs,rasAt,emit,msg,beep,store,opt,keys,fw,up,rt,glow,canvasTex,wzor,disc,naPasie,audio,koniec}=K;
 const L=()=>POZIOMY[opt.poziom]||POZIOMY.rekrut,B={on:false,rodz:'patrol',ag:[],bal:[],bul:[],spad:[],hp:100,amo:600,heat:0,zac:0,zyc:3,pkt:0,zest:0,str:0,traf:0,fala:0,prz:0,niet:0,cel:null};
 const a1=new V3(),a2=new V3(),a3=new V3(),a4=new V3(),q1=new THREE.Quaternion(),q2=new THREE.Quaternion(),E=new THREE.Euler(0,0,0,'YXZ'),m1=new THREE.Matrix4(),ZERO=new V3();
 const gracz={gracz:true,t:0,pos:S.pos,vel:S.vel,fw,get dead(){return !!S.crash}};
 // ---- modele: jeden dwupłat sklejony do dwóch siatek na barwy
 const plotno=(b,k,znak)=>canvasTex(1024,192,(g,w,h)=>{g.fillStyle=b;g.fillRect(0,0,w,h);g.fillStyle=k;g.fillRect(0,0,120,h);g.fillRect(w-120,0,120,h);g.fillStyle='rgba(0,0,0,.13)';for(let i=0;i<w;i+=32)g.fillRect(i,0,2,h);g.fillRect(0,h*.72,w,3);for(const x of[230,w-230])znak(g,x,h/2)},false);
 const romb=c=>(g,x,y)=>{g.fillStyle='#f1ead8';g.beginPath();g.arc(x,y,62,0,TAU);g.fill();g.fillStyle=c;g.beginPath();g.moveTo(x,y-46);g.lineTo(x+46,y);g.lineTo(x,y+46);g.lineTo(x-46,y);g.fill()};
 const szach=(g,x,y)=>{g.fillStyle='#fff';g.fillRect(x-56,y-56,112,112);g.fillStyle='#d5131c';g.fillRect(x-48,y-48,48,48);g.fillRect(x,y,48,48)};
 const BARWY={a:['#55633a','#cdbd8e','#55633a','#2f3a22',romb('#23301a')],b:['#5b6872','#aab3b5','#6d7b85','#2b3339',romb('#8a1f1f')],as:['#17181c','#e0b02c','#1d1e23','#e0b02c',romb('#17181c')],my:['#f1ede2','#c4161c','#f4efe2','#c4161c',szach]},MOD={};
 function model(k){if(!MOD[k]){const [c1,c2,b1,b2,zn]=BARWY[k];wzor.updateMatrixWorld(true);const inv=new THREE.Matrix4().copy(wzor.matrixWorld).invert(),G=[[],[],[]],W=[[],[],[]],col=new THREE.Color();
   const wloz=(o,D,mx,cc)=>{const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();g.applyMatrix4(mx);D[0].push(...g.attributes.position.array);D[1].push(...g.attributes.normal.array);if(cc)for(let i=0;i<g.attributes.position.count;i++)D[2].push(cc.r,cc.g,cc.b);else D[2].push(...g.attributes.uv.array)};
   let n=0;wzor.traverse(o=>{if(!o.isMesh||o.material.transparent)return;for(let p=o;p;p=p.parent)if(p.userData.smiglo)return;m1.multiplyMatrices(inv,o.matrixWorld);
    if(o.material.map){wloz(o,W,m1);if(k==='as'&&n++===0){m1.premultiply(new THREE.Matrix4().makeTranslation(0,-.83,.12).multiply(new THREE.Matrix4().makeScale(.93,1,.9)));wloz(o,W,m1)}}
    else{const h=o.material.color.getHexString();col.copy(o.material.color);if(h==='c4161c')col.set(c1);if(h==='f4efe2')col.set(c2);wloz(o,G,m1,col)}});
   const mk=(D,z)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(D[0],3));g.setAttribute('normal',new THREE.Float32BufferAttribute(D[1],3));g.setAttribute(z?'color':'uv',new THREE.Float32BufferAttribute(D[2],z?3:2));return g};
   MOD[k]=[mk(G,1),new THREE.MeshStandardMaterial({vertexColors:true,roughness:.6,envMapIntensity:.45}),mk(W,0),new THREE.MeshStandardMaterial({map:plotno(b1,b2,zn),roughness:.65,side:THREE.DoubleSide,envMapIntensity:.45})]}
  const [g,m,w,wm]=MOD[k],o=new THREE.Group();for(const [x,y]of[[g,m],[w,wm]]){const q=new THREE.Mesh(x,y);q.castShadow=q.receiveShadow=true;o.add(q)}o.add(new THREE.Mesh(disc.geometry,disc.material.clone()));o.children[2].position.set(0,0,-3.14);o.children[2].material.opacity=.8;return o}
 // ---- karabiny na dwupłacie gracza
 const bron=new THREE.Group(),blysk=[];{const mt=new THREE.MeshStandardMaterial({color:'#22262a',roughness:.4,metalness:.7});for(const s of[-1,1]){const l=new THREE.Mesh(new THREE.CylinderGeometry(.045,.045,1.15,8),mt);l.rotation.x=Math.PI/2;l.position.set(s*.2,.69,-1.25);const p=new THREE.Mesh(new THREE.BoxGeometry(.13,.17,.55),mt);p.position.set(s*.2,.67,-.6);bron.add(l,p);const f=new THREE.Sprite(new THREE.SpriteMaterial({map:glow,color:'#ffd27a',blending:THREE.AdditiveBlending,depthWrite:false}));f.position.set(s*.2,.69,-1.95);f.visible=false;bron.add(f);blysk.push(f)}bron.visible=false;wzor.add(bron)}
 // ---- pociski i wybuchy
 const NP=260,smug=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),new THREE.MeshBasicMaterial({color:'#fff',toneMapped:false,transparent:true,opacity:.95,fog:false}),NP);smug.frustumCulled=false;smug.count=0;smug.setColorAt(0,new THREE.Color());scene.add(smug);const CM=new THREE.Color('#ffe58a'),CW=new THREE.Color('#ff7a3a');
 const kule=Array.from({length:14},()=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:glow,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true}));s.visible=false;scene.add(s);s.userData={t:9,l:1,r:1};return s});let ki=0;
 function ogien(p,r,l=.7,c='#ffae4a'){const s=kule[ki++%kule.length];s.position.copy(p);s.material.color.set(c);s.userData={t:0,l,r};s.visible=true}
 const los=k=>a4.set(R(-k,k),R(-k*.4,k),R(-k,k));
 function wybuch(p,duzy=1){ogien(p,26*duzy,.9);ogien(p,13*duzy,.5,'#fff2c4');for(let i=0;i<16*duzy;i++)emit(p,los(13),i%3?'#3d3834':'#ff9340',2.4*duzy,R(1.6,3),4);huk(p,1)}
 // ---- dźwięk
 const gl=p=>clamp(1-p.distanceTo(camera.position)/900,0,1)**2;
 function szum(v,f,d,typ='lowpass'){const A=audio();if(!A.AC||!A.nb||v<.01)return;const t=A.AC.currentTime,s=A.AC.createBufferSource(),g=A.AC.createGain(),q=A.AC.createBiquadFilter();s.buffer=A.nb;q.type=typ;q.frequency.value=f;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(q).connect(g).connect(A.mst);s.start(t,Math.random());s.stop(t+d+.05)}
 const huk=(p,v)=>szum(Math.max(.12,gl(p))*1.5*v,480,1.5);
 // ---- samoloty
 function samolot(k,x,y,z,yaw){const l=L(),as=k==='as',my=k==='my',o=model(k);scene.add(o);const a={k,t:my?0:1,as,o,pos:o.position.set(x,y,z).clone(),vel:new V3(),fw:new V3(),yaw,pit:0,bank:0,V:33,hp:as?l.hp*4:my?26:l.hp,uk:0,us:1,up:0,od:0,oh:0,fz:R(1,2.5),ser:0,sz:0,cel:null,ct:0,dym:0,spin:0,bm:my?.92:Math.min(1.08,l.bank+(as?.13:0)),vm:l.v+(as?2.5:0)+(my?2:0),spr:my?.036:l.spr*(as?.6:1),nz:my?'Skrzydłowy':as?B.asN:k==='a'?'Myśliwiec':'Zwiadowca'};a.hp0=a.hp;a.q=new THREE.Quaternion();ust(a);B.ag.push(a);return a}
 function ust(a){a.q.setFromEuler(E.set(a.pit,a.yaw,a.bank));a.fw.set(0,0,-1).applyQuaternion(a.q);a.vel.copy(a.fw).multiplyScalar(a.V);a.o.position.copy(a.pos);a.o.quaternion.copy(a.q)}
 const wrogowie=t=>{const r=B.ag.filter(b=>b.t!==t&&!b.dead);if(t===1&&!gracz.dead&&B.niet<=0)r.push(gracz);return r};
 const wyprz=(p,T,o)=>{const d=p.distanceTo(T.pos);return o.copy(T.pos).addScaledVector(T.vel,d/VB)}; // pocisk leci z prędkością VB względem ziemi
 function mysl(a,dt){const l=L(),as=a.as;if((a.ct-=dt)<0||a.cel?.dead){a.ct=R(1,2);let bd=1e9;a.cel=null;for(const w of wrogowie(a.t)){let d=w.pos.distanceTo(a.pos)*(w.gracz?.75:1);if(a.t===0&&w===B.cel)d*=1.5;if(d<bd){bd=d;a.cel=w}}}
  const T=a.cel;let d=1e9,kat=9;if(T){wyprz(a.pos,T,a1).sub(a.pos);d=a.pos.distanceTo(T.pos);kat=a1.angleTo(a.fw)}else{const g=S.t*.12+a.us;a1.set(B.cx+Math.cos(g)*600-a.pos.x,hs(B.cx,B.cz)+190-a.pos.y,B.cz+Math.sin(g)*600-a.pos.z)}
  // ktoś siedzi na ogonie: unik
  if(a.uk<=0&&(a.uc=(a.uc||0)-dt)<0)for(const w of B.ag.concat(gracz)){if(w.t===a.t||w.dead)continue;a2.copy(a.pos).sub(w.pos);const q=a2.length();if(q<330&&a2.angleTo(w.fw)<.3&&a.fw.dot(w.fw)>.1&&Math.random()<(as?1.4:a.t?l.uk:.7)*dt){a.uk=R(1.6,3.2);a.us=Math.random()<.5?-1:1;a.up=R(-.35,.35);a.uc=R(1.5,3.5)+(as?0:1.5);break}}
  let dy=wrap(Math.atan2(-a1.x,-a1.z)-a.yaw),pt=Math.atan2(a1.y,Math.hypot(a1.x,a1.z)),vc=a.vm;
  if(a.uk>0){a.uk-=dt;dy=a.us*1.5;pt=a.up;if(as&&a.uk<.8)dy=-dy}
  else if(a.od>0){a.od-=dt;dy=a.us*.9;pt=a.up}
  else if(T&&d<(a.fw.dot(T.fw)<-.3?190:55)){a.od=R(1.4,2.6);a.us=Math.random()<.5?-1:1;a.up=a.pos.y>=T.pos.y?R(.2,.38):R(-.3,-.12)}
  else if(T&&d>230)vc=a.vm+clamp((d-230)*.12,0,14);
  else if(T&&d<200&&kat<.6)vc=clamp(T.vel.length()+(d-90)*.12,25,a.vm);
  for(const b of B.ag)if(b!==a&&!b.dead&&b.pos.distanceTo(a.pos)<32){pt+=a.pos.y>=b.pos.y?.3:-.3;dy+=.5*(B.ag.indexOf(a)>B.ag.indexOf(b)?1:-1)}
  let g=0;for(const s of[0,70,160]){const x=a.pos.x+a.fw.x*s,z=a.pos.z+a.fw.z*s,r=rasAt(x,z);g=Math.max(g,hs(x,z)+(r<255?r/4:0))}const luz=a.pos.y-g-60;if(luz<45)pt=Math.max(pt,(45-luz)*.009);if(a.pos.y>g+650)pt=Math.min(pt,-.1);
  const bt=clamp(dy*2.1,-1,1)*a.bm;a.bank+=clamp(bt-a.bank,-2.3*dt,2.3*dt);a.yaw=wrap(a.yaw+9.81*Math.tan(a.bank)/Math.max(a.V,24)*dt);pt=clamp(pt,-.55,.42);if(a.V<26)pt=Math.min(pt,.05);a.pit+=clamp((pt-a.pit)*2.4,-.6,.6)*dt;
  a.V=clamp(a.V+((vc-a.V)*.3-9.81*Math.sin(a.pit)*.5-Math.abs(a.bank)*1.1)*dt,22,56);ust(a);a.pos.addScaledVector(a.vel,dt);
  // ogień krótkimi seriami
  a.fz-=dt;if(a.ser>0){a.ser-=dt;a.sz-=dt;if(a.sz<=0&&T&&!T.dead&&kat<.2){a.sz+=.11;wyprz(a.pos,T,a2).sub(a.pos).normalize();a2.addScaledVector(a3.set(R(-1,1),R(-1,1),R(-1,1)),a.spr).normalize();strzal(a.pos,a2,a.t,a);szum(gl(a.pos)*.4,1500,.09,'bandpass')}}
  else if(a.fz<0&&T&&d<ZAS*.85&&kat<.13){a.ser=R(.6,1.2);a.sz=0;a.fz=as?R(1.1,2):R(1.7,3.2)}
  if(a.hp<a.hp0*.55&&(a.dym-=dt)<0){a.dym=.09;emit(a.pos,ZERO,a.hp<a.hp0*.3?'#35302d':'#9a9693',.9,1.9,1.6)}
  if(!S.crash&&a.t===1&&a.pos.distanceTo(S.pos)<6.5&&B.niet<=0){stracony(a,true);K.crash('Zderzenie w powietrzu!')}}
 function spada(a,dt){a.spin+=dt;a.pit+=(-1.15-a.pit)*dt*.9;a.bank+=a.us*3.1*dt;a.yaw+=a.us*.9*dt;a.V=Math.min(62,a.V+7*dt);ust(a);a.pos.addScaledVector(a.vel,dt);if((a.dym-=dt)<0){a.dym=.035;emit(a.pos,los(1.5),a.spin%.14<.05?'#ff8a30':'#2b2725',1.3,2.6,2.2);if(Math.random()<.3)ogien(a.pos,7,.25)}
  const r=rasAt(a.pos.x,a.pos.z),g=hs(a.pos.x,a.pos.z);if(a.pos.y<g+(r<255?r/4:0)+1.5){a.pos.y=g+1.5;if(r===255){for(let i=0;i<18;i++)emit(a.pos,a4.set(R(-6,6),R(6,20),R(-6,6)),'#dcecf4',1.5,1.8,3);huk(a.pos,.7)}else wybuch(a.pos,1.1);scene.remove(a.o);a.usun=true}}
 function spadochron(p,v){const o=new THREE.Group(),c=new THREE.Mesh(new THREE.SphereGeometry(2.3,14,6,0,TAU,0,1.3),new THREE.MeshLambertMaterial({color:'#f6f1e4',side:THREE.DoubleSide})),l=new THREE.Mesh(new THREE.CylinderGeometry(.16,.2,1,7),new THREE.MeshLambertMaterial({color:'#4a3626'}));c.position.y=2.6;l.position.y=-.6;o.add(c,l);o.position.copy(p);scene.add(o);B.spad.push({o,v:v.clone().multiplyScalar(.5),t:0})}
 function stracony(a,sam){if(a.dead)return;a.dead=true;a.us=Math.random()<.5?-1:1;wybuch(a.pos,.55);spadochron(a.pos,a.vel);if(a.t===0){msg('Skrzydłowy strącony! Pilot skacze ze spadochronem',true);return}
  if(sam)return;
  if(a.kto===gracz){const p=Math.round((a.as?400:100)*L().pkt);B.pkt+=p;B.zest++;store.set('zestrzelenia',store.get('zestrzelenia',0)+1);B.amo=Math.min(600,B.amo+90);msg(`Strącony: ${a.nz}! +${p} pkt`);beep(660,.09);setTimeout(()=>beep(990,.14),90)}else msg(`Skrzydłowy strącił przeciwnika`)}
 // ---- pociski
 function strzal(p,dir,t,kto){if(B.bul.length>=NP)B.bul.shift();B.bul.push({p:p.clone().addScaledVector(dir,4),v:dir.clone().multiplyScalar(VB),t,kto,l:1.45})}
 const blisko=(p,v,dt,c)=>{a1.copy(v).multiplyScalar(dt);const k=clamp(a2.copy(c).sub(p).dot(a1)/a1.lengthSq(),0,1);return a3.copy(p).addScaledVector(a1,k).distanceTo(c)};
 function lecaPociski(dt){for(const b of B.bul){b.l-=dt;if(b.l<=0)continue;
   for(const a of B.ag)if(!a.dead&&a.t!==b.t&&blisko(b.p,b.v,dt,a.pos)<(b.kto===gracz?4:3.2)){b.l=0;a.hp-=1;a.kto=b.kto;if(b.kto===gracz){B.traf++;B.tr=.18;szum(.35,2600,.05,'bandpass')}for(let i=0;i<2;i++)emit(a.pos,los(4),i?'#ffcf6a':'#8b8580',.5,.7,1);if(a.uk<=0&&Math.random()<.3){a.uk=R(1.2,2.4);a.us=-a.us;a.up=R(-.3,.3)}if(a.hp<=0)stracony(a);break}
   if(b.l>0&&b.t===0)for(const q of B.bal)if(!q.dead&&blisko(b.p,b.v,dt,q.pos)<9){b.l=0;q.hp--;if(b.kto===gracz){B.traf++;B.tr=.18}emit(b.p,los(3),'#ffcf6a',.7,.6,1);if(q.hp<=0)balonPada(q);break}
   if(b.l>0&&b.t===1&&!S.crash&&B.niet<=0&&blisko(b.p,b.v,dt,S.pos)<2.9){b.l=0;rana(L().dmg*R(.8,1.2))}
   b.p.addScaledVector(b.v,dt);if(b.l>0&&b.p.y<hs(b.p.x,b.p.z)){b.l=0;if(b.kto===gracz&&Math.random()<.5)emit(b.p,a4.set(0,4,0),'#b9ab8c',.7,.8,2)}}
  B.bul=B.bul.filter(b=>b.l>0)}
 function rana(d){B.hp-=d;B.bol=.35;szum(.8,900,.09,'bandpass');if(B.hp<=0){B.hp=0;K.crash('Zestrzelono cię!')}else if(B.hp<30&&!B.ost){B.ost=true;msg('Ciężkie uszkodzenia! Naprawisz go na pasie w Tarnobrzegu',true)}}
 // ---- balony i działa
 const czM=[new THREE.MeshLambertMaterial({color:'#8d9474'}),new THREE.MeshLambertMaterial({color:'#5a4630'}),new THREE.LineBasicMaterial({color:'#333'})];
 function balon(x,z){const o=new THREE.Group(),b=new THREE.Mesh(new THREE.SphereGeometry(5.6,20,14),czM[0]);b.scale.set(1,1,1.9);b.castShadow=true;o.add(b);for(const r of[0,TAU/3,-TAU/3]){const f=new THREE.Mesh(new THREE.SphereGeometry(2.2,10,8),czM[0]);f.scale.set(.5,1.3,1.5);f.position.set(Math.sin(r)*4.2,-Math.cos(r)*3.6*-1*(r?1:-1)*(r?.5:1),9);o.add(f)}const k=new THREE.Mesh(new THREE.BoxGeometry(1.3,1.1,1.3),czM[1]);k.position.y=-11;o.add(k);
  const y=hs(x,z),h=145;o.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints([new V3(0,-5,0),new V3(0,-h,0),new V3(0,-5,4),new V3(.5,-10.5,.5),new V3(0,-5,-4),new V3(-.5,-10.5,-.5)]),czM[2]));o.position.set(x,y+h,z);o.rotation.y=R(0,TAU);scene.add(o);B.bal.push({o,pos:o.position,hp:24,dz:R(2,5)})}
 function balonPada(q){q.dead=true;q.f=0;wybuch(q.pos,1.5);a1.copy(q.pos);a1.y-=11;spadochron(a1,ZERO);const p=Math.round(150*L().pkt);B.pkt+=p;B.balN=(B.balN||0)+1;const z=B.bal.filter(b=>!b.dead).length;msg(z?`Balon w ogniu! +${p} pkt, zostało ${z}`:`Ostatni balon w ogniu! +${p} pkt`);beep(660,.09);B.amo=Math.min(600,B.amo+90);if(z&&z%2===0)fala(['b','a'].slice(0,opt.poziom==='rekrut'?1:2))}
 function balony(dt){for(const q of B.bal){if(q.dead){if(q.usun)continue;q.f+=dt;q.o.position.y-=(4+q.f*9)*dt;q.o.scale.multiplyScalar(1-dt*.22);if((q.dy=(q.dy||0)-dt)<0){q.dy=.05;emit(q.pos,los(4),Math.random()<.45?'#ff8a30':'#2b2725',3.4,2.4,3);ogien(q.pos,15,.3)}if(q.pos.y<hs(q.pos.x,q.pos.z)+4){wybuch(q.pos,.8);scene.remove(q.o);q.usun=true}continue}
   q.o.rotation.z=Math.sin(S.t*.7+q.pos.x)*.05;const d=q.pos.distanceTo(S.pos);if(d<750&&!S.crash&&(q.dz-=dt)<0){q.dz=R(1.1,2.2)*(opt.poziom==='rekrut'?1.8:opt.poziom==='as'?.8:1.1);const e=opt.poziom==='as'?26:36;a1.copy(S.pos).addScaledVector(S.vel,R(-.1,.5)).add(a2.set(R(-e,e),R(-e*.6,e*.6),R(-e,e)));for(let i=0;i<7;i++)emit(a1,los(5),'#2a2726',2,2.8,1.6);ogien(a1,9,.22);szum(.75*Math.max(.3,gl(a1)),300,.5);const u=a1.distanceTo(S.pos);if(u<19&&B.niet<=0)rana((19-u)*.8)}}}
 // ---- przebieg
 function fala(sk){const g=Math.random()*TAU,baz=gracz.dead?new V3(B.cx,S.pos.y,B.cz):S.pos;sk.forEach((k,i)=>{const kat=S.t<2?Math.atan2(-fw.x,-fw.z)+R(-.4,.4):g,x=clamp(baz.x-Math.sin(kat)*950+i*55,B.cx-3000,B.cx+3000),z=clamp(baz.z-Math.cos(kat)*950+i*35,B.cz-2900,B.cz+3200),y=Math.max(baz.y+R(20,70),hs(x,z)+170);samolot(k,x,y,z,Math.atan2(-(baz.x-x),-(baz.z-z)))})}
 B.start=()=>{const sw=opt.miasto!=='tarnobrzeg',M=MISJE[B.rodz];B.on=true;[B.cx,B.cz]=sw?K.miasto().sr:[-100,-300];Object.assign(B,{hp:100,amo:600,heat:0,zac:0,zyc:M.zyc,pkt:0,zest:0,str:0,traf:0,fala:0,prz:0,niet:4,cel:null,balN:0,ost:false,bol:0,tr:0,wyg:null,kon:0,asN:ASY[Math.random()*ASY.length|0]});bron.visible=true;S.sp={x:B.cx,z:B.cz+1500,a:0,h:230};K.spawn(true);S.thr=.85;S.t=0;
  const os=S.pos;if(B.rodz!=='pojedynek')samolot('my',os.x+28,os.y+6,os.z+22,0);
  if(B.rodz==='pojedynek'){fala(['as']);msg(`Naprzeciw leci ${B.asN}. ${K.touch?'Trzymaj Ogień':'Strzelasz spacją'}`)}
  else if(B.rodz==='balony'){for(const [x,z] of sw?[[250,400],[-550,-550],[950,1200],[-950,1100],[850,-900]].map(([x,z])=>[B.cx+x,B.cz+z]):[[150,-1262],[-1450,900],[1150,450],[-1250,-800],[500,-2300]])balon(x,z);fala(['a']);msg(`Strąć pięć balonów. ${K.touch?'Trzymaj Ogień':'Strzelasz spacją'}`)}
  else msg(`Patrol. ${K.touch?'Trzymaj Ogień, żeby strzelać':'Strzelasz spacją, V: patrz na wroga'}`)};
 B.sprzataj=()=>{B.on=false;bron.visible=false;for(const a of B.ag)scene.remove(a.o);for(const b of B.bal)scene.remove(b.o);for(const s of B.spad)scene.remove(s.o);for(const k of kule)k.visible=false;B.ag=[];B.bal=[];B.bul=[];B.spad=[];smug.count=0;B.cel=null;hud()};
 // po kraksie: true, gdy bitwa przegrana
 B.poKraksie=()=>{B.zyc--;if(B.zyc<=0){B.wyg=false;return true}B.hp=100;B.amo=600;B.heat=0;B.ost=false;B.niet=5;return false};
 const DTB=1/60;
 B.krok=dt=>{B.niet-=dt;B.bol-=dt;B.tr-=dt;B.zac-=dt;
  // broń gracza
  const og=(keys.Space||S.og||S.gog)&&!S.crash&&!S.ground;B.heat=Math.max(0,B.heat-dt*(B.zac>0?.5:og?0:.42));for(const f of blysk)f.visible=false;
  B.sz=(B.sz||0)-dt;if(og&&B.zac<=0&&B.amo>0){if(B.sz<-.1)B.sz=0;while(B.sz<=0){B.sz+=.07;B.lu=!B.lu;B.amo--;B.str++;B.heat+=.021;a1.copy(S.pos).addScaledVector(rt,B.lu?.2:-.2).addScaledVector(up,.69);
     // pocisk zbiega się z linią celownika, a przy dobrym celu lekko dociąga
     a2.copy(fw).multiplyScalar(300).add(S.pos).sub(a1).normalize();let naj=L().asy*(K.touch?1.35:1),cel=null;for(const w of [...B.ag.filter(a=>a.t===1&&!a.dead),...B.bal.filter(b=>!b.dead)]){if(w.pos.distanceTo(S.pos)>ZAS)continue;const c=w.vel?wyprz(a1,w,new V3()):w.pos.clone();c.sub(a1).normalize();const k=c.angleTo(fw);if(k<naj){naj=k;cel=c}}if(cel)a2.lerp(cel,.8);a2.addScaledVector(a3.set(R(-1,1),R(-1,1),R(-1,1)),.0065).normalize();strzal(a1,a2,0,gracz);const f=blysk[B.lu?1:0];f.visible=true;f.scale.setScalar(R(.5,1));szum(.5,1300,.1,'bandpass');szum(.4,260,.07);
     if(B.heat>=1){B.zac=2.6;B.heat=1;msg('Karabiny przegrzane! Strzelaj krótkimi seriami',true);beep(150,.2);break}if(B.amo<=0){msg('Koniec amunicji! Wyląduj na pasie, żeby ją uzupełnić',true);break}}}
  // naprawa na pasie
  if(S.ground&&S.spd<6&&naPasie()&&(B.hp<100||B.amo<600)){B.hp=Math.min(100,B.hp+dt*14);B.amo=Math.min(600,B.amo+dt*90);if(B.hp>=100&&B.amo>=600){B.amo=600;B.ost=false;msg('Samolot naprawiony, amunicja pełna. Startuj!')}}
  if(B.hp<55&&!S.crash&&(B.dy=(B.dy||0)-dt)<0){B.dy=.06;a1.copy(S.pos).addScaledVector(fw,-4.5);emit(a1,ZERO,B.hp<28?'#2f2a28':'#a19c98',.8,1.8,1.5)}
  B.ak=Math.min(.1,(B.ak||0)+dt);while(B.ak>=DTB){B.ak-=DTB;for(const a of B.ag)a.dead?a.usun||spada(a,DTB):mysl(a,DTB);lecaPociski(DTB)}
  B.ag=B.ag.filter(a=>!a.usun);balony(dt);
  for(const s of B.spad){s.t+=dt;s.v.x*=1-dt*.5;s.v.z*=1-dt*.5;s.v.y+=(-5.5-s.v.y)*dt*1.5;s.o.position.addScaledVector(s.v,dt);s.o.rotation.z=Math.sin(s.t*1.6)*.16;const q=s.o.position;if(q.y<hs(q.x,q.z)+1){scene.remove(s.o);s.usun=true}}B.spad=B.spad.filter(s=>!s.usun);
  // fale i koniec
  const w=B.ag.filter(a=>a.t===1&&!a.dead).length;
  if(B.wyg==null&&!S.crash){if(B.rodz==='patrol'&&!w){B.prz+=dt;if(B.fala>=FALE.length){if(B.prz>3.5)B.wyg=true}else if(B.prz>(B.fala?4:1.5)){const f=FALE[B.fala++];B.prz=0;fala(f);const st=B.fala>1?4200:0;setTimeout(()=>B.on&&msg(f[0]==='as'?`Ostatnia fala: ${B.asN} w trójpłatowcu!`:`Fala ${B.fala} z ${FALE.length}: ${LICZ[f.length].toLowerCase()}`),st?0:1800)}}
   if(B.rodz==='pojedynek'&&!w&&(B.prz+=dt)>4)B.wyg=true;if(B.rodz==='balony'&&!B.bal.some(b=>!b.dead)&&(B.prz+=dt)>4)B.wyg=true;if(B.wyg)koniec()}
  // cel: najbliżej osi lotu
  let bk=1e9;B.cel=null;for(const a of [...B.ag.filter(a=>a.t===1&&!a.dead),...B.bal.filter(b=>!b.dead)]){a1.copy(a.pos).sub(S.pos);const d=a1.length(),k=a1.angleTo(fw)*500+d*.6+(a.vel?0:150);if(k<bk){bk=k;B.cel=a}}};
 // klatka: smugi, kule ognia, śmigła
 B.klatka=dt=>{let n=0;for(const b of B.bul){a1.copy(b.v).normalize();q1.setFromUnitVectors(a2.set(0,0,-1),a1);const d=b.p.distanceTo(camera.position),g=clamp(d*.0017,.07,.7);smug.setMatrixAt(n,m1.compose(b.p,q1,a3.set(g,g,9)));smug.setColorAt(n++,b.t?CW:CM)}smug.count=n;if(n){smug.instanceMatrix.needsUpdate=true;smug.instanceColor.needsUpdate=true}
  for(const k of kule)if(k.visible){const u=k.userData;u.t+=dt;const f=u.t/u.l;if(f>=1){k.visible=false;continue}k.scale.setScalar(u.r*(.45+f*.9));k.material.opacity=(1-f)*.95}hud()};
 // ---- celownik i znaczniki
 const wz=$('wrogowie'),pul=[];
 const rzut=(p,o)=>{o.copy(p).project(camera);const tyl=o.z>1;return[(o.x*.5+.5)*innerWidth,(-o.y*.5+.5)*innerHeight,tyl]};
 function hud(){const on=B.on&&S.mode==='bitwa';document.body.classList.toggle('bitwa',on);if(!on)return;camera.updateMatrixWorld();const w=innerWidth,h=innerHeight,c=B.cel,d=c?c.pos.distanceTo(S.pos):250;
  a1.copy(S.pos).addScaledVector(up,.5).addScaledVector(fw,clamp(d,120,ZAS));const [cx,cy,ct]=rzut(a1,a2),kr=$('krzyz');kr.style.transform=`translate(${cx}px,${cy}px)`;kr.style.display=ct||S.crash?'none':'block';kr.className=B.tr>0?'traf':'';
  const L1=[...B.ag.filter(a=>!a.dead),...B.bal.filter(b=>!b.dead)];while(pul.length<L1.length){const e=document.createElement('div');e.append(document.createElement('i'),document.createElement('span'));wz.append(e);pul.push(e)}
  pul.forEach((e,i)=>{const a=L1[i];if(!a){e.style.display='none';return}const [x,y,t]=rzut(a.pos,a2);if(t||x<0||y<0||x>w||y>h){e.style.display='none';return}const q=a.pos.distanceTo(S.pos),r=clamp((a.vel?11:26)*h/Math.max(q,20)/(2*Math.tan(camera.fov*Math.PI/360)),16,190);e.style.display='block';e.className=a.t===0?'swoj':a===c?'cel':'';e.style.transform=`translate(${x}px,${y}px)`;e.firstChild.style.width=e.firstChild.style.height=r+'px';e.lastChild.style.top=r/2+3+'px';e.lastChild.textContent=(a.t===0||a.as?a.nz+', ':'')+(q>999?(q/1000).toFixed(1)+' km':Math.round(q/10)*10+' m')});
  // kółko wyprzedzenia: nałóż na nie celownik
  const wy=$('wyprz');let ok=false;if(c?.vel&&d<ZAS+120&&!S.crash){const [x,y,t]=rzut(wyprz(S.pos,c,a1),a2);if(!t){ok=true;wy.style.transform=`translate(${x}px,${y}px)`;wy.className=d<ZAS?'blisko':''}}wy.style.display=ok?'block':'none';
  const st=$('gdzie');let pk=false;if(c&&!S.crash){const [x,y,t]=rzut(c.pos,a2);if(t||x<0||y<0||x>w||y>h){a3.copy(c.pos).sub(camera.position).applyQuaternion(q2.copy(camera.quaternion).invert());const k=Math.atan2(a3.x,a3.y);st.style.transform=`translate(${w/2+Math.sin(k)*Math.min(w,h)*.36}px,${h/2-Math.cos(k)*Math.min(w,h)*.3}px) rotate(${k}rad)`;pk=true}}st.style.display=pk?'block':'none';
  $('bol').style.opacity=clamp(B.bol/.35,0,1)*.75;$('w1').style.width=B.hp+'%';$('w1').className=B.hp<30?'zle':'';$('w2').style.width=B.heat*100+'%';$('w2').className=B.zac>0?'zle':'';$('w3').textContent=Math.max(0,B.amo|0);$('w4').textContent=B.zyc}
 B.mapa=dot=>{for(const b of B.bal)if(!b.dead)dot(b.pos.x,b.pos.z,'#c98a12',.055,true);for(const a of B.ag)if(!a.dead)dot(a.pos.x,a.pos.z,a.t?'#e0161f':'#1f6fb8',a===B.cel?.075:.055,true)};
 B.info=()=>{const w=B.ag.filter(a=>a.t===1&&!a.dead).length;return`<b>${B.pkt} pkt</b> `+(B.rodz==='patrol'?`fala ${Math.max(1,B.fala)}/${FALE.length}`:B.rodz==='balony'?`balony ${B.balN}/5`:B.asN)+` <span class="g">Wrogowie: ${w}</span>`};
 B.klucz=(m=B.rodz)=>`bitwa.${m}.${opt.poziom}`;
 B.wynik=()=>{const cel=B.str?Math.round(B.traf/B.str*100):0,pr=B.wyg?Math.round(cel*4*L().pkt+(B.zyc-1)*150):0,s=B.pkt+pr,k=B.klucz(),r=store.get(k,0),n=store.get('zestrzelenia',0),d=nastepny(n);if(s>r)store.set(k,s);
  return[B.wyg?(B.rodz==='pojedynek'?`Pokonany: ${B.asN}!`:'Zwycięstwo!'):'Koniec bitwy',`${s} pkt. Zestrzelenia: ${B.zest}${B.rodz==='balony'?`, balony: ${B.balN} z 5`:''}, celność ${cel}%. ${s>r&&s?'Nowy rekord!':'Rekord: '+r+' pkt.'} Stopień: ${stopien(n)}${d?`, do awansu na stopień ${d[1]} brakuje ${d[0]-n}`:''}.`]};
 return B}
