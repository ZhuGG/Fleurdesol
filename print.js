const world=document.querySelector('#world'), canvas=document.querySelector('canvas'), screen=canvas.getContext('2d');
let g=screen;
const forest=document.querySelector('#forest'), article=document.querySelector('article'), step=document.querySelector('#step');
const scenes=[
 ['LITIÈRE FORESTIÈRE','À fleur',' de sol.','Quel monde disparaît quand une forêt se tait ?','Descendre','La litière'],
 ['RICHESSE DU SOL · 2023','Sous la',' surface.','Le sol abriterait près de six espèces sur dix. Combien laisseraient une trace à nos yeux ?','Suivre un filament','Les filaments'],
 ['BIOMASSE · ALLEMAGNE · 1989–2016','Un vol',' plus léger.','Dans 63 aires protégées, la masse saisonnière des insectes volants capturés a chuté de 76 %.','Traverser le vol','Les ailes'],
 ['ABONDANCE · 1970–2022','L’écho',' du nombre.','L’indice des populations de vertébrés suivies a baissé de 73 %. En 1970, des pertes avaient déjà eu lieu.','Suivre la silhouette','La nuée'],
 ['MENACE · EAU DOUCE · 2025','Encore',' vivantes.','Environ un quart des espèces évaluées de poissons, odonates et décapodes d’eau douce seraient menacées.','Passer dans la roche','L’herbier'],
 ['EXTINCTION · TEMPS GÉOLOGIQUE','La',' sixième ?','Trois espèces sur quatre disparues : le repère des grandes extinctions. Le rythme actuel alerte. Jusqu’où ira-t-il ?','Revenir au sol','La roche']
];
scenes.push(['RETOUR À LA LITIÈRE','','','Depuis quand y en avait-il moins ?','','']);
const palettes=[[233,225,235],[49,39,55],[222,198,189],[186,194,204],[213,206,182],[57,46,60]];
let w,h,dpr,travel=0,goal=0,current=-1,previousTime=0,frame,drag=null;
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const smooth=v=>(v=clamp(v))*v*(3-2*v);
const rand=n=>{const t=Math.sin(n*127.1+311.7)*43758.5453;return t-Math.floor(t)};
function path(d,fill=false){const p=new Path2D(d);if(fill)g.fill(p);else g.stroke(p);}
function specimen(n,draw){
 const sheet=document.createElement('canvas');sheet.width=sheet.height=n;const pen=sheet.getContext('2d');pen.translate(n/2,n/2);draw(pen);return sheet;
}
const moth=specimen(300,c=>{
 c.strokeStyle='#493744';c.fillStyle='#ddc7bc';c.lineWidth=2;
 for(const side of [-1,1]){c.save();c.scale(side,1);const wing=new Path2D('M 2 -12 Q 52 -91 139 -83 Q 123 -37 66 -7 Q 107 -11 103 11 Q 74 66 8 26 Z');c.fill(wing);c.stroke(wing);c.save();c.clip(wing);
 for(let i=0;i<38;i++){c.beginPath();c.moveTo(2,8);c.quadraticCurveTo(35+i*1.3,-4-i*.2,145,-122+i*5.7);c.lineWidth=i%4===0?1.7:.6;c.stroke();}
 for(let i=0;i<2800;i++){const x=rand(i)*145,y=rand(i+3000)*160-90;c.fillStyle='#594253';if(Math.sin(x*.17+y*.09)>.1)c.fillRect(x,y,1.4,1.4);}
 c.restore();c.restore();}
 c.fillStyle='#3d2c3c';c.beginPath();c.ellipse(0,6,6,28,0,0,7);c.fill();for(const side of [-1,1]){c.beginPath();c.moveTo(0,-17);c.quadraticCurveTo(side*6,-39,side*20,-43);c.stroke();}
});
const bird=specimen(220,c=>{c.fillStyle='#3b3547';c.fill(new Path2D('M-100 -48 Q-62 -40 -18 -3 Q-8 -5 1 -3 Q48 -51 100 -36 Q68 -18 50 -2 Q30 11 11 12 L20 23 L-5 16 L-32 31 L-23 13 Q-56 12 -100 -48Z'));c.strokeStyle='#b8b2bc';for(let i=0;i<12;i++){c.beginPath();c.moveTo(-17,5);c.lineTo(-93+i*4,-44+i*4);c.moveTo(12,6);c.lineTo(93-i*4,-34+i*3);c.stroke();}});
function drawSoil(t){
 g.lineWidth=1;for(let i=0;i<130;i++){
 const x=(rand(i)*1.45-.7)*400,y=(rand(i+900)-.5)*420;let a=rand(i+180)*6+t*.023;
 g.save();g.translate(x,y);g.rotate(a);g.strokeStyle=i%4?'#b8a0b7':'#e5b29b';g.beginPath();g.moveTo(0,0);
 for(let j=1;j<=6;j++){const v=Math.sin(i+j*.9)*12;g.lineTo(j*13,v);g.moveTo(j*13,v);g.lineTo(j*13+7,v+Math.sin(j+i)*17);g.moveTo(j*13,v);}
 g.stroke();g.restore();}
}
function drawFlight(t,loss){
 const count=60;for(let i=0;i<count;i++){const a=i===0?1:clamp(1-loss*1.4+rand(i)*.45);if(!a)continue;const s=i===0?235:12+rand(i+60)*42;
 g.save();g.globalAlpha*=a;g.translate(i===0?0:(rand(i)-.5)*650,i===0?0:(rand(i+77)-.5)*420);g.rotate(Math.sin(i*8)*.75+.07*Math.sin(t+i));g.scale(1,.89+.1*Math.sin(t*2+i));g.drawImage(moth,-s/2,-s/2,s,s);g.restore();}
}
function drawBirds(t){
 for(let i=0;i<72;i++){const u=rand(i),x=(u-.5)*640,y=Math.sin(u*6+t*.13)*64+(rand(i+17)-.5)*120;const s=i===0?148:9+rand(i+27)*28;
 g.save();g.translate(i===0?-25:x,i===0?30:y);g.rotate(Math.sin(i)*.35);g.scale(1,.85+.15*Math.sin(t*1.7+i));g.drawImage(bird,-s/2,-s/2,s,s);g.restore();}
}
function plant(x,y,len,angle,depth,seed){
 g.save();g.translate(x,y);g.rotate(angle);g.lineWidth=.6+depth*.55;path('M0 0 Q-3 '+(-len*.48)+' 0 '+(-len));
 if(depth){plant(0,-len,len*.75,-.42+rand(seed)*.20,depth-1,seed+7);plant(0,-len*.8,len*.73,.44+rand(seed+1)*.15,depth-1,seed+13);}
 else{for(let k=0;k<8;k++){g.save();g.translate(0,-len);g.rotate(k*Math.PI/4);path('M0 0 Q-6 -5 -2 -12 Q4 -8 0 0Z');g.restore();}}
 for(let k=1;k<=4;k++){const a=k%2?1:-1;g.save();g.translate(0,-len*k/5);g.scale(a,1);path('M0 0 Q3 -12 16 -18 Q16 -5 0 0Z');path('M0 0 L14 -16');g.restore();}g.restore();
}
function drawFreshwaterFish(){
 // Lateral study of a salmonid: shallow fork, adipose fin and spotted dorsal flank.
 g.save();g.strokeStyle='#483849';g.fillStyle='#ded9cc';g.lineJoin='round';
 function etchedFin(outline,rootX,rootY,endX,endY,width,rise){
  const area=new Path2D(outline);g.fill(area);g.stroke(area);g.save();g.clip(area);
  for(let i=0;i<=26;i++){const f=i/26;g.beginPath();g.moveTo(rootX+f*10,rootY);g.quadraticCurveTo((rootX+endX)/2+f*width*.4,(rootY+endY)/2,endX+width*f,endY+rise*f);g.lineWidth=i%3?.48:1;g.stroke();}g.restore();
 }
 etchedFin('M-159 -9 C-191 -11 -222 -32 -257 -47 Q-253 -20 -244 -2 Q-248 17 -255 40 C-219 32 -192 14 -157 12Z',-160,1,-264,-51,3,101);
 etchedFin('M-17 -41 Q-47 -78 -65 -87 Q-71 -74 -77 -57 L-83 -46 -87 -39Z',-19,-40,-67,-88,-26,52);
 etchedFin('M-89 37 Q-97 55 -138 66 L-124 38Z',-91,36,-137,68,25,-36);
 etchedFin('M13 44 Q3 63 -31 76 L-16 45Z',13,45,-31,76,15,-26);
 const flank=new Path2D('M-177 -10 C-124 -13 -88 -37 -34 -45 C31 -56 112 -44 159 -29 Q191 -21 217 -4 Q224 0 217 3 L207 5 219 5 Q216 14 185 23 C148 43 90 53 24 51 C-57 50 -106 24 -146 14 Q-162 11 -177 12Z');
 const shade=g.createLinearGradient(0,-48,0,50);shade.addColorStop(0,'#5e5960');shade.addColorStop(.38,'#a49b99');shade.addColorStop(.65,'#d7cfc2');shade.addColorStop(1,'#eee5d9');g.fillStyle=shade;g.fill(flank);g.stroke(flank);
 g.save();g.clip(flank);
 for(let i=0;i<9200;i++){const x=-184+rand(i+236)*391,y=-52+rand(i+12221)*105;g.fillStyle=y<0?'#42344387':'#55425455';g.fillRect(x,y,.8+rand(i+1555),.72);}
 for(let i=0;i<190;i++){const x=-156+rand(i+13)*295,y=-48+rand(i+321)*59;g.fillStyle=i%6?'#463b48':'#785449';g.beginPath();g.ellipse(x,y,1+rand(i)*1.6,.9+rand(i+73),rand(i+64),0,7);g.fill();}
 g.lineWidth=.65;g.beginPath();g.moveTo(-162,1);g.bezierCurveTo(-89,-5,40,9,142,6);g.stroke();g.restore();
 g.fillStyle='#b9aea6';etchedFin('M-113 -22 Q-122 -39 -134 -39 Q-135 -30 -142 -16Z',-115,-22,-136,-40,-5,23);
 etchedFin('M112 24 Q91 46 52 56 Q66 39 85 24Z',107,23,48,57,38,-34);
 g.lineWidth=1.1;for(const shift of [0,4]){g.beginPath();g.moveTo(143+shift,-29);g.bezierCurveTo(132+shift,-15,157+shift,10,134+shift,31);g.stroke();}
 g.beginPath();g.moveTo(214,4);g.quadraticCurveTo(192,13,170,11);g.stroke();g.fillStyle='#d3c7ac';g.beginPath();g.ellipse(177,-11,5.6,4.6,-.18,0,7);g.fill();g.stroke();g.fillStyle='#302737';g.beginPath();g.arc(178,-11,2.7,0,7);g.fill();g.restore();
}
function fossils(){
 g.strokeStyle='#534151';g.lineWidth=.8;
 for(let j=0;j<62;j++){g.beginPath();for(let x=-330;x<=330;x+=5){const y=-145+j*4.8+6*Math.sin(x*.012+j*.12)+2*Math.sin(x*.049);g.lineTo(x,y);}g.stroke();}
}
const legend=['Litière','Richesse du sol','Biomasse des captures','Abondance des populations','Risque d’extinction','La sixième ?',''];
const metrics=['À fleur de sol.','≈ 6 espèces sur 10','−76 %','−73 %','≈ 1 sur 4','Cinq extinctions','Depuis quand y en avait-il moins ?'];
const context=['','dans le sol · estimation 2023','insectes volants · 63 sites allemands · 1989–2016','indice des populations de vertébrés suivies · 1970–2022','poissons, odonates et décapodes d’eau douce évalués · 2025','seuil fossile sur un temps géologiquement bref',''];
const notes=['sol','sol','biomasse','abondance','eau','extinction','empreinte'];
const back=document.querySelector('#back');
const measure=document.querySelector('#measure'),position=document.querySelector('#position');
const measureLabels={2:'Biomasse saisonnière des insectes volants capturés',3:'Indice d’abondance des populations de vertébrés suivies',4:'Espèces évaluées menacées d’extinction'};
function describePosition(text){if(position.textContent!==text)position.textContent=text;}
const sceneNote=document.querySelector('#scene-note'), gesture=document.querySelector('#gesture');
const nextLabels=['Entrer dans l’estampe','Vers les insectes','Vers les populations','Vers l’eau douce','Vers les fossiles','Revenir à la litière','Recommencer'];
const noteLabels=['','Source et incertitude','D’où vient ce chiffre ?','Comprendre cet indice','Voir les espèces étudiées','','Relire les notes'];
function describe(id){
 if(current===id)return;
 current=id;paceView.hidden=id!==5;
 if(id===1&&memory.length)sealed=true;
 if(id===6){echoTime=-Infinity;recalled=false;if(!memory.length)memory.push({u:.61,v:.54},{u:.66,v:.52});}
 document.querySelector('#tag').textContent=scenes[id][0];
 document.querySelector('#caption').textContent=id===5?'Cinq grandes crises fossiles, de l’Ordovicien au Crétacé.':scenes[id][3];
 const title=document.querySelector('#title');
 if(id===0){const em=document.createElement('em');em.textContent=' de sol.';title.replaceChildren('À fleur',em);}
 else title.textContent=metrics[id];
 chronology.hidden=id!==5;world.dataset.geology=String(id===5);
 world.dataset.aquatic=String(id===4);
 article.dataset.intro=String(!id);
 document.querySelector('#habitat').textContent=observations[id][0];
 measure.textContent=measureLabels[id]||'';
 measure.hidden=!measureLabels[id];
 if(measure.hidden)title.removeAttribute('aria-describedby');else title.setAttribute('aria-describedby','measure');
 describePosition(id===0?'Sous nos pas, un monde vivant. En sept planches, suivons les traces de ce qui disparaît.':observations[id][1]);
 inkGraphic(id);
 document.querySelector('nav a').href='notes.html?scene='+id+'#'+notes[id];
 sceneNote.href='notes.html?scene='+id+'#'+notes[id];
 sceneNote.hidden=!noteLabels[id];
 sceneNote.firstChild.textContent=noteLabels[id]+' ';
 gesture.hidden=id!==0;
 step.querySelector('span').textContent=nextLabels[id];
 step.querySelector('img').src='signes/'+(id===6?'retour':'avance')+'.svg';
 if(id===6)describePosition('Retrouvez votre trace.');
 step.removeAttribute('aria-label');
 article.dataset.end=String(id===6);
 back.disabled=id===0;back.title=id?'Revenir à « '+observations[id-1][0]+' »':'Début du parcours';step.title=id<6?'Avancer vers « '+observations[id+1][0]+' »':'Recommencer';document.querySelector('#tour-place').textContent=(id+1)+' / 7';
}
// Each speck keeps its identity. Spatial sorting gives neighbouring marks related paths.
const count=innerWidth<700?10800:18000;
const plates=[];
const proofs=[];
const scatter=new Float32Array(count), phases=new Float32Array(count);
const offsetX=new Float32Array(count),offsetY=new Float32Array(count);
let held=false, impulseAt=-10000, handSpeed=0;
const pointer={x:-10000,y:-10000,strength:0};
let ready=false;
function morton(x,y){
 let key=0;
 for(let bit=0;bit<10;bit++)key|=((x>>bit)&1)<<(bit*2)|((y>>bit)&1)<<(bit*2+1);
 return key;
}
async function prepare(){
 await forest.decode();
 for(let stage=0;stage<6;stage++){
  const surface=document.createElement('canvas');surface.width=800;surface.height=520;
  g=surface.getContext('2d',{willReadFrequently:true});g.translate(400,260);
  if(stage===0)g.drawImage(forest,-400,-260,800,520);
  if(stage===1)drawSoil(0);
  if(stage===2)drawFlight(0,0);
  if(stage===3)drawBirds(0);
  if(stage===4)drawFreshwaterFish();
  if(stage===5)fossils(0);
  proofs.push(surface);
  const rgba=g.getImageData(0,0,800,520).data,marks=[];
  for(let y=0;y<520;y++)for(let x=0;x<800;x++){
   const k=(y*800+x)*4;
   const density=rgba[k+3]/255*(stage===4?Math.max(0,1-rgba[k]/219)**2:stage===0||stage===2?1-rgba[k]/300:1);
   if(density>.04 && rand(x+800*y)<density)marks.push([morton(x,y),x-400,y-260]);
  }
  marks.sort((a,b)=>a[0]-b[0]);const loc=new Float32Array(count*2);
  for(let i=0;i<count;i++){const m=marks[Math.floor(i*marks.length/count)];loc[2*i]=m[1]+rand(i)*1.3;loc[2*i+1]=m[2]+rand(i+211)*1.3;}
  plates.push(loc);
 }
 g=screen;for(let i=0;i<count;i++){scatter[i]=rand(i+19);phases[i]=rand(i+447)*Math.PI*2;}
 proofs.push(proofs[0]);plates.push(plates[0]);ready=true;forest.hidden=true;resize();
}
// A small pool of pigment flecks records direction, pressure and release.
const flecks=[];
let strokeSerial=0,previousInk=null,focusAmount=0;
function deposit(x,y,time,pressure){
 const last=previousInk;
 previousInk={x,y,time};
 if(reduced)return;
 const linked=last&&time-last.time<170;
 const dx=linked?x-last.x:0,dy=linked?y-last.y:0;
 const length=Math.hypot(dx,dy),speed=Math.min(1,length/Math.max(8,linked?time-last.time:16));
 const steps=Math.min(16,Math.max(1,Math.ceil(length/5)));
 for(let j=1;j<=steps;j++){
  const seed=++strokeSerial,u=rand(seed),v=rand(seed+227),a=j/steps;
  flecks.push({x:x-dx*(1-a),y:y-dy*(1-a),vx:dx*.18+(u-.5)*8,vy:dy*.18+(v-.5)*8,
   born:time,life:440+v*760,phase:u*6.28,weight:.7+pressure+v*.8,speed});
 }
 if(flecks.length>320)flecks.splice(0,flecks.length-320);
}
function wetInk(time){
 screen.setTransform(dpr,0,0,dpr,0,0);
 for(let i=flecks.length-1;i>=0;i--){
  const p=flecks[i],age=(time-p.born)/p.life;
  if(age>=1){flecks.splice(i,1);continue;}
  const flight=1-Math.exp(-4*age),spread=age*(5+12*p.speed);
  const x=p.x+p.vx*flight+Math.sin(p.phase+age*4)*spread;
  const y=p.y+p.vy*flight+Math.cos(p.phase+age*3)*spread;
  screen.globalAlpha=(1-age)**1.5*.77;
  screen.fillStyle=i%4?'#a34830':'#4d2643';
  screen.fillRect(x,y,p.weight*(1+p.speed),p.weight);
 }
 screen.globalAlpha=1;
}
function render(time){
 const dt=Math.min(60,time-previousTime||16);previousTime=time;
 travel+=(goal-travel)*(reduced?1:1-Math.exp(-dt/280));if(Math.abs(travel-goal)<.0008)travel=goal;
 const low=Math.floor(travel),high=Math.min(low+1,6),f=travel-low,mix=smooth(f),id=Math.round(travel),t=reduced?0:time/1000;
 describe(id);
 // A single paper stock changes temperature continuously, even between observations.
 const paper=[[233,225,235],[207,191,207],[231,207,191],[204,208,218],[218,214,188],[194,178,192],[233,225,235]];
 world.style.backgroundColor='rgb('+paper[low].map((v,j)=>Math.round(v+(paper[high][j]-v)*mix)).join(',')+')';
 const noteOpacity=clamp((Math.abs(f-.5)-.06)*4.5);
 article.style.opacity=noteOpacity;
 if(id===1){
  const detail=id===1?'Un mètre carré de sol abrite typiquement 5 à 150 vers de terre selon le modèle de Phillips et al. (2019).':'À l’échelle mondiale, environ un million d’espèces animales et végétales étaient estimées menacées en 2019 (IPBES).';
  describePosition(held?detail:observations[id][1]);
 }
 if(id===3)describePosition((held||time<pastUntil)?'La comparaison commence en 1970. Les pertes antérieures ne sont pas comptées.':observations[3][1]);
 screen.setTransform(dpr,0,0,dpr,0,0);screen.clearRect(0,0,w,h);
 if(ready){
  const narrow=w<=700;
  const centreX=w*(narrow?.5:.69),centreY=h*(narrow?.65:.52);
  const scale=Math.min(w*(narrow?1.1:.77)/800,h*(narrow?.58:.86)/520)*(1+.17*Math.sin(travel*1.8)**2);
  screen.translate(centreX,centreY);screen.scale(scale,scale);

  const px=(pointer.x-centreX)/scale,py=(pointer.y-centreY)/scale;
  const a=plates[low],b=plates[high], twist=Math.sin(Math.PI*f),sway=Math.sin(t*.57),pulse=Math.cos(t*.43);
  const breathe=reduced?0:1;
  if(!held)pointer.strength*=Math.exp(-dt/1450);
  handSpeed*=Math.exp(-dt/350);
  const modes=[0,1,2,3,4,5].map(n=>smooth(1-Math.abs(travel-n)));
  const age=(time-impulseAt)/1000,ringRadius=age*190;
  const spring=reduced?1:1-Math.exp(-dt/110);
  // Overprint the engraved key plate; wet pigment slips slightly out of register.
  if(modes[4]>0)advanceSwim(dt,t,modes[4]);
  const keyOpacity=(.43+.4*modes[4])*(1-Math.sin(Math.PI*f)**2);
  // The sky is etched by its moving grains alone: a fixed bird plate
  // otherwise becomes a second, immobile silhouette as the flock disperses.
  if(id!==3){
   screen.globalAlpha=keyOpacity;
   movingProof(id);
   screen.globalAlpha=1;
  }
  focusAmount+=(Number(held)-focusAmount)*(reduced?1:1-Math.exp(-dt/180));
  if(focusAmount>.015){
   const radius=24+focusAmount*74;
   screen.save();
   if(id!==3){
    screen.beginPath();screen.arc(px,py,radius,0,Math.PI*2);screen.clip();
    screen.globalAlpha=.73*focusAmount*(1-Math.sin(Math.PI*f)**2);
    screen.translate(px,py);screen.scale(1+.4*focusAmount,1+.4*focusAmount);
    screen.translate(-px,-py);movingProof(id);
   }
   screen.restore();
   screen.beginPath();screen.strokeStyle='#a0524166';screen.lineWidth=.85;
   screen.setLineDash([2,4]);screen.arc(px,py,radius,0,Math.PI*2);screen.stroke();screen.setLineDash([]);
  }
  const gust=gusts.at(-1),gustAge=gust?(time-gust.born)/1000:2;
  const gustLife=gust&&gustAge<1.3?(1-gustAge/1.3)*(modes[2]+modes[3]):0;
  const gustDX=gustLife?Math.cos(gust.angle):0,gustDY=gustLife?Math.sin(gust.angle):0;
  const gustX=gustLife?(gust.x+gustDX*gustAge*gust.speed-centreX)/scale:0;
  const gustY=gustLife?(gust.y+gustDY*gustAge*gust.speed-centreY)/scale:0;
  const wind=clamp((pointer.x/w-.5)*2,-1,1)*pointer.strength;
  for(let group=0;group<3;group++){
   screen.fillStyle=group===2&&modes[4]>.5?'#606466':['#342438','#58405c','#aa513a'][group];
   const grain=[1.65,1.35,1.25][group]*(1-.55*modes[4]);
   for(let i=group;i<count;i+=3){
    const j=i*2,phase=phases[i],grainDepth=scatter[i],ax=a[j],ay=a[j+1];
    // The front moves across the sheet obliquely; marks enter the current at different times.
    let m=smooth(f+(ax/800+ay/520)*twist*.31);
    const arc=Math.sin(Math.PI*m);
    let x=ax+(b[j]-ax)*m+arc*(34*Math.sin(ay*.023+travel*2.7)+18*Math.cos(phase+t*.31));
    let y=ay+(b[j+1]-ay)*m+arc*(40*Math.sin(ax*.018-travel*2)+12*Math.sin(phase+t*.4));
    x+=breathe*(2+arc*4)*Math.sin(y*.025+t*.68+grainDepth*.6);
    y+=breathe*(1.3+arc*3)*Math.cos(x*.023+t*.53);
    // The print rolls through depth like a school turning, then registers again.
    const curl=arc*(.54*Math.sin(ay*.008+t*.29)+.31*Math.sin(ax*.012+travel));
    const depth=arc*Math.sin(phase+ay*.012)*36;
    const rolled=x*Math.cos(curl)-depth*Math.sin(curl);
    y+=arc*(rolled-x)*.24;
    x=rolled+arc*Math.sin(ay*.014+t*.3)*48;
    if(gustLife){const force=gustLife*Math.max(0,1-((x-gustX)**2+(y-gustY)**2)/24000);x+=force*gustDX*44;y+=force*gustDY*30;}
    if(modes[4]>0){y+=spine[Math.max(0,Math.min(800,Math.round(x+400)))]+swim.y;x+=swim.x;}
    const dx=x-px,dy=y-py,range=dx*dx+dy*dy;
    const distance=Math.sqrt(range),local=Math.max(0,1-range/26000)**2*pointer.strength;
    const ring=!reduced&&age<2.1?Math.max(0,1-Math.abs(distance-ringRadius)/25)*(1-age/2.1):0;
    // A pressure wave travels through the soil; the moths converge around a held finger.
    const outward=modes[0]*.85+modes[1]*.18-modes[2]*(held?.84:.40)+modes[3]*.60;
    const turn=modes[0]*.32+modes[2]*.36;
    const wave=ring*(modes[1]*22+modes[5]*13+4)/(distance+1);
    const bend=Math.max(0,150-y)/230;
    const gust=modes[4]*bend*(wind*40+local*handSpeed*.35);
    const wake=modes[3]*local*(handSpeed+12);
    const spiral=local*focusAmount*Math.sin(phase+distance*.026)*12;
    const goalX=spiral+(dx*outward-dy*turn)*local+dx*wave+gust+wake;
    const goalY=(dy*outward+dx*turn)*local+dy*wave+Math.sin(phase+t*5)*wake*.30;
    offsetX[i]+=(goalX-offsetX[i])*spring;
    offsetY[i]+=(goalY-offsetY[i])*spring;
    if(modes[5]*ring>.22)screen.fillStyle='#ab573d';
    const slip=group===2?2.2+local*handSpeed*.20+arc*4:0;
    const markX=x+offsetX[i]+slip,markY=y+offsetY[i]-slip*.48;
    const tooth=grainDepth>.78?1.9:.93;
    screen.fillRect(markX,markY,grain*tooth,grain*(1.55-grainDepth*.7));
    if(modes[5]*ring>.22)screen.fillStyle=['#342438','#58405c','#aa513a'][group];
   }
  }
  // Airborne dust provides a depth cue beyond the outlines of the specimens.
  screen.fillStyle='#755b7060';
  for(let i=0;i<96;i++){
   const depth=scatter[i],x=((depth*1250+travel*(65+depth*140)+t*breathe*(2+depth*3))%1000)-500;
   const y=phases[i]*85-265+15*Math.sin(x*.008+travel+sway*.4);
   screen.fillRect(x,y,1+depth,1+depth);
  }
 }
 river(time);
 mediumMotion(time);
 traceWaves(time);
 forestEcho(time);
 wetInk(time);
 document.querySelector('#line').style.width=(travel*100/6)+'%';
 if(!reduced||travel!==goal)frame=requestAnimationFrame(render);
}
prepare().catch(err=>console.error('Préparation de la gravure',err));
function setGoal(p){goal=clamp(p,0,6);if(reduced){cancelAnimationFrame(frame);frame=requestAnimationFrame(render);}}
function resize(){w=world.clientWidth;h=world.clientHeight;dpr=Math.min(devicePixelRatio,1.6);canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);cancelAnimationFrame(frame);frame=requestAnimationFrame(render);}
addEventListener('resize',resize);resize();
world.addEventListener('wheel',e=>{e.preventDefault();setGoal(goal+e.deltaY*(e.deltaMode===1?16:1)/850);},{passive:false});
function touchMatter(x,y){
 pointer.x=x;pointer.y=y;pointer.strength=1;impulseAt=performance.now();
 remember(x,y);answer(x,y);
 if(reduced)setGoal(goal);
}
world.onpointerdown=e=>{
 if(e.target.closest('button,a,input'))return;
 world.setPointerCapture(e.pointerId);held=true;previousInk=null;deposit(e.clientX,e.clientY,performance.now(),e.pressure);touchMatter(e.clientX,e.clientY);
 drag={x:e.clientX,y:e.clientY,p:goal,axis:null};
};
world.onpointermove=e=>{
 if(e.target.closest('button,a,input')&&!drag)return;
 if(current===6&&held&&!recalled)answer(e.clientX,e.clientY);
 disturb(e.clientX,e.clientY,performance.now());
 if(!drag||held)remember(e.clientX,e.clientY);
 deposit(e.clientX,e.clientY,performance.now(),e.pressure);
 handSpeed=Math.min(80,Math.abs(e.clientX-pointer.x)+Math.abs(e.clientY-pointer.y));
 pointer.x=e.clientX;pointer.y=e.clientY;pointer.strength=1;
 if(reduced)setGoal(goal);
 if(!drag)return;
 const dy=drag.y-e.clientY,dx=drag.x-e.clientX;
 if(!drag.axis&&Math.hypot(dx,dy)>9)drag.axis=Math.abs(dy)>Math.abs(dx)*1.25?'vertical':'horizontal';
 if(drag.axis==='vertical')setGoal(drag.p+dy/Math.min(h*.45,340));
};
world.onlostpointercapture=()=>{drag=null;held=false;if(memory.length)sealed=true;previousInk=null;if(reduced)setGoal(goal);};
step.onclick=()=>{if(current===6){echoTime=-Infinity;memory.length=0;sealed=false;travel=0;setGoal(0);}else setGoal(current+1);};
back.onclick=()=>{setGoal(current-1);};
world.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target===world){const pt=current===6?memory[0]:null;touchMatter(pt?pt.u*w:w*(w<=700?.51:.65),pt?pt.v*h:h*(w<=700?.59:.51));if(current===3)pastUntil=performance.now()+4500;}});
addEventListener('keydown',e=>{if(e.target.closest('button,a,input'))return;const down=['ArrowDown','ArrowRight','PageDown',' '].includes(e.key),up=['ArrowUp','ArrowLeft','PageUp'].includes(e.key);if(down||up){e.preventDefault();setGoal(Math.round(goal)+(down?1:-1));}});
const full=document.querySelector('#full');if(!document.fullscreenEnabled)full.hidden=true;
full.onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await world.requestFullscreen();}catch{full.hidden=true;}};
document.onfullscreenchange=()=>{full.setAttribute('aria-label',document.fullscreenElement?'Quitter le plein écran':'Plein écran');full.title=full.getAttribute('aria-label');};
const memory=[];
let recalled=false;
let sealed=false, echoTime=-Infinity, echoX=.63, echoY=.54, echoDelay=.12, echoes=0;
function remember(x,y){
 if(sealed||travel>.35||memory.length>=180)return;
 const u=x/w,v=y/h,last=memory.at(-1);
 if(!last||Math.hypot((u-last.u)*w,(v-last.v)*h)>3)memory.push({u,v});
}
const soundButton=document.querySelector('#audio');
let sound=null,output=null,soundOn=false;
soundButton.onclick=async()=>{
 if(!sound){const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio){soundButton.disabled=true;return;}sound=new Audio();output=sound.createGain();output.connect(sound.destination);}
 soundOn=!soundOn;output.gain.value=soundOn?.34:0;
 soundButton.setAttribute('aria-pressed',String(soundOn));soundButton.title=soundOn?'Couper le son':'Activer le son';
 soundButton.setAttribute('aria-label',soundButton.title);soundButton.querySelector('img').src='signes/'+(soundOn?'ecoute':'silence')+'.svg';
 if(soundOn)await sound.resume();
};
function rustle(delay,pan,wing){
 if(!soundOn||sound.state!=='running')return;
 const duration=wing?.28:.13,start=sound.currentTime+delay;
 const buffer=sound.createBuffer(1,Math.ceil(sound.sampleRate*duration),sound.sampleRate);
 const data=buffer.getChannelData(0);
 for(let i=0;i<data.length;i++){const f=i/data.length;data[i]=(Math.random()*2-1)*Math.sin(Math.PI*f)**2*(wing?(.5+.5*Math.cos(f*43))**3:1);}
 const src=sound.createBufferSource(),filter=sound.createBiquadFilter(),stereo=sound.createStereoPanner();
 src.buffer=buffer;filter.type='bandpass';filter.frequency.value=wing?1850:3400;stereo.pan.value=clamp(pan,-1,1);
 src.connect(filter).connect(stereo).connect(output);src.start(start);src.onended=()=>{src.disconnect();filter.disconnect();stereo.disconnect();};
}
function answer(x,y){
 const late=travel>5.5;
 if(late){if(recalled||!memory.some(pt=>Math.hypot(pt.u*w-x,pt.v*h-y)<34))return;recalled=true;}
 echoX=x/w;echoY=y/h;echoTime=performance.now();echoDelay=late?1.12:.14;echoes=late?2:12;
 rustle(0,echoX*2-1,false);rustle(echoDelay,.7-echoX,true);
}
function forestEcho(time){
 const atHome=travel<.7||travel>5.3;if(!atHome)return;
 screen.save();screen.setTransform(dpr,0,0,dpr,0,0);
 if(travel>5.3&&memory.length){
  screen.globalAlpha=smooth((travel-5.3)/.65);
  for(const [dy,ink] of [[1.8,'#fcf3e7'],[0,'#846974']]){
   screen.beginPath();screen.strokeStyle=ink;screen.lineWidth=1.6;
   memory.forEach(({u,v},i)=>{if(!i){screen.moveTo(u*w-.8,v*h+dy);screen.lineTo(u*w+.8,v*h+dy);}else screen.lineTo(u*w,v*h+dy);});screen.stroke();
  }
 }
 const age=(time-echoTime)/1000-echoDelay;
 if(age>=0&&age<1.6){
  const u=age/1.6;
  screen.globalAlpha=Math.sin(Math.PI*u);
  for(let i=0;i<echoes;i++){
   screen.save();screen.translate(echoX*w+(rand(i+8)-.4)*u*w*.62,echoY*h-u*h*(.13+.25*rand(i+70)));
   const size=(w<700?19:31)*(1+rand(i));screen.rotate((rand(i+6)-.5)*1.5);screen.scale(1,.38+.62*Math.abs(Math.cos(age*13+i)));screen.drawImage(moth,-size/2,-size/2,size,size);screen.restore();
  }
  screen.beginPath();screen.strokeStyle='#81566a';screen.lineWidth=1;
  for(let k=0;k<=40;k++){const x=k/40;const y=echoY*h+(1-x)*Math.sin(x*20-age*16)*6*(1-u);screen.lineTo(echoX*w+x*85,y);}screen.stroke();
 }
 screen.restore();
}

let pastUntil=0;
function river(time){
 const water=smooth(1-Math.abs(travel-4)/.95);if(!water)return;
 const t=reduced?0:time/1000;screen.save();screen.setTransform(dpr,0,0,dpr,0,0);
 const level=h*(1.12-(w<=700?.60:.79)*water),cx=w*(w<=700?.50:.65);
 screen.beginPath();screen.moveTo(-2,h);
 for(let x=-2;x<w+10;x+=8)screen.lineTo(x,level+4*Math.sin(x*.014+t*1.6)+2*Math.sin(x*.038-t));
 screen.lineTo(w+10,h);screen.closePath();screen.clip();screen.globalAlpha=water;
 screen.fillStyle='#689c9b30';screen.fillRect(0,0,w,h);screen.strokeStyle='#41717760';screen.lineWidth=.85;
 for(let j=0;j<6;j++){const y=level+4+j*j*1.5;screen.beginPath();
 for(let x=0;x<w+12;x+=12){const dist=Math.hypot(x-pointer.x,y-pointer.y);screen.lineTo(x,y+4*Math.sin(x*.014+t*1.6+j*.4)+pointer.strength*11*Math.exp(-dist/100)*Math.sin(dist*.065-t*5));}screen.stroke();}

 paintShoal(time,water,level);
 screen.restore();
}

function traceWaves(time){
 if(reduced)return;
 const elapsed=(time-impulseAt)/1000;
 if(elapsed<0||elapsed>1.8)return;
 screen.save();screen.setTransform(dpr,0,0,dpr,0,0);
 const fade=(1-elapsed/1.8)**2;
 for(let branch=0;branch<16;branch++){
  const a=branch*Math.PI/8, reach=(18+elapsed*118)*(.65+.4*rand(branch+11));
  screen.beginPath();screen.strokeStyle=branch%4?'#634b64':'#a44b34';screen.globalAlpha=fade*(branch%4?.26:.52);
  for(let j=0;j<17;j++){const u=j/16,rad=reach*(.32+.68*u),bend=a+.45*Math.sin(u*3+elapsed*1.3+branch);
   screen.lineTo(pointer.x+Math.cos(bend)*rad,pointer.y+Math.sin(bend)*rad*.76);}
  screen.stroke();
 }
 screen.restore();
}

const entryStage=location.hash==='#temps-geologique'?5:Number(new URLSearchParams(location.search).get('scene'));
if(Number.isInteger(entryStage)&&entryStage>=0&&entryStage<7){travel=entryStage;goal=entryStage;}
