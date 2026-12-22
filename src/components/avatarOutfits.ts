import type {AvatarAppearance} from '../data/avatar';

type Outfit=AvatarAppearance['outfit'];
type OutfitColor=AvatarAppearance['color'];
const looks:Record<OutfitColor,{hue:number;saturation:number}>={
 teal:{hue:174,saturation:.52},berry:{hue:295,saturation:.43},blue:{hue:220,saturation:.54},
 gold:{hue:40,saturation:.67},ink:{hue:220,saturation:.19},rose:{hue:337,saturation:.47},
};
const images=new Map<Outfit,HTMLImageElement>();
const tinted=new WeakMap<HTMLImageElement,Map<OutfitColor,HTMLCanvasElement>>();

export function getAvatarOutfit(outfit:Outfit){
 let image=images.get(outfit);
 if(!image){
  image=new Image();
  image.decoding='async';
  image.src='/branding/zodiac/outfit-'+outfit+'-v2.webp';
  images.set(outfit,image);
 }
 return image;
}

function tintFabric(image:HTMLImageElement,tint:OutfitColor){
 if(tint==='teal')return image;
 let variants=tinted.get(image);
 if(!variants){variants=new Map();tinted.set(image,variants);}
 const cached=variants.get(tint);
 if(cached)return cached;
 const canvas=document.createElement('canvas');
 canvas.width=image.naturalWidth;canvas.height=image.naturalHeight;
 const context=canvas.getContext('2d');
 if(!context)return image;
 context.drawImage(image,0,0);
 const surface=context.getImageData(0,0,canvas.width,canvas.height),palette=looks[tint];
 for(let i=0;i<surface.data.length;i+=4){
  const [r,g,b]=[surface.data[i]/255,surface.data[i+1]/255,surface.data[i+2]/255];
  if(surface.data[i+3]<4)continue;
  const max=Math.max(r,g,b),min=Math.min(r,g,b),delta=max-min;
  if(delta<.07||max===0||g!==max&&b!==max)continue;
  const hue=(max===g?(b-r)/delta+2:(r-g)/delta+4)*60;
  if(hue<126||hue>205)continue;
  const blend=Math.min(1,(205-hue)/14,(hue-126)/14,delta/.14);
  const value=Math.min(.98,max*(tint==='gold'||tint==='rose'?1.18:.98));
  const saturation=Math.min(.8,palette.saturation*(.55+.6*delta/max));
  const chroma=value*saturation,h=palette.hue/60,x=chroma*(1-Math.abs(h%2-1)),m=value-chroma;
  const channels=h<1?[chroma,x,0]:h<2?[x,chroma,0]:h<3?[0,chroma,x]:h<4?[0,x,chroma]:h<5?[x,0,chroma]:[chroma,0,x];
  for(let c=0;c<3;c++)surface.data[i+c]=surface.data[i+c]*(1-blend)+(channels[c]+m)*255*blend;
 }
 context.putImageData(surface,0,0);
 if(variants.size>=3){
  const oldest=variants.keys().next().value;
  if(oldest)variants.delete(oldest);
 }
 variants.set(tint,canvas);
 return canvas;
}

export function drawAvatarOutfit(ctx:CanvasRenderingContext2D,appearance:AvatarAppearance,frame:0|1|2,x:number,y:number,width:number,height:number,flip:boolean){
 const image=getAvatarOutfit(appearance.outfit);
 if(!image.complete||!image.naturalWidth)return false;
 const source=tintFabric(image,appearance.color);
 const tile=image.naturalWidth/3;
 ctx.save();
 if(flip){ctx.translate(x+width,y);ctx.scale(-1,1);x=0;y=0;}
 ctx.drawImage(source,frame*tile,0,tile,image.naturalHeight,x,y,width,height);
 ctx.restore();
 return true;
}
