const observations=[
 ['Litière forestière','Quel monde disparaît quand une forêt se tait ?','Effleurez la gravure.'],
 ['La vie sous nos pas','Part estimée des espèces sur Terre qui habitent le sol.','Sol · estimation 2023'],
 ['Le poids du vol','Biomasse saisonnière des insectes volants capturés dans 63 aires protégées allemandes.','Captures · 1989–2016'],
 ['La mémoire du ciel','Variation de l’indice mondial des populations de vertébrés suivies.','Indice Planète vivante · 1970–2022'],
 ['Risque d’extinction · eau douce','Espèces menacées parmi les poissons, libellules, demoiselles et crustacés décapodes étudiés.','Eau douce · évaluation 2025'],
 ['Le temps de la roche','Si ces 500 millions d’années tenaient sur 1 km, la période 1900–2014 occuperait 0,23 mm.','Repère paléontologique'],
 ['Retour à la litière','Repassez sur la trace de votre premier geste.','']
];
const gauge=document.querySelector('#gauge');
function inkGraphic(stage){
 const plum='#432e45',rust='#943e2d',ghost='#b4a4b1';
 const rect=(x,y,w,h,fill)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+fill+'"/>';
 const text=(x,y,t)=>'<text x="'+x+'" y="'+y+'">'+t+'</text>';
 let art='',description='';
 if(stage===1||stage===4){
  const n=stage===1?59:24;
  for(let i=0;i<100;i++){const x=6+(i%25)*8,y=5+Math.floor(i/25)*7;art+=stage===1?rect(x,y,5,4,i<n?rust:ghost):'<path d="M'+x+' '+(y+3)+'q3 -5 6 -1l-2 2z" fill="'+(i<n?rust:ghost)+'"/>';}
  description=stage===1?'≈ 59 sur 100 · incertitude ± 15 points':'≈ 24 sur 100 · risque d’extinction';
 }else if(stage===2||stage===3){
  const mass=stage===2,val=mass?24:27;
  for(let row=0;row<2;row++){const y=4+row*18;art+=text(2,y+8,row?(mass?'2016':'2022'):(mass?'1989':'1970'));
   for(let i=0;i<100;i++)art+=rect(40+i*1.72,y,1.42,8,row&&i>=val?ghost:row?rust:plum);
   art+=text(222,y+8,row?val:100);}
  description=mass?'Masse relative · 1989 = 100':'Indice d’abondance · 1970 = 100';
 }else if(stage===5){
  for(let i=0;i<4;i++){let d='';for(let j=0;j<90;j++){const a=j*.15,r=1+j*.14;d+=(j?'L':'M')+(24+i*44+Math.cos(a)*r).toFixed(1)+' '+(18+Math.sin(a)*r).toFixed(1);}
   art+='<path d="'+d+'" stroke="'+(i<3?ghost:plum)+'" fill="none"/>';if(i<3)art+='<path d="M'+(12+i*44)+' 30l24 -24" stroke="'+rust+'"/>';}
  description='3 disparitions sur 4 · seuil de référence';
 }
 if(stage===4){
  art='';
  for(let i=0;i<100;i++)art+=rect(3+i*2.45,11,2.1,14,i<24?rust:ghost);
  description='Estimation mondiale · 23 496 espèces évaluées · 2025';
 }
 gauge.hidden=!art;
 gauge.innerHTML=art?'<svg aria-hidden="true" viewBox="0 0 252 37">'+art+'</svg><figcaption>'+description+'</figcaption>':'';
}

