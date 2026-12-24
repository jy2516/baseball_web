/* [HOME-13] 누르면 반응하는 홈 야구장. 그림은 js/crayon.js stadium, 전광판은 js/board.js
 * - 야구장을 누르면 투수가 공을 하나 던지고 타자가 치거나 헛스윙. 던진 구종 이름이 뜨고, 누르면 그 구종 화면으로 감
 * - 관중석을 누르면 누른 자리부터 파도타기. 관심 구단을 고르면 관중석이 그 구단 색으로 물듦
 * - 가만히 두면 움직이지 않음. 처음 한 번만 투수가 손을 흔들어 알려 줌(이 브라우저에 저장)
 * - 공이 휘는 방향과 크기, 빠르기는 js/data.js PITCH_AVG의 직구와의 차이를 그림에 맞게 키운 것. 치고 못 치고는 무작위 */
const Ballpark=(()=>{
  const {make,seed,shape,ink,ell,ball,man,C}=Crayon.kit;
  const MIX=[C.red,C.blue,C.org,C.yel,C.pur,C.grn,'#86BCE6'];
  // 관중석 색: 유니폼 색 둘과 흰옷을 섞음 (앞의 것이 많음)
  const FAN={lg:['#C30452','#3A3A3A'],doosan:['#26264F','#D7263D'],kia:['#EA0029','#2A2A2A'],samsung:['#1F63C6','#8FB4DE'],lotte:['#86C5EC','#1D3A66'],hanwha:['#FF6600','#3A3A3A'],ssg:['#CE0E2D','#F5C93B'],nc:['#315288','#C9A877'],kt:['#2A2A2A','#E2453C'],kiwoom:['#820024','#E58AA0']};
  const palette=t=>{const f=FAN[t];return f?[f[0],f[0],f[1],f[0],'#FFFFFF',f[0],f[1]]:MIX};
  const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches,now=()=>performance.now(),clamp=t=>Math.min(1,Math.max(0,t));
  const dark=h=>{const n=parseInt(h.slice(1),16);return (n>>16)*.3+(n>>8&255)*.59+(n&255)*.11<95};
  let shown=null; // 지금 관중석 색의 구단. 화면을 다시 그려도 여기서부터 물듦
  let bag=[];const nextPitch=()=>{if(!bag.length)bag=PITCH_AVG.types.slice().sort(()=>Math.random()-.5);return bag.pop()}; // 여덟 구종이 한 번씩 돌아가며 나옴
  const store={get:()=>{try{return localStorage.getItem('park-hi')}catch(e){return 1}},set:()=>{try{localStorage.setItem('park-hi','1')}catch(e){}}};

  // 관중 한 명씩의 그림: 색마다 얼굴 셋 × (팔 내림, 팔 듦)
  const sheets={};
  function sheet(team,r,k){const key=[team,r,k].join();if(sheets[key])return sheets[key];
    const S=r*4.4,cols=palette(team),[c,x]=make(S*6,S*7,k);seed(17);
    cols.forEach((q,i)=>{const same=cols.indexOf(q);if(same<i){x.drawImage(c,0,same*S*k,S*6*k,S*k,0,i*S,S*6,S);return}
      for(let v=0;v<6;v++){const X=(v+.5)*S,y=(i+.58)*S,up=v>2,pen=dark(q)?'#fff':'#111';
        if(up)for(const d of[-1,1])ink(x,[[X+d*r*.8,y],[X+d*r*1.5,y-r*1.5]],{w:1.6,wob:.3});
        shape(x,ell(X,y,r*.92,r,14),q==='#FFFFFF'?null:q,{w:r*.55,lw:1.6,wob:.3,out:.5});
        x.fillStyle=pen;for(const e of[-.3,.3]){x.beginPath();x.arc(X+e*r,y-r*.1,r*.11+.3,0,7);x.fill()}
        ink(x,up?[[X-r*.32,y+r*.24],[X,y+r*.56],[X+r*.32,y+r*.24]]:[[X-r*.3,y+r*.32],[X,y+r*.48],[X+r*.3,y+r*.32]],{w:1.2,wob:.1,col:pen})}});
    return sheets[key]={c,S}}

  function mount(box,board,team){
    let P=null,raf=0,want=team in FAN?team:null,from=shown,tintAt=null,waves=[],act=null,trail=null,mood=['set','bat'],word=null,busy=false,hint=false;
    const layer=n=>{const c=document.createElement('canvas');c.className='cr cr-scene';c.setAttribute('aria-hidden','true');c.dataset.n=n;return c};
    const crowd=layer('crowd'),play=layer('play'),cc=crowd.getContext('2d'),pc=play.getContext('2d');
    const btn=(cls,label)=>{const b=document.createElement('button');b.type='button';b.className=cls;b.setAttribute('aria-label',label);return b};
    const bStand=btn('pk-stand','관중석 파도타기'),bField=btn('pk-field','공 하나 던져 보기');
    const say=document.createElement('div');say.className='pk-say';say.setAttribute('aria-live','polite');
    box.append(bStand,bField,say);

    const men={}; // 자세마다 한 번만 그려 두는 투수와 타자
    const pose=(who,ps)=>men[who+ps]??=(()=>{const h=P.mh*(who==='p'?1:1.12),[c,x]=make(h*2,h*1.5,P.k);seed(ps.length*7+(who==='p'?3:5));man(x,h,h*1.25,h,who==='p'?C.blue:C.red,ps);return{c,h}})();
    const stand=(who,ps,[x,y])=>{const m=pose(who,ps);pc.drawImage(m.c,x-m.h,y-m.h*1.25,m.h*2,m.h*1.5)};

    function drawCrowd(t){
      const{k,r,W}=P,A=sheet(from,r,k),B=sheet(want,r,k),span=W*.16,sp=W/1100;cc.setTransform(k,0,0,k,0,0);cc.clearRect(0,0,W,P.gy);
      waves=waves.filter(w=>(t-w.t)*sp<Math.max(w.x,W-w.x)+span+40);
      const tint=tintAt===null?Infinity:(t-tintAt)*sp;
      for(const f of P.fans){
        let up=0;for(const w of waves){const q=((t-w.t)*sp-Math.abs(f.x-w.x))/span;if(q>0&&q<1)up=Math.max(up,Math.sin(q*Math.PI)*w.a)}
        const d=Math.abs(f.x-P.m)+(f.v-1)*14,s=tint>d?B:A,edge=tint-d;if(edge>0&&edge<span&&tintAt!==null)up=Math.max(up,Math.sin(edge/span*Math.PI)*.5);
        const i=f.v+(up>.35||f.up?3:0);cc.drawImage(s.c,i*s.S*k,f.c*s.S*k,s.S*k,s.S*k,f.x-s.S/2,f.y-s.S*.58-up*r*1.5,s.S,s.S)}
      if(tintAt!==null&&tint>W/2+span+40){from=shown=want;tintAt=null}
      return waves.length||tintAt!==null}

    // 공이 가는 길. 직구는 곧게, 나머지는 직구와 다른 만큼 옆(hb·dir)과 아래(fall)로 휘어서 홈플레이트로 들어옴
    const FAST=PITCH_AVG.types.find(t=>t.id==='fastball'),sideOf=t=>Math.sign(Math.sin(t.dir*Math.PI/180))*t.hb;
    function road(t){const u=P.u,a=[P.mound[0]-P.mh*.2,P.mound[1]-P.mh*.86],b=[P.plate[0],P.plate[1]-P.mh*.42],side=(sideOf(t)-sideOf(FAST))*3.4*u,arc=(t.fall-FAST.fall)*1.1*u;
      return q=>[a[0]+(b[0]-a[0])*q+side*(q*q-q),a[1]+(b[1]-a[1])*q-arc*q*(1-q)*1.5,(2.4+3.4*q)*u]}
    const HUE={fastball:C.red,twoseam:C.org,cutter:'#C4512D',slider:C.blue,sweeper:C.pur,curve:C.grn,changeup:'#1F9E9A',fork:'#B0457B'};

    function drawPlay(t){
      const{k,W,H,u}=P;pc.setTransform(k,0,0,k,0,0);pc.clearRect(0,0,W,H);
      let on=false,b=null;
      if(act){const s=t-act.t,go=560,hit=go+act.ms,q=(s-go)/act.ms;on=true;
        mood[0]=s<130?'set':s<400?'wind':s<go?'pitch':'throw';mood[1]=s<hit-110?'bat':s<hit+90?'swing':'follow';
        if(q>=0){trail={road:act.road,to:clamp(q),hue:HUE[act.type.id]};
          if(q<1)b=act.road(q);
          else{const z=(s-hit)/(act.home?950:760),e=act.road(1);
            if(!act.told){act.told=true;tell(act.type);word={t:act.out,at:t}}
            if(act.out==='헛스윙!'){if(z<.35)b=[e[0]+6*u*z,e[1]+60*u*z,e[2]*(1+z)]} // 포수 쪽으로 빠짐
            else if(z<1){const g=act.goal;b=[e[0]+(g[0]-e[0])*z,e[1]+(g[1]-e[1])*z-(act.home?46:26)*u*Math.sin(z*Math.PI),e[2]*(1-.45*z)]}
            else if(!act.home)b=[...act.goal,e[2]*.55];
            if(z>=1&&act.home&&!act.cheer){act.cheer=true;waves.push({x:act.goal[0],t,a:1})}
            if(z>1.25){on=false;busy=false;if(!act.home)last=b;act=null}}}}
      stand('p',mood[0],P.mound);
      if(trail){const n=26;for(let i=1;i<=n*trail.to;i++){if(i%3===0)continue;const p=trail.road((i-1)/n),q=trail.road(i/n);ink(pc,[[p[0],p[1]],[q[0],q[1]]],{w:3.6*Math.sqrt(u),col:trail.hue,wob:0})}}
      stand('b',mood[1],P.box);
      b=b||last;if(b)ball(pc,b[0],b[1],b[2],Math.max(1.2,1.3*Math.sqrt(u)));
      if(word){const z=clamp((t-word.at)/160),fs=(P.W>600?30:22)*(1.25-.25*z);pc.font=`${fs}px "Qrun Hand",Pretendard,sans-serif`;pc.textAlign='right';pc.textBaseline='middle';pc.lineJoin='round';const X=P.box[0]-P.mh*.55,Y=P.box[1]-P.mh*.75;
        pc.strokeStyle='#F7F5EF';pc.lineWidth=7;pc.strokeText(word.t,X,Y);pc.fillStyle='#111';pc.fillText(word.t,X,Y);if(z<1)on=true}
      if(hint!==false){const n=Math.floor((t-hint)/230);if(n<14){mood[0]=n%2?'hi2':'hi';on=true}else{hint=false;store.set();mood[0]='set';return drawPlay(t)}}
      return on}
    let last=null;
    const tick=()=>{raf=0;if(!box.isConnected||!P)return;const t=now(),a=drawCrowd(t),b=drawPlay(t);if(a||b)run()};
    const run=()=>{if(!raf)raf=requestAnimationFrame(tick)};

    function tell(t){const nm=PLAYBOOK.pitch.items.find(i=>i.id===t.id).name.split(' (')[0],a=document.createElement('a');a.href='#/playbook/pitch/'+t.id;a.innerHTML=`<small>방금 그 공은</small><b>${nm} ›</b>`;a.setAttribute('aria-label',`방금 그 공은 ${nm}. 구종 설명 보기`);say.replaceChildren(a)}
    function pitch(){
      if(busy||!P)return;hint=false;store.set();say.replaceChildren();word=null;trail=null;last=null;
      const type=nextPitch(),z=Math.random(),home=z<.25,out=home?'홈런!':z<.55?'안타!':'헛스윙!',side=Math.random()<.5?-1:1;
      const goal=home?[P.m+side*P.W*(.12+Math.random()*.3),P.gy-P.r*3.2]:[P.m+side*P.hw*(.3+Math.random()*.25),P.f0+6*P.u];
      act={t:now(),type,road:road(type),ms:560*(95.3/type.mph)**3,home,out,goal};
      if(calm()){trail={road:act.road,to:1,hue:HUE[type.id]};mood=['throw','follow'];word={t:out,at:-1e4};act=null;tell(type);return run()} // 움직임 줄이기: 결과만 보여 줌
      busy=true;run()}
    bField.onclick=pitch;
    bStand.onclick=e=>{if(!P)return;if(calm())return;const b=box.getBoundingClientRect();waves.push({x:e.clientX?e.clientX-b.left:P.m,t:now(),a:1});if(waves.length>3)waves.shift();run()};

    function setTeam(t){const n=t in FAN?t:null;if(n===want)return;if(tintAt!==null)from=want;want=n;if(calm()||!P){from=shown=want;tintAt=null}else tintAt=now();if(P)run()}

    let key='';
    const put=()=>{
      if(!box.isConnected)return ro.disconnect();
      const W=box.offsetWidth,H=box.offsetHeight,bb=board.offsetTop+board.offsetHeight;if(!W||!H||key===[W,H,bb].join())return;
      const first=!key;key=[W,H,bb].join();const k=Crayon.dpr(W);
      P=kept.key===key?kept.P:Crayon.stadium(W,H,bb,k);kept={key,P};for(const n in men)delete men[n];act=null;busy=false;trail=last=word=null;mood=['set','bat'];say.replaceChildren();
      for(const c of[crowd,play]){const h=c===crowd?P.gy:H;c.width=Math.round(W*k);c.height=Math.round(h*k);c.style.width=W+'px';c.style.height=h+'px'}
      for(const c of[P.back,P.front]){c.className='cr cr-scene';c.setAttribute('aria-hidden','true')}
      box.querySelectorAll(':scope>.cr-scene').forEach(c=>c.remove());box.prepend(P.back,crowd,P.front,play);
      bStand.style.top=P.st+'px';bStand.style.height=P.gy-P.st+'px';bField.style.top=P.gy+'px';
      if(first){if(calm())from=shown=want;else if(from!==want)tintAt=now()+250;
        if(!store.get()&&!calm())new IntersectionObserver((es,io)=>{if(es.some(e=>e.isIntersecting)){io.disconnect();if(!box.isConnected||busy||store.get())return;hint=now();const s=document.createElement('span');s.textContent='투수 눌러 공 던지기';say.replaceChildren(s);run()}},{threshold:.9}).observe(bField)}
      run()};
    const ro=new ResizeObserver(put);ro.observe(box);
    document.fonts?.load('20px "Qrun Hand"','헛스윙안타홈런!').catch(()=>{});
    return{team:setTeam}}
  let kept={};
  return{mount};
})();
