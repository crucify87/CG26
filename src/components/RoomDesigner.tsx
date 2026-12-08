import {RoomResident} from './RoomResident';
import './autonomous.css';
import {useRef,useState} from 'react';
import {useVoxera} from '../context/VoxeraContext';
import {DECOR_ITEMS,floorToScreen,screenToFloor} from '../utils/decor';
import type {DecorPlacement} from '../utils/decor';
import {DecorArt} from './DecorArt';
import './room-designer.css';

export function RoomDesigner({initialCatalog=true}:{initialCatalog?:boolean}){
 const {state,buyDecor,moveDecor}=useVoxera();const [editing,setEditing]=useState(initialCatalog);const [catalog,setCatalog]=useState(initialCatalog);
 const [living,setLiving]=useState(true);const [residentCommand,setResidentCommand]=useState<{id:string;nonce:number}|null>(null);
 const [category,setCategory]=useState('전체');
 const categories:Record<string,string[]>={'가구':['desk_monitor','sofa','bookshelf','bed','chair','side_table'],'가전·생활':['espresso','homebar','tv','aquarium'],'장식·휴식':['moodlight','plant','rug','cactus','clock','easel','petbed']};
 const visibleItems=DECOR_ITEMS.filter(i=>category==='전체'||(category==='보유 소품'?state.placedDecorIds.includes(i.id):categories[category]?.includes(i.id)));
 const [selected,setSelected]=useState<string|null>(null);const [message,setMessage]=useState('보유한 소품을 선택하고 방 안의 원하는 위치에 배치하세요.');
 const [draft,setDraft]=useState<{id:string;position:DecorPlacement}|null>(null);const board=useRef<HTMLDivElement>(null);
 const drag=useRef<{id:string;pointer:number;offsetX:number;offsetY:number;position:DecorPlacement}|null>(null);
 const item=DECOR_ITEMS.find(i=>i.id===selected);const position=draft?.id===selected?draft.position:selected?state.decorLayout[selected]:null;
 const select=(id:string)=>{setSelected(id);setEditing(true);setMessage('방의 위치를 누르거나 소품을 드래그하세요. 방향키로도 이동할 수 있습니다.');};
 const coordinate=(clientX:number,clientY:number,offsetX=0,offsetY=0)=>{const rect=board.current!.getBoundingClientRect();return screenToFloor((clientX-offsetX-rect.left)/rect.width*100,(clientY-offsetY-rect.top)/rect.height*100);};
 const placed=DECOR_ITEMS.filter(i=>state.placedDecorIds.includes(i.id)&&state.decorLayout[i.id]);
 return <section className="room-designer" aria-label="인테리어 자유 배치">
  <div className="room-designer-heading"><div><span>MY ROOM · INTERIOR</span><h2>내가 꾸미는 공간</h2></div><button aria-pressed={editing} onClick={()=>{setEditing(!editing);setDraft(null);drag.current=null;setMessage(editing?'배치를 저장했습니다.':'소품을 선택해 드래그하거나 원하는 바닥 위치를 누르세요.');}}>{editing?'배치 완료':'배치 편집'}</button></div>
  <div className={'design-room '+(editing?'is-editing':'')} ref={board} role="group" aria-label="소품 배치 공간" onClick={e=>{if(!editing||!selected||drag.current)return;const next={...coordinate(e.clientX,e.clientY),flipped:state.decorLayout[selected]?.flipped||false};moveDecor(selected,next);setMessage((item?.name||'소품')+' 위치를 저장했습니다.');}}>
   <svg viewBox="0 0 1000 720" className="design-room-background" aria-hidden="true">
    <defs><linearGradient id="room-wall-left" x2="1" y2="1"><stop stopColor="#f5eadc"/><stop offset="1" stopColor="#d7c9ba"/></linearGradient><linearGradient id="room-wall-right" x2="0" y2="1"><stop stopColor="#e2e6e5"/><stop offset="1" stopColor="#c2d0ce"/></linearGradient><pattern id="room-boards" width="70" height="22" patternUnits="userSpaceOnUse" patternTransform="rotate(27)"><rect width="70" height="22" fill="#d6b997"/><path d="M0 0h70v22H0z" fill="none" stroke="#bea184" strokeWidth="1"/></pattern></defs>
    <rect width="1000" height="720" fill="#e9e6e2"/>
    <ellipse cx="500" cy="645" rx="390" ry="32" fill="#aeb4b24d"/>
    <path d="M80 480V240L500 60v240z" fill="url(#room-wall-left)"/><path d="M500 60l420 180v240L500 300z" fill="url(#room-wall-right)"/>
    <path d="M80 480l420-180 420 180-420 180z" fill="url(#room-boards)"/>
    <path d="M80 480v13l420 180 420-180v-13L500 660z" fill="#a58b71"/>
    <path d="M80 480l420-180 420 180M500 60v240" fill="none" stroke="#b5b3a8" strokeWidth="4"/>
    <path d="M80 470l420-180 420 180" fill="none" stroke="#f0e9df" strokeWidth="9"/>
    <path d="M615 148l180 76v127l-180-76z" fill="#f5f2e8" stroke="#a9bfc2" strokeWidth="8"/>
    <path d="M625 163l160 67v103l-160-67z" fill="#badbe5"/>
    <path d="M625 240l160 67v26l-160-67z" fill="#8cb6a6"/><path d="M705 196v103m-80-84 160 67" stroke="#f7f3e9" strokeWidth="6"/>
    <path d="M180 272l92-40v94l-92 40z" fill="#f5efe5" stroke="#b2a591" strokeWidth="6"/><path d="M196 333l22-42 20 10 17-28v44z" fill="#8ba99a"/>
    {editing&&<g stroke="#ffffff50" strokeWidth="1" fill="none">{Array.from({length:9},(_,i)=>{const k=(i+1)/10;const a=floorToScreen({x:k,y:0}),b=floorToScreen({x:k,y:1}),c=floorToScreen({x:0,y:k}),d=floorToScreen({x:1,y:k});return <path key={i} d={'M'+a.x*10+' '+a.y*7.2+'L'+b.x*10+' '+b.y*7.2+'M'+c.x*10+' '+c.y*7.2+'L'+d.x*10+' '+d.y*7.2}/>;})}</g>}
   </svg>
   <span className="room-stage-label">{editing?'편집 중 · 소품을 원하는 곳으로':'MY PERSONAL SPACE'}</span>
   {placed.map(decor=>{
    const p=draft?.id===decor.id?draft.position:state.decorLayout[decor.id]!;const screen=floorToScreen(p);
    return <button key={decor.id} className={'placed-decor '+(selected===decor.id&&editing?'is-selected':'')} style={{left:screen.x+'%',top:screen.y+'%',width:decor.width+'%',zIndex:decor.id==='rug'?1:Math.round((p.x+p.y)*100)+2}} aria-label={decor.name+' · '+(editing?'드래그 또는 방향키로 이동':'배치된 소품')} aria-pressed={editing&&selected===decor.id} onClick={e=>{e.stopPropagation();if(editing)select(decor.id);else{setLiving(true);setResidentCommand({id:decor.id,nonce:Date.now()});setMessage(decor.name+' 소품을 사용하러 갑니다.');}}}
     onKeyDown={e=>{if(!editing)return;const direction:Record<string,[number,number]>={ArrowLeft:[-.025,0],ArrowRight:[.025,0],ArrowUp:[0,-.025],ArrowDown:[0,.025]};if(direction[e.key]){e.preventDefault();e.stopPropagation();setSelected(decor.id);moveDecor(decor.id,{...p,x:p.x+direction[e.key][0],y:p.y+direction[e.key][1]});}if(e.key==='Escape'){e.stopPropagation();setSelected(null);}if(e.key==='Delete'){e.preventDefault();moveDecor(decor.id,null);setMessage('소품을 보관함에 넣었습니다.');}}}
     onPointerDown={e=>{if(!editing)return;e.preventDefault();e.stopPropagation();select(decor.id);e.currentTarget.setPointerCapture(e.pointerId);const rect=board.current!.getBoundingClientRect();drag.current={id:decor.id,pointer:e.pointerId,offsetX:e.clientX-(rect.left+screen.x/100*rect.width),offsetY:e.clientY-(rect.top+screen.y/100*rect.height),position:p};}}
     onPointerMove={e=>{const d=drag.current;if(!d||d.id!==decor.id||e.pointerId!==d.pointer)return;const next={...coordinate(e.clientX,e.clientY,d.offsetX,d.offsetY),flipped:d.position.flipped};d.position=next;setDraft({id:decor.id,position:next});}}
     onPointerUp={e=>{e.stopPropagation();const d=drag.current;if(!d||d.id!==decor.id)return;moveDecor(d.id,d.position);drag.current=null;setDraft(null);setMessage(decor.name+' 위치를 저장했습니다.');}}
     onPointerCancel={()=>{drag.current=null;setDraft(null);}} onLostPointerCapture={()=>{drag.current=null;setDraft(null);}}>
      <div style={{transform:p.flipped?'scaleX(-1)':undefined}}><DecorArt id={decor.id} name={decor.name}/></div>{editing&&selected===decor.id&&<span className="placed-decor-name">{decor.name}</span>}
    </button>;
   })}
   <RoomResident layout={state.decorLayout} paused={editing||!living} command={residentCommand}/>
  </div>
  <div className="room-life-controls"><button type="button" aria-pressed={living} onClick={()=>setLiving(!living)}>{living?'캐릭터 생활 켜짐':'캐릭터 생활 켜기'}</button><p>{editing?'배치 편집 중에는 캐릭터가 쉬어요. 배치 완료 후 생활을 시작합니다.':'캐릭터가 배치한 소품을 찾아가 사용합니다. 소품을 누르면 해당 활동을 시킬 수 있어요.'}</p></div>
  <p className="room-designer-message" role="status">{message}</p>
  {editing&&item&&<div className="room-selection"><div><DecorArt id={item.id} name={item.name}/><strong>{item.name}</strong></div><div className="room-selection-actions"><button onClick={()=>{moveDecor(item.id,{...(position||item.position),flipped:!position?.flipped});setMessage('소품 방향을 변경했습니다.');}}>좌우 반전</button><button onClick={()=>{moveDecor(item.id,null);setSelected(null);setMessage('소품을 보관함에 넣었습니다. 다시 배치할 수 있습니다.');}}>보관하기</button></div>{position&&<div className="room-position-controls"><label>가로 위치<input type="range" min="8" max="92" value={Math.round(position.x*100)} onChange={e=>moveDecor(item.id,{...position,x:Number(e.target.value)/100})}/></label><label>세로 위치<input type="range" min="8" max="92" value={Math.round(position.y*100)} onChange={e=>moveDecor(item.id,{...position,y:Number(e.target.value)/100})}/></label></div>}</div>}
  <div className="room-catalog-heading"><button aria-expanded={catalog} onClick={()=>setCatalog(!catalog)}>{catalog?'소품 보관함 접기':'소품 구매·보관함 열기'}</button><span>{state.gameCoins.toLocaleString()} G · {placed.length}개 배치</span></div>
  {catalog&&<><div className="room-catalog-filters" role="group" aria-label="소품 분류">{['전체',...Object.keys(categories),'보유 소품'].map(label=><button key={label} aria-pressed={category===label} onClick={()=>setCategory(label)}>{label}</button>)}</div><div className="room-catalog">{visibleItems.map(decor=>{const owned=state.placedDecorIds.includes(decor.id);const locked='requiredDeco' in decor&&state.deco<(decor.requiredDeco||0);return <article key={decor.id}><DecorArt id={decor.id} name={decor.name}/><div><h3>{decor.name}</h3><p>{owned?(state.decorLayout[decor.id]?'방에 배치됨':'보관 중'):locked?'인테리어 1,000점에 해금':decor.cost.toLocaleString()+' G · 인테리어 +'+decor.gain+'점'}</p><button disabled={locked&&!owned} onClick={()=>{if(owned){select(decor.id);return;}const result=buyDecor(decor.id,decor.cost,decor.gain,decor.name);setMessage(result.message);if(result.ok){setSelected(decor.id);setEditing(true);}}}>{owned?'선택·위치 변경':locked?'해금 필요':'구매 후 배치'}</button></div></article>;})}{visibleItems.length===0&&<p>해당 분류의 소품이 없습니다.</p>}</div></>}
  <p className="room-designer-help">PC 드래그 · 모바일 터치 드래그 · 소품 선택 후 바닥 누르기 · 선택한 소품은 방향키로 미세 이동. 로그인 계정에 연결하면 배치도 클라우드에 저장됩니다.</p>
 </section>;
}
