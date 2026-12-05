export const WORK_JOBS=[
 {id:'prompt',title:'AI 프롬프트 디자이너',reward:250,tool:'프롬프트 작성',tasks:[{request:'고객 문의를 세 줄로 요약해 주세요.',choices:['3줄 요약 · 핵심 요청 포함','긴 소설로 재작성','내용 없이 제목만 작성'],correct:0},{request:'답변은 친절한 존댓말로 작성해 주세요.',choices:['반말로 짧게 작성','친절한 존댓말로 작성','영문 코드로 작성'],correct:1},{request:'개인 연락처는 결과에서 제외해 주세요.',choices:['연락처를 강조','원문 전체 공개','연락처 제거 후 결과 검토'],correct:2}]},
 {id:'space',title:'복셀 공간 크리에이터',reward:320,tool:'공간 설계',tasks:[{request:'집중 업무 공간에 필요한 가구를 선택하세요.',choices:['업무용 데스크','욕조','야외 분수'],correct:0},{request:'휴식 공간에 어울리는 가구를 선택하세요.',choices:['서버 랙','편안한 소파','금고'],correct:1},{request:'동선을 막지 않는 배치를 선택하세요.',choices:['출입문 앞에 책장','통로 한가운데 소파','벽 쪽에 수납장 배치'],correct:2}]},
 {id:'data',title:'우주 미션 데이터 분석가',reward:600,tool:'탐사 데이터 분석',tasks:[{request:'기온 20, 21, 99, 20 중 이상값을 찾으세요.',choices:['20','99','21'],correct:1},{request:'배터리 15%인 탐사 로봇에 내릴 명령은?',choices:['충전소 복귀','고속 탐사 계속','전원 기록 삭제'],correct:0},{request:'탐사 결과를 팀에 전달하려면?',choices:['미검증 수치만 전송','모든 기록 폐기','이상값 표시 후 검증 보고서 제출'],correct:2}]},
] as const;
export type WorkStage='brief'|'task'|'deliver'|'complete';
export type WorkSession={x:number;y:number;stage:WorkStage;solved:number;message:string};
export const WORK_STATIONS={brief:{x:1,y:1},task:{x:5,y:1},deliver:{x:5,y:4}};
export const createWork=():WorkSession=>({x:1,y:3,stage:'brief',solved:0,message:'① 의뢰 데스크로 이동해 의뢰서를 받으세요.'});
export function nearWork(s:WorkSession){if(s.stage==='complete')return false;const p=WORK_STATIONS[s.stage];return Math.abs(s.x-p.x)+Math.abs(s.y-p.y)<=1;}
export function moveWorker(s:WorkSession,dx:number,dy:number):WorkSession{if(s.stage==='complete'||Math.abs(dx)+Math.abs(dy)!==1)return s;return {...s,x:Math.max(0,Math.min(6,s.x+dx)),y:Math.max(0,Math.min(4,s.y+dy))};}
export function interactWork(s:WorkSession):WorkSession{if(!nearWork(s))return {...s,message:'목표 장소 바로 옆으로 이동하세요.'};if(s.stage==='brief')return {...s,stage:'task',message:'② 작업대로 이동해 의뢰 조건 3개를 완성하세요.'};if(s.stage==='deliver')return {...s,stage:'complete',message:'납품 완료! 게임 골드가 지급되었습니다.'};return {...s,message:'의뢰 조건에 맞는 작업을 아래에서 선택하세요.'};}
export function answerWork(s:WorkSession,job:number,choice:number):WorkSession{if(s.stage!=='task'||!nearWork(s))return s;const task=WORK_JOBS[job]?.tasks[s.solved];if(!task)return s;if(choice!==task.correct)return {...s,message:'조건을 다시 확인하세요. 오답으로 보상이나 진행도가 줄지는 않습니다.'};const solved=s.solved+1;return {...s,solved,stage:solved===3?'deliver':'task',message:solved===3?'③ 완성품을 납품함으로 가져가 전달하세요.':'좋아요! 다음 의뢰 조건을 완성하세요.'};}
