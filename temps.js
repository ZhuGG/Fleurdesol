const crises=[
 [444,'Ordovicien','Deux vagues de disparition frappent les communautés marines.'],
 [372,'Dévonien supérieur','Plusieurs épisodes, dont deux majeurs vers 372 et 359 millions d’années. Les récifs sont durement touchés.'],
 [252,'Fin du Permien','La plus sévère des cinq crises bouleverse la vie dans les océans et sur les continents.'],
 [201,'Fin du Trias','De nombreuses lignées marines et terrestres disparaissent à la transition vers le Jurassique.'],
 [66,'Fin du Crétacé','Les ammonites et les dinosaures non aviens disparaissent.']
];
const chronology=document.createElement('section');chronology.id='chronology';chronology.hidden=true;
chronology.setAttribute('aria-label','Chronologie des cinq grandes extinctions');
chronology.innerHTML='<div class="geoaxis"><span class="old">500 Ma</span><span class="now">Aujourd’hui</span></div><div class="georead" aria-live="polite"></div>';
document.querySelector('#world').append(chronology);
const axis=chronology.firstElementChild;
for(let i=0;i<5;i++){
 const [age,name]=crises[i],btn=document.createElement('button');
 btn.style.top=(100-age/5)+'%';btn.innerHTML='<strong>'+age+' Ma</strong><span>'+name+'</span>';btn.onclick=()=>inspectCrisis(i);
 axis.append(btn);
}
function inspectCrisis(i){
 const [age,name,note]=crises[i];
 axis.querySelectorAll(':scope > button').forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
 chronology.lastElementChild.textContent=note;
}
inspectCrisis(0);
const paceView=document.createElement('section');
paceView.id='pace';paceView.hidden=true;
paceView.innerHTML='<header class="era-head"><small>LE SIÈCLE RÉCENT</small><h2>1900 <em>—</em> 2014</h2></header><div class="dotgroup"><strong>198</strong><span>espèces de vertébrés classées éteintes</span><div class="species confirmed" aria-hidden="true"></div></div><div class="dotgroup"><strong>≈ 9</strong><span>extinctions attendues au rythme de fond</span><div class="species expected" aria-hidden="true"></div></div><p>Une empreinte = une espèce. Même échantillon, mêmes 114 ans. <a href="notes.html?scene=5#vitesse">Source ↗</a></p>';
chronology.after(paceView);
for(const [selector,n] of [['.confirmed',198],['.expected',9]]){
 const group=paceView.querySelector(selector);
 for(let i=0;i<n;i++){const dot=document.createElement('i');dot.style.setProperty('--delay',(i%22)*22+'ms');group.append(dot);}
}
const geoNS='http://www.w3.org/2000/svg';
const rock=document.createElementNS(geoNS,'svg');rock.classList.add('rock-core');
rock.setAttribute('viewBox','0 0 170 500');rock.setAttribute('preserveAspectRatio','none');rock.setAttribute('aria-hidden','true');
const fossilCuts=[
 'M-12 5Q-16 -2 -5 -8Q0 -13 5 -8Q16 -2 12 5Q1 14 -12 5ZM0 8V-8M0 8L-8 -4M0 8L8 -4M0 8L-12 0M0 8L12 0',
 'M-10 12Q-5 5 -2 -2L-3 -12M-2 -2L5 -7L7 -14M-4 3L-10 -1L-12 -8M-5 6L5 2L11 -5M-9 10L0 8L7 5',
 'M0 -12Q-10 -10 -10 1Q-9 11 0 14Q9 11 10 1Q10 -10 0 -12ZM0 -10V12M-8 -4Q0 0 8 -4M-9 0Q0 5 9 0M-8 5Q0 10 8 5',
 'M-16 5Q-6 -4 0 -2Q7 -8 16 -4L9 1L4 2L1 7L-3 7L-2 2L-9 4L-13 9L-16 9L-11 3',
 'M12 5C8 16 -11 14 -13 1C-16 -12 4 -16 8 -5C12 5 -5 10 -7 0C-8 -6 2 -6 2 0M11 5L5 2M8 10L4 5M1 12L0 7M-6 10L-3 6M-11 5L-7 3'
];
let core='<defs><pattern id="silt" width="9" height="7" patternUnits="userSpaceOnUse"><path d="M1 2h2m4 3h1" stroke="#584355" opacity=".4" stroke-width=".8"/></pattern></defs>';
for(let k=0;k<110;k++){
 const y=k*4.6,wave=x=>1.5*Math.sin(x*.043+k*.17)+1.2*Math.sin(x*.095-k*.09);
 let line='';for(let x=0;x<=170;x+=5)line+=(x?'L':'M')+x+' '+(y+wave(x)).toFixed(2);
 core+='<path d="'+line+'v4.7H0Z" fill="'+['#bcb0bc','#d5c7c9','#ad99a6','#c4b4bf','#e3d6cf'][k%5]+'"/><path d="'+line+'" fill="none" stroke="#735d70" stroke-width=".5"/>';
}
core+='<rect width="170" height="500" fill="url(#silt)"/>';
crises.forEach(([age],i)=>{const y=500-age;
 core+='<g class="horizon" data-crisis="'+i+'"><path d="M0 '+y+'q30 -3 56 0t56 0t58 -1" stroke="#8c402e" stroke-width="2.2" fill="none"/><g transform="translate('+(52+i%2*47)+' '+(y-12)+') rotate('+(-12+i*7)+')"><path d="'+fossilCuts[i]+'" fill="#d6c6bd" stroke="#493448" stroke-width="1.25"/></g></g>';});
core+='<rect class="scan-bed" width="170" height="3" fill="#fbebc5" opacity=".65"/>';
rock.innerHTML=core;axis.prepend(rock);
axis.querySelectorAll(':scope > button').forEach((btn,i)=>btn.addEventListener('click',()=>setBed(i)));
function setBed(i){
 rock.style.setProperty('--bed',String(500-crises[i][0])+'px');
 rock.querySelectorAll('.horizon').forEach((g,j)=>g.classList.toggle('picked',i===j));
}
setBed(0);
const coreSlider=document.createElement('input');
coreSlider.type='range';coreSlider.min='0';coreSlider.max='500';coreSlider.value='56';coreSlider.className='core-slider';
coreSlider.setAttribute('aria-label','Parcourir les couches, de 500 millions d’années à aujourd’hui');
const coreAge=document.createElement('output');coreAge.className='core-age';coreAge.textContent='444 Ma';
axis.append(coreSlider,coreAge);
function readCore(depth){
 const age=500-depth;
 coreSlider.setAttribute('aria-valuetext',age?'Il y a '+age+' millions d’années':'Aujourd’hui');
 coreAge.textContent=age?age+' Ma':'Présent';
 coreAge.style.top=(depth/5)+'%';
 rock.style.setProperty('--bed',depth+'px');
}
function scrubCore(depth){
 const age=500-depth;
 const nearest=crises.reduce((best,c,i)=>Math.abs(c[0]-age)<Math.abs(crises[best][0]-age)?i:best,0);
 inspectCrisis(nearest);setBed(nearest);readCore(depth);
 if(Math.abs(crises[nearest][0]-age)>7){
  axis.querySelectorAll(':scope > button').forEach(b=>b.setAttribute('aria-pressed','false'));
  rock.querySelectorAll('.horizon').forEach(g=>g.classList.remove('picked'));
  chronology.lastElementChild.textContent=age?'Entre deux repères. Faites glisser la lumière jusqu’à une veine rouille.':'Le siècle récent tient dans la dernière fraction de cette coupe.';
 }
}
coreSlider.addEventListener('input',()=>scrubCore(Number(coreSlider.value)));
for(const type of ['pointerdown','pointermove','pointerup','wheel'])coreSlider.addEventListener(type,e=>e.stopPropagation());
axis.querySelectorAll(':scope > button').forEach((btn,i)=>btn.addEventListener('click',()=>{coreSlider.value=500-crises[i][0];readCore(Number(coreSlider.value));}));
readCore(56);
