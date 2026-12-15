const $=id=>document.getElementById(id);
const sections=[...document.querySelectorAll('main section')];
const names=['Litière','Biomasse','Plantes','Sols','Abondance','Extinctions','Temps profond'];
const sky=$('air').getContext('2d'),g=$('ink').getContext('2d');
const forest=$('forest'), reduce=matchMedia('(prefers-reduced-motion:reduce)');
const clamp=(v,min=0,max=1)=>Math.max(min,Math.min(max,v));
const ease=x=>clamp(x)**2*(3-2*clamp(x));
let W,H,D,small,scale,cx,cy,topList,active=-1,phase=0,local=0;
let t=0,last=0,raf=0,paused=reduce.matches,dirty=true;
const mouse={x:-1e4,y:-1e4,dx:0,dy:0};
const choices={mass:1,soil:0,water:0,loss:1};
const labels=[
 'I   /   Litière · gravure originale',
 'II   /   Balayez le papillon · 1989 ↔ 2016',
 'III   /   45 fleurs cuivrées sur 100',
 'IV   /   Réseau mycélien illustré',
 'V   /   Balayez le banc · un signe plein par point',
 'VI   /   Balayez les entailles · une par espèce',
 'VII   /   Coquille fossile · évocation'
];
const links=sections.map((s,i)=>{
 const a=document.createElement('a');
 a.href='#'+s.id;
 a.title=names[i];
 a.setAttribute('aria-label',names[i]);
 $('track').append(a);
 return a;
});
function size(){
 W=innerWidth;H=innerHeight;D=Math.min(devicePixelRatio,1.65);
 small=W<=800;
 for(const c of [sky,g]){
   c.canvas.width=Math.round(W*D);
   c.canvas.height=Math.round(H*D);
   c.setTransform(D,0,0,D,0,0);
 }
 scale=Math.min(W*(small?.91:.55)/560,H*(small?.335:.79)/460);
 cx=W*(small?.50:.695);
 cy=H*(small?.234:.495);
 topList=sections.map(s=>s.offsetTop);
 refresh();
}
function progress(){
 const y=scrollY;
 let i=0;
 while(i<6&&y>=topList[i+1])i++;
 local=(y-topList[i])/sections[i].offsetHeight;
 const end=topList[i]+sections[i].offsetHeight;
 const blend=i===6?0:small?ease((y-end+H*.76)/(H*.34)):ease((y-end+H*.87)/(H*.77));
 phase=i+blend;
  const next=Math.round(phase);
 // Fade the outgoing caption before it crosses the illustration on small screens.
 sections.forEach((section,j)=>{
   const distance=topList[j]-y;
   const enter=small?1-ease((distance/H-.26)/.42):1;
   const leave=small?1-ease((-distance+H-section.offsetHeight)/(.32*H)):1;
   const alpha=enter*leave;
   section.firstElementChild.style.opacity=alpha;
   section.firstElementChild.style.pointerEvents=alpha<.15?'none':'auto';
 });
 if(next!==active){
   active=next;
   if(active===5)lossStart=performance.now();
   links.forEach((a,j)=>a.setAttribute('aria-current',String(j===next)));
   document.body.dataset.scene=String(next);
   $('legend').textContent=labels[next];
   tune();
 }
 const exit=clamp(($('references').getBoundingClientRect().top-H*.2)/(H*.8));
 $('legend').style.opacity=exit;
 $('track').style.opacity=exit;
 forest.style.opacity=String(1-ease(phase*1.35));
 forest.style.transform='translate(-50%,-50%) scale('+(paused?1:1+clamp(local)*.15)+')';
}
function reset(c){c.setTransform(D,0,0,D,0,0);c.clearRect(0,0,W,H)}
function layout(c){c.translate(cx,cy);c.scale(scale,scale)}
function atmosphere(){
 reset(sky);
 const water=Math.max(0,1-abs(phase-4));
 const root=Math.max(0,1-abs(phase-3));
 const light=1-ease((phase-.22)/.55);
 sky.fillStyle='rgba(233,225,230,'+light+')';
 sky.fillRect(0,0,W,H);
 const drift=sky.createRadialGradient(cx,cy,0,cx,cy,Math.max(W,H)*.65);
 drift.addColorStop(0,light>.5?'#b4a1bf30':water>.2?'#42768866':root>.3?'#7b573952':'#58643922');
 drift.addColorStop(1,'#00000000');
 sky.fillStyle=drift;sky.fillRect(0,0,W,H);
 sky.lineWidth=.65;
 sky.strokeStyle=light>.5?'#51465c21':'#97b6a51c';
 for(let j=0;j<52;j++){
   sky.beginPath();
   for(let k=0;k<=66;k++){
     const x=W*k/66;
     const f=j/52;
     const y=H*f+H*(.032+water*.027)*sin(x*.008+f*10-t*(.055+water*.26)+1.4*cos(f*21+x*.003)) +12*cos(x*.015+f*19+t*.12);
     if(k)sky.lineTo(x,y);else sky.moveTo(x,y);
   }
   sky.stroke();
 }
 for(const p of motes){
   let x=((p.x+t*.003*p.z*(1+water*5))%1)*W;
   let y=((p.y+100-t*.007*(p.z+.1))%1)*H+8*sin(p.a+t*.43);
   const dx=x-mouse.x,dy=y-mouse.y;
   const near=exp(-(dx*dx+dy*dy)/8400);
   if(!paused){x+=near*(dx*.38-dy*.54);y+=near*(dy*.38+dx*.54)}
   sky.fillStyle=light>.5?'#48394c':'#efcc96';
   sky.globalAlpha=.05+p.z*.29+near*.5;
   sky.fillRect(x,y,1+p.z,1+p.z);
 }
 sky.globalAlpha=1;
}
function inscription(str,x,y,size=13,color=ivory){
 g.fillStyle=color;
 g.font=size+'px monospace';
 g.textAlign='center';
 g.fillText(str,x,y);
}
function opening(travel=0){
 const px=clamp((mouse.x-cx)/scale,-210,210);
 const py=clamp((mouse.y-cy)/scale,-140,140);
 const follow=paused||mouse.x<0?0:.24;
 const x=138+30*sin(t*.4)+px*follow;
 const y=-132+16*cos(t*.85)+py*follow;
  const zoom=ease(travel);
 moth(g,x*(1-zoom),y*(1-zoom)-31*zoom,.25+.7*zoom,t*.96+(1-zoom)*sin(t*5.6),(.42+.14*sin(t*.45))*(1-zoom)-.3*zoom);
}
function mass(gaugeOnly=false){
 const amount=choices.mass?24:100;
 const s=.95+.025*sin(t*.5);
 g.save();g.translate(0,-31);g.rotate(-.16+mouse.dx*.1);
 if(!gaugeOnly)moth(g,0,0,s,t*.96,-.14);g.restore();
 for(let i=0;i<100;i++){
   const x=(i-49.5)*4.3;
   g.fillStyle=i<amount?copper:'#b2c1aa40';
   g.fillRect(x,141,3.2,15);
 }
 inscription(choices.mass?'240 g':'1 000 g',0,196,29);
 inscription('0 g',-196,177,14);
 inscription('1 kg',192,177,14);
}
function flowers(){
 for(let i=0;i<100;i++){
   const p=swarm[i],a=p.a+t*.013,r=p.r*201;
   let x=cos(a)*r*1.12,y=sin(a)*r;
   const u=(mouse.x-cx)/scale-x,v=(mouse.y-cy)/scale-y;
   const focus=paused?0:exp(-(u*u+v*v)/2800);
   const size=33+focus*30;
   g.save();g.translate(x,y);
   g.rotate(a+t*.055+focus*.85);
   g.drawImage(blooms[(i*37)%100<45?1:0],-size/2,-size/2,size,size);
   g.restore();
 }
}
function roots(){
 if(choices.soil){
   const angle=t*.085+mouse.dx*.75;
   for(let i=0;i<1000;i++){
     const x=(i%10-4.5)*26,y=(Math.floor(i/10)%10-4.5)*26,z=(Math.floor(i/100)-4.5)*26;
     const u=x*cos(angle)-z*sin(angle),v=x*sin(angle)+z*cos(angle);
     const depth=v*.84+y*.54;
     const k=680/(700-depth);
     g.fillStyle=i===999?copper:ivory;g.globalAlpha*=clamp(.65+depth/490,.15,1);
     oval(g,u*k,(y*.84-v*.54)*k,4*k,1.9*k,i+t*.17);
     g.globalAlpha=layerOpacity;
   }
   inscription('1 point ≈ 1 million de cellules',0,208,15);
   return;
 }
 g.save();g.rotate(.15*sin(t*.16));
 const px=(mouse.x-cx)/scale,py=(mouse.y-cy)/scale;
 for(const f of filaments){
   const near=exp(-((f.x-px)**2+(f.y-py)**2)/4400);
   const reach=paused?1:clamp((.88+.08*sin(t*.4)-f.start)*7);
   if(reach<=0)continue;
   g.strokeStyle=near>.15?copper:'#d4be91';
   g.globalAlpha=layerOpacity*(.32+.52*f.depth/8+.15*near);
   g.lineWidth=.55+f.depth*.29+near;
   line(g,f.x,f.y,f.x+reach*(f.X-f.x),f.y+reach*(f.Y-f.y));
 }
 g.restore();
}
function river(){
 const value=[15,41,27][choices.water];
 for(let i=0;i<100;i++){
   const p=swarm[i],u=(p.a/tau+t*.036*p.speed)%1;
   let x=(u-.5)*410,y=sin(p.a)*p.r*92+35*sin(x*.016+t*.34);
   const dx=x-(mouse.x-cx)/scale,dy=y-(mouse.y-cy)/scale;
   if(!paused)y+=dy*exp(-(dx*dx+dy*dy)/2500);
   g.save();g.translate(x,y);g.rotate(.4*cos(x*.016+t*.34));
   g.strokeStyle='#bfd6cc61';g.fillStyle='#b9e3d8';
   g.beginPath();g.moveTo(11,0);g.quadraticCurveTo(3,-6,-5,-1);
   g.lineTo(-11,-4+2*sin(t*5+i));g.lineTo(-10,4+2*sin(t*5+i));g.lineTo(-5,1);
   g.quadraticCurveTo(3,6,11,0);
   if((i*37)%100<value)g.fill();else g.stroke();
   g.restore();
 }
 inscription('1970   ·   100                  2022   ·   '+value,0,172,16);
}
function losses(){
 const n=choices.loss?198:9;
 for(let i=0;i<198;i++){
   const x=(i%18-8.5)*23,y=(Math.floor(i/18)-5)*27;
   g.strokeStyle=i<n?(i<9?ivory:copper):'#9dafa638';
   g.lineWidth=i<n?2.8:1;
      const rise=paused?1:ease((performance.now()-lossStart-i*3)/320);
   const length=i>=9&&n>9?rise:1;
   line(g,x-3*length,y+8*length,x+4*length,y-8*length);
 }
 inscription(n+' extinctions '+(choices.loss?'documentées':'attendues'),0,189,19);
}
function fossil(){
 g.rotate(-.5+.17*sin(t*.17)+mouse.dx*.26);
 g.drawImage(shell,-246,-238,507,507);
}
const scenes=[opening,mass,flowers,roots,river,losses,fossil];
let layerOpacity=1,lossStart=-2000;
function layer(i,opacity,offset){
 if(opacity<.002)return;
 g.save();layout(g);
 layerOpacity=opacity;
 g.globalAlpha=opacity;
 if(!paused){
   g.translate(offset*82,offset*105);
   g.rotate(offset*.32);
   g.scale(1+offset*.22,1+offset*.22);
 }
 scenes[i]();g.restore();
}
function frame(now){
 raf=0;if(document.hidden)return;
 if(now-last>32||dirty){
   if(!paused)t+=Math.min(now-last,65)/1000;
   last=now;dirty=false;
   progress();atmosphere();reset(g);
   const i=Math.floor(phase),mix=phase-i;
   if(paused)layer(active,1,0);
    else if(i===0&&mix>0){
   g.save();layout(g);opening(mix);g.restore();
   if(mix>.85){g.save();layout(g);g.globalAlpha=ease((mix-.85)/.15);mass(true);g.restore()}
 }else{layer(i,1-mix,-mix);if(i<6)layer(i+1,mix,1-mix)}
 }
 if(!paused&&$('references').getBoundingClientRect().top>0)raf=requestAnimationFrame(frame);
}
function refresh(){dirty=true;if(!raf)raf=requestAnimationFrame(frame)}
function pointer(e){
 mouse.x=e.clientX;mouse.y=e.clientY;
 mouse.dx=paused?0:clamp((mouse.x-cx)/(scale*260),-1,1);
 mouse.dy=paused?0:clamp((mouse.y-cy)/(scale*200),-1,1);
 refresh();
}
addEventListener('pointermove',pointer,{passive:true});
addEventListener('pointerdown',pointer,{passive:true});
addEventListener('scroll',refresh,{passive:true});
addEventListener('resize',size);
document.addEventListener('visibilitychange',refresh);
for(const group of document.querySelectorAll('.switch')){
 const key=group.dataset.pair;
 const buttons=[...group.querySelectorAll('button')];
 buttons.forEach((button,i)=>button.onclick=()=>{
  if(key==='loss'&&i!==choices.loss)lossStart=performance.now();
  choices[key]=i;
  buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
  if(key==='soil')$('soilNote').textContent=i?'Chaque point du cube représente un million de cellules. Mille points donnent un milliard.':'Déroulés, ces filaments couvriraient deux lignes droites de 100 mètres. Le réseau est une évocation.';
  if(key==='water')$('waterText').textContent=['Eau douce · baisse de 85 % de l’indice des populations suivies.','Océans · baisse de 59 % de l’indice des populations suivies.','Tous les milieux · baisse de 73 % de l’indice des populations suivies.'][i];
  labels[3]=choices.soil?'IV   /   1 000 points × 1 million':'IV   /   Réseau mycélien illustré';
  $('legend').textContent=labels[active];
  refresh();
 });
}
let audio,volume,voices=[];
function tune(){
 if(!audio)return;
 const hz=[110,146.83,164.81,82.41,98,73.42,110][active]||110;
 voices.forEach((v,i)=>v.frequency.setTargetAtTime(hz*[1,1.5,2.01][i],audio.currentTime,.7));
}
$('sound').onclick=async()=>{
 if(!window.AudioContext)return;
 if(!audio){
   audio=new AudioContext();
   volume=audio.createGain();volume.gain.value=0;volume.connect(audio.destination);
   for(let i=0;i<3;i++){const voice=audio.createOscillator();voice.connect(volume);voice.start();voices.push(voice)}
   tune();
 }
 await audio.resume();
 const on=$('sound').getAttribute('aria-pressed')!=='true';
 volume.gain.setTargetAtTime(on?.016:0,audio.currentTime,.15);
 $('sound').setAttribute('aria-pressed',String(on));
 $('sound').textContent=on?'Couper le son':'Son éteint';
};
function motion(){
 $('motion').textContent=paused?'Animer':'Pause';
 $('motion').setAttribute('aria-pressed',String(paused));
 refresh();
}
$('motion').onclick=()=>{paused=!paused;motion()};
reduce.onchange=()=>{paused=reduce.matches;motion()};
if(!document.fullscreenEnabled)$('full').hidden=true;
$('full').onclick=async()=>{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()};
document.addEventListener('fullscreenchange',()=>$('full').setAttribute('aria-label',document.fullscreenElement?'Quitter le plein écran':'Plein écran'));
addEventListener('keydown',e=>{
 if(e.target.closest('button,a,input')||e.ctrlKey||e.altKey||e.metaKey)return;
 const direction=['ArrowRight','ArrowDown'].includes(e.key)?1:['ArrowLeft','ArrowUp'].includes(e.key)?-1:0;
 if(direction){e.preventDefault();(sections[clamp(active+direction,0,7)]||$('references')).scrollIntoView()}
});
size();motion();
const requested=location.hash?null:new URLSearchParams(location.search).get('scene');
if(requested!==null&&/^[0-6]$/.test(requested))sections[Number(requested)].scrollIntoView({behavior:'instant'});

// Horizontal exploration leaves native vertical scrolling to the browser.
const gestures={1:'mass',3:'soil',4:'water',5:'loss'};
let contact=null;
function inspectAt(e){
 const group=document.querySelector('[data-pair="'+gestures[active]+'"]');
 if(!group)return;
 const items=group.querySelectorAll('button');
 const u=clamp(.5+(e.clientX-cx)/(scale*450),0,.999);
 const index=Math.floor(u*items.length);
 if(choices[gestures[active]]!==index)items[index].click();
}
addEventListener('pointerdown',e=>{
 if(e.target.closest('a,button,footer')||!gestures[active]||paused&&e.button!==0)return;
 if(abs(e.clientX-cx)>260*scale||abs(e.clientY-cy)>220*scale)return;
 contact={id:e.pointerId,x:e.clientX,y:e.clientY,scene:active};
});
addEventListener('pointermove',e=>{
 if(!contact||e.pointerId!==contact.id)return;
 if(contact.scene!==active||abs(e.clientY-contact.y)>abs(e.clientX-contact.x)+10){contact=null;return}
 if(abs(e.clientX-contact.x)>7)inspectAt(e);
});
addEventListener('pointerup',e=>{
 if(contact&&contact.scene===active&&e.pointerId===contact.id)inspectAt(e);
 contact=null;
});
addEventListener('pointercancel',()=>contact=null);
