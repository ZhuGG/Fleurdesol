// Pre-rendered ink plates. Each wing is attached at the thorax in local coordinates.
const tau = 2 * Math.PI;
const {sin, cos, sqrt, abs, pow, exp} = Math;
function generator(seed) {
  return () => {
    seed = (Math.imul(seed,1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}
const rng = generator(1400253);
function surface(width,height) {
  const plate = document.createElement('canvas');
  plate.width=width;
  plate.height=height;
  return plate.getContext('2d');
}
function line(g,x,y,u,v) {
  g.beginPath();
  g.moveTo(x,y);
  g.lineTo(u,v);
  g.stroke();
}
function oval(g,x,y,a,b,angle=0) {
  g.beginPath();
  g.ellipse(x,y,a,b,angle,0,tau);
  g.fill();
}
const ivory='#f3e7c7', copper='#e99b67', dark='#18201e';
const screen4=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
function engrave(g) {
  const {width,height}=g.canvas;
  const pixels=g.getImageData(0,0,width,height);
  for(let y=0;y<height;y++) {
    for(let x=0;x<width;x++) {
      const i=4*(y*width+x);
      if(!pixels.data[i+3])continue;
      const shade=pixels.data[i]/255;
      const lit=shade>(screen4[(y%4)*4+x%4]+.5)/16;
      const warm=pixels.data[i+1]<pixels.data[i]*.78;
      pixels.data[i]=lit?246:29;
      pixels.data[i+1]=lit?(warm?158:227):36;
      pixels.data[i+2]=lit?(warm?91:187):33;
    }
  }
  g.putImageData(pixels,0,0);
  return g.canvas;
}
function makeWing(rear) {
  const g=surface(560,460);
  const outline=new Path2D(rear?
    'M10 230 Q160 105 380 147 C447 214 427 338 349 398 Q228 476 134 396 Q48 333 10 230Z':
    'M10 234 C105 119 365 37 533 30 Q540 97 453 212 Q394 295 288 287 Q157 281 10 234Z');
  g.save();
  g.clip(outline);
  const grad=g.createRadialGradient(190,205,20,208,220,330);
  grad.addColorStop(0,'#383838');
  grad.addColorStop(.38,'#dbad89');
  grad.addColorStop(.57,'#acacac');
  grad.addColorStop(.7,'#57412a');
  grad.addColorStop(.77,'#f3d9b8');
  grad.addColorStop(.87,'#663f23');
  grad.addColorStop(1,'#eee0ca');
  g.fillStyle=grad;
  g.fillRect(0,0,560,460);
  for(let k=0;k<110;k++) {
    const angle=(rear?.02:-.46)+k*.011;
    const r=600;
    g.strokeStyle=k%10===0?'#251f19':'#302a263b';
    g.lineWidth=k%10===0?2.8:.8;
    g.beginPath();
    g.moveTo(9,229);
    g.quadraticCurveTo(226,223+angle*162,10+r*cos(angle),230+r*sin(angle));
    g.stroke();
  }
  for(let i=0;i<34;i++) {
    const r=(rear?289:382)+i*2.7;
    g.beginPath();
    for(let j=0;j<160;j++){
      const a=j*.01-.73;
      const R=r+5*sin(46*a)+10*cos(a*7);
      g.lineTo(10+R*cos(a),231+R*sin(a));
    }
    g.strokeStyle=i%6===0?'#392515':'#cfa876';
    g.lineWidth=i%6===0?4:1;
    g.stroke();
  }
  const x=rear?235:318,y=rear?293:156;
  for(const [r,color] of [[58,'#292929'],[53,'#e78945'],[45,'#1f1f1f'],[34,'#fbeedb'],[29,'#3d3d3d'],[19,'#222']]) {
    g.fillStyle=color;
    oval(g,x,y,r,r*.75,rear?.5:-.47);
  }
  g.fillStyle='#fffbec';
  oval(g,x-7,y-5,10,4,-.7);
  g.restore();
  g.strokeStyle='#e6d9ac';
  g.lineWidth=3;
  g.stroke(outline);
  return engrave(g);
}
const wings=[makeWing(true),makeWing(false)];
function moth(g,x,y,size,beat,angle) {
  g.save();
  g.translate(x,y);
  g.rotate(angle);
  g.scale(size,size);
  for(const side of [-1,1]) {
    g.save();
    g.scale(side,1);
    for(let n=0;n<2;n++){
      const fold=.58+.41*cos(beat+(1-n)*.42);
      g.save();
      g.transform(.26+.74*fold,.09*sin(beat),0,1,0,0);
      g.drawImage(wings[n],-5,-115,280,230);
      g.restore();
    }
    g.strokeStyle=ivory;
    g.lineWidth=1.2;
    g.beginPath();
    g.moveTo(2,-32);
    g.quadraticCurveTo(11,-84,55,-86);
    g.stroke();
    for(let n=0;n<15;n++){
      const f=n/15;
      const u=2+18*f+35*f*f,v=-32-104*f+50*f*f;
      line(g,u,v,u+7,v+2);
    }
    g.restore();
  }
  g.fillStyle='#6d4937';
  oval(g,0,9,12,55);
  for(let i=0;i<42;i++){
    const y=i*2-33, w=12*sqrt(1-((y-9)/48)**2);
    g.strokeStyle=i%3===0?ivory:'#c7855d';
    line(g,-w,y,w,y+1);
  }
  g.fillStyle=ivory;
  oval(g,0,-33,9,9);
  g.restore();
}
function flowerPlate(color){
  const g=surface(96,96);
  g.translate(48,48);
  for(let j=0;j<13;j++){
    g.rotate(tau/13);
    g.fillStyle=color;
    oval(g,0,-24,5.4,19,.08);
    g.strokeStyle='#343129';
    g.lineWidth=.9;
    line(g,0,-10,1,-37);
  }
  g.fillStyle='#33271a';
  oval(g,0,0,11,11);
  g.fillStyle='#dfb679';
  for(let i=0;i<40;i++)oval(g,sqrt(i)*1.6*cos(i*2.4),sqrt(i)*1.6*sin(i*2.4),.9,.9);
  return g.canvas;
}
const blooms=[flowerPlate('#e6dcb7'),flowerPlate('#ff8953')];
function fossilPlate(){
  const g=surface(960,960);
  g.translate(480,480);
  for(let j=0;j<1250;j++){
    const a=j/1250*tau*3.65;
    const r=11*exp(.143*a);
    const thick=.46*r;
    const rib=pow(.5+.5*cos(a*33),2);
    for(let k=-75;k<=75;k++){
      const u=k/75,R=r+u*thick;
      const z=sqrt(1-u*u),theta=a+.045*u*u;
      const light=.16+.5*z+.18*sin(a-1)*u+.17*rib;
      g.fillStyle='rgb('+Math.round(light*239)+','+Math.round(light*215)+','+Math.round(light*177)+')';
      g.fillRect(R*cos(theta),R*sin(theta),Math.max(1,r*.022),Math.max(1,r*.022));
    }
  }
  return engrave(g);
}
const shell=fossilPlate();
const filaments=[];
function grow(x,y,a,len,depth,start){
  const X=x+cos(a)*len,Y=y+sin(a)*len;
  filaments.push({x,y,X,Y,depth,start});
  if(depth===0)return;
  grow(X,Y,a+rng()*.45,len*(.72+.19*rng()),depth-1,start+.08);
  grow(X,Y,a-.18-rng()*.77,len*(.56+.32*rng()),depth-1,start+.09);
}
for(let i=0;i<10;i++)grow(0,0,tau*i/10,52,8,0);
const motes=Array.from({length:1050},()=>({x:rng(),y:rng(),z:rng(),a:rng()*tau}));
const swarm=Array.from({length:100},(_,i)=>({
  a:i*2.399963, r:sqrt((i+.5)/100),phase:rng()*tau, speed:.35+rng()*.5
}));
