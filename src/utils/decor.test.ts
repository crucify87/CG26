import assert from 'node:assert/strict';
import {test} from 'node:test';
import type {VoxeraState} from '../types/voxera';
import {DECOR_ITEMS,decorFootprint,decorGeometry,fitDecorToFloor,floorToScreen,migrateDecor,placeDecor,purchaseDecor,screenToFloor} from './decor';
import {ROOM_ADDITIONS} from '../data/roomCatalog';
import {roomModel} from '../components/roomModels';
import {roomProjection} from '../components/roomRenderer';
function fixture():VoxeraState{return {gameCoins:2000,deco:780,points:500,placedDecorIds:['desk_monitor'],decorLayout:migrateDecor(['desk_monitor'],undefined)} as VoxeraState;}
test('기존 구매 기록을 소품별 위치로 옮기고 알 수 없는 ID는 표시하지 않는다',()=>{
 const result=migrateDecor(['desk_monitor','sofa','unknown'],undefined);assert.deepEqual(Object.keys(result),['desk_monitor','sofa']);assert.equal(result.sofa?.x,DECOR_ITEMS.find(i=>i.id==='sofa')!.position.x);
});
test('저장 위치와 반전·보관 상태를 복원하며 잘못된 좌표는 보정',()=>{
 const result=migrateDecor(['desk_monitor','sofa','plant'],{desk_monitor:{x:.4,y:.7,flipped:true},sofa:null,plant:{x:50,y:-3}});
 assert.deepEqual(result.desk_monitor,{x:.4,y:.7,flipped:true});assert.equal(result.sofa,null);assert.deepEqual(result.plant,{x:.92,y:.08,flipped:false});
 assert.ok(Number.isFinite(migrateDecor(['sofa'],{sofa:{x:NaN,y:'wrong'}}).sofa?.x));
});
test('화면 좌표와 바닥 좌표는 화면 크기와 무관하게 같은 위치로 변환',()=>{
 for(const x of [.08,.25,.5,.92])for(const y of [.08,.4,.7,.92]){const screen=floorToScreen({x,y});const floor=screenToFloor(screen.x,screen.y);assert.ok(Math.abs(floor.x-x)<.00001&&Math.abs(floor.y-y)<.00001);}
 const clipped=screenToFloor(-999,999);assert.ok(clipped.x>=.08&&clipped.x<=.92&&clipped.y>=.08&&clipped.y<=.92);
});
test('구매는 정해진 가격만 차감하고 인테리어 점수는 한 번만 지급',()=>{
 const s=fixture();const bought=purchaseDecor(s,'sofa');assert.equal(bought.gameCoins,1550);assert.equal(bought.deco,1000);assert.equal(bought.points,500);assert.ok(bought.decorLayout.sofa);assert.equal(purchaseDecor(bought,'sofa'),bought);
 assert.equal(purchaseDecor({...s,gameCoins:10},'sofa').gameCoins,10);assert.equal(purchaseDecor(s,'unknown'),s);assert.equal(purchaseDecor(s,'moodlight'),s);
});
test('소품 이동·반전·보관·재배치는 소유권·골드·포인트·점수를 바꾸지 않는다',()=>{
 const bought=purchaseDecor(fixture(),'sofa');let next=placeDecor(bought,'sofa',{x:.8,y:.6,flipped:true});assert.deepEqual(next.decorLayout.sofa,{x:.8,y:.6,flipped:true});
 next=placeDecor(next,'sofa',null);assert.equal(next.decorLayout.sofa,null);assert.ok(next.placedDecorIds.includes('sofa'));
 next=placeDecor(next,'sofa',{x:.3,y:.4,flipped:false});assert.equal(next.gameCoins,bought.gameCoins);assert.equal(next.deco,bought.deco);assert.equal(next.points,bought.points);assert.equal(purchaseDecor(next,'sofa'),next);
});
test('미보유 소품 이동과 비정상 좌표를 거부하고 배치 범위를 제한',()=>{
 const s=fixture();assert.equal(placeDecor(s,'sofa',{x:.5,y:.5,flipped:false}),s);assert.equal(placeDecor(s,'desk_monitor',{x:NaN,y:Infinity,flipped:false}),s);
 assert.deepEqual(placeDecor(s,'desk_monitor',{x:-5,y:8,flipped:false}).decorLayout.desk_monitor,{x:.08,y:.92,flipped:false});
});

test('바닥 격자는 방의 네 모서리와 일치한다',()=>{
 const corners=[[0,0,500,300],[1,0,920,480],[0,1,80,480],[1,1,500,660]];
 for(const [x,y,px,py] of corners){
  const screen=floorToScreen({x,y});
  assert.ok(Math.abs(screen.x*10-px)<.00001);
  assert.ok(Math.abs(screen.y*7.2-py)<.00001);
 }
});

test('큰 가구는 방향에 맞는 바닥 면적을 확보하고 격자에 맞춰 이동한다',()=>{
 const bed=DECOR_ITEMS.find(item=>item.id==='bed')!;
 const normal=decorFootprint(bed,false),turned=decorFootprint(bed,true);
 assert.deepEqual(turned,{x:normal.y,y:normal.x});
 assert.deepEqual(fitDecorToFloor(bed,{x:.47,y:.53,flipped:false},true),{x:.45,y:.55,flipped:false});
 assert.deepEqual(fitDecorToFloor(bed,{x:0,y:1,flipped:true}),{x:turned.x,y:1-turned.y,flipped:true});
});

test('추가 소품은 고유하며 금고를 포함해 구매·저장 가능한 3D 모델을 갖는다',()=>{
 assert.equal(ROOM_ADDITIONS.length,21);
 assert.ok(ROOM_ADDITIONS.some(item=>item.id==='safe'));
 assert.equal(new Set(DECOR_ITEMS.map(item=>item.id)).size,DECOR_ITEMS.length);
 assert.equal(new Set(DECOR_ITEMS.map(item=>item.name)).size,DECOR_ITEMS.length);
 for(const item of ROOM_ADDITIONS){
  assert.ok(roomModel(item.id).length>0,item.id);
  const bought=purchaseDecor(fixture(),item.id);
  const position={x:.4,y:.6,flipped:true,rotation:3 as const};
  const placed=placeDecor(bought,item.id,position);
  assert.deepEqual(migrateDecor(placed.placedDecorIds,placed.decorLayout)[item.id],position);
 }
});

test('회전·확대 후에도 화면의 바닥 위치를 정확히 역산한다',()=>{
 for(const angle of [0,.73,Math.PI/2,Math.PI,5.2]){
  const projection=roomProjection(540,370,{angle,pitch:.59,zoom:1.3});
  const [x,y,z]=projection.floor(projection.project([27,0,82]));
  assert.ok(Math.abs(x-27)<1e-10&&y===0&&Math.abs(z-82)<1e-10);
 }
});

test('코너와 벽의 소품은 위치에 따라 모델을 바꾸고 방 중앙에서는 기본형으로 돌아온다',()=>{
 const sofa=DECOR_ITEMS.find(item=>item.id==='sofa')!;
 const tv=DECOR_ITEMS.find(item=>item.id==='tv')!;
 const corner=decorGeometry(sofa,fitDecorToFloor(sofa,{x:0,y:0,flipped:false}));
 assert.equal(corner.shape,'corner');
 assert.ok(corner.x-corner.halfX>=0&&corner.y-corner.halfY>=0);
 assert.notDeepEqual(roomModel(sofa.id,corner.shape),roomModel(sofa.id));
 for(const [x,y,wall,rotation] of [[.14,.6,'left',3],[.6,.14,'right',0]] as const){
  const mounted=decorGeometry(tv,{x,y,flipped:false});
  assert.equal(mounted.shape,'wall');assert.equal(mounted.wall,wall);assert.equal(mounted.rotation,rotation);
 }
 assert.notDeepEqual(roomModel(tv.id,'wall'),roomModel(tv.id));
 assert.equal(decorGeometry(sofa,{x:.5,y:.5,flipped:false}).shape,'floor');
 assert.equal(decorGeometry(tv,{x:.5,y:.5,flipped:false}).shape,'floor');
});
