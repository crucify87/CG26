import assert from 'node:assert/strict';
import {test} from 'node:test';
import type {VoxeraState} from '../types/voxera';
import {DECOR_ITEMS,floorToScreen,migrateDecor,placeDecor,purchaseDecor,screenToFloor} from './decor';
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
