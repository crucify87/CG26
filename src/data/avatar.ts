export const ZODIAC = {
 mouse:'쥐',ox:'소',tiger:'호랑이',rabbit:'토끼',dragon:'용',snake:'뱀',
 horse:'말',sheep:'양',monkey:'원숭이',rooster:'닭',dog:'개',pig:'돼지',
} as const;

export const AVATAR_OPTIONS = {
 style:{neutral:'중성형',masculine:'남성형',feminine:'여성형'},
 hair:{natural:'기본',fringe:'앞머리',side:'가르마',tuft:'솟은 머리',long:'긴 머리'},
 face:{natural:'기본',round:'둥근 얼굴',slim:'갸름한 얼굴',freckles:'주근깨',blush:'볼터치'},
 expression:{calm:'차분',smile:'미소',excited:'활짝',focus:'집중',surprised:'놀람'},
 brows:{natural:'기본',soft:'부드러운 눈썹',straight:'일자 눈썹',bold:'진한 눈썹',arched:'아치형 눈썹'},
 glasses:{none:'없음',aviator:'보잉 선글라스',round:'동그란 안경',rose:'로즈 선글라스',sport:'스포츠 고글'},
 hat:{none:'없음',cap:'볼캡',beret:'베레모',bucket:'버킷햇',crown:'별 왕관'},
 earrings:{none:'없음',pearl:'진주 귀걸이',hoop:'골드 링 귀걸이'},
 necklace:{none:'없음',star:'별 펜던트',bow:'리본 타이'},
 lips:{natural:'자연색',rose:'로즈',coral:'코랄',berry:'베리',cocoa:'코코아'},
 outfit:{adventure:'탐험 재킷',street:'후드티',formal:'정장',sport:'운동복',robe:'여행 로브'},
 shoes:{boots:'부츠',sneakers:'운동화',flats:'단화',sandals:'샌들',high:'하이탑'},
 color:{teal:'청록',berry:'자주',blue:'파랑',gold:'금색',ink:'차콜',rose:'분홍'},
 hairColor:{brown:'밤색',black:'흑색',silver:'은색',auburn:'적갈색',blond:'금발'},
} as const;

export type Zodiac=keyof typeof ZODIAC;
export type AvatarAppearance={species:Zodiac}&{[K in keyof typeof AVATAR_OPTIONS]:keyof (typeof AVATAR_OPTIONS)[K]};
export const DEFAULT_AVATAR:AvatarAppearance={
 species:'rabbit',style:'neutral',hair:'natural',face:'natural',expression:'smile',brows:'natural',
 lips:'natural',glasses:'none',hat:'none',earrings:'none',necklace:'none',outfit:'adventure',shoes:'boots',color:'teal',hairColor:'brown',
};

export function normalizeAvatar(raw:unknown):AvatarAppearance|null{
 if(!raw||typeof raw!=='object')return null;
 const input=raw as Record<string,unknown>;
 if(typeof input.species!=='string'||!Object.hasOwn(ZODIAC,input.species))return null;
 const appearance:Record<string,string>={...DEFAULT_AVATAR,species:input.species};
 for(const [field,options] of Object.entries(AVATAR_OPTIONS)){
  const value=input[field];
  if(typeof value==='string'&&Object.hasOwn(options,value))appearance[field]=value;
 }
 return appearance as AvatarAppearance;
}

export const zodiacImage=(species:Zodiac)=>'/branding/zodiac/'+species+'-plush.webp';
