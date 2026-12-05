export const RECOMMENDATION_POLICIES=['collaboration','achievement','character'];
export const ACTIVITY_POLICIES = [
  { id: 'learning', title: '직무 교육·사내 지식 공유', points: 200, category: '성장', description: '교육 수료 내역이나 사내 세션 진행·발표 자료를 제출해 주세요.' },
  { id: 'improvement', title: '업무 개선·자동화 적용', points: 320, category: '개선', description: '실제 적용한 개선 내용과 절감 시간·오류 감소 등 결과를 기록해 주세요.' },
  { id: 'collaboration', title: '협업 기여·동료 지원', points: 450, category: '협업', description: '리뷰, 멘토링, 팀 간 지원 내용과 확인 가능한 결과를 제출해 주세요.' },
  { id: 'achievement', title: '프로젝트 성과·목표 달성', points: 750, category: '성과', description: '완료한 프로젝트와 달성 지표, 기여 내용을 제출해 주세요.' },
  {id:'character',title:'인성·배려·책임감 실천',points:300,category:'조직문화',description:'존중·배려·책임감을 보여준 구체적인 행동과 동료·팀에 도움이 된 결과를 추천해 주세요.'},
] as const;
export function seoulToday() {
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date());
  return ['year','month','day'].map(type=>parts.find(p=>p.type===type)?.value).join('-');
}
