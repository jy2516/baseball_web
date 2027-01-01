const $view=document.getElementById('view'), $title=document.getElementById('title'), $back=document.getElementById('back'), $menu=document.getElementById('menu');
// real.js가 채움. app.js가 첫 화면을 그릴 때는 real.js가 아직 안 읽혀서 여기서 먼저 선언해 둠
let REAL=null;
const team=c=>TEAMS.find(t=>t.code===c);
const failMsg=(what,inline)=>inline?`<p class="muted data-msg inline">${what}</p>`:`<div class="data-msg fail"><p class="muted">${what}</p><div class="fail-act"><button type="button" class="btn-retry" onclick="location.reload()">다시 불러오기</button><a class="btn-home" href="#/home">홈으로 가기</a></div></div>`;
const dataMsg=(what,inline)=>typeof DATA_STATE!=='undefined'&&DATA_STATE==='fail'?failMsg(what+' 불러오지 못함',inline):`<p class="muted data-msg${inline?' inline':''}">${what} 불러오는 중…</p>`;
const dataOk=()=>typeof DATA_STATE!=='undefined'&&DATA_STATE==='ok';
const fav={get(){try{return JSON.parse(localStorage.getItem('fav'))||{teams:[]}}catch(e){return{teams:[]}}},
  set(v){localStorage.setItem('fav',JSON.stringify(v))},
  toggle(kind,id){const f=fav.get();const a=f[kind];const i=a.indexOf(id);i<0?a.push(id):a.splice(i,1);fav.set(f)}};
{ let tap=null;
  const inkOn=e=>e.matches('.on');
  document.addEventListener('click',e=>{const b=e.target.closest?.('button[data-ink]');
    tap=b&&!inkOn(b)?{key:b.dataset.ink,x:e.clientX,y:e.clientY,kb:!e.detail}:null},true);
  document.addEventListener('click',()=>{if(!tap) return;
    const t=tap,el=[...document.querySelectorAll('[data-ink]')].find(x=>x.dataset.ink===t.key&&inkOn(x));tap=null;
    if(!el) return;
    const r=el.getBoundingClientRect(),at=(v,a,n)=>t.kb?n/2:Math.min(n,Math.max(0,v-a));
    el.style.setProperty('--ix',at(t.x,r.left,r.width)+'px');el.style.setProperty('--iy',at(t.y,r.top,r.height)+'px');
    el.classList.add('ink');el.addEventListener('animationend',()=>el.classList.remove('ink'),{once:true})});
}
const fx=(v,d)=>typeof v==='number'?v.toFixed(d):'-';
const jersey=(c,cls='',big=false)=>team(c)?`<img${cls?` class="${cls}"`:''} src="assets/teams/${c}${big?'':'-s'}.webp" alt="" loading="lazy">`:'';
// KBO 공식 사이트는 휴대폰으로 www 주소를 열면 모바일 첫 화면으로 보내서, 휴대폰에서는 모바일 주소(murl)로 바로 열어요
const IS_PHONE=/iphone|android/i.test(navigator.userAgent)&&/mobile/i.test(navigator.userAgent);
const term=(id,label)=>`<a class="term" href="#/playbook/concept/${id}" onclick="return termTip(event,this,'concept','${id}')">${label}</a>`;
const sterm=(id,label)=>`<a class="term" href="#/playbook/saber/${id}" onclick="return termTip(event,this,'saber','${id}')">${label}</a>`;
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
  document.body.classList.toggle('pc',pc||document.body.classList.contains('pc-wait'));
  $title.textContent=title;$view.innerHTML=html;
  $view.querySelectorAll('.an-th').forEach(Crayon.thumb);const pf=$view.querySelector('.pbf');if(pf)Crayon.mount(pf,'field',(w,h,k)=>Crayon.field(w,k));
  if(['Qrun 홈','경기','플레이북','게임','더보기'].includes(title)) $title.innerHTML=`<span class="vh">${title}</span><span class="lg-sw"><b aria-current="true">KBO</b><a href="mlb/">MLB<i class="lg-beta">beta</i></a></span>`;
  document.getElementById('brand').style.display=back||teamCode?'none':'flex';
  $menu.style.display=teamCode?'flex':'none';
  $back.style.display=back?'block':'none';
  setTheme(teamCode);
  document.querySelectorAll('#tabbar a').forEach(a=>a.classList.toggle('on',a.dataset.tab===tab));
}
// navD = 이 탭에서 사이트 안으로 몇 번 들어왔는지. 방문 기록(history.state)에 같이 적어 두고, 뒤로·앞으로 갈 때 그 값을 다시 읽어요
let navD=history.state?.d??0, navLen=history.length;
if(history.state?.d==null) history.replaceState({...history.state,d:0},'');
function navTrack(){
  if(history.state?.d!=null) navD=history.state.d;
  else{ if(history.length>navLen) navD++;
    history.replaceState({...history.state,d:navD},'') }
  navLen=history.length;
}
function upHash(){
  const [, a, b, c]=(location.hash||'#/home').split('/');
  if(a==='playbook'&&b==='pitch') return '#/playbook';
  if(a==='playbook') return b&&c&&b!=='at'?'#/playbook/'+b:'#/playbook';
  if(a==='games') return '#/games';
  if(a==='more') return '#/more';
  return '#/home';
}
$back.onclick=()=>navD>0?history.back():location.replace(upHash());

function home(){
  page('Qrun 홈',`
    ${pcQrHtml()}${a2hsHtml()}
    <div class="pch-scene"></div>
    <section class="np" aria-label="주요 뉴스">${newsPaper()}</section>
    ${faMarketHtml()}
    ${standingsHtml()}
    <h2 id="sec-links">야구 뉴스·커뮤니티</h2>
    <div class="card list">${HOME_LINKS.map(l=>`<a class="row" href="${(IS_PHONE&&l.murl)||l.url}" target="_blank" rel="noopener"><span><b>${l.name}</b><br><span class="muted">${l.desc}</span></span></a>`).join('')}</div>
  `,{tab:'home'});
  Board.mount(document.querySelector('.pch-scene'));newsMount();
}
/* KBO 최종 순위는 포스트시즌 결과를 반영해서(한국시리즈 우승팀 1위, 준우승팀 2위) 승률 순과 다를 수 있음 → 다시 정렬하지 않음 */
function standingsHtml(){
  const S=REAL?.standings;if(!S)return`<h2 id="sec-standings">KBO 순위</h2><div class="card">${dataMsg('순위',true)}</div>`;
  const me=fav.get().teams;
  return`<h2 id="sec-standings">KBO ${S.season} 최종 순위</h2>
    <div class="card"><table><tr><th>순위</th><th>팀</th><th>승</th><th>패</th><th>무</th><th>승률</th></tr>
      ${S.rows.map(s=>`<tr class="st-row${me.includes(s.team)?' me':''}"><td>${s.rank}</td><td><span class="tn">${tlogo(s.team)}${team(s.team).name}</span></td><td>${s.w}</td><td>${s.l}</td><td>${s.d}</td><td>${fx(s.pct,3)}</td></tr>`).join('')}
    </table></div><div class="note" id="st-note">포스트시즌 결과를 반영한 최종 순위 · 승·패·무·승률은 정규시즌 · 출처 <a href="${esc(S.source)}" target="_blank" rel="noopener">KBO 공식 홈페이지</a></div>`;
}
let NEWS_LIVE=null, NEWS_AT=null;
const newsAgo=t=>{const m=Math.max(0,Math.round((Date.now()-new Date(t))/6e4));return m<1?'방금':m<60?m+'분 전':m<1440?Math.floor(m/60)+'시간 전':Math.floor(m/1440)+'일 전'};
function newsPaper(){
  const list=(NEWS_LIVE||[]).slice(0,5),day=NEWS_AT?.slice(0,10);
  const art=(x,cls='')=>`<a class="np-a${cls}" href="${esc(x.url)}" target="_blank" rel="noopener"><b>${esc(x.title)}</b><small>${esc(x.press)} · ${newsAgo(x.time)}</small>${cls?'<span class="np-pic" aria-hidden="true"></span>':''}</a>`;
  return `<div class="np-m"><b>야구 신문</b><span>네이버 뉴스 검색 결과${day?`<br>${+day.slice(5,7)}월 ${+day.slice(8)}일 ${'일월화수목금토'[new Date(day+'T00:00:00Z').getUTCDay()]}요일`:''}</span></div>`
    +(list.length?`<div class="np-w">${art(list[0],' np-top')}<div class="np-g">${list.slice(1).map(x=>art(x)).join('')}</div></div>`
    :`<p class="np-no">${NEWS_LIVE?'뉴스 없음':'뉴스 불러오는 중…'}</p>`);
}
function newsMount(){
  const box=document.querySelector('.np');if(!box)return;
  if(!NEWS_LIVE) fetch('data/news.json',{cache:'no-cache'}).then(r=>r.ok?r.json():{items:[]}).catch(()=>({items:[]}))
    .then(d=>{NEWS_LIVE=d.items||[];NEWS_AT=d.updated;const now=document.querySelector('.np');if(now){now.innerHTML=newsPaper();newsMount()}});
  Crayon.mount(box,'paper',Crayon.paperBg);
  const pic=box.querySelector('.np-pic');if(pic)Crayon.mount(pic,'city',Crayon.city);
}

/* data/fa_market.json은 직접 적는 파일. 실제 보상(signed.comp)은 구단 공식 발표 기준 */
let FA_MKT=null;
// FA 계약만 fa_market.json에 적으면 offseason.json의 updated가 그대로라 기준 날짜가 실제 목록보다 이르게 보이던 것을 막음
function stoveAsOf(O,M){const ds=[O?.updated];
  for(const p of M||[])ds.push(p.signed?.date,p.signed?.comp?.date);
  for(const m of O?.moves||[])ds.push(m.date);
  for(const t of Object.values(O?.foreign||{}))for(const f of t||[])ds.push(f.date);
  return ds.filter(d=>/^\d{4}-\d\d-\d\d$/.test(d||'')).sort().pop()||''}
function faMarketHtml(){
  const m=FA_MKT;if(!m||!m.players?.length)return'';
  const today=new Date(Date.now()+9*36e5).toISOString().slice(0,10);
  const opening=Object.keys(REAL?.schedule?.games||{}).sort().find(d=>d.startsWith(m.season+'-'));
  if(today<m.announced||(opening&&today>=opening))return'';
  const lg=c=>jersey(c,'fa-lg');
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

/* data/offseason.json은 직접 적는 파일. FA 이적·잔류는 fa_market.json에서 가져옴 */
let OFFSEASON=null;
const regOpening=y=>Object.keys(REAL?.schedule?.games||{}).sort().find(d=>d.startsWith(y+'-'));
const kstToday=()=>new Date(Date.now()+9*36e5).toISOString().slice(0,10);
const mdDot=d=>d.slice(5).split('-').map(Number).join('.');
const FO_TABS=[['in','들어옴'],['out','나감'],['st','잔류·미계약']];
function favSlotHtml(c){
  const g=REAL?.schedule?.games;if(!g)return'';
  const today=kstToday(),days=Object.keys(g).sort(),O=OFFSEASON;
  const season=O?.season||nextSeason();
  const mine=d=>(g[d]||[]).find(x=>x.home===c||x.away===c);
  const opening=days.find(d=>d.startsWith(season+'-'));
  const lastPrev=days.filter(d=>d.startsWith((season-1)+'-')).pop();
  const lg=x=>jersey(x);
  const nm=x=>team(x)?.name||x;
  if((opening&&today>=opening)||(lastPrev&&today<=lastPrev)){
    const d=days.find(d=>d>=today&&mine(d));if(!d)return'';
    const x=mine(d),op=x.home===c?x.away:x.home,wd='일월화수목금토'[new Date(d+'T00:00:00Z').getUTCDay()];
    return`<a class="fb-off" href="#/games/team/${c}/${d.slice(0,4)}"><span class="fo-lbl">${d===today?'오늘 경기':'다음 경기'}</span><span class="fo-all">전체 일정 ›</span>
      <div class="fo-game"><span class="t">${lg(c)}${nm(c)} <span class="muted">vs</span> ${nm(op)}${lg(op)}</span>
      <span class="r"><b>${esc(x.time||'')}</b><small>${d===today?'':mdDot(d)+' ('+wd+') · '}${esc(x.stadium||'')}</small></span></div></a>`;
  }
  let open;
  if(opening){const x=mine(opening)||mine(days.find(d=>d.startsWith(season+'-')&&mine(d))),op=x&&(x.home===c?x.away:x.home);
    const n=Math.round((new Date(opening)-new Date(today))/864e5);
    open=`<a class="fo-box fo-link" href="#/games/team/${c}/${season}"><span class="k">${season} 개막까지<i>전체 일정 ›</i></span><span class="v">D-${n}</span>${op?`<span class="vs">${lg(op)}<b>${nm(op)}</b>· ${esc(x.stadium||'')}</span>`:`<small>${mdDot(opening)} 개막</small>`}</a>`;
  }else open=`<div class="fo-box"><span class="k">${season} 개막</span><span class="v sm">일정 발표 전</span><small>KBO 발표 후 D-day 표시</small></div>`;
  const cp=O?.camps?.[c],place=x=>String(x).replace(/^\S+ /,'');
  const camp=`<div class="fo-box"><span class="k">스프링캠프</span>${cp?`<span class="v sm">${cp.second&&cp.second!==cp.first?esc(place(cp.first))+((place(cp.first)+place(cp.second)).length>9?'<br>→ ':' → ')+esc(place(cp.second)):esc(cp.first)}</span>
    <small>${cp.depart?(today>=cp.depart&&(!cp.return||today<=cp.return)?'캠프 진행 중':mdDot(cp.depart)+' 출국')+(cp.return?' · '+mdDot(cp.return)+' 귀국':''):esc(cp.note||'')}</small>`:`<span class="v sm">발표 전</span>`}</div>`;
  const rows=[];const M=FA_MKT&&FA_MKT.season===season?FA_MKT.players:[];
  for(const p of M){const s=p.signed;
    if(!s){if(p.from===c)rows.push({p,t:'st',tag:'미계약',sub:`FA 미계약 · ${esc(p.pos||'')}`,d:''});continue}
    if(s.to===c&&p.from===c)rows.push({p,t:'st',tag:'잔류',sub:`FA ${esc(s.term)}`,d:s.date});
    else if(s.to===c)rows.push({p,t:'in',tag:'영입',sub:`${nm(p.from)}에서 · FA ${esc(s.term)}`,d:s.date});
    else if(p.from===c)rows.push({p,t:'out',tag:'이적',sub:`→ ${nm(s.to)} · FA ${esc(s.term)}`,d:s.date});}
  const own=['입대','전역','방출','은퇴'];
  for(const m of O?.moves||[]){const det=' · '+esc(m.detail||m.kind);
    if(m.to===c&&m.from===c)rows.push({p:m,t:'st',tag:'잔류',sub:esc(m.detail||m.kind),d:m.date});
    else if(m.to===c)rows.push({p:m,t:'in',tag:own.includes(m.kind)?m.kind:'영입',sub:(m.from?`${nm(m.from)}에서`:esc(m.detail||m.kind))+(m.from?det:''),d:m.date});
    else if(m.from===c)rows.push({p:m,t:'out',tag:own.includes(m.kind)?m.kind:'이적',sub:(m.to?`→ ${nm(m.to)}`:esc(m.detail||m.kind))+(m.to?det:''),d:m.date});}
  for(const f of O?.foreign?.[c]||[]){const tm=f.term?' · '+esc(f.term):'';
    if(f.status==='재계약')rows.push({p:f,t:'st',tag:'잔류',sub:`${esc(f.type)} 재계약${tm}`,d:f.date||''});
    else if(f.status==='신규')rows.push({p:f,t:'in',tag:'영입',sub:`${esc(f.type)} 신규${tm}`,d:f.date||''});
    else if(f.status==='결별')rows.push({p:f,t:'out',tag:'결별',sub:esc(f.type)+(f.note?' · '+esc(f.note):''),d:f.date||''});
    else if(f.status==='미계약')rows.push({p:f,t:'st',tag:'미계약',sub:esc(f.type),d:''});}
  const ord=r=>r.tag==='미계약'?3:{in:0,out:1,st:2}[r.t];rows.sort((a,b)=>ord(a)-ord(b)||(b.d||'').localeCompare(a.d||''));
  const grp=r=>r.t==='in'||r.t==='out'?r.t:'st';
  const tab=FO_TABS.map(x=>x[0]).find(g=>rows.some(r=>grp(r)===g))||'in';
  return`<div class="fb-off"><span class="fo-lbl">비시즌</span><div class="fo-top">${open}${camp}</div>
    ${rows.length?`<div class="fo-h">스토브리그 <span>${mdDot(stoveAsOf(O,M)||today)} 기준</span></div>
    <div class="fo-tabs" role="tablist">${FO_TABS.map(([g,l])=>{const n=rows.filter(r=>grp(r)===g).length;return`<button type="button" role="tab" class="${g===tab?'on':''}" aria-selected="${g===tab}"${n?'':' disabled'}>${l}<b>${n}</b></button>`}).join('')}</div>
    <div class="fo-list">${rows.map(r=>{const inner=`<span class="fo-t ${r.t}">${esc(r.tag)}</span><span class="tx"><b>${esc(r.p.full||fullName(r.p.id,r.p.name))}</b><small>${r.sub}</small></span>`;
      const at=` data-g="${grp(r)}"${grp(r)===tab?'':' hidden'}`;
      return`<div class="fo-r"${at}>${inner}</div>`}).join('')}</div>`:''}
  </div>`;
}

let A2HS=null;
const IS_IOS=/iphone|ipad|ipod/i.test(navigator.userAgent);
const isApp=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const VISIT_GAP=30*60*1000;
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
let FULL_NAMES={};
const fullName=(id,name)=>FULL_NAMES[String(id)]?.full||name;
function favReset(){fav.set({...fav.get(),teams:[]});more('fav')}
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

const tlogo=c=>jersey(c,'tlogo');
let schedDate=null;
const ymd=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
function findGameDay(from,dir,incl){
  const d=new Date(from+'T00:00:00'); if(!incl) d.setDate(d.getDate()+dir);
  for(let i=0;i<400;i++,d.setDate(d.getDate()+dir)) if(gamesOn(ymd(d)).length) return ymd(d);
  return null;
}
function defaultSchedDate(){const t=ymd(new Date());return findGameDay(t,1,true)||findGameDay(t,-1,true)||t}
const nextSeason=()=>REAL?.schedule?.season||new Date().getFullYear();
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
function moveDate(n){const g=findGameDay(schedDate,n,false);if(g){schedDate=g;refreshSched()}}
function refreshSched(){document.getElementById('sched').innerHTML=scheduleHtml()}

const PB_FIELD={pitch:{x:160,y:186,lx:160,ly:156},tactic:{x:160,y:240,lx:160,ly:270}};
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
    ${o.x?`<circle class="pbf-ring" cx="${o.x}" cy="${o.y}" r="16"/><circle cx="${o.x}" cy="${o.y}" r="28" fill="transparent"/>`:''}${tag(o.lx,o.ly,o.t)}</a>`;
  return `<div class="pbf"><svg viewBox="0 32 320 254" role="img" aria-label="야구장 그림">
    <a class="pbf-spot" href="#/playbook/pitch" aria-label="${PLAYBOOK.pitch.title}">
      <circle class="pbf-ring" cx="${f.x}" cy="${f.y}" r="16"/>
      <circle cx="${f.x}" cy="${f.y}" r="28" fill="transparent"/>${tag(f.lx,f.ly,'구종')}</a>
    ${PB_SPOTS.map(spot).join('')}
  </svg></div>`;
}
/* 아이폰 '동작 줄이기'를 켜도 누를 때는 움직임 (켜 두면 도착 모습으로 바로 넘어가 버려 애니메이션이 안 보였음) */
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
  fork:    {c:[69,26,79,36,80,133],t:.86,d:[0,-1],g:.3,r:.12,spin:'회전이 적음 · 앞에서 뚝 떨어짐'}};
const PA_HOLD=1.4, PA_N=60;
function paPt(c,u){const v=1-u,a=v*v*v,b=3*v*v*u,d=3*v*u*u,e=u*u*u;return [a*64+b*c[0]+d*c[2]+e*c[4],a*22+b*c[1]+d*c[3]+e*c[5]]}
const PA_SIDE_DROP=30;
const paSide=(u,y)=>[16+u*128,y+(1-u)*PA_SIDE_DROP];
const PA_SEAM=Array.from({length:96},(_,i)=>{const t=i/96*2*Math.PI,a=.7,b=.3;return [a*Math.cos(t)+b*Math.cos(3*t),a*Math.sin(t)-b*Math.sin(3*t),2*Math.sqrt(a*b)*Math.sin(2*t)]});
function paSeam(m,ang,R,side){
  const d=Math.hypot(...m.d)||1, w=m.spin3!=null?[-m.d[1],m.d[0],m.spin3]:[-m.d[1]/d*(1-m.g),m.d[0]/d*(1-m.g),m.g], n=Math.hypot(...w)||1, k=w.map(x=>x/n);
  const C=Math.cos(ang),S=Math.sin(ang);
  const rot=p0=>{const p=[p0[0]*.8-p0[2]*.6,p0[1],p0[0]*.6+p0[2]*.8];
    const kp=k[0]*p[0]+k[1]*p[1]+k[2]*p[2],x=[k[1]*p[2]-k[2]*p[1],k[2]*p[0]-k[0]*p[2],k[0]*p[1]-k[1]*p[0]];
    const q=p.map((v,i)=>v*C+x[i]*S+k[i]*kp*(1-C));
    return side?[q[2],q[1],q[0]]:q};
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
let paRaf=0;
function pitchAnimStart(){
  const figs=[...document.querySelectorAll('.pb-anim')]; if(!figs.length) return;
  const SPIN_END=PA_HOLD;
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
function pbSpotPage(k){
  const o=PB_SPOTS.find(x=>x.k===k);if(!o){location.hash='#/playbook';return}
  const part=(sec,lab)=>{const a=PLAYBOOK[sec].items.filter(i=>i.at===k);return a.length?`<h2 class="pb-gh">${lab}</h2>`+a.map(i=>pbCard(i)).join(''):''};
  if(k==='park'){loadPF();page('구장 분석',parkHtml()+part('tactic','작전')+part('rare','이럴 땐 어떻게? 예외 상황'),{tab:'playbook',back:true});return}
  page(o.t,part('tactic','작전')+part('rare','이럴 땐 어떻게? 예외 상황'),{tab:'playbook',back:true});
}
/* 규격 값은 js/data.js PARK_INFO (모르는 값은 null). 파크팩터는 큐런 계산값, 식은 js/metrics.js park.pf_r */
let PF=null; // null: 불러오는 중, false: 불러오지 못함
function loadPF(){
  if(loadPF.p||typeof getJSON==='undefined')return;
  loadPF.p=getJSON('park_factors.json').then(d=>{PF=d&&d.parks&&Object.keys(d.parks).length?d:false}).catch(()=>{PF=false})
    .finally(()=>{if(location.hash.startsWith('#/playbook/at/park')){const y=scrollY;route();scrollTo(0,y)}});
}
const PK_MAP={w:300,h:439,lon0:125,lat1:38.65,k:Math.cos(36.2*Math.PI/180)}; // assets/korea-map.svg와 같은 투영
PK_MAP.s=PK_MAP.w/((129.7-PK_MAP.lon0)*PK_MAP.k);
const pkXY=([la,lo])=>[(lo-PK_MAP.lon0)*PK_MAP.k*PK_MAP.s,(PK_MAP.lat1-la)*PK_MAP.s];
const PK_DIR=['좌','좌중','중','우중','우'];
const pkColor=p=>(TEAMS.find(t=>t.code===p.t[0])||{}).color||'#111';
const pkCan=p=>!!(p.d[0]&&p.d[2]&&p.d[4]);
let PK_SEL=['잠실','대구'];
function pkBar(v,c){
  const w=v==null?0:Math.min(50,Math.abs(v-100));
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
  const rows=PARK_INFO.filter(p=>PF.parks[p.n]).sort((a,b)=>PF.parks[b.n].pf_r-PF.parks[a.n].pf_r), used=pfYears();
  const short=rows.filter(p=>PF.parks[p.n].years[0]>used[0]), wait=PF.waiting||[];
  return `<div class="card">${rows.map(p=>{const v=PF.parks[p.n];return `<button type="button" class="pk-rk" onclick="pkOpen('${p.n}')"><span class="pk-rn">${p.n}${short.includes(p)?'<sup>*</sup>':''}</span>${pkBar(v.pf_r,pkColor(p))}<b>${v.pf_r}</b></button>`}).join('')}
    <p class="muted pk-cap">100 = 리그 평균 · 크면 점수가 많이 나는 구장, 작으면 적게 나는 구장${short.map(p=>{const y=PF.parks[p.n].years;return ` · * ${p.n}: ${y[0]}년부터 ${y.length}시즌 (구장이 바뀐 해부터)`}).join('')}${wait.map(n=>` · ${n}: 새 구장이라 홈경기 30경기 뒤부터 표시`).join('')}</p></div>`;
}
function parkHtml(){
  const yrs=PF&&PF.years?` <span class="pk-sub">${pfYears()[0]}~${pfYears().at(-1)} 정규시즌</span>`:'';
  return `<p class="pb-intro">구장마다 담장 거리와 높이가 달라, 같은 타구도 어떤 구장에서는 홈런이 되고 어떤 구장에서는 뜬공으로 잡힌다. 지도에서 구장을 누르면 그 구장 규격과 기록이 나온다.</p>
    <h2 class="pb-gh">홈구장 지도</h2><div class="card">${pkMapHtml()}<p class="muted pk-cap">구장 누르면 규격 보기 · 수도권 4곳은 선으로 위치 표시</p></div>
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
    <div class="pk-h"><b>${p.n}</b> <span class="muted">${p.full}</span><span class="pk-tm">${p.t.map(c=>jersey(c,'tlogo',true)).join('')}</span></div>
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
// 내 키로 보는 스트라이크존: KBO ABS는 타자 키에 비례해 존 위·아래를 정함 (좌우는 키와 상관없이 같음)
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
function batterParts(h,pr){
  const f=n=>n.toFixed(1), sc=h/175, J=(x,yy,z)=>pr(-80+x*sc, yy*h, 20+z*sc).map(f).join(' ');  // x: 플레이트 쪽 +, yy: 키 비율, z: 투수 쪽 +
  const seg=(w,...q)=>({w:w*sc,d:'M'+q.map(v=>J(...v)).join(' L')});
  const [cx,cy]=pr(-80+7*sc,.885*h,20-1*sc), r=10.5*sc, R=r*1.08, yb=cy-r*.25;
  return[
    seg(14,[-2,.47,9],[10,.265,22],[2,.035,27]),
    seg(8.5,[5,.735,12],[20,.645,-2],[-3,.81,-20]),
    seg(26,[-4,.48,1],[4,.735,0]),
    {d:`M${f(cx-r)} ${f(cy)} A${f(r)} ${f(r)} 0 1 0 ${f(cx+r)} ${f(cy)} A${f(r)} ${f(r)} 0 1 0 ${f(cx-r)} ${f(cy)} Z`},
    {d:`M${f(cx-R)} ${f(yb)} A${f(R)} ${f(R)} 0 0 1 ${f(cx+R)} ${f(yb)} L${f(cx+R+r*.75)} ${f(yb+r*.05)} Q${f(cx+R+r*.85)} ${f(yb+r*.32)} ${f(cx+R)} ${f(yb+r*.3)} L${f(cx-R)} ${f(yb+r*.3)} Z`},
    {k:'pbz-helm-line',w:1.2,d:`M${f(cx-R)} ${f(yb+r*.32)} L${f(cx+R+r*.6)} ${f(yb+r*.32)}`},
    seg(14,[-4,.47,-6],[8,.265,-20],[-2,.035,-26]),
    seg(8.5,[2,.735,-12],[-8,.77,-40],[-3,.81,-20]),
    {k:'pbz-bat',...seg(4,[-3,.81,-20],[-15,1.19,-42])}];
}
function pbZoneDraw(){
  const inp=document.getElementById('pbz-h');if(!inp)return;
  const h=+inp.value, Z=ABS_ZONE, CX=178, G=232;
  const pr=(X,Y,Zd)=>[CX+X+Zd*.62, G-Y-Zd*.38];      // Zd: 홈플레이트 뒤 끝에서 투수 쪽으로 cm
  const pt=(X,Y,Zd)=>pr(X,Y,Zd).map(v=>v.toFixed(1)).join(' ');
  const top=h*Z.top, bot=h*Z.bot, hw=Z.w/2;
  const plane=(Zd,cls)=>`<path class="${cls}" d="M${pt(-hw,bot,Zd)} L${pt(hw,bot,Zd)} L${pt(hw,top,Zd)} L${pt(-hw,top,Zd)} Z"/>`;
  const edge=(X,Y)=>`M${pt(X,Y,43.18)} L${pt(X,Y,0)}`;
  const plate=`<path class="pbz-plate3" d="M${pt(-21.59,0,43.18)} L${pt(21.59,0,43.18)} L${pt(21.59,0,21.59)} L${pt(0,0,0)} L${pt(-21.59,0,21.59)} Z"/>`;
  const man=`<g class="pbz-man">${batterParts(h,pr).map(p=>p.w?`<path class="${p.k||'pbz-limb'}" style="stroke-width:${p.w.toFixed(1)}" d="${p.d}"/>`:`<path d="${p.d}"/>`).join('')}</g>`;
  const cp=(X,Y,Zd)=>pt(X,Y,Zd), c0=50;
  const chair=`<g class="pbz-obj">
    <path d="M${cp(c0,0,18)} L${cp(c0,45,18)} M${cp(c0+40,0,18)} L${cp(c0+40,45,18)} M${cp(c0,0,50)} L${cp(c0,45,50)} M${cp(c0+40,0,50)} L${cp(c0+40,85,50)} M${cp(c0,45,50)} L${cp(c0,85,50)}"/>
    <path class="pbz-seat" d="M${cp(c0,45,18)} L${cp(c0+40,45,18)} L${cp(c0+40,45,50)} L${cp(c0,45,50)} Z"/>
    <path class="pbz-seat" d="M${cp(c0,62,50)} L${cp(c0+40,62,50)} L${cp(c0+40,85,50)} L${cp(c0,85,50)} Z"/>
    <text class="pbz-gt off" x="${pr(c0+20,85,50)[0]}" y="${(pr(0,85,50)[1]-20).toFixed(1)}" text-anchor="middle"><tspan>보통 의자</tspan><tspan x="${pr(c0+20,85,50)[0]}" dy="12">앉는 높이 45cm</tspan></text>
  </g>`;
  const [zlx,zty]=pr(-hw,top,21.59), zby=pr(-hw,bot,21.59)[1];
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
  document.getElementById('pbz-t').innerHTML=`땅에서 <b>${bot.toFixed(1)}~${top.toFixed(1)}cm</b> 높이, 존 높이 <b>${(top-bot).toFixed(1)}cm</b>. 공이 <b>중간면과 끝면 두 곳 모두</b>에서 이 높이 안을 지나야 스트라이크`;
}
const anSorted=()=>[...ANALYSES].sort((a,b)=>b.date.localeCompare(a.date));
const anCard=a=>`<details class="an"><summary><span class="an-tx"><span class="an-k">${a.season} 시즌 기준</span><b>${a.q}</b><span class="an-d">답 보기</span></span>${a.thumb?`<span class="an-th" aria-hidden="true">${a.thumb}</span>`:''}</summary><div class="an-a"><b>${a.a}</b><p>${a.more}</p><a href="#/playbook/analysis/${a.id}">분석 글 ‘${a.title}’ 읽기 ›</a></div></details>`;
function anSlot(){
  const l=anSorted();if(!l.length)return'';
  return `<div class="an-h"><h2>큐런 분석</h2>${l.length>2?'<a href="#/playbook/analysis">전체 보기 ›</a>':''}</div><div class="an-list">${l.slice(0,2).map(anCard).join('')}</div>`;
}
function anPage(id){
  if(!id) return page('큐런 분석',`<div class="an-list">${anSorted().map(anCard).join('')}</div>`,{tab:'playbook',back:true});
  const a=ANALYSES.find(x=>x.id===id);
  page('큐런 분석',`<article class="an-post"><span class="an-k">${a.season} 시즌 기준 · ${a.date.replaceAll('-','.')}</span><h2>${a.title}</h2><p class="an-lead">${a.lead}</p>${a.body}</article>`,{tab:'playbook',back:true});
}
function pitchPage(id,toLab){
  const items=PLAYBOOK.pitch.items;let cur=items.find(i=>i.id===id)||items[0];
  page(PLAYBOOK.pitch.title,`<div class="pt"><div class="lab-types" role="group" aria-label="구종 고르기">${items.map(i=>`<button type="button" class="chip" data-pt="${i.id}">${i.name.split(' (')[0]}</button>`).join('')}</div>
    <div class="card pt-card"></div><h2 id="pt-throw">직접 던져 보기</h2>${Lab.html()}</div>`,{tab:'playbook',back:true});
  const box=$view.querySelector('.pt'),card=box.querySelector('.pt-card'),lab=Lab.mount(cur.id);
  const show=()=>{
    card.innerHTML=`<b>${cur.name}</b><div class="pt-anim">${pitchAnim(cur.id,cur.name)}<div class="pb-legend">오른손 투수 기준 · <i class="lg-trail"></i>공의 길 · <i class="lg-ghost"></i>직구와 비교</div></div><p>${cur.body}</p>`;
    pitchAnimStart();
    box.querySelectorAll('[data-pt]').forEach(b=>{const on=b.dataset.pt===cur.id;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);
      if(on){const row=b.parentNode;row.scrollLeft=b.offsetLeft-(row.clientWidth-b.offsetWidth)/2}})};
  const keep=()=>history.replaceState(history.state,'','#/playbook/pitch/'+cur.id);
  box.querySelector('.lab-types').onclick=e=>{const b=e.target.closest('[data-pt]');if(!b)return;cur=items.find(i=>i.id===b.dataset.pt);show();lab.pick(cur.id);keep()};
  show();
  if(toLab){keep();requestAnimationFrame(()=>requestAnimationFrame(()=>document.getElementById('pt-throw')?.scrollIntoView()))}
}
function playbook(sec,item){
  if(sec==='at') return pbSpotPage(item);
  if(sec==='analysis') return anPage(item);
  if(sec==='pitch'||sec==='lab') return pitchPage(item,sec==='lab');
  if(!sec){
    const feed=Object.entries(PLAYBOOK).flatMap(([k,v])=>(v.links||[]).map(l=>({...l,cat:v.title}))).sort((a,b)=>(a.rank??99)-(b.rank??99));
    const art=(l,big)=>`<a class="pb-art${big?' big':''}" href="${l.url}" target="_blank" rel="noopener">
      <span class="pb-th" aria-hidden="true">${l.ic||'⚾'}</span>
      <span class="pb-tx"><span class="pb-cat">${l.cat}</span><b>${l.head||l.name}</b>${big?`<span class="pb-desc">${l.desc.replace(/\s*\(영문\)/,'')}</span>`:''}<span class="pb-src">${l.src||''}${/영문/.test(l.desc)?' · 영문':''} · 새 창</span></span></a>`;
    page('플레이북',pbField()+anSlot()+pbZone()+(feed.length?`<h2>볼만한 자료</h2>${art(feed[0],true)}<details class="fold pb-more"><summary><b>영어 자료 ${feed.length-1}개 더 보기</b></summary><div class="pb-feed">${feed.slice(1).map(l=>art(l)).join('')}</div></details>`:'')+`
      <h2>용어·개념 정리</h2>
      <div class="list card">${Object.entries(PLAYBOOK).filter(([k,v])=>!PB_FIELD[k]&&k!=='rare'&&v.items.length).map(([k,v])=>`<a class="row" href="#/playbook/${k}"><span><b>${v.title}</b><br><span class="muted">${v.items.map(i=>i.name.split(' ')[0]).slice(0,4).join(' · ')} …</span></span></a>`).join('')}</div>`,{tab:'playbook'});pbZoneDraw();
    return;
  }
  const s=PLAYBOOK[sec];
  page(s.title,(s.intro?`<p class="pb-intro">${s.intro}</p>`:'')+(s.items.length?'':'<p class="muted">아직 올라온 자료 없음. 기사와 자료를 모아 곧 채울 예정</p>')+pbGroups(s.items,i=>`<div class="card pbitem" id="pb-${i.id}"><b>${i.name}</b>${i.formula?`<div class="pb-formula">${i.formula}</div>`:''}<p style="margin:6px 0 0">${i.body}</p></div>`,item)+(sec==='tactic'?`<div class="list card"><a class="row" href="#/playbook/rare"><span><b>이럴 땐 어떻게? 예외 상황</b><br><span class="muted">낫아웃 · 인필드 플라이 · 보크 · 4번째 아웃 …</span></span></a></div>`:'')+
    '',{tab:'playbook',back:true});
  if(item){const el=document.getElementById('pb-'+item);if(el){el.classList.add('hl');el.scrollIntoView({block:'center'})}}
}

const teamOrder=()=>[...TEAMS].sort((a,b)=>{const h=t=>/^[가-힣]/.test(t.name)?0:1;return h(a)-h(b)||a.name.localeCompare(b.name,'ko')});
const esc=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
$menu.onclick=shareHere;
function shareHere(){
  const url=location.href,title=document.title;
  if(navigator.share){navigator.share({title,url}).catch(()=>{});return}
  (navigator.clipboard?navigator.clipboard.writeText(url):Promise.reject()).then(()=>shareToast('링크 복사됨'),()=>shareToast('복사 실패 · 주소창에서 복사하기'));
}
function shareToast(t){let el=document.getElementById('share-toast');if(!el){el=document.createElement('div');el.id='share-toast';document.body.appendChild(el)}
  el.textContent=t;el.classList.add('on');clearTimeout(shareToast.t);shareToast.t=setTimeout(()=>el.classList.remove('on'),1800)}

function play(){page('게임','<div id="play"><section id="g-bat"></section><section id="g-ump"></section><section id="g-num"></section></div><h2>플레이북에서 놀기</h2>'+Lab.card(),{tab:'play'});
  window.mountMinigame?.();window.mountUmpire?.();window.mountNumball?.()}

// 실제 주소(qrunkbo.com)를 사람이 연 것만 세요. 내 컴퓨터·점검용 주소와 자동 브라우저(navigator.webdriver)는 숫자를 읽기만 해요.
const VIEWS_API='https://abacus.jasoncameron.dev';
let viewCount=null;
function countView(){
  const readOnly=sessionStorage.getItem('qrun-viewed')||navigator.webdriver||location.hostname!=='qrunkbo.com';
  fetch(`${VIEWS_API}/${readOnly?'get':'hit'}/qrunkbo.com/views`).then(r=>r.ok?r.json():null).then(j=>{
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
  let sl=null; // '::: 넘기기' ~ ':::' 사이: 그림 한 줄마다 카드 한 장, 옆으로 넘기기 (서비스 소개 주요 기능)
  for(const line of t.split('\n')){
    if(sl){if(line.trim()===':::'){out+=sl.fold!=null?`<details class="md-fold"><summary>${inl(sl.fold)}</summary>${mdHtml(sl.join('\n'))}</details>`:mdSlides(sl,mdHtml);sl=null}else sl.push(line);continue}
    if(line.trim()==='::: 넘기기'){close(0);endTb();sl=[];continue}
    if(/^::: 접기 /.test(line.trim())){close(0);endTb();sl=[];sl.fold=line.trim().slice(7);continue} // '::: 접기 제목' ~ ':::': 눌러야 펼쳐지는 칸
    if(/^\|.*\|\s*$/.test(line)){
      const c=line.trim().slice(1,-1).split('|').map(x=>x.trim());
      if(c.every(x=>/^:?-+:?$/.test(x)))continue;
      const tag=tb?'td':'th';(tb=tb||[]).push(`<tr>${c.map(x=>`<${tag}>${inl(x)}</${tag}>`).join('')}</tr>`);continue}
    endTb();
    const m=line.match(/^(\s*)- (.*)$/);
    if(m){const d=Math.floor(m[1].length/2)+1;while(lv<d){out+='<ul>';lv++}close(d);out+=`<li>${inl(m[2])}</li>`;continue}
    close(0);
    const IMG=/!\[(.*?)\]\(((?:assets\/)[^)\s]+|https:[^)\s]+)\)/g;
    if(line.trim()&&!line.replace(IMG,'').trim()){const ims=[...line.matchAll(IMG)].map(m=>`<img class="md-img${/doodle/.test(m[2])?' md-wm':''}" src="${esc(m[2])}" alt="${esc(m[1])}" loading="lazy">`);
      out+=ims.length>1?`<div class="md-imgs">${ims.join('')}</div>`:ims[0];continue}
    if(/^-{3,}\s*$/.test(line.trim())){out+='<hr class="md-hr">';continue}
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
function abSlider(root){
  root.querySelectorAll('.ab-sl').forEach(box=>{const tr=box.querySelector('.ab-track'),dots=[...box.querySelectorAll('.news-dots b')],cards=[...tr.children];
    const mark=()=>{const w=cards[0].offsetWidth+10,cur=Math.min(cards.length-1,Math.round(tr.scrollLeft/w));dots.forEach((d,i)=>d.classList.toggle('on',i===cur))};
    tr.addEventListener('scroll',mark,{passive:true});mark()});
}
function mdFold(t,unit){
  const parts=t.replace(/<!--[\s\S]*?-->/g,'').replace(/^# .*\n/,'').split(/^## /m), intro=parts.shift().trim();
  const secs=[],seen={};
  for(const x of parts){const i=x.indexOf('\n'),h=(i<0?x:x.slice(0,i)).trim(),body=i<0?'':x.slice(i+1);
    if(seen[h])seen[h].body=seen[h].body.trimEnd()+'\n'+body;else secs.push(seen[h]={h,body})}
  const day=h=>(h.match(/^\d{4}-\d\d-\d\d/)||[''])[0];
  secs.sort((a,b)=>day(b.h).localeCompare(day(a.h)));
  const cnt=b=>(b.match(/^- /gm)||[]).length;
  return (intro?mdHtml(intro):'')+secs.map((x,i)=>`<details class="fold"${i?'':' open'}><summary><b>${esc(x.h)}</b>${typeof unit==='function'?(unit(x.h)?`<span>${unit(x.h)}</span>`:''):unit&&cnt(x.body)?`<span>${cnt(x.body)}${unit}</span>`:''}</summary><div class="fold-b">${mdHtml(x.body)}</div></details>`).join('');
}
function prChart(n){
  const head=s=>`<div class="prc"><div class="prc-h"><b>날짜별 PR 횟수</b><span>${s}</span></div>`;
  if(!n) return head('불러오지 못함')+'</div>';
  const ds=Object.keys(n).sort();if(!ds.length) return head('아직 기록 없음')+'</div>';
  const pts=[],last=[ds.at(-1),kstToday()].sort().at(-1);
  for(let c=Date.parse(ds[0]),end=Date.parse(last);c<=end;c+=864e5){const k=new Date(c).toISOString().slice(0,10);pts.push({x:`${+k.slice(5,7)}/${+k.slice(8)}`,v:n[k]||0})}
  return `${head(`지금까지 ${pts.reduce((a,p)=>a+p.v,0)}회`)}${lineChart(pts,{bar:true,compact:true,min:0,max:Math.max(1,...pts.map(p=>p.v)),fmt:v=>v+'회'})}</div>`;
}
function logPage(){
  page('개발 기록','<div class="md muted">불러오는 중…</div>',{tab:'more',back:true});
  const get=(f,as)=>fetch(f,{cache:'no-cache'}).then(r=>{if(!r.ok)throw 0;return r[as]()});
  Promise.all([get('pr_counts.json','json').catch(()=>null),get('UPDATE.md','text')]).then(([n,up])=>{
    const box=$view.querySelector('.md');if(!box)return;box.classList.replace('muted','rd');
    box.innerHTML=prChart(n)+'<h2 class="log-info">주요 업데이트</h2>'+(/^## /m.test(up)?mdFold(up):'<p class="muted">아직 기록 없음</p>');
  }).catch(()=>{const box=$view.querySelector('.md');if(box)box.innerHTML=failMsg('불러오지 못함')});
}
function aboutPage(){
  page('서비스 소개','<div class="md muted">불러오는 중…</div>',{tab:'more',back:true});
  fetch('NOTICES.md',{cache:'no-cache'}).then(r=>{if(!r.ok)throw 0;return r.text()}).then(t=>{
    const box=$view.querySelector('.md');if(!box)return;box.classList.replace('muted','rd');
    const body=t.replace(/<!--[\s\S]*?-->/g,'').replace(/^# .*\n/,'').trim();
    box.innerHTML=body?mdHtml(body):'<p class="muted">소개 글 없음</p>';
    abSlider(box);
  }).catch(()=>{const box=$view.querySelector('.md');if(box)box.innerHTML=failMsg('불러오지 못함')});
}
function offSeasonNote(){
  const today=kstToday(), ns=nextSeason(), opening=regOpening(ns);
  return opening&&today<opening?`<p class="off-note">${ns-1} 시즌 종료 · ${ns} 개막 <b>D-${Math.round((new Date(opening)-new Date(today))/864e5)}</b> (${mdDot(opening)})</p>`:'';
}
const schedSrc=()=>{const S=REAL.schedule;return`<div class="note">${mdDot(S.asof)} 확인한 KBO 발표 일정 · 취소·시각 변경·결과는 <a href="${esc(S.source)}" target="_blank" rel="noopener">KBO 공식 일정</a>에서 확인</div>`};
function games(){
  loadWx();
  if(!dataOk()){page('경기',dataMsg('경기 일정'),{tab:'games'});return}
  page('경기',`${offSeasonNote()}<h2>경기 일정</h2>
    <div class="card" id="sched">${scheduleHtml()}</div>
    ${schedSrc()}
    ${legendHtml()}`,{tab:'games'});
}
/* KBO는 잔여 경기를 시즌 중에 따로 발표해서, 144경기보다 적으면 그 사실만 알림 */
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
    return`<button type="button" class="${cls}" onclick="tsPick('${d}')"><i>${n}</i>${tlogo(o.op)}<b>${esc(team(o.op)?.name||o.op)}</b><small>${esc(o.x.time||'')}</small></button>`};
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
let WX=null; // null: 아직 안 불러옴, false: 못 불러옴
function loadWx(){
  if(WX!==null||loadWx.p)return;
  loadWx.p=fetch('data/weather.json',{cache:'no-cache'}).then(r=>r.ok?r.json():false).catch(()=>false)
    .then(d=>{WX=d&&d.parks?d:false;if(location.hash.startsWith('#/games')){const y=scrollY;route();scrollTo(0,y)}});
}
const WX_PARKS=['잠실','문학','고척','수원','대전','대구','광주','창원','사직'];
const kstNow=()=>new Date(Date.now()+9*3600e3);
const wxKey=d=>d.toISOString().slice(0,13).replace(/[-T]/g,'');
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
  const rows=WX_PARKS.map(name=>{
    const p=WX.parks[name]||{};
    if(p.dome)return`<div class="wx-row"><span class="pk">${name}</span><span class="wx-dome">돔 구장 · 날씨 영향 없음</span></div>`;
    const h=p.h?.[key];if(!h)return'';
    any=true;
    const n=p.now&&p.now.tmp!=null&&key-p.now.at<=2?p.now:null;
    const [ht,sky,hp,pop,hw,hv]=h, tmp=n?n.tmp:ht, pty=n&&n.pty!=null?n.pty:hp, wsd=n&&n.wsd!=null?n.wsd:hw, vec=n&&n.vec!=null?n.vec:hv;
    return`<div class="wx-row"><span class="pk">${name}</span><span class="ic" title="${WX_PTY[pty]||WX_SKY[sky]||''}">${wxIcon(sky,pty,hour)}</span><span class="t">${Math.round(tmp)}°</span><span class="r${pop>=60?' hi':''}">${pop??'-'}%</span><span class="w">${wxDir(vec)} ${wsd!=null?Math.round(wsd):'-'}</span></div>`;
  }).join('');
  if(!any)return'';
  const u=WX.updated?.match(/\d{4}-(\d\d)-(\d\d)T(\d\d:\d\d)/);
  return`${head}<div class="card wx-card"><div class="wx-head"><span>구장</span><span></span><span>기온</span><span>강수확률</span><span>바람(m/s)</span></div>${rows}</div>
    <div class="note">기상청 단기예보${u?` · ${+u[1]}월 ${+u[2]}일 ${u[3]} 갱신`:''}</div>`;
}
function legendHtml(){
  const st=REAL?.standings?.season===2026?REAL.standings.rows:[], rank=c=>{const i=st.findIndex(x=>x.team===c);return i<0?99:i};
  const rows=[...LEGEND_GAMES].sort((a,b)=>rank(a.team)-rank(b.team)).map(g=>
    `<a class="lg-row" href="https://www.youtube.com/watch?v=${g.yt}" target="_blank" rel="noopener">${jersey(g.team)}<span class="lg-tx"><b>${esc(g.title)}</b><small>${team(g.team).name} · ${g.date}</small></span><span class="lg-play" aria-label="하이라이트 보기"><svg viewBox="0 0 10 10" aria-hidden="true"><path d="M2 1l7 4-7 4z" fill="#fff"/></svg></span></a>`).join('');
  return `<h2>2026 구단별 주요 경기</h2><div class="card">${rows}</div><div class="note">영상: TVING 공식 유튜브 · 2026 최종 순위 순</div>`;
}
function more(sub,arg){
  if(!sub){
    page('더보기',`<div class="card list">
      <a class="row" href="#/more/avatar"><span>아바타 설정</span></a>
      <a class="row" href="#/more/fav"><span>관심 구단 설정</span></a></div>
      <div class="section-h">관련 사이트</div>
      <div class="card list"><a class="row" href="#/more/homepages"><span>구단별 공식 홈페이지</span></a>${LINKS.map(l=>`<a class="row" href="${l.url}" target="_blank" rel="noopener"><span>${l.name}</span></a>`).join('')}</div>
      <div class="section-h">기타</div>
      <div class="card list"><a class="row" href="#/more/about"><span>서비스 소개</span></a><a class="row" href="#/more/log"><span>개발 기록</span></a></div>
      <footer class="site-foot">
        <p>이 웹페이지는 상업적인 활용 목적이 없습니다.</p>
        <p>순위·일정 출처: KBO 공식 홈페이지</p>
        <p>문의 <a href="mailto:qrunkbo@gmail.com">qrunkbo@gmail.com</a></p>
        <a class="fb-btn" href="${FEEDBACK_URL}" target="_blank" rel="noopener"><b>피드백 구글폼(익명)</b></a>
        <p id="view-count" class="view-count">${viewCount!=null?`누적 조회수 ${viewCount.toLocaleString('ko-KR')}`:''}</p>
      </footer>`,{tab:'more'});
  }else if(sub==='avatar'){
    page('아바타 설정',`<iframe class="avatar-frame" src="아바타/index.html" title="아바타 만들기" allow="clipboard-write"></iframe>`,{tab:'more',back:true});
  }else if(sub==='fav'){
    const f=fav.get();
    page('관심 구단',`<h2>관심 구단</h2><div class="chips">${teamOrder().map(t=>`<button class="chip tc ${f.teams.includes(t.code)?'on':''}" data-ink="t:${t.code}" style="--c:${t.color}" onclick="fav.toggle('teams','${t.code}');more('fav')">${t.name}</button>`).join('')}</div>
      <div class="fav-act"><button class="btn-reset" ${f.teams.length?'':'disabled'} onclick="favReset()">초기화</button><a class="btn-ok" href="#/home">확인</a></div>
      <div class="note">이 브라우저에만 저장(로그인 없음). 홈 화면 맨 위에 표시</div>`,{tab:'more',back:true});
  }else if(sub==='homepages'){
    page('구단별 공식 홈페이지',`<div class="tp-grid">${teamOrder().map(t=>`<a class="tp-item" href="${HOMEPAGES[t.code]}" target="_blank" rel="noopener">${jersey(t.code,'',true)}<b>${t.full}</b></a>`).join('')}</div>`,{tab:'more',back:true});
  }else if(sub==='about'){
    aboutPage();
  }else if(sub==='log'){
    logPage();
  }else notFound();
}

function notFound(){
  page('찾는 화면 없음',`<div class="lost"><img class="lost-logo" src="assets/qrun-doodle.svg" alt="Qrun">
    <a class="btn-ok" href="#/home">홈으로 가기</a></div>`,{back:true});
}
function route(){
  const [, a='home', b, c, d, e]=(location.hash||'#/home').split('/');
  window.scrollTo(0,0);
  try{ // 오류가 바깥까지 번지면 맨 위 배지가 '불러오기 실패'로 잘못 바뀜
  if(window.pcPage&&pcPage(a||'home',b,c,d,e));
  else if(a==='home') home();
  else if(a==='games') b==='team'?teamSched(c,d):b?notFound():games();
  else if(a==='playbook') (b==='analysis'?!ANALYSES.length||c&&!ANALYSES.some(x=>x.id===c):b==='lab'?!Lab.has(c):b&&b!=='at'&&!PLAYBOOK[b])?notFound():playbook(b,c);
  else if(a==='play') b?notFound():play();
  else if(a==='more') more(b,c);
  else notFound();
  }catch(err){console.error(err);notFound()}
}
// 브라우저가 예전 스크롤을 되살리거나 휴대폰 관성 스크롤이 남는 경우가 있어, 그린 뒤 한 번 더 맨 위로
if('scrollRestoration' in history) history.scrollRestoration='manual';
window.addEventListener('hashchange',()=>{navTrack();route();requestAnimationFrame(()=>window.scrollTo({top:0,left:0,behavior:'instant'}))});
route();
countView();
