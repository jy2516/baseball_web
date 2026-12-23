/* ===== 야구웹 데모: 해시 라우터 + 화면 렌더링 =====
 * 화면ID는 사이트맵.xlsx와 같아요 (주석 [HOME-01] 등).
 */
const $view=document.getElementById('view'), $title=document.getElementById('title'), $back=document.getElementById('back'), $menu=document.getElementById('menu');
// 실제 데이터(real.js가 채움). app.js가 첫 화면을 그릴 때는 real.js가 아직 안 읽혀서, 여기서 먼저 선언해 둠
let REAL=null; // {schedule, standings}
const team=c=>TEAMS.find(t=>t.code===c);
/* [DATA-00] 실제 데이터가 없을 때 빈 칸에 쓰는 안내 (가짜 값은 절대 채우지 않음). DATA_STATE는 real.js */
// [UX-11] 불러오지 못함: 문구는 가운데, 그 아래에 '다시 불러오기' · '홈으로 가기' 두 버튼 (2026-12-19 정연)
// inline = 홈 화면 안의 한 칸(순위). 칸마다 같은 버튼이 되풀이되지 않게 문구만 (맨 위 배지가 '불러오기 실패'를 알려요)
const failMsg=(what,inline)=>inline?`<p class="muted data-msg inline">${what}</p>`:`<div class="data-msg fail"><p class="muted">${what}</p><div class="fail-act"><button type="button" class="btn-retry" onclick="location.reload()">다시 불러오기</button><a class="btn-home" href="#/home">홈으로 가기</a></div></div>`;
const dataMsg=(what,inline)=>typeof DATA_STATE!=='undefined'&&DATA_STATE==='fail'?failMsg(what+' 불러오지 못함',inline):`<p class="muted data-msg${inline?' inline':''}">${what} 불러오는 중…</p>`;
const dataOk=()=>typeof DATA_STATE!=='undefined'&&DATA_STATE==='ok';
const fav={get(){try{return JSON.parse(localStorage.getItem('fav'))||{teams:[],players:[]}}catch(e){return{teams:[],players:[]}}},
  set(v){localStorage.setItem('fav',JSON.stringify(v))},
  toggle(kind,id){const f=fav.get();const a=f[kind];const i=a.indexOf(id);i<0?a.push(id):a.splice(i,1);fav.set(f)}};
/* [COMMON] 누르는 느낌: 관심 구단으로 고르면 누른 자리에서 구단 색이 퍼짐 (끌 때는 효과 없음).
   누르면 화면을 다시 그리므로, 누른 자리를 적어 뒀다가 새로 그려진 같은 data-ink 칸에 효과를 붙여요. 모양은 css .ink */
{ let tap=null;
  const inkOn=e=>e.matches('.on,.fb-row');
  document.addEventListener('click',e=>{const b=e.target.closest?.('button[data-ink]');
    tap=b&&!inkOn(b)?{key:b.dataset.ink,x:e.clientX,y:e.clientY,kb:!e.detail}:null},true);
  document.addEventListener('click',()=>{if(!tap) return;
    const t=tap,el=[...document.querySelectorAll('[data-ink]')].find(x=>x.dataset.ink===t.key&&inkOn(x));tap=null;
    if(!el) return;
    const r=el.getBoundingClientRect(),at=(v,a,n)=>t.kb?n/2:Math.min(n,Math.max(0,v-a));
    el.style.setProperty('--ix',at(t.x,r.left,r.width)+'px');el.style.setProperty('--iy',at(t.y,r.top,r.height)+'px');
    el.classList.add('ink');el.addEventListener('animationend',()=>el.classList.remove('ink'),{once:true})});
}
const fx=(v,d)=>typeof v==='number'?v.toFixed(d):'-'; // 기록이 없으면 '-'
/* 구단 메뉴 로고: KBO 공식 엠블럼(투명 배경). 못 불러오면 저장된 로고로 */
const EMBLEM_BASE='https://6ptotvmi5753.edge.naverncp.com/KBO_IMAGE/KBOHome/resources/images/emblem/regular/';
const EMBLEM={lg:'2022/LG',doosan:'2025/OB',kia:'2022/HT',samsung:'2022/SS',lotte:'2022/LT',hanwha:'2025/HH',ssg:'2024/SK',nc:'2022/NC',kt:'2022/KT',kiwoom:'2022/WO'};
for(const k in EMBLEM) EMBLEM[k]=EMBLEM_BASE+EMBLEM[k]+'.png';
// KBO 공식 사이트는 휴대폰으로 www 주소를 열면 모바일 첫 화면으로 보내서, 휴대폰에서는 모바일 주소(murl)로 바로 열어요
const IS_PHONE=/iphone|android/i.test(navigator.userAgent)&&/mobile/i.test(navigator.userAgent);
const term=(id,label)=>`<a class="term" href="#/playbook/concept/${id}" onclick="return termTip(event,this,'concept','${id}')">${label}</a>`;
const sterm=(id,label)=>`<a class="term" href="#/playbook/saber/${id}" onclick="return termTip(event,this,'saber','${id}')">${label}</a>`; // 세이버메트릭스 용어
const pitchTerm=(id,label)=>`<a class="term" href="#/playbook/pitch/${id}" onclick="return termTip(event,this,'pitch','${id}')">${label}</a>`;
// 기록 화면의 ⓘ 용어: 플레이북으로 넘어가지 않고 그 자리에 짧은 설명을 띄워요(tip이 있으면 tip, 3줄 이내). 자세히 보기만 플레이북으로 가요.
function termTip(ev,el,sec,id){
  ev.preventDefault();ev.stopPropagation();
  const old=document.getElementById('termtip');if(old){const same=old.dataset.k===sec+id;old.remove();if(same)return false}
  const it=(PLAYBOOK[sec]?.items||[]).find(i=>i.id===id);if(!it){location.hash='#/playbook/'+sec+'/'+id;return false}
  const t=document.createElement('div');t.id='termtip';t.dataset.k=sec+id;
  t.innerHTML=`<b>${it.name}</b>${it.formula?`<span class="pb-formula">${it.formula}</span>`:''}<span>${it.tip||it.body}</span><a href="#/playbook/${sec}/${id}">플레이북에서 자세히 ›</a>`;
  document.body.appendChild(t);
  const r=el.getBoundingClientRect(),w=Math.min(300,window.innerWidth-24),app=document.getElementById('app').getBoundingClientRect();
  t.style.width=w+'px';t.style.left=Math.max(app.left+12,Math.min(r.left,app.right-w-12))+'px';
  const below=r.bottom+8+t.offsetHeight<window.innerHeight-70;
  t.style.top=(below?r.bottom+8:r.top-8-t.offsetHeight)+'px';
  return false;
}
const closeTip=e=>{const t=document.getElementById('termtip');if(t&&!(e&&t.contains(e.target)))t.remove()};
document.addEventListener('click',closeTip);window.addEventListener('scroll',()=>closeTip(),{passive:true});window.addEventListener('hashchange',()=>closeTip());

function setTheme(code){
  if(code){const t=team(code);document.body.classList.add('team');document.body.style.setProperty('--team',t.color)}
  else{document.body.classList.remove('team');document.body.style.removeProperty('--team')}
}
function page(title,html,{tab,back=false,teamCode=null,pc=false}={}){
  document.body.classList.toggle('pc',pc||document.body.classList.contains('pc-wait')); // [PC-01] PC 전용 화면만 pc:true (js/pc.js). 준비 중(pc-wait)에는 PC 틀 유지
  $title.textContent=title;$view.innerHTML=html;
  // 홈 제목은 마크와 한 덩어리로: 사이트 이름은 굵게, 홈은 회색으로 한 단계 낮춰요
  if(title==='Qrun 홈') $title.innerHTML='<span class="lg-sw"><b aria-current="page">KBO</b><a href="mlb/">MLB<svg class="lg-beta" viewBox="-2 8 156 81" aria-label="beta" role="img"><path d="M10.5 87.3Q4.8 87.3 1.9 83.8Q-1.1 80.2 -1.1 74Q-1.1 69.1 0.6 62.4Q2.3 55.7 5.1 48.4Q7.9 41 11.4 34Q14.8 26.9 18.4 21.1Q22 15.4 25.2 12Q28.4 8.6 30.7 8.6Q32.7 8.6 33.7 10.9Q34.7 13.2 34.8 15.5Q34.8 18.3 33.6 22.3Q32.4 26.3 30.2 30.8Q28 35.3 25.1 39.7Q22.2 44.1 18.8 47.7Q15.3 51.3 11.6 53.4Q10.9 54.7 9.9 57.9Q8.8 61.1 8 65.2Q7.1 69.3 7.1 73.4Q7.1 77.4 8.2 80.2Q9.4 83.1 12.3 83.1Q14.9 83.1 17.9 80.7Q20.9 78.3 22.8 74.9Q19.1 72.9 17.2 69.3Q15.3 65.7 15.3 61.7Q15.3 56.8 18 53.8Q20.6 50.8 24.4 50.8Q27.6 50.8 29.7 53.2Q31.8 55.7 31.8 60.8Q31.8 63.7 31.1 67Q30.3 70.2 28.8 73.4Q29.3 73.4 29.6 73.5Q30 73.5 30.6 73.5Q34.1 73.5 36.6 71.6Q39.1 69.7 40.8 67.1Q42.5 64.5 43.5 62.4L45 64.5Q42.5 70.4 38.9 73.5Q35.2 76.6 29.3 76.6Q28.8 76.6 28.2 76.6Q27.7 76.6 27.2 76.5Q24.4 81 20.2 84.2Q16.1 87.3 10.5 87.3ZM24.5 71.6Q25.4 69.6 25.9 67.5Q26.3 65.5 26.3 63.1Q26.3 59.5 25.5 57.8Q24.6 56.1 23.4 56.1Q22.1 56.1 21.2 57.9Q20.2 59.7 20.2 62.2Q20.2 64.3 21.1 67.1Q22 69.9 24.5 71.6ZM13.5 47.1Q16 44.8 18.4 41.8Q20.7 38.7 22.8 35.3Q24.8 32 26.4 28.8Q27.9 25.5 28.9 22.8Q29.9 20.2 30.1 18.6Q30.1 18.4 30.1 18.2Q30.1 18.1 30.1 18Q29.2 18.3 27.2 20.9Q25.1 23.5 22.6 27.6Q20 31.8 17.6 36.8Q15.2 41.9 13.5 47.1ZM52.5 84.4Q46.1 84.4 42.7 81Q39.2 77.5 39.2 72.3Q39.2 67.9 41.5 63Q43.7 58 47.5 53.6Q51.3 49.3 55.9 46.6Q60.5 43.9 65.1 43.9Q67.7 43.9 70.1 45.2Q72.4 46.6 72.4 50.6Q72.4 54.4 70.2 57.7Q68 61 64.3 63.6Q60.6 66.2 56.2 67.8Q51.7 69.5 47.2 70Q47.1 70.4 47.1 70.8Q47 71.3 47 72.3Q47 72.8 47.2 74Q47.3 75.3 48 76.7Q48.7 78.1 50.3 79.1Q51.9 80.1 54.7 80.1Q58.9 80.1 63.2 77.8Q67.4 75.4 71.2 71.5Q74.9 67.6 77.4 62.8L79.4 64.4Q76.7 70.4 72.5 74.9Q68.2 79.4 63.1 81.9Q57.9 84.4 52.5 84.4ZM48.3 66.3Q50.9 66 54.1 64.5Q57.3 63 60.3 60.7Q63.2 58.4 65.1 55.6Q67 52.9 67 50.1Q67 49 66.6 48.6Q66.2 48.2 65.3 48.2Q63 48.2 60.5 49.9Q58 51.5 55.6 54.1Q53.2 56.8 51.3 60Q49.4 63.2 48.3 66.3ZM84.1 84.6Q79.7 84.6 77 82Q74.3 79.4 74.3 74.1Q74.3 70 75.8 63.9Q77.4 57.8 79.8 51.3Q79.1 51.1 78.2 50.9Q77.2 50.8 76.3 50.4V47.3Q77.9 47.5 79 47.6Q80 47.7 81.1 47.8Q83.2 42.5 85.7 37.5Q88.1 32.6 90.5 28.7Q93 24.8 95.2 22.5Q97.4 20.3 99.1 20.3Q100.1 20.3 101 21Q101.9 21.8 101.9 23.2Q101.9 25.2 99.8 28.9Q97.8 32.6 94.8 37.5Q91.8 42.5 89 48.1Q89.8 48.1 90.6 48.1Q91.4 48.1 92.1 48.1Q96.5 48.1 100 47.9Q103.6 47.8 107.3 47.4V50.7Q101.8 51.2 97.2 51.5Q92.6 51.8 88.4 51.9Q88.1 51.9 87.8 51.9Q87.5 51.9 87.2 51.9Q85.1 56.8 83.5 61.9Q82 67.1 82 72Q82 76.1 83.3 77.8Q84.6 79.5 87.4 79.5Q92.4 79.5 97.7 75Q102.9 70.4 106.8 62.6L108.2 63.6Q105.6 69.5 101.8 74.3Q97.9 79.1 93.4 81.8Q88.9 84.6 84.1 84.6ZM109.4 84.7Q106.1 84.7 103.7 82.5Q101.2 80.3 101.2 75.9Q101.2 72.4 102.8 68.3Q104.4 64.2 107.2 60.2Q110 56.2 113.6 53Q117.2 49.7 121.3 47.7Q125.4 45.7 129.5 45.7Q133.8 45.7 136.8 47.9Q139.8 50.1 139.8 53.7Q139.8 56.4 137.9 57.6Q136 58.8 133.4 58.3Q133.6 57.4 133.8 56.5Q133.9 55.6 133.9 54.6Q133.9 52.6 133.1 51Q132.3 49.4 129.7 49.4Q126.9 49.4 124 51.3Q121.1 53.2 118.4 56.2Q115.8 59.3 113.7 62.9Q111.6 66.6 110.4 70.1Q109.2 73.6 109.2 76.4Q109.2 79.6 111.5 79.6Q113.8 79.6 116.6 77.3Q119.4 75.1 122.2 71.7Q125.1 68.3 127.7 64.8Q130.3 61.2 132.2 58.7Q132.5 58.2 133 58.2Q133.4 58.3 134.6 58.6Q135.7 59 136.7 59.7Q137.7 60.4 137.7 61.5Q137.7 62.5 136.8 64Q136 65.6 134.8 67.4Q133.7 69.3 132.8 71.2Q132 73 132 74.7Q132 76 132.7 77.2Q133.4 78.3 135 78.3Q137.4 78.3 141.8 74.8Q146.1 71.2 150.6 62.7L152.5 64.6Q150.1 70 146.8 74.2Q143.4 78.3 139.7 80.7Q136 83 132.2 83Q128.1 83 126.1 80.4Q124.1 77.8 123.9 74.8Q123.9 74.6 123.9 74.5Q123.9 74.4 123.9 74.3Q119.9 79.1 116.6 81.9Q113.2 84.7 109.4 84.7Z"/></svg></a></span>'; // [MLB-01] 로고 옆에 KBO·MLB 단추. MLB는 따로 만든 화면(mlb/index.html)
  // [UX-08] 맨 위 줄 규칙: 탭 첫 화면은 로고+이름, 안쪽 화면은 ‹+이름. 공유 버튼은 오른쪽 끝
  document.getElementById('brand').style.display=back||teamCode?'none':'flex'; // 안쪽 화면에는 사이트 로고 안 붙임
  // [UX-09] 오른쪽 위: 구단 일정 화면에만 공유 버튼. 탭 첫 화면은 비움 (화면 이동은 아래 탭바)
  $menu.style.display=teamCode?'flex':'none';
  $back.style.display=back?'block':'none';
  setTheme(teamCode);
  document.querySelectorAll('#tabbar a').forEach(a=>a.classList.toggle('on',a.dataset.tab===tab));
}
// [UX-11] ‹ 버튼: 사이트 안에서 들어온 화면이면 뒤로가기, 공유 링크 등으로 바로 들어온 화면이면 한 단계 위 화면으로 (사이트 밖으로 나가지 않게)
// navD = 이 탭에서 사이트 안으로 몇 번 들어왔는지. 방문 기록(history.state)에 같이 적어 두고, 뒤로·앞으로 갈 때 그 값을 다시 읽어요
let navD=history.state?.d??0, navLen=history.length;
if(history.state?.d==null) history.replaceState({...history.state,d:0},'');
function navTrack(){
  if(history.state?.d!=null) navD=history.state.d;          // 뒤로·앞으로: 적어 둔 값
  else{ if(history.length>navLen) navD++;                     // 새 화면으로 들어옴 (location.replace는 기록 수가 그대로라 그대로 둠)
    history.replaceState({...history.state,d:navD},'') }
  navLen=history.length;
}
function upHash(){ // 한 단계 위 화면
  const [, a, b, c]=(location.hash||'#/home').split('/');
  if(a==='playbook') return b&&c&&b!=='at'?'#/playbook/'+b:'#/playbook';
  if(a==='games') return '#/games';
  if(a==='more') return '#/more';
  return '#/home';
}
$back.onclick=()=>navD>0?history.back():location.replace(upHash());

/* ---------- 홈 ---------- */
/* [UX-01] 첫 화면 설정 카드: 구단 엠블럼을 바로 깔아 두고, 누르면 페이지 이동 없이 그 자리에서 관심 보드로 바뀜. 순서는 ABC → 가나다 */
function obPick(){
  const ko=t=>/^[가-힣]/.test(t.name)?1:0;
  const ts=TEAMS.filter(t=>EMBLEM[t.code]).sort((a,b)=>ko(a)-ko(b)||a.name.localeCompare(b.name,'ko'));
  return `<div class="onboard ob2"><b>내 구단 고르기</b>
    <div class="ob-g">${ts.map(t=>`<button type="button" data-ink="t:${t.code}" onclick="obSet('${t.code}')"><img src="${EMBLEM[t.code]}" alt="" onerror="this.onerror=null;this.src='assets/logos/${t.code}.png'"><i>${t.name}</i></button>`).join('')}</div></div>`;
}
function obSet(code){const f=fav.get();if(!f.teams.includes(code))f.teams.push(code);fav.set(f);home();scrollTo(0,0)}
function home(){ // [HOME-01]
  // [HOME-02] 관심 보드: 구단별 한 칸. 위는 구단(누르면 전체 일정), 아래는 비시즌 소식이나 다음 경기
  const mine=fav.get().teams.filter(team);
  const favHtml=mine.map(c=>`<div class="fb-row tc solo" data-ink="t:${c}" style="--tc:${team(c).color}">
      <a class="fb-team" href="#/games/team/${c}"><img src="${EMBLEM[c]}" alt="" onerror="this.onerror=null;this.src='assets/logos/${c}.png'"><b>${team(c).full}</b></a>
      ${favSlotHtml(c)}
    </div>`).join('');
  page('Qrun 홈',`
    ${pcQrHtml()}${a2hsHtml()}
    ${mine.length?`<h2 id="sec-fav">내 관심 구단 <a class="h-edit" href="#/more/fav">편집</a></h2><div class="fav-board">${favHtml}</div>`:obPick()}
    <h2 id="sec-news">주요 뉴스</h2> <!-- [HOME-08] 네이버 검색 API 뉴스: 한 장씩 옆으로 넘기는 카드 -->
    <div class="news-sl">${newsCards()}</div>
    ${faMarketHtml()} <!-- [HOME-06] 비시즌(FA 기간)엔 주요 뉴스 바로 아래. FA 기간이 아니면 빈 칸 -->
    ${standingsHtml()}
    <h2 id="sec-links">야구 뉴스·커뮤니티</h2> <!-- [HOME-05] -->
    <div class="card list">${HOME_LINKS.map(l=>`<a class="row" href="${(IS_PHONE&&l.murl)||l.url}" target="_blank" rel="noopener"><span><b>${l.name}</b><br><span class="muted">${l.desc}</span></span></a>`).join('')}</div>
  `,{tab:'home'});
  newsSlider();
}
/* [HOME-12] KBO 최종 순위: 끝난 시즌의 공식 최종 순위 한 표 (data/standings.json, 자동으로 바뀌지 않음).
   KBO 최종 순위는 포스트시즌 결과를 반영해서(한국시리즈 우승팀 1위, 준우승팀 2위) 승률 순과 다를 수 있음 → 다시 정렬하지 않음 */
function standingsHtml(){
  const S=REAL?.standings;if(!S)return`<h2 id="sec-standings">KBO 순위</h2><div class="card">${dataMsg('순위',true)}</div>`;
  const me=fav.get().teams;
  return`<h2 id="sec-standings">KBO ${S.season} 최종 순위</h2>
    <div class="card"><table><tr><th>순위</th><th>팀</th><th>승</th><th>패</th><th>무</th><th>승률</th></tr>
      ${S.rows.map(s=>`<tr class="st-row${me.includes(s.team)?' me':''}"><td>${s.rank}</td><td><span class="tn">${tlogo(s.team)}${team(s.team).name}</span></td><td>${s.w}</td><td>${s.l}</td><td>${s.d}</td><td>${fx(s.pct,3)}</td></tr>`).join('')}
    </table></div><div class="note" id="st-note">포스트시즌 결과를 반영한 최종 순위 · 승·패·무·승률은 정규시즌 · 출처 <a href="${esc(S.source)}" target="_blank" rel="noopener">KBO 공식 홈페이지</a></div>`;
}
/* [HOME-08] 주요 뉴스: GitHub Actions(scraper/news.py)가 한국 시간 낮에 한 시간마다 네이버 뉴스 검색으로 받아 둔 data/news.json.
   제목·언론사·시간·원문 링크만 보여 줌. 받기 전·실패하면 회색 자리만 */
let NEWS_LIVE=null;
const newsAgo=t=>{const m=Math.max(0,Math.round((Date.now()-new Date(t))/6e4));return m<1?'방금':m<60?m+'분 전':m<1440?Math.floor(m/60)+'시간 전':Math.floor(m/1440)+'일 전'};
function newsCards(){
  const list=(NEWS_LIVE||[]).slice(0,5),n=list.length;
  const cards=list.length?list.map((x,i)=>`<a class="news-card" href="${esc(x.url)}" target="_blank" rel="noopener"><span class="news-tag">${esc(x.press)}</span><b>${esc(x.title)}</b><span class="news-time">${newsAgo(x.time)}</span><small>${i+1} / ${n}</small></a>`)
    :[`<div class="news-card ph"><span class="news-tag">${NEWS_LIVE?'뉴스 없음':'뉴스 불러오는 중…'}</span></div>`]; // [DATA-00] 비었으면 한 장만, 가짜 줄 없이
  return `<div class="news-track" aria-label="주요 뉴스">${cards.join('')}</div><div class="news-dots" aria-hidden="true">${n>1?'<b></b>'.repeat(n):''}</div>`;
}
/* 카드 넘기기: 손으로 밀어 넘기고, 가만히 두면 4초마다 다음 장. 손대면 자동 넘김 멈춤 */
function newsSlider(){
  const box=document.querySelector('.news-sl');if(!box)return;
  if(!NEWS_LIVE) fetch('data/news.json',{cache:'no-cache'}).then(r=>r.ok?r.json():{items:[]}).catch(()=>({items:[]}))
    .then(d=>{NEWS_LIVE=d.items||[];if(box.isConnected){box.innerHTML=newsCards();newsSlider()}});
  const tr=box.querySelector('.news-track');
  const dots=[...box.querySelectorAll('.news-dots b')],cards=[...tr.children];let cur=0,stop=false;
  const mark=()=>{const w=cards[0].offsetWidth+10;cur=Math.min(cards.length-1,Math.round(tr.scrollLeft/w));dots.forEach((d,i)=>d.classList.toggle('on',i===cur))};
  tr.addEventListener('scroll',mark,{passive:true});['pointerdown','touchstart','wheel'].forEach(e=>tr.addEventListener(e,()=>stop=true,{passive:true}));
  mark();if(!NEWS_LIVE||!NEWS_LIVE.length)return;
  const t=setInterval(()=>{if(!tr.isConnected)return clearInterval(t);if(stop||document.hidden)return;
    const n=(cur+1)%cards.length;tr.scrollTo({left:cards[n].offsetLeft-cards[0].offsetLeft,behavior:'smooth'})},4000);
}

/* [HOME-06] FA 시장: FA 시즌에만 (KBO FA 승인 공시일 ~ 다음 시즌 정규시즌 개막 전날, 개막일은 data/schedule.json에서). data/fa_market.json은 직접 적는 파일이에요.
   미계약자는 2열로 위에, 계약자는 최근 계약 순으로 아래에 한 줄 요약(잔류/이적 · 기간 · 금액)과 함께. 계약자는 3명까지 보이고 나머지는 '더 보기'
   [HOME-11] FA 등급: 이름 옆 A·B·C 배지(KBO 공시 grade, 잔류 줄은 보상이 없어 뺌), 등급별 보상 규정은 카드 아래 범례로 한 번만.
   다른 구단으로 옮긴 줄에만 실제 보상 한 줄(signed.comp: 구단 공식 발표 기준). 발표 전이면 '보상 발표 전' */
let FA_MKT=null;
// 스토브리그 '기준' 날짜: offseason.json의 updated와, 두 파일(offseason·fa_market)에 적힌 가장 최근 발표일 중 늦은 날.
// FA 계약만 fa_market.json에 적으면 offseason.json의 updated가 그대로라 기준 날짜가 실제 목록보다 이르게 보이던 것을 막음
function stoveAsOf(O,M){const ds=[O?.updated];
  for(const p of M||[])ds.push(p.signed?.date,p.signed?.comp?.date);
  for(const m of O?.moves||[])ds.push(m.date);
  for(const t of Object.values(O?.foreign||{}))for(const f of t||[])ds.push(f.date);
  return ds.filter(d=>/^\d{4}-\d\d-\d\d$/.test(d||'')).sort().pop()||''}
function faMarketHtml(){
  const m=FA_MKT;if(!m||!m.players?.length)return'';
  const today=new Date(Date.now()+9*36e5).toISOString().slice(0,10); // 한국 날짜
  // FA 기간 끝: 그 시즌 정규시즌 개막일 (data/schedule.json)
  const opening=Object.keys(REAL?.schedule?.games||{}).sort().find(d=>d.startsWith(m.season+'-'));
  if(today<m.announced||(opening&&today>=opening))return'';
  const lg=c=>EMBLEM[c]?`<img class="fa-lg" src="${EMBLEM[c]}" alt="" loading="lazy" onerror="this.onerror=null;this.src='assets/logos/${c}.png'">`:'';
  const nm=c=>team(c)?.name||c;
  const un=m.players.filter(p=>!p.signed),done=m.players.filter(p=>p.signed).sort((a,b)=>b.signed.date.localeCompare(a.signed.date));
  const md=d=>d.slice(5).split('-').map(Number).join('.');
  const gr=p=>/^[ABC]$/.test(p.grade||'')?`<span class="fa-gr ${p.grade}" title="FA ${p.grade}등급">${p.grade}</span>`:'';
  const comp=p=>{const c=p.signed.comp;if(!c)return'보상 발표 전';
    return [c.name?`${esc(c.name)}${c.pos?`(${esc(c.pos)})`:''}`:'',c.money?`보상금 ${esc(c.money)}`:''].filter(Boolean).join(' + ')};
  const row=(p,i)=>{const s=p.signed,mv=s.to!==p.from;
    return`<div class="fa-r${i>=3?' fa-x':''}"><span class="tx"><b>${esc(p.name)}</b>${mv?gr(p):''}<span class="fa-tag${mv?' mv':''}">${mv?'이적':'잔류'}</span>
      <small>${lg(s.to)}${mv?nm(p.from)+' → '+nm(s.to):nm(s.to)} · ${esc(s.term)}</small>${mv&&p.grade?`<span class="fa-cp"><i>${nm(p.from)} 보상</i> ${comp(p)}</span>`:''}</span><span class="dt">${md(s.date)}</span></div>`};
  const RULE={A:'보호 20명 외 1명 + 연봉 200%<br>또는 연봉 300%',B:'보호 25명 외 1명 + 연봉 100%<br>또는 연봉 200%',C:'연봉 150% (선수 보상 없음)'};
  const legend=m.players.some(p=>p.grade)?`<div class="fa-lgd"><div class="h"><b>FA 등급별 보상</b><span>다른 구단으로 옮기면 원소속 구단이 받음</span></div>
    ${['A','B','C'].map(g=>`<div class="r"><span class="fa-gr ${g}">${g}</span><span>${RULE[g]}</span></div>`).join('')}</div>`:'';
  return`<h2 class="fa-h" id="sec-fa">FA 시장 <span class="muted">${m.season} FA 승인 ${m.players.length}명 · 계약 ${done.length}명</span></h2>
  <div class="card fa-card" id="fa-card">
    ${un.length?`<div class="fa-sec"><b>미계약 ${un.length}명</b><span>원소속 · 포지션</span></div>
    <div class="fa-grid">${un.map(p=>`<div class="fa-r"><span class="tx"><b>${esc(p.name)}</b>${gr(p)}<small>${lg(p.from)}${nm(p.from)} · ${esc(p.pos)}</small></span></div>`).join('')}</div>`:''}
    ${done.length?`${un.length?'<div class="fa-gap"></div>':''}<div class="fa-sec"><b>계약 완료 ${done.length}명</b><span>최근 계약 순</span></div>
    ${done.map(row).join('')}
    ${done.length>3?`<button class="fa-more" onclick="this.closest('.fa-card').classList.toggle('open')"><span class="o">계약 ${done.length-3}명 더 보기 ⌄</span><span class="c">접기 ⌃</span></button>`:''}`:''}
    ${legend}
    <div class="note" style="margin-bottom:0">FA 승인 명단·등급은 KBO 공시(${md(m.announced)}) 기준 · 계약·보상 내용은 구단 공식 발표 기준</div>
  </div>`;
}

/* [HOME-09] 관심 구단 카드 아래 칸: 비시즌엔 개막 D-day·스프링캠프·스토브리그, 개막일부터는 오늘(다음) 경기.
   data/offseason.json은 직접 적는 파일(캠프·보상선수·트레이드·입대·전역). FA 이적·잔류는 fa_market.json에서 가져옴.
   개막일·개막전 상대·구장은 schedule.json(KBO 발표 일정)에서 계산 */
let OFFSEASON=null;
const regOpening=y=>Object.keys(REAL?.schedule?.games||{}).sort().find(d=>d.startsWith(y+'-'));
const kstToday=()=>new Date(Date.now()+9*36e5).toISOString().slice(0,10);
const mdDot=d=>d.slice(5).split('-').map(Number).join('.');
const FO_TABS=[['in','들어옴'],['out','나감'],['st','잔류·미계약']];
function foTab(b,g){const box=b.closest('.fb-off');
  box.querySelectorAll('.fo-tabs button').forEach(x=>{const on=x===b;x.classList.toggle('on',on);x.setAttribute('aria-selected',on)});
  box.querySelectorAll('.fo-r').forEach(r=>r.hidden=r.dataset.g!==g);}
function favSlotHtml(c){
  const g=REAL?.schedule?.games;if(!g)return'';
  const today=kstToday(),days=Object.keys(g).sort(),O=OFFSEASON;
  const season=O?.season||nextSeason();
  const mine=d=>(g[d]||[]).find(x=>x.home===c||x.away===c);
  const opening=days.find(d=>d.startsWith(season+'-'));
  const lastPrev=days.filter(d=>d.startsWith((season-1)+'-')).pop();
  const lg=x=>`<img src="${EMBLEM[x]}" alt="" loading="lazy" onerror="this.onerror=null;this.src='assets/logos/${x}.png'">`;
  const nm=x=>team(x)?.name||x;
  // 시즌 중: 정규시즌 마지막 경기 날까지, 또는 다음 시즌 개막일부터
  if((opening&&today>=opening)||(lastPrev&&today<=lastPrev)){
    const d=days.find(d=>d>=today&&mine(d));if(!d)return'';
    const x=mine(d),op=x.home===c?x.away:x.home,wd='일월화수목금토'[new Date(d+'T00:00:00Z').getUTCDay()];
    return`<a class="fb-off" href="#/games/team/${c}/${d.slice(0,4)}"><span class="fo-lbl">${d===today?'오늘 경기':'다음 경기'}</span><span class="fo-all">전체 일정 ›</span>
      <div class="fo-game"><span class="t">${lg(c)}${nm(c)} <span class="muted">vs</span> ${nm(op)}${lg(op)}</span>
      <span class="r"><b>${esc(x.time||'')}</b><small>${d===today?'':mdDot(d)+' ('+wd+') · '}${esc(x.stadium||'')}</small></span></div></a>`;
  }
  const wdOf=d=>'일월화수목금토'[new Date(d+'T00:00:00Z').getUTCDay()];
  // 비시즌: 개막 D-day + 스프링캠프
  let open;
  if(opening){const x=mine(opening)||mine(days.find(d=>d.startsWith(season+'-')&&mine(d))),op=x&&(x.home===c?x.away:x.home);
    const n=Math.round((new Date(opening)-new Date(today))/864e5);
    open=`<a class="fo-box fo-link" href="#/games/team/${c}/${season}"><span class="k">${season} 개막까지<i>전체 일정 ›</i></span><span class="v">D-${n}</span>${op?`<span class="vs">${lg(op)}<b>${nm(op)}</b>· ${esc(x.stadium||'')}</span>`:`<small>${mdDot(opening)} 개막</small>`}</a>`;
  }else open=`<div class="fo-box"><span class="k">${season} 개막</span><span class="v sm">일정 발표 전</span><small>KBO 발표 후 D-day 표시</small></div>`;
  const cp=O?.camps?.[c],place=x=>String(x).replace(/^\S+ /,''); // 1차·2차 둘 다면 나라 이름은 빼고 도시만 (칸이 좁아서)
  const camp=`<div class="fo-box"><span class="k">스프링캠프</span>${cp?`<span class="v sm">${cp.second&&cp.second!==cp.first?esc(place(cp.first))+((place(cp.first)+place(cp.second)).length>9?'<br>→ ':' → ')+esc(place(cp.second)):esc(cp.first)}</span>
    <small>${cp.depart?(today>=cp.depart&&(!cp.return||today<=cp.return)?'캠프 진행 중':mdDot(cp.depart)+' 출국')+(cp.return?' · '+mdDot(cp.return)+' 귀국':''):esc(cp.note||'')}</small>`:`<span class="v sm">발표 전</span>`}</div>`;
  // 스토브리그: 이 구단에 들어온 사람 / 나간 사람 / 남은 사람 (최근 순)
  const rows=[];const M=FA_MKT&&FA_MKT.season===season?FA_MKT.players:[];
  for(const p of M){const s=p.signed;
    if(!s){if(p.from===c)rows.push({p,t:'st',tag:'미계약',sub:`FA 미계약 · ${esc(p.pos||'')}`,d:''});continue}
    if(s.to===c&&p.from===c)rows.push({p,t:'st',tag:'잔류',sub:`FA ${esc(s.term)}`,d:s.date});
    else if(s.to===c)rows.push({p,t:'in',tag:'영입',sub:`${nm(p.from)}에서 · FA ${esc(s.term)}`,d:s.date});
    else if(p.from===c)rows.push({p,t:'out',tag:'이적',sub:`→ ${nm(s.to)} · FA ${esc(s.term)}`,d:s.date});}
  // 구단 사이를 옮긴 이동(보상선수·트레이드 등)은 FA처럼 들어오면 '영입', 나가면 '이적'. 어떤 이동인지는 설명 줄에 (입대·전역·방출은 그대로)
  const own=['입대','전역','방출','은퇴'];
  for(const m of O?.moves||[]){const det=' · '+esc(m.detail||m.kind);
    if(m.to===c&&m.from===c)rows.push({p:m,t:'st',tag:'잔류',sub:esc(m.detail||m.kind),d:m.date}); // 같은 구단 재계약(외국인 등)
    else if(m.to===c)rows.push({p:m,t:'in',tag:own.includes(m.kind)?m.kind:'영입',sub:(m.from?`${nm(m.from)}에서`:esc(m.detail||m.kind))+(m.from?det:''),d:m.date});
    else if(m.from===c)rows.push({p:m,t:'out',tag:own.includes(m.kind)?m.kind:'이적',sub:(m.to?`→ ${nm(m.to)}`:esc(m.detail||m.kind))+(m.to?det:''),d:m.date});}
  // 외국인·아시아쿼터(모두 단년 계약): 재계약은 '잔류', 새로 데려오면 '영입', 보류 명단 제외는 '결별', 보류 명단에만 있으면 '미계약'
  for(const f of O?.foreign?.[c]||[]){const tm=f.term?' · '+esc(f.term):'';
    if(f.status==='재계약')rows.push({p:f,t:'st',tag:'잔류',sub:`${esc(f.type)} 재계약${tm}`,d:f.date||''});
    else if(f.status==='신규')rows.push({p:f,t:'in',tag:'영입',sub:`${esc(f.type)} 신규${tm}`,d:f.date||''});
    else if(f.status==='결별')rows.push({p:f,t:'out',tag:'결별',sub:esc(f.type)+(f.note?' · '+esc(f.note):''),d:f.date||''});
    else if(f.status==='미계약')rows.push({p:f,t:'st',tag:'미계약',sub:esc(f.type),d:''});}
  const ord=r=>r.tag==='미계약'?3:{in:0,out:1,st:2}[r.t];rows.sort((a,b)=>ord(a)-ord(b)||(b.d||'').localeCompare(a.d||'')); // 들어옴 → 나감 → 잔류 → 미계약, 같은 칸은 최근 순
  // 스토브리그는 들어옴 / 나감 / 잔류·미계약 탭으로 나눠 한 번에 한 칸만 보여 줌. 처음엔 선수가 있는 첫 탭을 열어 둠(고른 탭은 기억하지 않음)
  const grp=r=>r.t==='in'||r.t==='out'?r.t:'st';
  const tab=FO_TABS.map(x=>x[0]).find(g=>rows.some(r=>grp(r)===g))||'in';
  return`<div class="fb-off"><span class="fo-lbl">비시즌</span><div class="fo-top">${open}${camp}</div>
    ${rows.length?`<div class="fo-h">스토브리그 <span>${mdDot(stoveAsOf(O,M)||today)} 기준</span></div>
    <div class="fo-tabs" role="tablist">${FO_TABS.map(([g,l])=>{const n=rows.filter(r=>grp(r)===g).length;return`<button type="button" role="tab" class="${g===tab?'on':''}" aria-selected="${g===tab}"${n?'':' disabled'} onclick="foTab(this,'${g}')">${l}<b>${n}</b></button>`}).join('')}</div>
    <div class="fo-list">${rows.map(r=>{const inner=`<span class="fo-t ${r.t}">${esc(r.tag)}</span><span class="tx"><b>${esc(r.p.full||fullName(r.p.id,r.p.name))}</b><small>${r.sub}</small></span>`;
      const at=` data-g="${grp(r)}"${grp(r)===tab?'':' hidden'}`;
      return`<div class="fo-r"${at}>${inner}</div>`}).join('')}</div>`:''}
  </div>`;
}

/* [APP-01] 홈 화면에 추가 안내: 폰에서만 홈 맨 위(PC QR 안내와 같은 자리), 이미 앱으로 열었거나 닫은 적이 있으면 안 보여요.
   첫 방문에는 안 보이고 두 번째 방문부터 보여요. 나갔다가 30분 넘게 지나 다시 오면 새 방문으로 세고, 새로고침은 세지 않아요.
   안드로이드 크롬은 버튼을 누르면 바로 설치 창이 뜨고, 아이폰은 사파리에서 하는 방법을 보여줘요 */
let A2HS=null; // 안드로이드 크롬의 설치 창 (beforeinstallprompt)
const IS_IOS=/iphone|ipad|ipod/i.test(navigator.userAgent);
const isApp=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const VISIT_GAP=30*60*1000;
/* 이 브라우저에 남기는 값: visit-last 마지막으로 본 시각, visit-again 두 번째 방문부터 '1'.
   방문 기록이 생기기 전부터 쓰던 사람(관심 설정 있음)은 다시 온 사람으로 봐요 */
function markVisit(){
  const last=+localStorage.getItem('visit-last');
  if(last?Date.now()-last>VISIT_GAP:localStorage.getItem('fav'))localStorage.setItem('visit-again','1');
  localStorage.setItem('visit-last',Date.now());
}
markVisit();
document.addEventListener('visibilitychange',()=>{if(document.hidden)localStorage.setItem('visit-last',Date.now());else markVisit()});
function a2hsHtml(){
  if(!IS_PHONE||isApp()||localStorage.getItem('a2hs-off')||!localStorage.getItem('visit-again'))return'';
  const how=IS_IOS?'Safari 아래쪽 <b>공유 버튼</b>(<svg class="ios-share" viewBox="0 0 20 24" aria-hidden="true"><path d="M7 8H4.5A1.5 1.5 0 0 0 3 9.5v11A1.5 1.5 0 0 0 4.5 22h11a1.5 1.5 0 0 0 1.5-1.5v-11A1.5 1.5 0 0 0 15.5 8H13M10 15V2M6 5.5 10 1.5l4 4"/></svg>, 안 보이면 ⋯ 안에 있음)을 누르고 <b>홈 화면에 추가</b> 선택'
    :'브라우저 메뉴(⋮ 또는 ≡)에서 <b>홈 화면에 추가</b> 또는 <b>앱 설치</b> 선택';
  return `<div class="a2hs" id="a2hs"><button class="a2hs-x" aria-label="닫기" onclick="a2hsOff()">×</button>
    <img src="assets/app/icon-192.png" alt="" width="52" height="52">
    <div><b>큐런을 홈 화면에 추가하기</b><span>앱처럼 아이콘을 눌러 바로 열기</span>
    ${!IS_IOS&&A2HS?`<button class="a2hs-go" onclick="a2hsGo()">홈 화면에 추가</button>`:`<small>${how}</small>`}</div></div>`;
}
let FULL_NAMES={}; // 외국인·아시아쿼터 풀네임: id → {full} (data/foreign_names.json)
const fullName=(id,name)=>FULL_NAMES[String(id)]?.full||name;
/* [MORE-12] 관심 구단 초기화 */
function favReset(){fav.set({...fav.get(),teams:[]});more('fav')}
/* [HOME-07] PC 안내: 마우스로 보는 넓은 화면(PC)에서만 홈 맨 위에 휴대폰으로 여는 QR. 보이는 조건은 css .pcqr, ×로 닫으면 다시 안 나옴 */
function pcQrHtml(){
  if(IS_PHONE||isApp()||localStorage.getItem('pcqr-off'))return'';
  return `<div class="pcqr" id="pcqr"><button class="a2hs-x" aria-label="닫기" onclick="pcQrOff()">×</button>
    <img src="assets/qr-qrun.png" alt="큐런 주소 QR 코드" width="112" height="112">
    <div><b>큐런을 모바일로 편하게 보기</b><span>휴대폰 카메라로 QR 찍고 바로 열기</span><small>qrunkbo.com</small></div></div>`;
}
function pcQrOff(){localStorage.setItem('pcqr-off','1');document.getElementById('pcqr')?.remove()}
function a2hsOff(){localStorage.setItem('a2hs-off','1');document.getElementById('a2hs')?.remove()}
async function a2hsGo(){if(!A2HS)return;A2HS.prompt();const r=await A2HS.userChoice;A2HS=null;if(r.outcome==='accepted')a2hsOff();else route()}
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();A2HS=e;if(document.getElementById('a2hs'))route()});
window.addEventListener('appinstalled',a2hsOff);
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});

/* 순위표 팀 이름 옆 작은 로고 */
const tlogo=c=>EMBLEM[c]?`<img class="tlogo" src="${EMBLEM[c]}" alt="" loading="lazy" onerror="this.onerror=null;this.src='assets/logos/${c}.png'">`:'';
/* [HOME-03] 경기 일정 (경기 탭): ‹ 날짜 › + 달력. 줄 수는 그날 경기 수만큼 */
let schedDate=null;
const ymd=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
/* 경기가 있는 날 찾기: dir=1 다음, -1 이전. from 당일 포함 여부는 incl. 1년 안에 없으면 null */
function findGameDay(from,dir,incl){
  const d=new Date(from+'T00:00:00'); if(!incl) d.setDate(d.getDate()+dir);
  for(let i=0;i<400;i++,d.setDate(d.getDate()+dir)) if(gamesOn(ymd(d)).length) return ymd(d);
  return null;
}
/* 처음 열 때: 오늘부터 경기가 있는 첫날. 비시즌이면 그게 곧 개막일.
   남은 경기가 없으면(다음 시즌 일정 발표 전) 마지막 경기일 */
function defaultSchedDate(){const t=ymd(new Date());return findGameDay(t,1,true)||findGameDay(t,-1,true)||t}
const nextSeason=()=>REAL?.schedule?.season||new Date().getFullYear(); // 발표된 일정의 시즌
function scheduleHtml(){
  if(!schedDate) schedDate=defaultSchedDate();
  const today=ymd(new Date()), d=new Date(schedDate+'T00:00:00'), wd='일월화수목금토'[d.getDay()];
  const games=gamesOn(schedDate);
  const prev=findGameDay(schedDate,-1,false), next=findGameDay(schedDate,1,false);
  const opening=regOpening(nextSeason()), notice=today<opening&&schedDate===opening?`<p class="sched-note">${nextSeason()}시즌 개막일</p>`:'';
  let wxAny=false;
  // 점수와 취소 여부는 이 사이트에 없음 (발표된 날짜·시각·대진·구장만). 올스타전은 구단 대신 '드림'·'나눔'이라 이름만 그대로 적음
  const rows=games.length?games.map(g=>{const w=gameWx(g,schedDate);if(w)wxAny=true;
    return `<div class="game${w?' has-wx':''}"><span class="tm">${tlogo(g.away)}${team(g.away)?.name||g.away}</span><span class="mid"><b>${g.time}</b><small>${g.stadium}</small>${w}</span><span class="tm">${tlogo(g.home)}${team(g.home)?.name||g.home}</span></div>`})
    :[`<div class="game empty"><span class="muted">경기 없는 날</span></div>`];
  if(wxAny) rows.push(`<p class="gwx-note">경기 시작 시각 날씨 · 기상청 단기예보</p>`);
  return `${notice}<div class="datebar"><button onclick="moveDate(-1)" aria-label="이전 경기일"${prev?'':' disabled'}>‹</button>
      <label class="date"><span>${d.getMonth()+1}월 ${d.getDate()}일 (${wd})</span><input type="date" value="${schedDate}" onchange="schedDate=findGameDay(this.value,1,true)||findGameDay(this.value,-1,true)||this.value;refreshSched()"></label>
      <button onclick="moveDate(1)" aria-label="다음 경기일"${next?'':' disabled'}>›</button></div>
    <div class="gamehead"><span>원정</span><span>구장</span><span>홈</span></div>${rows.join('')}`;
}
function moveDate(n){const g=findGameDay(schedDate,n,false);if(g){schedDate=g;refreshSched()}} // 경기 없는 날은 건너뛰고 가장 가까운 경기일로
function refreshSched(){document.getElementById('sched').innerHTML=scheduleHtml()}

/* ---------- 플레이북 ---------- */
/* [PB-05] 플레이북 맨 위 야구장 그림: 마운드 → 구종 분석, 홈플레이트 → 작전 분석 (두 항목은 아래 목록에서 뺌) */
const PB_FIELD={pitch:{x:160,y:186,lx:160,ly:156},tactic:{x:160,y:240,lx:160,ly:270}};
// [PB-07] 야구장 위치별 버튼: 마운드는 구종 화면, 나머지는 그 위치의 작전·예외 상황 화면(#/playbook/at/위치)을 엶
const PB_SPOTS=[
  {k:'bat',  t:'타석',x:160,y:240,lx:160,ly:272},
  {k:'run',  t:'주루',x:214,y:184,lx:262,ly:214},
  {k:'def',  t:'수비',lx:78, ly:140},
  {k:'bench',t:'벤치',lx:66, ly:214},
  {k:'park', t:'구장',lx:160,ly:72}];
function pbField(){
  const tag=(x,y,t)=>`<g class="pbf-tag"><rect class="pbf-hit" x="${x-40}" y="${y-22}" width="80" height="44"/><rect x="${x-34}" y="${y-12}" width="68" height="24" rx="12"/><text x="${x}" y="${y+4.5}">${t} ›</text></g>`;
  const f=PB_FIELD.pitch;
  const spot=o=>`<a class="pbf-spot" href="#/playbook/at/${o.k}" aria-label="${o.t}">
    ${o.x?`<circle class="pbf-ring" cx="${o.x}" cy="${o.y}" r="16"/><circle cx="${o.x}" cy="${o.y}" r="28" fill="transparent"/>`:''}${tag(o.lx,o.ly,o.t)}</a>`; // 위치 표시가 필요 없는 수비·벤치·구장은 동그라미 없이 이름표만
  return `<div class="pbf"><svg viewBox="0 32 320 254" role="img" aria-label="야구장 그림">
    <path class="pbf-grass" d="M160 240 L19 99 A200 200 0 0 1 301 99 Z"/>
    <path class="pbf-warn" d="M19 99 A200 200 0 0 1 301 99" fill="none"/>
    <path class="pbf-dirt" d="M160 240 L71.6 151.6 A125 125 0 0 1 248.4 151.6 Z"/>
    <rect class="pbf-grass" x="131" y="156" width="58" height="58" transform="rotate(45 160 185)"/>
    <path class="pbf-line" d="M160 240 L19 99 M160 240 L301 99"/>
    <path class="pbf-base" d="M160 240 L215 185 L160 130 L105 185 Z" fill="none"/>
    <rect class="pbf-bag" x="209" y="179" width="10" height="10" transform="rotate(45 214 184)"/>
    <rect class="pbf-bag" x="155" y="125" width="10" height="10" transform="rotate(45 160 130)"/>
    <rect class="pbf-bag" x="101" y="179" width="10" height="10" transform="rotate(45 106 184)"/>
    <circle class="pbf-dirt" cx="160" cy="240" r="13"/><path class="pbf-bag" d="M155 236 h10 v4 l-5 5 l-5 -5 z"/>
    
    <a class="pbf-spot" href="#/playbook/pitch" aria-label="${PLAYBOOK.pitch.title}">
      <circle class="pbf-ring" cx="${f.x}" cy="${f.y}" r="16"/><circle class="pbf-dirt" cx="160" cy="186" r="11"/><rect class="pbf-bag" x="155" y="184" width="10" height="3"/>
      <circle cx="${f.x}" cy="${f.y}" r="28" fill="transparent"/>${tag(f.lx,f.ly,'구종')}</a>
    ${PB_SPOTS.map(spot).join('')}
  </svg></div>`;
}
/* [PB-06] 구종 분석: 구종마다 궤적 애니메이션 (오른손 투수 기준, 회색 점선 = 직구)
   왼쪽 = 포수 시점(옆 움직임), 오른쪽 = 옆에서 본 모습(위아래 움직임), 아래 = 실밥 있는 공의 회전 방향.
   처음엔 던지기 전 모습, 누르면 한 번 던짐.
   아이폰 '동작 줄이기'를 켜도 누를 때는 움직임 (직접 누른 동작이라서. 켜 두면 도착 모습으로 바로 넘어가 버려 애니메이션이 안 보였음) */
// c: 포수 시점 곡선(릴리스 64,22 → 홈플레이트), t: 날아가는 시간(초, 느린 공일수록 길게)
// d: 공 앞면(포수 쪽)이 도는 방향 = 공이 휘는 방향 [가로, 세로(아래 +)], g: 총알처럼 도는 정도(자이로), r: 화면에 보이는 회전 속도
const PITCH_MOVE={
  fastball:{c:[68,42,74,64,80,86],t:.7, d:[-.35,-1],g:.1,r:1,  spin:'역회전 · 덜 떨어져 떠오르는 느낌'},
  twoseam: {c:[72,48,79,84,67,106],t:.76,d:[-.9,-.45],g:.15,r:.95,spin:'비스듬한 역회전 · 팔 쪽으로 휘며 가라앉음'},
  cutter:  {c:[68,46,77,80,93,98],t:.74,d:[.6,-.45],g:.5,r:.9,spin:'살짝 기운 회전 · 끝에서 짧게 꺾임'},
  slider:  {c:[66,50,81,92,104,117],t:.84,d:[.75,.3],g:.8,r:.9,spin:'총알처럼 도는 회전(자이로) · 옆으로 휘며 떨어짐'},
  sweeper: {c:[64,50,86,90,123,104],t:.9, d:[1,.05],g:.2,r:.9,spin:'옆회전 · 옆으로 크게 쓸고 감'},
  curve:   {c:[60,-4,84,56,90,132],t:1.12,d:[.3,1],g:.15,r:1,spin:'앞으로 구르는 회전(탑스핀) · 위에서 크게 떨어짐'},
  changeup:{c:[70,52,78,90,69,121],t:.95,d:[-.8,-.4],g:.2,r:.55,spin:'느린 역회전 · 직구처럼 오다 가라앉음'},
  fork:    {c:[69,26,79,36,80,133],t:.86,d:[0,-1],g:.3,r:.12,spin:'회전 거의 없음 · 앞에서 뚝 떨어짐'}};
const PA_HOLD=1.4, PA_N=60;
function paPt(c,u){const v=1-u,a=v*v*v,b=3*v*v*u,d=3*v*u*u,e=u*u*u;return [a*64+b*c[0]+d*c[2]+e*c[4],a*22+b*c[1]+d*c[3]+e*c[5]]}
const PA_SIDE_DROP=30; // 옆 그림의 릴리스 높이를 낮추는 값 (가로를 압축해서 그대로 두면 너무 높아 보임)
const paSide=(u,y)=>[16+u*128,y+(1-u)*PA_SIDE_DROP]; // 옆 그림: 왼쪽 마운드 → 오른쪽 홈플레이트, 도착 높이는 포수 시점과 같은 값
// 실밥: 테니스공 곡선(구면 위 8자), 회전축 둘레로 돌려 앞면만 그림
const PA_SEAM=Array.from({length:96},(_,i)=>{const t=i/96*2*Math.PI,a=.7,b=.3;return [a*Math.cos(t)+b*Math.cos(3*t),a*Math.sin(t)-b*Math.sin(3*t),2*Math.sqrt(a*b)*Math.sin(2*t)]});
function paSeam(m,ang,R,side){
  const d=Math.hypot(...m.d)||1, w=[-m.d[1]/d*(1-m.g),m.d[0]/d*(1-m.g),m.g], n=Math.hypot(...w)||1, k=w.map(x=>x/n);
  const C=Math.cos(ang),S=Math.sin(ang);
  const rot=p0=>{const p=[p0[0]*.8-p0[2]*.6,p0[1],p0[0]*.6+p0[2]*.8]; // 보기 좋게 살짝 비튼 기본 자세
    const kp=k[0]*p[0]+k[1]*p[1]+k[2]*p[2],x=[k[1]*p[2]-k[2]*p[1],k[2]*p[0]-k[0]*p[2],k[0]*p[1]-k[1]*p[0]];
    const q=p.map((v,i)=>v*C+x[i]*S+k[i]*kp*(1-C));
    return side?[q[2],q[1],q[0]]:q}; // 옆 그림: 1루 쪽에서 본 모습 (포수 쪽 = 오른쪽)
  let path='',on=false;
  PA_SEAM.concat([PA_SEAM[0]]).forEach(p=>{const [x,y,z]=rot(p);if(z>0){path+=(on?'L':'M')+(x*R).toFixed(2)+' '+(y*R).toFixed(2);on=true}else on=false});
  return path;
}
const paBall=r=>`<g class="pa-b"><circle class="pa-ball" r="${r}"/><path class="pa-seam"/><path class="pa-stitch"/></g>`;
function pitchAnim(id,name){
  const m=PITCH_MOVE[id]; if(!m) return '';
  const nm=(name||id).split(' (')[0], F=Array.from({length:PA_N+1},(_,i)=>paPt(PITCH_MOVE.fastball.c,i/PA_N));
  const line=pts=>'M'+pts.map(p=>p.map(v=>v.toFixed(1)).join(' ')).join('L');
  const ghost=g=>id!=='fastball'?`<path class="pa-ghost" d="${line(g)}"/>`:'';
  return `<figure class="pb-anim" data-pitch="${id}" role="button" tabindex="0" aria-label="${nm} 던지기">
    <svg class="pa-v" viewBox="0 0 160 150" role="img" aria-label="${nm} 포수 시점 궤적">
      <text class="pa-h" x="6" y="12">포수 시점</text>
      <path class="pa-plate" d="M62 141 h36 v4 l-18 5 l-18 -5 z"/>
      <rect class="pa-zone" x="58" y="78" width="44" height="54" rx="2"/><path class="pa-grid" d="M72.7 78 v54 M87.3 78 v54 M58 96 h44 M58 114 h44"/>
      <circle class="pa-rel" cx="64" cy="22" r="3"/>${ghost(F)}<path class="pa-trail"/>${paBall(3)}
      <text class="pa-side" x="6" y="146">3루 쪽</text><text class="pa-side" x="154" y="146" text-anchor="end">1루 쪽</text>
    </svg>
    <svg class="pa-s" viewBox="0 0 160 150" role="img" aria-label="${nm} 옆에서 본 궤적">
      <text class="pa-h" x="6" y="12">옆에서 본 모습</text>
      <path class="pa-ground" d="M0 141 H160"/><path class="pa-mound" d="M0 141 Q14 133 30 141 Z"/>
      <rect class="pa-zone" x="141" y="78" width="9" height="54" rx="1.5"/><path class="pa-plate" d="M138 141 h15 v3 h-15 z"/>
      <circle class="pa-rel" cx="16" cy="${22+PA_SIDE_DROP}" r="3"/>${ghost(F.map((p,i)=>paSide(i/PA_N,p[1])))}<path class="pa-trail"/>${paBall(4.6)}
      <text class="pa-side" x="6" y="132">투수</text><text class="pa-side" x="154" y="72" text-anchor="end">타자 앞</text>
    </svg>
    <figcaption><svg class="pa-spin" viewBox="-12 -12 24 24" aria-hidden="true">${paBall(10.5)}</svg><span>${m.spin}</span><span class="pa-hint" aria-hidden="true"><svg class="pa-play" viewBox="0 0 24 24"><path d="M8 5.5v13l10.5-6.5z"/></svg><svg class="pa-again" viewBox="0 0 24 24"><path d="M19 12a7 7 0 1 1-2.05-4.95" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><path d="M19.5 3.5v5.5h-5.5z"/></svg></span></figcaption>
  </figure>`;
}
// 처음엔 던지기 전 모습으로 멈춰 있고, 크림색 상자를 누르면 한 번 던짐 (다시 누르면 처음부터). 다른 화면으로 가면 저절로 멈춤
let paRaf=0;
function pitchAnimStart(){
  const figs=[...document.querySelectorAll('.pb-anim')]; if(!figs.length) return;
  const SPIN_END=PA_HOLD; // 도착 뒤 SPIN_END초 더 돌다 멈춤
  const st=figs.map(f=>{const m=PITCH_MOVE[f.dataset.pitch],P=Array.from({length:PA_N+1},(_,i)=>paPt(m.c,i/PA_N));
    return {f,m,P,S:P.map((p,i)=>paSide(i/PA_N,p[1])),v:f.querySelector('.pa-v'),s:f.querySelector('.pa-s'),b:f.querySelector('.pa-spin'),t0:null}});
  const ball=(svg,x,y,R,ang,m,side)=>{const g=svg.querySelector('.pa-b'),d=paSeam(m,ang,R*.98,side);
    g.setAttribute('transform',`translate(${x.toFixed(2)} ${y.toFixed(2)})`);g.querySelector('.pa-ball').setAttribute('r',R.toFixed(2));
    g.querySelector('.pa-seam').setAttribute('d',d);const s=g.querySelector('.pa-stitch');s.setAttribute('d',d);s.style.strokeWidth=(R*.32).toFixed(2)};
  const draw=(o,ph)=>{const {m,P,S}=o,u=Math.min(Math.max(ph,0)/m.t,1),i=Math.round(u*PA_N),ang=.6+Math.min(ph,m.t+SPIN_END)*m.r*2*Math.PI*1.1;
    const tr=pts=>u>0?'M'+pts.slice(0,i+1).map(p=>p[0].toFixed(1)+' '+p[1].toFixed(1)).join('L'):'';
    const pv=paPt(m.c,u);
    o.v.querySelector('.pa-trail').setAttribute('d',tr(P));o.s.querySelector('.pa-trail').setAttribute('d',tr(S));
    ball(o.v,pv[0],pv[1],3+6*u,ang,m,false);ball(o.s,...paSide(u,pv[1]),4.6,ang,m,true);ball(o.b,0,0,10.5,ang,m,false)};
  const tick=()=>{const now=performance.now();paRaf=0;if(!document.body.contains(st[0].f)) return;
    let more=false;
    st.forEach(o=>{if(o.t0==null) return;const ph=(now-o.t0)/1000;draw(o,ph);
      if(ph>=o.m.t+SPIN_END){o.t0=null;o.f.classList.remove('on');o.f.classList.add('done')}else more=true});
    if(more) paRaf=requestAnimationFrame(tick)};
  const play=o=>{o.f.classList.add('on');
    o.t0=performance.now();if(!paRaf) paRaf=requestAnimationFrame(tick)};
  cancelAnimationFrame(paRaf);paRaf=0;
  st.forEach(o=>{draw(o,0);
    o.f.addEventListener('click',()=>play(o));
    o.f.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();play(o)}})});
}
const pbCard=(i,item)=>`<div class="card pbitem${i.id===item?' hl':''}" id="pb-${i.id}"><b>${i.name}</b><p style="margin:6px 0 0">${i.body}</p></div>`;
function pbGroups(items,card,item){
  if(!items.some(i=>i.g)) return items.map(card).join('');
  const gs=[];items.forEach(i=>{let g=gs.find(x=>x.n===i.g);if(!g)gs.push(g={n:i.g,a:[]});g.a.push(i)});
  return gs.map(g=>`<h2 class="pb-gh">${g.n}</h2>`+g.a.map(i=>pbCard(i,item)).join('')).join('');
}
// 위치 화면: 작전과 예외 상황을 바로 펼쳐서 보여 줌
function pbSpotPage(k){
  const o=PB_SPOTS.find(x=>x.k===k);if(!o){location.hash='#/playbook';return}
  const part=(sec,lab)=>{const a=PLAYBOOK[sec].items.filter(i=>i.at===k);return a.length?`<h2 class="pb-gh">${lab}</h2>`+a.map(i=>pbCard(i)).join(''):''};
  if(k==='park'){loadPF();page('구장 분석',parkHtml()+part('tactic','작전')+part('rare','이럴 땐 어떻게? 예외 상황'),{tab:'playbook',back:true});return}
  page(o.t,part('tactic','작전')+part('rare','이럴 땐 어떻게? 예외 상황'),{tab:'playbook',back:true});
}
/* [PB-09] 구장 분석 (플레이북 야구장 그림의 '구장' 이름표 → #/playbook/at/park)
   - 홈구장 지도: assets/korea-map.svg 위에 구장 위치(점)와 구단 로고. 로고를 누르면 아래에서 규격 창이 올라옴
   - 담장 거리 겹쳐 보기: 구장을 골라 [좌, 좌중간, 중앙, 우중간, 우] 거리를 겹쳐 그림. 좌·중·우만 공개된 구장은 점선
   - 득점 파크팩터: data/park_factors.json. 큐런이 계산해 둔 값, 식은 js/metrics.js park.pf_r. 화면은 저장된 값만 보여 줌
   규격 값은 js/data.js PARK_INFO (출처 포함, 모르는 값은 null → '–' / '확인 중') */
let PF=null; // null: 불러오는 중, false: 불러오지 못함
function loadPF(){
  if(loadPF.p||typeof getJSON==='undefined')return; // 이 주소로 바로 들어오면 real.js가 받은 뒤 다시 그릴 때 불러옴
  loadPF.p=getJSON('park_factors.json').then(d=>{PF=d&&d.parks&&Object.keys(d.parks).length?d:false}).catch(()=>{PF=false})
    .finally(()=>{if(location.hash.startsWith('#/playbook/at/park')){const y=scrollY;route();scrollTo(0,y)}});
}
const PK_MAP={w:300,h:439,lon0:125,lat1:38.65,k:Math.cos(36.2*Math.PI/180)}; // assets/korea-map.svg와 같은 투영
PK_MAP.s=PK_MAP.w/((129.7-PK_MAP.lon0)*PK_MAP.k);
const pkXY=([la,lo])=>[(lo-PK_MAP.lon0)*PK_MAP.k*PK_MAP.s,(PK_MAP.lat1-la)*PK_MAP.s];
const PK_DIR=['좌','좌중','중','우중','우'];
const pkColor=p=>(TEAMS.find(t=>t.code===p.t[0])||{}).color||'#111';
const pkCan=p=>!!(p.d[0]&&p.d[2]&&p.d[4]); // 겹쳐 보기: 좌·중·우 거리는 있어야 그림
let PK_SEL=['잠실','대구'];
function pkBar(v,c){
  const w=v==null?0:Math.min(50,Math.abs(v-100)); // 막대 반쪽 = 50점 차이
  return `<span class="pk-bar"><i class="pk-mid"></i>${v==null?'':`<i class="pk-v" style="${v>=100?'left':'right'}:50%;width:${w}%;background:${c}"></i>`}</span>`;
}
function pkMapHtml(){
  let g='';
  for(const p of PARK_INFO){const [x,y]=pkXY(p.at),[ox,oy]=p.o;
    g+=`<line x1="${x.toFixed(1)}" y1="${y.toFixed(1)}" x2="${ox}" y2="${oy}"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.6"/>`}
  const btn=p=>`<button type="button" class="pk-mb" style="left:${p.o[0]/PK_MAP.w*100}%;top:${p.o[1]/PK_MAP.h*100}%" onclick="pkOpen('${p.n}')" aria-label="${p.n} ${p.full} 규격 보기">${p.t.map(tlogo).join('')}<span>${p.n}</span></button>`;
  return `<div class="pk-map"><img src="assets/korea-map.svg" alt="" width="${PK_MAP.w}" height="${PK_MAP.h}"><svg class="pk-pins" viewBox="0 0 ${PK_MAP.w} ${PK_MAP.h}" aria-hidden="true">${g}</svg>${PARK_INFO.map(btn).join('')}</div>`;
}
function pkFanHtml(){
  const ox=160,oy=236,s=1.55,ang=[-45,-22.5,0,22.5,45].map(a=>a*Math.PI/180),pt=(m,a)=>[ox+Math.sin(a)*m*s,oy-Math.cos(a)*m*s];
  const P=xy=>xy.map(v=>v.toFixed(1)).join(',');
  let g=`<path class="pk-fl" d="M${P(pt(130,ang[0]))} L${ox},${oy} L${P(pt(130,ang[4]))}"/>`;
  for(const r of [100,120]){const a=pt(r,ang[0]),b=pt(r,ang[4]);g+=`<path class="pk-arc" d="M${P(a)} A${r*s},${r*s} 0 0 1 ${P(b)}"/><text class="pk-rl" x="${(ox-r*s*.707-4).toFixed(1)}" y="${(oy-r*s*.707-4).toFixed(1)}">${r}m</text>`}
  const bb=27.43*s*.707;g+=`<path class="pk-dia" d="M${ox},${oy} l${bb.toFixed(1)},${-bb.toFixed(1)} l${-bb.toFixed(1)},${-bb.toFixed(1)} l${-bb.toFixed(1)},${bb.toFixed(1)}z"/>`;
  for(const n of PK_SEL){const p=PARK_INFO.find(x=>x.n===n);if(!p||!pkCan(p))continue;
    const idx=p.d.map((m,i)=>m?i:-1).filter(i=>i>=0),pts=idx.map(i=>P(pt(p.d[i],ang[i]))),all=idx.length===5,c=pkColor(p);
    g+=`<polyline points="${pts.join(' ')}" stroke="${c}" class="pk-line${all?'':' part'}"/>`+(all?'':pts.map(q=>`<circle cx="${q.split(',')[0]}" cy="${q.split(',')[1]}" r="3.2" fill="${c}"/>`).join(''))}
  const chip=p=>{const on=PK_SEL.includes(p.n),c=pkColor(p);
    return pkCan(p)?`<button type="button" class="pk-chip${on?' on':''}" aria-pressed="${on}" style="${on?`background:${c};border-color:${c}`:''}" onclick="pkToggle('${p.n}')">${p.n}</button>`
      :`<button type="button" class="pk-chip off" disabled title="담장 거리 확인 중">${p.n}</button>`};
  return `<div class="card" id="pk-fan"><div class="pk-chips">${PARK_INFO.map(chip).join('')}</div>
    <svg class="pk-fan" viewBox="0 0 320 250" role="img" aria-label="고른 구장의 담장 거리 겹쳐 보기">${g}</svg>
    <p class="muted pk-cap">실선: 다섯 곳 거리 공개 · 점선: 좌·중·우만 공개 (좌중간·우중간 거리 모름) · 흐린 버튼: 담장 거리 확인 중 · 다섯 곳을 곧게 이은 그림이라 실제 담장 곡선과 조금 다름</p></div>`;
}
function pkToggle(n){
  PK_SEL=PK_SEL.includes(n)?PK_SEL.filter(x=>x!==n):[...PK_SEL,n];
  const el=document.getElementById('pk-fan');if(el)el.outerHTML=pkFanHtml();
}
const pfYears=()=>[...new Set(Object.values(PF.parks).flatMap(v=>v.years))].sort();
function pkPfHtml(){
  if(PF===null) return '<p class="muted">파크팩터 불러오는 중…</p>';
  if(PF===false) return '<p class="muted">파크팩터 불러오지 못함</p>';
  const rows=PARK_INFO.filter(p=>PF.parks[p.n]).sort((a,b)=>PF.parks[b.n].pf_r-PF.parks[a.n].pf_r), used=pfYears(); // used: 실제로 계산에 들어간 시즌
  const short=rows.filter(p=>PF.parks[p.n].years[0]>used[0]), wait=PF.waiting||[];
  return `<div class="card">${rows.map(p=>{const v=PF.parks[p.n];return `<button type="button" class="pk-rk" onclick="pkOpen('${p.n}')"><span class="pk-rn">${p.n}${short.includes(p)?'<sup>*</sup>':''}</span>${pkBar(v.pf_r,pkColor(p))}<b>${v.pf_r}</b></button>`}).join('')}
    <p class="muted pk-cap">100 = 리그 평균 · 크면 점수가 많이 나는 구장, 작으면 적게 나는 구장${short.map(p=>{const y=PF.parks[p.n].years;return ` · * ${p.n}: ${y[0]}년부터 ${y.length}시즌 (구장이 바뀐 해부터)`}).join('')}${wait.map(n=>` · ${n}: 새 구장이라 홈경기 30경기 뒤부터 표시`).join('')}</p></div>`;
}
function parkHtml(){
  const yrs=PF&&PF.years?` <span class="pk-sub">${pfYears()[0]}~${pfYears().at(-1)} 정규시즌</span>`:'';
  return `<p class="pb-intro">구장마다 담장 거리와 높이가 달라, 같은 타구도 어떤 구장에서는 홈런이 되고 어떤 구장에서는 뜬공으로 잡힌다. 지도에서 구단 로고를 누르면 그 구장 규격과 기록이 나온다.</p>
    <h2 class="pb-gh">홈구장 지도</h2><div class="card">${pkMapHtml()}<p class="muted pk-cap">로고 누르면 구장 규격 보기 · 수도권 4곳은 선으로 위치 표시</p></div>
    <h2 class="pb-gh">담장 거리 겹쳐 보기</h2>${pkFanHtml()}
    <h2 class="pb-gh">${sterm('pf','득점 파크팩터')}${yrs}</h2>${pkPfHtml()}`;
}
function pkOpen(n){
  const p=PARK_INFO.find(x=>x.n===n);if(!p)return;pkClose();
  const v=PF&&PF.parks?PF.parks[n]:null,c=pkColor(p);
  const pf=v?`${pkBar(v.pf_r,c)}<b>${v.pf_r}</b></div><p class="muted pk-n">${v.years[0]}~${v.years.at(-1)} 정규시즌 ${v.years.length}시즌 · 이 구장 경기당 양 팀 ${v.home_rpg}점 ÷ 원정경기 ${v.road_rpg}점<br>시즌별 ${Object.entries(v.per).map(([y,x])=>y+' '+x).join(' · ')}</p>`
    :`${pkBar(null)}<b class="muted">${PF===null?'불러오는 중…':PF&&PF.waiting?.includes(n)?'집계 전':'없음'}</b></div>`;
  document.body.insertAdjacentHTML('beforeend',`<div class="pk-dim" onclick="pkClose()"></div><div class="pk-sheet" role="dialog" aria-modal="true" aria-label="${p.n} 구장 규격">
    <div class="pk-grip"></div><button type="button" class="pk-x" onclick="pkClose()" aria-label="닫기">×</button>
    <div class="pk-h"><b>${p.n}</b> <span class="muted">${p.full}</span><span class="pk-tm">${p.t.map(tlogo).join('')}</span></div>
    <div class="pk-dim5">${p.d.map((x,i)=>`<span><i>${PK_DIR[i]}</i><b>${x??'–'}</b></span>`).join('')}</div>
    <div class="pk-fh"><span class="muted">담장 높이</span> <b>${p.fh??'확인 중'}</b> <span class="muted">· 단위 m</span></div>
    ${p.f?`<p class="pk-f">${p.f}</p>`:''}
    <div class="pk-pf"><span class="pk-l">득점 파크팩터</span>${pf}
    <p class="muted pk-src">${p.src?`규격 출처 <a href="${p.src.url}" target="_blank" rel="noopener">${p.src.n}</a> · `:'규격: 구단 공식 값 확인 중 · '}파크팩터는 큐런 계산값 (100 = 리그 평균)</p></div>`);
  document.querySelector('.pk-sheet .pk-x').focus();
}
function pkClose(){document.querySelectorAll('.pk-dim,.pk-sheet').forEach(e=>e.remove())}
addEventListener('keydown',e=>{if(e.key==='Escape')pkClose()});
addEventListener('hashchange',pkClose);
// [PB-08] 내 키로 보는 스트라이크존: KBO ABS는 타자 키에 비례해 존 위·아래를 정함 (좌우는 키와 상관없이 같음)
// 2026 시즌 값(2025년과 같음): 위 = 키의 55.75%, 아래 = 키의 27.04%, 좌우 폭 47.18cm(홈플레이트 43.18cm + 양쪽 2cm)
// 판정: 홈플레이트 중간면과 끝면 두 곳에서 모두 존을 지나야 스트라이크
const ABS_ZONE={top:.5575,bot:.2704,w:47.18,base:'2026 시즌 KBO 기준'};
function pbZone(){
  return `<h2>내 키로 보는 스트라이크존 <span class="muted">ABS</span></h2>
  <div class="card pbz"><svg class="pbz-svg" viewBox="0 0 320 240" role="img" aria-label="키에 따른 스트라이크존 그림"><g id="pbz-g"></g></svg>
    <label class="pbz-row"><span>내 키</span><input id="pbz-h" type="range" min="150" max="200" step="1" value="175" oninput="pbZoneDraw()" aria-label="키 고르기"><b id="pbz-v"></b></label>
    <p id="pbz-t" class="pbz-t"></p>
    <p class="muted pbz-src">${ABS_ZONE.base} · 위 키의 ${(ABS_ZONE.top*100).toFixed(2)}%, 아래 ${(ABS_ZONE.bot*100).toFixed(2)}% · 좌우 ${ABS_ZONE.w}cm</p></div>`;
}
function pbZoneDraw(){
  const inp=document.getElementById('pbz-h');if(!inp)return;
  // 포수 뒤 왼쪽 위에서 비스듬히 본 입체 그림(우타자 기준). 1cm = 1칸, 투수 쪽(깊이)은 오른쪽 위로 비스듬히
  const h=+inp.value, Z=ABS_ZONE, CX=178, G=232;
  const pr=(X,Y,Zd)=>[CX+X+Zd*.62, G-Y-Zd*.38];      // Zd: 홈플레이트 뒤 끝에서 투수 쪽으로 cm
  const pt=(X,Y,Zd)=>pr(X,Y,Zd).map(v=>v.toFixed(1)).join(' ');
  const top=h*Z.top, bot=h*Z.bot, hw=Z.w/2;
  const plane=(Zd,cls)=>`<path class="${cls}" d="M${pt(-hw,bot,Zd)} L${pt(hw,bot,Zd)} L${pt(hw,top,Zd)} L${pt(-hw,top,Zd)} Z"/>`;
  const edge=(X,Y)=>`M${pt(X,Y,43.18)} L${pt(X,Y,0)}`;
  const plate=`<path class="pbz-plate3" d="M${pt(-21.59,0,43.18)} L${pt(21.59,0,43.18)} L${pt(21.59,0,21.59)} L${pt(0,0,0)} L${pt(-21.59,0,21.59)} Z"/>`;
  // 타자 픽토그램: 관절을 실제 3차원 위치(cm)로 잡고 존과 같은 시점으로 투영 → 몸·팔·배트의 앞뒤가 맞음
  // 우타자: 홈플레이트 왼쪽 타석에서 플레이트(오른쪽)를 보고 섬. 오른쪽 어깨·뒷발이 포수 쪽(보는 사람 쪽), 왼발이 투수 쪽
  const sc=h/175, J=(x,yy,z)=>pt(-80+x*sc, yy*h, 20+z*sc);  // x: 플레이트 쪽 +, yy: 키 비율, z: 투수 쪽 +
  const seg=(w,...q)=>`<path class="pbz-limb" style="stroke-width:${(w*sc).toFixed(1)}" d="M${q.map(v=>J(...v)).join(' L')}"/>`;
  const hd=pr(-80+7*sc,.885*h,20-1*sc);
  // 팔: 먼 쪽(왼)팔은 가슴 앞을 지나 팔꿈치가 플레이트 쪽으로, 가까운 쪽(오른)팔은 팔꿈치를 포수 쪽 뒤로 듦. 두 손은 오른쪽 어깨 위에서 배트를 잡음
  const man=`<g class="pbz-man">
    ${seg(14,[-2,.47,9],[10,.265,22],[2,.035,27])}
    ${seg(8.5,[5,.735,12],[20,.645,-2],[-3,.81,-20])}
    ${seg(26,[-4,.48,1],[4,.735,0])}
    <circle cx="${hd[0].toFixed(1)}" cy="${hd[1].toFixed(1)}" r="${(10.5*sc).toFixed(1)}"/>
    ${(()=>{const r=10.5*sc,cx=hd[0],cy=hd[1],R=r*1.08,yb=cy-r*.25; // 타자 헬멧: 머리를 덮는 둥근 윗부분 + 투수 쪽 챙, 경계는 흰 선
      return `<path d="M${(cx-R).toFixed(1)} ${yb.toFixed(1)} A${R.toFixed(1)} ${R.toFixed(1)} 0 0 1 ${(cx+R).toFixed(1)} ${yb.toFixed(1)} L${(cx+R+r*.75).toFixed(1)} ${(yb+r*.05).toFixed(1)} Q${(cx+R+r*.85).toFixed(1)} ${(yb+r*.32).toFixed(1)} ${(cx+R).toFixed(1)} ${(yb+r*.3).toFixed(1)} L${(cx-R).toFixed(1)} ${(yb+r*.3).toFixed(1)} Z"/>
      <path class="pbz-helm-line" d="M${(cx-R).toFixed(1)} ${(yb+r*.32).toFixed(1)} L${(cx+R+r*.6).toFixed(1)} ${(yb+r*.32).toFixed(1)}"/>`})()}
    ${seg(14,[-4,.47,-6],[8,.265,-20],[-2,.035,-26])}
    ${seg(8.5,[2,.735,-12],[-8,.77,-40],[-3,.81,-20])}
    <path class="pbz-bat" style="stroke-width:${(4*sc).toFixed(1)}" d="M${J(-3,.81,-20)} L${J(-15,1.19,-42)}"/>
  </g>`;
  // 비교용 물건: 실제 크기의 보통 의자(좌판 높이 약 45cm, 등받이 위 약 85cm), 홈플레이트 오른쪽
  const cp=(X,Y,Zd)=>pt(X,Y,Zd), c0=50;
  const chair=`<g class="pbz-obj">
    <path d="M${cp(c0,0,18)} L${cp(c0,45,18)} M${cp(c0+40,0,18)} L${cp(c0+40,45,18)} M${cp(c0,0,50)} L${cp(c0,45,50)} M${cp(c0+40,0,50)} L${cp(c0+40,85,50)} M${cp(c0,45,50)} L${cp(c0,85,50)}"/>
    <path class="pbz-seat" d="M${cp(c0,45,18)} L${cp(c0+40,45,18)} L${cp(c0+40,45,50)} L${cp(c0,45,50)} Z"/>
    <path class="pbz-seat" d="M${cp(c0,62,50)} L${cp(c0+40,62,50)} L${cp(c0+40,85,50)} L${cp(c0,85,50)} Z"/>
    <text class="pbz-gt off" x="${pr(c0+20,85,50)[0]}" y="${(pr(0,85,50)[1]-20).toFixed(1)}" text-anchor="middle"><tspan>보통 의자</tspan><tspan x="${pr(c0+20,85,50)[0]}" dy="12">앉는 높이 45cm</tspan></text>
  </g>`;
  // 존 위·아래 높이를 타자 쪽으로 잇는 점선
  const [zlx,zty]=pr(-hw,top,21.59), zby=pr(-hw,bot,21.59)[1]; // 타자와 같은 깊이인 중간면에 맞춤
  const guide=`<path class="pbz-guide" d="M4 ${zty.toFixed(1)} H${zlx.toFixed(1)} M4 ${zby.toFixed(1)} H${zlx.toFixed(1)}"/>
    <text class="pbz-gt" x="4" y="${(zty-4).toFixed(1)}">키의 ${(Z.top*100).toFixed(2)}%</text>
    <text class="pbz-gt" x="4" y="${(zby-4).toFixed(1)}">키의 ${(Z.bot*100).toFixed(2)}%</text>`;
  document.getElementById('pbz-g').innerHTML=`
    <ellipse class="pbz-dirt" cx="${pr(-20,0,22)[0]}" cy="${pr(0,0,22)[1]}" rx="150" ry="16"/>
    ${plate}${guide}${chair}${man}
    ${plane(43.18,'pbz-pl off')}
    <path class="pbz-edge" d="${edge(-hw,bot)} ${edge(hw,bot)} ${edge(hw,top)} ${edge(-hw,top)}"/>
    ${plane(21.59,'pbz-pl on')}${plane(0,'pbz-pl on')}
    <rect class="pbz-pl on" x="222" y="10" width="12" height="10"/><text class="pbz-tag3" x="239" y="19">중간면·끝면 판정</text>
    <rect class="pbz-pl off" x="222" y="26" width="12" height="10"/><text class="pbz-tag3 off" x="239" y="35">앞면 판정 안 함</text>`;
  document.getElementById('pbz-v').textContent=h+'cm';
  const d=(top-bot);
  document.getElementById('pbz-t').innerHTML=`땅에서 <b>${bot.toFixed(1)}~${top.toFixed(1)}cm</b> 높이, 존 높이 <b>${(top-bot).toFixed(1)}cm</b>. 공이 <b>중간면과 끝면 두 곳 모두</b>에서 이 높이 안을 지나야 스트라이크`;
}
/* [PB-10] 분석 글 (글은 js/analysis.js). 첫 화면엔 최신 글 1개만 중간 크기 카드로, 2개부터 '전체 보기' */
const anSorted=()=>[...ANALYSES].sort((a,b)=>b.date.localeCompare(a.date));
const anCard=a=>`<a class="an" href="#/playbook/analysis/${a.id}"><span class="an-tx"><span class="an-k">${a.season} 시즌 기준</span><b>${a.title}</b><span class="an-d">${a.lead}</span></span>${a.thumb?`<span class="an-th" aria-hidden="true">${a.thumb}</span>`:''}</a>`;
function anSlot(){
  const l=anSorted();if(!l.length)return'';
  return `<div class="an-h"><h2>큐런 분석</h2>${l.length>1?'<a href="#/playbook/analysis">전체 보기 ›</a>':''}</div>${anCard(l[0])}`;
}
function anPage(id){
  if(!id) return page('큐런 분석',`<div class="an-list">${anSorted().map(anCard).join('')}</div>`,{tab:'playbook',back:true});
  const a=ANALYSES.find(x=>x.id===id);
  page('큐런 분석',`<article class="an-post"><span class="an-k">${a.season} 시즌 기준 · ${a.date.replaceAll('-','.')}</span><h2>${a.title}</h2><p class="an-lead">${a.lead}</p>${a.body}</article>`,{tab:'playbook',back:true});
}
function playbook(sec,item){
  if(sec==='at') return pbSpotPage(item);
  if(sec==='analysis') return anPage(item);
  if(!sec){ // [PB-01] 볼만한 자료를 기사처럼 맨 위에, 용어 정리(구종·작전 등)는 아래로
    const feed=Object.entries(PLAYBOOK).flatMap(([k,v])=>(v.links||[]).map(l=>({...l,cat:v.title}))).sort((a,b)=>(a.rank??99)-(b.rank??99)); // [PB-05] rank: 사이트를 만들 때 참고한 중요도 순 (1이 맨 위 큰 글)
    const art=(l,big)=>`<a class="pb-art${big?' big':''}" href="${l.url}" target="_blank" rel="noopener">
      <span class="pb-th" aria-hidden="true">${l.ic||'⚾'}</span>
      <span class="pb-tx"><span class="pb-cat">${l.cat}</span><b>${l.head||l.name}</b>${big?`<span class="pb-desc">${l.desc.replace(/\s*\(영문\)/,'')}</span>`:''}<span class="pb-src">${l.src||''}${/영문/.test(l.desc)?' · 영문':''} · 새 창</span></span></a>`;
    // [UX-04] 준비 중인 칸은 숨김 (자료가 없으면 제목째 빼고, 항목이 없는 분류도 목록에서 뺌)
    page('플레이북',pbField()+anSlot()+pbZone()+(feed.length?`<h2>볼만한 자료</h2>${art(feed[0],true)}<div class="pb-feed">${feed.slice(1).map(l=>art(l)).join('')}</div>`:'')+`
      <h2>용어·개념 정리</h2>
      <div class="list card">${Object.entries(PLAYBOOK).filter(([k,v])=>!PB_FIELD[k]&&k!=='rare'&&v.items.length).map(([k,v])=>`<a class="row" href="#/playbook/${k}"><span><b>${v.title}</b><br><span class="muted">${v.items.map(i=>i.name.split(' ')[0]).slice(0,4).join(' · ')} …</span></span></a>`).join('')}</div>`,{tab:'playbook'});pbZoneDraw();
    return;
  }
  const s=PLAYBOOK[sec]; // [PB-02] [PB-03] [PB-04]
  page(s.title,(s.intro?`<p class="pb-intro">${s.intro}</p>`:'')+(sec==='pitch'?`<div class="pb-legend">오른손 투수 기준 · <i class="lg-trail"></i>공의 길 · <i class="lg-ghost"></i>직구와 비교</div>`:'')+(s.items.length?'':'<p class="muted">아직 올라온 자료 없음. 기사와 자료를 모아 곧 채울 예정</p>')+pbGroups(s.items,i=>`<div class="card pbitem" id="pb-${i.id}"><b>${i.name}</b>${i.formula?`<div class="pb-formula">${i.formula}</div>`:''}${sec==='pitch'?pitchAnim(i.id,i.name):''}<p style="margin:6px 0 0">${i.body}</p></div>`,item)+(sec==='tactic'?`<div class="list card"><a class="row" href="#/playbook/rare"><span><b>이럴 땐 어떻게? 예외 상황</b><br><span class="muted">낫아웃 · 인필드 플라이 · 보크 · 4번째 아웃 …</span></span></a></div>`:'')+
    '',{tab:'playbook',back:true});
  if(sec==='pitch') pitchAnimStart();
  if(item){const el=document.getElementById('pb-'+item);if(el){el.classList.add('hl');el.scrollIntoView({block:'center'})}}
}

/* 구단 순서: 한글 가나다 → 영문 abc */
const teamOrder=()=>[...TEAMS].sort((a,b)=>{const h=t=>/^[가-힣]/.test(t.name)?0:1;return h(a)-h(b)||a.name.localeCompare(b.name,'ko')});
const esc=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
/* [UX-09] 오른쪽 위 공유 버튼 */
$menu.onclick=shareHere;
function shareHere(){
  const url=location.href,title=document.title;
  if(navigator.share){navigator.share({title,url}).catch(()=>{});return} // 휴대폰: 카톡·문자 등 공유 창
  (navigator.clipboard?navigator.clipboard.writeText(url):Promise.reject()).then(()=>shareToast('링크 복사됨'),()=>shareToast('복사 실패 · 주소창에서 복사하기'));
}
function shareToast(t){let el=document.getElementById('share-toast');if(!el){el=document.createElement('div');el.id='share-toast';document.body.appendChild(el)}
  el.textContent=t;el.classList.add('on');clearTimeout(shareToast.t);shareToast.t=setTimeout(()=>el.classList.remove('on'),1800)}

/* ---------- 더보기 ---------- */
// [MORE-09] 누적 조회수: 가입 없는 무료 카운터(Abacus)에 사이트를 열 때마다 1씩 더해요.
// 같은 탭에서 새로고침하거나 화면을 옮겨 다니는 건 다시 세지 않아요(탭을 새로 열면 1회). 초기화 없이 계속 쌓여요.
const VIEWS_API='https://abacus.jasoncameron.dev';
let viewCount=null;
function countView(){
  const counted=sessionStorage.getItem('qrun-viewed');
  fetch(`${VIEWS_API}/${counted?'get':'hit'}/qrunkbo.com/views`).then(r=>r.ok?r.json():null).then(j=>{
    if(!j||typeof j.value!=='number')return;
    viewCount=j.value;sessionStorage.setItem('qrun-viewed','1');
    const el=document.getElementById('view-count');if(el)el.textContent=`누적 조회수 ${viewCount.toLocaleString('ko-KR')}`;
  }).catch(()=>{});
}
const FEEDBACK_URL='https://docs.google.com/forms/d/e/1FAIpQLSfYm_xrNigNep0qAMrRDUETcgGU7ZVrwpG3kn6EMAa0UFPtIw/viewform?usp=header';
// 간단한 마크다운 → HTML (제목 ##·###, 목록 -, 들여쓴 목록, **굵게**, `코드`, [링크](주소), 한 줄 그림 ![설명](assets/…))
function mdHtml(t){
  const inl=x=>esc(x).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/`(.+?)`/g,'<code>$1</code>')
    .replace(/\[(.+?)\]\((https?:[^)\s]+)\)/g,'<a href="$2" target="_blank" rel="noopener">$1</a>');
  let out='',lv=0;const close=n=>{while(lv>n){out+='</ul>';lv--}};
  let tb=null;const endTb=()=>{if(tb){out+=`<div class="card scroll md-tb"><table>${tb.join('')}</table></div>`;tb=null}};
  let sl=null; // [MORE-15] '::: 넘기기' ~ ':::' 사이: 그림 한 줄마다 카드 한 장, 옆으로 넘기기 (서비스 소개 주요 기능)
  for(const line of t.split('\n')){
    if(sl){if(line.trim()===':::'){out+=sl.fold!=null?`<details class="md-fold"><summary>${inl(sl.fold)}</summary>${mdHtml(sl.join('\n'))}</details>`:mdSlides(sl,mdHtml);sl=null}else sl.push(line);continue}
    if(line.trim()==='::: 넘기기'){close(0);endTb();sl=[];continue}
    if(/^::: 접기 /.test(line.trim())){close(0);endTb();sl=[];sl.fold=line.trim().slice(7);continue} // '::: 접기 제목' ~ ':::': 눌러야 펼쳐지는 칸
    if(/^\|.*\|\s*$/.test(line)){ // 표: | 칸 | 칸 | (둘째 줄 |---| 는 구분선)
      const c=line.trim().slice(1,-1).split('|').map(x=>x.trim());
      if(c.every(x=>/^:?-+:?$/.test(x)))continue;
      const tag=tb?'td':'th';(tb=tb||[]).push(`<tr>${c.map(x=>`<${tag}>${inl(x)}</${tag}>`).join('')}</tr>`);continue}
    endTb();
    const m=line.match(/^(\s*)- (.*)$/);
    if(m){const d=Math.floor(m[1].length/2)+1;while(lv<d){out+='<ul>';lv++}close(d);out+=`<li>${inl(m[2])}</li>`;continue}
    close(0);
    const IMG=/!\[(.*?)\]\(((?:assets\/)[^)\s]+|https:[^)\s]+)\)/g; // [MORE-14] 그림만 있는 줄: ![설명](assets/…). 한 줄에 여러 개면 나란히
    if(line.trim()&&!line.replace(IMG,'').trim()){const ims=[...line.matchAll(IMG)].map(m=>`<img class="md-img${/wordmark/.test(m[2])?' md-wm':''}" src="${esc(m[2])}" alt="${esc(m[1])}" loading="lazy">`);
      out+=ims.length>1?`<div class="md-imgs">${ims.join('')}</div>`:ims[0];continue}
    if(/^-{3,}\s*$/.test(line.trim())){out+='<hr class="md-hr">';continue} // 구분선: ---
    if(/^### /.test(line)) out+=`<h3>${inl(line.slice(4))}</h3>`;
    else if(/^## /.test(line)) out+=`<h2>${inl(line.slice(3))}</h2>`;
    else if(/^※ /.test(line)) out+=`<p class="md-sm">${inl(line)}</p>`; // ※ 로 시작하면 작은 글씨 안내
    else if(line.trim()) out+=`<p>${inl(line)}</p>`;
  }
  close(0);endTb();return out;
}
function mdSlides(lines,md){
  const cards=[];for(const l of lines){const m=l.trim().match(/^!\[(.*?)\]\((assets\/[^)\s]+)\)$/);if(m)cards.push({src:m[2],alt:m[1],tx:[]});else if(cards.length)cards.at(-1).tx.push(l)}
  if(!cards.length)return'';
  return `<div class="ab-sl"><div class="ab-track">${cards.map(c=>`<div class="ab-card"><div class="ab-shot"><img src="${esc(c.src)}" alt="${esc(c.alt)}" loading="lazy"></div><div class="ab-tx">${md(c.tx.join('\n'))}</div></div>`).join('')}</div><div class="news-dots" aria-hidden="true">${'<b></b>'.repeat(cards.length)}</div></div>`;
}
function abSlider(root){ // 넘기기 카드 아래 점: 지금 보이는 카드 표시
  root.querySelectorAll('.ab-sl').forEach(box=>{const tr=box.querySelector('.ab-track'),dots=[...box.querySelectorAll('.news-dots b')],cards=[...tr.children];
    const mark=()=>{const w=cards[0].offsetWidth+10,cur=Math.min(cards.length-1,Math.round(tr.scrollLeft/w));dots.forEach((d,i)=>d.classList.toggle('on',i===cur))};
    tr.addEventListener('scroll',mark,{passive:true});mark()});
}
// [MORE-10] ## 제목마다 접었다 펼치는 묶음으로 보여줘요. 날짜(YYYY-MM-DD)로 시작하는 제목은 최신이 위로 오고, 맨 위 하나만 펼쳐 둬요.
function mdFold(t,unit){
  const parts=t.replace(/<!--[\s\S]*?-->/g,'').replace(/^# .*\n/,'').split(/^## /m), intro=parts.shift().trim();
  const secs=[],seen={}; // 같은 제목(날짜) 칸이 두 번 나오면 하나로 합침
  for(const x of parts){const i=x.indexOf('\n'),h=(i<0?x:x.slice(0,i)).trim(),body=i<0?'':x.slice(i+1);
    if(seen[h])seen[h].body=seen[h].body.trimEnd()+'\n'+body;else secs.push(seen[h]={h,body})}
  const day=h=>(h.match(/^\d{4}-\d\d-\d\d/)||[''])[0];
  secs.sort((a,b)=>day(b.h).localeCompare(day(a.h)));
  const cnt=b=>(b.match(/^- /gm)||[]).length;
  return (intro?mdHtml(intro):'')+secs.map((x,i)=>`<details class="fold"${i?'':' open'}><summary><b>${esc(x.h)}</b>${typeof unit==='function'?(unit(x.h)?`<span>${unit(x.h)}</span>`:''):unit&&cnt(x.body)?`<span>${cnt(x.body)}${unit}</span>`:''}</summary><div class="fold-b">${mdHtml(x.body)}</div></details>`).join('');
}
// [MORE-12] 개발 기록 맨 위: 첫날부터 마지막 기록 날까지 날짜별 PR 머지 횟수 막대그래프 (왼쪽이 오래된 날)
// 기록 없는 날도 0회로 자리를 둬요. 날짜는 첫날·중간·마지막 날만, 나머지는 막대를 누르면 떠요 (lineChart의 compact)
function prChart(t){
  const n={};let d='';
  for(const l of t.split('\n')){const m=l.match(/^## (\d{4}-\d\d-\d\d)/);if(m){d=m[1];n[d]=n[d]||0}else if(d&&/^- \*\*PR /.test(l))n[d]++}
  const ds=Object.keys(n).sort();if(!ds.length)return'';
  const pts=[];
  for(let c=Date.parse(ds[0]),end=Date.parse(ds.at(-1));c<=end;c+=864e5){const k=new Date(c).toISOString().slice(0,10);pts.push({x:`${+k.slice(5,7)}/${+k.slice(8)}`,v:n[k]||0})}
  return `<div class="prc"><div class="prc-h"><b>날짜별 PR 머지 횟수</b><span>지금까지 ${pts.reduce((a,p)=>a+p.v,0)}회</span></div>${lineChart(pts,{bar:true,compact:true,min:0,max:Math.max(1,...pts.map(p=>p.v)),fmt:v=>v+'회'})}</div>`;
}
// 마크다운 파일을 불러와 접는 목록으로 그려요 (개발 기록·공지사항)
function mdPage(title,file,unit,empty,chart){
  page(title,'<div class="md muted">불러오는 중…</div>',{tab:'more',back:true});
  fetch(file,{cache:'no-cache'}).then(r=>{if(!r.ok)throw 0;return r.text()}).then(t=>{
    const box=$view.querySelector('.md');if(!box)return;box.classList.remove('muted');
    box.innerHTML=/^## /m.test(t)?(chart?prChart(t):'')+mdFold(t,unit):`<p class="muted">${empty}</p>`;
  }).catch(()=>{const box=$view.querySelector('.md');if(box)box.innerHTML=failMsg('불러오지 못함')});
}
// [MORE-07] 개발 기록 화면: 맨 위 그래프는 CHANGELOG.md(PR마다 자동으로 붙는 줄)로 날짜별 업데이트 수를 세고,
// 아래 목록은 UPDATE.md(날짜별 주요 업데이트만 직접 적는 파일)를 보여줘요
// 개발 기록 맨 아래: README.md의 '데이터 수집'·'연결된 서비스' 두 묶음을 그대로 (README를 고치면 여기도 같이 바뀜)
function readmeInfo(t){
  return ['데이터 수집','연결된 서비스'].map(h=>{const m=t.match(new RegExp('^## '+h+'\\s*\\n([\\s\\S]*?)(?=^#{1,2} |$(?![\\s\\S]))','m'));
    return m?`<h2 class="log-info">${h}</h2>${mdHtml(m[1].trim())}`:''}).join('');
}
function logPage(){
  page('개발 기록','<div class="md muted">불러오는 중…</div>',{tab:'more',back:true});
  const get=f=>fetch(f,{cache:'no-cache'}).then(r=>{if(!r.ok)throw 0;return r.text()});
  Promise.all([get('CHANGELOG.md'),get('UPDATE.md'),get('README.md').catch(()=>'')]).then(([log,up,rd])=>{
    const box=$view.querySelector('.md');if(!box)return;box.classList.remove('muted');
    box.innerHTML=prChart(log)+'<h2 class="log-info">주요 업데이트 내용</h2>'+(/^## /m.test(up)?mdFold(up):'<p class="muted">아직 기록 없음</p>')+readmeInfo(rd);
  }).catch(()=>{const box=$view.querySelector('.md');if(box)box.innerHTML=failMsg('불러오지 못함')});
}
// [MORE-13] 서비스 소개: NOTICES.md 한 글을 그대로 보여줘요 (예전 공지사항 목록 대신). 저장소에서 파일을 고치면 바로 반영돼요
function aboutPage(){
  page('서비스 소개','<div class="md muted">불러오는 중…</div>',{tab:'more',back:true});
  fetch('NOTICES.md',{cache:'no-cache'}).then(r=>{if(!r.ok)throw 0;return r.text()}).then(t=>{
    const box=$view.querySelector('.md');if(!box)return;box.classList.remove('muted');
    const body=t.replace(/<!--[\s\S]*?-->/g,'').replace(/^# .*\n/,'').trim();
    box.innerHTML=body?mdHtml(body):'<p class="muted">소개 글 없음</p>';
    abSlider(box);
  }).catch(()=>{const box=$view.querySelector('.md');if(box)box.innerHTML=failMsg('불러오지 못함')});
}
/* [GAME-01] 경기 탭: 발표된 경기 일정(경기 시각 날씨 포함) + 구단별 주요 경기 */
/* [UX-03] 개막 전에는 맨 위에 한 줄 안내(개막 D-day)만 */
function offSeasonNote(){
  const today=kstToday(), ns=nextSeason(), opening=regOpening(ns);
  return opening&&today<opening?`<p class="off-note">${ns-1} 시즌 종료 · ${ns} 개막 <b>D-${Math.round((new Date(opening)-new Date(today))/864e5)}</b> (${mdDot(opening)})</p>`:'';
}
/* [GAME-07] 일정 기준일: 이 사이트의 일정은 자동으로 바뀌지 않아서, 언제 확인한 일정인지와 KBO 링크를 항상 같이 보여 줌 */
const schedSrc=()=>{const S=REAL.schedule;return`<div class="note">${mdDot(S.asof)} 확인한 KBO 발표 일정 · 취소·시각 변경·결과는 <a href="${esc(S.source)}" target="_blank" rel="noopener">KBO 공식 일정</a>에서 확인</div>`};
function games(){
  loadWx();
  if(!dataOk()){page('경기',dataMsg('경기 일정'),{tab:'games'});return} // [DATA-00] 일정이 오기 전엔 '경기 없는 날'·'비시즌'이라고 단정하지 않음
  page('경기',`${offSeasonNote()}<h2>경기 일정</h2> <!-- [HOME-03] -->
    <div class="card" id="sched">${scheduleHtml()}</div>
    ${schedSrc()}
    ${legendHtml()}`,{tab:'games'});
}
/* [GAME-05] 구단 한 시즌 일정 (달력): 홈 관심 구단 카드를 누르면 열림.
   발표된 일정에서 그 구단 경기만 골라 한 달씩 달력으로. 색칠한 칸은 홈, 흰 칸은 원정. 날짜를 누르면 아래에 그날 경기.
   KBO는 잔여 경기를 시즌 중에 따로 발표해서, 144경기보다 적으면 그 사실만 알림 */
const TS={};
function tsData(c,y){
  const g=REAL.schedule.games;
  return Object.keys(g).sort().filter(d=>d.startsWith(y+'-')).flatMap(d=>g[d].filter(x=>x.home===c||x.away===c).map(x=>({d,x,h:x.home===c,op:x.home===c?x.away:x.home})));
}
function teamSched(c,y){
  const t=team(c);if(!t)return notFound();
  y=y||String(nextSeason());
  if(!dataOk()){page(`${t.name} ${y} 일정`,dataMsg('경기 일정'),{tab:'home',back:true,teamCode:c});return}
  const list=tsData(c,y),today=kstToday();
  if(!list.length){page(`${t.name} ${y} 일정`,`<div class="card"><p class="muted" style="margin:0">${y} 일정 발표 전</p></div>`,{tab:'home',back:true,teamCode:c});return}
  const nx=list.find(o=>o.d>=today);
  if(TS.c!==c||TS.y!==y){TS.c=c;TS.y=y;TS.sel=(nx||list.at(-1)).d;TS.m=TS.sel.slice(0,7)}
  const home=list.filter(o=>o.h).length;
  page(`${t.name} ${y} 일정`,`<div class="card ts-cal" id="ts-cal"></div>
    <div class="card ts-sum n3"><div><b>${list.length}</b><span>정규시즌</span></div><div><b class="h">${home}</b><span>홈</span></div><div><b>${list.length-home}</b><span>원정</span></div></div>
    ${list.length<144?`<p class="note">남은 ${144-list.length}경기는 KBO가 시즌 중 따로 발표</p>`:''}${schedSrc()}`,{tab:'home',back:true,teamCode:c});
  tsDraw();
}
function tsMove(n){const ms=[...new Set(tsData(TS.c,TS.y).map(o=>o.d.slice(0,7)))],i=ms.indexOf(TS.m)+n;if(ms[i]){TS.m=ms[i];tsDraw()}}
function tsPick(d){TS.sel=d;tsDraw()}
function tsDraw(){
  const box=document.getElementById('ts-cal');if(!box)return;
  const c=TS.c,list=tsData(c,TS.y),today=kstToday(),ms=[...new Set(list.map(o=>o.d.slice(0,7)))],i=ms.indexOf(TS.m);
  const [Y,M]=TS.m.split('-').map(Number),first=new Date(Date.UTC(Y,M-1,1)).getUTCDay(),last=new Date(Date.UTC(Y,M,0)).getUTCDate();
  const on=d=>list.filter(o=>o.d===d),nx=list.find(o=>o.d>=today);
  const cell=n=>{const d=`${TS.m}-${String(n).padStart(2,'0')}`,os=on(d),o=os[0];
    const cls=['ts-c',o?(o.h?'h':'a'):'',d===today?'td':'',d===TS.sel?'sel':'',nx&&nx.d===d?'nx':''].filter(Boolean).join(' ');
    if(!o)return`<div class="${cls}"><i>${n}</i></div>`;
    return`<button type="button" class="${cls}" onclick="tsPick('${d}')"><i>${n}</i>${tlogo(o.op)}<small>${esc(o.x.time||'')}</small></button>`};
  const gs=list.filter(o=>o.d.startsWith(TS.m)),hm=gs.filter(o=>o.h).length;
  const sel=on(TS.sel),wd=d=>'일월화수목금토'[new Date(d+'T00:00:00Z').getUTCDay()];
  box.innerHTML=`<div class="ts-nav"><button onclick="tsMove(-1)" aria-label="이전 달"${i>0?'':' disabled'}>‹</button><b>${Y}년 ${M}월</b><button onclick="tsMove(1)" aria-label="다음 달"${i<ms.length-1?'':' disabled'}>›</button></div>
    <div class="ts-ms">${gs.length}경기 · 홈 ${hm} · 원정 ${gs.length-hm}</div>
    <div class="ts-g">${[...'일월화수목금토'].map((w,k)=>`<span class="w${k===0?' su':k===6?' sa':''}">${w}</span>`).join('')}${'<div class="ts-c e"></div>'.repeat(first)}${Array.from({length:last},(_,k)=>cell(k+1)).join('')}</div>
    <div class="ts-lg"><span><u class="h"></u>홈</span><span><u></u>원정</span><span><u class="nx"></u>다음 경기</span></div>
    ${sel.length&&TS.sel.startsWith(TS.m)?`<div class="ts-dt">${sel.map(o=>`<div><b>${mdDot(o.d)} (${wd(o.d)})</b> <i class="ts-ha ${o.h?'h':'a'}">${o.h?'홈':'원정'}</i>
      <span class="op">vs ${tlogo(o.op)}<b>${esc(team(o.op)?.name||o.op)}</b></span>
      <span class="rt">${esc(o.x.time||'')} · ${esc(o.x.stadium||'')}</span></div>`).join('')}</div>`:''}`;
}
/* [GAME-04] 구장 날씨: GitHub Actions(scraper/weather.py)가 기상청 단기예보 조회서비스로 받아 둔 data/weather.json.
   시즌 중 낮에는 매시간, 그 밖에는 3시간마다 갱신. 경기 탭을 열 때만 불러와요.
   - 구장 날씨 카드: 홈 구장 9곳의 지금 날씨 (기온·바람은 초단기실황, 하늘·강수확률은 이번 시간 예보)
   - 경기 줄: 경기 시작 시각 예보 (3일 뒤까지). 고척은 돔이라 '돔 구장' */
let WX=null; // null: 아직 안 불러옴, false: 못 불러옴
function loadWx(){
  if(WX!==null||loadWx.p)return;
  loadWx.p=fetch('data/weather.json',{cache:'no-cache'}).then(r=>r.ok?r.json():false).catch(()=>false)
    .then(d=>{WX=d&&d.parks?d:false;if(location.hash.startsWith('#/games')){const y=scrollY;route();scrollTo(0,y)}});
}
const WX_PARKS=[['잠실',['lg','doosan']],['문학',['ssg']],['고척',['kiwoom']],['수원',['kt']],['대전',['hanwha']],['대구',['samsung']],['광주',['kia']],['창원',['nc']],['사직',['lotte']]];
const kstNow=()=>new Date(Date.now()+9*3600e3); // 보는 사람이 해외에 있어도 한국 시간 기준
const wxKey=d=>d.toISOString().slice(0,13).replace(/[-T]/g,''); // 'YYYYMMDDHH' (kstNow 값 기준)
function wxIcon(sky,pty,hour){
  if(pty==1||pty==5)return'🌧️'; if(pty==2||pty==6)return'🌨️'; if(pty==3||pty==7)return'❄️'; if(pty==4)return'🌦️';
  const night=hour<6||hour>=19;
  return sky==1?(night?'🌙':'☀️'):sky==3?(night?'☁️':'🌥️'):'☁️';
}
const WX_SKY={1:'맑음',3:'구름 많음',4:'흐림'},WX_PTY={1:'비',2:'비 또는 눈',3:'눈',4:'소나기',5:'빗방울',6:'빗방울 눈날림',7:'눈날림'};
const wxDir=v=>v==null?'':['북','북동','동','남동','남','남서','서','북서'][Math.round(v/45)%8];
function gameWx(g,date){
  if(!WX||!g.time)return'';
  const p=WX.parks[g.stadium];if(!p)return'';
  if(p.dome)return'<span class="gwx dome">돔 구장</span>';
  const h=p.h?.[date.replace(/-/g,'')+g.time.slice(0,2)];if(!h)return'';
  const [tmp,sky,pty,pop]=h;
  return `<span class="gwx${pop>=60?' hi':''}" title="${WX_PTY[pty]||WX_SKY[sky]||''}">${wxIcon(sky,pty,+g.time.slice(0,2))} ${Math.round(tmp)}° · 강수 ${pop??'-'}%</span>`;
}
function wxCardHtml(){
  if(WX===false)return'';
  const head=`<h2>구장 날씨</h2>`;
  if(!WX)return`${head}<div class="card"><p class="muted" style="margin:4px 0">날씨 불러오는 중…</p></div>`;
  const t=kstNow(),key=wxKey(t),hour=t.getUTCHours();
  let any=false;
  const rows=WX_PARKS.map(([name,clubs])=>{
    const p=WX.parks[name]||{},logo=clubs.map(tlogo).join('');
    if(p.dome)return`<div class="wx-row"><span class="pk">${logo}${name}</span><span class="wx-dome">돔 구장 · 날씨 영향 없음</span></div>`;
    const h=p.h?.[key];if(!h)return'';
    any=true;
    const n=p.now&&p.now.tmp!=null&&key-p.now.at<=2?p.now:null; // 실황은 2시간 안의 것만
    const [ht,sky,hp,pop,hw,hv]=h, tmp=n?n.tmp:ht, pty=n&&n.pty!=null?n.pty:hp, wsd=n&&n.wsd!=null?n.wsd:hw, vec=n&&n.vec!=null?n.vec:hv;
    return`<div class="wx-row"><span class="pk">${logo}${name}</span><span class="ic" title="${WX_PTY[pty]||WX_SKY[sky]||''}">${wxIcon(sky,pty,hour)}</span><span class="t">${Math.round(tmp)}°</span><span class="r${pop>=60?' hi':''}">${pop??'-'}%</span><span class="w">${wxDir(vec)} ${wsd!=null?Math.round(wsd):'-'}</span></div>`;
  }).join('');
  if(!any)return''; // 받아 둔 예보가 너무 오래됐으면 숨김
  const u=WX.updated?.match(/\d{4}-(\d\d)-(\d\d)T(\d\d:\d\d)/);
  return`${head}<div class="card wx-card"><div class="wx-head"><span>구장</span><span></span><span>기온</span><span>강수확률</span><span>바람(m/s)</span></div>${rows}</div>
    <div class="note">기상청 단기예보${u?` · ${+u[1]}월 ${+u[2]}일 ${u[3]} 갱신`:''}</div>`;
}
/* [GAME-02] 2026 구단별 주요 경기: 최종 순위 순, 누르면 TVING 하이라이트(유튜브) 새 탭 */
function legendHtml(){
  const st=REAL?.standings?.season===2026?REAL.standings.rows:[], rank=c=>{const i=st.findIndex(x=>x.team===c);return i<0?99:i}; // 2026 최종 순위 순
  const rows=[...LEGEND_GAMES].sort((a,b)=>rank(a.team)-rank(b.team)).map(g=>
    `<a class="lg-row" href="https://www.youtube.com/watch?v=${g.yt}" target="_blank" rel="noopener"><img src="${EMBLEM[g.team]}" alt="" loading="lazy" onerror="this.onerror=null;this.src='assets/logos/${g.team}.png'"><span class="lg-tx"><b>${esc(g.title)}</b><small>${team(g.team).name} · ${g.date}</small></span><span class="lg-play" aria-label="하이라이트 보기"><svg viewBox="0 0 10 10" aria-hidden="true"><path d="M2 1l7 4-7 4z" fill="#fff"/></svg></span></a>`).join('');
  return `<h2>2026 구단별 주요 경기</h2><div class="card">${rows}</div><div class="note">영상: TVING 공식 유튜브 · 2026 최종 순위 순</div>`;
}
function more(sub,arg){
  if(!sub){ // [MORE-01] 하위메뉴를 펼쳐서 보여줌. 하위메뉴가 있는 상위메뉴는 굵은 구분선(클릭 안 됨)
    page('더보기',`<div class="card list">
      <a class="row" href="#/more/avatar"><span>아바타 설정</span></a>
      <a class="row" href="#/more/fav"><span>관심 구단 설정</span></a></div>
      <div class="section-h">관련 사이트</div> <!-- [MORE-04] -->
      <div class="card list"><a class="row" href="#/more/homepages"><span>구단별 공식 홈페이지</span></a>${LINKS.map(l=>`<a class="row" href="${l.url}" target="_blank" rel="noopener"><span>${l.name}</span></a>`).join('')}</div>
      <div class="section-h">기타</div> <!-- [MORE-07] -->
      <div class="card list"><a class="row" href="#/more/about"><span>서비스 소개</span></a><a class="row" href="#/more/log"><span>개발 기록</span></a></div>
      <footer class="site-foot"> <!-- [MORE-06] -->
        <p>이 웹페이지는 상업적인 활용 목적이 없습니다.</p>
        <p>순위·일정 출처: KBO 공식 홈페이지</p>
        <p>문의 <a href="mailto:qrunkbo@gmail.com">qrunkbo@gmail.com</a></p>
        <a class="fb-btn" href="${FEEDBACK_URL}" target="_blank" rel="noopener"><b>피드백 구글폼(익명)</b></a> <!-- [MORE-08] -->
        <p id="view-count" class="view-count">${viewCount!=null?`누적 조회수 ${viewCount.toLocaleString('ko-KR')}`:''}</p>
      </footer>`,{tab:'more'});
  }else if(sub==='avatar'){ // [MORE-02] 아바타 사이트를 데모 화면 안에 띄움(하단 탭바 유지)
    page('아바타 설정',`<iframe class="avatar-frame" src="아바타/index.html" title="아바타 만들기" allow="clipboard-write"></iframe>`,{tab:'more',back:true});
  }else if(sub==='fav'){ // [MORE-03] 누르면 구단 상징색으로
    const f=fav.get();
    page('관심 구단',`<h2>관심 구단</h2><div class="chips">${teamOrder().map(t=>`<button class="chip tc ${f.teams.includes(t.code)?'on':''}" data-ink="t:${t.code}" style="--c:${t.color}" onclick="fav.toggle('teams','${t.code}');more('fav')">${t.name}</button>`).join('')}</div>
      <div class="fav-act"><button class="btn-reset" ${f.teams.length?'':'disabled'} onclick="favReset()">초기화</button><a class="btn-ok" href="#/home">확인</a></div>
      <div class="note">이 브라우저에만 저장(로그인 없음). 홈 화면 맨 위에 표시</div>`,{tab:'more',back:true});
  }else if(sub==='homepages'){ // [MORE-05] 로고를 누르면 그 구단 공식 홈페이지 (새 창)
    page('구단별 공식 홈페이지',`<div class="tp-grid">${teamOrder().map(t=>`<a class="tp-item" href="${HOMEPAGES[t.code]}" target="_blank" rel="noopener"><img src="${EMBLEM[t.code]}" alt="" onerror="this.onerror=null;this.src='assets/logos/${t.code}.png'"><b>${t.full}</b></a>`).join('')}</div>`,{tab:'more',back:true});
  }else if(sub==='about'||sub==='notice'){ // [MORE-11] 서비스 소개(NOTICES.md). 예전 공지사항 주소(#/more/notice/…)도 여기로
    aboutPage();
  }else if(sub==='log'){ // [MORE-07] 개발 기록: 그래프는 CHANGELOG.md(PR마다 자동), 목록은 UPDATE.md(주요 업데이트, 직접 적음), 맨 아래는 README의 데이터 수집·연결된 서비스 [MORE-10]
    logPage();
  }else notFound(); // 예전 '관련 사이트' 단독 화면은 더보기에 바로 펼쳐 보여서 뺐어요
}

/* [UX-11] 찾는 화면 없음: 없는 주소, 화면 오류, 사이트 밖 없는 파일(404.html이 이리로 보냄) 모두 이 화면 하나.
   사이트 로고 + 홈으로 가기만 */
function notFound(){
  page('찾는 화면 없음',`<div class="lost"><img class="lost-logo" src="assets/qrun-wordmark.svg" alt="Qrun">
    <a class="btn-ok" href="#/home">홈으로 가기</a></div>`,{back:true});
}
/* ---------- 라우터 ---------- */
function route(){
  const [, a='home', b, c, d, e]=(location.hash||'#/home').split('/');
  window.scrollTo(0,0);
  try{ // [UX-11] 없는 주소·화면 오류는 빈 화면 대신 '찾는 화면 없음'으로 (오류가 바깥까지 번지면 맨 위 배지가 '불러오기 실패'로 잘못 바뀌어요)
  if(window.pcPage&&pcPage(a||'home',b,c,d,e)); // [PC-01] PC 전용 화면이 있으면 그걸로, 없으면 아래 지금 화면
  else if(a==='home') home();
  else if(a==='games') b==='team'?teamSched(c,d):b?notFound():games();
  else if(a==='playbook') (b==='analysis'?!ANALYSES.length||c&&!ANALYSES.some(x=>x.id===c):b&&b!=='at'&&!PLAYBOOK[b])?notFound():playbook(b,c);
  else if(a==='more') more(b,c);
  else notFound();
  }catch(err){console.error(err);notFound()}
}
// [UX-10] 탭·페이지를 옮기면 항상 맨 위부터. 브라우저가 예전 스크롤을 되살리거나, 휴대폰 관성 스크롤이 남는 경우까지 그린 뒤 한 번 더 맨 위로
if('scrollRestoration' in history) history.scrollRestoration='manual';
window.addEventListener('hashchange',()=>{navTrack();route();requestAnimationFrame(()=>window.scrollTo({top:0,left:0,behavior:'instant'}))});
route();
countView();
