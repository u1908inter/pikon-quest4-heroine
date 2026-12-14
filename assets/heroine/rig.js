// Coordinates in the original 1024 x 1536 illustration. Each cutout rotates
// around a joint. The foot plane and scale are shared by every action.
const HeroRig=(()=>{
 const art=new Image(),relic=new Image();
 relic.src='assets/scene/relic.webp';
 // Source region, grip, rendered length, orientation in the relic atlas.
 const extras=new Image();
 extras.src='assets/scene/finery.webp';
 const pieces={
  blade:[56,0,218,565,164,91,788,-1],
  crystal:[365,0,215,565,470,322,1090,1],
  bow:[678,0,209,565,814,275,854,1],
  knife:[1005,30,185,486,1096,171,469,-1],
  hammer:[8,570,296,638,160,1010,807,1],
  rune:[356,569,229,646,471,664,829,-1],
  moon:[656,571,230,633,775,897,1080,1],
  lance:[1004,560,191,653,1097,901,1350,1]
 };
 pieces.twin=pieces.knife;pieces.dirk=pieces.knife;pieces.guard=pieces.blade;
 art.src='assets/heroine/azure.webp';
 // fabric, lining, armament, garment
 const styles={
  kenshi:['#3447bc','#86ceff','blade','sash'],
  mahou:['#773bbe','#dfabff','crystal','robe'],
  kari:['#207654','#9bec9c','bow','sash'],
  bu:['#b93416','#ffae47','fist','wrap'],
  mamono:['#a22351','#ffa2cb','whip','cape'],
  tozoku:['#0e6572','#51e0d3','knife','belt'],
  soryo:['#d5b97f','#fff8da','hammer','ivory'],
  mken:['#452492','#a28aff','rune','coat'],
  ninja:['#302744','#e44357','twin','scarf'],
  mono:['#88553c','#d6b587','dirk','leather'],
  hirame:['#ce7919','#ffed73','star','stars'],
  paladin:['#8da5b9','#fff5cc','guard','plate'],
  summon:['#bb387c','#fca9fa','moon','veil'],
  dragoon:['#137fa4','#81faff','lance','wing']
 };
 // Stride length at cruise, stance fraction, hip compression, torso pitch,
 // free-arm swing, carrying arm, elbow and carried prop offset. Visual only.
 const gaits={
  blade:  [71,.60, 9,.18,.54,-.22,-.36, .00],
  rune:   [69,.61,13,.16,.48,-.23,-.37, .42],
  guard:  [64,.64,37,.20,.12,-.26,-.46, .46],
  hammer: [66,.64,29,.15,.39,-.25,-.58,-.27],
  crystal:[68,.61, 4,.09,.38,-.21,-.40,-.17],
  moon:   [67,.62, 7,.10,.34,-.23,-.48,-.22],
  star:   [65,.60, 6,.11,.43,-.27,-.51,-.12],
  bow:    [73,.59,13,.20,.41,-.35,-.32,-.15],
  dirk:   [70,.58,18,.23,.56, .04,-.46, .51],
  knife:  [68,.57,27,.28,.62, .11,-.53, .67],
  twin:   [66,.56,42,.32,.57, .19,-.49, .78],
  fist:   [62,.59,32,.23,.26, .05,-.96, .00],
  whip:   [72,.60,12,.17,.51,-.13,-.43, .00],
  lance:  [74,.62,17,.21,.40,-.30,-.28, .81]
 };
 function gait(key,m){
  const profile=gaits[(styles[key]||styles.kenshi)[2]];
  const t=Math.max(0,Math.min(1,(m-.5)/.36)),jog=t*t*(3-2*t);
  const contact=profile[1]-.205*jog;
  const cycleLength=(18+23*Math.min(1,m/.62))*(1-jog)+profile[0]*jog;
  return {profile,jog,contact,length:cycleLength*(1+(profile[0]-69)/100*(1-jog))};
 }
 // Combat posture in illustration coordinates: hip depth, backshift,
 // torso pitch and additional distance between the feet at rest.
 const stance={
  blade:[114,5,.145,183],rune:[131,60,.21,83],guard:[188,88,.30,119],
  hammer:[181,91,.29,115],lance:[153,78,.25,105],crystal:[44,19,.066,23],
  moon:[52,24,.08,28],star:[49,20,.072,26],bow:[85,35,.13,55],
  whip:[100,41,.16,67],twin:[148,58,.28,91],fist:[138,45,.21,84],
  knife:[122,49,.24,72],dirk:[108,43,.21,68]
 };
 const masks={
  head:'M323 0H677L632 208L585 229L537 207L506 183L464 218L386 229Z',
  bodyBase:'M313 216L438 202L485 173L512 165L556 193L625 217L708 250V800H282Z',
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
 const small=new WeakMap();
 function battleTexture(im){
  if(!small.has(im)){
   const tile=document.createElement('canvas');tile.width=256;tile.height=384;
   const ctx=tile.getContext('2d');ctx.imageSmoothingQuality='high';ctx.drawImage(im,0,0,tile.width,tile.height);small.set(im,tile);
  }
  return small.get(im);
 }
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
 // Animation keys: progress, weight, pelvis x/y, chest, upper arm,
 // forearm, prop rotation, free arm. Preserve extrema between keys.
 const swings=[
  [[0,0,0,0,0,0,0,1.63,0],[.14,1,-60,43,-.13,-.61,-1.08,-.46,-.56],
   [.21,1,22,54,.03,-1.19,-.68,.08,-.14],[.29,1,111,97,.24,-1.26,-.21,1.53,.62],
   [.44,1,147,139,.36,-.64,-.14,2.55,.88],[.59,1,136,126,.31,-.49,-.27,2.38,.72],
   [.8,.54,72,63,.13,-.37,-.53,1.89,.23],[1,0,0,0,0,0,0,1.63,0]],
  [[0,0,0,0,0,0,0,1.63,0],[.13,1,-31,116,.09,-.21,-.53,2.64,.24],
   [.21,1,23,114,.16,-.48,-.59,2.49,.44],[.29,1,101,78,.14,-1.03,-.28,1.57,.72],
   [.46,1,92,45,-.08,-1.48,-.46,-.14,.35],[.61,1,65,43,-.1,-1.32,-.68,-.28,.12],
   [.8,.62,16,36,-.08,-.76,-.82,.44,-.23],[1,0,0,0,0,0,0,1.63,0]],
  [[0,0,0,0,0,0,0,1.63,0],[.12,1,-86,63,-.19,-1.24,-1.18,-1.13,-.64],
   [.19,1,-41,49,-.13,-1.69,-.84,-.87,-.59],[.235,1,53,61,.08,-1.64,-.43,-.21,-.12],
   [.29,1,156,127,.34,-1.4,-.18,1.52,.8],[.41,1,189,201,.53,-.79,-.14,2.58,1.02],
   [.54,1,177,180,.47,-.66,-.24,2.43,.91],[.69,1,154,157,.39,-.51,-.45,2.32,.73],
   [.86,.52,73,79,.17,-.41,-.62,1.98,.23],[1,0,0,0,0,0,0,1.63,0]]
 ];
 function sampleSwing(keys,t){
  let i=0;while(i<keys.length-2&&keys[i+1][0]<t)i++;
  const a=keys[i],b=keys[i+1],dt=b[0]-a[0],u=(t-a[0])/dt;
  function tangent(j,k){
   if(!j||j===keys.length-1)return 0;
   const p=keys[j-1],q=keys[j],r=keys[j+1];
   const l=(q[k]-p[k])/(q[0]-p[0]),h=(r[k]-q[k])/(r[0]-q[0]);
   return l*h>0?2*l*h/(l+h):0;
  }
  return a.map((v,k)=>v+(b[k]-v)*u*u*(3-2*u)+dt*u*(1-u)*((1-u)*tangent(i,k)-u*tangent(i+1,k)));
 }
 function draw(c,key,x,y,h,time=0,m=0,phase=0,progress=1,dir=1,ribbon=null,pose=null){
  const view=ribbon||pose?.trail?c.getTransform():null;
  if(!art.naturalWidth)return;
  if(!Object.hasOwn(styles,key))key='kenshi';
  const [base,light,w,wear]=styles[key],im=pose?battleTexture(texture(key)):texture(key);
  const gold='#efc579',ink='#251e38',white='#faf7ed',dark='#302840';
  const sin=Math.sin,cos=Math.cos,pi=Math.PI;
  const {dash=0,turn=0,brake=0,aim=0,step=0,charge=0,jump=0}=pose||{};
  const heavy=step===2,backhand=step===1;
  // Crossfade joint parameters during interruptions without ghosting the image.
  const blend=(name,value)=>{
   if(!pose?.joints)return value;
   const {joints,from,mix}=pose;
   return joints[name]=from?.[name]===undefined?value:from[name]+(value-from[name])*mix;
  };
  const ease=t=>t*t*(3-2*t);
  // Time the weight shift, arm extension and follow-through independently.
  const ramp=(a,b)=>ease(Math.max(0,Math.min(1,(progress-a)/(b-a))));
  const start=heavy?.14:.1,hit=heavy?.31:.33;
  const load=ramp(0,start)*(1-ramp(start,hit));
  const pulse=ramp(start,hit)*(1-ramp(.46,1));
  const follow=ramp(hit,.56)*(1-ramp(.56,1));
  const push=ramp(.045,hit)*(1-ramp(.54,1));
  const cut=(backhand?-1:1)*(follow-.72*load-.46*pulse);
  const travel=pose?.travel??.5,glide=sin(pi*travel)*dash;
  const drive=Math.max(dash,jump*.7);
  const wind=sin(phase-.65)*m;
  const prep=load-.38*follow;
  const {profile,jog,contact,length}=gait(key,m);
  const [,,,pitch,armArc,carry,bend,propAngle]=profile;
  const move=pose?.moving??ease(Math.min(1,m/.16)),along=pose?.along??1;
  const stride=-cos(phase+.18)*move*(.29+.23*m+.48*jog);
  const breath=sin(time*2.5)*(1-m);
  const spell=['moon','star','crystal','bow'].includes(w);
  const power=spell?.38:w==='lance'?1.36:heavy?1.28:w==='knife'?.81:1;
  const swing=pose&&key==='kenshi'&&progress<1?sampleSwing(swings[step]||swings[0],progress):null;
  const weight=swing?swing[1]:0;
  const keyed=(k,v)=>swing?swing[k]+v*(1-weight):v;
  const gaitMix=move*(1-drive)*(1-weight)*(1-push)*(1-charge)*(1-.62*brake);
  const [depth,backset,bodyAngle,spread]=stance[w];
  const brace=pose?(1-drive)*(1-.55*charge):0;
  const poised=brace*(1-.82*weight)*(1-.58*push);
  const stepBeat=2*phase-(.57+jog*(contact*2*pi-.57));
  const settle=cos(stepBeat);
  const sway=(sin(phase-.28)*(18-6*jog)+9*sin(stepBeat-.55))*gaitMix;
  // A distinct battle silhouette, retained for short steps and released into the run.
  const swordPose=pose&&key==='kenshi';
  const readyMix=swordPose?brace*(1-jog*.91)*(1-.18*move):0;
  const quiet=readyMix*(1-weight)*(1-push);
  const rock=sin(time*2.5-.68)*quiet*(1-m);
  const seat=poised*backset*(1-.47*m);
  const chest=poised*bodyAngle*(1-.60*m)+gaitMix*(.046*cos(stepBeat-.61)+.018*sin(phase))+
    .024*sin(time*2.5-.38)*brace*(1-m);
  const shift=blend('shift',keyed(2,power*(86*push-49*load+24*follow))-39*brake-31*charge+sway-seat+rock*16);
  const run=m*(1-drive)*(1-.83*push)*(1-weight);
  const lean=blend('lean',keyed(4,pitch*run*(.78+.22*jog)+.016*stride+(heavy?.29:.19)*push-.13*load+.05*follow+.015*breath)+
    .36*dash+.15*glide-.12*brake+.14*turn-.11*charge+chest);
  // Independent neck joint. The gaze steadies as the chest pitches and the
  // head settles slightly later than the hips after each footfall.
  const nod=gaitMix*(.066*cos(stepBeat-1.21)+.024*sin(phase-.4));
  const headPitch=blend('headPitch',Math.max(-.43,Math.min(.26,
   -.66*lean+nod+.037*sin(time*2.5-1.26)*(1-m)+.07*brake-.065*turn+
   .058*follow-.047*load+.072*aim*pulse-.076*quiet)));
  const headY=blend('headY',gaitMix*(8*cos(stepBeat-1.15)-5*settle)+
    4*breath+5*brake+5*follow);
  const headX=blend('headX',gaitMix*9*sin(phase-.74)+5*sin(time*2.5-.8)*(1-m)-8*turn);
  c.save();c.imageSmoothingEnabled=true;c.imageSmoothingQuality=pose?"low":"medium";c.translate(x,y);c.scale(dir*h/1530,h/1530);c.translate(-512,-1530);
  c.lineJoin='round';c.lineCap='round';
  function shape(d,f,s=ink,l=6){
   const p=new Path2D(d);
   if(f===base||f===light||f===dark){
    const v=c.createLinearGradient(320,235,665,619);
    v.addColorStop(0,ink);v.addColorStop(.28,f);
    v.addColorStop(.43,f===dark?'#655879':light);v.addColorStop(.54,f);v.addColorStop(.88,ink);v.addColorStop(1,f);f=v;
   }
   if(f){c.fillStyle=f;c.fill(p)}
   if(s){c.strokeStyle=s;c.lineWidth=l;c.stroke(p)}
  }
  function joint(x,y,a,paint){
   c.save();c.translate(x,y);c.rotate(a);c.translate(-x,-y);paint();c.restore();
  }
  function part(id){
   c.save();c.clip(paths[id]);
   if(id==='foreL'&&(w==='twin'||w==='fist'||w==='guard')){c.beginPath();c.rect(0,0,1024,786);c.clip()}c.drawImage(im,0,0,1024,1536);c.restore();
  }
  function gem(x,y,r,f=light){
   shape('M'+x+' '+(y-r)+'l'+r*.65+' '+r+' -'+r*.65+' '+r+' -'+r*.65+' -'+r+'Z',f,gold,5);
  }
  function trim(i,x,y,b,h){
   if(!extras.naturalWidth)return false;
   const a=extras.naturalWidth/3;
   c.drawImage(extras,(i%3)*a,Math.floor(i/3)*a,a,a,x,y,b,h);return true;
  }
  function gear(near){
   if(near&&w==='guard'&&trim(1,-243,-250,486,502))return;
   if(w==='fist'&&trim(0,-136,-155,272,242))return;
   if(!near&&w==='star'&&trim(2,-192,-330,384,418))return;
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
   if(relic.naturalWidth&&pieces[w]){
    const [x,y,b,h,gx,gy,length,sign]=pieces[w],u=relic.naturalWidth/1254;
    c.save();c.scale(length/h,sign*length/h);
    c.drawImage(relic,x*u,y*u,b*u,h*u,x-gx,y-gy,b,h);
    c.restore();return;
   }
   const line=(d,l,f)=>{shape(d,null,ink,l+9);shape(d,null,f,l)};
   if(w==='bow'){
    shape('M-93 -404Q119 -198 48 0Q119 198 -93 404L-26 190L-8 0L-26 -190Z',base,gold,11);
    shape('M-93 -404L'+(-93-300*pulse)+' 0L-93 404',null,white,5);
    line('M-18 -74V74',27,dark);
    shape('M-140 0H249l-58 -22v44l58 -22',white,white,7);return;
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
  // Both the moving cord and the ornament use the hand's coordinate system.
  function vine(angle){
   c.save();
   c.rotate(-angle);
   const steps=h>145?88:32,pts=[];
   const sway=sin(time*2.1)*17+stride*93;
   const slack=sin(time*2.6+.8)*13;
   const cubic=(a,b,d,e,t)=>a*(1-t)**3+3*b*t*(1-t)**2+3*d*t*t*(1-t)+e*t**3;
   let projected;
   if(ribbon){
    const local=c.getTransform().inverse().multiply(view);
    projected=ribbon.points.map(([x,y])=>local.transformPoint({x,y}));
   }
   const extend=projected?ribbon.mix:pulse;
   for(let i=0;i<=steps;i++){
    const u=i/steps,t=u<.52?u/.52:(u-.52)/.48;
    let x,y;
    if(u<.52){
     x=cubic(0,85,260+slack,176+sway*.3,t);
     y=cubic(0,-272,-142,201,t);
    }else{
     x=cubic(176+sway*.3,112+sway*.6,38+sway,165+sway,t);
     y=cubic(201,460,663,757,t);
    }
    if(extend>0){
     let a,b;
     if(projected){
      const v=u*(projected.length-1),j=Math.min(Math.floor(v),projected.length-2);
      const f=v-j,p=projected[j],q=projected[j+1];
      // Ease into the existing moving endpoint without a second line at the feet.
      const follow=1-(1-u)**2;
      a=(p.x+(q.x-p.x)*f)*follow+u*(1-u)*160;
      b=(p.y+(q.y-p.y)*f)*follow-u*(1-u)*390;
     }else{
      a=820*u;b=-220*sin(pi*u)+90*sin(2*pi*u-time*6)*u;
     }
     x+=(a-x)*extend;y+=(b-y)*extend;
    }
    pts.push({x,y});
   }
   const curve=new Path2D();
   curve.moveTo(0,0);
   for(let i=1;i<steps;i++){
    const p=pts[i],q=pts[i+1];
    curve.quadraticCurveTo(p.x,p.y,(p.x+q.x)/2,(p.y+q.y)/2);
   }
   const end=pts[steps],prev=pts[steps-1];
   curve.lineTo(end.x,end.y);
   function trace(path,width,color){
    c.lineWidth=width;c.strokeStyle=color;c.stroke(path);
   }
   const bright=ribbon?.just;
   if(extend>.08){
    c.save();c.globalAlpha*=extend*.26;
    trace(curve,58,bright?'#ffe094':'#ff4477');c.restore();
   }
   const edges=[[],[]],weave=new Path2D(),glint=new Path2D();
   let dist=0,last=0;
   for(let i=0;i<=steps;i++){
    const p=pts[i],a=pts[Math.max(0,i-1)],b=pts[Math.min(steps,i+1)];
    const dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy)||1;
    const r=(h>145?13:20)*(1-.55*i/steps),nx=-dy/len,ny=dx/len;
    for(let j=0;j<2;j++){
     const s=j?1:-1;edges[j].push([p.x+s*nx*r,p.y+s*ny*r]);
    }
    if(i)dist+=Math.hypot(p.x-a.x,p.y-a.y);
    if(h>145&&dist-last>r*1.1){
     last=dist;
     for(let j of [-1,1]){
      const x=p.x+j*nx*r*.89,y=p.y+j*ny*r*.89;
      weave.moveTo(x,y);weave.lineTo(p.x+dx/len*r*.85,p.y+dy/len*r*.85);
      if(j===1){glint.moveTo(x,y);glint.lineTo(x+(dx/len-nx)*r*.45,y+(dy/len-ny)*r*.45)}
     }
    }
   }
   const body=new Path2D();
   for(const [x,y] of edges[0].concat(edges[1].slice().reverse()))body.lineTo(x,y);
   body.closePath();c.fillStyle=bright?'#ffa835':'#9c143d';c.fill(body);
   trace(body,h>145?4:9,'#220e26');
   trace(weave,4,'#470e31');trace(glint,3,'#ffad8d');
   const shine=new Path2D();for(const [x,y] of edges[1])shine.lineTo(x,y);
   trace(shine,h>145?2.7:5,bright?'#fff3c5':'#ff8491');
   for(const f of [.06,.115,.87,.92]){
    const i=Math.round(f*steps),p=pts[i],q=pts[i+1];
    c.save();c.translate(p.x,p.y);c.rotate(Math.atan2(q.y-p.y,q.x-p.x));
    const r=16-6*f;
    shape('M-6 -'+r+'h12v'+(2*r)+'h-12Z','#de9c4d','#5b2532',3);
    shape('M-4 -6H4',null,'#fff5bd',5);c.restore();
   }
   c.translate(end.x,end.y);c.rotate(Math.atan2(end.y-prev.y,end.x-prev.x)-pi/2);
   shape('M0 -10L17 10L0 56L-17 10Z','#742044','#e4ac61',5);
   shape('M0 -3L8 12L-2 34L-9 11Z','#ff4567','#fff2b9',2);
   c.restore();
  }
  function rose(){
   const metal=c.createLinearGradient(-36,0,36,0);
   for(const [at,col] of [[0,'#723523'],[.22,'#ffc876'],[.38,'#fff4c1'],[.57,'#ae5d25'],[.8,'#ffde8e'],[1,'#733125']])metal.addColorStop(at,col);
   shape('M-19 112L-16 -104H16L19 112Z','#47152e',ink,5);
   for(let y=-93;y<110;y+=19)shape('M-15 '+y+'l30 -11',null,'#b4525a',5);
   for(const y of [-112,-88,81,102]){
    c.save();c.translate(0,y);shape('M-23 -8Q0 -2 23 -8L25 6Q0 15 -25 6Z',metal,ink,3);c.restore();
   }
   shape('M0 -222L21 -189L15 -111H-15L-21 -189Z',metal,ink,5);
   for(const s of [-1,1]){
    c.save();c.scale(s,1);
    shape('M0 -98Q-69 -114 -53 -180Q-37 -138 0 -165Z',metal,ink,4);
    shape('M-8 -116Q-37 -124 -44 -150Q-32 -137 -8 -144Z','#911c46','#ffe6a1',2);
    shape('M-5 -142Q-47 -161 -34 -201Q-16 -170 0 -180Z',metal,ink,3);
    c.restore();
   }
   for(const [y,s] of [[-153,1],[126,.64]]){
    c.save();c.translate(0,y);c.scale(s,s);
    shape('M0 -45Q13 -25 34 0L0 46L-34 0Z',metal,ink,4);
    shape('M0 -31L22 0L0 30L-22 0Z','#940c43','#fff6c5',3);
    shape('M-19 0L0 -27L8 2L0 21Z','#f52d5c',null);
    shape('M-11 -5L-4 -15L-2 -5L-8 0Z','#fff9df',null);c.restore();
   }
  }
  // Wrist and fingers share the ornament's local frame. Keep the pommel behind
  // the wrist and the fingers in front of the handle.
  // Sample the end of the rendered prop in canvas space, including every joint.
  function paintTrail(){
   const pts=pose.trail;
   if(progress<.15||progress>.76)return;
   const mat=view.inverse().multiply(c.getTransform());
   const center=mat.transformPoint({x:0,y:0}),angle=Math.atan2(-mat.d,-mat.c);
   const last=pts[pts.length-1];
   if(!last||progress>last.t)pts.push({t:progress,center,angle});
   while(pts.length&&progress-pts[0].t>.22)pts.shift();
   if(!pts.length)return;
   c.save();c.setTransform(view);
   const fade=1-ramp(.4,.62),r=650*h/1530;
   // Interpolate rotation around the moving hand instead of joining tips by chords.
   const rim=[],edge=[];
   function point(x,y,a,t){
    const f=Math.max(0,1-(progress-t)/.22),dx=Math.cos(a)*r,dy=Math.sin(a)*r;
    rim.push([x+dx,y+dy]);edge.push([x+dx*(1-f*.49),y+dy*(1-f*.49)]);
   }
   for(let i=1;i<pts.length;i++){
    const p=pts[i-1],q=pts[i],da=q.angle-p.angle;
    const turn=Math.atan2(sin(da),cos(da)),n=Math.ceil(Math.abs(turn)*9)+1;
    for(let k=i===1?0:1;k<=n;k++){
     const u=k/n;
     point(p.center.x+(q.center.x-p.center.x)*u,p.center.y+(q.center.y-p.center.y)*u,p.angle+turn*u,p.t+(q.t-p.t)*u);
    }
   }
   if(rim.length>1){
    const a=rim[0],b=rim[rim.length-1],grad=c.createLinearGradient(...a,...b);
    const tint=pose.just?'255,198,55':'100,201,255';
    grad.addColorStop(0,'rgba('+tint+',0)');grad.addColorStop(.82,'rgba('+tint+',.54)');
    grad.addColorStop(1,'rgba(255,255,245,.85)');
    c.globalAlpha=fade;c.strokeStyle=grad;c.fillStyle=grad;c.lineWidth=h*(heavy?.026:.016);
    c.beginPath();for(const v of rim)c.lineTo(...v);c.stroke();
    for(const v of edge.reverse())c.lineTo(...v);c.closePath();c.fill();
   }
   if(pose.impact&&progress>=.29&&progress<.36){
    c.translate(center.x+r*.73*cos(angle),center.y+r*.73*sin(angle));
    c.globalAlpha=1-ramp(.29,.36);c.fillStyle='#fff3c7';
    const d=h*(heavy?.12:.075);
    c.beginPath();for(let i=0;i<8;i++){const l=i%2?d*.18:d;c.lineTo(l*cos(i*pi/4),l*sin(i*pi/4))}c.fill();
   }
   c.restore();
  }
  function closedHand(angle,shoulderAngle){
   c.save();c.translate(800,738);
   c.rotate(angle);
   if(w==='whip'){
    c.save();c.translate(0,-209);vine(angle+lean+shoulderAngle);c.restore();rose();
   }else{
    if(swing&&pose.trail)paintTrail();
    gear(false);
   }
   c.rotate(-angle);
   const leather=c.createLinearGradient(-28,-26,23,24);
   leather.addColorStop(0,'#1a1625');leather.addColorStop(.45,'#53485a');
   leather.addColorStop(.75,'#32273a');leather.addColorStop(1,'#181324');
   shape('M-52 -42L-8 -59Q-8 -40 12 -36Q38 -33 40 -10L33 23Q14 42 -14 28Q-37 21 -40 -5Z',leather,'#160f20',3);
   shape('M-48 -32Q-28 -34 -7 -48',null,'#c1965f',4);
   shape('M-41 -26L-22 -33L-16 -17L-31 -11Z','#29203b','#bc9460',2);
   c.rotate(angle);
   // Four curled fingers, tapering towards the little finger.
   const skin=c.createLinearGradient(-28,0,27,0);
   skin.addColorStop(0,'#ac6156');skin.addColorStop(.38,'#f4b293');
   skin.addColorStop(.67,'#ffdab7');skin.addColorStop(1,'#c47c68');
   for(let i=0;i<4;i++){
    c.save();c.translate(0,-26+17*i);c.scale(1-.065*i,1-.045*i);
    shape('M-32 -4Q-27 -13 -7 -11L23 -9Q37 -5 30 6L14 10L-15 9Q-32 11 -32 -4Z',leather,'#190f22',2);
    shape('M-7 -9Q4 -12 17 -9L24 -6Q27 0 19 6L-5 8Q-13 4 -7 -9Z',skin,'#613941',1.8);
    shape('M-5 -5Q3 -8 10 -6',null,'#ffe2c5',2);
    c.restore();
   }
   shape('M-28 -28Q-16 -50 4 -44L23 -28Q28 -19 15 -14L-8 -26L-22 -17Z',leather,ink,3);
   shape('M1 -38Q13 -36 24 -26Q26 -19 18 -16Q6 -17 -3 -26Z',skin,'#693c43',2);
   c.restore();
  }
  function glove(){
   shape('M-39 -33Q-4 -62 30 -38L43 -16L35 25Q22 45 -26 31L-40 16Z',dark,ink,4);
   shape('M-28 -15L17 -20M-25 1L23 -6M-22 16L18 9',null,'#736478',5);
   shape('M-32 -23L-5 -45L20 -25L-6 -13Z',base,gold,3);
  }
  const still=!pose&&m<.001&&progress===1&&drive<.01&&brake<.03&&turn<.03&&charge<.03;
  function arm(near){
   const ax=near?392:615,ay=314,ex=near?360:652,ey=486;
   const hx=near?252:790,hy=762;
   const closed=(key==='kenshi'||w==='whip')&&!near;
   const cast=['moon','star','crystal'].includes(w);
   const lift=w==='bow'?1.14:w==='fist'?1.08:cast?.62:.86;
   const counter=w==='bow'?-1.04:w==='twin'?-.88:w==='fist'?-.5:.23;
   const reach=aim*pulse*.55;
   const action=near?(.44*drive+.36*charge+.21*turn):(-.22*charge+.32*drive+reach+(backhand?-.18:0)*pulse);
   let upper=action+(near?.27*push-.26*load-.17*glide:-.19*load+.24*follow+.27*glide)+(closed?(-.38*stride*(1-pulse)-.76*pulse-.28*prep):near?(.59*stride*(1-pulse)+counter*pulse):(-.38*stride*(1-pulse)-lift*pulse+.37*prep));
   let lower=still?0:-.39*drive-.18*charge+(closed?(-.34*m*(1-pulse)-.25*pulse-.33*prep):near?(-.09-.91*m*(1-pulse)-(w==='bow'?.69:0)*pulse):(-.05-.46*m*(1-pulse)-.25*pulse));
   if(pose){
    // Keep a guard between alternating hits. The free arm leads a spell.
    if(w==='fist'||w==='twin'){
     const strike=near===backhand?pulse:0;
     const guard=(1-drive)*(1-.52*m*(1-pulse));
     upper+=( (near?.07:.38)-(near?1.68:1.47)*strike-upper)*guard;
     lower+=(-2.13+(near?1.91:2.02)*strike-lower)*guard;
    }else if(w==='bow'&&near){
     upper+=(.14-upper)*push;lower+=(-2.47-lower)*push;
    }else if(cast){
     upper+=near?-1.16*push:.36*load;
     lower+=near?-.82*push:-.54*load;
    }else if(w==='lance'){
     upper+=near?.47*push:.47*load-.18*push;
    }else if(w==='hammer'){
     upper+=near?-.68*load:-.83*load+.4*follow;
     lower-=.5*load;
    }
   }
   if(pose&&w!=='twin'&&w!=='fist'){
    const idle=poised*(1-gaitMix)*(1-load)*(1-push);
    const raise=near?(w==='guard'?-.43:.04):carry;
    const curl=near?(w==='guard'?-1.14:-.28):bend;
    upper+=(raise-upper)*idle;
    lower+=(curl-lower)*idle;
   }
   if(gaitMix>0){
    const guard=w==='guard',close=w==='fist',light=w==='twin'||w==='knife'||w==='dirk';
    const back=near?armArc:light?-.46:-.13;
    const base=near?(guard?-.42:close?-.24:.05):carry;
    const curl=near?(guard?-1.14:close?-1.47:-.27-.64*m):bend;
    const swingMix=gaitMix*(1-load);
    upper+=(base+back*stride-upper)*swingMix;
    lower+=(curl+(near?.17:-.085)*stride-lower)*swingMix;
   }
   if(swordPose){
    const breathe=sin(time*2.5-.54)*(1-m);
    const raised=near?-.47+.037*breathe+.14*stride:.47-.045*breathe-.11*stride;
    const folded=near?-2.15+.054*breathe-.17*stride:-1.4+.07*breathe+.08*stride;
    upper+=(raised-upper)*readyMix;
    lower+=(folded-lower)*readyMix*(near?1-weight:1);
   }
   if(swing){
    upper=keyed(near?8:5,upper)+(near?0:reach*.63);
    lower=near?lower-.61*load:keyed(6,lower);
   }
   const shoulder=blend('shoulder'+near,upper),elbow=blend('elbow'+near,lower);
   joint(ax,ay,shoulder,()=>{
    if(!still){
     if(near){
      const skin=c.createLinearGradient(338,420,405,437);
      skin.addColorStop(0,'#bc7062');skin.addColorStop(.5,'#ffd4bc');skin.addColorStop(1,'#e8a08a');
      shape('M365 368L425 383L386 498Q366 521 334 484Z',skin,'#793e39',3);
      c.save();c.beginPath();c.rect(318,203,147,208);c.clip();part('left');c.restore();
     }
     else{
      const skin=c.createLinearGradient(617,410,678,390);
      skin.addColorStop(0,'#bf7769');skin.addColorStop(.6,'#f7c1a8');skin.addColorStop(1,'#ffd9c0');
      shape('M580 307Q623 265 648 326Q662 367 679 481Q671 523 627 495L591 369Z',skin,'#733f42',3);
     }
    }
    joint(ex,ey,elbow,()=>{
     if(!still){
      c.fillStyle='#efb699';c.beginPath();c.ellipse(ex,ey,near?24:21,33,-.26,0,2*pi);c.fill();
     if(near){
       const skin=c.createLinearGradient(282,542,361,577);
       skin.addColorStop(0,'#cf8170');skin.addColorStop(.55,'#ffd9c0');skin.addColorStop(1,'#e8a18c');
       shape('M333 485Q347 460 382 482Q395 496 372 535L298 687L261 666Q299 543 333 485Z',skin,'#995f50',2);
       c.save();c.beginPath();c.rect(198,662,119,swordPose?101:191);c.clip();part('foreL');c.restore();
      }
      else{
       const skin=c.createLinearGradient(687,612,744,584);
       skin.addColorStop(0,'#d7907e');skin.addColorStop(.47,'#ffcfb3');skin.addColorStop(1,'#edb198');
       shape('M627 491Q624 457 659 459Q692 465 709 520L776 672L738 692Q691 612 649 549Q631 523 627 491Z',skin,'#8d5149',3);
       c.save();c.beginPath();c.rect(703,663,140,closed?52:133);c.clip();part('foreR');c.restore();
      }}
     if(near&&['plate','wing'].includes(wear)){
      shape('M283 661L338 521L379 521L303 681Z',wear==='plate'?'#ced7e7':base,gold,7);
      gem(328,598,23);
     }
     if(closed){
      const neutral=1.39+.05*m-.07*stride;
      const ready=pose?neutral+readyMix*(.67+.047*sin(time*2.5-1.18)+.1*stride-neutral):1.96;
      const slash=backhand?2.29-1.73*ramp(.2,.54):.23+2.05*ramp(.19,.52);
      const target=blend('target'+near,(swing?swing[7]+(ready-1.63)*(1-weight):ready+(slash-ready)*ramp(0,.18)*(1-ramp(.6,1)))+.43*aim*pulse-.72*charge+.45*drive);
      const tilt=blend('tilt'+near,.31+.10*stride+.75*pulse-.4*prep+reach);
      closedHand(w==='whip'?tilt-shoulder-elbow:target-shoulder-elbow-lean,shoulder+elbow);
      return;
     }
     c.save();c.translate(hx,hy);
     const target=blend('target'+near,w==='bow'?.06:cast?.15+.43*pulse:w==='lance'?.21+1.08*push:
       w==='fist'?0:near?-.43+1.53*pulse:.32+1.28*pulse-.84*prep);
     c.rotate(target-shoulder-elbow+(near?0:propAngle*Math.max(gaitMix,poised*(1-push))*(1-load))+.055*stride+(near?0:reach+(cast||w==='bow'?.12:w==='lance'?.06:1.02)*cut-.31*charge));
     gear(near);c.restore();
     if((!near&&w!=='fist')||(near&&(w==='twin'||swordPose))){
      c.save();c.translate(hx,hy);
      glove();c.restore();
     }
    });
   });
  }
  // Low battle boot. Both contact patches share the same baseline, 102 below the ankle.
  function drawBoot(left){
   const leather=c.createLinearGradient(-36,30,94,0);
   leather.addColorStop(0,'#161426');leather.addColorStop(.28,'#393347');
   leather.addColorStop(.48,'#242032');leather.addColorStop(.77,'#514756');leather.addColorStop(1,'#1b1627');
   const brass=left?'#b18c57':'#edc787';
   shape('M-34 71L-40 94Q-40 102 -31 102H6L13 98H46L53 102H103Q123 102 127 91L125 78Z','#161321','#110e1d',4);
   shape('M-30 -22Q-34 5 -29 27Q-40 57 -40 83Q-36 93 11 87L53 91Q111 94 125 82Q125 68 101 62L64 49Q35 28 31 -20L7 -30Z',leather,'#100e1d',4);
   shape('M-39 83Q-20 91 10 86Q100 97 125 82',null,brass,6);
   shape('M-16 34Q35 19 68 48L83 52Q49 46 39 82Q34 52 -16 34Z','#161222','#716071',2);
   shape('M-31 -2L5 15L34 -6L9 33Z','#252031',brass,4);
   shape('M-11 10L5 -10L19 12L7 27Z','#6d6480',brass,3);
   shape('M76 62Q96 62 112 71Q96 67 83 68Z','#99879a',null);
  }
  // Solve thigh and shin from an ankle path in ground coordinates.
  // Walking has double support, running has a flight phase.
  const cycle=phase/(2*pi);
  const walkBob=23*settle,runBob=32*settle;
  const gaitDrop=walkBob+jog*(runBob-walkBob)+28*m;
  const restDrop=depth*brace*(1-.40*m)*(1-.72*weight)*(1-.55*push)*(1-.32*brake);
  const desiredDrop=pose?8+(swordPose?30*weight:0)+restDrop+8*breath+gaitMix*gaitDrop+
    83*brake+48*turn+41*charge+keyed(3,power*(45*load+74*push))+
    102*dash-45*glide-30*jump:0;

  const goals=[-1,1].map(side=>{
   const left=side<0,u=(cycle+(left?.5:0))%1;
   const hip=left?435:580,knee=left?360:577,foot=left?279:608;
   const v=Math.max(0,(u-contact)/(1-contact));
   const fold=sin(pi*v)**2*(1+.4*cos(pi*v));
   // Match ground velocity on both sides of toe-off and heel strike.
   const half=length*contact*.5*1530/88;
   const track=u<contact?1-2*u/contact:
     2*ease(v)-1-2*(1-contact)/contact*v*(1-v)*(1-2*v);
   const plant=swing?ramp(.045,.27)*(1-ramp(.68,1)):push;
   const rest=swordPose?
     foot+25+side*(spread+32*brake+plant*(left?0:130)):
     foot+side*(spread*poised+39*brake+power*plant*(left?27:182));
   const strideX=half*track*(.34+.66*along);
   const tx=rest+(hip-side*(43-(swordPose?76:spread)*.16)+strideX-rest)*gaitMix;
   // Heel strike, a long flat support, then a short roll over the toe.
   // Rotate about the patch touching the floor so that its screen position stays fixed.
   const support=u/contact;
   const rise=(x,a,b)=>ease(Math.max(0,Math.min(1,(x-a)/(b-a))));
   const strike=-.18+.105*jog,release=.145+.14*jog;
   const roll=u<contact?
    strike*(1-rise(support,0,.17))+release*rise(support,.82,1):
    release+(.13+.23*jog)*sin(pi*v)**2-(release-strike)*rise(v,.29,.87);
   const pitch=roll*gaitMix+drive*(left?.63:.12);
   const pivot=pitch<0?-32:104;
   const rollX=pivot*(1-cos(pitch))+102*sin(pitch);
   const rollY=102*(1-cos(pitch))-pivot*sin(pitch);
   const lift=(57+31*m+99*jog)*fold;
   const ground=(pose?.depth||0)*track*26;
   const ty=1428+rollY-(swing&&!left?49*(load+ramp(.68,.81)*(1-ramp(.81,1))):0)+gaitMix*(ground-lift);
   const dx=tx+rollX-hip-shift+drive*(left?-330+192*travel:135+110*travel);
   const height=ty-721-drive*(left?124+118*glide:28+49*glide);
   const l1=Math.hypot(knee-hip,282),l2=Math.hypot(foot-knee,407);
   const minDrop=height-Math.sqrt(Math.max(0,(l1+l2-1)**2-dx*dx));
   return {side,left,hip,knee,foot,pitch,dx,height,l1,l2,minDrop};
  });
  // Lower the hips just enough for the support leg to reach the floor.
  const drop=blend('drop',Math.max(desiredDrop,Math.min(desiredDrop+105,
   Math.max(goals[0].minDrop,goals[1].minDrop))));
  c.translate(shift,drop);
  const legs=goals.map(({side,left,hip,knee,foot,pitch,dx,height,l1,l2})=>{
   const dy=height-drop;
   const clip=x=>Math.max(-1,Math.min(1,x));
   const d=Math.min(l1+l2-.01,Math.hypot(dx,dy));
   const upper=Math.atan2(-dx,dy)-Math.acos(clip((d*d+l1*l1-l2*l2)/(2*d*l1)));
   const flex=Math.acos(clip((d*d-l1*l1-l2*l2)/(2*l1*l2)));
   const thigh=upper-Math.atan2(hip-knee,282);
   const shin=upper+flex-Math.atan2(knee-foot,407);
   const a=blend('a'+side,thigh);
   const b=blend('b'+side,shin-thigh);
   const ankle=blend('ankle'+side,pitch-a-b);
   return {left,hip,knee,foot,a,b,ankle};
  });
  joint(506,693,lean,()=>{
   if(!still)joint(490,162,.28*headPitch+.22*m+.07*wind+.014*breath+.22*drive+.09*turn+.13*follow-.08*load+.03*sin(time*2.5-.8),()=>{
    shape('M405 93Q353 302 261 473Q206 577 267 616Q227 563 290 476Q239 576 295 641L288 593Q308 646 357 660L331 615Q392 672 454 651L435 610L616 575L640 609L574 107Z','#1e1b2b');
    shape('M396 172Q349 383 273 504Q240 568 278 622M374 276Q262 595 348 651M390 304Q302 584 389 645M436 301Q344 575 420 638',null,'#47424e',4);
    shape('M406 181Q335 443 276 590M426 178Q384 493 327 625M523 182L568 555',null,'#393443',9);
   });
   if(['robe','veil','coat','plate','cape'].includes(wear)){
    const tail=wear==='robe'?1360:wear==='veil'?1240:1030;
    shape('M387 254Q348 685 '+(178-205*m-160*drive+48*wind)+' '+tail+'L488 902L715 '+(tail-70)+'L591 290Z',base,gold,9);
   }
   if(!still)arm(false);
  });
  if(!still)joint(661,614,.24*m+.1*wind+.27*drive+.11*turn,()=>part('train'));
  if(!still)for(const {left,hip,knee,foot,a,b,ankle} of legs.slice().reverse()){
   joint(hip,721,a,()=>{
    // An underlayer closes the joint when the leg swings past the skirt.
    c.fillStyle=ink;c.beginPath();c.ellipse(hip,730,62,66,0,0,2*pi);c.fill();
    c.fillStyle='#df987b';c.beginPath();c.ellipse(hip+(knee-hip)*.45,841,47,97,left?.26:0,0,2*pi);c.fill();
    part(left?'thighL':'thighR');
    joint(knee,1003,b,()=>{
     c.fillStyle='#422f42';c.beginPath();c.ellipse(knee,1003,39,43,.12,0,2*pi);c.fill();
     const boot=left?'bootL':'bootR';
     c.save();c.beginPath();c.rect(0,900,1024,533);c.clip();part(boot);c.restore();
     joint(foot,1410,ankle,()=>{
      c.translate(foot,1410);drawBoot(left);
     });
    });
   });
  }
  joint(506,693,lean,()=>{
   if(still){
    // Keep the uncut silhouette at rest. Exclude fingertips hidden inside closed gloves.
    c.save();c.beginPath();c.rect(0,0,1024,1536);
    if(key==='kenshi'||w==='whip'){
     c.moveTo(743,713);c.lineTo(830,689);c.lineTo(855,851);c.lineTo(764,851);c.closePath();
    }else c.rect(753,785,90,66);
    if(w==='twin'||w==='fist'||w==='guard')c.rect(196,782,86,70);
    c.clip('evenodd');c.drawImage(im,0,0,1024,1536);c.restore();
    arm(false);
   }else{
    c.save();c.clip(paths.bodyBase);part('body');c.restore();
    // Overlap the back of the neck under the jaw as the head turns.
    shape('M466 159L515 160L521 208L472 198Z','#e6aa97',null);
    c.save();c.translate(headX,headY);
    joint(493,201,headPitch,()=>part('head'));
    c.restore();
   }
   switch(wear){
    case 'wrap':case 'scarf':
     if(trim(3,96,149,422,289))break;
     shape('M452 213L554 225L594 276L457 288L280 368L78 301L314 281Z',light,ink);
     shape('M434 534L655 551L675 606L410 574Z',light,gold,5);break;
    case 'belt':case 'leather':
     if(trim(7,347,517,179,158))break;
     shape('M377 582L470 564L482 658L367 676Z M406 594L416 653',base,gold,8);break;
    case 'coat':case 'veil':
     gem(536,587,51);break;
    case 'stars':
     for(let i=0;i<5;i++)gem(409+58*i,601+Math.abs(i-2)*24,i===2?62:33);break;
    case 'plate':case 'wing':
     if(trim(8,449,361,226,209))break;
     shape('M464 373L563 414L648 374L617 493L554 565L477 493Z',wear==='plate'?'#c7d8ed':base,gold,10);
     shape('M475 439L555 484L629 438L556 524Z',ink,gold,6);gem(557,431,57);break;
   }
   arm(true);
   if(wear==='wing'&&!trim(6,253,147,218,250))shape('M416 291L259 176L309 283L224 248L335 391Z M393 310L306 261',base,light,9);
  });
  c.restore();
 }
 return {draw,art,gait,ready:Promise.all([art,relic,extras].map(im=>im.decode().catch(()=>{})))};
})();
