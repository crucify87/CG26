import {test} from 'node:test';
import assert from 'node:assert/strict';
import type {VoxeraState} from '../types/voxera';
import {additionalGameAchievements} from './gameAchievements';
import {xpAtLevel} from './progression';

const state={
 hunterXp:0,kills:0,inventoryIds:[],equippedIds:{weapon:null},placedDecorIds:[],deco:0,creativity:50,
} as unknown as VoxeraState;

test('새 게임 업적은 서로 다른 20개이며 시작 시 미달성이다',()=>{
 const entries=additionalGameAchievements(state);
 assert.equal(entries.length,20);
 assert.equal(new Set(entries.map(entry=>entry.id)).size,20);
 assert.ok(entries.every(entry=>entry.cur<entry.max&&entry.rewardPts>0));
});

test('기존 저장 기록으로 업적을 계산하고 중복 장비와 소품을 중복 집계하지 않는다',()=>{
 const progressed={...state,kills:100,hunterXp:xpAtLevel(25),inventoryIds:Array(20).fill('sword1'),
  placedDecorIds:Array(20).fill('desk'),deco:3500,creativity:90};
 const entries=additionalGameAchievements(progressed);
 assert.equal(entries.find(entry=>entry.id==='t_hunt_100')?.cur,100);
 assert.equal(entries.find(entry=>entry.id==='t_level_25')?.cur,25);
 assert.equal(entries.find(entry=>entry.id==='t_level_50')?.cur,25);
 assert.equal(entries.find(entry=>entry.id==='t_collection_15')?.cur,1);
 assert.equal(entries.find(entry=>entry.id==='t_decor_8')?.cur,1);
 assert.equal(entries.find(entry=>entry.id==='t_interior_3500')?.cur,3500);
 assert.equal(entries.find(entry=>entry.id==='t_creativity_100')?.cur,90);
});
