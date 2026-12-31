// Dźwięki maszyn. Wszystko liczy się w przeglądarce: pętle silników powstają z pojedynczych „wydechów”, nic nie jest pobierane.
const TAU=Math.PI*2,cl=(v,a,b)=>v<a?a:v>b?b:v,R=Math.random;
export function dzwieki(AC,out,szum){
 const sr=AC.sampleRate,bufs={};
 const buf=(dl,fn)=>{const n=Math.round(dl*sr),b=AC.createBuffer(1,n,sr),d=b.getChannelData(0);fn(d,n);let m=0;for(let i=0;i<n;i++)m=Math.max(m,Math.abs(d[i]));if(m)for(let i=0;i<n;i++)d[i]/=m;return b};
 // wydechy cylindrów: [częstotliwość, czas zaniku, siła] i szum, zawinięte w pętlę bez szwu
 const tlok=(N,na_s,obroty,rez,sz,zan,nier)=>buf(N*obroty/na_s,(d,n)=>{const amp=[],prz=[];for(let c=0;c<N;c++){amp.push(1-R()*nier);prz.push((R()-.5)*nier*.12)}for(let k=0;k<N*obroty;k++){const c=k%N,s=Math.round((k+prz[c])/na_s*sr),a=amp[c]*(1-R()*.12),L=Math.min(n,Math.round(sr*.09));let q=0;for(let i=0;i<L;i++){const t=i/sr;let v=0;for(const [f,z,g]of rez)v+=Math.sin(TAU*f*t)*Math.exp(-t/z)*g;q+=(R()*2-1-q)*.45;v+=q*sz*Math.exp(-t/zan);d[((s+i)%n+n)%n]+=v*a*Math.min(1,i/12)}}});
 // suma równych tonów, każdy mieści w pętli całkowitą liczbę okresów
 const tony=(dl,L)=>buf(dl,(d,n)=>{for(const [f,g,w=0,wf=1]of L){const k=Math.round(f*dl),p=R()*TAU,m=Math.max(1,Math.round(wf*dl));for(let i=0;i<n;i++){const u=i/n*TAU;d[i]+=Math.sin(k*u+p)*g*(1-w+w*Math.sin(m*u+p*3))}}});
 const G={
  braz:()=>buf(4,(d,n)=>{let a=0;for(let i=0;i<n;i++){a=a*.985+(R()*2-1)*.15;d[i]=a}const m=Math.round(sr*.3);for(let i=0;i<m;i++){const k=i/m;d[i]=d[i]*Math.sqrt(k)+d[n-m+i]*Math.sqrt(1-k)}for(let i=n-m;i<n;i++)d[i]=d[i]*(1-(i-n+m)/m)+d[i-n+m]*((i-n+m)/m)}),
  gwiazda:()=>tlok(9,78,8,[[150,.017,1],[310,.012,.95],[640,.007,.7],[1350,.0035,.4]],1.7,.007,.4),
  smiglo:()=>tlok(2,40,20,[[110,.011,.8],[230,.008,.6]],1.5,.009,.15),
  zaburtowy:()=>tlok(4,110,14,[[170,.011,.9],[380,.008,1],[820,.005,.7],[1700,.0025,.35]],.5,.004,.22),
  wolga:()=>tlok(4,96,12,[[120,.02,1],[245,.013,.85],[520,.0085,.6],[1150,.0045,.45]],.7,.006,.22),
  maluch:()=>tlok(2,96,22,[[165,.013,1],[390,.008,.9],[880,.0045,.65],[1900,.002,.4]],1,.005,.3),
  diesel:()=>tlok(4,96,12,[[130,.014,.9],[330,.007,.8],[1250,.003,.9],[2600,.0016,.7]],.9,.0025,.35),
  lopaty:()=>buf(8/17.2,(d,n)=>{const A=[1,.88,.96,.84];for(let k=0;k<8;k++){const s=Math.round(k/8*n),a=A[k%4];let q=0,ph=0;for(let i=0;i<sr*.11;i++){const t=i/sr;ph+=TAU*(48+75*Math.exp(-t/.018))/sr;q+=(R()*2-1-q)*.22;d[(s+i)%n]+=a*(Math.sin(ph)*Math.exp(-t/.028)*.8+Math.sin(ph*3.1)*Math.exp(-t/.018)*.45+q*Math.exp(-t/.016)*2.4)*Math.min(1,i/90)}}}),
  ogonowy:()=>tony(1,[[86,1],[172,.6],[258,.45],[344,.25],[516,.15]]),
  turbina:()=>tony(2,[[1480,.5,.15,3],[1487,.4,.2,2],[2960,.25,.2,3],[3710,.18,.3,5],[740,.2,.2,1]]),
  wentylator:()=>tony(2,[...Array(22)].map((_,i)=>[47*(i+1),.5/Math.pow(i+1,.62)*(.55+R()*.9),.25,1+i%3]).concat([[1128,.34,.2,2],[1134,.3,.2,3],[2256,.12,.3,2]])),
  odrzut:()=>tony(2,[[920,.5,.12,2],[926,.4,.12,3],[1840,.28,.2,3],[2790,.2,.3,5],[4100,.1,.3,4]]),
  silnik:()=>tony(1,[[210,.6],[420,1],[630,.35],[1260,.55,.2,7],[1470,.42,.2,5],[2520,.3,.3,11],[2940,.22,.3,9],[4200,.1,.3,6]]),
  czary:()=>tony(6,[[523,.5,.5,1],[659,.4,.5,.67],[784,.45,.5,.83],[988,.3,.5,.5],[1318,.25,.5,1.17],[1568,.2,.5,.67],[2093,.13,.5,1.5]]),
  bulgot:()=>buf(3,(d,n)=>{for(let k=0;k<130;k++){const s=R()*n|0,f=160+R()*R()*900,a=.3+R()*.7;let ph=0;for(let i=0;i<sr*.07;i++){const t=i/sr;ph+=TAU*f*(1+t*9)/sr;d[(s+i)%n]+=Math.sin(ph)*Math.exp(-t/.016)*a*Math.min(1,i/60)}}}),
  brawa:()=>buf(4.2,(d,n)=>{for(let k=0;k<620;k++){const u=Math.pow(R(),1.35)*3.9,s=u*sr|0,f=900+R()*1500,a=(.25+R()*.75)*Math.min(1,u*2.5+.3)*(1-u/4.1);let q=0,b=0;const c=.08+f/9000;for(let i=0;i<sr*.022&&s+i<n;i++){const x=R()*2-1;q+=(x-q)*c*3;b+=(q-b)*.12;d[s+i]+=(q-b)*Math.exp(-i/sr/.0045)*a}}})
 };
 const B=k=>bufs[k]??=G[k]();
 const komp=AC.createDynamicsCompressor();komp.threshold.value=-13;komp.knee.value=12;komp.ratio.value=5;komp.attack.value=.004;komp.release.value=.2;komp.connect(out);
 const kab=AC.createBiquadFilter(),glos=AC.createGain();kab.type='lowpass';kab.frequency.value=20000;kab.Q.value=.3;glos.gain.value=0;const hp=AC.createBiquadFilter();hp.type='highpass';hp.frequency.value=48;hp.Q.value=.5;glos.connect(kab).connect(hp).connect(komp);const ef=AC.createGain();ef.connect(komp);
 // warstwa: pętla → filtr → głośność
 const war=(b,typ,f,q=.7,cel=glos)=>{const s=AC.createBufferSource(),w=AC.createBiquadFilter(),g=AC.createGain();s.buffer=b;s.loop=true;w.type=typ;w.frequency.value=f;w.Q.value=q;g.gain.value=0;s.connect(w).connect(g).connect(cel);s.start(0,R()*b.duration);return{s,r:s.playbackRate,f:w.frequency,g:g.gain,koniec(t){g.gain.setTargetAtTime(0,t,.05);s.stop(t+.4)}}};
 const do_=(p,v,t,k=.06)=>p.setTargetAtTime(v,t,k);
 // pojedyncze odgłosy
 const sz=(v,f,dl,{typ='lowpass',q=.7,f2=f,op=0,at=.004,b=szum}={})=>{const t=AC.currentTime+op,s=AC.createBufferSource(),w=AC.createBiquadFilter(),g=AC.createGain();s.buffer=b;s.loop=true;w.type=typ;w.Q.value=q;w.frequency.setValueAtTime(f,t);w.frequency.exponentialRampToValueAtTime(f2,t+dl);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+at);g.gain.exponentialRampToValueAtTime(.0008,t+dl);s.connect(w).connect(g).connect(ef);s.start(t,R()*b.duration);s.stop(t+dl+.03)};
 const to=(v,f,dl,{typ='sine',f2=f,op=0,at=.004,lp=9000}={})=>{const t=AC.currentTime+op,o=AC.createOscillator(),w=AC.createBiquadFilter(),g=AC.createGain();o.type=typ;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f2,t+dl);w.type='lowpass';w.frequency.value=lp;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+at);g.gain.exponentialRampToValueAtTime(.0008,t+dl);o.connect(w).connect(g).connect(ef);o.start(t);o.stop(t+dl+.03)};
 const stuk=(v,f,op=0)=>{to(v,f*1.8,.16,{f2:f*.7,op});sz(v*.6,f*7,.07,{op})},metal=(v,op=0)=>{for(const f of[1870,2630,3910,5230])to(v*(.4+R()*.6),f*(.97+R()*.06),.07+R()*.1,{op:op+R()*.012})};
 const pisk=(v,op=0)=>{sz(v,1500,.22,{typ:'bandpass',q:5,f2:900,op});sz(v*.5,2600,.14,{typ:'bandpass',q:7,f2:1700,op});stuk(v*.8,70,op)};
 const plusk=v=>{sz(v,2600,.9,{f2:300,at:.01});sz(v*.6,900,1.5,{typ:'bandpass',f2:350,op:.12,at:.05});to(v*.6,130,.4,{f2:50})};
 // chichot: krótkie „hi” z dwoma formantami, coraz niżej
 const chichot=()=>{const t0=AC.currentTime+.05;for(let i=0;i<7;i++){const t=t0+i*.125+(i>3?.02*(i-3):0),o=AC.createOscillator(),g=AC.createGain(),h=560-i*34+(i%2?26:0);o.type='sawtooth';o.frequency.setValueAtTime(h*1.18,t);o.frequency.exponentialRampToValueAtTime(h*.86,t+.1);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.34*(1-i*.07),t+.018);g.gain.exponentialRampToValueAtTime(.001,t+.105);for(const [f,q,a]of[[780,5,1],[1750,7,.8],[2900,8,.45]]){const w=AC.createBiquadFilter(),ga=AC.createGain();w.type='bandpass';w.frequency.value=f;w.Q.value=q;ga.gain.value=a;o.connect(w).connect(ga).connect(g)}g.connect(ef);o.start(t);o.stop(t+.12);sz(.05,3200,.05,{typ:'bandpass',q:1.5,op:t-AC.currentTime-.012})}};
 const dzwonki=(gora=true)=>{const L=[1047,1319,1568,2093,2637];(gora?L:L.slice().reverse()).forEach((f,i)=>{to(.13,f,.7,{op:i*.07});to(.05,f*2.76,.35,{op:i*.07})})};
 const E={
  start:{samolot(){stuk(.3,110);sz(.2,900,.25,{op:.15,f2:300})},airbus(){to(.1,700,.5);to(.1,560,.7,{op:.45})},dron(){[784,988,1319].forEach((f,i)=>to(.13,f,.13,{typ:'square',op:.08+i*.14,lp:3500}));to(.11,1568,.3,{typ:'square',op:.62,lp:3500})},miotla(){chichot();dzwonki()},auto(){for(let i=0;i<4;i++)sz(.2,620+i*30,.16,{typ:'bandpass',q:3,op:.05+i*.19});stuk(.25,100,.85)},pociag(){sz(.18,3000,.7,{typ:'highpass',f2:1800,at:.05});stuk(.3,60,.5);stuk(.22,70,.62)},motorowka(){sz(.25,700,.5,{typ:'bandpass',q:2,f2:1100});stuk(.3,95,.5)},heli(){to(.05,420,1.6,{typ:'triangle',f2:1500,at:.3})},f16(){to(.05,300,1.8,{typ:'triangle',f2:1200,at:.4})}},
  siadl:{samolot(v){pisk(.13+v*.05);stuk(.2+v*.09,85,.05)},airbus(v){pisk(.24+v*.05);pisk(.2,.1);pisk(.14,.75);stuk(.4+v*.08,48,.03)},f16(v){pisk(.26+v*.03);pisk(.16,.35)},heli(v){stuk(.25+v*.1,70);sz(.12,500,.3)},dron(v){sz(.12+v*.05,2300,.06,{typ:'bandpass',q:2});stuk(.12+v*.04,190)},miotla(){sz(.2,600,.2);stuk(.15,120)},pieszy(v){stuk(.12+v*.02,85);metal(.05+v*.006)},koza(v){stuk(.12+v*.02,120);stuk(.1,140,.05)}}
 };
 let Q_=null,P=null,W=null,s={},wspolne=null,krok=0,noga=0;
 const Z={
  samolot(){const e=war(B('gwiazda'),'lowpass',900),p=war(B('smiglo'),'lowpass',500),w=war(szum,'bandpass',800,.5),l=war(szum,'bandpass',1650,11),c=war(B('braz'),'lowpass',150);let o=0,ru=0;
   return{L:[e,p,w,l,c],u(q,t,dt){ru+=dt;const zap=q.start?0:1;let cel=.38+q.thr*.6+q.spd*.0035,g=.2+q.thr*.17;if(!zap&&ru<2.1){if(ru<1.1){cel=.13;g=R()<.4?.22:.04}else{cel=.4;g=.34*(R()<.12?.3:1)}}o+=(cel-o)*Math.min(1,dt*(ru<2.1?6:3.2));const trz=q.thr<.08&&!q.ground&&R()<.05;do_(e.r,o*(1+Math.sin(t*7.3)*.006),t,.05);do_(e.f,1500+o*2000,t);do_(e.g,trz?.05:g*1.5,t,trz?.008:.03);do_(p.r,o*1.05,t,.05);do_(p.f,700+o*500,t);do_(p.g,.16+o*.16,t);const v=q.spd/50;do_(w.f,420+q.spd*13,t);do_(w.g,Math.min(.34,v*v*.24),t,.15);do_(l.f,1050+q.spd*17,t);do_(l.g,Math.min(.5,Math.max(0,v-.62)**2*1.6),t,.2);do_(c.g,q.prze?.5+R()*.6:0,t,.04)}}},
  airbus(){const a=war(B('wentylator'),'lowpass',1800),b=war(B('wentylator'),'lowpass',1700),h=war(B('braz'),'lowpass',320),h2=war(szum,'bandpass',520,.5),w=war(szum,'bandpass',900,.4),c=war(B('braz'),'lowpass',110);let n=0,re=0;
   return{L:[a,b,h,h2,w,c],u(q,t,dt){const rev=q.ground&&q.ham&&q.spd>18;if(q.nowy&&q.lot)n=q.thr;n+=(Math.max(q.thr,rev?.75:0)-n)*Math.min(1,dt*(q.start&&q.t<4?.3:.75));re+=((rev?1:0)-re)*Math.min(1,dt*1.5);do_(a.r,.52+n*.62,t,.1);do_(b.r,(.52+n*.62)*1.0065,t,.1);do_(a.f,700+n*2300,t);do_(b.f,650+n*2100,t);do_(a.g,.07+n*.13,t);do_(b.g,.06+n*.12,t);do_(h.f,170+n*330,t);do_(h.g,.35+n*1.15+re*.5,t,.1);do_(h2.g,.05+n*.26+re*.35,t,.1);do_(h2.f,480+n*520+re*300,t);do_(w.g,Math.min(.26,(q.spd/250)**1.6*.3)+(q.gear&&!q.ground?.07:0),t,.2);do_(c.g,q.prze?1.1+R():0,t,.05)}}},
  f16(){const o=war(B('odrzut'),'lowpass',5000),h=war(B('braz'),'lowpass',420),h2=war(szum,'lowpass',1100),d=war(B('braz'),'lowpass',900),w=war(szum,'bandpass',1300,.4),c=war(B('braz'),'lowpass',130);let n=0;
   return{L:[o,h,h2,d,w,c],u(q,t,dt){if(q.nowy&&q.lot)n=q.thr;n+=(q.thr-n)*Math.min(1,dt*(q.start&&q.t<3?.5:1.8));const ab=q.ab||0;do_(o.r,.5+n*.72,t,.08);do_(o.g,.045+n*.05,t);do_(h.f,240+n*420+ab*250,t);do_(h.g,.28+n*.95+ab*.7,t);do_(h2.f,500+n*1500,t);do_(h2.g,.05+n*.24+ab*.12,t);do_(d.f,700+R()*1500,t,.012);do_(d.g,ab*(R()<.45?1.5:.25),t,.01);const v=q.spd/300;do_(w.g,Math.min(.35,v*v*.3)+Math.max(0,(q.g||1)-3)*.03,t,.12);do_(c.g,q.prze?1+R():0,t,.04)}}},
  heli(){const l=war(B('lopaty'),'lowpass',1400),o=war(B('ogonowy'),'lowpass',700),tu=war(B('turbina'),'lowpass',5200),h=war(B('braz'),'lowpass',300),w=war(szum,'bandpass',750,.5);
   return{L:[l,o,tu,h,w],u(q,t){const r=q.rev,kl=cl(-(q.vy||0)*.09,0,.5)*(q.spd>8?1:.4)+Math.min(.5,Math.abs(q.phi||0)*.8);do_(l.r,Math.max(.15,r),t,.08);do_(l.f,900+r*600+q.thr*500+kl*2600,t);do_(l.g,(.42+q.thr*.4+kl*.35)*Math.min(1,r*1.2),t);do_(o.r,Math.max(.15,r)*(1+(q.y||0)*.012),t,.08);do_(o.g,.05*r+Math.abs(q.y||0)*.03,t);do_(tu.r,.35+r*.65+q.thr*.04,t,.15);do_(tu.g,.028+r*.03,t);do_(h.g,.12+r*.25+q.thr*.3,t);do_(w.g,Math.min(.3,(q.spd/80)**2*.26),t,.15)}}},
  dron(){const M=[0,1,2,3].map(()=>war(B('silnik'),'lowpass',5000)),h=war(szum,'bandpass',2100,.8),w=war(szum,'bandpass',900,.5);
   return{L:[...M,h,w],u(q,t){const r=q.rev,cisza=q.ground&&q.thr<.02;M.forEach((m,i)=>{const lp=i%2?1:-1,pt=i<2?1:-1,mix=r*(1+lp*(q.r||0)*.16+pt*(q.p||0)*.13+(i===0||i===3?1:-1)*(q.y||0)*.09)+(R()-.5)*.02;do_(m.r,Math.max(.28,.32+mix*1.55)*(1+i*.004),t,.025);do_(m.f,1500+r*6200,t);do_(m.g,(cisza?.035:.05+r*.085),t,.03)});do_(h.g,r*r*.17,t);do_(h.f,1300+r*2600,t);do_(w.g,Math.min(.38,(q.spd/38)**2*.32),t,.1)}}},
  auto(q){const mal=q?.auto==='maluch',e=war(B(mal?'maluch':'wolga'),'lowpass',1800),h=war(B('braz'),'lowpass',330),w=war(szum,'bandpass',850,.45),p=war(szum,'bandpass',1250,6);let o=0,ru=0,bg=0;
   return{L:[e,h,w,p],u(q,t,dt){ru+=dt;let cel=.24+Math.max(q.bg*.86,q.gz*(q.spd<2?.45:.1)),g=.24+q.gz*.2;if(ru<.9){cel=.12;g=R()<.35?.16:.03}o+=(cel-o)*Math.min(1,dt*(cel<o?9:5));do_(e.r,o*(1+Math.sin(t*(mal?31:19))*.012),t,.04);do_(e.f,900+o*2600+q.gz*700,t);do_(e.g,g*1.35,t,ru<.9?.02:.05);do_(h.g,Math.min(.6,q.spd*.016)*(q.dr?.7:1.5)*(q.ground?1:.1),t,.08);do_(h.f,q.dr?300:190,t);do_(w.g,Math.min(.3,(q.spd/38)**2*.26),t,.12);do_(p.g,q.zar?.4:0,t,.05)}}},
  pociag(){const m=war(B('odrzut'),'lowpass',1500),d=war(B('braz'),'lowpass',260),k=war(szum,'bandpass',420,.6),w=war(szum,'bandpass',900,.45),p=war(szum,'bandpass',2700,9),v=war(B('braz'),'lowpass',140);let s=0,n=0,pp=0;
   return{L:[m,d,k,w,p,v],u(q,t,dt){const a=q.spd,x=a/33;do_(m.r,.12+x*.62,t,.08);do_(m.f,500+x*1800,t);do_(m.g,(.03+q.thr*.12)*Math.min(1,.25+a*.2),t);do_(d.g,.22+q.thr*.35+x*.35,t);do_(d.f,150+x*220,t);do_(k.g,Math.min(.34,x*.4),t);do_(w.g,Math.min(.3,x*x*.3),t);do_(p.g,q.hamC>.35&&a>.4&&a<9?q.hamC*.12*(1-a/9)+.02:0,t,.08);do_(p.f,2300+a*90,t);do_(v.g,.18,t);
    // stukot na łączeniach szyn: dwie osie wózka, potem dwie następne
    s+=a*dt;const co=q.tow?14:25;if(s>co){s-=co;const g=cl(a/20,.15,.75);for(const o of[0,2.6/Math.max(a,2),10/Math.max(a,2),12.6/Math.max(a,2)])if(o<1.2){stuk(.34*g,74,o);sz(.2*g,900,.06,{op:o,typ:'bandpass',q:1.2})}}
    if(q.hamC>pp+.04){sz(.07,3800,.22,{typ:'highpass',f2:2600});pp=q.hamC}else if(q.hamC<pp-.12){sz(.16,2400,.5,{typ:'highpass',f2:1800,at:.03});pp=q.hamC}}}},
  miotla(){const ds=war(B('diesel'),'lowpass',2600),tb=war(B('turbina'),'lowpass',5200),ry=war(B('braz'),'lowpass',520);let dn=0;const w=war(szum,'bandpass',500,1.6),w2=war(szum,'bandpass',1300,3.5),c=war(B('czary'),'highpass',300),pe=war(szum,'bandpass',260,1);
   return{L:[w,w2,c,pe,ds,tb,ry],u(q,t,dt){const T=q.tdi?1:0;dn+=(q.thr-dn)*Math.min(1,dt*1.6);do_(ds.r,.3+dn*.75,t,.06);do_(ds.g,T*(.3+dn*.16),t);do_(tb.r,.35+dn*.95,t,.1);do_(tb.g,T*dn*.11,t);do_(ry.f,200+dn*620,t);do_(ry.g,T*dn*1.05,t);const v=cl(q.spd/32,0,1.5),fa=.5+.5*Math.sin(t*1.9)*Math.sin(t*.7+1);do_(w.f,280+v*620+fa*260+Math.abs(q.r||0)*320,t,.12);do_(w.g,.24+v*.8*(.7+fa*.5),t,.12);do_(w2.f,900+v*1100+fa*500,t,.12);do_(w2.g,v*v*.34,t,.12);do_(c.r,1+(q.p||0)*.025+v*.03,t,.3);do_(c.g,.09+(q.dym?.09:0),t,.2);do_(pe.g,v>.15?(Math.sin(t*(24+v*22))>.3?.42*v:.06):0,t,.012)}}},
  motorowka(){const e=war(B('zaburtowy'),'lowpass',1500),b=war(B('bulgot'),'lowpass',1300),w=war(szum,'bandpass',900,.45),f=war(B('braz'),'lowpass',260);let o=0,ru=0,fa=0;
   return{L:[e,b,w,f],u(q,t,dt){ru+=dt;const v=q.spd;let cel=.25+q.thr*1.12;if(ru<.55)cel=.1;const nad=v>18&&Math.sin(t*(3+v*.16))>.96;o+=((nad?cel*1.12:cel)-o)*Math.min(1,dt*(ru<.9?9:2.6));do_(e.r,o,t,.05);do_(e.f,650+o*2300,t);do_(e.g,ru<.5?.05:.2+q.thr*.22,t);do_(b.g,.3*Math.max(.12,1-v/16),t,.1);do_(b.r,.8+q.thr*.5,t);do_(w.g,Math.min(.36,v*.012),t,.12);do_(w.f,520+v*30,t);do_(f.g,.08+Math.min(.5,v*.018),t,.1);if(v>9&&(fa-=dt*(.5+v*.055))<0){fa=.6+R()*.9;const u=cl((v-7)/26,.15,1);stuk(.26*u,62+R()*30);sz(.17*u,1500,.28,{f2:500,at:.02})}}}},
  pieszy(){const w=war(szum,'bandpass',420,.5);return{L:[w],u(q,t,dt){do_(w.g,.025+Math.max(0,q.spd-4)*.006,t,.3);if(q.ground&&q.spd>.5){krok+=q.spd*dt;const d=.62+q.spd*.09;if(krok>d){krok-=d;noga^=1;const m=cl(q.spd/7,.35,1);stuk(.26*m,noga?74:82);sz(.26*m,1400,.09,{typ:'bandpass',q:.8,f2:700});metal(.05*m,.02);if(R()<.5)metal(.02*m,.11)}}else krok=.4}}},
  koza(){const w=war(szum,'bandpass',500,.5);let be=5;return{L:[w],u(q,t,dt){do_(w.g,.02+Math.min(.22,q.spd*.009),t,.3);if(q.ground&&q.spd>.6){krok+=q.spd*dt;const d=.3+q.spd*.062;if(krok>d){krok-=d;noga=(noga+1)%4;const m=cl(q.spd/12,.4,1);to(.3*m,[520,430,560,470][noga]*(.96+R()*.08),.05,{f2:240});sz(.22*m,2100,.035,{typ:'bandpass',q:2});if(noga===0&&q.spd>5)to(.018,2350,.35,{op:.03})}}else krok=0}}}
 };
 return{
  // q: stan maszyny w tej klatce
  krok(poj,q,dt){const t=AC.currentTime;
   if(!wspolne)wspolne={kola:war(B('braz'),'lowpass',240),dym:war(szum,'highpass',3000)};
   if(q.gra&&(poj!==P||poj==='auto'&&q.auto!==Q_)){W?.L.forEach(l=>l.koniec(t));W=Z[poj](q);P=poj;Q_=q.auto;s={}}
   if(!W)return;
   const wn=q.cam===1||q.cam===2&&poj==='airbus',nowy=q.gra&&!s.gra||q.t<(s.t??0)-.5;
   if(q.gra&&nowy){W.L.forEach(l=>l.koniec(t));W=Z[poj](q);s={ground:q.ground,gear:q.gear,dym:q.dym};s.start=q.ground||poj==='miotla'||poj==='motorowka'||poj==='auto'||poj==='pociag';if(!q.cisza&&(s.start||poj==='dron'))E.start[poj]?.()}
   do_(kab.frequency,!wn?20000:poj==='airbus'?620:poj==='f16'?1900:poj==='heli'?1700:20000,t,.05);
   do_(glos.gain,q.on?(q.cam===3?.62:wn?(poj==='airbus'?1.25:.9):1):0,t,q.on?.12:.05);
   if(q.on){W.u({...q,start:s.start,nowy,lot:!q.ground},t,dt);
    const kolo=q.ground&&(poj==='samolot'||poj==='airbus'||poj==='f16'||poj==='heli');do_(wspolne.kola.g,kolo?Math.min(1,q.spd/45)*(poj==='airbus'?1:.7)*(.75+R()*.5):0,t,.04);do_(wspolne.kola.f,110+q.spd*3,t);if(kolo&&poj==='samolot'&&q.spd>3&&R()<dt*q.spd*.35)stuk(.07+R()*.08,95);
    do_(wspolne.dym.g,q.dym&&poj!=='miotla'?.028:0,t,.1);
    if(!nowy){if(q.ground&&!s.ground&&!s.bum)E.siadl[poj]?.(cl(-(s.vy||0),0,8));
     if(!!q.gear!==!!s.gear&&(poj==='f16'||poj==='airbus')){const a=poj==='airbus';to(a?.045:.03,a?190:330,a?2.6:1.2,{typ:'sawtooth',f2:a?235:420,at:.15,lp:900});stuk(a?.36:.24,a?52:80,.05);stuk(a?.42:.26,a?46:72,a?2.5:1.15)}
     if(!!q.dym!==!!s.dym){if(poj==='miotla')dzwonki(q.dym);else sz(.16,q.dym?5200:3200,.3,{typ:'bandpass',q:1})}
     if(q.ab>.3&&!(s.ab>.3)){sz(.9,260,.8,{f2:110});to(.4,70,.5,{f2:38})}
     if(poj==='airbus'&&q.ground&&q.ham&&q.spd>18&&!s.rv){s.rv=1;stuk(.25,60)}if(!q.ham)s.rv=0}
    s.bum=false}
   else{do_(wspolne.kola.g,0,t,.05);do_(wspolne.dym.g,0,t,.05)}
   Object.assign(s,{gra:q.gra,ground:q.ground,gear:q.gear,dym:q.dym,vy:q.vy,ab:q.ab,t:q.t})},
  kraksa(poj,woda){s.bum=true;if(woda){plusk(poj==='airbus'?1.3:poj==='dron'?.35:.8);if(poj==='dron'||poj==='miotla'||poj==='pieszy'||poj==='koza'||poj==='auto')return}
   if(poj==='dron'){sz(.6,2800,.09,{typ:'bandpass',q:1});for(let i=0;i<6;i++)to(.1,900+R()*1600,.05,{typ:'square',f2:500,op:.03+R()*.35,lp:3000});stuk(.4,120);return}
   if(poj==='miotla'){sz(.6,1800,.5,{f2:200});stuk(.5,90);for(let i=0;i<5;i++)to(.12,500+R()*400,.06,{typ:'triangle',f2:250,op:R()*.2});dzwonki(false);return}
   if(poj==='auto'){sz(1,900,.5,{f2:120});stuk(.7,65);for(let i=0;i<7;i++)metal(.1,i*.07+R()*.05);return}
   if(poj==='koza'){stuk(.4,90);return}
   if(poj==='pieszy'){stuk(.5,70);for(let i=0;i<6;i++)metal(.09,i*.06+R()*.05);return}
   const d=poj==='airbus'?1.5:1;sz(1.5*d,900,1.5*d,{f2:70});sz(1.2,160,2.4*d,{f2:45,b:B('braz')});to(.9,95,.9,{f2:28});for(let i=0;i<9*d;i++)sz(.35,700+R()*2500,.12+R()*.2,{typ:'bandpass',q:3,op:.08+R()*.9});metal(.12,.25);metal(.09,.6)},
  grom(){for(const o of[0,.13]){sz(1.5,420,1,{f2:60,op:o});to(.9,75,.5,{f2:26,op:o})}},
  brawa(){const a=AC.createBufferSource(),g=AC.createGain();a.buffer=B('brawa');g.gain.value=.4;a.connect(g).connect(ef);a.start(AC.currentTime+.5)},
  stluczka(v){stuk(.5*v+.1,80);sz(.7*v,1100,.18,{typ:'bandpass',q:1.2,f2:500});for(let i=0;i<3;i++)metal(.07*v,i*.05)},
  // syrena lokomotywy: dwa tony z chrypą, dzwonek przejazdu, gong i drzwi
  traba(v=1){for(const [f,g]of[[370,.2],[466,.17],[740,.05],[932,.04]]){to(g*v,f*.985,1.25,{typ:'sawtooth',f2:f,at:.05,lp:2100});to(g*.6*v,f*1.006,1.25,{typ:'square',at:.05,lp:1300})}sz(.12*v,1300,1.1,{typ:'bandpass',q:1,at:.05})},
  dzyn(v=.3){to(.16*v,1180,.32);to(.09*v,2790,.2);to(.05*v,4310,.12)},
  gong(){[659,523,392].forEach((f,i)=>{to(.16,f,1.1,{op:i*.34});to(.05,f*2,.7,{op:i*.34})});sz(.2,2600,.5,{typ:'highpass',f2:1500,op:1.1})},
  drzwi(){sz(.2,2600,.6,{typ:'highpass',f2:1500,at:.04});stuk(.3,90,.6);stuk(.25,84,.72)},
  klakson(mal){if(mal){for(const o of[0,.24])to(.2,520,.16,{typ:'square',op:o,at:.01,lp:2400});return}for(const o of[0,.42])for(const f of[349,440,698])to(f>600?.06:.17,f,.34,{typ:'sawtooth',op:o,at:.02,lp:1700})},
  zrzut(){stuk(.25,130);to(.09,1500,1.1,{f2:480,op:.12,at:.1});sz(.22,500,.4,{typ:'bandpass',f2:1300,op:.75,at:.08})},
  plusk};
}
