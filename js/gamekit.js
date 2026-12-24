/* [PLAY-03] 게임 탭 게임들이 같이 쓰는 도구 (minigame.js, umpire.js)
 * - best(이름): 최고 기록. 이 브라우저에만 저장. 서버 없음
 * - ball: 야구공, text: 캔버스 글자 */
window.GameKit=(()=>{
  const best=name=>({
    // 예전에 '이름-월요일날짜'로 주마다 따로 저장한 기록이 있으면 그중 가장 좋은 것도 이어받음
    get(){try{return Object.keys(localStorage).filter(k=>k===name||k.startsWith(name+'-')).reduce((m,k)=>Math.max(m,+localStorage.getItem(k)||0),0)}catch(e){return 0}},
    save(n){if(n>this.get())try{localStorage.setItem(name,n)}catch(e){}}});
  // 야구공: 흰 공 + 양쪽 빨간 실밥 곡선(회전 없음). 작을 때는 실밥만 간단히
  function ball(ctx,x,y,r){
    ctx.fillStyle='#fbfaf5';ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();
    if(r>=2.5){ctx.save();ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.clip();ctx.strokeStyle='#d6312b';
      for(const d of[-1,1]){const cx=x+d*r*1.5,rr=r*1.08,a0=d<0?0:Math.PI;
        ctx.lineWidth=Math.max(.7,r*.08);ctx.beginPath();ctx.arc(cx,y,rr,a0-0.75,a0+0.75);ctx.stroke();
        if(r>=4){ctx.lineWidth=Math.max(.6,r*.06);for(const k of[-1.5,-.5,.5,1.5]){const t=a0+k*0.3,ux=Math.cos(t),uy=Math.sin(t),L=r*.13;
          ctx.beginPath();ctx.moveTo(cx+ux*(rr-L),y+uy*(rr-L));ctx.lineTo(cx+ux*(rr+L),y+uy*(rr+L));ctx.stroke()}}}
      ctx.restore()}
    ctx.strokeStyle='rgba(0,0,0,.25)';ctx.lineWidth=.8;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.stroke();
  }
  function text(ctx,t,x,y,{size=12,w=600,c='#fff',al='left',sh=true}={}){ctx.font=`${size*1.08}px "Qrun Hand","Pretendard Variable",Pretendard,sans-serif`;ctx.textAlign=al;ctx.textBaseline='alphabetic';if(sh){ctx.fillStyle='rgba(0,0,0,.35)';ctx.fillText(t,x,y+1)}ctx.fillStyle=c;ctx.fillText(t,x,y)}
  // 시작 전·끝난 뒤 설명판: 뒤 그림과 겹치지 않게 네모판을 깔고 그 위에 글자. 아래쪽은 단추(.mg-go) 자리
  function board(ctx,W,H,lines){const h=62+lines.length*22,w=Math.min(W-24,340),x=(W-w)/2,y=H/2+50-h;
    ctx.fillStyle='rgba(0,0,0,.35)';ctx.fillRect(0,0,W,H);ctx.fillStyle='#fff';ctx.fillRect(x,y,w,h);ctx.fillStyle='#12224A';ctx.fillRect(x+3,y+3,w-6,h-6);
    lines.forEach((l,i)=>text(ctx,l,W/2,y+27+i*22,{size:(i?14:16)*Math.min(1,W/330),al:'center',sh:false}))}
  return{best,ball,text,board};
})();
