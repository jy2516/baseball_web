/* ===== 데이터 연결 =====
 * [DATA-00] 못 불러오면 가짜 값으로 채우지 않고 빈 칸 + '불러오지 못함'을 보여 줌.
 *   - data/schedule.json : KBO가 발표한 정규시즌 일정 (날짜·시각·대진·구장만. 점수·취소 없음). 자동으로 바뀌지 않음
 *   - data/standings.json : 끝난 시즌의 KBO 공식 최종 순위. 자동으로 바뀌지 않음
 *   - data/fa_market.json, offseason.json, foreign_names.json : 공시·기사 기준으로 직접 적는 파일
 *   - data/news.json, weather.json, park_factors.json 은 화면이 필요할 때 따로 받음 (js/app.js)
 */
const DATA_URL='data/';
let DATA_STATE='loading'; // loading · ok · fail (화면 빈 칸 안내에 씀)
const getJSON=p=>fetch(DATA_URL+p,{cache:'no-cache'}).then(r=>{if(!r.ok)throw new Error(p+' '+r.status);return r.json()});

async function loadBase(){
  const [schedule,standings,fa,off,fnames]=await Promise.all([getJSON('schedule.json'),getJSON('standings.json'),getJSON('fa_market.json').catch(()=>null),getJSON('offseason.json').catch(()=>null),getJSON('foreign_names.json').catch(()=>null)]);
  REAL={schedule,standings};
  for(const {y,...c} of PARK_CHANGE){const o=regOpening(y);if(o&&kstToday()>=o) Object.assign(PARK_INFO.find(p=>p.n===c.n),c)} // 새 구장 규격
  FA_MKT=fa; // 홈 FA 시장 카드 (없으면 숨김)
  OFFSEASON=off; // 홈 관심 구단 카드 비시즌 칸: 스프링캠프·보상선수 등
  FULL_NAMES=fnames?.names||{}; // 외국인·아시아쿼터 풀네임
  gamesOn=dateStr=>schedule.games[dateStr]||[];
  schedDate=null; // 실제 일정 기준으로 '경기가 있는 첫날'을 다시 고르도록
}

/* [DATA-01] 맨 위 기준 시각: 배지는 주요 뉴스 갱신 시각, 누르면 데이터 종류별 기준 시각 (파일에 적힌 값만, 없으면 '불러오지 못함') */
function asofParts(iso){const x=/^(\d{4})-(\d\d)-(\d\d)T(\d\d:\d\d)/.exec(iso||'');return x&&{y:+x[1],m:+x[2],d:+x[3],hm:x[4]}} // 파일에 적힌 한국 시간 그대로
const asofText=iso=>{const t=asofParts(iso);return t?`${t.m}.${t.d} ${t.hm}`:'불러오지 못함'};
function asofPop(){
  const b=document.getElementById('asof');let p=document.getElementById('asof-pop');
  if(p){p.remove();b.setAttribute('aria-expanded','false');return}
  if(!b.classList.contains('on'))return;
  p=document.createElement('div');p.id='asof-pop';p.setAttribute('role','dialog');p.setAttribute('aria-label','데이터 기준 시각');
  const row=(k,v,id)=>`<div class="ao-row"><span>${k}</span><span${id?` id="${id}"`:''}>${v}</span></div>`;
  p.innerHTML=`<b>데이터 기준 시각</b>${row('주요 뉴스','불러오는 중…','ao-news')}${row('구장 날씨','불러오는 중…','ao-wx')}${row('경기 일정',REAL?mdDot(REAL.schedule.asof)+' 확인':'불러오지 못함')}${row('KBO 순위',REAL?REAL.standings.season+' 최종':'불러오지 못함')}<div class="ao-note">한국 시간</div>`;
  document.body.appendChild(p);b.setAttribute('aria-expanded','true');
  for(const [f,id] of [['news.json','ao-news'],['weather.json','ao-wx']])
    getJSON(f).then(d=>d.updated,()=>null).then(u=>{const e=document.getElementById(id);if(e)e.textContent=asofText(u)});
}
document.getElementById('asof')?.addEventListener('click',e=>{e.stopPropagation();asofPop()});
const asofClose=()=>{if(document.getElementById('asof-pop'))asofPop()};
document.addEventListener('click',e=>{if(!e.target.closest('#asof-pop'))asofClose()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')asofClose()});
addEventListener('hashchange',asofClose);


loadBase().then(()=>{DATA_STATE='ok';route()}).catch(e=>{ // [DATA-00] 못 불러오면 빈 칸 그대로 + 맨 위 배지로 알림
  console.warn('데이터를 못 불러옴:',e);DATA_STATE='fail';
  const b=document.querySelector('.badge');if(b){b.textContent='불러오기 실패';b.title=b.ariaLabel='데이터를 불러오지 못함 · 새로고침 해 보기';b.classList.remove('on');b.classList.add('fail')}
  route()});
getJSON('news.json').then(d=>{ // 마지막으로 뉴스 수집이 돈 시각(한국 시간)
  const b=document.querySelector('.badge'),t=asofParts(d.updated);
  if(b&&t&&DATA_STATE!=='fail'){b.textContent=`${t.m}.${t.d} ${t.hm} 기준`;b.classList.add('on');b.title=b.ariaLabel=`주요 뉴스 ${t.y}년 ${t.m}월 ${t.d}일 ${t.hm} 기준 · 누르면 데이터별 기준 시각`;}
}).catch(()=>{const b=document.querySelector('.badge');if(b&&DATA_STATE!=='fail')b.textContent='뉴스 불러오지 못함'});
