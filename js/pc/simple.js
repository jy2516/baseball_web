/* [PC-07] PC 플레이북·게임·더보기: 휴대폰 화면(playbook, play, more)이 그린 내용을 넓은 화면에 맞게 나누어 놓기만 해요. 모양은 css/pc.css [PC-07]
   디자인을 새로 넣을 때는 화면별 파일로 나눠서 여기서 빼면 돼요 */
(()=>{
  const el=(cls,...kids)=>{const e=document.createElement('div');e.className=cls;e.append(...kids.filter(Boolean));return e};
  const isHead=e=>e.matches('h2,.an-h,.section-h');
  function split(){ // 제목마다 한 묶음으로. 첫 제목 앞의 내용은 첫 묶음
    const out=[[]];[...$view.children].forEach(e=>{if(isHead(e))out.push([]);out.at(-1).push(e)});
    return out.filter(g=>g.length).map(g=>el('pcx-s',...g));
  }
  function dress(cls,...kids){document.body.classList.add('pc');$view.replaceChildren(el('pch-wrap pcx '+cls,...(kids.length?kids:[...$view.childNodes])))}
  const toItem=item=>{if(item)document.getElementById('pb-'+item)?.scrollIntoView({block:'center'})};

  PC_PAGES['playbook']=()=>{
    playbook();
    const g=split(), by=t=>g.find(x=>x.firstElementChild.textContent.includes(t)), feed=by('볼만한 자료');
    const field=g[0], an=by('큐런 분석'), terms=by('용어·개념'), rest=g.filter(x=>![field,an,terms,feed].includes(x));
    const zone=by('스트라이크존'), rest2=rest.filter(x=>x!==zone);
    dress('pcx-pb pcx-2',el('pcx-col',field,zone),el('pcx-col',an,terms,...rest2,feed));
    pbZoneDraw();
  };
  for(const s of [...Object.keys(PLAYBOOK),'at','analysis','lab']) PC_PAGES['playbook/'+s]=item=>{
    if(s==='pitch'||s==='lab'){if(s==='lab'&&!Lab.has(item))return false;playbook(s,item);return dress('pcx-lab')} // [PB-11] 배치는 css/pc.css
    playbook(s,item);
    if(!location.hash.startsWith('#/playbook/'+s)) return; // 없는 항목이라 다른 주소로 옮겨 가는 중
    if(s==='analysis') return dress(item?'pcx-read':'pcx-cards');
    if(s==='at'&&item==='park'){const g=split();return dress('pcx-park',...g)}
    dress('pcx-cols');toItem(s==='at'?null:item);
  };

  PC_PAGES['play']=()=>{ // 게임 셋과 '플레이북에서 놀기'를 한 판에 넣어 스크롤 없이 보이게
    play();const lab=document.createElement('section');lab.id='g-lab';lab.append(...$view.querySelectorAll(':scope>h2,:scope>.lab-card'));
    document.getElementById('play').append(lab);dress('pcx-play')};

  const MORE={avatar:null,fav:'pcx-fav',homepages:'pcx-home',about:'pcx-read',log:'pcx-log'};
  const base=more;
  more=function(sub,arg){ // 관심 고르기처럼 화면 안에서 다시 그릴 때도 PC 모양이 남게 more 자체를 감쌈
    base(sub,arg);
    if(!pcMq.matches||sub&&!Object.hasOwn(MORE,sub)) return;
    if(sub==='avatar') return document.body.classList.add('pc'); // 아바타 화면(iframe)은 옮기면 처음부터 다시 불러와서 그대로 둠
    dress(sub?MORE[sub]:'pcx-read pcx-more'); // 더보기 첫 화면은 휴대폰처럼 한 줄로
  };
  PC_PAGES['more']=()=>more();
  for(const s in MORE) PC_PAGES['more/'+s]=arg=>more(s,arg);

  // 안쪽 목록 화면(구단 일정): 휴대폰 화면을 그대로 두고 폭과 크기만 키움
  const LIST=/^#\/games\/team(\/|$)/;
  // PC 화면이 있는 곳도 기록을 다 받기 전 '불러오는 중'은 휴대폰 화면이 그려서, 그동안 휴대폰 틀이 번쩍 보이지 않게 같은 틀에 둠 (다 그리면 pcPage가 pc-list를 뺌)
  const WAIT=/^(#\/?)?$|^#\/(home|games)(\/|$)/;
  const basePage=page;
  page=function(...a){ // 화면 안에서 다시 그릴 때도 남게 page 자체를 감쌈
    basePage(...a);
    const on=pcMq.matches&&(LIST.test(location.hash)||WAIT.test(location.hash));
    if(on) document.body.classList.add('pc');
    document.body.classList.toggle('pc-list',on);
  };
  PC_PAGES['games/team']=()=>false; // 그리는 건 휴대폰 화면. 처음 열었을 때 다시 그리게 이름만 등록
})();
