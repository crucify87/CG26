import {useEffect,useRef,useState} from 'react';
import {PawPrint,X} from 'lucide-react';
import {AVATAR_OPTIONS,DEFAULT_AVATAR,ZODIAC,zodiacImage,type AvatarAppearance,type Zodiac} from '../data/avatar';
import {useVoxera} from '../context/VoxeraContext';
import {AvatarCharacter} from './AvatarCharacter';
import type {AvatarMotion} from './avatarPainter';
import './avatar.css';

const groups=[
 {id:'animal',label:'동물·체형',fields:[['style','체형 스타일']]},
 {id:'face',label:'얼굴·표정',fields:[['face','얼굴'],['expression','표정'],['brows','눈썹'],['lips','입술 색']]},
 {id:'hair',label:'헤어',fields:[['hair','헤어'],['hairColor','헤어 색']]},
 {id:'clothes',label:'의상·신발',fields:[['outfit','옷'],['shoes','신발'],['color','옷 색']]},
 {id:'accessories',label:'액세서리',fields:[['glasses','안경·선글라스'],['hat','모자'],['earrings','귀걸이'],['necklace','목 장식']]},
] as const;

export function AvatarEditorLauncher(){
 const {state,setAvatarAppearance}=useVoxera();
 const [draft,setDraft]=useState<AvatarAppearance|null>(null);
 const [motion,setMotion]=useState<AvatarMotion>('idle');
 const [group,setGroup]=useState<(typeof groups)[number]['id']>('animal');
 const [portrait,setPortrait]=useState(false);
 const [feedback,setFeedback]=useState('');
 const dialog=useRef<HTMLDialogElement>(null);
 const controls=useRef<HTMLDivElement>(null);
 const active=groups.find(entry=>entry.id===group)!;
 useEffect(()=>{
  if(draft&&!dialog.current?.open)dialog.current?.showModal();
  if(!draft&&dialog.current?.open)dialog.current.close();
 },[draft]);
 const open=()=>{
  setMotion('idle');setGroup('animal');setPortrait(false);setFeedback('');
  setDraft({...state.avatarAppearance??DEFAULT_AVATAR});
 };
 const save=(appearance:AvatarAppearance|null)=>{
  setAvatarAppearance(appearance);setDraft(null);
  setFeedback(appearance?'캐릭터 외형을 저장했습니다.':'기존 토끼 외형을 복원했습니다.');
 };
 return <>
  <button type="button" className="avatar-launch" onClick={open}><PawPrint size={19} aria-hidden="true"/>캐릭터 꾸미기</button>
  <span className="sr-only" role="status">{feedback}</span>
  <dialog ref={dialog} className="avatar-dialog" aria-label="십이지 캐릭터 꾸미기" onClose={()=>setDraft(null)} onCancel={()=>setDraft(null)}>
   {draft&&<form onSubmit={event=>{event.preventDefault();save(draft);}}>
    <header className="avatar-dialog-heading"><h2>캐릭터 꾸미기</h2><button type="button" onClick={()=>setDraft(null)} aria-label="꾸미기 닫기"><X size={20}/></button></header>
    <div className="avatar-editor-layout">
     <div className="avatar-preview">
      <AvatarCharacter appearance={draft} motion={motion} portrait={portrait} label="외형 미리보기"/>
      <div className="avatar-preview-options">
       <strong>{ZODIAC[draft.species]} <small>{AVATAR_OPTIONS.style[draft.style]}</small></strong>
       <div className="avatar-preview-toggle" role="group" aria-label="미리보기 크기">
        <button type="button" aria-pressed={!portrait} onClick={()=>setPortrait(false)}>전신</button>
        <button type="button" aria-pressed={portrait} onClick={()=>setPortrait(true)}>얼굴 확대</button>
       </div>
       <label>동작 미리보기<select value={motion} onChange={event=>setMotion(event.target.value as AvatarMotion)}><option value="idle">대기</option><option value="walk">걷기</option><option value="slash">공격</option><option value="dance">리듬</option></select></label>
      </div>
     </div>
     <div className="avatar-editor-options">
      <div className="avatar-option-tabs" role="group" aria-label="꾸미기 항목">
       {groups.map(({id,label})=><button key={id} type="button" aria-pressed={group===id} onClick={()=>{
        setGroup(id);setPortrait(id==='face'||id==='hair');controls.current?.scrollTo({top:0});
       }}>{label}</button>)}
      </div>
      <div className="avatar-controls" ref={controls}>
       {group==='animal'&&<fieldset><legend>십이지 동물</legend><div className="avatar-zodiac-grid">
        {(Object.keys(ZODIAC) as Zodiac[]).map(species=><button type="button" key={species} aria-pressed={species===draft.species} onClick={()=>setDraft({...draft,species})}>
         <img src={zodiacImage(species)} alt="" width="56" height="56"/><span>{ZODIAC[species]}</span>
        </button>)}
       </div></fieldset>}
       <div className="avatar-fields">
        {active.fields.map(([field,label])=><fieldset key={field}>
         <legend>{label}</legend><div className="avatar-choice-list">
          {Object.entries(AVATAR_OPTIONS[field]).map(([value,name])=><button type="button" key={value} aria-pressed={draft[field]===value}
           onClick={()=>setDraft({...draft,[field]:value})}>{name}</button>)}
         </div>
        </fieldset>)}
       </div>
      </div>
     </div>
    </div>
    <footer className="avatar-dialog-footer">
     {state.avatarAppearance&&<button type="button" onClick={()=>save(null)}>기존 토끼 복원</button>}
     <button type="button" onClick={()=>setDraft(null)}>취소</button>
     <button type="submit" className="avatar-save">외형 저장</button>
    </footer>
   </form>}
  </dialog>
 </>;
}
