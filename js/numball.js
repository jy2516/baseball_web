/* [PLAY-05] 숫자야구: 서로 다른 숫자 3개(1~9)를 9회 안에 맞히는 게임. 게임 탭의 #g-num 안에 카드 한 장
 * - '이닝교체'를 누를 때마다 전광판 한 회가 채워짐. S = 숫자와 자리 모두 맞음, B = 숫자만 맞음, 둘 다 0이면 아웃
 * - 끝나면 바로 새 숫자로 계속할 수 있음 (무작위, 직전 정답은 빼고 뽑음)
 * - 하던 판은 다른 탭에 다녀와도 그대로, 새로고침하면 새 판. 최고 기록(가장 빨리 잡은 회)만 이 브라우저에 저장('nb-best') */
(function(){
  const INN=9;
  // 픽셀 숫자(5×7칸): 줄마다 왼쪽부터 켜진 칸. 글꼴을 따로 받지 않고 직접 그림
  const DOT={0:'01110 10001 10011 10101 11001 10001 01110',1:'00100 01100 00100 00100 00100 00100 01110',2:'01110 10001 00001 00110 01000 10000 11111',3:'01110 10001 00001 00110 00001 10001 01110',4:'00010 00110 01010 10010 11111 00010 00010',5:'11111 10000 11110 00001 00001 10001 01110',6:'01110 10000 10000 11110 10001 10001 01110',7:'11111 00001 00010 00100 01000 01000 01000',8:'01110 10001 10001 01110 10001 10001 01110',9:'01110 10001 10001 01111 00001 00001 01110','←':'00000 00100 01000 11111 01000 00100 00000',S:'01111 10000 10000 01110 00001 00001 11110',B:'11110 10001 10001 11110 10001 10001 11110'};
  const px=c=>c in DOT?`<svg class="px" viewBox="0 0 5 7" aria-hidden="true"><path d="${DOT[c].split(' ').map((r,y)=>[...r].map((v,x)=>v==='1'?`M${x} ${y}h1v1h-1z`:'').join('')).join('')}"/></svg><span class="px-t">${c}</span>`:'';
  let answer='', log=[], cur='', over=false; // log: [{n:'371', s:1, b:1}]
  const best={get(){try{return +localStorage.getItem('nb-best')||0}catch(e){return 0}},
    save(n){const b=this.get();if(!b||n<b)try{localStorage.setItem('nb-best',n)}catch(e){}}};
  function fresh(){
    const old=answer;
    do{const d=[1,2,3,4,5,6,7,8,9];answer='';while(answer.length<3)answer+=d.splice(Math.floor(Math.random()*d.length),1)[0]}while(answer===old);
    log=[];cur='';over=false;
  }
  function score(n){let s=0,b=0;[...n].forEach((d,i)=>{if(answer[i]===d)s++;else if(answer.includes(d))b++});return{n,s,b}}

  function mount(){
    const at=document.getElementById('g-num');
    if(!at||at.firstChild)return;
    if(!answer)fresh();
    at.innerHTML=`<h2>숫자야구</h2>
      <div class="card nb"><div class="nb-bd"><table aria-label="숫자야구 전광판"></table><p class="nb-msg" aria-live="polite"></p></div>
      <div class="nb-keys">${[1,2,3,4,5,6,7,8,9].map(d=>`<button type="button" class="nb-k" data-d="${d}">${px(d)}</button>`).join('')}<button type="button" class="nb-k" data-del aria-label="지우기">${px('←')}</button>
        <button type="button" class="g-btn fill nb-go"></button></div>
      <p class="nb-rule"><b>S</b> 숫자와 자리 모두 맞음 · <b>B</b> 숫자만 맞음<br><span class="nb-best"></span></p></div>`;
    const $=q=>at.querySelector(q),msg=$('.nb-msg'),go=$('.nb-go');
    function draw(){
      const now=over?-1:log.length, col=i=>i===now?' now':'', cols=[...Array(INN).keys()];
      const digit=(i,k)=>log[i]?px(log[i].n[k]):i===now?px(cur[k])||(k===cur.length?'<i class="cur"></i>':''):'';
      const cell=(i,k)=>log[i]?`<td class="${log[i][k]?'hit':'zero'}">${px(log[i][k])}</td>`:`<td class="${col(i)}"></td>`;
      $('table').innerHTML=`<thead><tr><th></th>${cols.map(i=>`<th scope="col" class="${col(i)}">${i+1}</th>`).join('')}</tr></thead><tbody>
        ${[0,1,2].map(k=>`<tr><th></th>${cols.map(i=>`<td class="${col(i)}${log[i]?.s===3?' won':''}">${digit(i,k)}</td>`).join('')}</tr>`).join('')}
        <tr class="s"><th scope="row">${px('S')}</th>${cols.map(i=>cell(i,'s')).join('')}</tr><tr class="b"><th scope="row">${px('B')}</th>${cols.map(i=>cell(i,'b')).join('')}</tr></tbody>`;
      const last=log.at(-1),n=log.length;
      msg.textContent=!last?'숫자 3개 고르기':last.s===3?`${n}회에 삼진! 정답 ${answer}`:over?`경기 끝 · 정답 ${answer}`:
        `${n}회 · `+(last.s||last.b?[last.s&&`${last.s}스트라이크`,last.b&&`${last.b}볼`].filter(Boolean).join(' '):'아웃! 셋 다 없는 숫자');
      const out=log.filter(l=>!l.s&&!l.b).map(l=>l.n).join(''); // 아웃으로 없는 게 확실해진 숫자
      at.querySelectorAll('[data-d]').forEach(b=>{b.setAttribute('aria-pressed',cur.includes(b.dataset.d));b.classList.toggle('no',out.includes(b.dataset.d)&&!cur.includes(b.dataset.d))});
      go.textContent=over?'새 숫자로 다시 하기':'이닝교체';go.setAttribute('aria-disabled',!over&&cur.length<3);
      $('.nb-best').textContent=best.get()?`최고 기록 ${best.get()}회 삼진`:`${INN}회 안에 맞히면 삼진`;
    }
    function put(d){if(over)return;cur=cur.includes(d)?cur.replace(d,''):cur.length<3?cur+d:cur;draw()} // 고른 숫자를 다시 누르면 빠짐
    function del(){if(!over){cur=cur.slice(0,-1);draw()}}
    function pitch(){
      if(over){fresh();return draw()}
      if(cur.length<3)return;
      const r=score(cur);log.push(r);cur='';
      if(r.s===3){over=true;best.save(log.length)}else if(log.length>=INN)over=true;
      draw();
    }
    at.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;b.dataset.d?put(b.dataset.d):'del' in b.dataset?del():pitch()});
    // PC 자판: 이 카드를 누른 뒤에는 숫자, 지우기, 엔터로도
    const card=$('.nb');card.tabIndex=-1;card.style.outline='none';
    card.addEventListener('keydown',e=>{
      if(e.ctrlKey||e.metaKey||e.altKey)return;
      if(/^[1-9]$/.test(e.key))put(e.key);else if(e.key==='Backspace')del();
      else if(e.key==='Enter'&&!e.repeat&&(over||cur.length===3))pitch();else return;
      e.preventDefault();
    });
    draw();
  }
  window.mountNumball=mount;
  mount(); // 게임 탭 주소로 바로 들어오면 이 파일보다 화면이 먼저 그려져 있음
})();
