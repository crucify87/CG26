import {zodiacImage,type AvatarAppearance,type Zodiac} from '../data/avatar';

export type AvatarMotion='idle'|'walk'|'use'|'kick'|'throw'|'swing'|'dance'|'prepare'|'slash'|'cast'|'hurt'|'evade';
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
 rounded(ctx,x-6.2,y-height,12.4,height,2.5,tint);
 rounded(ctx,x-6.3,y-1.6,12.6,1.8,.75,model==='sneakers'||model==='high'?'#fff7e4':'#362c38');
 if(model==='sneakers'||model==='high')for(let i=0;i<2;i++)rounded(ctx,x-2+i*2.7,y-height+1.15,1.5,.65,.25,'#ffffff');
 if(model==='sandals')rounded(ctx,x-4.3,y-height+.4,7.8,1.1,.45,fur[appearance.species]);
}

// Relative eye centers and mouth height of each cropped zoological portrait.
const features:Record<Zodiac,[number,number,number,number]>={
 mouse:[.356,.656,.667,.83],ox:[.348,.673,.64,.869],tiger:[.354,.683,.629,.825],rabbit:[.362,.647,.676,.824],
 dragon:[.359,.664,.577,.765],snake:[.261,.754,.609,.838],horse:[.306,.712,.579,.904],sheep:[.355,.676,.653,.803],
 monkey:[.375,.644,.669,.833],rooster:[.32,.671,.61,.707],dog:[.357,.674,.662,.857],pig:[.315,.674,.617,.838],
};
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
  ctx.fillStyle=c;ctx.beginPath();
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
  ctx.closePath();ctx.fill();stroke(ctx,'#ffffff3f',.85,[38,root-3],[49,root-10,60,root-4]);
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
 if(appearance.expression==='surprised')oval(ctx,50,mouth,2.7,2.5,lip);
 else if(appearance.expression==='excited'){
  oval(ctx,50,mouth,4.2,2.9,lip);oval(ctx,50,mouth+1,2.4,.73,'#efa5a2');
 }else if(appearance.expression!=='calm'||appearance.lips!=='natural'){
  const dip=appearance.expression==='smile'?3.4:1;
  stroke(ctx,lip,appearance.lips==='natural'?1.05:1.75,[45.8,mouth],[50,mouth+dip,54.2,mouth]);
 }
 ctx.restore();
}

export function paintAvatar(ctx:CanvasRenderingContext2D,appearance:AvatarAppearance,head:HTMLImageElement,size:number,motion:AvatarMotion='idle',elapsed=0,portrait=false,still=false){
 const time=still?0:elapsed;
 const stride=motion==='walk'?Math.sin(time*11):motion==='kick'?Math.sin(Math.min(1,time/.48)*Math.PI):0;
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
 if(!portrait&&(motion==='slash'||motion==='swing')&&reach>0){
  ctx.save();ctx.translate(66,74);ctx.rotate(-.55-reach*1.3);
  rounded(ctx,-1.6,-18,3.2,17,1.5,motion==='slash'?'#e4edf7':'#ceaa79');
  rounded(ctx,-3,-3.8,6,1.9,.6,'#e1bc6a');ctx.restore();
 }
 drawHead(ctx,appearance,head);
 ctx.restore();
}
