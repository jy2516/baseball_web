/* [MLB-05] 돌리는 미국 지구본 (홈). 검정 펜으로 그린 손그림이고(색은 구단 점과 깃발에만), 실제 지구가 아니라 장난감 지구본: 앞면은 아메리칸리그 구단, 뒷면은 내셔널리그 구단이 있는 미국 지도.
   땅과 구단 위치는 guide.js의 평면 지도 좌표(가운데 180,111)를 공에 씌운 것. 토론토가 있어서 캐나다도 빗금으로 그림(MLB_CA: Natural Earth, 자유 이용)
   한 손가락으로 옆으로 돌리고, 점을 누르면 그 구단이 앞으로 오면서 깃발이 섬. 페이지로는 이동하지 않고 지구본 아래에 소개가 뜸 */
const MLB_CA="M31.8,-3.9L39.2,1.1L40.5,7.7L43.8,11.1L44.9,16.5L45.6,16L45.6,17.7L43.9,18.3L41.5,16.6L37.3,12.8L39.9,10L38.9,11.2L36,11L33.8,6.4L32.1,6L32.2,4.9L34.6,4.7L30.4,1.6L30.4,-0.4L27.5,-1.4L28,-3.7L29.9,-2.7L30.2,-4.1L28,-3.9L29.7,-6.1ZM48.8,-27.4L62.8,-39.5L77.1,-49.6L92.8,-58.7L109.3,-66.3L126.3,-72.2L143.9,-76.4L161.7,-79L179.7,-79.9L205.6,-78.2L231,-72.9L200.1,-78.8L217,-76.3L215.1,-76.6L212.4,-74.4L210.1,-74.9L210.5,-74L206.8,-74.9L207.6,-73.7L206.4,-73.8L206.6,-71.9L204,-71.1L192.4,-74.3L193,-72.5L198.6,-71.5L197.4,-70.6L199.9,-71.6L203.4,-70.1L204.6,-67.7L201.7,-65.8L198,-65.8L199.8,-64.4L197.3,-64L196.5,-62.6L197.5,-61.4L194.7,-62.7L196,-61.7L193.3,-59.8L194.4,-58.7L192,-56.7L188.5,-49.9L187.8,-40L190.8,-37.6L190.6,-34.7L191.5,-37.8L195.6,-37.8L199.2,-28L197.6,-25.1L207.3,-27.7L215.4,-25.3L221.9,-20.1L230.3,-17.9L232.6,-16.3L232.2,-14.3L233.4,-16L238.6,-16.8L245.7,-16L246.8,-14.3L246.5,-10L248.2,-7.1L248.3,-1.3L252.3,2.6L251.4,4.3L257.6,6.8L259,9.4L257.4,11.7L260.8,9.9L265.1,13.1L262.7,9.1L264.2,6.7L266.7,9.5L267.1,7.2L265.5,5.3L267.4,1.3L262.5,-8.2L262.5,-11L258.4,-15.1L266.4,-21.1L269.9,-27L270.2,-30.8L266.8,-39.2L258.7,-44L260.7,-51.7L262.4,-51.3L262,-54.4L260.7,-54.6L260.4,-57.7L259.1,-58.1L259.6,-59.5L257.3,-59L258.4,-63L254,-64.9L278.6,-52.3L300.8,-36.5L320.7,-17.6L337.7,4.2L333.9,-0.9L327.9,1.8L326.3,4L325.7,9.3L321.6,11.7L316.9,20.9L309.7,20.9L316.6,21.8L313.9,30.1L304.1,40L302.4,44.1L298.4,46.7L300.5,47.6L294,53.6L288.2,63.8L278,65.8L275.7,67.5L277.4,72.4L258.5,84.2L256.4,83.2L255.4,81L258.2,76.8L259.5,69.3L255.3,56.2L249.3,53.4L248.9,51.1L247,51.6L245.6,48.2L243.6,49.2L241.5,46L222.4,37.2L217.1,39.9L209.5,38.8L206.4,40.1L198.7,36.2L195.1,37L190.4,35.4L188.7,30.8L187.6,30.7L187.6,33.5L173.4,33.5L119.5,29.3L83.3,23.1L47.8,14.2L47.6,12L49.6,11.5L47.6,11.3L48.7,9L46.5,10.5L44.5,8.3L44.9,7.4L45.5,8.8L46.8,8.4L45.5,7.6L46.6,4.7L43.6,6.8L41.8,4.2L41.4,1L43.4,-2L41.6,0.3L39.6,-0.2L39.6,-1.4L38.5,-0.3L35.1,-2.1L38,-2.2L35.1,-3.1L36,-5.8L33,-5.3L31.1,-7.7L33.7,-11.1L36.7,-10.6L34,-11.5L32.6,-9.8L37.2,-15.2L37.5,-13.2L37.1,-15.2L39.5,-17.8L33.5,-10.9ZM336.3,39.2L335.1,39.6L333.8,36.5L331.6,36.2L328.6,26.3L325.4,25.1L322.6,27.1L320.6,25.7L318.3,32.3L318.5,38.6L316.8,44.1L314.4,44.6L314,46.9L297.2,51.1L302.5,46.5L303.6,41.7L307.9,36.3L315.1,30.6L320.8,18.5L329.9,9.7L334.7,7L339.5,6.8L342.3,11.2L340.7,13.5L338.5,15.8L335.3,15.4L331.9,17.8L336.4,17.3L338.1,18.6L340.7,16.3L342.4,16.7L342.1,18.1L340.9,22.2L343.4,21.7L346.9,27.1L350.8,26.8L349.9,27.9L351.6,28.5L355.9,38.2L353.6,37.7L353.5,39L352.4,38.9L353,40.4L351.1,44.9L347.8,48.7L344.7,47.4L343.5,45.1L344.2,41.5L343.2,42.3L349.6,33.5L352,35.2L353.1,31.8L347.1,34L349,29.6L347.2,29.4L347.2,31.9L342.6,36.8L341.4,35.6L340,38.6Z";
function mlbGlobe(cv,{league,first,onLeague,onPick}){
  const W=360,H=318,CX=180,CY=150,R=136,K=58*Math.PI/180/150,PI=Math.PI,cx=cv.getContext('2d'),dpr=Math.min(4,Math.min(3,devicePixelRatio||1)*Math.max(1,cv.clientWidth/W)); // PC에서 크게 보일 때도 흐리지 않게
  cv.width=W*dpr;cv.height=H*dpr;
  const vec=(x,y)=>{const u=x-180,v=y-111,d=Math.hypot(u,v)||1e-6,a=d*K,s=Math.sin(a)/d;return[u*s,v*s,Math.cos(a)]};
  const path=p=>p.split('M').filter(Boolean).map(q=>q.replace('Z','').split('L').map(c=>vec(...c.split(',').map(Number))));
  const us=path(MLB_MAP.o),st=path(MLB_MAP.b),ca=path(MLB_CA),teams=MLB_TEAMS.map(t=>({t,p:vec(t.x,t.y),f:t.div[0]==='A'?0:PI}));
  const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,now=()=>performance.now(),face=l=>l==='A'?0:PI;
  let yaw=-face(league),tilt=0,v=0,lg=league,sel=null,selAt=0,move=null,raf=0,drag=null;
  const turn=([x,y,z],f)=>{const a=yaw+f,c=Math.cos(a),s=Math.sin(a),X=x*c+z*s,Z=z*c-x*s,ct=Math.cos(tilt),sn=Math.sin(tilt);return[X,y*ct-Z*sn,Z*ct+y*sn]};
  // 손그림 느낌: 모든 선을 자리에 따라 1~2px씩 흔들고, 도는 동안에는 0.13초마다 조금씩 다르게 흔들어 선이 살아 움직임
  const INK='#111',PAPER='#F7F5EF';let sh=0;
  const wob=(x,y,k=1)=>[x+k*(Math.sin(y*.13+sh)+.6*Math.sin(x*.21+y*.09+sh*2)),y+k*(Math.sin(x*.12+sh*1.7)+.6*Math.sin(y*.23-x*.07+sh))];
  const at=([x,y])=>wob(CX+x*R,CY+y*R,.8);
  const ink=(n,f,k=1)=>{cx.beginPath();for(let i=0;i<=n;i++)cx.lineTo(...wob(...f(i/n),k));cx.stroke()};
  const ring=(r,a,b)=>{cx.beginPath();for(let i=0;i<=120;i++){const t=a+(b-a)*i/120,q=r+1.5*Math.sin(t*3+sh)+.9*Math.sin(t*5+1+sh*2);cx.lineTo(CX+q*Math.cos(t),CY+q*Math.sin(t))}cx.stroke()}; // 한 번에 그은 듯한 동그라미
  const hatch=(()=>{const c=document.createElement('canvas'),g=c.getContext('2d'),S=28;c.width=c.height=S*dpr;g.scale(dpr,dpr);g.strokeStyle='rgba(17,17,17,.5)';g.lineWidth=1.1;
    for(const o of[0,7.6,13.5,21.4])for(const m of[-S,0,S]){g.beginPath();g.moveTo(o+m,S+1);g.quadraticCurveTo(o+m+S/2-1.2,S/2-1.2,o+m+S+1,-1);g.stroke()}
    const t=cx.createPattern(c,'repeat');t.setTransform(new DOMMatrix().scale(1/dpr));return t})(); // 캐나다 빗금
  const sea=[[-.55,.1],[.62,-.05],[-.5,.62],[.55,.6],[1.35,.2],[1.55,-.45],[1.75,.65]].flatMap(([a,b])=>[0,PI].map(f=>[a+f,b])); // 바다 물결 표시 자리(경도, 위도)
  // 땅 채우기: 뒷면으로 넘어간 점은 공 둘레 바깥으로 펼쳐 두고 공 모양으로 잘라 냄. 뒤쪽 한가운데를 품은 땅은 안팎이 뒤집히므로(넓이 부호로 알 수 있음) 바깥 원을 더해 되돌림
  const wind=q=>q.reduce((a,p,i)=>{const n=q[(i+1)%q.length];return a+p[0]*n[1]-n[0]*p[1]},0);
  const area=(rs,f)=>{for(const r of rs){const q=r.map(p=>{const t=turn(p,f);if(t[2]>=0)return t;const h=Math.hypot(t[0],t[1])||1e-6,m=(1+PI/2-Math.asin(Math.min(1,h)))/h;return[t[0]*m,t[1]*m,t[2]]});
    if(q.every(p=>p[2]<0))continue;r.w??=wind(r.map(p=>{const h=Math.hypot(p[0],p[1])||1e-6,m=Math.atan2(h,p[2])/h;return[p[0]*m,p[1]*m]}));
    cx.beginPath();q.forEach(p=>cx.lineTo(...at(p)));cx.closePath();if(wind(q)*r.w<0){cx.moveTo(CX+R*4,CY);cx.arc(CX,CY,R*4,0,7)}cx.fill('evenodd');cx.stroke()}};
  const line=(rs,f)=>{cx.beginPath();for(const r of rs){let on=false;for(const p of r){const q=turn(p,f);if(q[2]>0){cx[on?'lineTo':'moveTo'](...at(q));on=true}else on=false}}cx.stroke()};
  const grid=[];for(let i=0;i<12;i++){const a=i*PI/6;grid.push(Array.from({length:25},(_,n)=>{const b=(n/24-.5)*PI;return[Math.cos(b)*Math.sin(a),Math.sin(b),Math.cos(b)*Math.cos(a)]}))}
  for(const b of[-PI/3,-PI/6,0,PI/6,PI/3])grid.push(Array.from({length:49},(_,n)=>{const a=n/24*PI;return[Math.cos(b)*Math.sin(a),Math.sin(b),Math.cos(b)*Math.cos(a)]}));
  const cap=Array.from({length:37},(_,n)=>{const a=n/18*PI,b=.3;return[Math.sin(b)*Math.sin(a),-Math.cos(b),Math.sin(b)*Math.cos(a)]}); // 북극 얼음: 캐나다 땅이 잘린 끝을 덮음
  const flag=(t,x,y,k)=>{const left=x>CX+60,d=left?-1:1,s=k<.45?k/.45*1.18:k<.72?1.18-(k-.45)/.27*.22:.96+(k-.72)/.28*.04,w=Math.sin(now()/170)*(1-k)*3;
    cx.save();cx.translate(x,y);cx.scale(s,s);cx.lineWidth=2;cx.strokeStyle=INK;cx.lineCap=cx.lineJoin='round';cx.beginPath();cx.moveTo(0,0);cx.quadraticCurveTo(-1.4,-20,.4,-42);cx.stroke();
    cx.fillStyle=t.color;cx.beginPath();cx.moveTo(0,-41);cx.quadraticCurveTo(d*26,-38,d*54,-29.5+w);cx.quadraticCurveTo(d*24,-22,-d*.6,-18);cx.closePath();cx.fill();cx.stroke();
    cx.fillStyle=t.fg||'#fff';cx.font='12.5px "Qrun Hand",Pretendard,sans-serif';cx.textAlign='center';cx.textBaseline='middle';cx.fillText(t.ab,d*18,-29);cx.restore()};
  function draw(){
    sh=calm?0:Math.floor(now()/130)%5*1.3;
    cx.setTransform(dpr,0,0,dpr,0,0);cx.clearRect(0,0,W,H);cx.lineCap=cx.lineJoin='round';cx.strokeStyle=INK;cx.lineWidth=2;
    ring(R+9,-PI/2-.06,PI/2); // 지구본 틀
    ink(4,k=>[CX-5,CY+R+3+k*15],.5);ink(4,k=>[CX+5,CY+R+9+k*9],.5);
    ink(60,k=>[CX+50*Math.cos(k*6.6-1.2),309+6*Math.sin(k*6.6-1.2)],.6); // 받침대
    cx.save();cx.beginPath();cx.arc(CX,CY,R,0,7);cx.clip();
    cx.lineWidth=.9;cx.strokeStyle='rgba(17,17,17,.16)';line(grid,0);
    cx.strokeStyle=INK;cx.lineWidth=1.2;for(const[a,b]of sea){const q=turn([Math.cos(b)*Math.sin(a),Math.sin(b),Math.cos(b)*Math.cos(a)],0);if(q[2]<.3)continue;const[x,y]=at(q),w=q[2];cx.beginPath();cx.moveTo(x-9*w,y);cx.quadraticCurveTo(x-5*w,y-5,x,y);cx.quadraticCurveTo(x+5*w,y+4,x+9*w,y-1);cx.stroke()}
    for(const f of[0,PI]){cx.fillStyle=PAPER;cx.strokeStyle=INK;cx.lineWidth=1.2;area(ca,f);cx.fillStyle=hatch;area(ca,f)}
    cx.fillStyle=PAPER;area([cap],0);
    for(const f of[0,PI]){cx.fillStyle=PAPER;cx.strokeStyle=INK;cx.lineWidth=2;area(us,f);cx.strokeStyle='rgba(17,17,17,.38)';cx.lineWidth=.9;line(st,f)}
    cx.restore();cx.strokeStyle=INK;cx.lineWidth=2;ring(R,-.9,5.65);
    const ds=teams.map(o=>({o,q:turn(o.p,o.f)})).filter(d=>d.q[2]>.08).sort((a,b)=>a.q[2]-b.q[2]);
    for(const{o,q}of ds){cx.beginPath();cx.arc(...at(q),(2.8+2.9*q[2])*(o.t===sel?1.25:1),0,7);cx.fillStyle=o.t.color;cx.fill();cx.strokeStyle=INK;cx.lineWidth=1.3;cx.stroke()}
    const s=ds.find(d=>d.o.t===sel);if(s)flag(sel,...at(s.q),calm?1:Math.min(1,Math.max(0,(now()-selAt)/460)));
  }
  const near=l=>{const b=-face(l);return b+Math.round((yaw-b)/(2*PI))*2*PI}; // 지금 자리에서 가장 가까운 그 리그 앞면
  function side(){const l=Math.cos(yaw)>=0?'A':'N';if(l!==lg){lg=l;sel=null;onLeague(l)}}
  function glide(y,t,ms,done){v=0;move={y0:yaw,t0:tilt,y1:y,t1:t,s:now(),ms:calm?0:ms,done};run()}
  function step(){
    raf=0;let more=false;
    if(move){const m=move,k=m.ms?Math.min(1,(now()-m.s)/m.ms):1,e=1-(1-k)**3;yaw=m.y0+(m.y1-m.y0)*e;tilt=m.t0+(m.t1-m.t0)*e;if(k<1)more=true;else{move=null;m.done&&m.done()}}
    else if(!drag&&Math.abs(v)>.002){yaw+=v;v*=.955;tilt*=.94;more=true;if(Math.abs(v)<=.002){const b=near(lg),d=yaw-b;if(Math.abs(d)>.45)glide(b+Math.sign(d)*.45,0,480)}} // 빈 바다에서 멈추면 지도 쪽으로 조금 되돌림
    if(!sel||!move)side();
    if(sel&&!calm&&now()-selAt<460)more=true;
    draw();if(more||move)run();
  }
  const run=()=>{if(!raf)raf=requestAnimationFrame(step)};
  const pos=e=>{const r=cv.getBoundingClientRect(),k=W/r.width;return[(e.clientX-r.left)*k,(e.clientY-r.top)*k]};
  const aim=o=>[-o.f-Math.atan2(o.p[0],o.p[2])*.85,Math.max(-.4,Math.min(.4,Math.asin(o.p[1])*.6))]; // 그 구단이 앞으로 오는 방향
  const pick=t=>{const[b,tl]=aim(teams.find(o=>o.t===t)),y=b+Math.round((yaw-b)/(2*PI))*2*PI,l=t.div[0];
    sel=t;selAt=Infinity;if(l!==lg){lg=l;onLeague(l)}
    glide(y,tl,420+Math.abs(y-yaw)*160,()=>{selAt=now();run()});onPick(t)};
  cv.addEventListener('pointerdown',e=>{const[x]=pos(e);move=null;v=0;drag={x,x0:x,t:now(),far:0};try{cv.setPointerCapture(e.pointerId)}catch{}});
  cv.addEventListener('pointermove',e=>{if(!drag)return;const[x]=pos(e),d=(x-drag.x)/R,dt=Math.max(8,now()-drag.t);drag.far=Math.max(drag.far,Math.abs(x-drag.x0));if(drag.far<5)return;yaw+=d;v=v*.4+d/dt*16*.6;drag.x=x;drag.t=now();run()});
  const up=e=>{if(!drag)return;const g=drag;drag=null;if(now()-g.t>90)v=0;
    if(e.type==='pointerup'&&g.far<5){const[x,y]=pos(e);let best=null,bd=20;for(const o of teams){const q=turn(o.p,o.f);if(q[2]<.08)continue;const[a,b]=at(q),d=Math.hypot(a-x,b-y);if(d<bd){bd=d;best=o.t}}if(best)pick(best);return}
    v=calm?0:Math.max(-.22,Math.min(.22,v));if(Math.abs(v)<=.002)v=v<0?-.0021:.0021;run()};
  cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
  if(first){sel=first;[yaw,tilt]=aim(teams.find(o=>o.t===first));draw()} // 구단페이지에서 돌아오면 고른 구단 그대로
  else if(!calm){yaw-=2.6;glide(-face(league),0,1000)}else draw(); // 열 때 한 번 돌면서 나타남
  document.fonts?.load('12.5px "Qrun Hand"').then(run,()=>{}); // 깃발 글씨
  return{show(l){lg=l;sel=null;glide(near(l)+(near(l)>yaw||calm?0:2*PI),0,750)}};
}
