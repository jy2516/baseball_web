/* [MLB-01] MLB 뉴스 목록. scraper/news_mlb.py가 한국 시간 8시~23시에 한 시간마다 받아 둔 data/mlb_news.json만 읽어요.
   제목은 영어 원문 그대로 보여 주고, GDELT 이용 조건에 따라 출처와 링크를 맨 아래에 적어요 (#mlb-src) */
const TOPICS=['전체','경기','이적·계약','선수','리그'];let topicOn='전체'; // 탭 이름은 news_mlb.py의 topic 값과 같아야 함
const ago=t=>{const m=Math.max(0,Math.round((Date.now()-new Date(t))/6e4));return m<60?m+'분 전':m<1440?Math.floor(m/60)+'시간 전':Math.floor(m/1440)+'일 전'};
const row=x=>{ // 기사 제목은 밖에서 온 글이라 textContent로만 넣어요
  const a=document.createElement('a'),s=document.createElement('span'),b=document.createElement('b'),i=document.createElement('span');
  a.className='row';a.href=x.url;a.target='_blank';a.rel='noopener';b.lang='en';b.textContent=x.title;
  i.className='muted';i.textContent=x.press+' · '+ago(x.time);s.append(b,i);a.append(s);return a};
const fresh=d=>(d.items||[]).filter(x=>/^https?:\/\//.test(x.url)&&Date.now()-new Date(x.time)<72*36e5); // 수집이 멈춰도 지난 기사는 안 보여 줌
const getNews=()=>fetch('../data/mlb_news.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error(r.status);return r.json()});
function newsPage(root){
  root.innerHTML='<h2>MLB 뉴스</h2><div class="chips mt-topic">'+TOPICS.map(t=>`<button type="button" class="chip" data-k="${t}">${t}</button>`).join('')+'</div><div class="card list" id="mlb-news"><div class="muted">뉴스 불러오는 중…</div></div><p class="muted" id="mlb-src">기사 목록: <a href="https://www.gdeltproject.org/" target="_blank" rel="noopener">The GDELT Project</a><span id="mlb-at"></span></p>';
  const box=root.querySelector('#mlb-news'),at=root.querySelector('#mlb-at');
  const say=t=>{const d=document.createElement('div');d.className='muted';d.textContent=t;box.replaceChildren(d)};
  getNews().then(d=>{at.textContent=' · '+d.updated.slice(5,16).replace('-','.').replace('T',' ')+' 기준';
      const xs=fresh(d);
      const draw=()=>{const ys=topicOn==='전체'?xs:xs.filter(x=>x.topic===topicOn);
        ys.length?box.replaceChildren(...ys.map(row)):say(topicOn==='전체'?'최근 새 소식 없음':`최근 ${topicOn} 소식 없음`);
        root.querySelectorAll('.mt-topic .chip').forEach(b=>{const on=b.dataset.k===topicOn;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)})};
      root.querySelectorAll('.mt-topic .chip').forEach(b=>b.addEventListener('click',()=>{topicOn=b.dataset.k;draw()}));draw()})
    .catch(()=>say('뉴스 불러오지 못함'));
}

/* [MLB-02] 구단 목록: 구단 칸을 누르면 구단페이지(#teams/약자). 위의 지구본은 mlb/globe.js. 로고는 상표라 쓰지 않고 영어 약자와 색으로 표시 */
const DIV={A:'아메리칸리그',N:'내셔널리그',E:'동부',C:'중부',W:'서부'};
let lgOn='A';
const teamAb=(x,c)=>`<i class="mt-ab ${c||''}" style="--tc:${x.color}${x.fg?';color:'+x.fg:''}">${x.ab}</i>`;
function teamsPage(root,id){
  const t=MLB_TEAMS.find(x=>x.id===id);if(t)return teamPage(root,t);
  root.innerHTML=`<nav class="seg2 mt-seg">${['A','N'].map(l=>`<button type="button" data-l="${l}">${DIV[l]}</button>`).join('')}</nav>
    <div class="card mt-globe"><canvas role="img" aria-label="MLB 30개 구단 위치를 표시한 지구본"></canvas><p aria-live="polite"></p></div><div class="mt-list"></div>`;
  const list=root.querySelector('.mt-list'),say=root.querySelector('.mt-globe p');
  const league=l=>{lgOn=l;say.textContent='';root.querySelectorAll('[data-l]').forEach(b=>{const on=b.dataset.l===l;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});
    list.innerHTML=['E','C','W'].map(d=>`<h3 class="mt-h">${DIV[d]}지구</h3><div class="tgrid mt-grid">${MLB_TEAMS.filter(x=>x.div===l+d).map(x=>`<a href="#teams/${x.id}" data-t="${x.id}" style="--team:${x.color}">${teamAb(x)}<span>${x.name}</span></a>`).join('')}</div>`).join('')};
  league(lgOn);
  const globe=mlbGlobe(root.querySelector('canvas'),{league:lgOn,onLeague:league,onPick:t=>{
    list.querySelectorAll('[data-t]').forEach(el=>{const on=el.dataset.t===t.id;el.classList.toggle('on',on);
      if(on&&!matchMedia('(prefers-reduced-motion:reduce)').matches)el.animate([{transform:'none'},{transform:'translateY(-9px) rotate(-4deg)',offset:.25},{transform:'rotate(3deg)',offset:.5},{transform:'translateY(-3px) rotate(-1.5deg)',offset:.75},{transform:'none'}],{duration:520,easing:'ease-out'})});
    const b=document.createElement('b');b.textContent=t.name;say.replaceChildren(b,' '+teamFact(t))}});
  root.querySelectorAll('[data-l]').forEach(b=>b.addEventListener('click',()=>{if(b.dataset.l===lgOn)return;league(b.dataset.l);globe.show(b.dataset.l)}));
}
// 지구본 아래 한 줄 소개: guide.js·history.js에 있는 값만 씀
const teamFact=t=>{const n=(MLB_WS[t.ab]||[]).length;
  return t.kr?'한국 선수 '+t.kr:MLB_PS26[t.ab]&&MLB_PS26[t.ab].includes('우승')?'2026 '+MLB_PS26[t.ab]:n?`월드시리즈 우승 ${n}회`:'월드시리즈 우승 아직 없음'};

/* [MLB-03] 구단페이지. 값은 mlb/guide.js(구단 소개)와 mlb/history.js(지난 시즌·우승)에 직접 적은 것, 뉴스는 mlb_news.json에서 제목에 구단 이름이 있는 것만 */
function teamPage(root,t){
  lgOn=t.div[0];
  const tb=MLB_2026[t.div],i=tb.findIndex(x=>x[0]===t.ab),[,w,l]=tb[i],pct=(w,l)=>(w/(w+l)).toFixed(3).slice(1),gb=x=>((tb[0][1]-x[1]+x[2]-tb[0][2])/2);
  const ws=MLB_WS[t.ab]||[],roof={'여닫이':' · 개폐형 구장','고정':' · 돔구장'}[t.roof]||'',by=a=>MLB_TEAMS.find(x=>x.ab===a),site='https://www.mlb.com/'+MLB_SITE(t.ab);
  root.style.setProperty('--team',t.color);root.style.setProperty('--team-fg',t.fg||'#fff');
  root.innerHTML=`<section class="hero hx mt"><div class="hx-top">${teamAb(t,'big')}<div class="hx-id"><div class="hx-nm" lang="en">${t.en}</div><div class="hx-sub">${DIV[t.div[0]]} ${DIV[t.div[1]]}지구<br>${t.home}</div><div class="mt-park">${t.park} · ${t.open}년부터${roof}</div></div></div>
      ${t.kr?`<div class="hx-say"><i>한국 선수</i><span>${t.kr}</span></div>`:''}
      <div class="hx-strip c3"><div><b>${i+1}위</b><small>${DIV[t.div[1]]}지구</small></div><div><b>${w}승 ${l}패</b><small>정규시즌</small></div><div><b>${pct(w,l)}</b><small>승률</small></div></div>
      <div class="hx-cap">2026 시즌 최종${MLB_PS26[t.ab]?' · '+MLB_PS26[t.ab]:''}</div></section>
    <h2>월드시리즈 우승</h2><div class="card mt-ws"><b>${ws.length?ws.length+'회':'아직 없음'}</b>${ws.length?`<span>${ws.length>6?`최근 ${ws.slice(-3).reverse().join(', ')}`:ws.slice().reverse().join(', ')}</span>`:''}${ws.length>6?`<details><summary>전체 연도 보기</summary><p>${ws.slice().reverse().join(', ')}</p></details>`:''}</div>
    <h2>2026 ${DIV[t.div[1]]}지구 순위</h2><div class="card"><table class="mt-st"><thead><tr><th></th><th>구단</th><th>승</th><th>패</th><th>승률</th><th>게임 차</th></tr></thead><tbody>${tb.map((x,n)=>`<tr class="${n===i?'on':''}"><td>${n+1}</td><td><a href="#teams/${by(x[0]).id}">${by(x[0]).name}</a></td><td>${x[1]}</td><td>${x[2]}</td><td>${pct(x[1],x[2])}</td><td>${n?gb(x).toFixed(1):'-'}</td></tr>`).join('')}</tbody></table></div>
    <h2>${t.name} 뉴스</h2><div class="card list" id="mlb-news"><div class="muted">뉴스 불러오는 중…</div></div>
    <h2>공식 홈페이지에서 보기</h2><nav class="mt-links">${[['schedule','일정'],['roster','선수 명단'],['standings','순위']].map(([k,n])=>`<a href="${site}/${k}" target="_blank" rel="noopener">${n}<span aria-hidden="true">↗</span></a>`).join('')}</nav>
    <p class="muted mt-note">지난 시즌·우승 기록: MLB.com, 2026년 12월 확인 · 뉴스 목록: <a href="https://www.gdeltproject.org/" target="_blank" rel="noopener">The GDELT Project</a></p>`;
  const box=root.querySelector('#mlb-news'),say=x=>{const d=document.createElement('div');d.className='muted';d.textContent=x;box.replaceChildren(d)},re=new RegExp('\\b('+MLB_EN[t.ab]+')\\b');
  getNews().then(d=>{const xs=fresh(d).filter(x=>re.test(x.title)).slice(0,5);xs.length?box.replaceChildren(...xs.map(row)):say('최근 구단 소식 없음')}).catch(()=>say('뉴스 불러오지 못함'));
}

/* [MLB-02] 규칙: 접어 두고 제목을 누르면 설명이 열림 */
function rulesPage(root){
  root.innerHTML=[...new Set(MLB_RULES.map(r=>r.g))].map(g=>`<h2>${g}</h2><div class="card mr">${MLB_RULES.filter(r=>r.g===g).map((r,i)=>`<details${r===MLB_RULES[0]?' open':''}><summary><b>${r.t}</b><span lang="en">${r.en}</span></summary><p>${r.d}</p><a class="muted" href="${r.src}" target="_blank" rel="noopener">출처 MLB.com</a></details>`).join('')}</div>`).join('')
    +'<p class="muted">2026 시즌 기준 · 노사 협상 결과에 따라 2027년에 바뀔 수 있음</p>';
}

const PAGES={news:newsPage,teams:teamsPage,rules:rulesPage};
/* [MLB-04] 맨 위 줄은 KBO 화면과 같은 규칙: 세 첫 화면은 로고+KBO·MLB 전환, 구단페이지는 ‹+구단 이름. 메뉴는 아래쪽 */
const $=id=>document.getElementById(id),SWITCH=$('title').innerHTML;
// ‹ 버튼: 안에서 들어왔으면 뒤로가기, 공유 링크로 구단페이지에 바로 들어왔으면 구단 목록으로. 몇 번째 화면인지를 방문 기록(history.state)에 적어 둠
let navD=history.state?.d??0;if(history.state?.d==null)history.replaceState({d:0},'');
$('back').onclick=()=>navD>0?history.back():location.replace('#teams');
function show(){
  const [p,id]=location.hash.slice(1).split('/'),k=PAGES[p]?p:'news',t=k==='teams'&&MLB_TEAMS.find(x=>x.id===id);
  document.querySelectorAll('#tabbar a').forEach(a=>{const on=a.hash==='#'+k;a.classList.toggle('on',on);on?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current')});
  $('back').hidden=!t;$('brand').style.display=t?'none':'flex';
  if(t)$('title').textContent=t.full;else $('title').innerHTML=`<span class="vh">${{news:'뉴스',teams:'구단',rules:'규칙'}[k]}</span>`+SWITCH;
  $('mlb-page').dataset.p=t?'team':k; // PC 배치(mlb/pc.css)가 화면을 구분하는 이름
  PAGES[k]($('mlb-page'),id);scrollTo(0,0);
}
addEventListener('hashchange',()=>{if(history.state?.d!=null)navD=history.state.d;else history.replaceState({d:++navD},'');show()});show();
