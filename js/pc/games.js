/* 휴대폰 화면이 그린 칸을 옮겨 씀 → 그쪽을 고치면 PC도 같이 바뀜 */
(()=>{
  let month=null, club=null, view=null, seen=null;
  const POHANG={n:'포항',full:'포항야구장',at:[36.0081,129.3592],o:[262,140]}; // 삼성 제2구장. 좌표는 scraper/weather.py와 같은 값
  const PARKS=[...PARK_INFO,POHANG];
  const WX_AT={문학:[42,96],고척:[62,42],잠실:[190,56],수원:[216,123],대전:[100,206],대구:[260,188],광주:[62,284],창원:[176,312],사직:[262,307]};
  const wday=d=>'일월화수목금토'[new Date(d+'T00:00:00Z').getUTCDay()];
  const mine=()=>fav.get().teams.filter(team);
  const isMine=g=>mine().includes(g.home)||mine().includes(g.away);
  const name=c=>team(c)?.name||c;
  const logo=(c,big)=>jersey(c,'',big);
  const mid=g=>g.time||'';
  const parkFull=(n,d)=>(PARK_CHANGE.find(p=>p.n===n&&+d.slice(0,4)>=p.y)||PARKS.find(p=>p.n===n))?.full||n||'';
  const months=()=>[...new Set(Object.keys(REAL.schedule.games).filter(d=>gamesOn(d).length).map(d=>d.slice(0,7)))].sort();

  const mapBox=(lines,pins,note='')=>`<div class="pcg-map"><img class="bg" src="assets/korea-map.svg" alt=""><svg viewBox="0 0 300 439" aria-hidden="true">${lines}</svg>${pins}${note?`<p class="pcg-note">${note}</p>`:''}</div>`;
  const pin=(p,o)=>{const [x,y]=pkXY(p.at);return `<line x1="${x}" y1="${y}" x2="${o[0]}" y2="${o[1]}" stroke="#12224A" stroke-width=".8"/><circle cx="${x}" cy="${y}" r="3.2" fill="#D7263D"/>`};
  const at=o=>`left:${o[0]/3}%;top:${o[1]/4.39}%`;
  function gameMap(gs){
    let lines='',pins='';
    for(const p of PARKS){
      const here=gs.filter(g=>g.stadium===p.n);
      if(!here.length){if(p!==POHANG){const [x,y]=pkXY(p.at);lines+=`<circle cx="${x}" cy="${y}" r="2" fill="#b9bfbd"/>`}continue}
      lines+=pin(p,p.o);
      const g=here[0];
      pins+=`<div class="pcg-pin${here.some(isMine)?' me':''}" data-s="${p.n}" style="${at(p.o)}"><span>${logo(g.away)}${logo(g.home)}</span><b>${esc(p.n)} ${here.map(x=>esc(mid(x))).join(' · ')}</b></div>`;
    }
    return mapBox(lines,pins);
  }
  function wxMap(){
    const t=document.createElement('div');t.innerHTML=wxCardHtml();
    let lines='',pins='';
    for(const r of t.querySelectorAll('.wx-row')){
      const s=c=>r.querySelector(c)?.textContent.trim()||'',n=s('.pk'),p=PARKS.find(x=>x.n===n),o=WX_AT[n];if(!p||!o)continue;
      lines+=pin(p,o);
      pins+=`<div class="pcg-w" data-s="${n}" style="${at(o)}"><b>${r.querySelector('.pk').innerHTML}</b>${r.querySelector('.wx-dome')?'<span class="d">돔 구장</span>':`<span title="${r.querySelector('.ic').title}"><i>${s('.ic')}</i>${s('.t')}</span><small>강수 ${s('.r')}<br>${s('.w')}m/s</small>`}</div>`;
    }
    return mapBox(lines,pins,pins?t.querySelector('.note')?.textContent:WX===null?'날씨 불러오는 중…':'날씨 불러오지 못함');
  }
  function list(gs){
    if(!gs.length) return '<p class="muted">경기 없는 날</p>';
    let wx=false;
    const rows=[...gs].sort((a,b)=>isMine(b)-isMine(a)).map(g=>{
      const f=mine().find(c=>c===g.home||c===g.away),w=gameWx(g,schedDate);if(w)wx=true;
      const side=(c,t)=>`<div class="t">${logo(c,true)}<b>${esc(name(c))}</b><small>${t}</small></div>`;
      return `<div class="pcg-g${f?' me':''}" data-s="${esc(g.stadium||'')}"${f?` style="--c:${team(f).color}"`:''}>${side(g.away,'원정')}<div class="m"><b>${esc(mid(g))}</b><small>${esc(parkFull(g.stadium,schedDate))}</small>${w}</div>${side(g.home,'홈')}</div>`}).join('');
    return rows+(wx?'<p class="gwx-note">경기 시작 시각 날씨 · 기상청 단기예보</p>':'');
  }
  function plainCal(){
    const [Y,M]=month.split('-').map(Number),first=new Date(Date.UTC(Y,M-1,1)).getUTCDay(),last=new Date(Date.UTC(Y,M,0)).getUTCDate();
    const cell=n=>{const d=`${month}-${String(n).padStart(2,'0')}`,k=gamesOn(d).length,c=`ts-c${d===kstToday()?' td':''}${d===schedDate?' sel':''}`;
      return k?`<button type="button" class="${c} a" data-d="${d}"><i>${n}</i><small class="n">${k}경기</small></button>`:`<div class="${c}"><i>${n}</i></div>`};
    return `<div class="ts-nav"><button aria-label="이전 달">‹</button><b>${Y}년 ${M}월</b><button aria-label="다음 달">›</button></div><div class="ts-ms">날짜별 경기 수</div>
      <div class="ts-g">${[...'일월화수목금토'].map((w,k)=>`<span class="w${k===0?' su':k===6?' sa':''}">${w}</span>`).join('')}${'<div class="ts-c e"></div>'.repeat(first)}${Array.from({length:last},(_,k)=>cell(k+1)).join('')}</div>`;
  }
  function drawCal(){
    const box=document.getElementById('ts-cal');
    if(club&&tsData(club,month.slice(0,4)).some(o=>o.d.startsWith(month))){Object.assign(TS,{c:club,y:month.slice(0,4),sel:schedDate,m:month});tsDraw()}
    else box.innerHTML=plainCal();
    const ms=months(),i=ms.indexOf(month),nav=box.querySelectorAll('.ts-nav button');
    [ms[i-1],ms[i+1]].forEach((m,k)=>{nav[k].removeAttribute('onclick');nav[k].disabled=!m;if(m)nav[k].dataset.m=m});
    box.querySelectorAll('.ts-c[onclick]').forEach(b=>{b.dataset.d=b.getAttribute('onclick').match(/\d{4}-\d\d-\d\d/)[0];b.removeAttribute('onclick')});
  }
  function draw(top,dir=0,pins=false){
    top.style.setProperty('--dir',dir);top.classList.toggle('mv-l',!!dir);top.classList.toggle('mv-p',pins);
    const my=mine(),gs=gamesOn(schedDate),[,M,D]=schedDate.split('-').map(Number),w=view==='w';
    if(!my.includes(club)) club=my[0];
    seen=schedDate;
    const prev=findGameDay(schedDate,-1,false),next=findGameDay(schedDate,1,false);
    top.innerHTML=`<section class="mp"><div class="pcg-day"><b>${w?'구장 날씨 <span>지금</span>':`${M}월 ${D}일 <span>${wday(schedDate)}요일</span>`}</b>
        <div class="pcg-sw"><button data-v="g" class="${w?'':'on'}" aria-pressed="${!w}">경기 (${gs.length})</button><button data-v="w" class="${w?'on':''}" aria-pressed="${w}">날씨</button></div></div>${w?wxMap():gameMap(gs)}</section>
      <section class="ls"><div class="pcg-nav"><button data-d="${prev||''}"${prev?'':' disabled'}>‹ 이전 경기일</button><b>${M}월 ${D}일 ${wday(schedDate)}요일</b><button data-d="${next||''}"${next?'':' disabled'}>다음 경기일 ›</button></div>${list(gs)}</section>
      <section class="cl">${my.length>1?`<div class="pcg-tt">${my.map(c=>`<button data-c="${c}" class="${c===club?'on':''}" aria-pressed="${c===club}">${name(c)}</button>`).join('')}</div>`:''}<div id="ts-cal"${club?` style="--team:${team(club).color}"`:''}></div></section>`;
    drawCal();
  }
  PC_PAGES['games']=()=>{
    games();
    if(!dataOk()) return false;
    const kids=[...$view.children],cut=t=>{const i=kids.findIndex(e=>e.tagName==='H2'&&e.textContent.includes(t));if(i<0)return[];
      let j=i+1;while(j<kids.length&&kids[j].tagName!=='H2')j++;return kids.slice(i,j)};
    const el=(c,...k)=>{const e=document.createElement('div');e.className=c;e.append(...k);return e};
    const top=el('pcg-top'),wrap=el('pch-wrap pcg',top,document.getElementById('sched').nextElementSibling,el('pcg-bt',el('',...cut('주요 경기'))));
    document.body.classList.add('pc');
    if(schedDate!==seen) month=schedDate.slice(0,7);
    if(!view) view=(new Date(schedDate)-new Date(kstToday()))/864e5>3?'w':'g';
    $view.replaceChildren(wrap);draw(top);
    top.onclick=e=>{
      const {v,c,m,d}=e.target.closest('button')?.dataset||{},d0=schedDate,v0=view;
      if(v) view=v; else if(c) club=c; else if(m) month=m; else if(d){schedDate=d;month=d.slice(0,7);view='g'} else return;
      draw(top,Math.sign(new Date(schedDate)-new Date(d0)),schedDate!==d0||view!==v0);
    };
    top.onmouseover=e=>{const s=e.target.closest('[data-s]')?.dataset.s;top.querySelectorAll('[data-s]').forEach(x=>x.classList.toggle('hot',x.dataset.s===s))};
  };
})();
