const Board=(()=>{
  let sel=null, stove=null, park=null;
  const logo=(c,big)=>jersey(c,'',big);
  const wd=d=>'일월화수목금토'[new Date(d+'T00:00:00Z').getUTCDay()];
  const flip=v=>`<span class="pch-flip">${[...String(v)].map(c=>`<i${/\d/.test(c)?'':' class="dot"'}>${c}</i>`).join('')}</span>`;

  const now=()=>kstNow().toISOString().slice(11,16);
  function tick(){
    const e=document.querySelector('.pch-clock');if(!e)return;
    const t=now(),is=e.querySelectorAll('i');
    if(is.length!==t.length){e.innerHTML=flip(t);return}
    [...t].forEach((c,k)=>{if(is[k].textContent===c)return;const n=is[k].cloneNode();n.textContent=c;n.classList.add('turn');is[k].replaceWith(n)});
  }
  setInterval(tick,1000);

  function dday(){
    const s=nextSeason(),o=regOpening(s),n=o?Math.round((new Date(o)-new Date(kstToday()))/864e5):0;
    return n>0?`<span class="pch-dd">${s} 개막까지 D-${flip(n)}</span>`:'';
  }
  function pickHtml(){
    return `<div class="pch-h"><b>내 구단 고르기</b>${dataOk()?dday():''}</div>
      <div class="pch-pick">${teamOrder().filter(t=>HOMEPAGES[t.code]).map(t=>`<button type="button" data-pick="${t.code}">${logo(t.code,true)}<i>${t.name}</i></button>`).join('')}</div>
      <p class="pch-note">고르면 이 전광판에 내 구단 소식 표시</p>`;
  }
  function teamHtml(c,cs,pc){
    const t=team(c),card=`${logo(c,true)}<b>${t.full}</b>`;
    const up=tsData(c,String(nextSeason())).filter(o=>o.d>=kstToday()),n=up[0];
    const slot=document.createElement('template');slot.innerHTML=favSlotHtml(c);const q=s=>[...slot.content.querySelectorAll(s)];
    const camp=q('.fo-top .fo-box')[1],tabs=q('.fo-tabs button');
    if(tabs.length&&!q(`.fo-r[data-g="${stove}"]`).length) stove=FO_TABS[tabs.findIndex(b=>!b.disabled)]?.[0]||null;
    const moves=tabs.length&&stove?q(`.fo-r[data-g="${stove}"]`):[];
    moves.forEach(e=>e.hidden=false);
    const day=o=>`${o.d===kstToday()?'오늘':`${mdDot(o.d)} (${wd(o.d)})`}`;
    const games=up.slice(0,8).map(o=>`<a href="#/games/team/${c}">${tlogo(o.op)}<span class="tx"><b>${team(o.op)?.name||esc(o.op)}</b><small>${day(o)} ${esc(o.x.time||'')} · ${o.h?'홈':'원정'} · ${esc(o.x.stadium||'')}</small></span></a>`).join('');
    const game=`<div><small>${n?.d===kstToday()?'오늘 경기':'다음 경기'}</small>${n?`<a class="pch-g" href="#/games/team/${c}">${logo(n.op)}<b>${team(n.op)?.name||esc(n.op)}</b> <span>${day(n)} ${esc(n.x.time||'')} ${esc(n.x.stadium||'')}</span></a>`:'<b>남은 일정 발표 전</b>'}</div>`;
    const place=camp?.querySelector('.v')?.innerHTML.replace('<br>',' ')||'';
    const st=tabs.length?`<div class="pch-st">${tabs.map((b,k)=>{const g=FO_TABS[k][0],on=stove===g;return `<button type="button" data-stove="${g}" class="${on?'on':''}" aria-pressed="${on}"${b.disabled?' disabled':''}>${b.innerHTML}</button>`}).join('')}</div>`:'';
    return `<div class="pch-h"><div class="pch-tabs">${cs.map(x=>`<button type="button" data-team="${x}" class="${x===c?'on':''}" aria-pressed="${x===c}">${team(x).name}</button>`).join('')}<a href="#/more/fav">편집</a></div>${dday()}</div>
      <div class="pch-main"><a class="pch-team" href="#/games/team/${c}">${card}<span>전체 일정 ›</span></a>
        ${st&&!pc?`<div class="pch-sl"><small>스토브리그<i>${q('.fo-h span')[0]?.textContent||''}</i></small>${st}</div>`:''}<div class="pch-side"><div class="pch-list mv">${moves.length?moves.map(e=>e.outerHTML).join(''):games}</div><button type="button" class="pch-more" hidden></button></div></div>
      <div class="pch-ft">${game}${camp?`<div><small>스프링캠프</small><b>${place}</b>${pc?'':`<span>${camp.querySelector('small')?.innerHTML||''}</span>`}</div>`:''}
        ${st&&pc?`<div><small>스토브리그</small>${st}</div>`:''}</div>`;
  }
  function more(b){
    const l=b.querySelector('.pch-list'),m=b.querySelector('.pch-more');if(!l)return;
    const mark=()=>{const end=l.scrollTop+l.clientHeight,under=[...l.children].filter(e=>e.offsetTop+e.offsetHeight/2>end),n=under.length;m.hidden=!n;m.textContent=l.querySelector('.fo-r')?`${n}명 더 ⌄`:'더 보기 ⌄'};
    l.addEventListener('scroll',mark,{passive:true});m.onclick=()=>l.scrollBy({top:l.clientHeight,behavior:'smooth'});mark();
  }
  function draw(b,turn=''){
    b.dataset.turn=turn;
    const cs=fav.get().teams.filter(team);
    if(cs.length&&!dataOk()) b.innerHTML=dataMsg('관심 구단');
    else if(!cs.length) b.innerHTML=pickHtml();
    else{ if(!cs.includes(sel)){sel=cs[0];stove=null}
      b.style.setProperty('--tc',team(sel).color);b.innerHTML=teamHtml(sel,cs,document.body.classList.contains('pc')) }
    b.insertAdjacentHTML('afterbegin',`<div class="pch-clock" role="img" aria-label="현재 시각 (한국 시간)">${flip(now())}</div>`);
    more(b);park?.team(cs.length?sel:null);
  }
  function onClick(e){
    const b=e.target.closest('button');if(!b)return;const box=e.currentTarget,d=b.dataset;
    if(d.pick){fav.toggle('teams',d.pick);sel=d.pick;const y=scrollY;route();scrollTo(0,y)}
    else if(d.team){const same=d.team===sel;sel=d.team;stove=null;draw(box,same?'':'all')}
    else if(d.stove){stove=d.stove;draw(box,'list')}
  }

  function mount(box){
    const board=document.createElement('div');board.className='pch-board';
    box.replaceChildren(board);
    board.addEventListener('click',onClick);park=null;draw(board);
    park=Ballpark.mount(box,board,fav.get().teams.some(team)?sel:null);
  }
  return{mount};
})();
