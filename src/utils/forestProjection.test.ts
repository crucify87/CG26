import assert from 'node:assert/strict';
import {test} from 'node:test';
import {PerspectiveCamera, Vector3} from 'three';
import {FOREST_CAMERA,forestGround,forestHalfFov,projectForest} from '../components/forestProjection';

test('3D 월드와 전투 이름표의 투영은 PC와 좁은 화면 모두 일치한다',()=>{
 for(const aspect of [.67,1,1.9]){
  const camera=new PerspectiveCamera(Math.atan(forestHalfFov(aspect))*360/Math.PI,aspect,.1,85);
  camera.position.set(0,FOREST_CAMERA.height,FOREST_CAMERA.distance);
  camera.lookAt(0,FOREST_CAMERA.targetHeight,0);camera.updateMatrixWorld();
  for(const point of [{x:0,y:0},{x:8,y:6},{x:2,y:3}]){
   const {x,z}=forestGround(point);
   for(const height of [0,2.1]){
    const ndc=new Vector3(x,height,z).project(camera);
    const marker=projectForest(point,aspect,height);
    assert.ok(Math.abs(marker.x-(ndc.x+1)*50)<1e-7);
    assert.ok(Math.abs(marker.y-(1-ndc.y)*50)<1e-7);
    assert.ok(marker.x>=0&&marker.x<=100&&marker.y>=0&&marker.y<=100);
   }
  }
 }
});
