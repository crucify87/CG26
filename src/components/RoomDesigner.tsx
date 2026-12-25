import {useState} from 'react';
import {useVoxera} from '../context/VoxeraContext';
import {DECOR_ITEMS,decorGeometry,decorRotation,fitDecorToFloor,type DecorPlacement} from '../utils/decor';
import {RoomItemPreview,RoomScene} from './RoomScene';
import './autonomous.css';
import './room-designer.css';

const legacyCategories:Record<string,string>={
 desk_monitor:'가구',sofa:'가구',bookshelf:'가구',bed:'가구',chair:'가구',side_table:'가구',
 espresso:'가전·생활',homebar:'가전·생활',tv:'가전·생활',aquarium:'가전·생활',
 moodlight:'장식·휴식',plant:'장식·휴식',rug:'장식·휴식',cactus:'장식·휴식',clock:'장식·휴식',easel:'장식·휴식',petbed:'장식·휴식',
};
const categories=['전체','가구','가전·생활','장식·휴식','취미·운동','보유 소품'];

export function RoomDesigner({initialCatalog=true}:{initialCatalog?:boolean}){
 const {state,buyDecor,moveDecor}=useVoxera();
 const [editing,setEditing]=useState(initialCatalog);
 const [catalog,setCatalog]=useState(initialCatalog);
 const [living,setLiving]=useState(true);
 const [category,setCategory]=useState('전체');
 const [snap,setSnap]=useState(false);
 const [selected,setSelected]=useState<string|null>(null);
 const [command,setCommand]=useState<{id:string;nonce:number}|null>(null);
 const [draft,setDraft]=useState<{id:string;position:DecorPlacement}|null>(null);
 const [message,setMessage]=useState('');
 const item=DECOR_ITEMS.find(entry=>entry.id===selected);
 const layout=draft?{...state.decorLayout,[draft.id]:draft.position}:state.decorLayout;
 const position=item?layout[item.id]:null;
 const geometry=item&&position?decorGeometry(item,position):null;
 const cornerAvailable=item&&decorGeometry(item,{x:0,y:0,flipped:false}).shape==='corner';
 const placed=DECOR_ITEMS.filter(entry=>state.placedDecorIds.includes(entry.id)&&layout[entry.id]);
 const visible=DECOR_ITEMS.filter(entry=>{
  if(category==='전체')return true;
  if(category==='보유 소품')return state.placedDecorIds.includes(entry.id);
  return ('category' in entry?entry.category:legacyCategories[entry.id])===category;
 });

 const select=(id:string)=>{
  if(selected!==id)setDraft(null);
  setSelected(id);setEditing(true);
  setMessage('방향키로 미세 조정 · Shift+방향키로 크게 이동 · 드래그로 자유 배치');
 };
 const place=(id:string,point:Pick<DecorPlacement,'x'|'y'>,commit:boolean,useSnap=snap)=>{
  const entry=DECOR_ITEMS.find(candidate=>candidate.id===id);
  if(!entry)return;
  const previous=layout[id]??{...entry.position,flipped:false};
  const next=fitDecorToFloor(entry,{...previous,...point},useSnap);
  if(commit){moveDecor(id,next);setDraft(null);setMessage(entry.name+' 위치를 저장했습니다.');}
  else setDraft({id,position:next});
 };
 const turn=(quarter:0|1|2|3,wall=false)=>{
  if(!item)return;
  const previous=position??{...item.position,flipped:false};
  const next={...previous,rotation:quarter,flipped:quarter%2===1};
  if(wall){
   const supportsWall=decorGeometry(item,{x:0,y:0,flipped:false}).shape==='wall';
   if(quarter%2===1){next.x=0;if(supportsWall)next.y=Math.max(.23,next.y);}
   else{next.y=0;if(supportsWall)next.x=Math.max(.23,next.x);}
  }
  moveDecor(item.id,fitDecorToFloor(item,next));
  setDraft(null);setMessage(wall?'선택한 벽을 따라 정렬했습니다.':'소품 방향을 저장했습니다.');
 };
 const useItem=(id:string)=>{
  setLiving(true);setCommand({id,nonce:Date.now()});
  setMessage(DECOR_ITEMS.find(entry=>entry.id===id)?.name+' 쪽으로 이동합니다.');
 };
 return <section className="room-designer" aria-label="3D 인테리어 자유 배치">
  <div className="room-designer-heading">
   <h2>내가 꾸미는 3D 공간</h2>
   <button type="button" aria-pressed={editing} onClick={()=>{
    setEditing(!editing);setDraft(null);setMessage(editing?'배치를 저장했습니다.':'소품을 선택해 위치나 방향을 바꾸세요.');
   }}>{editing?'배치 완료':'배치 편집'}</button>
  </div>
  <RoomScene avatar={state.avatarAppearance} items={DECOR_ITEMS} layout={layout} editing={editing} selected={selected} living={living} command={command} onSelect={select} onPlace={place} onUse={useItem} onCancel={()=>setDraft(null)}/>
  {editing&&<div className="room-layout-controls">
   <p>소품 선택 후 방향키로 미세 조정 · Shift+방향키로 크게 이동 · 위치 자동 저장</p>
   <label className="room-grid-snap"><input type="checkbox" checked={snap} onChange={event=>setSnap(event.target.checked)}/> 격자에 맞추기</label>
   <label>배치된 소품<select value={position?selected??'':''} onChange={event=>event.target.value?select(event.target.value):setSelected(null)}>
    <option value="">소품 선택</option>{placed.map(entry=><option key={entry.id} value={entry.id}>{entry.name}</option>)}
   </select></label>
  </div>}
  <div className="room-life-controls"><button type="button" aria-pressed={living} onClick={()=>setLiving(!living)}>{living?'캐릭터 생활 켜짐':'캐릭터 생활 켜기'}</button>
   <p>{editing?'배치를 완료하면 캐릭터가 방에서 생활을 시작합니다.':'소품을 누르면 캐릭터가 그쪽으로 이동합니다.'}</p>
  </div>
  <p className="room-designer-message" role="status">{message||'시점 모드에서 드래그해 방을 돌려 보세요.'}</p>
  {editing&&item&&<div className="room-selection">
   <div><RoomItemPreview id={item.id} name={item.name} shape={geometry?.shape}/><strong>{item.name}</strong></div>
   {geometry?.shape==='corner'&&<p className="room-fit-status">두 벽에 맞춘 코너형</p>}
   {geometry?.shape==='wall'&&<p className="room-fit-status">{geometry.wall==='left'?'왼쪽':'오른쪽'} 벽에 맞춘 벽걸이형</p>}
   <div className="room-selection-actions">
    <button type="button" onClick={()=>turn(((decorRotation(position??{...item.position,flipped:false})+3)%4) as 0|1|2|3)}>왼쪽으로 90°</button>
    <button type="button" onClick={()=>turn(((decorRotation(position??{...item.position,flipped:false})+1)%4) as 0|1|2|3)}>오른쪽으로 90°</button>
    <button type="button" onClick={()=>turn(3,true)}>왼쪽 벽에 붙이기</button>
    <button type="button" onClick={()=>turn(0,true)}>오른쪽 벽에 붙이기</button>
    {cornerAvailable&&<button type="button" onClick={()=>place(item.id,{x:0,y:0},true,false)}>코너에 맞추기</button>}
    {position&&<button type="button" onClick={()=>{moveDecor(item.id,null);setSelected(null);setDraft(null);setMessage('소품을 보관함에 넣었습니다.');}}>보관하기</button>}
   </div>
   {position&&<div className="room-position-controls">
    <label>바닥 X축 위치<input type="range" min="8" max="92" value={Math.round(position.x*100)} onChange={event=>place(item.id,{x:Number(event.target.value)/100,y:position.y},true,false)}/></label>
    <label>바닥 Y축 위치<input type="range" min="8" max="92" value={Math.round(position.y*100)} onChange={event=>place(item.id,{x:position.x,y:Number(event.target.value)/100},true,false)}/></label>
   </div>}
  </div>}
  <div className="room-catalog-heading">
   <button aria-expanded={catalog} onClick={()=>setCatalog(!catalog)}>{catalog?'소품 보관함 접기':'소품 구매·보관함 열기'}</button>
   <span>{state.gameCoins.toLocaleString()} G · {placed.length}개 배치</span>
  </div>
  {catalog&&<>
   <div className="room-catalog-filters" role="group" aria-label="소품 분류">
    {categories.map(label=><button key={label} aria-pressed={category===label} onClick={()=>setCategory(label)}>{label}</button>)}
   </div>
   <div className="room-catalog">
    {visible.map(entry=>{
     const owned=state.placedDecorIds.includes(entry.id);
     const locked='requiredDeco' in entry&&state.deco<(entry.requiredDeco||0);
     return <article key={entry.id}>
      <RoomItemPreview id={entry.id} name={entry.name}/>
      <div><h3>{entry.name}</h3>
       <p>{owned?(layout[entry.id]?'방에 배치됨':'보관 중'):locked?'인테리어 1,000점에 해금':entry.cost.toLocaleString()+' G · 인테리어 +'+entry.gain+'점'}</p>
       <button disabled={locked&&!owned} onClick={()=>{
        if(owned){select(entry.id);return;}
        const result=buyDecor(entry.id,entry.cost,entry.gain,entry.name);
        if(result.ok)select(entry.id);setMessage(result.message);
       }}>{owned?'선택·위치 변경':locked?'해금 필요':'구매 후 배치'}</button>
      </div>
     </article>;
    })}
    {visible.length===0&&<p>해당 분류의 소품이 없습니다.</p>}
   </div>
  </>}
 </section>;
}
