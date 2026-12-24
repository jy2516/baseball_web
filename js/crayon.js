/* [DOODLE-02] 손그림과 크레파스: 캔버스에 검정 펜 선(ink)을 긋고 크레파스(fill)로 문질러 칠함. 모양은 css/doodle.css
 * 그림: 홈 야구장 stadium(움직이는 관중·투수·타자는 js/ballpark.js), 뉴스 신문의 도시 속 볼파크 city, MLB 신문의 항목별 그림 news, 플레이북 야구장 field, 분석 글 막대 thumb, 신문 종이 paperBg, 구단 유니폼 jersey
 * 선 떨림은 정해 둔 씨앗(seed)으로 만들어서 다시 그려도 늘 같은 그림. mount*는 칸 크기가 바뀔 때만 다시 그림
 * 특정 선수나 구장을 그린 것이 아님 */
const Crayon=(()=>{
  let s=7;const rnd=()=>{s=(s*16807)%2147483647;return s/2147483647},j=a=>(rnd()-.5)*2*a,seed=n=>{s=n*7919+13};
  let tooth;
  function grain(){if(tooth)return tooth;const keep=s;s=91;const n=256,c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d'),d=x.createImageData(n,n);
    const g=m=>{const a=Float32Array.from({length:m*m},rnd);return(u,v)=>{const X=u*m/n,Y=v*m/n,i=X|0,k=Y|0,f=X-i,h=Y-k,q=(p,o)=>a[(o%m)*m+p%m];return(q(i,k)*(1-f)+q(i+1,k)*f)*(1-h)+(q(i,k+1)*(1-f)+q(i+1,k+1)*f)*h}};
    const A=g(128),B=g(64),C=g(20);
    for(let y=0;y<n;y++)for(let X=0;X<n;X++){const v=A(X,y)*.5+B(X,y)*.3+C(X,y)*.2,o=(y*n+X)*4;d.data[o+3]=Math.max(0,Math.min(255,(v-.53)*2300))}
    x.putImageData(d,0,0);s=keep;return tooth=c}
  const flat=p=>typeof p[0]==='number'?ell(...p):p;
  const ell=(x,y,rx,ry=rx,n=28)=>Array.from({length:n},(_,i)=>[x+Math.cos(i/n*6.283)*rx,y+Math.sin(i/n*6.283)*ry]);
  // 색칠: 한쪽으로 문지른 줄. 끝이 조금씩 삐져나오고 종이 결만큼 덜 묻음. 필요한 넓이만큼만 작업판을 씀
  const pad=document.createElement('canvas'),pc=pad.getContext('2d');
  function fill(ctx,poly,col,{a=-.5,w=5,gap=.62,out=1.6,press=.9}={}){
    poly=flat(poly);const T=ctx.getTransform(),K=T.a,m=w+out*2+2,xs=poly.map(p=>p[0]),ys=poly.map(p=>p[1]);
    const px=Math.max(0,Math.floor((Math.min(...xs)-m)*K+T.e)),py=Math.max(0,Math.floor((Math.min(...ys)-m)*K+T.f));
    const W=Math.min(ctx.canvas.width,Math.ceil((Math.max(...xs)+m)*K+T.e))-px,H=Math.min(ctx.canvas.height,Math.ceil((Math.max(...ys)+m)*K+T.f))-py;if(W<=0||H<=0)return;
    if(pad.width<W||pad.height<H){pad.width=Math.max(pad.width,W);pad.height=Math.max(pad.height,H)}
    const c=pc;c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='source-over';c.clearRect(0,0,W,H);c.setTransform(K,0,0,K,T.e-px,T.f-py);
    c.strokeStyle=col;c.lineCap=c.lineJoin='round';
    const co=Math.cos(a),si=Math.sin(a),R=poly.map(([x,y])=>[x*co+y*si,-x*si+y*co]),v=R.map(p=>p[1]),y1=Math.max(...v),Q=(x,y)=>[x*co-y*si,x*si+y*co];let dir=1;
    for(let y=Math.min(...v)+w*.3;y<y1;y+=w*gap*(1+j(.18))){
      const X=[];R.forEach((p,i)=>{const q=R[(i+1)%R.length];if((p[1]<=y)!==(q[1]<=y))X.push(p[0]+(y-p[1])/(q[1]-p[1])*(q[0]-p[0]))});X.sort((m,n)=>m-n);
      for(let i=0;i+1<X.length;i+=2){let u=X[i]+w*.35-j(out)-out*.4,e=X[i+1]-w*.35+j(out)+out*.4;if(e<u)u=e=(u+e)/2;if(dir<0)[u,e]=[e,u];
        const n=Math.max(2,Math.ceil(Math.abs(e-u)/60));c.globalAlpha=press*(.72+rnd()*.28);c.lineWidth=w*(.85+rnd()*.35);c.beginPath();c.moveTo(...Q(u,y));
        for(let m=1;m<=n;m++)c.lineTo(...Q(u+(e-u)*m/n,y+j(w*.16)));c.stroke()}
      dir=-dir}
    c.setTransform(1,0,0,1,0,0);c.globalAlpha=.82;c.globalCompositeOperation='destination-out';const pt=c.createPattern(grain(),'repeat');pt.setTransform(new DOMMatrix().translate(rnd()*200|0,rnd()*200|0).scale(K*.8));c.fillStyle=pt;c.fillRect(0,0,W,H);
    ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(pad,0,0,W,H,px,py,W,H);ctx.restore()}
  // 펜 선: 살짝 떨리고 끝이 조금 지나침
  function ink(ctx,pts,{w=2,close=false,col='#111',wob=1}={}){pts=flat(pts);if(close)pts=[...pts,pts[0],[pts[0][0]+(pts[1][0]-pts[0][0])*.15,pts[0][1]+(pts[1][1]-pts[0][1])*.15]];
    const P=[];pts.forEach((p,i)=>{if(!i){P.push(p);return}const q=pts[i-1],n=Math.max(pts.length<9?4:1,Math.round(Math.hypot(p[0]-q[0],p[1]-q[1])/22));for(let m=1;m<=n;m++)P.push([q[0]+(p[0]-q[0])*m/n+j(wob),q[1]+(p[1]-q[1])*m/n+j(wob)])});
    ctx.save();ctx.strokeStyle=col;ctx.lineWidth=w;ctx.lineCap=ctx.lineJoin='round';ctx.beginPath();ctx.moveTo(...P[0]);for(let i=1;i<P.length-1;i++)ctx.quadraticCurveTo(...P[i],(P[i][0]+P[i+1][0])/2,(P[i][1]+P[i+1][1])/2);ctx.lineTo(...P.at(-1));ctx.stroke();ctx.restore()}
  const paper=(ctx,poly)=>{poly=flat(poly);ctx.save();ctx.fillStyle='#F7F5EF';ctx.beginPath();poly.forEach((p,i)=>ctx[i?'lineTo':'moveTo'](...p));ctx.fill();ctx.restore()};
  const shape=(ctx,poly,col,o={})=>{poly=flat(poly);paper(ctx,poly);if(col)fill(ctx,poly,col,o);ink(ctx,poly,{close:true,w:o.lw||2,wob:o.wob??.7})};
  const make=(W,H,k=2)=>{const c=document.createElement('canvas');c.width=Math.round(W*k);c.height=Math.round(H*k);c.style.cssText=`width:${W}px;height:${H}px`;const x=c.getContext('2d');x.scale(k,k);return[c,x]};
  // 졸라맨 선수
  function man(ctx,x,y,h,col,pose){const u=h/40,p=(a,b)=>[x+a*u,y+b*u],L=(...q)=>ink(ctx,q.map(v=>p(...v)),{w:2,wob:.4});
    const body=[[-5,-26],[5,-26],[6,-12],[-6,-12]].map(v=>p(...v));shape(ctx,body,col,{w:3.4*u,a:1.2,wob:.4,out:1});
    if(pose==='pitch'){L([-4,-12],[-8,0],[-12,0]);L([4,-12],[13,-9],[14,-3]);L([-4,-24],[-13,-30],[-10,-38]);L([4,-24],[12,-20])}
    else if(pose==='bat'){L([-4,-12],[-8,0]);L([4,-12],[8,0]);L([-4,-24],[7,-22],[11,-27]);L([4,-24],[11,-27]);ink(ctx,[p(10,-26),p(19,-45)],{w:4.4,wob:.2});ink(ctx,[p(10.5,-27),p(18.7,-44)],{w:1.8,col:'#E3B26B',wob:.2})}
    else if(pose==='run'){L([-3,-12],[-10,-5],[-17,-8]);L([4,-12],[11,-7],[8,1]);L([-4,-24],[-12,-19]);L([4,-24],[11,-19],[15,-25])}
    else if(pose==='cheer'){L([-4,-12],[-5,0]);L([4,-12],[5,0]);L([-4,-24],[-12,-35]);L([4,-24],[12,-35])}
    else if(pose==='set'){L([-3,-12],[-4,0]);L([3,-12],[4,0]);L([-4,-24],[-8,-18],[0,-19]);L([4,-24],[8,-18],[0,-19])}
    else if(pose==='wind'){L([-3,-12],[-4,0]);L([4,-12],[11,-15],[9,-5]);L([-4,-24],[-9,-34],[-1,-44]);L([4,-24],[9,-34],[1,-44])}
    else if(pose==='throw'){L([-4,-12],[-12,-5],[-16,-9]);L([4,-12],[9,-6],[8,1]);L([-4,-24],[4,-15],[11,-12]);L([4,-24],[13,-24],[10,-18])}
    else if(pose==='hi'||pose==='hi2'){L([-4,-12],[-5,0]);L([4,-12],[5,0]);L([-4,-24],[-11,-15]);L([4,-24],[12,-32],pose==='hi'?[8,-43]:[19,-41])}
    else if(pose==='swing'){L([-4,-12],[-10,0]);L([4,-12],[10,0]);L([-4,-24],[4,-19],[12,-20]);L([4,-24],[12,-20]);ink(ctx,[p(11,-20),p(33,-21)],{w:4.4,wob:.2});ink(ctx,[p(12.5,-20),p(32,-21)],{w:1.8,col:'#E3B26B',wob:.2})}
    else if(pose==='follow'){L([-4,-12],[-10,0]);L([4,-12],[9,0]);L([-4,-24],[-9,-29],[-5,-34]);L([4,-24],[3,-30],[-5,-34]);ink(ctx,[p(-6,-33),p(-22,-42)],{w:4.4,wob:.2});ink(ctx,[p(-7,-33.6),p(-21,-41.5)],{w:1.8,col:'#E3B26B',wob:.2})}
    else{L([-4,-12],[-7,0]);L([4,-12],[7,0]);L([-4,-24],[-11,-15]);L([4,-24],[11,-15])}
    shape(ctx,ell(...p(0,-32),6.3*u),'#F6CFA8',{w:3*u,wob:.3,press:.7,out:.5});
    const cap=[[-7,-34],[-6,-39],[0,-41],[6,-39],[7,-34]].map(v=>p(...v));shape(ctx,cap,col,{w:3*u,wob:.3,out:.6});L([5,-34],[12,-33]);
    ctx.fillStyle='#111';for(const e of[1,4]){ctx.beginPath();ctx.arc(...p(e,-31),.8*u,0,7);ctx.fill()}ink(ctx,[p(0,-28.6),p(2.5,-27.6),p(5,-28.8)],{w:1.3,wob:.1})}
  function ball(ctx,x,y,r,lw=2){paper(ctx,ell(x,y,r));ink(ctx,ell(x,y,r),{close:true,w:lw,wob:r*.03});
    for(const d of[-1,1]){const A=[];for(let i=-3;i<=3;i++){const t=i/3*.95;A.push([x+d*(r*1.25-Math.cos(t)*r*.85),y+Math.sin(t)*r*.88])}ink(ctx,A,{col:'#D7263D',w:lw*.8,wob:.2});A.slice(1,-1).forEach(q=>ink(ctx,[[q[0]-r*.13,q[1]-r*.05*d],[q[0]+r*.13,q[1]+r*.05*d]],{col:'#D7263D',w:lw*.7,wob:.1}))}}
  const C={grass:'#7DB45A',grass2:'#5E9C48',dirt:'#DDA05F',sky:'#86BCE6',sun:'#F7C331',red:'#E2453C',blue:'#3D6FC4',org:'#F08A34',yel:'#F5C93B',pur:'#8E62B5',grn:'#4E9B4A',gray:'#A9AFB8'};
  // 홈 야구장. bb: 전광판 아래 끝. 관중 뒤(back)와 앞(front)을 따로 그려서 돌려주고, 관중·투수·타자는 js/ballpark.js가 그 사이와 위에 그림
  function stadium(W,H,bb,k){const[back,bx]=make(W,H,k),[front,fx]=make(W,H,k);let x=bx;seed(5);const pc=W>600,m=W/2,hw=pc?500:W*.47,gy=bb+(pc?72:44),u=pc?1.75:1;
    fill(x,[[-8,-6],[W+8,-6],[W+8,gy-20],[-8,gy-20]],C.sky,{w:pc?13:9,gap:pc?1.05:1,a:-.22,press:.75});
    const cl=(X,Y,z)=>{const q=[];for(let i=0;i<=40;i++){const t=i/40*6.283,b=1+.16*Math.abs(Math.sin(t*3));q.push([X+Math.cos(t)*26*z*b,Y+Math.sin(t)*11*z*b])}paper(x,q);ink(x,q,{close:true,wob:.3})};
    if(pc){const sx=m-590,sy=225;shape(x,ell(sx,sy,34),C.sun,{w:7});for(let i=0;i<12;i++){const t=i/12*6.283;ink(x,[[sx+Math.cos(t)*43,sy+Math.sin(t)*43],[sx+Math.cos(t)*57,sy+Math.sin(t)*57]],{col:C.org,w:4})}cl(m+570,70,2);cl(m+640,190,1.3);cl(m-820,110,1.6)}
    else{shape(x,ell(36,20,11),C.sun,{w:4});for(let i=0;i<10;i++){const t=i/10*6.283;ink(x,[[36+Math.cos(t)*15,20+Math.sin(t)*15],[36+Math.cos(t)*20,20+Math.sin(t)*20]],{col:C.org,w:2.4,wob:.3})}cl(W-58,20,1);cl(94,22,.6)}
    // 관중석
    const st=pc?gy-130:gy-70;shape(x,[[-10,st],[W+10,st],[W+10,gy],[-10,gy]],'#C9CDD6',{w:pc?9:6,gap:.95,press:.6});
    const r=pc?9:6.5,rows=pc?5:4,fans=[]; // 관중 자리. c 색 번호, v 그림 번호, up 팔 든 사람
    for(let R=0;R<rows;R++)for(let X=(R%2)*r*1.4-4;X<W+r;X+=r*2.75){const y=st+r*1.2+R*r*2.6+j(1);if(pc&&Math.abs(X-m)<445&&y<bb-6)continue;if(!pc&&X>14&&X<W-14&&y<bb-6)continue;fans.push({x:X,y,c:(rnd()*7)|0,v:(rnd()*3)|0,up:rnd()<.22})}
    x=fx;
    for(const d of[-1,1])shape(x,(X=>[[X-5*u,bb-8],[X+5*u,bb-8],[X+5*u,gy],[X-5*u,gy]])(m+d*(pc?210:W*.25)),'#3A4A78',{w:4,a:1.4});
    shape(x,[[-10,gy-4],[W+10,gy-4],[W+10,gy+9*u],[-10,gy+9*u]],C.grass2,{w:5*u,a:.1});
    if(pc)for(const d of[-1,1]){const X=m+d*525;shape(x,[[X-5,120],[X+5,120],[X+7,gy-4],[X-7,gy-4]],C.gray,{w:5,a:1.4});shape(x,[[X-52,66],[X+52,66],[X+52,122],[X-52,122]],'#3A4A78',{w:8});for(let i=0;i<4;i++)for(let n=0;n<2;n++)shape(x,ell(X-36+i*24,81+n*26,9),C.yel,{w:4,lw:1.6})}
    // 잔디와 흙
    const f0=gy+9*u,hy=H-(pc?22:13),y1=f0+(hy-f0)*.47,y2=f0+(hy-f0)*.12;
    fill(x,[[-10,f0],[W+10,f0],[W+10,H+8],[-10,H+8]],C.grass,{w:pc?13:9,gap:.72,a:-.12,passes:1});
    const D=[[m,hy+(pc?14:9)],[m+hw*1.02,y1+2]];for(let i=0;i<=12;i++){const t=i/12*Math.PI;D.push([m+Math.cos(t)*hw,y1-Math.sin(t)*(y1-y2+6*u)])}
    shape(x,D,C.dirt,{w:pc?10:7,a:.15,gap:.6});
    const h=[m,hy],b1=[m+hw*.74,y1],b2=[m,y2+3*u],b3=[m-hw*.74,y1],sh=(p,z)=>[m+(p[0]-m)*z,(hy+y2)/2+(p[1]-(hy+y2)/2)*z];
    shape(x,[h,b1,b2,b3].map(p=>sh(p,.8)),C.grass,{w:pc?10:7,gap:.6,a:-.12});
    for(const b of[b1,b3])ink(x,[h,[h[0]+(b[0]-h[0])*1.75,h[1]+(b[1]-h[1])*1.75]],{col:'#fff',w:3.4,wob:.8});
    shape(x,ell(m,(hy+y2)/2+4*u,17*u,6*u),C.dirt,{w:4,lw:1.6});
    const bag=(p,z=1)=>{const q=[[p[0]-8*u*z,p[1]],[p[0],p[1]-4*u*z],[p[0]+8*u*z,p[1]],[p[0],p[1]+4*u*z]];x.save();x.fillStyle='#fff';x.beginPath();q.forEach((v,i)=>x[i?'lineTo':'moveTo'](...v));x.fill();x.restore();ink(x,q,{close:true,wob:.3})};[b1,b2,b3].forEach(p=>bag(p));bag(h,1.2);
    const mh=pc?68:41;man(x,m-hw*.36,y1-3*u,mh*.92,C.org,'cheer');man(x,b1[0]-hw*.17,y1+9*u,mh*.95,C.red,'run');
    return{back,front,fans,W,H,k,u,r,m,hw,st,gy,f0,y1,mh,plate:[m,hy],mound:[m+2,(hy+y2)/2+5*u],box:[m-27*u,hy+u]}}
  // 플레이북 야구장 (viewBox 0 32 320 254)
  function field(W,k){const z=W/320,[c,x]=make(W,Math.round(254*z),k);seed(9);x.scale(z,z);x.translate(0,-32);
    const arc=(cx,cy,r,a,b,n=30)=>Array.from({length:n+1},(_,i)=>{const t=a+(b-a)*i/n;return[cx+Math.cos(t)*r,cy+Math.sin(t)*r]}),P=Math.PI;
    const g=[[160,240],...arc(160,240,200,-P*.75,-P*.25)];
    fill(x,g,C.grass,{w:8,gap:.68,a:-.5});fill(x,[...arc(160,240,200,-P*.75,-P*.25),...arc(160,240,190,-P*.25,-P*.75)],C.dirt,{w:4});ink(x,g,{close:true,w:2.2});
    shape(x,[[160,240],...arc(160,240,122,-P*.75,-P*.25)],C.dirt,{w:7,gap:.62,a:.35});
    shape(x,[[160,227],[202,185],[160,143],[118,185]],C.grass,{w:6,a:-.5,gap:.6});
    ink(x,[[160,240],[21,101]],{col:'#fff',w:3});ink(x,[[160,240],[299,101]],{col:'#fff',w:3});
    shape(x,ell(160,186,12),C.dirt,{w:4});shape(x,ell(160,240,14),C.dirt,{w:4});
    const q=(X,Y,r=7)=>{const v=[[X-r,Y],[X,Y-r],[X+r,Y],[X,Y+r]];x.fillStyle='#fff';x.beginPath();v.forEach((o,i)=>x[i?'lineTo':'moveTo'](...o));x.fill();ink(x,v,{close:true,wob:.3})};q(215,185);q(160,130);q(105,185);
    const hp=[[154,235],[166,235],[166,240],[160,246],[154,240]];x.fillStyle='#fff';x.beginPath();hp.forEach((o,i)=>x[i?'lineTo':'moveTo'](...o));x.fill();ink(x,hp,{close:true,wob:.3});
    man(x,138,248,32,C.red,'bat');man(x,234,192,28,C.red,'run');man(x,92,118,24,C.blue,'stand');man(x,222,112,24,C.blue,'cheer');ball(x,176,207,3.4,1.2);
    return c}

  // 드론에서 내려다본 도시 속 볼파크: 외야가 트인 벽돌 구장
  function city(W,H,k){const[c,x]=make(W,H,k);seed(31);const z=W/330,m=W/2,cy=H*.525,rx=W*.315,ry=H*.275;
    const pal=['#F0A05A','#E8776B','#8FB4DE','#F4D06A','#B79AD1','#A9AFB8','#9CC58B','#E9C7A0'];
    x.save();x.beginPath();x.rect(4,4,W-8,H-8);x.clip();fill(x,[[4,4],[W-4,4],[W-4,H*.17],[4,H*.17]],C.sky,{w:8*z,a:-.15,press:.8,out:.5});
    fill(x,[[4,H*.16],[W-4,H*.16],[W-4,H-4],[4,H-4]],'#D9D3C3',{w:9*z,a:-.35,press:.6,out:.5});
    // 먼 산, 강
    const mt=[[4,H*.18]];for(let i=0;i<=12;i++)mt.push([4+i*(W-8)/12,H*(.12+.04*Math.sin(i*1.7))]);mt.push([W-4,H*.18]);shape(x,mt,'#7FAE74',{w:5*z,lw:1.6});
    const rv=[[4,H*.235],[W*.3,H*.215],[W*.62,H*.235],[W-4,H*.205],[W-4,H*.265],[W*.62,H*.295],[W*.3,H*.27],[4,H*.295]];shape(x,rv,'#6FA9DD',{w:5*z,a:0,lw:1.6});
    // 길
    const road=(p,w)=>{ink(x,p,{w:w+3,wob:.6});ink(x,p,{w,col:'#B9BCC2',wob:.3});x.save();x.setLineDash([5*z,5*z]);ink(x,p,{w:1.4,col:'#fff',wob:.2});x.restore()};
    road([[-8,H*.955],[W*.3,H*.965],[W*.7,H*.965],[W+8,H*.95]],10*z);
    // 건물: 앞면, 옆면, 지붕
    const bd=(X,Y,w,h,col)=>{const d=w*.3,q=d*.55;shape(x,[[X+w,Y],[X+w+d,Y-q],[X+w+d,Y-q-h],[X+w,Y-h]],'#8B8F99',{w:3.4*z,lw:1.5,a:1.3});shape(x,[[X,Y-h],[X+d,Y-h-q],[X+w+d,Y-h-q],[X+w,Y-h]],'#F3EAD2',{w:3.4*z,lw:1.5});
      shape(x,[[X,Y],[X,Y-h],[X+w,Y-h],[X+w,Y]],col,{w:4*z,lw:1.6,a:1.2});
      x.fillStyle='#111';const nx=w>13*z?3:2,ny=Math.max(1,Math.floor(h/(7*z))-0);for(let a=0;a<nx;a++)for(let b=0;b<ny;b++){if(rnd()<.12)continue;x.fillRect(X+w*(a+.5)/nx-1.1*z,Y-h+4*z+b*6.6*z+j(.4),2.2*z,2.7*z)}};
    // 볼파크 자리와 외야 너머 강까지는 건물 없이 트여 있음
    const clear=(X,Y,w,h)=>[[X,Y],[X+w*1.3,Y],[X,Y-h],[X+w*1.3,Y-h],[X+w/2,Y]].every(([a,b])=>((a-m)/(rx+9*z))**2+((b-cy-8*z)/(ry+24*z))**2>1&&!(b<cy&&Math.abs(a-m)<rx*.93));
    for(const Y of[.355,.43,.52,.62,.72,.82,.895]){for(let X=8*z+rnd()*6*z;X<W-24*z;){const w=(11+rnd()*8)*z,h=(Y<.4?12+rnd()*13:15+rnd()*20)*z;if(clear(X,H*Y,w,h)&&rnd()>.1)bd(X,H*Y,w,h,pal[(rnd()*8)|0]);else if(clear(X,H*Y,7*z,9*z)){shape(x,ell(X+4*z,H*Y-6*z,4.6*z,5*z,14),C.grn,{w:3*z,lw:1.4,wob:.4});ink(x,[[X+4*z,H*Y-1*z],[X+4*z,H*Y+3*z]],{w:1.8,wob:.1})}
      X+=w*1.3+(2+rnd()*5)*z}}
    // 볼파크: 내야를 감싼 U자 관중석, 트인 외야, 벽돌 파사드. 각도 t는 아래(홈 뒤)가 90도
    const R=Math.PI/180,T0=-14,T1=194,at=(t,p=1,q=p)=>[m+Math.cos(t*R)*rx*p,cy+Math.sin(t*R)*ry*q],span=(p,q,n=40,u=T0,v=T1)=>Array.from({length:n+1},(_,i)=>at(u+(v-u)*i/n,p,q));
    for(let i=0;i<9;i++){const X=m-rx*.72+i*rx*.18,Y=cy-ry*(.93+.2*Math.sin((i+.5)/9*Math.PI));shape(x,ell(X,Y,5.4*z,5.6*z,14),i%3?C.grn:'#8CB95A',{w:3*z,lw:1.4,wob:.4})} // 외야 뒤 나무
    // 그라운드: 아래는 관중석 안쪽, 위는 외야 담장
    const pt=([p,q])=>[m+p*rx,cy+q*ry],mix=(A,f)=>{const g=f*(A.length-1),i=Math.min(A.length-2,g|0),e=g-i;return[A[i][0]+(A[i+1][0]-A[i][0])*e,A[i][1]+(A[i+1][1]-A[i][1])*e]};
    const inner=[[.72,-.30],[.57,-.04],[.40,.24],[.24,.48],[.10,.62],[-.10,.62],[-.24,.48],[-.40,.24],[-.57,-.04],[-.72,-.30]].map(pt),fence=[[-.72,-.30],[-.66,-.62],[-.34,-.90],[.10,-1.0],[.44,-.88],[.72,-.56],[.72,-.30]].map(pt);
    shape(x,[...inner,...fence],C.grass,{w:5*z,a:-.2});
    const wl=[...fence].concat([...fence].reverse().map(([X,Y])=>[X,Y-5*z]));shape(x,wl,'#3F7F4C',{w:3*z,lw:1.5,wob:.3});
    const h=[m,cy+ry*.44],b1=[m+rx*.23,cy+ry*.195],b2=[m,cy-ry*.05],b3=[m-rx*.23,cy+ry*.195];
    const D=[[m,cy+ry*.56],[m+rx*.35,cy+ry*.16]];for(let i=1;i<8;i++){const t=i/8*Math.PI;D.push([m+Math.cos(t)*rx*.35,cy+ry*.16-Math.sin(t)*ry*.40])}D.push([m-rx*.35,cy+ry*.16]);shape(x,D,C.dirt,{w:4*z,lw:1.5,wob:.4});
    const o=[m,cy+ry*.195];shape(x,[h,b1,b2,b3].map(p=>[o[0]+(p[0]-o[0])*.72,o[1]+(p[1]-o[1])*.72]),C.grass,{w:4*z,lw:1.4,wob:.3});
    for(const d of[-1,1])ink(x,[h,[m+d*rx*.71,cy-ry*.32]],{col:'#fff',w:2,wob:.3});shape(x,ell(o[0],o[1],4.4*z,2.4*z),C.dirt,{w:2.5*z,lw:1.2,wob:.2});
    for(const p of[h,b1,b2,b3]){x.fillStyle='#fff';x.strokeStyle='#111';x.lineWidth=1.2;x.beginPath();x.moveTo(p[0],p[1]-2*z);x.lineTo(p[0]+3*z,p[1]);x.lineTo(p[0],p[1]+2*z);x.lineTo(p[0]-3*z,p[1]);x.closePath();x.fill();x.stroke()}
    for(const d of[-1,1])ink(x,[[m+d*rx*.72,cy-ry*.31],[m+d*rx*.72,cy-ry*.72]],{col:'#F2B705',w:2.6,wob:.1}); // 파울 폴
    // 외야 전광판: 글자 없이 불빛만
    {const X=m-rx*.36,Y=cy-ry*.98,w=30*z,t=17*z;for(const e of[-9,9])ink(x,[[X+e*z,Y+6*z],[X+e*z,Y-3*z]],{w:2.4,wob:.1});shape(x,[[X-w/2,Y-t],[X+w/2,Y-t],[X+w/2,Y-2*z],[X-w/2,Y-2*z]],'#3D5A9E',{w:3*z,lw:1.7,wob:.3});for(let r=0;r<2;r++)for(let i=0;i<6;i++){x.fillStyle=C.yel;x.fillRect(X-w/2+(4+i*4)*z,Y-t+(3.5+r*5)*z,2.2*z,2.4*z)}}
    // 관중석과 관중
    shape(x,[...span(1,1),...[...inner].reverse()],'#5C7EC0',{w:5*z,a:.2});const row=f=>span(1,1).map((o,i)=>{const n=mix(inner,i/40);return[n[0]+(o[0]-n[0])*f,n[1]+(o[1]-n[1])*f]});ink(x,row(.52),{w:1.4,wob:.5});
    const pe=[C.red,C.yel,'#fff',C.org,C.sky];for(const f of[.12,.3,.42,.64,.76,.9]){const A=row(f);for(let i=1;i<40;i++){const[X,Y]=mix(A,i/40+j(.004));x.fillStyle=pe[(rnd()*5)|0];x.beginPath();x.arc(X+j(.7),Y+j(.7),1.45*z,0,7);x.fill()}}
    // 벽돌 파사드: 아치 창, 크림색 처마
    const wall=23*z,up=(t,d)=>{const q=at(t);return[q[0],q[1]+d]},ring=(d,n=30,u=0,v=180)=>Array.from({length:n+1},(_,i)=>up(u+(v-u)*i/n,d));
    const arch=(X,Y,w,t,f)=>{const v=[[X-w,Y]];for(let i=0;i<=6;i++){const e=Math.PI-i/6*Math.PI;v.push([X+Math.cos(e)*w,Y-t+w-Math.sin(e)*w])}v.push([X+w,Y]);x.fillStyle=f;x.beginPath();v.forEach((o,i)=>x[i?'lineTo':'moveTo'](...o));x.fill();ink(x,v,{close:true,w:1.3,wob:.15})};
    shape(x,[...ring(wall),...ring(0).reverse()],'#C9694A',{w:3.6*z,a:.12,press:.95});
    shape(x,[...ring(4.6*z),...ring(0).reverse()],'#F3E3BD',{w:2.6*z,lw:1.4});
    for(let i=1;i<26;i++){const c=i/13-1,t=90-Math.asin(c)/R,[X,Y]=up(t,wall-2.6*z);if(Math.abs(c)>.17)arch(X,Y,2.7*z*Math.max(.45,Math.sqrt(1-c*c*.8)),12.5*z,'#FFE9A8')}
    // 정문: 박공지붕과 큰 아치, 양옆 초록 지붕 탑
    const tower=(X,Y,w,t)=>{shape(x,[[X-w,Y],[X-w,Y-t],[X+w,Y-t],[X+w,Y]],'#D07A55',{w:3*z,lw:1.7,a:.12,press:.95});shape(x,[[X-w-1.6*z,Y-t],[X,Y-t-12*z],[X+w+1.6*z,Y-t]],'#4E8E6A',{w:3*z,lw:1.7,wob:.3});arch(X,Y-t+13*z,w*.42,8*z,'#FFE9A8');ink(x,[[X,Y-t-12*z],[X,Y-t-20*z]],{w:1.6,wob:.1});shape(x,[[X,Y-t-20*z],[X+7*z,Y-t-18*z],[X,Y-t-15.6*z]],C.red,{w:2*z,lw:1.2,wob:.2})};
    for(const t of[38,142]){const[X,Y]=up(t,wall);tower(X,Y+.5*z,7.5*z,33*z)}
    {const Y=cy+ry+wall+1.5*z,w=19*z,t=26*z;shape(x,[[m-w,Y],[m-w,Y-t],[m+w,Y-t],[m+w,Y]],'#D07A55',{w:3.4*z,lw:1.8,a:.12,press:.95});shape(x,[[m-w-2*z,Y-t],[m,Y-t-10*z],[m+w+2*z,Y-t]],'#F3E3BD',{w:3*z,lw:1.8,wob:.3});arch(m,Y,5.4*z,17*z,'#6B4A3A');for(const d of[-1,1])arch(m+d*12.6*z,Y,3.4*z,13*z,'#6B4A3A');ink(x,ell(m,Y-t-3.6*z,2.6*z,2.6*z),{close:true,w:1.4,wob:.1});ink(x,[[m-w,Y-t+4*z],[m+w,Y-t+4*z]],{w:1.4,wob:.2})}
    // 조명탑
    for(const[t,g]of[[3,27],[177,27]]){const[X,Y]=at(t,.98);ink(x,[[X,Y],[X,Y-g*z]],{w:2.6,wob:.2});shape(x,[[X-7*z,Y-(g+8)*z],[X+7*z,Y-(g+8)*z],[X+7*z,Y-g*z],[X-7*z,Y-g*z]],C.yel,{w:3*z,lw:1.6,wob:.3})}
    // 자동차
    for(const[a,b,q]of[[.12,.968,C.red],[.33,.975,C.blue],[.66,.975,C.yel],[.86,.965,'#fff']])shape(x,[[W*a,H*b],[W*a+9*z,H*b],[W*a+9*z,H*b-5*z],[W*a,H*b-5*z]],q==='#fff'?null:q,{w:2.4*z,lw:1.5,wob:.3});
    x.restore();ink(x,[[4,4],[W-4,4],[W-4,H-4],[4,H-4]],{close:true});return c}
  function blob(W,H,col,sd=1,k=2,o={}){const[c,x]=make(W,H,k);seed(sd);fill(x,[[4,4],[W-4,4],[W-4,H-4],[4,H-4]],col,{w:H/3.6,a:-.12,gap:.75,out:4,...o});return c.toDataURL()}
  function dot(d,col,sd=1){const[c,x]=make(d,d,3);seed(sd);fill(x,ell(d/2,d/2,d/2-2.5),col,{w:4,a:-.6,out:1});ink(x,ell(d/2,d/2,d/2-2),{close:true,w:1.6,wob:.5});return c.toDataURL()}
  // MLB 신문의 항목별 그림. kind: game 경기, move 이적·계약, player 선수, league 리그. 특정 선수나 기사와 상관없음
  const news=kind=>(W,H,k)=>{const[c,x]=make(W,H,k);seed(kind.length*9+4);const m=W/2,u=H/200,g=H*.8,P=(dx,dy)=>[m+dx*u,g+dy*u],Q=(col,q,o)=>shape(x,q.map(p=>P(...p)),col,{w:6*u,...o});
    x.save();x.beginPath();x.rect(4,4,W-8,H-8);x.clip();
    fill(x,[[4,4],[W-4,4],[W-4,g-34*u],[4,g-34*u]],kind==='league'?'#F9D98A':C.sky,{w:11*u,a:-.2,press:.7,out:.5});fill(x,[[4,g-34*u],[W-4,g-34*u],[W-4,H-4],[4,H-4]],C.grass,{w:9*u,a:-.3,out:.5});ink(x,[[4,g-34*u],[m,g-37*u],[W-4,g-34*u]]);
    const who=(dx,h,col,pose,dy=0)=>man(x,...P(dx,dy),h*u,col,pose);
    if(kind==='game'){shape(x,ell(...P(78,-10),42*u,9*u),C.dirt,{w:5*u});shape(x,ell(...P(-84,6),46*u,10*u),C.dirt,{w:5*u});who(-88,112,C.blue,'bat',4);who(80,84,C.red,'pitch',-10);ball(x,...P(2,-74),9*u,1.8);for(const d of[0,9,18])ink(x,[P(17+d*.2,-80+d*.7),P(36-d*.3,-83+d*.75)],{w:1.6,wob:.3})}
    else if(kind==='move'){ // 한 구단에서 다른 구단으로: 가방 들고 뛰는 선수와 계약서
      for(const[X,col]of[[-128,C.red],[128,C.blue]]){Q('#F3E3BD',[[X-30,-26],[X-30,-84],[X+30,-84],[X+30,-26]]);Q(col,[[X-37,-84],[X,-114],[X+37,-84]]);Q('#6B4A3A',[[X-8,-26],[X-8,-56],[X+8,-56],[X+8,-26]],{lw:1.6});ink(x,[P(X,-114),P(X,-136)],{wob:.2});Q(col,[[X,-136],[X+20,-130],[X,-123]],{w:3*u,lw:1.6})}
      who(-10,104,C.org,'run',6);Q('#B5793F',[[22,-60],[22,-32],[60,-32],[60,-60]]);ink(x,[P(34,-60),P(35,-68),P(47,-68),P(48,-60)],{wob:.3});for(const d of[0,12,24])ink(x,[P(-72+d*.3,-58+d),P(-48+d*.2,-58+d)],{w:1.8,wob:.4})}
    else if(kind==='player'){who(-116,96,C.red,'pitch',-4);who(-42,108,C.blue,'bat',6);who(48,100,C.org,'cheer',2);who(122,98,C.pur,'run',2);ball(x,...P(48,-118),8*u,1.7)}
    else{ // 트로피와 환호하는 선수들
      Q('#6B4A3A',[[-30,0],[-26,-20],[26,-20],[30,0]]);Q(C.yel,[[-7,-20],[-5,-44],[5,-44],[7,-20]],{w:3*u});for(const d of[-1,1])ink(x,[P(d*30,-104),P(d*52,-102),P(d*48,-74),P(d*22,-62)],{w:3,wob:.4});
      Q(C.yel,[[-34,-112],[34,-112],[28,-72],[10,-46],[-10,-46],[-28,-72]]);ball(x,...P(0,-84),13*u,1.8);who(-104,96,C.blue,'cheer',4);who(104,96,C.red,'cheer',4);
      for(let i=0;i<16;i++){const X=(i/15-.5)*(W/u-30),Y=-130+rnd()*34;fill(x,ell(...P(X,Y),3.4*u),[C.red,C.blue,C.grn,C.pur][i%4],{w:3*u,press:1})}}
    x.restore();ink(x,[[4,4],[W-4,4],[W-4,H-4],[4,H-4]],{close:true});return c};
  // 신문 종이: 뒤에 한 장 더, 오른쪽 아래 접힌 귀
  function paperBg(W,H,k){const[c,x]=make(W+12,H+12,k);seed(21);
    const sh=(dx,dy)=>[[6+dx,7+dy],[W+2+dx,5+dy],[W+3+dx,H-20+dy],[W-18+dx,H+1+dy],[5+dx,H+2+dy]];
    shape(x,sh(4,5),'#CFC4A6',{w:7,press:.7});shape(x,sh(0,0),'#EBDDB6',{w:14,gap:1,a:-.3,press:.42});shape(x,[[W-18,H+1],[W-16,H-18],[W+3,H-20]],'#D9C993',{w:4});return c}
  // 구단 유니폼(120×104). u: body·sleeve 색, text 글자색, trim 소매 끝 줄, pin 세로 줄무늬. name을 주면 가슴에 적은 큰 그림, 없으면 표에 넣는 작은 그림
  function jersey(u,name,sd,k){const[c,x]=make(120,104,k);seed(sd);const lw=name?2.4:5.5,fo={w:name?6:9,gap:.45,press:.98,out:name?1.6:.8};
    const edge=q=>q.flatMap(([a,b],i)=>{const[e,f]=q[(i+1)%q.length];return[.06,.35,.65,.94].map(m=>[a+(e-a)*m,b+(f-b)*m])}); // 모서리가 둥글어지지 않게 변마다 점을 더 찍음
    const neck=[[48,16],[60,20],[72,16]],S=[[42,10],[6,34],[18,56],[31,45]],R=S.map(([a,b])=>[120-a,b]).reverse();
    const all=edge([...S,[31,98],[89,98],...R,...neck.slice().reverse()]),L=S;
    const put=(q,col)=>col==='#FFFFFF'?0:fill(x,q,col,fo);
    x.save();x.fillStyle='#fff';x.beginPath();all.forEach((p,i)=>x[i?'lineTo':'moveTo'](...p));x.fill();x.restore();
    if(u.sleeve===u.body)put(all,u.body);else{put([[42,10],...neck,[78,10],[89,45],[89,98],[31,98],[31,45]],u.body);put(L,u.sleeve);put(R,u.sleeve)}
    if(u.pin){x.save();x.beginPath();all.forEach((p,i)=>x[i?'lineTo':'moveTo'](...p));x.clip();
      for(let X=name?39:43;X<86;X+=name?7:11)ink(x,[[X,8],[X,96]],{w:name?1.3:3,col:u.pin,wob:.5});
      for(const s of[-1,1])for(const d of name?[33,39,45]:[38])ink(x,[[60+s*d,8],[60+s*(d-1),62]],{w:name?1.3:3,col:u.pin,wob:.4});x.restore()}
    if(name){if(u.trim)for(const s of[-1,1])ink(x,[[60+s*48.5,31.5],[60+s*36.5,52]],{w:2.6,col:u.trim,wob:.4});
      if(u.sleeve!==u.body)for(const s of[-1,1])ink(x,[[60+s*18,11],[60+s*29,45]],{w:1.5,wob:.4})}
    ink(x,all,{close:true,w:lw,wob:.7});
    if(name){x.font=`${/^[A-Z]{3}$/.test(name)?23:25}px "Qrun Hand"`;x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';
      if(u.pin){x.strokeStyle='#fff';x.lineWidth=7;x.strokeText(name,60,62)}
      x.strokeStyle=x.fillStyle=u.text;x.lineWidth=1.5;x.fillText(name,60,62);x.strokeText(name,60,62)}
    return c}
  const dpr=(W=0)=>Math.min(2,devicePixelRatio||1,2600/Math.max(1,W));
  // 칸 맨 뒤에 그림을 깔고, 칸 크기가 달라지면 다시 그림. 같은 크기는 전에 그린 것을 씀
  const kept={};
  function mount(box,name,draw,size=()=>[box.offsetWidth,box.offsetHeight]){
    let key='';const put=()=>{if(!box.isConnected)return ro.disconnect();const s=size().map(Math.round);if(!(s[0]>0&&s[1]>0)||key===s.join())return;key=s.join();
      if(kept[name]?.key!==key)kept[name]={key,cv:draw(...s,dpr(s[0]))};const cv=kept[name].cv;cv.className='cr cr-'+name;cv.setAttribute('aria-hidden','true');box.querySelector(':scope>.cr-'+name)?.remove();box.prepend(cv)};
    const ro=new ResizeObserver(put);ro.observe(box)}
  // 분석 글의 작은 막대그래프(svg)를 같은 값의 크레파스 막대로 바꿈
  function thumb(el){const R=[...el.querySelectorAll('rect')].map(r=>['x','y','width','height'].map(k=>+r.getAttribute(k)).concat(r.getAttribute('fill')));if(!R.length)return;
    const[c,x]=make(104,96,Math.min(3,devicePixelRatio||1)),L=el.querySelector('path')?.getAttribute('d').match(/^M([\d.]+) ([\d.]+)H([\d.]+)/);seed(3);const tone=f=>({'#3B63B8':'#5B8BD8','#C4512D':C.org})[f]||(/^#[0-9a-f]{6}$/i.test(f)?f:'#C3C8D0');
    R.forEach(([X,Y,w,h,f])=>shape(x,[[X,Y+h],[X,Y],[X+w,Y],[X+w,Y+h]],tone(f),{w:Math.min(5,w*.45),a:1.25,lw:1.5,wob:.4,out:1}));if(L)ink(x,[[+L[1],+L[2]],[+L[3],+L[2]]]);
    el.replaceChildren(c)}
  // css에서 쓰는 크레파스 자국. 형광펜(제목 밑), 이름표, 숫자판, 배지, 막대
  function vars(){const S=document.documentElement.style,u=(n,d)=>S.setProperty('--cr-'+n,`url(${d})`);
    u('yel',blob(220,20,C.yel,4));u('sky',blob(110,28,'#A8D0EE',6,2,{press:.8}));u('red',blob(110,28,'#F5A08F',2));u('grn',blob(110,28,'#A9D08E',5));u('org',blob(110,28,'#F6B877',7));u('tile',blob(24,30,'#F9D76B',8,3,{w:7,out:1}));
    u('btn',blob(260,46,'#F7C95B',9,2,{w:9}));u('A',dot(24,C.yel));u('B',dot(24,'#C3C8D0',2));u('C',dot(24,'#DDA05F',3));
    // svg 그림 안을 칠하는 무늬: fill:url(#cr-…)
    const d=document.createElement('div');d.innerHTML='<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>'+[['dirt','#DDA05F'],['navy','#3D5A9E'],['sky','#A8D0EE'],['gray','#C3C8D0'],['grass','#7DB45A'],['org',C.org],['blue','#5B8BD8']].map(([n,col],i)=>{const[c,x]=make(90,90,2);seed(40+i);fill(x,[[-9,-9],[99,-9],[99,99],[-9,99]],col,{w:7,a:-.35});return`<pattern id="cr-${n}" width="90" height="90" patternUnits="userSpaceOnUse"><image href="${c.toDataURL()}" width="90" height="90"/></pattern>`}).join('')+'</defs></svg>';document.body.append(d.firstChild)}
  return{kit:{make,seed,shape,ink,ell,ball,man,C},stadium,city,news,field,paperBg,jersey,mount,thumb,vars,dpr};
})();
Crayon.vars();
