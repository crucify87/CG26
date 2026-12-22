import type {Position} from '../utils/combat';

export const FOREST_CAMERA={height:7.25,distance:10.6,targetHeight:.56} as const;
const axisLength=Math.hypot(FOREST_CAMERA.height-FOREST_CAMERA.targetHeight,FOREST_CAMERA.distance);
const vertical=(FOREST_CAMERA.height-FOREST_CAMERA.targetHeight)/axisLength;
const horizontal=FOREST_CAMERA.distance/axisLength;

export function forestHalfFov(aspect:number){return Math.max(.43,.56/Math.max(.3,aspect));}

export function forestGround(point:Position){
 return {x:(point.x-4)*1.13,z:(point.y-3)*1.12};
}

export function projectForest(point:Position,aspect:number,height=0){
 const {x,z}=forestGround(point);
 const relativeY=height-FOREST_CAMERA.height,relativeZ=z-FOREST_CAMERA.distance;
 const depth=-relativeY*vertical-relativeZ*horizontal;
 const half=forestHalfFov(aspect);
 return {
  x:50+x/(depth*half*aspect)*50,
  y:50-(relativeY*horizontal-relativeZ*vertical)/(depth*half)*50,
  scale:11.8/depth,
 };
}

