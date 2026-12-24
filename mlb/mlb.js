/* [MLB-01] MLB 뉴스. scraper/news_mlb.py가 한국 시간 8시~23시에 한 시간마다 받아 둔 data/mlb_news.json만 읽어요.
   제목은 영어 원문 그대로 보여 주고, GDELT 이용 조건에 따라 출처와 링크를 신문 머리에 적어요 (구단페이지는 맨 아래) */
const ago=t=>{const m=Math.max(0,Math.round((Date.now()-new Date(t))/6e4));return m<60?m+'분 전':m<1440?Math.floor(m/60)+'시간 전':Math.floor(m/1440)+'일 전'};
const row=x=>{ // 기사 제목은 밖에서 온 글이라 textContent로만 넣어요
  const a=document.createElement('a'),s=document.createElement('span'),b=document.createElement('b'),i=document.createElement('span');
  a.className='row';a.href=x.url;a.target='_blank';a.rel='noopener';b.lang='en';b.textContent=x.title;
  i.className='muted';i.textContent=x.press+' · '+ago(x.time).replace(' ','\u00a0');s.append(b,i);a.append(s);return a};
const fresh=d=>(d.items||[]).filter(x=>/^https?:\/\//.test(x.url)&&Date.now()-new Date(x.time)<72*36e5); // 수집이 멈춰도 지난 기사는 안 보여 줌
const getNews=()=>fetch('../data/mlb_news.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error(r.status);return r.json()});
/* 신문: 1면은 최신 기사, 다음 면부터 항목별. 기사가 없는 항목은 면을 만들지 않음.
   면을 넘기면 종이 한 장(leaf)이 왼쪽을 축으로 넘어감. 앞으로 갈 때는 보던 면이, 뒤로 갈 때는 돌아올 면이 종이에 실려 움직임 */
const TOPICS={경기:'game','이적·계약':'move',선수:'player',리그:'league'}; // 이름은 news_mlb.py의 topic 값과 같아야 함. 뒤는 그림 이름(Crayon.news)
/* 1면 고르기: ① 한국 선수 기사 두 개까지 ② 항목마다 가장 새 기사 하나 ③ 남은 자리는 새 기사 순. 마이너리그 계약과 코치·직원 채용은 다른 기사가 모자랄 때만.
   KR은 guide.js의 한국 선수(kr)가 바뀌면 같이 고치기 */
const KR=/\b(Ha-?Seong|Hye-?Seong|Jung[- ]?Hoo|Sung[- ]?Mun)\b/i,MINOR=/minor[- ]league (deal|contract|pact)|\b(hir(e|es|ed|ing)|coach(es|ing)?|player development|front office)\b/i;
function front(xs){ // xs: 새 기사 순. 고른 다섯 개를 앞에, 나머지를 뒤에(더보기) 둠
  const on=new Set(),add=(ys,n)=>ys.filter(x=>!on.has(x)).slice(0,n).forEach(x=>on.size<5&&on.add(x)),big=xs.filter(x=>!MINOR.test(x.title));
  add(xs.filter(x=>KR.test(x.title)),2);const kr=[...on];
  Object.keys(TOPICS).forEach(t=>add(big.filter(x=>x.topic===t),1));add(big,5);add(xs,5);
  return[...kr,...xs.filter(x=>on.has(x)&&!kr.includes(x)),...xs.filter(x=>!on.has(x))];
}
let npOn='1면'; // 구단페이지에 다녀와도 보던 면 그대로
function newsPaper(box){
  box.innerHTML='<div class="np-m"><b>MLB 신문</b><span>기사 목록 <a href="https://www.gdeltproject.org/" target="_blank" rel="noopener">The GDELT Project</a><br><i></i></span></div><nav class="np-t" aria-label="신문 면 고르기" hidden></nav><div class="np-pgs"><p class="np-no">뉴스 불러오는 중…</p></div><nav class="np-f" aria-label="신문 넘기기" hidden><button type="button"></button><span></span><button type="button"></button></nav>';
  const q=x=>box.querySelector(x),tabs=q('.np-t'),stack=q('.np-pgs'),foot=q('.np-f'),[prev,next]=foot.querySelectorAll('button');
  const say=t=>{const p=document.createElement('p');p.className='np-no';p.textContent=t;stack.replaceChildren(p)};
  Crayon.mount(box,'paper',Crayon.paperBg);
  getNews().then(d=>{
    const [,m,day,h]=d.updated.match(/^\d+-(\d+)-(\d+)T(\d+:\d+)/);q('.np-m i').textContent=`${+m}월 ${+day}일 ${h} 기준`;
    const xs=fresh(d),art=(x,top)=>{const a=row(x),s=a.firstChild;a.className='np-a'+(top?' np-top':'');a.replaceChildren(...s.childNodes);return a};
    const pages=[['1면',front(xs)],...Object.keys(TOPICS).map(t=>[t,xs.filter(x=>x.topic===t)])].filter(p=>p[1].length).map(([name,ys])=>{
      const el=document.createElement('section'),g=document.createElement('div'),top=art(ys[0],true);el.className='np-pg';el.setAttribute('aria-label',name);g.className='np-g';g.append(...ys.slice(1).map(x=>art(x)));
      const c=document.createElement('span');c.className='np-pic';c.setAttribute('aria-hidden','true');top.append(c);
      // 다섯 개까지 보이고, 더보기를 누를 때마다 여섯 개씩 더. 다른 면으로 넘기면 다시 접음
      const rest=[...g.children],more=document.createElement('button');more.type='button';more.className='np-more';more.textContent='기사 더보기';
      let n;const show=k=>{n=k;rest.forEach((a,i)=>a.hidden=i>=n);more.hidden=n>=rest.length};show(4);more.onclick=()=>show(n+6);
      el.append(top,g,more);return{name,el,pic:c,fold:()=>show(4)}});
    if(!pages.length)return say('최근 새 소식 없음');
    let at=Math.max(0,pages.findIndex(p=>p.name===npOn)),busy=null;
    stack.replaceChildren(...pages.map(p=>p.el));tabs.hidden=foot.hidden=pages.length<2;
    tabs.replaceChildren(...pages.map((p,i)=>{const b=document.createElement('button');b.type='button';b.textContent=p.name;b.onclick=()=>go(i);return b}));
    const mark=()=>{npOn=pages[at].name;pages.forEach((p,i)=>{p.el.classList.toggle('on',i===at);tabs.children[i].classList.toggle('on',i===at);tabs.children[i].setAttribute('aria-pressed',i===at)});
      foot.children[1].textContent=`${at+1} / ${pages.length}`;
      [[prev,at-1,n=>'‹ '+n],[next,at+1,n=>n+' ›']].forEach(([b,i,f])=>{b.style.visibility=pages[i]?'':'hidden';b.textContent=pages[i]?f(pages[i].name):''})};
    function go(to){
      if(to===at||!pages[to])return;if(busy){busy.finish();busy.done()}
      const fwd=to>at,from=pages[at].el,into=pages[to].el,paper=box.querySelector(':scope>.cr-paper'),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
      // 지금 보이는 신문을 그대로 베낀 한 장. 그림(canvas)은 복사되지 않아서 따로 옮겨 그림
      const sheet=(c,all)=>{const f=document.createElement('div'),src=all?[...box.children].filter(x=>x!==busy?.leaf):[paper];f.className='np-face '+c;
        src.forEach(x=>{const y=x.cloneNode(true),A=x.matches('canvas')?[x]:x.querySelectorAll('.on canvas'),B=x.matches('canvas')?[y]:y.querySelectorAll('.on canvas');A.forEach((a,i)=>B[i].getContext('2d').drawImage(a,0,0));f.append(y)});return f};
      const play=paper&&!calm,leaf=document.createElement('div');let front=play&&fwd&&sheet('front',true);
      pages[at].fold();at=to;mark();if(play&&!fwd)front=sheet('front',true);
      const up=box.getBoundingClientRect().top-$('topbar').offsetHeight-12; // 접힌 뒤의 자리로 계산
      if(up<0)scrollBy({top:up,behavior:calm?'auto':'smooth'}); // 아래쪽 단추로 넘기면 새 면의 맨 위부터 보이게
      if(!play)return;
      if(!fwd){from.classList.add('on');into.classList.remove('on')} // 뒤로 갈 때는 종이가 다 덮을 때까지 보던 면을 남겨 둠
      leaf.className='np-leaf';leaf.setAttribute('aria-hidden','true');leaf.inert=true;leaf.append(front,sheet('back'));box.append(leaf);
      const run=(el,f)=>el.animate(fwd?f:f.map(x=>({...x,offset:x.offset&&1-x.offset})).reverse(),{duration:720,easing:'cubic-bezier(.45,.05,.4,1)',fill:'both'});
      busy=run(leaf,[{transform:'rotateY(0deg)'},{transform:'rotateY(-70deg) skewY(-2deg)',offset:.45},{transform:'rotateY(-130deg) skewY(-1deg)',offset:.75},{transform:'rotateY(-172deg)'}]);
      run(leaf.lastChild,[{opacity:1},{opacity:1,offset:.75},{opacity:0}]); // 투명도를 leaf에 주면 뒷면 가리기가 풀려서 뒷면에만 줌
      const me=busy;me.leaf=leaf;me.done=()=>{if(!leaf.isConnected)return;leaf.remove();if(!fwd){from.classList.remove('on');into.classList.add('on')}if(busy===me)busy=null};me.onfinish=me.done;
    }
    prev.onclick=()=>go(at-1);next.onclick=()=>go(at+1);
    // 손가락으로 옆으로 밀어도 넘어감. 민 뒤에 기사가 눌리지 않게 막음
    let x0=null,y0=0,slid=0;stack.addEventListener('touchstart',e=>{x0=e.touches.length===1?e.touches[0].clientX:null;y0=e.touches[0].clientY},{passive:true});
    stack.addEventListener('touchend',e=>{if(x0===null)return;const t=e.changedTouches[0],dx=t.clientX-x0,dy=t.clientY-y0;x0=null;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.5){slid=Date.now();go(at+(dx<0?1:-1))}});
    stack.addEventListener('click',e=>{if(Date.now()-slid<400)e.preventDefault()},true);
    mark();pages.forEach(p=>{const k=TOPICS[p.name];Crayon.mount(p.pic,k||'city',k?Crayon.news(k):Crayon.city)}); // 특정 기사와 상관없는 그림
  }).catch(()=>say('뉴스 불러오지 못함'));
}

/* [MLB-02] 홈: 위는 지구본(mlb/globe.js), 아래는 신문. 지구본에서 구단을 누르면 바로 아래에 소개가 뜨고, 거기서 구단페이지(#teams/약자)로 감.
   로고는 상표라 쓰지 않고 영어 약자와 색으로 표시 */
const DIV={A:'아메리칸리그',N:'내셔널리그',E:'동부',C:'중부',W:'서부'};
let lgOn='A',pickOn=null;
const teamAb=(x,c)=>`<i class="mt-ab ${c||''}" style="--tc:${x.color}${x.fg?';color:'+x.fg:''}">${x.ab}</i>`;
function homePage(root){
  root.innerHTML=`<div class="mt-top"><nav class="seg2 mt-seg">${['A','N'].map(l=>`<button type="button" data-l="${l}">${DIV[l]}</button>`).join('')}</nav>
    <div class="card mt-globe"><canvas role="img" aria-label="MLB 30개 구단 위치를 표시한 지구본"></canvas></div><div class="mt-pick" aria-live="polite"></div></div>
    <section class="np" aria-label="MLB 뉴스"></section>`;
  const pick=root.querySelector('.mt-pick');
  const card=t=>{pickOn=t;if(!t){pick.innerHTML='<p>지구본에서 구단 고르기</p>';return}
    const i=MLB_2026[t.div].findIndex(x=>x[0]===t.ab),[,w,l]=MLB_2026[t.div][i],n=(MLB_WS[t.ab]||[]).length;
    pick.innerHTML=`<a class="mt-pc" href="#teams/${t.id}">${teamAb(t,'big')}<span><b>${t.full}</b><small>${DIV[t.div[0]]} ${DIV[t.div[1]]}지구 · ${t.home}</small>
      <small>2026 시즌 지구 ${i+1}위 · ${w}승 ${l}패${MLB_PS26[t.ab]?'<br>'+MLB_PS26[t.ab]:''}</small><small>월드시리즈 우승 ${n?n+'회':'아직 없음'}${t.kr?' · 한국 선수 '+t.kr:''}</small><u>구단 자세히 보기 ›</u></span></a>`};
  const league=l=>{lgOn=l;card(null);root.querySelectorAll('[data-l]').forEach(b=>{const on=b.dataset.l===l;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)})};
  const was=pickOn;league(was?was.div[0]:lgOn);if(was)card(was); // 구단페이지에서 돌아오면 고른 구단 그대로
  const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
  const globe=mlbGlobe(root.querySelector('canvas'),{league:lgOn,first:was,onLeague:league,onPick:t=>{card(t);const a=pick.firstChild;
    if(!calm)a.animate([{transform:'translateY(-14px) rotate(-1.5deg)',opacity:0},{transform:'translateY(3px) rotate(.6deg)',opacity:1,offset:.6},{transform:'none'}],{duration:380,easing:'ease-out'});
    const low=a.getBoundingClientRect().bottom+(matchMedia('(min-width:1024px) and (hover:hover) and (pointer:fine)').matches?16:80)-innerHeight;if(low>0)scrollBy({top:low,behavior:calm?'auto':'smooth'})}}); // 소개가 화면 밖(아래 메뉴 뒤)이면 보일 만큼만 내림
  root.querySelectorAll('[data-l]').forEach(b=>b.addEventListener('click',()=>{if(b.dataset.l===lgOn)return;league(b.dataset.l);globe.show(b.dataset.l)}));
  newsPaper(root.querySelector('.np'));
}

/* [MLB-08] 기록: 선수·구단 기록은 준비 중. 지금은 구단 목록만 (구단 칸을 누르면 구단페이지) */
function recordsPage(root){
  root.innerHTML='<section class="mt-soon"><b>준비 중</b><span>선수와 구단 기록이 들어올 자리</span></section><div class="mt-lgs">'+['A','N'].map(l=>`<section><h2>${DIV[l]}</h2>${['E','C','W'].map(d=>`<h3 class="mt-h">${DIV[d]}지구</h3><div class="tgrid mt-grid">${MLB_TEAMS.filter(x=>x.div===l+d).map(x=>`<a href="#teams/${x.id}" style="--team:${x.color}">${teamAb(x)}<span>${x.name}</span></a>`).join('')}</div>`).join('')}</section>`).join('')+'</div>';
}

/* [MLB-03] 구단페이지. 값은 mlb/guide.js(구단 소개)와 mlb/history.js(지난 시즌·우승)에 직접 적은 것, 뉴스는 mlb_news.json에서 제목에 구단 이름이 있는 것만 */
function teamPage(root,t){
  pickOn=t;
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

/* [MLB-02] 플레이북: 규칙 설명. 접어 두고 제목을 누르면 설명이 열림 */
function rulesPage(root){
  root.innerHTML=[...new Set(MLB_RULES.map(r=>r.g))].map(g=>`<h2>${g}</h2><div class="card mr">${MLB_RULES.filter(r=>r.g===g).map((r,i)=>`<details${r===MLB_RULES[0]?' open':''}><summary><b>${r.t}</b><span lang="en">${r.en}</span></summary><p>${r.d}</p><a class="muted" href="${r.src}" target="_blank" rel="noopener">출처 MLB.com</a></details>`).join('')}</div>`).join('')
    +'<p class="muted">2026 시즌 기준 · 노사 협상 결과에 따라 2027년에 바뀔 수 있음</p>';
}

const PAGES={home:homePage,records:recordsPage,playbook:rulesPage},OLD={news:'home',teams:'home',rules:'playbook'}; // OLD: 전에 쓰던 주소
/* [MLB-04] 맨 위 줄은 KBO 화면과 같은 규칙: 세 첫 화면은 로고+KBO·MLB 전환, 구단페이지는 ‹+구단 이름. 메뉴는 아래쪽 */
const $=id=>document.getElementById(id),SWITCH=$('title').innerHTML;
// ‹ 버튼: 안에서 들어왔으면 뒤로가기, 공유 링크로 구단페이지에 바로 들어왔으면 홈으로. 몇 번째 화면인지를 방문 기록(history.state)에 적어 둠
let navD=history.state?.d??0,tabOn='home';if(history.state?.d==null)history.replaceState({d:0},'');
$('back').onclick=()=>navD>0?history.back():location.replace('#home');
function show(){
  const [p,id]=location.hash.slice(1).split('/'),t=p==='teams'&&MLB_TEAMS.find(x=>x.id===id),k=t?tabOn:PAGES[p]?p:OLD[p]||'home';tabOn=k; // 구단페이지에서는 들어온 메뉴에 표시
  document.querySelectorAll('#tabbar a').forEach(a=>{const on=a.hash==='#'+k;a.classList.toggle('on',on);on?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current')});
  $('back').hidden=!t;$('brand').style.display=t?'none':'flex';
  if(t)$('title').textContent=t.full;else $('title').innerHTML=`<span class="vh">${{home:'홈',records:'기록',playbook:'플레이북'}[k]}</span>`+SWITCH;
  $('mlb-page').dataset.p=t?'team':k; // PC 배치(mlb/pc.css)가 화면을 구분하는 이름
  t?teamPage($('mlb-page'),t):PAGES[k]($('mlb-page'));scrollTo(0,0);
}
addEventListener('hashchange',()=>{if(history.state?.d!=null)navD=history.state.d;else history.replaceState({d:++navD},'');show()});show();
