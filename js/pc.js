/* [PC-01] PC 전용 화면 바탕. 주소·데이터·계산은 휴대폰과 같은 것을 쓰고 화면만 다르게 그려요.
 * PC 전용 화면이 없는 주소, 불러오지 못했거나 오류가 난 화면은 지금 화면(휴대폰과 같은 화면)이 그대로 나와요.
 *
 * PC 화면 하나 추가하는 법
 *   1. js/pc/<이름>.js 를 만들고 그 안에서 등록: PC_PAGES['home']=()=>page('Qrun 홈',`…`,{tab:'home',pc:true})
 *      - 이름은 주소의 앞 두 칸까지: 'home', 'games', 'playbook/analysis' …
 *      - 나머지 칸은 순서대로 넘겨받아요: PC_PAGES['games/team']=(code,year)=>…
 *      - 이 주소는 PC 화면으로 안 그린다면 page()를 부르기 전에 return false
 *   2. 아래 PC_FILES에 '<이름>' 추가. 모양은 css/pc.css에 body.pc 로 시작하게 적기
 * 숫자는 여기서 새로 계산하지 않고 휴대폰 화면과 같은 값(REAL …)을 써요.
 * js/pc/ 와 css/pc.css 는 PC에서만 내려받아서, 휴대폰은 PC 그림·움직임 때문에 느려지지 않아요. */
const PC_FILES=['home','games','simple'];
const PC_PAGES={};
// PC로 보는 기준(pcMq)과 모양 파일 받기(pcCss)는 index.html [PC-08]에 있음: 휴대폰 화면이 비치지 않게 맨 먼저 알아야 해서

const pcFind=(a='home',b)=>Object.hasOwn(PC_PAGES,b?a+'/'+b:a)?PC_PAGES[b?a+'/'+b:a]:null;
function pcPage(a,b,...rest){ // app.js route()가 먼저 물어봐요. true면 PC 화면을 그렸다는 뜻
  const draw=pcMq.matches&&pcFind(a,b);
  if(!draw) return false;
  try{if(draw(...rest)===false) return false;document.body.classList.remove('pc-list');return true}catch(e){console.error('PC 화면 오류, 지금 화면으로 대신함:',e);return false}
}
function pcRedraw(){ // PC 화면이 걸린 주소에서만 다시 그림 (나머지는 입력하던 검색어·스크롤 그대로)
  const [, a, b]=(location.hash||'#/home').split('/');
  if(!document.body.classList.contains('pc')&&!(pcMq.matches&&pcFind(a||undefined,b))) return;
  const y=scrollY;route();scrollTo(0,y);
}
let pcLoaded=false;
function pcLoad(){ // PC로 처음 볼 때 한 번만 내려받음
  if(pcLoaded||!pcMq.matches||!PC_FILES.length) return;
  pcLoaded=true;
  const add=src=>new Promise(ok=>document.head.appendChild(Object.assign(document.createElement('script'),{src,async:false,onload:ok,onerror:ok})));
  pcCss().then(ok=>{
    if(!ok) return pcGiveUp(); // 모양 파일이 없으면 깨진 화면 대신 지금 화면
    return Promise.all(PC_FILES.map(f=>add(`js/pc/${f}.js`))).then(()=>{document.body.classList.remove('pc-wait');pcRedraw()})});
}
pcMq.addEventListener('change',()=>{pcLoad();pcRedraw()}); // 창 크기를 바꿔 기준을 넘나들 때
pcLoad();
