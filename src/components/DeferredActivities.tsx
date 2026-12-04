import {lazy} from 'react';
import {DeferredFeature} from './DeferredFeature';
const Room=lazy(()=>import('./RoomDesigner').then(module=>({default:module.RoomDesigner})));
const Arcade=lazy(()=>import('./HobbyArcade').then(module=>({default:module.HobbyArcade})));
export function RoomDesigner(props:{initialCatalog?:boolean}){return <DeferredFeature><Room {...props}/></DeferredFeature>;}
export function HobbyArcade(){return <DeferredFeature><Arcade/></DeferredFeature>;}
