import {test} from 'node:test';import assert from 'node:assert/strict';import React from 'react';import {renderToString} from 'react-dom/server';import {VoxeraProvider,useVoxera} from '../context/VoxeraContext';
test('앱 시작 시 저장된 게임 보상을 실제 지갑에서 이전한다',()=>{
 const original=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
 const saved={points:2500,gameCoins:3200,transactions:[{id:'refund',title:'반려 환불',subtitle:'HR 반려 포인트 반환',amount:2500,timestamp:'now'},{id:'reset',title:'복지 포인트 초기화',subtitle:'관리자 잔액 초기화',amount:-15080,timestamp:'now'},{id:'kill',title:'에메랄드 숲 늑대',subtitle:'몬스터 처치 보상',amount:380,timestamp:'now'}]};
 Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:()=>JSON.stringify(saved)}});
 let loaded:any;function Probe(){loaded=useVoxera().state;return null;}
 try{renderToString(React.createElement(VoxeraProvider,null,React.createElement(Probe)));assert.equal(loaded.points,2500);assert.equal(loaded.gameCoins,3580);assert.equal(loaded.transactions.length,2);assert.equal(loaded.gameTransactions[0].id,'kill');assert.equal(loaded.walletSeparationVersion,1);}finally{if(original)Object.defineProperty(globalThis,'localStorage',original);else Reflect.deleteProperty(globalThis,'localStorage');}
});
