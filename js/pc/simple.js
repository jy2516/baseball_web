/* 휴대폰 화면이 그린 칸을 옮겨 씀 → 그쪽을 고치면 PC도 같이 바뀜 */
(()=>{
  const el=(cls,...kids)=>{const e=document.createElement('div');e.className=cls;e.append(...kids.filter(Boolean));return e};
  const isHead=e=>e.matches('h2,.an-h,.section-h');
  function split(){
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
    if(s==='pitch'||s==='lab'){if(s==='lab'&&!Lab.has(item))return false;playbook(s,item);return dress('pcx-lab')}
    playbook(s,item);
    if(!location.hash.startsWith('#/playbook/'+s)) return;
    if(s==='analysis') return dress(item?'pcx-read':'pcx-cards');
    if(s==='at'&&item==='park'){const g=split();return dress('pcx-park',...g)}
    dress('pcx-cols');toItem(s==='at'?null:item);
  };

  PC_PAGES['play']=()=>{
    play();const lab=document.createElement('section');lab.id='g-lab';lab.append(...$view.querySelectorAll(':scope>h2,:scope>.lab-card'));
    document.getElementById('play').append(lab);dress('pcx-play')};

  const MORE={avatar:null,fav:'pcx-fav',homepages:'pcx-home',about:'pcx-read',log:'pcx-log'};
  const base=more;
  more=function(sub,arg){
    base(sub,arg);
    if(!pcMq.matches||sub&&!Object.hasOwn(MORE,sub)) return;
    if(sub==='avatar') return document.body.classList.add('pc'); // 아바타 화면(iframe)은 옮기면 처음부터 다시 불러와서 그대로 둠
    dress(sub?MORE[sub]:'pcx-read pcx-more');
  };
  PC_PAGES['more']=()=>more();
  for(const s in MORE) PC_PAGES['more/'+s]=arg=>more(s,arg);

  const LIST=/^#\/games\/team(\/|$)/;
  const WAIT=/^(#\/?)?$|^#\/(home|games)(\/|$)/;
  const basePage=page;
  page=function(...a){
    basePage(...a);
    const on=pcMq.matches&&(LIST.test(location.hash)||WAIT.test(location.hash));
    if(on) document.body.classList.add('pc');
    document.body.classList.toggle('pc-list',on);
  };
  PC_PAGES['games/team']=()=>false;
})();
