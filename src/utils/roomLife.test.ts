import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createResident,stepResident} from './roomLife';

test('room travel stays consistent at different frame rates and slows near furniture',()=>{
 const layout={plant:{x:.15,y:.15,flipped:false}};
 const initial=createResident();
 const coarse=stepResident(initial,layout,undefined,.3);
 let fine=initial;
 for(let i=0;i<9;i++)fine=stepResident(fine,layout,undefined,1/30);
 assert.ok(Math.hypot(coarse.x-fine.x,coarse.y-fine.y)<.0001);
 const near={...initial,x:.255,y:.235,target:'plant'};
 const nearNext=stepResident(near,layout,undefined,1/30);
 assert.ok(Math.hypot(nearNext.x-near.x,nearNext.y-near.y)<Math.hypot(fine.x-initial.x,fine.y-initial.y)/9);
});

test('activity duration is independent of rendering frequency and empty room stays still',()=>{
 const layout={plant:{x:.15,y:.15,flipped:false}};
 const using={...createResident(),x:.235,y:.235,target:'plant',phase:'using' as const,remaining:20};
 let fine=using;
 for(let i=0;i<30;i++)fine=stepResident(fine,layout,undefined,1/30) as typeof fine;
 assert.ok(Math.abs(fine.remaining-(20-1/.3))<.0001);
 const empty=stepResident(createResident(),{},undefined,1/30);
 assert.equal(empty.x,createResident().x);assert.equal(empty.y,createResident().y);
});
