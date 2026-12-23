/* [PLAY-03] 게임 탭 게임들이 같이 쓰는 도구 (minigame.js, umpire.js)
 * - weekBest(이름): 이번주 최고 기록. 이 브라우저에만 '이름-월요일날짜'로 저장. 서버 없음
 * - ball: 야구공, text: 캔버스 글자 */
window.GameKit=(()=>{
  function weekKey(){const d=new Date(Date.now()+9*36e5);d.setUTCDate(d.getUTCDate()-((d.getUTCDay()+6)%7));return d.toISOString().slice(0,10)} // 이번주 월요일(한국 날짜)
  const weekBest=name=>({
    get(){try{return +localStorage.getItem(name+'-'+weekKey())||0}catch(e){return 0}},
    save(n){if(n>this.get())try{localStorage.setItem(name+'-'+weekKey(),n)}catch(e){}}});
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
  function text(ctx,t,x,y,{size=12,w=600,c='#fff',al='left',sh=true}={}){ctx.font=`${w} ${size}px "Pretendard Variable",Pretendard,sans-serif`;ctx.textAlign=al;ctx.textBaseline='alphabetic';if(sh){ctx.fillStyle='rgba(0,0,0,.35)';ctx.fillText(t,x,y+1)}ctx.fillStyle=c;ctx.fillText(t,x,y)}
  return{weekBest,ball,text};
})();
