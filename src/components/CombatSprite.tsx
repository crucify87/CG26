import {memo} from 'react';
import type { MonsterInfo } from '../types/voxera';

type Kind = MonsterInfo['kind'] | 'hero';
const COLORS: Partial<Record<Kind, string>> = { hero: '#4f72eb', slime: '#48c7e7', wolf: '#7f9b9f', bat: '#b286ec', golem: '#94a9b9', yeti: '#d5edf8', wisp: '#6de9ff', knight: '#727fd8', robot: '#58cfae', spider: '#e17ed8', lava: '#f28d47', dragon: '#ffc45c', imp: '#f37585' };

// Local vector sprites: no image downloads or sprite-sheet decoding during combat.
export const CombatSprite=memo(function CombatSprite({ kind, attack, boss=false }: { boss?:boolean; kind: Kind; attack?: 'basic' | 'skill' }) {
  return <svg viewBox="0 0 64 64" aria-hidden="true" className={`combat-sprite sprite-${kind} ${attack?'hero-attacking hero-attack-'+attack:''}`} shapeRendering="crispEdges">
    <ellipse cx="32" cy="57" rx="23" ry="5" fill="#092b3055"/>
    <g fill={COLORS[kind]??(boss?'#ce9c65':'#8099cb')} stroke="#152e44" strokeWidth="2" strokeLinejoin="round">
      {kind === 'hero' ? <g className="hero-body-motion">
        <path d="M20 31h24v19H20z"/><path d="M22 48h8v9H19v-5m15-4h8v9H31v-5" fill="#263e6d"/>
        <path d="M19 12h26v20H19z" fill="#ffe0b2"/><path d="M17 9h30v9H34v-4H17z" fill="#493a49"/>
        <path d="M26 22v4m12-4v4"/><path d="M22 32l10 10 10-10" fill="#b9d8ff"/>
        <path d="M12 35h9v16h-9z" fill="#76a1e7"/><g className="hero-weapon-arm"><path d="M41 33h9v14h-9z" fill="#76a1e7"/><path d="M45 42h8v7h-8z" fill="#ffe0b2"/><path d="M48 44l9-26 4 2-9 26z" fill="#e7f9ff"/><path d="M44 44l12 4" stroke="#ffc358" strokeWidth="4"/></g>
      </g> : kind === 'slime' ? <>
        <path d="M10 48V33h6V21h11v-5h15v9h7v9h5v15l-8 5H18z"/><path d="M18 29h8v-6h8" stroke="#c8faff" strokeWidth="4"/><path d="M22 38v7m19-7v7"/><path d="M28 47h9"/>
      </> : kind === 'wolf' ? <>
        <path d="M11 26l5-17 13 13h9L50 9l4 19-5 23-17 5-18-8z"/><path d="M20 37h24l-5 15H26z" fill="#d6e8e9"/><path d="M20 29h6m13 0h6" stroke="#fff3b1" strokeWidth="4"/><path d="M28 39h8l-4 5z" fill="#17283b"/>
      </> : kind === 'bat' ? <>
        <path d="M25 27L5 13v31l12-8 7 13h16l7-13 12 8V13L39 27z"/><path d="M25 24l-1-12 9 8 9-8-2 13v21H25z"/><path d="M27 30h4m5 0h4" stroke="#ffcf79" strokeWidth="3"/><path d="M30 40h7l-3 7z" fill="white"/>
      </> : kind === 'wisp' ? <>
        <path d="M31 5l7 17 10-6-1 16 9 9-9 13H18L9 41l12-16 1-12 7 9z"/><path d="M24 33h5m9 0h5" stroke="#fff" strokeWidth="4"/><path d="M26 46l7-8 7 8-7 7z" fill="#c9fbff"/>
      </> : kind === 'spider' ? <>
        <path d="M22 27L8 17 4 31m17 5L5 39v15m37-27 14-10 4 14M43 36l16 3v15" fill="none" strokeWidth="5"/><path d="M19 22h26v28H19z"/><path d="M23 29h6m6 0h6" stroke="#afffe8" strokeWidth="4"/><path d="M25 42h14"/>
      </> : kind === 'dragon' ? <>
        <path d="M22 34L5 13v34l19-5m16-8 19-21v34l-19-5" fill="#d58144"/><path d="M21 22l-2-14 12 9 13-9-1 18 5 25H17z"/><path d="M19 20h25v17H19z"/><path d="M23 27h5m9 0h5" stroke="#fff" strokeWidth="4"/><path d="M25 41h14l-7 12z" fill="#ffe8a0"/>
      </> : kind === 'imp' ? <>
        <path d="M18 24L12 7l16 11h9L52 7l-6 20 3 19-17 10-17-10z"/><path d="M20 29h7m10 0h7" stroke="#fff3a7" strokeWidth="4"/><path d="M25 44h15l-8 7z" fill="white"/><path d="M49 44l10 3-1-12" fill="none" strokeWidth="4"/>
      </> : <>
        <path d="M17 29h30v22H17zM7 29h10v20H7zm40 0h10v20H47zM19 50h10v8H19zm17 0h10v8H36z"/>
        <path d={kind === 'yeti' ? 'M18 14l7-6h15l7 9v17H18z' : 'M18 11h28v23H18z'}/>
        <path d="M22 21h20v7H22z" fill={kind === 'lava' ? '#ffdb62' : kind === 'robot' ? '#a8ffe2' : '#263956'}/>
        {kind === 'yeti' && <path d="M24 30h16v8H24z" fill="#7d94ac"/>}
        {kind === 'golem' && <path d="M23 36l8 5 10-4m-8-22-3 8" fill="none"/>}
        {(kind === 'knight' || kind === 'lava') && <path d="M31 12v18m-7 10h16m-8-5v15" fill="none" stroke="#e0eaff" strokeWidth="3"/>}
        {kind === 'robot' && <><path d="M31 11V5m-5 0h10"/><path d="M26 38h12v7H26z" fill="#d4ffe6"/></>}
      </>}
    </g>
    {boss&&<g stroke="#735132" strokeWidth="1" fill="#ffd476"><path d="M19 13l-3-9 9 5 7-8 7 8 9-5-3 9z"/><path d="M26 39l6-5 6 5-6 9z" fill="#fff0ad"/><path d="M9 31l7-5 4 8-7 5z M44 34l4-8 7 5-4 8z"/></g>}
  </svg>;
});
