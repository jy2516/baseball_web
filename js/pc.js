/* PC 화면 하나 추가하는 법
 *   1. js/pc/<이름>.js 를 만들고 그 안에서 등록: PC_PAGES['home']=()=>page('Qrun 홈',`…`,{tab:'home',pc:true})
 *      - 이름은 주소의 앞 두 칸까지: 'home', 'games', 'playbook/analysis' …
 *      - 나머지 칸은 순서대로 넘겨받음: PC_PAGES['games/team']=(code,year)=>…
 *      - 이 주소를 PC 화면으로 안 그린다면 page()를 부르기 전에 return false
 *   2. 아래 PC_FILES에 '<이름>' 추가. 모양은 css/pc.css에 body.pc 로 시작하게 적기 */
const PC_FILES=['home','games','simple'];
const PC_PAGES={};

const pcFind=(a='home',b)=>Object.hasOwn(PC_PAGES,b?a+'/'+b:a)?PC_PAGES[b?a+'/'+b:a]:null;
function pcPage(a,b,...rest){
  const draw=pcMq.matches&&pcFind(a,b);
  if(!draw) return false;
  try{if(draw(...rest)===false) return false;document.body.classList.remove('pc-list');return true}catch(e){console.error('PC 화면 오류, 지금 화면으로 대신함:',e);return false}
}
function pcRedraw(){
  const [, a, b]=(location.hash||'#/home').split('/');
  if(!document.body.classList.contains('pc')&&!(pcMq.matches&&pcFind(a||undefined,b))) return;
  const y=scrollY;route();scrollTo(0,y);
}
let pcLoaded=false;
function pcLoad(){
  if(pcLoaded||!pcMq.matches||!PC_FILES.length) return;
  pcLoaded=true;
  const add=src=>new Promise(ok=>document.head.appendChild(Object.assign(document.createElement('script'),{src,async:false,onload:ok,onerror:ok})));
  pcCss().then(ok=>{
    if(!ok) return pcGiveUp();
    return Promise.all(PC_FILES.map(f=>add(`js/pc/${f}.js`))).then(()=>{document.body.classList.remove('pc-wait');pcRedraw()})});
}
pcMq.addEventListener('change',()=>{pcLoad();pcRedraw()});
pcLoad();
