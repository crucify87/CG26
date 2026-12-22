// Width, depth and height of the new models in room units.
const newItems = [
 ['wardrobe','슬라이딩 옷장','가구',760,19,10,25],
 ['shoe_rack','현관 신발장','가구',280,16,8,12],
 ['vanity','거울 화장대','가구',620,17,9,21],
 ['dining_table','원형 다이닝 테이블','가구',530,19,19,12],
 ['room_divider','우드 루버 파티션','가구',340,21,4,23],
 ['refrigerator','레트로 냉장고','가전·생활',690,12,11,25],
 ['washing_machine','드럼 세탁기','가전·생활',580,12,11,13],
 ['air_purifier','타워형 공기청정기','가전·생활',420,8,8,16],
 ['robot_vacuum','로봇 청소기','가전·생활',390,10,10,4],
 ['water_dispenser','스탠드 정수기','가전·생활',450,9,8,20],
 ['piano','디지털 피아노','취미·운동',870,23,10,16],
 ['guitar_stand','어쿠스틱 기타 스탠드','취미·운동',340,10,7,22],
 ['drum_kit','미니 드럼 세트','취미·운동',790,22,16,15],
 ['treadmill','접이식 러닝머신','취미·운동',780,13,24,16],
 ['punching_bag','스탠딩 샌드백','취미·운동',470,10,10,23],
 ['fireplace','벽난로 콘솔','장식·휴식',650,20,10,17],
 ['fountain','실내 분수','장식·휴식',520,13,13,12],
 ['sculpture','추상 조각상','장식·휴식',490,9,9,18],
 ['screen_projector','프로젝터 스크린','취미·운동',660,25,7,23],
 ['climbing_frame','실내 클라이밍 월','취미·운동',850,23,10,24],
 ['safe','다이얼 금고','가구',540,12,10,12],
] as const;

export const ROOM_ADDITIONS = newItems.map(([id,name,category,cost,width,depth,height],index)=>({
 id,name,category,cost,width,depth,height,gain:Math.round(cost*.45),
 position:{x:.3+(index%5)*.1,y:.3+Math.floor(index/5)*.12},
}));
