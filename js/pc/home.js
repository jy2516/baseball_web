/* [PC-02] PC 홈: 맨 위 야구장 그림과 전광판(관심 구단), 아래는 휴대폰 홈과 같은 칸을 세 줄로.
 * 뉴스·순위·FA 칸은 휴대폰 홈(js/app.js home)이 그린 것을 그대로 옮겨 써요 → 그쪽을 고치면 PC도 같이 바뀜.
 * 전광판: 관심 구단이 없으면 고르는 창. 다음 경기·캠프·스토브리그 값은 휴대폰 관심 구단 칸(favSlotHtml)과 같은 것 */
(function(){
  let sel=null, stove=null; // 전광판에서 보고 있는 구단, 펼친 스토브리그 탭(in·out·st)
  const mk=(cls,...kids)=>{const d=document.createElement('div');d.className=cls;d.append(...kids.flat().filter(Boolean));return d};
  const logo=c=>EMBLEM[c]?`<img src="${EMBLEM[c]}" alt="" onerror="this.onerror=null;this.src='assets/logos/${c}.png'">`:'';
  const wd=d=>'일월화수목금토'[new Date(d+'T00:00:00Z').getUTCDay()];
  const flip=v=>`<span class="pch-flip">${[...String(v)].map(c=>`<i${/\d/.test(c)?'':' class="dot"'}>${c}</i>`).join('')}</span>`;

  /* 배경 그림: 가운데 2880px. 창이 넓어도 전광판 기둥·담장 높이가 그대로라 늘리지 않고 양옆만 더 보여요 */
  let art='';
  function scene(){
    if(art) return art;
    const L=-720,W=2880,cols=['#d6dad8','#c3dab2','#b9bfbd','#94b888']; // 관중석 점: 회색 2, 초록 2
    let dots='',grass='';
    for(let r=0;r<7;r++)for(let i=0;i<W/15;i++){const x=L+i*15,y=348+r*13-34*Math.min(1,((x-720)/720)**2);
      dots+=`<circle cx="${x+(r%2)*7}" cy="${y.toFixed(1)}" r="4.2" fill="${cols[(i*7+r*5+(i*r)%3)%4]}"/>`}
    for(let i=-6;i<18;i+=2){const a=i*120,b=a+120,f=x=>(x-720)*1.9+720;grass+=`<path d="M${a} 412 L${f(a)} 652 L${f(b)} 652 L${b} 412z"/>`}
    const tower=x=>`<path d="M${x-5} 350 L${x-3} 90 h6 L${x+5} 350z" fill="#8b94ab"/><rect x="${x-46}" y="42" width="92" height="50" rx="6" fill="#12224A"/>${[0,1,2,3,4].map(i=>[0,1].map(j=>`<circle cx="${x-34+i*17}" cy="${56+j*21}" r="6" fill="#FFF3C9"/>`).join('')).join('')}`;
    const base=(x,y)=>`<path d="M${x-14} ${y} l14 -6 l14 6 l-14 6z" fill="#fff"/>`;
    return art=`<svg class="pch-art" viewBox="${L} 0 ${W} 620" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <rect x="${L}" width="${W}" height="620" fill="#E8EDF3"/>${tower(110)}${tower(1330)}
      <path d="M${L} 296 H0 Q720 366 1440 296 H${L+W} V440 H${L}z" fill="#eef0f4"/>${dots}
      <rect x="500" y="380" width="16" height="60" fill="#12224A"/><rect x="924" y="380" width="16" height="60" fill="#12224A"/>
      <rect x="${L}" y="426" width="${W}" height="14" fill="#7fa572"/>
      <g transform="translate(0 144) scale(1 .74)"><rect x="${L}" y="400" width="${W}" height="252" fill="#cfe2c0"/><g fill="#c3dab2">${grass}</g>
        <rect x="${L}" y="400" width="${W}" height="12" fill="#e2cfa9"/>
        <path d="M720 652 L330 505 Q720 408 1110 505z" fill="#e7d3ae"/><path d="M720 606 L500 519 L720 462 L940 519z" fill="#cfe2c0"/>
        <path d="M720 632 L20 400 M720 632 L1420 400" stroke="#fff" stroke-width="4"/>
        <ellipse cx="720" cy="528" rx="46" ry="13" fill="#e7d3ae"/><rect x="708" y="524" width="24" height="5" fill="#fff"/>
        ${base(490,516)}${base(720,456)}${base(950,516)}<path d="M706 618 h28 v7 l-14 8 l-14 -8z" fill="#fff"/></g></svg>`;
  }

  /* 전광판 시계: 한국 시간. 바뀐 숫자만 한 장 넘어가요 */
  const now=()=>kstNow().toISOString().slice(11,16);
  function tick(){
    const e=document.querySelector('.pch-clock');if(!e)return;
    const t=now(),is=e.querySelectorAll('i');
    if(is.length!==t.length){e.innerHTML=flip(t);return}
    [...t].forEach((c,k)=>{if(is[k].textContent===c)return;const n=is[k].cloneNode();n.textContent=c;n.classList.add('turn');is[k].replaceWith(n)});
  }
  setInterval(tick,1000);

  function dday(){ // 다음 개막일이 발표됐을 때만
    const s=nextSeason(),o=regOpening(s),n=o?Math.round((new Date(o)-new Date(kstToday()))/864e5):0;
    return n>0?`<span class="pch-dd">${s} 개막까지 D-${flip(n)}</span>`:'';
  }
  function pickHtml(){
    return `<div class="pch-h"><b>내 구단 고르기</b>${dataOk()?dday():''}</div>
      <div class="pch-pick">${teamOrder().filter(t=>EMBLEM[t.code]&&HOMEPAGES[t.code]).map(t=>`<button type="button" data-pick="${t.code}">${logo(t.code)}<i>${t.name}</i></button>`).join('')}</div>
      <p class="pch-note">고르면 이 전광판에 내 구단 소식 표시</p>`;
  }
  function teamHtml(c,cs){
    const t=team(c),card=`${logo(c)}<b>${t.full}</b>`;
    const up=tsData(c,String(nextSeason())).filter(o=>o.d>=kstToday()),n=up[0];
    // 비시즌 칸(캠프·스토브리그)은 휴대폰 관심 구단 칸에서 꺼내 씀. 시즌 중엔 그 칸에 없어서 저절로 빠지고 다음 경기들을 보여 줌
    const slot=document.createElement('template');slot.innerHTML=favSlotHtml(c);const q=s=>[...slot.content.querySelectorAll(s)];
    const camp=q('.fo-top .fo-box')[1],tabs=q('.fo-tabs button');
    if(tabs.length&&!q(`.fo-r[data-g="${stove}"]`).length) stove=FO_TABS[tabs.findIndex(b=>!b.disabled)]?.[0]||null;
    const moves=tabs.length&&stove?q(`.fo-r[data-g="${stove}"]`):[];
    moves.forEach(e=>e.hidden=false);
    const day=o=>`${o.d===kstToday()?'오늘':`${mdDot(o.d)} (${wd(o.d)})`}`;
    const games=up.slice(0,8).map(o=>`<a href="#/games/team/${c}">${tlogo(o.op)}<span class="tx"><b>${team(o.op)?.name||esc(o.op)}</b><small>${day(o)} ${esc(o.x.time||'')} · ${o.h?'홈':'원정'} · ${esc(o.x.stadium||'')}</small></span></a>`).join('');
    const game=`<div><small>${n?.d===kstToday()?'오늘 경기':'다음 경기'}</small>${n?`<a class="pch-g" href="#/games/team/${c}">${logo(n.op)}<b>${team(n.op)?.name||esc(n.op)}</b> <span>${day(n)} ${esc(n.x.time||'')} ${esc(n.x.stadium||'')}</span></a>`:'<b>남은 일정 발표 전</b>'}</div>`;
    return `<div class="pch-h"><div class="pch-tabs">${cs.map(x=>`<button type="button" data-team="${x}" class="${x===c?'on':''}" aria-pressed="${x===c}">${team(x).name}</button>`).join('')}<a href="#/more/fav">편집</a></div>${dday()}</div>
      <div class="pch-main"><a class="pch-team" href="#/games/team/${c}">${card}<span>전체 일정 ›</span></a>
        <div class="pch-side"><div class="pch-list mv">${moves.length?moves.map(e=>e.outerHTML).join(''):games}</div><button type="button" class="pch-more" hidden></button></div></div>
      <div class="pch-ft">${game}${camp?`<div><small>스프링캠프</small><b>${camp.querySelector('.v')?.innerHTML.replace('<br>',' ')||''}</b></div>`:''}
        ${tabs.length?`<div><small>스토브리그</small><div class="pch-st">${tabs.map((b,k)=>{const g=FO_TABS[k][0],on=stove===g;return `<button type="button" data-stove="${g}" class="${on?'on':''}" aria-pressed="${on}"${b.disabled?' disabled':''}>${b.innerHTML}</button>`}).join('')}</div></div>`:''}</div>`;
  }
  function more(b){ // 칸보다 명단이 길면 남은 수를 알려 줌
    const l=b.querySelector('.pch-list'),m=b.querySelector('.pch-more');if(!l)return;
    const mark=()=>{const end=l.scrollTop+l.clientHeight,under=[...l.children].filter(e=>e.offsetTop+e.offsetHeight/2>end),n=under.length;m.hidden=!n;m.textContent=l.querySelector('.fo-r')?`${n}명 더 ⌄`:'더 보기 ⌄'};
    l.addEventListener('scroll',mark,{passive:true});m.onclick=()=>l.scrollBy({top:l.clientHeight,behavior:'smooth'});mark();
  }
  function draw(b,turn=''){ // turn: [MOTION-01] 넘어갈 칸. 'all' 구단 바꿈, 'list' 스토브리그 명단만
    b.dataset.turn=turn;
    const cs=fav.get().teams.filter(team);
    if(cs.length&&!dataOk()) b.innerHTML=dataMsg('관심 구단');
    else if(!cs.length) b.innerHTML=pickHtml();
    else{ if(!cs.includes(sel)){sel=cs[0];stove=null}
      b.style.setProperty('--tc',team(sel).color);b.innerHTML=teamHtml(sel,cs) }
    b.insertAdjacentHTML('afterbegin',`<div class="pch-clock" role="img" aria-label="현재 시각 (한국 시간)">${flip(now())}</div>`);
    more(b);
  }
  function onClick(e){
    const b=e.target.closest('button');if(!b)return;const box=e.currentTarget,d=b.dataset;
    if(d.pick){fav.toggle('teams',d.pick);sel=d.pick;const y=scrollY;route();scrollTo(0,y)} // 순위표의 관심 구단 표시도 같이 바뀌게 전체를 다시 그림
    else if(d.team){const same=d.team===sel;sel=d.team;stove=null;draw(box,same?'':'all')}
    else if(d.stove){stove=d.stove;draw(box,'list')}
  }

  PC_PAGES['home']=()=>{
    home();                                   // 휴대폰 홈을 먼저 그리고
    const S={};let k='';                      // 제목(h2)마다 묶어서
    for(const e of [...$view.children]){if(e.tagName==='H2')k=e.id;(S[k]??=[]).push(e)}
    document.body.classList.add('pc');
    const board=mk('pch-board'), sc=mk('pch-scene');
    sc.innerHTML=scene();sc.append(board);
    $view.replaceChildren(sc,mk('pch-wrap',S['sec-news'],S['sec-lab'],            // PC 배치로 옮겨 담음
      mk('pch-cols'+(S['sec-fa']?'':' two'),mk('pch-col',S['sec-standings']),S['sec-fa']&&mk('pch-col',S['sec-fa']),mk('pch-col',S['sec-links']))));
    board.addEventListener('click',onClick);draw(board);
  };
})();
