/* [LAB-01] 구종 실험실 (#/playbook/lab, #/playbook/lab/구종): 구속과 회전을 바꿔 던지면 공의 길을 계산해서 그림
 * - 계산식과 상수는 js/metrics.js의 pitch, 구종별 MLB 평균은 js/data.js의 PITCH_AVG. 화면에 나오는 거리·시간은 큐런 계산값
 * - 좌표(m): x = 1루 쪽(+), y = 홈플레이트에서 투수 쪽, z = 위. 오른손 투수를 포수 뒤에서 본 모습
 * - 회전 없는 공이 존 가운데로 가는 방향을 먼저 찾고 같은 방향으로 던짐. 그 공과 벌어진 거리가 회전으로 휜 거리
 * - 미션 성공은 이 브라우저에만 저장. 구종 버튼 그대로 던진 공은 세지 않음 */
const Lab=(()=>{
  const M=METRICS.pitch, C=M.const, HOME=.43, REL={x:-.55,y:16.76,z:1.8}, GOAL={x:0,z:.725}, RAD=Math.PI/180; // HOME: 홈플레이트 앞면, REL: 공을 놓는 곳, GOAL: 회전 없는 공이 닿는 곳
  const K=.5*C.air*Math.PI*C.radius**2/C.mass;
  function fly(p,aim){ // p: kmh 구속, rpm 회전수, act 휘는 데 쓰이는 회전(%), dir 휘는 방향(도, 0 = 위, 90 = 1루 쪽)
    const v0=p.kmh/3.6,L=Math.hypot(aim.x-REL.x,HOME-REL.y,aim.z-REL.z),h=.002;
    const dir=[Math.sin(p.dir*RAD),0,Math.cos(p.dir*RAD)],spin=p.rpm*2*Math.PI/60,drag=C.drag+(p.rpm-1500)*C.dragPerRpm;
    let q=[REL.x,REL.y,REL.z],v=[(aim.x-REL.x)/L*v0,(HOME-REL.y)/L*v0,(aim.z-REL.z)/L*v0],t=0;const path=[[0,...q]];
    const acc=v=>{
      const s=Math.hypot(...v),u=v.map(c=>c/s),k=u[0]*dir[0]+u[2]*dir[2],n=dir.map((c,i)=>c-k*u[i]),len=Math.hypot(...n);
      const lift=C.lift*(1-Math.exp(-C.liftRate*C.radius*spin/s))*p.act/100;
      return[0,1,2].map(i=>K*s*s*(lift*n[i]/len-drag*u[i])-(i===2?C.g:0))};
    while(q[1]>HOME){
      const a1=acc(v),mid=v.map((c,i)=>c+a1[i]*h/2),a2=acc(mid),next=q.map((c,i)=>c+mid[i]*h),f=next[1]<HOME?(q[1]-HOME)/(q[1]-next[1]):1;
      q=q.map((c,i)=>c+(next[i]-c)*f);v=v.map((c,i)=>c+a2[i]*h*f);t+=h*f;path.push([t,...q]);
    }
    return{path,t,end:q};
  }
  function calc(p){ // side: 옆으로 휜 거리, lift: 회전으로 덜 떨어진 거리(-면 더 떨어짐), drop: 던진 방향에서 떨어진 거리 (cm)
    const none={...p,rpm:0};let aim={...GOAL};
    for(let i=0;i<4;i++){const e=fly(none,aim).end;aim={x:aim.x+GOAL.x-e[0],z:aim.z+GOAL.z-e[2]}}
    const base=fly(none,aim),ball=fly(p,aim);
    return{base,ball,side:(ball.end[0]-base.end[0])*100,lift:(ball.end[2]-base.end[2])*100,drop:(aim.z-ball.end[2])*100};
  }
  const TYPES=PITCH_AVG.types.map(t=>({...t,kmh:Math.round(t.mph*1.609344),rpm:Math.round(t.rpm/10)*10,sideReal:t.hb*2.54,dropReal:t.fall*2.54}));
  let ready=false;const prepare=()=>{if(!ready){TYPES.forEach(t=>t.r=calc(t));ready=true}};
  const has=id=>!id||TYPES.some(t=>t.id===id);

  const MISSIONS=[
    {t:'뚝 떨어지는 커브',d:'회전 없는 공보다 30cm 이상 더 떨어뜨리기',ok:(s,r)=>r.lift<=-30,why:'공 앞면이 아래로 돌면 공을 아래로 누르는 힘이 생김'},
    {t:'옆으로만 휘는 공',d:'옆으로 30cm 이상, 위아래로는 8cm 이내로 휘게 하기',ok:(s,r)=>Math.abs(r.side)>=30&&Math.abs(r.lift)<=8,why:'회전이 정확히 옆을 향하면 위아래로는 중력만 작용함'},
    {t:'팽팽 도는데 안 휘는 공',d:'2,000rpm 이상 돌리고 5cm 이내로 휘게 하기',ok:(s,r)=>s.rpm>=2000&&Math.hypot(r.side,r.lift)<=5,why:'총알처럼 돌면 아무리 빨리 돌아도 휘는 힘이 거의 없음'},
    {t:'빠른데 가라앉는 공',d:'135km/h 이상으로 던지고 80cm 이상 떨어뜨리기',ok:(s,r)=>s.kmh>=135&&r.drop>=80,why:'떠받치는 회전이 줄면 빠른 공도 중력대로 떨어짐'},
    {t:'진짜로 떠오르는 직구',d:'던진 방향보다 위로 도착시키기',ok:(s,r)=>r.drop<0,why:`중력을 이길 만큼 빠르고 많이 돌아야 가능함. MLB 평균 직구도 ${Math.round(TYPES[0].dropReal)}cm 떨어짐`}];
  const store={get(){try{return new Set(JSON.parse(localStorage.getItem('lab-won')||'[]'))}catch(e){return new Set()}},set(s){try{localStorage.setItem('lab-won',JSON.stringify([...s]))}catch(e){}}};

  const DIRS=['위','1루 쪽 위','1루 쪽','1루 쪽 아래','아래','3루 쪽 아래','3루 쪽','3루 쪽 위'];
  const cm=v=>Math.round(Math.abs(v)), range=(k,name,min,max,step)=>`<label class="lab-r"><span>${name}<b data-out="${k}"></b></span><input type="range" data-k="${k}" min="${min}" max="${max}" step="${step}"></label>`;
  const html=()=>`<div class="lab" id="lab">
    <div class="lab-types" role="group" aria-label="구종 고르기">${TYPES.map(t=>`<button type="button" class="chip" data-type="${t.id}" aria-pressed="false">${t.name}</button>`).join('')}</div>
    <div class="lab-view"><div class="lab-scene"><canvas class="lab-front" role="img" aria-label="포수 뒤에서 본 공의 길"></canvas><b class="lab-name" aria-live="polite"></b></div>
      <canvas class="lab-side" role="img" aria-label="옆에서 본 공의 길"></canvas>
      <div class="lab-act"><button type="button" class="lab-throw">던지기</button><button type="button" class="lab-slow" aria-pressed="true">느리게</button></div></div>
    <section class="card lab-ctl"><div class="pb-legend">오른손 투수 기준 · <i class="lg-trail"></i>내 공 · <i class="lg-ghost"></i>회전 없는 공</div>
      <div class="lab-spin"><canvas class="lab-dial" tabindex="0" role="slider" aria-label="회전 방향" aria-valuemin="-180" aria-valuemax="180"></canvas><p><b class="lab-dir"></b><span>공을 돌려 방향 정하기. 화살표 쪽으로 돌고, 그쪽으로 휨</span></p></div>
      ${range('kmh','구속',90,170,1)}${range('rpm','회전수',0,3500,10)}${range('act','휘는 데 쓰이는 회전',0,100,1)}<p class="lab-hint">낮을수록 총알처럼 돌고 덜 휨</p></section>
    <section class="card lab-res"><h2>내 공 기록 <span class="muted">큐런 계산값</span></h2><dl></dl></section>
    <section class="card lab-ms"><h2>마구 미션 <span class="lab-balls"></span></h2><p class="lab-hint">구종 버튼 그대로 던진 공은 인정 안 됨. 직접 만져서 성공하기</p><ol></ol></section>
    <details class="card lab-how"><summary>계산 방법과 실제 값 비교</summary>
      <p>${M.path.formula}. 구종 버튼의 구속과 회전수는 ${PITCH_AVG.base}이고, 회전 방향은 공이 실제로 휜 방향의 평균에 맞춤. 실밥 방향이나 날씨에 따른 차이는 따로 계산하지 않아 실제와 다를 수 있음.</p>
      <div class="lab-tb"><table></table></div>
      <p>실제 평균 <a href="https://baseballsavant.mlb.com/leaderboard/pitch-movement" target="_blank" rel="noopener">Baseball Savant 구종 움직임</a>, <a href="https://baseballsavant.mlb.com/leaderboard/spin-direction-pitches" target="_blank" rel="noopener">회전 방향</a> · 회전 힘 공식 <a href="https://baseball.physics.illinois.edu/HawkeyeSpinAnalysis-Part%20I-rev1.pdf" target="_blank" rel="noopener">Alan Nathan</a></p></details>
  </div>`;

  function mount(id){
    const box=document.getElementById('lab');if(!box)return;
    prepare();
    const $=s=>box.querySelector(s),front=$('.lab-front'),side=$('.lab-side'),dial=$('.lab-dial'),won=store.get();
    const S={kmh:0,rpm:0,act:0,dir:0,type:null,slow:true,u:1,ang:.6,r:null,hit:0};let raf=0,back=null;

    /* 그리기 */
    function fit(c){const d=Math.min(window.devicePixelRatio||1,3),w=c.clientWidth,h=c.clientHeight,W=Math.round(w*d),H=Math.round(h*d);if(c.width!==W||c.height!==H){c.width=W;c.height=H}const g=c.getContext('2d');g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,w,h);return[g,w,h,d]}
    const at=(P,t)=>{let i=Math.min(P.length-1,Math.max(1,Math.round(t/.002)));while(i<P.length-1&&P[i][0]<t)i++;const a=P[i-1],b=P[i],f=Math.min(1,Math.max(0,(t-a[0])/((b[0]-a[0])||1)));return[1,2,3].map(k=>a[k]+(b[k]-a[k])*f)};
    const upto=(P,t)=>[...P.filter(p=>p[0]<t).map(p=>p.slice(1)),at(P,t)];
    function line(g,P,f,dash,col,w){g.beginPath();P.forEach((p,i)=>{if(i%4&&i<P.length-1)return;const q=f(p);g[i?'lineTo':'moveTo'](q[0],q[1])});g.setLineDash(dash);g.strokeStyle=col;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.stroke();g.setLineDash([])}
    function ball(g,x,y,R){ // 실밥은 구종 분석 그림과 같은 것 (js/app.js paSeam)
      g.beginPath();g.arc(x,y,R,0,7);g.fillStyle='#fff';g.fill();g.lineWidth=Math.max(1.2,R*.05);g.strokeStyle='#12224A';g.stroke();if(R<4)return;
      const a=S.dir*RAD,e=S.act/100,seam=new Path2D(paSeam({d:[Math.sin(a)*e,-Math.cos(a)*e],spin3:Math.sqrt(1-e*e)},S.ang,R*.97));
      g.save();g.translate(x,y);g.strokeStyle='#D7443E';g.lineWidth=Math.max(.8,R*.03);g.stroke(seam);if(R>9){g.lineWidth=R*.17;g.setLineDash([R*.035,R*.11]);g.lineCap='butt';g.stroke(seam)}g.restore()}
    function mitt(g,x,y,s){ // s: 1m의 픽셀
      g.save();g.translate(x,y);g.scale(s/100,s/100);g.lineJoin='round';g.lineWidth=2;g.strokeStyle='#7a4a22';g.fillStyle='#b9763c';
      g.beginPath();g.moveTo(-15,8);g.bezierCurveTo(-20,-6,-14,-20,0,-20);g.bezierCurveTo(14,-20,20,-8,17,6);g.bezierCurveTo(14,18,-8,20,-15,8);g.fill();g.stroke();
      g.beginPath();g.ellipse(-16,-3,5,11,-.5,0,7);g.fill();g.stroke();
      g.fillStyle='#d79a5b';g.beginPath();g.ellipse(1,0,11,12,0,0,7);g.fill();g.restore()}
    const CAM=1.6,EYE=1.15;
    function scene(w,h,d,pr,hz){ // 움직이지 않는 배경은 한 번만 그려 둠
      if(back&&back.w===w&&back.h===h&&back.d===d)return back.c;
      const c=document.createElement('canvas');c.width=Math.round(w*d);c.height=Math.round(h*d);const g=c.getContext('2d');g.scale(d,d);
      g.fillStyle='#E8EDF3';g.fillRect(0,0,w,hz);const cols=['#d6dad8','#c3dab2','#b9bfbd','#94b888'];
      const top=Math.max(26,hz-58);g.fillStyle='#eef0f4';g.fillRect(0,top,w,hz-top);
      for(let r=0;top+7+r*9<hz-12;r++)for(let i=-1;i<w/10+1;i++){g.fillStyle=cols[((i+1)*7+r*5+((i+1)*r)%3)%4];g.beginPath();g.arc(i*10+(r%2)*5,top+7+r*9,3,0,7);g.fill()}
      g.fillStyle='#7fa572';g.fillRect(0,hz-10,w,10);g.fillStyle='#cfe2c0';g.fillRect(0,hz,w,h-hz);
      const poly=(pts,col)=>{g.beginPath();pts.forEach((p,i)=>{const q=pr(p);g[i?'lineTo':'moveTo'](q[0],q[1])});g.closePath();g.fillStyle=col;g.fill()};
      for(let x=-31.5;x<31;x+=6)poly([[x,60,0],[x+3,60,0],[x+3,.2,0],[x,.2,0]],'#c3dab2');
      const e=pr([0,1.2,0]);g.fillStyle='#e7d3ae';g.beginPath();g.ellipse(w/2,h+4,Math.max(w*.62,e[2]*1.9),h+4-e[1]+6,0,0,7);g.fill();
      const m=pr([0,17.6,0]);g.beginPath();g.ellipse(m[0],m[1],m[2]*2.2,m[2]*.5,0,0,7);g.fill();
      const p=pr([0,18.4,.25]);g.fillStyle='#fff';g.fillRect(p[0]-p[2]*.3,p[1],p[2]*.6,2);
      poly([[-.216,.43,0],[.216,.43,0],[.216,.216,0],[0,0,0],[-.216,.216,0]],'#fff');
      back={w,h,d,c};return c}
    function draw(){
      const {ball:b,base:n}=S.r,t=b.t*S.u,label=(g,s,x,y,al)=>{g.font='600 12px "Pretendard Variable",Pretendard,sans-serif';g.textAlign=al;g.fillStyle='#4a5470';g.fillText(s,x,y)};
      {const [g,w,h,d]=fit(front),k=Math.min(w/1.75,h/1.66),X=w/2,Y=h-12,hz=Y-EYE*k; // k: 홈플레이트 앞에서 1m의 픽셀
        const pr=p=>{const s=k*(HOME+CAM)/(p[1]+CAM);return[X+p[0]*s,hz+(EYE-p[2])*s,s]};
        g.drawImage(scene(w,h,d,pr,hz),0,0,w,h);
        const zone={w:ABS_ZONE.w/200,top:1.75*ABS_ZONE.top,bot:1.75*ABS_ZONE.bot},zt=pr([0,HOME,zone.top])[1],e=pr(b.end),o=pr(n.end),go=Math.min(1,Math.max(0,(S.u-.35)/.55)),ease=go*go*(3-2*go);
        g.fillStyle='rgba(255,255,255,.28)';g.fillRect(X-zone.w*k,zt,zone.w*2*k,(zone.top-zone.bot)*k);
        mitt(g,o[0]+(e[0]-o[0])*ease,o[1]+(e[1]-o[1])*ease+k*.03,k);
        g.strokeStyle='#12224A';g.lineWidth=2;g.strokeRect(X-zone.w*k,zt,zone.w*2*k,(zone.top-zone.bot)*k);
        line(g,n.path.map(p=>p.slice(1)),pr,[4,5],'#6f7788',1.5);
        line(g,upto(b.path,t),pr,[],'#fff',5);line(g,upto(b.path,t),pr,[],'#D7443E',2.6);
        const q=pr(at(b.path,t)),R=C.radius*q[2];
        if(S.hit>0&&S.hit<1){g.strokeStyle=`rgba(215,68,62,${1-S.hit})`;g.lineWidth=3;for(let i=0;i<8;i++){const a=i*Math.PI/4+.4,r=R+6+S.hit*16;g.beginPath();g.moveTo(q[0]+Math.cos(a)*r,q[1]+Math.sin(a)*r);g.lineTo(q[0]+Math.cos(a)*(r+8),q[1]+Math.sin(a)*(r+8));g.stroke()}}
        ball(g,q[0],q[1],Math.max(3,R));label(g,'3루 쪽',10,18,'left');label(g,'1루 쪽',w-10,18,'right')}
      {const [g,w,h]=fit(side),pad=18,kx=(w-pad*2-10)/REL.y,kz=(h-24)/2.05,f=p=>[pad+(REL.y-p[1])*kx,h-10-p[2]*kz];
        g.fillStyle='#E8EDF3';g.fillRect(0,0,w,h);g.fillStyle='#cfe2c0';g.fillRect(0,h-10,w,10);g.fillStyle='#e7d3ae';g.beginPath();g.ellipse(pad-6,h-9,34,7,0,0,7);g.fill();
        const a=f([0,HOME,1.75*ABS_ZONE.top]),c=f([0,HOME,1.75*ABS_ZONE.bot]);g.strokeStyle='#12224A';g.lineWidth=3;g.beginPath();g.moveTo(...a);g.lineTo(...c);g.stroke();
        line(g,n.path.map(p=>p.slice(1)),f,[4,5],'#6f7788',1.5);line(g,upto(b.path,t),f,[],'#D7443E',2.4);const q=f(at(b.path,t));ball(g,q[0],q[1],5);label(g,'옆에서 본 모습',10,16,'left')}
      const [g,w]=fit(dial),c=w/2,R=c-18;ball(g,c,c,R);
      if(S.rpm){const x=Math.sin(S.dir*RAD),y=-Math.cos(S.dir*RAD),p=(r,o=0)=>[c+x*r-y*o,c+y*r+x*o];g.strokeStyle=g.fillStyle='#12224A';g.lineWidth=5;g.lineCap='round';g.beginPath();g.moveTo(...p(-R*.45));g.lineTo(...p(R+2));g.stroke();g.beginPath();g.moveTo(...p(R+17));g.lineTo(...p(R,11));g.lineTo(...p(R,-11));g.fill()}
    }

    /* 글자 */
    const like=()=>{let b=[36];for(const t of TYPES){const d=Math.hypot(t.r.side-S.r.side,t.r.lift-S.r.lift,(t.kmh-S.kmh)*1.5);if(d<b[0])b=[d,t]}return b[1]};
    function text(){
      const r=S.r,t=TYPES.find(x=>x.id===S.type),l=like(),dir=S.rpm?DIRS[Math.round((S.dir+360)%360/45)%8]:'';
      $('.lab-name').textContent=t?t.name:l?l.name+' 닮은 공':'이름 없는 마구';
      $('dl').innerHTML=[['옆으로 휜 거리',cm(r.side)?`${r.side<0?'3루':'1루'} 쪽 ${cm(r.side)}cm`:'0cm'],[r.lift<0?'회전으로 더 떨어진 거리':'회전으로 덜 떨어진 거리',cm(r.lift)+'cm'],[r.drop<0?'떠오른 거리':'모두 떨어진 거리',cm(r.drop)+'cm'],['홈까지 걸린 시간',r.ball.t.toFixed(2)+'초']].map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');
      $('.lab-dir').textContent=dir?dir+(dir.endsWith('쪽')?'으로':'로')+' 도는 공':'회전 없음';
      dial.setAttribute('aria-valuenow',S.dir);dial.setAttribute('aria-valuetext',$('.lab-dir').textContent);
      const out={kmh:S.kmh+'km/h',rpm:S.rpm.toLocaleString()+'rpm',act:S.act+'%'};
      for(const k in out){$(`[data-out=${k}]`).textContent=out[k];$(`[data-k=${k}]`).value=S[k]}
      box.querySelectorAll('[data-type]').forEach(b=>{const on=b.dataset.type===S.type;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});
    }
    function missions(now=[]){
      $('.lab-balls').innerHTML=MISSIONS.map((m,i)=>`<i class="${won.has(i)?'on':''}"></i>`).join('')+`<span class="muted">${won.size}/${MISSIONS.length}</span>`;
      $('ol').innerHTML=MISSIONS.map((m,i)=>`<li class="${won.has(i)?'ok':''}${now.includes(i)?' new':''}"><b>${m.t}</b><p>${won.has(i)?m.why:m.d}</p></li>`).join('');
    }

    /* 던지기 */
    function change(o,type=null){cancelAnimationFrame(raf);raf=0;S.u=1;S.hit=0;Object.assign(S,o);S.type=type;S.r=calc(S);box.classList.remove('flying');text();draw()}
    function land(){
      box.classList.remove('flying');if(S.type)return;
      const now=MISSIONS.map((m,i)=>i).filter(i=>!won.has(i)&&MISSIONS[i].ok(S,S.r));if(!now.length)return;
      now.forEach(i=>won.add(i));store.set(won);missions(now);shareToast('미션 성공 · '+MISSIONS[now[0]].t);
    }
    function toss(){
      cancelAnimationFrame(raf);box.classList.add('flying');
      const T=S.r.ball.t*(S.slow?4:1),turn=S.rpm/60*2*Math.PI*S.r.ball.t/(S.slow?6:1);let t0=0,done=false;S.u=0;S.hit=0;
      const step=ts=>{if(!box.isConnected)return;t0=t0||ts;const s=(ts-t0)/1000;S.u=Math.min(1,s/T);S.ang=.6+S.u*turn;S.hit=Math.min(1,Math.max(0,(s-T)/.35));draw();
        if(S.u===1&&!done){done=true;land()}raf=S.hit<1?requestAnimationFrame(step):0};
      raf=requestAnimationFrame(step)}
    const pick=id=>{const t=TYPES.find(x=>x.id===id);change({kmh:t.kmh,rpm:t.rpm,act:t.act,dir:t.dir},id);const b=$(`[data-type=${id}]`),row=b.parentNode;row.scrollLeft=b.offsetLeft-(row.clientWidth-b.offsetWidth)/2};

    box.querySelectorAll('[data-type]').forEach(b=>b.onclick=()=>{pick(b.dataset.type);toss()});
    box.querySelectorAll('[data-k]').forEach(e=>e.oninput=()=>change({[e.dataset.k]:+e.value}));
    $('.lab-throw').onclick=toss;
    $('.lab-slow').onclick=e=>{S.slow=!S.slow;e.currentTarget.setAttribute('aria-pressed',S.slow);toss()};
    const turnTo=e=>{const b=dial.getBoundingClientRect();change({dir:Math.round(Math.atan2(e.clientX-b.left-b.width/2,b.top+b.height/2-e.clientY)/RAD)})};
    dial.onpointerdown=e=>{dial.setPointerCapture(e.pointerId);turnTo(e)};
    dial.onpointermove=e=>{if(dial.hasPointerCapture(e.pointerId))turnTo(e)};
    dial.onkeydown=e=>{const d={ArrowRight:5,ArrowUp:5,ArrowLeft:-5,ArrowDown:-5}[e.key];if(d){e.preventDefault();change({dir:(S.dir+d+540)%360-180})}};
    $('table').innerHTML='<tr><th>구종</th><th>옆 실제</th><th>옆 계산</th><th>낙하 실제</th><th>낙하 계산</th></tr>'+TYPES.map(t=>`<tr><td>${t.name}</td><td>${cm(t.sideReal)}cm</td><td>${cm(t.r.side)}cm</td><td>${cm(t.dropReal)}cm</td><td>${cm(t.r.drop)}cm</td></tr>`).join('');
    pick(id||'fastball');missions();new ResizeObserver(()=>{if(box.isConnected)draw()}).observe(front);
    if(id&&!matchMedia('(prefers-reduced-motion: reduce)').matches)toss();
  }

  /* 다른 화면에서 실험실로 가는 카드 */
  const card=()=>`<a class="lab-card" href="#/playbook/lab"><span><b>구종 실험실</b><small>나만의 마구 던지기</small></span>
    <svg viewBox="0 0 150 84" aria-hidden="true"><path d="M4 20C46 10 92 18 122 56" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="1.6" stroke-dasharray="3 5"/><path d="M4 20C52 -8 104 6 118 44" fill="none" stroke="#ff7a70" stroke-width="3" stroke-linecap="round"/><g transform="translate(118 54) rotate(24)"><circle r="21" fill="#fff"/><path d="M-13 -16.5Q-3 0 -13 16.5M13 -16.5Q3 0 13 16.5" fill="none" stroke="#D7443E" stroke-width="1.4"/><path d="M-13 -16.5Q-3 0 -13 16.5M13 -16.5Q3 0 13 16.5" fill="none" stroke="#D7443E" stroke-width="4.6" stroke-dasharray="1.2 3.4"/></g></svg></a>`;
  return{html,mount,card,has};
})();
