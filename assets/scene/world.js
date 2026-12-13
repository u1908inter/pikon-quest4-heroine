// Art only. Game coordinates, collision radii, AI and save data stay in index.html.
const PaintedWorld=(()=>{
 function load(name){
  const image=new Image();
  image.src='assets/scene/'+name+'.webp';
  return image;
 }
 const meadow=load('elysium');
 const maps=[load('dawn'),load('dusk')];
 const themes=['grass','forest','cave','desert','snow','hell'];
 const sheets=[load('field'),load('frost')];
 const names=['slime','bat','wolf','slimeR','king','mush','trent','lord',
  'skull','ghost','golemS','golem','cactus','scorpion','giant','scorpionB',
  'snowman','icebat','yeti','fenrir','imp','darkskull','maknight','slimeS',
  'demon','maou','slimeG','dummyP','tree','crystal','sandstone','fir'];
 const frames=new Map();
 function tile(id){
  if(frames.has(id))return frames.get(id);
  const pink=id==='slimePK',i=names.indexOf(pink?'slime':id);
  if(i<0)return null;
  const im=sheets[i>>4];
  if(!im.naturalWidth)return null;
  // Trim transparent margins once so all silhouettes share a contact point.
  const s=im.width/4,buf=document.createElement('canvas');
  buf.width=buf.height=s;
  const b=buf.getContext('2d',{willReadFrequently:true});
  if(pink)b.filter='hue-rotate(125deg)';
  b.drawImage(im,(i%4)*s,((i>>2)%4)*s,s,s,0,0,s,s);
  const data=b.getImageData(0,0,s,s).data;
  let l=s,t=s,r=0,d=0;
  for(let y=0;y<s;y++)for(let x=0;x<s;x++){
   if(data[(y*s+x)*4+3]<105)continue;
   l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);d=Math.max(d,y);
  }
  if(r<=l||d<=t)return null;
  const c=document.createElement('canvas');c.width=r-l+3;c.height=d-t+3;
  c.getContext('2d').drawImage(buf,1-l,1-t);
  frames.set(id,c);return c;
 }
 function variant(id,mode){
  const c=tile(id);
  if(!c||!mode)return c;
  const key=id+mode;
  if(frames.has(key))return frames.get(key);
  const v=document.createElement('canvas');v.width=c.width;v.height=c.height;
  const g=v.getContext('2d');g.drawImage(c,0,0);
  g.globalCompositeOperation='source-atop';
  g.fillStyle=mode==='hit'?'rgba(255,245,224,.83)':'rgba(35,15,45,.65)';
  g.fillRect(0,0,v.width,v.height);frames.set(key,v);return v;
 }
 function show(g,id,x,y,width,height,mode){
  const c=variant(id,mode);
  if(!c)return false;
  const a=Math.min(width/c.width,height/c.height);
  g.save();g.imageSmoothingEnabled=true;g.imageSmoothingQuality='medium';
  g.drawImage(c,x-c.width*a/2,y-c.height*a,c.width*a,c.height*a);g.restore();return true;
 }
 function monster(g,id,x,y,size,flip,angle,k,sq,mode,clock,shadows=true){
  if(!tile(id))return false;
  const flying=id==='bat'||id==='icebat'||id==='ghost'||id==='imp';
  const float=flying&&!mode?5+2.6*Math.sin(clock*6):0;
  const breathe=!mode&&sq===1?1+Math.sin(clock*3.2)*.017:sq;
  if(!mode&&g.globalAlpha===1&&shadows){
   g.save();g.translate(x,y);g.transform((flip?-1:1)*k,0,-.36*k,-.21*k,0,0);
   g.globalAlpha=flying?.09:.24;show(g,id,0,0,16*size,14.7*size,'dead');g.restore();
  }
  g.save();g.translate(x,y-float*k);g.scale((flip?-1:1)*k/Math.sqrt(breathe),k*breathe);
  if(angle){g.translate(0,-size*6);g.rotate(angle);g.translate(0,size*6)}
  const width=(flying?18:16)*size,height=(id==='slime'||id==='slimeS'?11:14.7)*size;
  show(g,id,0,0,width,height,mode);g.restore();return true;
 }
 // Bake the static scenery once per size or theme. Moving lights stay live.
 let backdrop;
 function background(g,key,w,h,horizon){
  const d=Math.min(2,Math.max(1,g.canvas.width/w));
  const version=[key,w,h,horizon,d,meadow.naturalWidth].join('/');
  if(backdrop?.version!==version){
   const c=document.createElement('canvas');
   c.width=Math.ceil((w+16)*d);c.height=Math.ceil((h+16)*d);
   const ctx=c.getContext('2d');ctx.scale(d,d);ctx.translate(8,8);
   if(!paintFloor(ctx,key,w,h,horizon))return false;
   backdrop={version,c};
  }
  g.save();g.imageSmoothingEnabled=true;
  g.drawImage(backdrop.c,-8,-8,backdrop.c.width/d,backdrop.c.height/d);
  g.restore();return true;
 }
 function paintFloor(g,key,w,h,horizon){
  const i=themes.indexOf(key),im=maps[i>=3?1:0];
  if(i<0||!im.naturalWidth)return false;
  g.save();g.imageSmoothingEnabled=true;g.imageSmoothingQuality='medium';
  const sx=(i%3)*512+3,top=Math.min(horizon-6,h*.29);
  // Keep the distant skyline above the playfield even on short screens.
  if(i===0&&meadow.naturalWidth){
   const split=Math.round(meadow.height*.17);
   g.drawImage(meadow,0,0,meadow.width,split,-8,-4,w+16,top+5);
   g.drawImage(meadow,0,split,meadow.width,meadow.height-split,-8,top,w+16,h-top+10);
  }else{
  g.drawImage(im,sx,0,506,145,-8,top-118,w+16,119);
  g.drawImage(im,sx,145,506,877,-8,top,w+16,h-top+10);
  }
  const shade=g.createLinearGradient(0,0,0,h);
  shade.addColorStop(0,'rgba(12,17,46,.42)');
  shade.addColorStop(.22,'rgba(19,26,53,.07)');
  shade.addColorStop(.63,'rgba(19,22,52,.12)');
  shade.addColorStop(1,'rgba(10,15,42,.30)');
  g.fillStyle=shade;g.fillRect(-8,-8,w+16,h+16);g.restore();return true;
 }
 function prop(g,key,p,x,y,k,w){
  const id={grass:'tree',forest:'tree',desert:'sandstone',snow:'fir',cave:'crystal',hell:'crystal'}[key];
  if(!tile(id))return false;
  const sign=x<w/2?-1:1;
  if(key==='grass'||(sign<0?p.ph<2.1:p.ph>3.6))return true;
  const h=({grass:116,forest:139,desert:91,snow:123,cave:71,hell:84})[key]*p.sc*k;
  g.save();g.translate(x+sign*h*(.58+.16*Math.sin(p.ph)),y+2*p.cj*k);g.scale(p.fl?-1:1,1);
  g.fillStyle='#10092750';g.beginPath();g.ellipse(0,0,h*.38,h*.095,0,0,Math.PI*2);g.fill();
  if(key==='hell')g.filter='hue-rotate(92deg)';
  show(g,id,0,0,h*.9,h);g.restore();return true;
 }
 return {monster,background,prop,show,tile};
})();
