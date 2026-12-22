import {memo} from 'react';
import type { GearItem, GearSlot } from '../types/voxera';

const shapes:Record<GearSlot,string>={
 weapon:'M29 9h6v30h-6z M20 38h24v6H20z M29 44h6v13h-6z',
 helmet:'M13 30V20l9-10h20l9 10v25H39V32H25v13H13z M10 27h44v6H10z',
 armor:'M23 10l9 6 9-6 15 10-7 14-7-4v24H22V30l-7 4-7-14z',
 shield:'M12 13l20-5 20 5v22L42 49 32 57 22 49 12 35z',
 boots:'M12 12h14v26l8 5v11H9V40z M37 10h14v26l8 5v11H34V38z',
 belt:'M7 24h50v18H7z M23 20h18v26H23z',
 ring:'M32 23a16 16 0 1 0 0 32 16 16 0 0 0 0-32z M32 30a9 9 0 1 1 0 18 9 9 0 0 1 0-18z M22 17l10-9 10 9-10 12z',
 necklace:'M15 10h6v17l11 13 11-13V10h6v20L35 46h-6L15 30z M25 42h14v14H25z',
};
function weaponShape(item:GearItem){
 if(item.kind.includes('도끼'))return 'M28 9h7v48h-7z M20 9l-10 8v17l18-5V14z M35 14v15l18 5V17L43 9z';
 if(item.kind.includes('활'))return 'M18 7l24 12 8 13-8 13-24 12 5-12 13-7 4-6-4-6-13-7z M17 8h3v48h-3z M10 30h34v4H10z';
 if(item.kind.includes('총'))return 'M8 23h37v-5h8v8h7v7H39v8H27l-5 15H12l5-23H8z M28 34v3h7v-3z';
 if(item.kind.includes('단검'))return 'M34 7l8 14-11 18-7-5z M17 33l22 9-3 6-22-9z M19 41l7 3-5 13-7-3z';
 return shapes.weapon;
}
export const GearImage=memo(function GearImage({item,slot,className=''}:{item?:GearItem|null;slot?:GearSlot;className?:string}){
 const kind=item?.slot||slot||'weapon';
 const seed=[...(item?.id||kind)].reduce((sum,c)=>sum+c.charCodeAt(0),0);
 const legend=item?.rarity==='legendary';
 const base=item?.id.startsWith('starter')?'#bd9065':legend?'#f8c95e':['#8bb7d9','#80c9b1','#b59ee1','#db8f9c','#9cb4da'][seed%5];
 const gem=legend?['#65e6a1','#87e2ff','#c6a2ff','#ff855f'][seed%4]:['#ee728d','#70daff','#c8a2ff','#8ce4bd'][seed%4];
 if(item?.image)return <img src={item.image} className={['gear-image','hunt-gear-art',legend?'gear-image-legendary':'',className].join(' ')} alt={item.name+' 이미지'} loading="lazy"/>;
 return <svg className={`gear-image ${legend?'gear-image-legendary':''} ${!item?'gear-image-empty':''} ${className}`} viewBox="0 0 72 72" role="img" aria-label={item?item.name+' 이미지':'빈 장비 슬롯'}>
   <rect x="1" y="1" width="70" height="70" rx="13" fill={legend?'#332b1a':item?'#202b3e':'#283040'} stroke={legend?'#e9b84b':'#4c5c78'}/>
   <path d="M8 54L54 8M18 64L64 18" stroke={legend?'#645025':'#2c3b50'} strokeWidth="7"/>
   <g transform="translate(4 4)" stroke="#142032" strokeWidth="2" strokeLinejoin="round" fill={base} fillRule="evenodd" shapeRendering="crispEdges">
     <path d={kind==='weapon'&&item?weaponShape(item):shapes[kind]}/>
     {['helmet','armor','shield','belt'].includes(kind)&&<><path d="M29 22h6v17h-6z" fill={gem}/><path d="M18 22h5v4h-5z M41 22h5v4h-5z" fill="#eef6ff" stroke="none"/></>}
     {kind==='ring'&&<path d="M25 17l7-6 7 6-7 8z" fill={gem}/>}
     {kind==='necklace'&&<path d="M28 45h8v8h-8z" fill={gem}/>}
     {kind==='boots'&&<path d="M12 22h13v4H12z M37 20h13v4H37z" fill={gem}/>}
     {kind==='weapon'&&<path d="M29 39h6v5h-6z" fill={gem}/>}
   </g>
   {item&&<g fill={gem}><rect x="8" y="9" width="3" height="3"/><rect x="59" y={12+seed%6} width="4" height="4"/></g>}
   {legend&&<path d="M58 49l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" fill="#ffe7a0"/>}
 </svg>;
});
