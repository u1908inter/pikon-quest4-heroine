// Coordinates in the original 1024 x 1536 illustration. Each cutout rotates
// around a joint. The foot plane and scale are shared by every action.
const HeroRig=(()=>{
 const art=new Image();
 art.src='assets/heroine/azure.webp';
 // fabric, lining, armament, garment
 const styles={
  kenshi:['#3447bc','#86ceff','blade','sash'],
  mahou:['#773bbe','#dfabff','crystal','robe'],
  kari:['#207654','#9bec9c','bow','mantle'],
  bu:['#b93416','#ffae47','fist','wrap'],
  mamono:['#a22351','#ffa2cb','whip','fur'],
  tozoku:['#0e6572','#51e0d3','knife','belt'],
  soryo:['#d5b97f','#fff8da','hammer','stole'],
  mken:['#452492','#a28aff','rune','coat'],
  ninja:['#302744','#e44357','twin','scarf'],
  mono:['#88553c','#d6b587','dirk','leather'],
  hirame:['#ce7919','#ffed73','star','stars'],
  paladin:['#8da5b9','#fff5cc','guard','plate'],
  summon:['#bb387c','#fca9fa','moon','veil'],
  dragoon:['#137fa4','#81faff','lance','wing']
 };
 const masks={
  body:'M303 223L353 0H708V389L638 405L627 487L661 544L688 570L720 702L681 780L641 755L615 742L592 750L517 768L458 724L392 724L310 772L301 740L372 617L425 543L480 478L440 395L421 363L404 329L348 325Z',
  train:'M640 579L685 575L745 774L786 910L681 1179L663 972L648 867L647 756Z',
  left:'M318 380L366 218L460 241L452 327L418 411L381 514L330 490L350 413Z',
  foreL:'M340 464L384 475L349 562L301 680L274 851L203 847L221 680Z',
  right:'M583 266L669 307L703 492L653 505L617 471Z',
  foreR:'M651 498L670 466L836 691V788L753 787L734 684Z',
  thighL:'M369 711L430 655L522 741L475 873L406 1038L306 1015L348 907Z',
  thighR:'M521 747L608 682L656 766L617 1031L529 1041L539 900Z',
  bootL:'M316 1005L388 953L412 1030L310 1340L336 1540H210L238 1120Z',
  bootR:'M536 998L606 960L631 1040L721 1536H535L515 1111Z'
 };
 const paths=Object.fromEntries(Object.entries(masks).map(([k,v])=>[k,new Path2D(v)]));
 const sheets=new Map();
 function texture(key){
  if(sheets.has(key))return sheets.get(key);
  if(key==='kenshi')return art;
  const c=document.createElement('canvas');c.width=512;c.height=768;
  const p=c.getContext('2d',{willReadFrequently:true});
  p.drawImage(art,0,0,512,768);
  const im=p.getImageData(0,0,512,768),d=im.data,col=styles[key][0].slice(1).match(/../g).map(x=>parseInt(x,16));
  for(let i=204*512*2;i<d.length;i+=4){
   const r=d[i],g=d[i+1],b=d[i+2],a=Math.min(1,Math.max(0,(b-r-10)/24));
   if(!a||!d[i+3])continue;
   for(let j=0;j<3;j++)d[i+j]+=a*(col[j]*b/156+Math.max(0,r-90)*.65-d[i+j]);
  }
  p.putImageData(im,0,0);
  if(sheets.size>=3)sheets.delete(sheets.keys().next().value);
  sheets.set(key,c);return c;
 }
 function draw(c,key,x,y,h,time=0,m=0,phase=0,progress=1,dir=1){
  if(!art.naturalWidth)return;
  if(!Object.hasOwn(styles,key))key='kenshi';
  const [base,light,w,wear]=styles[key],im=texture(key);
  const gold='#efc579',ink='#251e38',white='#faf7ed',dark='#302840';
  const sin=Math.sin,cos=Math.cos,pi=Math.PI;
  const pulse=sin(pi*Math.min(1,Math.max(0,progress)))**2;
  const prep=sin(2*pi*progress)*(1-progress);
  const stride=sin(phase)*m,breath=sin(time*2.5)*(1-m);
  c.save();c.translate(x,y);c.scale(dir*h/1530,h/1530);c.translate(-512,-1530);
  c.lineJoin='round';c.lineCap='round';
  function shape(d,f,s=ink,l=6){
   const p=new Path2D(d);
   if(f){c.fillStyle=f;c.fill(p)}
   if(s){c.strokeStyle=s;c.lineWidth=l;c.stroke(p)}
  }
  function joint(x,y,a,paint){
   c.save();c.translate(x,y);c.rotate(a);c.translate(-x,-y);paint();c.restore();
  }
  function part(id){
   c.save();c.clip(paths[id]);c.drawImage(im,0,0,1024,1536);c.restore();
  }
  function gem(x,y,r,f=light){
   shape('M'+x+' '+(y-r)+'l'+r*.65+' '+r+' -'+r*.65+' '+r+' -'+r*.65+' -'+r+'Z',f,gold,5);
  }
  function gear(near){
   if(near&&w==='guard'){
    shape('M-153 -195Q0 -173 135 -240L146 12Q115 184 0 254Q-138 166 -153 -14Z',ink,gold,15);
    shape('M-122 -160L0 -143L104 -195L108 18L0 202L-115 45Z',base,white,9);
    shape('M0 -111V133M-80 -40H81',null,gold,23);gem(0,-40,43);return;
   }
   if(near&&!['twin','fist'].includes(w))return;
   if(w==='fist'){
    shape('M-62 -91L61 -91L86 45L51 85H-57L-83 22Z',base,gold,9);
    shape('M-59 18H64M-49 46H53',null,dark,12);gem(0,-40,33);return;
   }
   const line=(d,l,f)=>{shape(d,null,ink,l+9);shape(d,null,f,l)};
   if(w==='bow'){
    shape('M-93 -404Q119 -198 48 0Q119 198 -93 404L-26 190L-8 0L-26 -190Z',base,gold,11);
    shape('M-93 -404L'+(-93-300*pulse)+' 0L-93 404',null,white,5);
    line('M-18 -74V74',27,dark);
    shape('M-140 0H249l-58 -22v44l58 -22',white,white,7);return;
   }
   if(w==='whip'){
    line('M0 87V-125',32,base);
    line('M0 -125Q'+(210+540*pulse)+' -435 '+(188+556*pulse)+' -38T200 460',15,'#b45637');return;
   }
   if(['moon','crystal','hammer','lance','star'].includes(w)){
    const L=w==='hammer'?362:w==='star'?230:575;
    line('M0 '+(w==='star'?95:534)+'V-'+L,23,dark);
    shape('M-7 65V-'+L,null,gold,6);
    c.translate(0,-L);
    if(w==='lance')shape('M0 -306L71 -32L0 44L-71 -32Z M0 -259V21',white,light,10);
    if(w==='hammer')shape('M-162 -94H162V91H-162Z M-120 -90V90M120 -90V90',dark,gold,18);
    if(w==='moon')shape('M61 -161A135 135 0 1 0 122 32Q-94 7 61 -161',light,gold,9);
    if(w==='star')shape('M0 -165L40 -57L154 -50L64 30L91 143L0 81L-91 143L-64 30L-154 -50L-40 -57Z',light,gold,10);
    if(w==='crystal')shape('M-99 -115L0 41L99 -115L51 18L0 66L-51 18Z',base,gold,10);
    gem(0,w==='crystal'?-96:0,w==='crystal'?95:44,w==='star'?white:light);return;
   }
   const len={knife:330,dirk:295,twin:398,rune:660,guard:593,blade:689}[w];
   line('M0 114V-84',27,dark);
   shape('M-45 -77L-33 -'+(len-120)+'L0 -'+len+'L35 -'+(len-120)+'L45 -77Z',w==='rune'?light:'#eefaff',ink,8);
   shape('M0 -85V-'+(len-25)+'L35 -'+(len-120)+'L40 -85Z','#819ab8',null);
   shape('M-112 -131L0 -88L112 -131L83 -76L0 -53L-83 -76Z',base,gold,8);gem(0,-77,31);
   if(w==='rune')for(let n=0;n<4;n++)gem(0,-177-n*86,26,'#5334c5');
  }
  function arm(near){
   const ax=near?392:615,ay=314,ex=near?360:652,ey=486;
   const hx=near?252:790,hy=766;
   const cast=['moon','star','crystal'].includes(w);
   const lift=w==='bow'?1.14:w==='fist'?1.08:cast?.62:.86;
   const counter=w==='bow'?-1.04:w==='twin'?-.88:w==='fist'?-.5:.23;
   const shoulder=near?(.43*stride*(1-pulse)+counter*pulse):(-.38*stride*(1-pulse)-lift*pulse+.37*prep);
   const elbow=near?(-.09-.41*m*(1-pulse)-(w==='bow'?.69:0)*pulse):(-.05-.46*m*(1-pulse)-.25*pulse);
   joint(ax,ay,shoulder,()=>{
    part(near?'left':'right');
    joint(ex,ey,elbow,()=>{
     c.fillStyle='#ecad94';c.beginPath();c.arc(ex,ey,24,0,2*pi);c.fill();
     part(near?'foreL':'foreR');
     if(near&&['plate','wing','wrap','leather'].includes(wear)){
      shape('M283 661L338 521L379 521L303 681Z',wear==='plate'?'#ced7e7':base,gold,7);
      gem(328,598,23);
     }
     c.save();c.translate(hx,hy);
     const target=w==='bow'?.06:cast?.18+.43*pulse:w==='lance'?.35+1.16*pulse:
       w==='whip'?.03:w==='fist'?0:near?-.43+1.53*pulse:.39+1.21*pulse-.84*prep;
     c.rotate(target-shoulder-elbow+.08*stride);
     gear(near);c.restore();
     if((!near&&w!=='fist')||(near&&w==='twin')){
      c.save();c.translate(hx,hy);
      shape('M-38 -32Q14 -71 39 -26L37 28Q0 50 -36 25Z',dark,ink);
      shape('M-26 -8L21 -14M-24 9L24 4',null,'#ab8474',5);c.restore();
     }
    });
   });
  }
  // A stance phase and a flexed recovery phase half a cycle apart.
  const legs=[-1,1].map(side=>{
   const left=side<0,t=phase+(left?pi:0),lift=Math.max(0,cos(t))*m;
   const hip=left?435:580,knee=left?360:577,foot=left?279:615;
   const a=.39*m*sin(t)-.59*lift+side*.073*pulse;
   const b=1.32*lift+.04*m;
   const bottom=721+(knee-hip)*sin(a)+282*cos(a)+(foot-knee)*sin(a+b)+(left?526:511)*cos(a+b);
   return {left,hip,knee,a,b,bottom};
  });
  const rise=1529-Math.max(...legs.map(l=>l.bottom));
  c.translate(0,rise);
  const lean=.17*m+.13*pulse-.05*prep+.008*breath;
  joint(506,693,lean,()=>{
   joint(490,162,.16*m+.04*stride+.014*breath,()=>{
    shape('M405 93Q353 302 261 473Q206 577 267 616Q227 563 290 476Q239 576 295 641L288 593Q308 646 357 660L331 615Q392 672 454 651L435 610L616 575L640 609L574 107Z','#1e1b2b');
    shape('M396 172Q349 383 273 504Q240 568 278 622M374 276Q262 595 348 651M390 304Q302 584 389 645M436 301Q344 575 420 638',null,'#47424e',4);
    shape('M406 181Q335 443 276 590M426 178Q384 493 327 625M523 182L568 555',null,'#393443',9);
   });
   if(['robe','veil','coat','plate','fur'].includes(wear)){
    const tail=wear==='robe'?1360:wear==='veil'?1240:1030;
    shape('M387 254Q348 685 '+(178-195*m)+' '+tail+'L488 902L715 '+(tail-70)+'L591 290Z',base,gold,9);
   }
   arm(false);
  });
  joint(661,614,.16*m+.07*stride,()=>part('train'));
  for(const {left,hip,knee,a,b} of legs.slice().reverse()){
   joint(hip,721,a,()=>{
    part(left?'thighL':'thighR');
    joint(knee,1003,b,()=>part(left?'bootL':'bootR'));
   });
  }
  joint(506,693,lean,()=>{
   part('body');
   switch(wear){
    case 'robe':case 'stole':
     shape('M420 269L482 266L511 540L452 1054L366 983L472 521Z M580 271L620 294L626 524L702 1000L631 1068L588 523Z',wear==='stole'?white:base,gold,8);
     gem(435,913,43);gem(650,910,43);break;
    case 'mantle':case 'fur':
     shape('M343 323L400 222L510 277L612 242L688 350L626 319L647 362L515 313L377 374L392 331Z',wear==='fur'?'#e3c6b4':base,gold,7);
     gem(517,290,44);break;
    case 'wrap':case 'scarf':
     shape('M452 213L554 225L594 276L457 288L280 368L78 301L314 281Z',light,ink);
     shape('M434 534L655 551L675 606L410 574Z',light,gold,5);break;
    case 'belt':case 'leather':
     shape('M418 246L453 248L655 556L623 572Z','#47283a',gold,5);
     shape('M377 582L470 564L482 658L367 676Z M406 594L416 653',base,gold,8);break;
    case 'coat':case 'veil':
     shape('M352 249L414 166L478 267L563 315L478 363Z M556 240L630 190L651 302Z',base,gold,9);
     gem(550,313,47);gem(536,587,51);break;
    case 'stars':
     for(let i=0;i<5;i++)gem(409+58*i,601+Math.abs(i-2)*24,i===2?62:33);break;
    case 'plate':case 'wing':
     shape('M464 373L563 414L648 374L617 493L554 565L477 493Z',wear==='plate'?'#c7d8ed':base,gold,10);
     shape('M475 439L555 484L629 438L556 524Z',ink,gold,6);gem(557,431,57);break;
   }
   arm(true);
   if(wear==='wing')shape('M416 291L259 176L309 283L224 248L335 391Z M393 310L306 261',base,light,9);
  });
  c.restore();
 }
 return {draw,art};
})();
