import {test} from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {AVATAR_OPTIONS,DEFAULT_AVATAR,normalizeAvatar,ZODIAC,zodiacImage,type Zodiac} from './avatar';

test('십이지 동물 12종의 로컬 얼굴 이미지와 외형 저장 데이터를 확인한다',()=>{
 const species=Object.keys(ZODIAC) as Zodiac[];
 assert.equal(species.length,12);
 for(const animal of species){
  assert.ok(existsSync('public'+zodiacImage(animal)),animal);
  const appearance={...DEFAULT_AVATAR,species:animal,style:'feminine',hair:'long',face:'freckles',expression:'excited',brows:'bold',lips:'berry',outfit:'robe',shoes:'sandals'};
  assert.deepEqual(normalizeAvatar(JSON.parse(JSON.stringify(appearance))),appearance);
 }
});

test('의상마다 전용 동작 이미지가 있고 액세서리 설정은 기존 외형과 호환된다',()=>{
 for(const outfit of Object.keys(AVATAR_OPTIONS.outfit)){
  assert.ok(existsSync('public/branding/zodiac/outfit-'+outfit+'-v2.webp'),outfit);
 }
 const {glasses,hat,earrings,necklace,...legacy}=DEFAULT_AVATAR;
 assert.deepEqual(normalizeAvatar(legacy),{...legacy,glasses,hat,earrings,necklace});
 assert.equal(normalizeAvatar({...legacy,glasses:'aviator'})?.glasses,'aviator');
 const accessorized={...legacy,glasses:'rose',hat:'beret',earrings:'hoop',necklace:'star'};
 assert.deepEqual(normalizeAvatar(JSON.parse(JSON.stringify(accessorized))),accessorized);
 assert.equal(normalizeAvatar({...legacy,hat:'unknown'})?.hat,'none');
});

test('기존 저장 데이터의 기본 토끼를 보존하고 알 수 없는 선택값을 정리한다',()=>{
 assert.equal(normalizeAvatar(undefined),null);
 assert.equal(normalizeAvatar({species:'__proto__'}),null);
 assert.deepEqual(normalizeAvatar({species:'ox',hair:'not-a-style',outfit:7}),{...DEFAULT_AVATAR,species:'ox'});
});
