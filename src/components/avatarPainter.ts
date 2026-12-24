import {zodiacImage,type AvatarAppearance,type Zodiac} from '../data/avatar';
import {drawAvatarOutfit} from './avatarOutfits';

export type AvatarMotion='idle'|'walk'|'use'|'kick'|'throw'|'swing'|'dance'|'prepare'|'slash'|'cast'|'hurt'|'evade'|'jump';
const colors={teal:'#28978b',berry:'#924e9b',blue:'#4a77c5',gold:'#d2a238',ink:'#485368',rose:'#d9829c'};
const hairColors={brown:'#633e34',black:'#343044',silver:'#b8bbc9',auburn:'#a9533d',blond:'#d9a866'};
const fur:Record<Zodiac,string>={mouse:'#aaa7b6',ox:'#bc8a60',tiger:'#e8a34d',rabbit:'#eee0ca',dragon:'#6ca88a',snake:'#64a79f',horse:'#a9734e',sheep:'#e8dfd4',monkey:'#b9896e',rooster:'#daa44b',dog:'#c69c6f',pig:'#f2aeb0'};
const lipColors={natural:'#754d48',rose:'#ab5367',coral:'#cc6957',berry:'#922d63',cocoa:'#704639'};
const headCache=new Map<Zodiac,HTMLImageElement>();

export function getAvatarHead(species:Zodiac){
 let image=headCache.get(species);
 if(!image){image=new Image();image.src=zodiacImage(species);headCache.set(species,image);}
 return image;
}

function rounded(ctx:CanvasRenderingContext2D,x:number,y:number,w:number,h:number,r:number,fill:string|CanvasGradient){
 ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fillStyle=fill;ctx.fill();
}
function oval(ctx:CanvasRenderingContext2D,x:number,y:number,rx:number,ry:number,fill:string|CanvasGradient){
 ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fillStyle=fill;ctx.fill();
}
function stroke(ctx:CanvasRenderingContext2D,color:string,width:number,start:[number,number],curve:[number,number,number,number]){
 ctx.beginPath();ctx.moveTo(...start);ctx.quadraticCurveTo(...curve);ctx.lineCap='round';ctx.lineWidth=width;ctx.strokeStyle=color;ctx.stroke();
}
function sheen(ctx:CanvasRenderingContext2D,x:number,w:number,color:string){
 const gradient=ctx.createLinearGradient(x,0,x+w,0);
 gradient.addColorStop(0,'#161d31');gradient.addColorStop(.24,color);gradient.addColorStop(.78,color);gradient.addColorStop(1,'#273044');
 return gradient;
}
function shoe(ctx:CanvasRenderingContext2D,appearance:AvatarAppearance,x:number,y:number){
 const model=appearance.shoes;
 const height=model==='boots'?8:model==='high'?7:model==='flats'?3.8:5;
 const tint={boots:'#825c43',sneakers:'#e8e7e2',flats:'#4c4664',sandals:'#ad7753',high:colors[appearance.color]}[model];
 const material=ctx.createLinearGradient(x-4,y-height,x+5,y);
 material.addColorStop(0,tint);material.addColorStop(.64,tint);material.addColorStop(1,'#654d4c');
 ctx.beginPath();ctx.moveTo(x-5.1,y-1);
 ctx.bezierCurveTo(x-6.8,y-2.6,x-4.7,y-height,x-2.1,y-height);
 ctx.bezierCurveTo(x+1.6,y-height-.2,x+2.8,y-height*.58,x+5.2,y-height*.51);
 ctx.bezierCurveTo(x+8,y-height*.43,x+7.4,y+.4,x+4.8,y+.6);
 ctx.quadraticCurveTo(x-1.2,y+1,x-5.1,y-1);ctx.closePath();
 ctx.fillStyle=material;ctx.fill();
 stroke(ctx,model==='sneakers'||model==='high'?'#e9dfcf':'#39323a',.95,[x-5.6,y-1],[x+.6,y+.5,x+6.9,y-.5]);
 stroke(ctx,'#fff9ec65',.55,[x-4.5,y-height*.66],[x+.8,y-height*.72,x+4.4,y-height*.39]);
 if(model==='sneakers'||model==='high')for(let i=0;i<3;i++){
  stroke(ctx,'#fff9ec',.55,[x-1.8+i*1.5,y-height*.7+i*.23],[x-.4+i*1.5,y-height*.77+i*.24,x+.5+i*1.5,y-height*.6+i*.23]);
 }
 if(model==='sandals')stroke(ctx,fur[appearance.species],1.5,[x+.9,y-height*.55],[x+3.2,y-height*.5,x+5.6,y-height*.32]);
}

// Relative eye centers and mouth height of each cropped zoological portrait.
const features:Record<Zodiac,[number,number,number,number]>={
 mouse:[.362,.650,.676,.764],ox:[.358,.658,.638,.797],tiger:[.328,.682,.588,.716],rabbit:[.357,.646,.656,.745],
 dragon:[.354,.668,.611,.778],snake:[.302,.714,.597,.725],horse:[.334,.753,.577,.802],sheep:[.364,.641,.663,.759],
 monkey:[.370,.656,.676,.755],rooster:[.285,.614,.638,.719],dog:[.367,.651,.655,.754],pig:[.330,.687,.625,.782],
};

function drawHat(ctx:CanvasRenderingContext2D,hat:AvatarAppearance['hat'],y:number){
 if(hat==='none')return;
 ctx.save();
 ctx.translate(50,y);
 const color=hat==='cap'?'#436da7':hat==='beret'?'#96526a':hat==='bucket'?'#51816c':'#e8b54f';
 const material=sheen(ctx,-14,28,color);
 if(hat==='crown'){
  ctx.beginPath();ctx.moveTo(-11,1);ctx.lineTo(-14,-9);ctx.lineTo(-6,-5);
  ctx.lineTo(0,-13);ctx.lineTo(6,-5);ctx.lineTo(14,-9);ctx.lineTo(11,1);ctx.closePath();
  ctx.fillStyle=material;ctx.fill();
  rounded(ctx,-11,0,22,3,1,'#d69a37');
  oval(ctx,0,-4,1.6,2.2,'#fff0ae');
 }else if(hat==='beret'){
  ctx.rotate(-.19);
  oval(ctx,0,-3,14,5.8,material);
  rounded(ctx,-10,-1,20,3,1,'#60374a');
  rounded(ctx,-1,-10,2.4,3,1,'#60374a');
 }else{
  oval(ctx,hat==='cap'?3:0,1,hat==='cap'?15:17,3.8,material);
  rounded(ctx,-11,-11,22,12,hat==='cap'?5:3,material);
  stroke(ctx,'#ffffff65',.8,[-9,-3],[0,-4,9,-3]);
 }
 ctx.restore();
}

function drawNecklace(ctx:CanvasRenderingContext2D,necklace:AvatarAppearance['necklace']){
 if(necklace==='star'){
  stroke(ctx,'#e7b85e',1.2,[42,59],[50,71,58,59]);
  ctx.beginPath();
  for(let point=0;point<10;point++){
   const angle=point*Math.PI/5-Math.PI/2,radius=point%2===0?4:1.8;
   const x=50+Math.cos(angle)*radius,y=68+Math.sin(angle)*radius;
   if(point===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);
  }
  ctx.closePath();ctx.fillStyle='#ffdb81';ctx.fill();ctx.strokeStyle='#8a572b';ctx.lineWidth=.65;ctx.stroke();
 }else if(necklace==='bow'){
  ctx.beginPath();ctx.moveTo(50,65);ctx.lineTo(44,62);ctx.quadraticCurveTo(42,66,44,70);
  ctx.lineTo(50,67);ctx.lineTo(56,70);ctx.quadraticCurveTo(58,66,56,62);ctx.closePath();
  ctx.fillStyle=sheen(ctx,43,14,'#b75873');ctx.fill();
  rounded(ctx,48.5,64,3,4,1,'#d9768f');
 }
}

function drawHead(ctx:CanvasRenderingContext2D,appearance:AvatarAppearance,head:HTMLImageElement){
 const bounds=56;
 const x=22,y=6;
 const stretch=appearance.face==='round'?1.09:appearance.face==='slim'?.89:1;
 ctx.save();ctx.translate(50,0);ctx.scale(stretch,1);ctx.translate(-50,0);
 if(head.complete&&head.naturalWidth)ctx.drawImage(head,x,y,bounds,bounds);
 else oval(ctx,50,38,20,22,fur[appearance.species]);
 const [leftEye,rightEye,eyeY,mouthY]=features[appearance.species];
 const eyes=y+eyeY*bounds,mouth=y+mouthY*bounds;
 if(appearance.hair!=='natural'){
  const root=eyes-10,c=hairColors[appearance.hairColor];
  const hair=ctx.createRadialGradient(45,root-7,1,49,root+2,23);
  hair.addColorStop(0,c);hair.addColorStop(.69,c);hair.addColorStop(1,'#37252e');
  ctx.fillStyle=hair;ctx.beginPath();
  if(appearance.hair==='tuft'){
   ctx.moveTo(34,root+5);ctx.quadraticCurveTo(36,root-7,43,root-9);ctx.lineTo(46,root-15);
   ctx.quadraticCurveTo(51,root-12,52,root-5);ctx.lineTo(61,root-10);ctx.quadraticCurveTo(64,root-6,63,root+3);ctx.quadraticCurveTo(49,root,34,root+5);
  }else if(appearance.hair==='side'){
   ctx.moveTo(33,root+6);ctx.quadraticCurveTo(33,root-10,51,root-11);ctx.quadraticCurveTo(64,root-8,66,root+4);
   ctx.quadraticCurveTo(52,root+4,50,root-4);ctx.quadraticCurveTo(42,root+5,33,root+6);
  }else{
   ctx.moveTo(31,root+6);ctx.quadraticCurveTo(31,root-9,50,root-11);ctx.quadraticCurveTo(69,root-8,69,root+7);
   if(appearance.hair==='long'){ctx.lineTo(69,mouth-2);ctx.quadraticCurveTo(63,mouth,63,root+3);ctx.lineTo(37,root+3);ctx.quadraticCurveTo(37,mouth,31,mouth-1);}
   else{ctx.quadraticCurveTo(54,root+6,52,root+1);ctx.quadraticCurveTo(46,root+8,43,root+2);ctx.quadraticCurveTo(39,root+7,31,root+6);}
  }
  ctx.closePath();ctx.fill();
  ctx.save();ctx.clip();
  for(let i=0;i<5;i++)stroke(ctx,i%2?'#ffffff20':'#ffffff35',.58,[36+i*1.7,root+i*.3-1.5],[47+i*1.4,root-12+i*.73,62+i*.4,root-3+i*.62]);
  ctx.restore();
 }
 if(appearance.brows!=='natural'||appearance.expression==='focus'){
  const eyebrow=appearance.brows==='bold'?2.35:1.15;
  const apex=appearance.brows==='arched'?-3.9:appearance.brows==='straight'?-1.4:-2.65;
  const focused=appearance.expression==='focus';
  const left=x+leftEye*bounds,right=x+rightEye*bounds;
  stroke(ctx,'#493736dd',eyebrow,[left-3.5,eyes-6],[left,eyes+apex-6,left+3.5,eyes-(focused?4.2:6)]);
  stroke(ctx,'#493736dd',eyebrow,[right-3.5,eyes-(focused?4.2:6)],[right,eyes+apex-6,right+3.5,eyes-6]);
 }
 if(appearance.face==='blush'){oval(ctx,37,mouth-6,3.4,1.65,'#ed8d9b90');oval(ctx,63,mouth-6,3.4,1.65,'#ed8d9b90');}
 if(appearance.face==='freckles')for(let i=0;i<3;i++){
  oval(ctx,35+i*2,mouth-5+i%2,.52,.5,'#875446a0');
  oval(ctx,61+i*2,mouth-5+i%2,.52,.5,'#875446a0');
 }
 const lip=lipColors[appearance.lips];
 if(appearance.expression==='surprised')oval(ctx,50,mouth+.5,1.8,1.9,lip);
 else if(appearance.expression==='excited'){
  oval(ctx,50,mouth+.45,3.3,1.95,lip);oval(ctx,50,mouth+1.2,1.7,.44,'#efa5a2');
 }else if(appearance.expression!=='calm'||appearance.lips!=='natural'){
  const dip=appearance.expression==='smile'?3.4:1;
  stroke(ctx,lip,appearance.lips==='natural'?1.05:1.75,[45.8,mouth],[50,mouth+dip,54.2,mouth]);
 }
 if(appearance.glasses!=='none'){
  const left=x+leftEye*bounds,right=x+rightEye*bounds;
  const lensWidth=Math.min(8,(right-left)/2-.4);
  stroke(ctx,'#5d514c',.85,[left-lensWidth-2,eyes-1],[50,eyes-4,right+lensWidth+2,eyes-1]);
  for(const eye of [left,right]){
   const lens=ctx.createLinearGradient(eye-4,eyes-5,eye+4,eyes+5);
   const colors=appearance.glasses==='rose'?['#eac1d3','#a24f79','#482638']:
    appearance.glasses==='sport'?['#9bdde6','#3e7298','#1b314d']:['#66717e','#24282f','#11141b'];
   lens.addColorStop(0,colors[0]);lens.addColorStop(.46,colors[1]);lens.addColorStop(1,colors[2]);
   ctx.beginPath();
   if(appearance.glasses==='round')ctx.ellipse(eye,eyes,Math.min(6,lensWidth),5.6,0,0,Math.PI*2);
   else if(appearance.glasses==='sport')ctx.roundRect(eye-lensWidth,eyes-4.4,lensWidth*2,8.9,2.1);
   else{
    ctx.moveTo(eye-lensWidth,eyes-2);
    ctx.bezierCurveTo(eye-lensWidth*.7,eyes-6,eye+lensWidth*.7,eyes-6,eye+lensWidth,eyes-2);
    ctx.bezierCurveTo(eye+lensWidth*.65,eyes+8,eye-lensWidth*.65,eyes+8,eye-lensWidth,eyes-2);
   }
   ctx.fillStyle=appearance.glasses==='round'?'#e0edff38':lens;ctx.fill();
   ctx.strokeStyle=appearance.glasses==='round'?'#b78142':'#2a2729';ctx.lineWidth=.9;ctx.stroke();
   stroke(ctx,'#ffffff57',.65,[eye-lensWidth*.65,eyes-1],[eye-lensWidth*.45,eyes-3.1,eye+lensWidth*.12,eyes-3.2]);
  }
 }
 if(appearance.earrings!=='none')for(const position of [x+leftEye*bounds-7,x+rightEye*bounds+7]){
  if(appearance.earrings==='pearl'){
   oval(ctx,position,eyes+8.5,1.7,1.9,'#fff0dc');
   oval(ctx,position-.45,eyes+8, .55,.6,'#ffffff');
  }else{
   ctx.beginPath();ctx.ellipse(position,eyes+9.5,1.65,2.6,0,0,Math.PI*2);
   ctx.strokeStyle='#efc66f';ctx.lineWidth=1.25;ctx.stroke();
  }
 }
 drawHat(ctx,appearance.hat,eyes-12.5);
 ctx.restore();
}

function drawSword(ctx:CanvasRenderingContext2D,reach:number,x:number,y:number){
 ctx.save();ctx.translate(x,y);ctx.rotate(-.55-reach*1.3);
 rounded(ctx,-1.55,-20,3.1,18,1.4,'#dbe8f1');
 rounded(ctx,-.5,-18,.75,14,.3,'#fafcfa');
 rounded(ctx,-3.25,-4,6.5,1.9,.6,'#e1bc6a');
 ctx.restore();
}

// Ankles of the neutral, walking and reaching outfit frames.
const FEET=[[.346,.652],[.394,.597],[.286,.708]] as const;

export function paintAvatar(ctx:CanvasRenderingContext2D,appearance:AvatarAppearance,head:HTMLImageElement,size:number,motion:AvatarMotion='idle',elapsed=0,portrait=false,still=false){
 const time=still?0:elapsed;
 const stride=motion==='walk'?Math.sin(time*11):motion==='jump'?.72:motion==='kick'?Math.sin(Math.min(1,time/.48)*Math.PI):0;
 const action=['use','throw','swing','slash','cast','kick'].includes(motion);
 const beat=motion==='dance'?Math.sin(time*Math.PI*4):0;
 const reach=action?Math.sin(Math.min(1,time/.52)*Math.PI):beat*.3;
 const body=appearance.style==='masculine'?1.14:appearance.style==='feminine'?.9:1;
 const bob=still?0:stride*stride*-1.7+beat*.85-(motion==='evade'?Math.sin(Math.min(1,time/.3)*Math.PI)*4:0);
 const outfit=colors[appearance.color];
 ctx.save();ctx.scale(size/100,size/100);
 if(portrait){ctx.translate(-19,-5);ctx.scale(1.38,1.38);}
 else oval(ctx,50,94,17,3.2,'#1e25384a');
 ctx.translate(0,bob+(motion==='prepare'?2:0));
 if(motion==='hurt'){ctx.translate(50,90);ctx.rotate(-.09*Math.sin(Math.min(1,time/.27)*Math.PI));ctx.translate(-50,-90);}
 const active=motion==='dance'?Math.abs(beat)>.38:reach>.38;
 const frame=active?2:Math.abs(stride)>.33?1:0;
 const flip=frame===1&&stride<0||frame===2&&beat<0;
 const outfitWidth=48*body;
 if(drawAvatarOutfit(ctx,appearance,frame,50-outfitWidth/2,54,outfitWidth,40,flip)){
  for(const [i,ankle] of FEET[frame].entries()){
   const x=50+((flip?1-ankle:ankle)-.5)*outfitWidth;
   ctx.save();ctx.translate(x,93-(frame===1&&i===0?1.2:0));ctx.scale(flip?-1:1,1);
   shoe(ctx,appearance,0,0);ctx.restore();
  }
  if(!portrait&&motion==='slash'&&active)drawSword(ctx,reach,65,71);
  drawNecklace(ctx,appearance.necklace);
  drawHead(ctx,appearance,head);
  ctx.restore();
  return;
 }
 const left=40.4+stride*2.2,right=59.6+stride*3.6;
 const pants=appearance.outfit==='formal'?'#343046':appearance.outfit==='sport'?'#42547b':'#344559';
 rounded(ctx,left-4.1,77,8.2,14+stride*1.2,3.8,pants);
 rounded(ctx,right-4.1,77,8.2,14-stride*2.1,3.8,pants);
 shoe(ctx,appearance,left-1,92+stride);shoe(ctx,appearance,right+1,92-stride*2.1);
 const hips=appearance.outfit==='robe'?36:28;
 const width=hips*body;
 const arms=motion==='throw'||motion==='cast'?reach*16:reach*7;
 rounded(ctx,45.1,56.5,9.8,9,3.2,fur[appearance.species]);
 for(const side of [-1,1]){
  const x=50+side*(width/2+1.3)+side*reach*3,y=63-arms*(side===1?1:.5)+side*stride*1.4;
  rounded(ctx,x-3.9,y,7.8,14,3.9,sheen(ctx,x-4,8,outfit));
  oval(ctx,x,y+12.9,3.6,3.8,fur[appearance.species]);
 }
 rounded(ctx,50-width/2,61,width,appearance.outfit==='robe'?24:20,7,sheen(ctx,50-width/2,width,outfit));
 if(appearance.style==='feminine')rounded(ctx,50-width*.38,72,width*.76,1.1,.5,'#ffe3ce8c');
 if(appearance.outfit==='formal'){
  rounded(ctx,47.4,61,5.2,12,1.1,'#f5eee3');rounded(ctx,49.2,63,1.7,7,1,'#ca8b61');
 }else if(appearance.outfit==='sport'){
  rounded(ctx,50-width*.41,66,width*.82,2.1,.5,'#f8e6d4');
  rounded(ctx,46,70,8,5,1.3,'#f2e6d2');
 }else if(appearance.outfit==='street'){
  oval(ctx,50,63,11,4,'#ffffff31');rounded(ctx,43,72,14,4,1.2,'#121d314a');
 }else if(appearance.outfit==='robe'){
  rounded(ctx,50-width/2,74,width,2.4,.5,'#d9b275');rounded(ctx,47.5,73.3,5,3.7,.7,'#ffe5a6');
 }else{
  rounded(ctx,49.5,62,1,16,.4,'#aadbd5');oval(ctx,56,68,2.1,2.1,'#ffd179');
 }
 if(!portrait&&motion==='slash'&&reach>0)drawSword(ctx,reach,66,74);
 drawNecklace(ctx,appearance.necklace);
 drawHead(ctx,appearance,head);
 ctx.restore();
}
