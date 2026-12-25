import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createResident,stepResident} from './roomLife';
import {residentRoute,roomObstacles,roomPointFree,roomSegmentFree} from './roomNavigation';

test('room travel stays consistent at different frame rates and slows near furniture',()=>{
 const layout={plant:{x:.15,y:.15,flipped:false}};
 const initial=createResident();
 const coarse=stepResident(initial,layout,undefined,.3);
 let fine=initial;
 for(let i=0;i<9;i++)fine=stepResident(fine,layout,undefined,1/30);
 assert.ok(Math.hypot(coarse.x-fine.x,coarse.y-fine.y)<.0001);
 const goal=residentRoute(layout,'plant',initial).path.at(-1)!;
 const near={...initial,x:goal.x,y:goal.y+.02,target:'plant'};
 const nearNext=stepResident(near,layout,undefined,1/30);
 assert.ok(Math.hypot(nearNext.x-near.x,nearNext.y-near.y)<Math.hypot(fine.x-initial.x,fine.y-initial.y)/9);
});

test('activity duration is independent of rendering frequency and empty room stays still',()=>{
 const layout={plant:{x:.15,y:.15,flipped:false}};
 let using=createResident();
 for(let i=0;i<600&&using.phase!=='using';i++)using=stepResident(using,layout,undefined,.1);
 assert.equal(using.phase,'using');
 let fine=using;
 for(let i=0;i<30;i++)fine=stepResident(fine,layout,undefined,1/30) as typeof fine;
 assert.ok(Math.abs(fine.remaining-(20-1/.3))<.0001);
 const empty=stepResident(createResident(),{},undefined,1/30);
 assert.equal(empty.x,createResident().x);assert.equal(empty.y,createResident().y);
});

test('가구 크기와 회전을 반영한 안전 위치까지 관통 없이 이동한다',()=>{
 for(const rotation of [0,1,2,3] as const){
  const layout={desk_monitor:{x:.5,y:.5,flipped:false,rotation},sofa:{x:.5,y:.78,flipped:false}};
  let resident={...createResident(),x:.25,y:.7};
  const obstacles=roomObstacles(layout);
  for(let tick=0;tick<1200&&resident.phase!=='using';tick++){
   const next=stepResident(resident,layout,tick===0?'desk_monitor':undefined,1/30);
   assert.ok(roomPointFree(next,obstacles));
   assert.ok(roomSegmentFree(resident,next,obstacles));
   resident=next;
  }
  assert.equal(resident.phase,'using');
 }
});

test('처음 위치나 새 배치가 가구 안이면 가까운 빈 바닥으로 이동한다',()=>{
 const layout={desk_monitor:{x:.5,y:.7,flipped:false}};
 const next=stepResident(createResident(),layout,'desk_monitor',1/30);
 assert.ok(roomPointFree(next,roomObstacles(layout)));
});
