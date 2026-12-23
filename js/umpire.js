/* [PLAY-04] 스트라이크? 볼?: 심판이 되어 공 10개를 판정하는 게임. 게임 탭의 #g-ump 안에 카드 한 장
 * - 존 크기는 플레이북 '내 키로 보는 스트라이크존'과 같은 값(js/app.js ABS_ZONE), 타자 키 175cm 기준.
 *   실제 ABS는 홈플레이트 중간면과 끝면 두 곳을 보지만, 게임은 한 면으로 단순하게 함
 * - 타자도 플레이북과 같은 그림(js/app.js batterParts)을 3칸짜리 픽셀로 옮긴 것. 무릎·허리 높이가 존과 맞게 같은 비율로 세움
 * - 심판 마스크를 쓴 시야: 가장자리는 가죽 패드, 존 위아래로 쇠창살(mask). 공과 존은 가리지 않음
 * - 공이 존에 조금이라도 걸치면 스트라이크 (공식야구규칙의 스트라이크 정의)
 * - 존 네모는 공을 던지는 순간 사라지고, 판정하면 공 자리와 함께 다시 나옴
 * - 뒤로 갈수록 경계에 가까운 공(LEVELS). 공이 지나가고 2.5초 안에 판정하지 않으면 틀린 것으로 셈
 * - 공은 실제보다 느리게 날아옴(0.7~0.95초). 그래서 구속은 보여 주지 않음 */
(function(){
  const N=10, R=3.65, WAIT=2500, SHOW=1500; // 공 개수, 공 반지름(cm), 판정 시간·결과 보여 주는 시간(ms)
  const LEVELS=[[6,13],[6,13],[5,11],[4,8],[4,8],[3,6],[3,5],[2,4],[1.5,3],[1.5,2.5]]; // 공마다 존 경계와의 거리(cm) 범위
  // bx·by: 휘는 정도(cm). 오른손 투수를 포수 뒤에서 본 방향(+는 오른쪽, 아래가 -)
  const PITCHES=[{n:'직구',bx:-8,by:-12,ms:700},{n:'투심',bx:-34,by:-30,ms:730},{n:'슬라이더',bx:42,by:-34,ms:800},{n:'커브',bx:26,by:-105,ms:950},{n:'포크',bx:-6,by:-72,ms:820}];
  const best=GameKit.best('um-best'), rnd=(a,b)=>a+Math.random()*(b-a), any=l=>l[Math.floor(Math.random()*l.length)];
  const zone=()=>({hw:ABS_ZONE.w/2,top:175*ABS_ZONE.top,bot:175*ABS_ZONE.bot});
  // 공 겉면에서 존까지 거리(cm). 0보다 작으면 존에 걸침
  function gap(x,y){const z=zone(),dx=Math.max(Math.abs(x)-z.hw,0),dy=Math.max(z.bot-y,y-z.top,0);
    return(dx||dy?Math.hypot(dx,dy):-Math.min(z.hw-Math.abs(x),y-z.bot,z.top-y))-R}
  function pickPitch(i){
    const z=zone(),strike=Math.random()<.5,m=rnd(...LEVELS[i]),out=(strike?-m:m)+R; // out: 공 중심이 경계 밖으로 나간 거리
    const side=any(['l','r','t','b']),along=side==='l'||side==='r'?rnd(z.bot+8,z.top-8):rnd(-z.hw+8,z.hw-8);
    const [x,y]=side==='l'?[-z.hw-out,along]:side==='r'?[z.hw+out,along]:side==='t'?[along,z.top+out]:[along,z.bot-out];
    return{...any(PITCHES),x,y,strike:gap(x,y)<0,gap:gap(x,y)};
  }
  const RANK=[[10,'인간 ABS'],[8,'명심판'],[6,'주심 데뷔'],[4,'견습 심판'],[0,'비디오 판독 요청 쇄도']];

  function mount(){
    const at=document.getElementById('g-ump');
    if(!at||at.firstChild)return;
    const bestTx=()=>best.get()?`최고 기록 ${best.get()}개`:'아직 기록 없음';
    at.innerHTML=`<h2>스트라이크? 볼?</h2>
      <div class="card mg"><div class="mg-stage"><canvas class="mg-cv um-cv" role="img" aria-label="심판 게임. 날아온 공이 스트라이크인지 볼인지 판정하기"></canvas><button type="button" class="mg-go">게임 시작</button></div>
      <div class="um-calls"><button type="button" class="g-btn fill" data-call="1" aria-disabled="true">스트라이크</button><button type="button" class="g-btn" data-call="0" aria-disabled="true">볼</button></div>
      <div class="mg-bar"><span class="muted um-best">${bestTx()}</span><span class="muted">타자 키 175cm 기준</span></div></div>`;
    const cv=at.querySelector('canvas'),btn=at.querySelector('.mg-go'),calls=[...at.querySelectorAll('[data-call]')];
    const ctx=cv.getContext('2d'),dpr=Math.min(window.devicePixelRatio||1,3),H=360;
    const S={mode:'idle',i:0,log:[],p:null,call:null,at:0,next:0,last:0,raf:0,on:false}; // mode: idle, pitch(던지는 중), judge(판정 기다림), show(결과), over
    let Wd=0,cw=0;
    function size(){cw=cv.clientWidth||330;const k=Math.max(1,cw/420);Wd=cw/k;cv.width=cw*dpr;cv.height=H*k*dpr;cv.style.height=H*k+'px';ctx.setTransform(dpr*k,0,0,dpr*k,0,0);ctx.imageSmoothingEnabled=false}
    // 포수 뒤에서 본 원근: 홈플레이트에서 1cm = K칸, 눈높이 100cm, 눈에서 홈플레이트까지 240cm. z는 홈플레이트에서 투수 쪽으로 cm
    const K=1.6, G=345, EYE=100, CAM=240, sc=z=>K*CAM/(CAM+z), CX=()=>Math.round(Math.max(Wd/2,206)), px=(x,y,z=0)=>[CX()+x*sc(z),G-EYE*K+(EYE-y)*sc(z)]; // CX: 좁은 화면에서도 타자가 잘리지 않는 존 가운데 자리
    const man=(()=>{ // 타자: 1/3 크기로 그려 반투명을 없앤 뒤 3배로 키워 씀
      const U=3,c=document.createElement('canvas'),g=c.getContext('2d',{willReadFrequently:true});c.width=80;c.height=120;
      g.setTransform(K/U,0,0,K/U,70,115);g.lineCap=g.lineJoin='round';
      for(const p of batterParts(175,(X,Y,Z)=>[X+(Z-20)*.62,-Y-(Z-20)*.38])){const d=new Path2D(p.d),line=p.k==='pbz-helm-line';
        g.fillStyle=g.strokeStyle=line?'#fff':'#12224A';if(p.w){g.lineWidth=line?2:p.w;g.stroke(d)}else g.fill(d)}
      const im=g.getImageData(0,0,80,120),a=im.data;
      for(let i=0;i<a.length;i+=4){const w=a[i]>120;[a[i],a[i+1],a[i+2],a[i+3]]=[w?255:18,w?255:34,w?255:74,a[i+3]>110?255:0]}
      g.putImageData(im,0,0);return{c,U};
    })();
    const batter=()=>ctx.drawImage(man.c,CX()-70*man.U,G-115*man.U,80*man.U,120*man.U);
    const txt=(...a)=>GameKit.text(ctx,...a);

    function next(now){S.p=pickPitch(S.i);S.call=null;S.at=now+rnd(700,1200);S.mode='pitch';ready(false)}
    function ready(on){if(S.on!==on)calls.forEach(b=>b.setAttribute('aria-disabled',!on));S.on=on}
    function call(v){ // 공이 오는 중에 누르면 지나가는 순간에 판정
      if(S.mode==='pitch'&&performance.now()>=S.at&&S.call===null){S.call=v;ready(false)}
      else if(S.mode==='judge'){S.call=v;settle(performance.now())}
    }
    function settle(now){
      const ok=S.call!==null&&!!S.call===S.p.strike;S.log.push({x:S.p.x,y:S.p.y,strike:S.p.strike,ok});
      S.ok=ok;S.shown=now;S.mode='show';S.next=now+SHOW;ready(false);
    }
    function finish(){S.mode='over';const n=S.log.filter(l=>l.ok).length;best.save(n);at.querySelector('.um-best').textContent=bestTx();btn.textContent='다시 하기';btn.hidden=false}
    btn.addEventListener('click',()=>{S.i=0;S.log=[];btn.hidden=true;const now=performance.now();S.last=now;next(now);cancelAnimationFrame(S.raf);S.raf=requestAnimationFrame(tick)});
    calls.forEach(b=>b.addEventListener('click',()=>call(+b.dataset.call)));

    function tick(){
      if(!cv.isConnected)return;
      const now=performance.now(),lag=now-S.last;S.last=now;
      if(lag>400){S.at+=lag;S.next+=lag;S.shown+=lag} // 다른 창을 보고 온 동안은 멈춰 있던 것으로
      if(cv.clientWidth&&cv.clientWidth!==cw)size();
      const end=S.at+(S.p?S.p.ms:0);
      if(S.mode==='pitch'&&now>=S.at&&S.call===null)ready(true); // 공을 던진 뒤부터 누를 수 있음
      if(S.mode==='pitch'&&now>=end){if(S.call!==null)settle(now);else S.mode='judge'}
      else if(S.mode==='judge'&&now>end+WAIT)settle(now);
      else if(S.mode==='show'&&now>=S.next){S.i++;S.i<N?next(now):finish()}
      draw(now);if(S.mode!=='idle'&&S.mode!=='over')S.raf=requestAnimationFrame(tick);
    }

    // 픽셀 그림: # 칸만 칠함
    const MAN=['..###..','..###..','...#...','.#####.','#..#..#','...#...','..#.#..','.#...#.','#.....#'], WIND=['#.###..','#.###..','.#.#...','..####.','...#..#','...#...','..#.#..','.#...#.','#.....#'];
    const pix=(rows,x,y,u)=>rows.forEach((r,j)=>{ctx.fillStyle='#f4f4f4';for(let i=0;i<r.length;i++)if(r[i]==='#'){ctx.fillRect(Math.round(x)+i*u,Math.round(y)+j*u,u,u)}});
    function box(){const z=zone(),[x0,y0]=px(-z.hw,z.top),[x1,y1]=px(z.hw,z.bot);ctx.fillStyle='rgba(255,255,255,.1)';ctx.fillRect(x0,y0,x1-x0,y1-y0);ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.strokeRect(x0,y0,x1-x0,y1-y0)}

    // 심판 마스크: 3칸짜리 픽셀로 한 번만 그려 두고 화면 크기가 바뀔 때만 다시 그림
    let maskImg=null;
    function mask(){
      if(maskImg?.wd!==Wd){
        const U=3,w=Math.ceil(Wd/U),h=H/U,cx=CX()/U,c=document.createElement('canvas'),g=c.getContext('2d');c.width=w;c.height=h;
        const dot=(x,y,a,b,col)=>{g.fillStyle=col;g.fillRect(Math.round(x),Math.round(y),a,b)};
        const across=(y,bend)=>{for(let x=0;x<w;x++){const v=y+bend*((x-cx)/(w/2))**2;dot(x,v,1,4,'#20242f');dot(x,v,1,1,'#6b7489')}};
        const down=(x,bend,y0,y1)=>{for(let y=y0;y<y1;y++){const v=x+bend*((y-h/2)/(h/2))**2;dot(v,y,3,1,'#20242f');dot(v,y,1,1,'#6b7489')}};
        down(cx-17,3,0,h*.33);down(cx+15,-3,0,h*.33);down(cx-17,-3,h*.86,h);down(cx+15,3,h*.86,h);across(h*.33,5);across(h*.85,-4);
        const open=(x,y,m)=>Math.abs((x-w/2)/(w*.475+m))**3.4+Math.abs((y-h*.54)/(h*.45+m))**3.4<1; // 가죽 패드 가운데의 트인 자리
        for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(!open(x,y,0))dot(x,y,1,1,open(x,y,3)?'#3a2a22':open(x,y,6)&&(x+y)%6<1?'#8a6a50':'#17110f'); // 테두리, 바느질, 가죽
        maskImg={c,wd:Wd,w:w*U};
      }
      ctx.drawImage(maskImg.c,0,0,maskImg.w,H);
    }

    function draw(now){
      ctx.clearRect(0,0,Wd,H);
      const hz=G-EYE*K,grass=px(0,0,1100)[1];
      ctx.fillStyle='#bfe0ee';ctx.fillRect(0,0,Wd,hz);ctx.fillStyle='#6fae84';ctx.fillRect(0,hz-48,Wd,H);ctx.fillStyle='#4a8a59';ctx.fillRect(0,hz-26,Wd,H); // 하늘, 담장, 잔디
      ctx.fillStyle='rgba(255,255,255,.06)';for(let x=0;x<Wd;x+=36)ctx.fillRect(x,hz-26,18,grass-hz+26);
      ctx.fillStyle='#c49766';ctx.fillRect(0,grass,Wd,H-grass);
      const [mx,my]=px(0,0,1844);ctx.beginPath();ctx.ellipse(mx,my,28,5,0,0,7);ctx.fill();
      const winding=S.mode==='pitch'&&now<S.at;
      pix(winding&&S.at-now<450?WIND:MAN,mx-10,my-28,3);
      // 홈플레이트: 앞면 43.18cm, 뒤 꼭짓점이 심판 쪽
      const pl=[[-21.59,43],[21.59,43],[21.59,21.6],[0,0],[-21.59,21.6]].map(([x,z])=>px(x,0,z));
      ctx.fillStyle='#fff';ctx.beginPath();pl.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fill();

      batter();
      if(S.mode==='idle'||winding||S.mode==='show')box();
      if(S.mode==='pitch'&&!winding){ // 날아오는 공: 손끝(왼쪽 위)에서 목표까지, 휘는 만큼 옆으로·아래로
        const p=S.p,t=Math.min(1,(now-S.at)/p.ms),b=t*t-t,[x,y]=px(-45+(p.x+45)*t+p.bx*b,175+(p.y-175)*t+p.by*b,1660*(1-t));
        GameKit.ball(ctx,x,y,Math.max(2,R*sc(1660*(1-t))));
      }
      mask();
      if(S.mode==='show'){ctx.fillStyle='#3a2a22';ctx.fillRect(Wd-207,0,207,81);ctx.fillStyle='#17110f';ctx.fillRect(Wd-204,0,204,78)} // 결과 글씨 자리: 패드가 내려온 모양
      if(S.mode!=='idle'&&S.mode!=='over'){
        txt(`${S.i+1} / ${N}`,10,20,{w:700});
        S.log.forEach((l,i)=>{ctx.fillStyle=l.ok?'#ffd54a':'#e2574c';ctx.beginPath();ctx.arc(Wd-12-(S.log.length-1-i)*13,16,4.2,0,7);ctx.fill()});
      }
      if(S.mode==='judge')txt('스트라이크? 볼?',CX(),G-50,{size:20,w:800,al:'center'});
      if(S.mode==='show'){
        const p=S.p,[x,y]=px(p.x,p.y),g=Math.abs(p.gap);
        GameKit.ball(ctx,x,y,R*K);ctx.strokeStyle=S.ok?'#ffd54a':'#e2574c';ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(x,y,R*K+4,0,7);ctx.stroke();
        txt(S.call===null?'판정 늦음':S.ok?'정확한 판정':'오심',Wd-12,50,{size:20,w:800,al:'right',c:S.ok?'#ffe082':'#ff8a7d'});
        txt(`${p.n} · ${p.strike?'스트라이크':'볼'}, ${p.strike?(g<R*K?`존에 ${g.toFixed(1)}cm 걸침`:'존 안'):`존에서 ${g.toFixed(1)}cm 빠짐`}`,Wd-12,68,{al:'right'});
      }
      if(S.mode==='idle'||S.mode==='over'){
        ctx.fillStyle='rgba(0,0,0,.5)';ctx.fillRect(0,0,Wd,H);
        if(S.mode==='idle'){txt('심판이 되어 공 10개 판정하기',Wd/2,H/2-42,{size:14,w:700,al:'center'});txt('공을 던지면 네모가 사라짐',Wd/2,H/2-23,{al:'center'});txt('공이 네모에 조금이라도 걸치면 스트라이크',Wd/2,H/2-6,{al:'center'})}
        else{ // 결과: 이름 + 10개 공 자리. 틀린 공은 빨간 테
          const n=S.log.filter(l=>l.ok).length;
          box();S.log.forEach(l=>{const [x,y]=px(l.x,l.y);GameKit.ball(ctx,x,y,R*K);if(!l.ok){ctx.strokeStyle='#ff6b5e';ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(x,y,R*K+3,0,7);ctx.stroke()}});
          txt(RANK.find(r=>n>=r[0])[1],Wd/2,30,{size:20,w:800,al:'center',c:'#ffe082'});txt(`${N}개 중 ${n}개 정확${n<N?' · 빨간 테는 오심':''}`,Wd/2,49,{al:'center'});
        }
      }
      btn.style.top=S.mode==='over'?'calc(100% - 28px)':'';
    }
    size();draw(performance.now());
    if(window.ResizeObserver) new ResizeObserver(()=>{if(cv.clientWidth&&cv.clientWidth!==cw){size();draw(performance.now())}}).observe(cv);
    if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{if(S.mode==='idle'||S.mode==='over')draw(performance.now())});
  }
  window.mountUmpire=mount;
  mount(); // 게임 탭 주소로 바로 들어오면 이 파일보다 화면이 먼저 그려져 있음
})();
