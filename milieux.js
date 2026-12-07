// A low-resolution, semi-Lagrangian velocity field in normalized viewport coordinates.
class CurrentField {
 constructor(){this.cols=54;this.rows=36;const n=this.cols*this.rows;
  for(const name of ['u','v','nextU','nextV','pressure','nextP','div'])this[name]=new Float32Array(n);
  this.last=0;this.touch=null;
 }
 sample(a,x,y){const X=clamp(x,0,1)*(this.cols-1),Y=clamp(y,0,1)*(this.rows-1);
  const c=Math.min(this.cols-2,Math.floor(X)),r=Math.min(this.rows-2,Math.floor(Y)),i=c+r*this.cols;
  const f=X-c,g=Y-r;
  return (a[i]*(1-f)+a[i+1]*f)*(1-g)+(a[i+this.cols]*(1-f)+a[i+this.cols+1]*f)*g;
 }
 stir(x,y,time){
  const old=this.touch;this.touch={x,y,time};
  if(!old||time-old.time>220)return;
  const dt=Math.max(.012,(time-old.time)/1000),vx=clamp((x-old.x)/dt,-1.7,1.7),vy=clamp((y-old.y)/dt,-1.7,1.7);
  for(let r=1;r<this.rows-1;r++)for(let c=1;c<this.cols-1;c++){
   const dx=c/(this.cols-1)-x,dy=r/(this.rows-1)-y,k=Math.exp(-(dx*dx+dy*dy)*260)*.26,i=c+r*this.cols;
   this.u[i]+=k*vx;this.v[i]+=k*vy;
  }
 }
 advance(now){
  if(now-this.last<25)return;
  const dt=Math.min(.05,(now-this.last)/1000),C=this.cols,R=this.rows;this.last=now;
  for(let r=1;r<R-1;r++)for(let c=1;c<C-1;c++){
   const i=r*C+c,x=c/(C-1)-this.u[i]*dt,y=r/(R-1)-this.v[i]*dt;
   this.nextU[i]=this.sample(this.u,x,y)*Math.exp(-dt*.82);this.nextV[i]=this.sample(this.v,x,y)*Math.exp(-dt*.82);
  }
  [this.u,this.nextU]=[this.nextU,this.u];[this.v,this.nextV]=[this.nextV,this.v];
  this.pressure.fill(0);this.nextP.fill(0);
  for(let r=1;r<R-1;r++)for(let c=1;c<C-1;c++){const i=r*C+c;this.div[i]=.5*((this.u[i+1]-this.u[i-1])*C+(this.v[i+C]-this.v[i-C])*R);}
  for(let pass=0;pass<8;pass++){
   for(let r=1;r<R-1;r++)for(let c=1;c<C-1;c++){const i=r*C+c;this.nextP[i]=((this.pressure[i-1]+this.pressure[i+1])*C*C+(this.pressure[i-C]+this.pressure[i+C])*R*R-this.div[i])/(2*(C*C+R*R));}
   [this.pressure,this.nextP]=[this.nextP,this.pressure];
  }
  for(let r=1;r<R-1;r++)for(let c=1;c<C-1;c++){const i=r*C+c;this.u[i]-=.5*C*(this.pressure[i+1]-this.pressure[i-1]);this.v[i]-=.5*R*(this.pressure[i+C]-this.pressure[i-C]);}
 }
}
const flow=new CurrentField(),drifters=[],gusts=[],grit=[];
let lastDrift=0,previousGesture;
function disturb(x,y,time){
 const last=previousGesture;previousGesture={x,y,time};
 if(reduced)return;
 if(current===4){flow.stir(x/w,y/h,time);return;}
 if(!last||time-last.time>160)return;
 const dx=x-last.x,dy=y-last.y,speed=Math.hypot(dx,dy);
 if(speed<2)return;
 if((current===0||current===1||current===6)&&y>h*.38){
  for(let i=0;i<Math.min(5,Math.ceil(speed/9));i++)grit.push({x,y,vx:dx*3+(Math.random()-.5)*35,vy:-30-Math.random()*60,born:time,land:y+8+Math.random()*30});
  if(grit.length>120)grit.splice(0,grit.length-120);
 }else if(current===2||current===3){
  if(!gusts.length||time-gusts.at(-1).born>55)gusts.push({x,y,angle:Math.atan2(dy,dx),born:time,speed:Math.min(220,65+speed*3)});
 }
}
function mediumMotion(time){
 if(reduced)return;
 const dt=Math.min(.045,(time-lastDrift)/1000);lastDrift=time;
 screen.save();screen.setTransform(dpr,0,0,dpr,0,0);
 if(Math.abs(travel-4)<.95){
  flow.advance(time);const water=smooth(1-Math.abs(travel-4)/.95),level=h*(1.12-.73*water);
  if(!drifters.length)for(let i=0;i<185;i++)drifters.push({x:rand(i+532),y:rand(i+832)});
  screen.strokeStyle='#386168';screen.globalAlpha=.48*water;screen.lineWidth=1.1;screen.beginPath();
  for(const p of drifters){const vx=flow.sample(flow.u,p.x,p.y)+.018,vy=flow.sample(flow.v,p.x,p.y)+.004*Math.sin(p.x*11+time*.0003);
   if(p.y*h>level+6){screen.moveTo(p.x*w,p.y*h);screen.lineTo((p.x+vx*.065)*w,(p.y+vy*.065)*h+.6);}
   p.x=(1+p.x+vx*dt)%1;p.y=(1+p.y+vy*dt)%1;
  }screen.stroke();
 }
 for(let i=gusts.length-1;i>=0;i--){const a=gusts[i],age=(time-a.born)/1000;if(age>1.3){gusts.splice(i,1);continue;}
  if(current!==2&&current!==3)continue;
  screen.save();screen.translate(a.x+Math.cos(a.angle)*age*a.speed,a.y+Math.sin(a.angle)*age*a.speed);screen.rotate(a.angle);screen.strokeStyle='#794452';screen.globalAlpha=(1-age/1.3)*.52;
  for(let j=-1;j<=1;j++){screen.beginPath();for(let k=0;k<23;k++){const u=k/22;screen.lineTo(u*55,j*(3+u*5)+Math.sin(u*6-age*4)*(4+u*5));}screen.stroke();}screen.restore();
 }
 for(let i=grit.length-1;i>=0;i--){const a=grit[i],age=(time-a.born)/1000;if(age>1.7){grit.splice(i,1);continue;}
  a.vy+=dt*370;a.y+=a.vy*dt;a.x+=a.vx*dt;a.vx*=Math.exp(-dt*3);
  if(a.y>=a.land){a.y=a.land;a.vy=0;a.vx=0;}
  if(current===0||current===1||current===6){screen.fillStyle='#704650';screen.globalAlpha=clamp(1.7-age);screen.fillRect(a.x,a.y,2,1.6);}
 }
 screen.restore();
}
const swim={phase:0,turn:0,effort:0,x:0,y:0};
const spine=new Float32Array(801);
function advanceSwim(dt,time,influence){
 const seconds=reduced?0:dt/1000;
 const cx=w*(w<=700?.50:.69),cy=h*(w<=700?.65:.52);
 const proximity=pointer.strength*Math.max(0,1-Math.hypot(pointer.x-cx,pointer.y-cy)/(w*.39));
 const current=flow.sample(flow.v,cx/w,cy/h);
 const ease=1-Math.exp(-seconds*3);
 swim.effort+=(clamp(proximity*.55+Math.abs(current)*2+(held?.25:0))-swim.effort)*ease;
 swim.turn+=(clamp(current*2+(cy-pointer.y)/h*proximity,-.65,.65)-swim.turn)*ease;
 swim.phase+=seconds*(2.3+2.6*swim.effort);
 swim.x=(14*Math.sin(time*.24)+1.5*Math.cos(swim.phase))*influence;
 swim.y=6*Math.sin(time*.62)*influence;
 for(let i=0;i<801;i++){
  const u=clamp((615-i)/500),a=swim.phase-u*5.2;
  spine[i]=influence*((0.45+u**2.6*(17+14*swim.effort))*Math.sin(a)+swim.turn*(u-.5)*68);
 }
}
function movingProof(id){
 if(id!==4){screen.drawImage(proofs[id],-400,-260);return;}
 const step=4;
 for(let x=100;x<640;x+=step){
  const y=spine[x],slope=(spine[x+step]-y)/step;
  screen.save();screen.transform(1,slope,0,1,x-400+swim.x,y+swim.y-260);
  screen.drawImage(proofs[4],x,0,step,520,0,0,step+.1,520);screen.restore();
 }
}
const shoal=[];
function paintShoal(time,water,level){
 const small=w<=700,left=small?-.03:.43,right=1.04;
 const seconds=reduced?0:Math.min(.045,(time-(paintShoal.last||time))/1000);
 paintShoal.last=time;
 const n=small?17:28;
 while(shoal.length<n){const i=shoal.length;shoal.push({x:left+rand(i+27)*(right-left),y:.74+rand(i+81)*.13,vx:.043,vy:0,phase:rand(i+53)*6.28,depth:rand(i+306)});}
 for(let i=0;i<n;i++){
  const p=shoal[i];let pushX=0,pushY=0,avgY=0,avgV=0,near=0;
  for(let j=0;j<n;j++){if(j===i)continue;const q=shoal[j],dx=p.x-q.x,dy=p.y-q.y,d=dx*dx+dy*dy;
   if(d<.015){avgY+=q.y;avgV+=q.vy;near++;}if(d<.0012){const force=(.0012-d)/.0012;pushX+=dx*force*7;pushY+=dy*force*9;}}
  const dx=p.x-pointer.x/w,dy=p.y-pointer.y/h,avoid=pointer.strength*clamp(1-(dx*dx+dy*dy)/.018);
  const target=.74+p.depth*.11+.032*Math.sin(p.x*13+swim.phase*.16);
  p.vx+=(.05+.025*p.depth+flow.sample(flow.u,p.x,p.y)*.65+dx*avoid*2.8+pushX-p.vx)*seconds*2;
  p.vy+=((target-p.y)*1.9+(near?(avgY/near-p.y)*.6+avgV/near*.4:0)+flow.sample(flow.v,p.x,p.y)*.7+pushY+dy*avoid*3-p.vy)*seconds*2;
  p.x+=p.vx*seconds;p.y+=p.vy*seconds;if(p.x>right)p.x=left;if(p.x<left-.03)p.x=right;
  const edge=clamp(Math.min(p.x-left,right-p.x)/.06);
  screen.save();screen.globalAlpha=water*edge*(.40+.44*p.depth);
  screen.translate(p.x*w,p.y*h);screen.rotate(Math.atan2(p.vy*h,Math.max(.018,p.vx)*w)*.85);
  const size=(small?.60:.88)*(.65+.65*p.depth);screen.scale(size,size);
  p.phase+=seconds*(3.8+avoid*7);
  const plate=proofs[4];
  if(plate){
   for(let j=0;j<8;j++){
    const u=j/7,flex=(1-u)**2*Math.sin(p.phase+u*3.4)*1.45;
    screen.drawImage(plate,140+j*61,165,61,180,-20+j*4.9,flex-7.2,5.1,14.4);
   }
  }
  screen.restore();
 }
}
