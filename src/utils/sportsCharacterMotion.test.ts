import {test} from 'node:test';
import assert from 'node:assert/strict';
import {sportsAnimalPose} from './sportsCharacterMotion';
test('animal players walk only while actually moving and stop when paused',()=>{
 assert.equal(sportsAnimalPose({running:true,moved:true,sport:'soccer'}),'walk');
 assert.equal(sportsAnimalPose({running:true,moved:false,sport:'soccer',keeper:true}),'guard');
 assert.equal(sportsAnimalPose({running:false,moved:true,sport:'tennis',action:true}),'idle');
 assert.equal(sportsAnimalPose({running:true,moved:false,sport:'baseball'}),'idle');
});
test('pitcher anticipates then releases once and tennis opponent returns the ball',()=>{
 assert.equal(sportsAnimalPose({running:true,moved:false,sport:'baseball',phase:'windup'}),'windup');
 assert.equal(sportsAnimalPose({running:true,moved:false,sport:'baseball',phase:'pitch',phaseAge:.1}),'throw');
 assert.equal(sportsAnimalPose({running:true,moved:false,sport:'baseball',phase:'pitch',phaseAge:.6}),'idle');
 assert.equal(sportsAnimalPose({running:true,moved:true,sport:'tennis',action:true}),'swing');
});
