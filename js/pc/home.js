/* 휴대폰 화면이 그린 칸을 옮겨 씀 → 그쪽을 고치면 PC도 같이 바뀜 */
(function(){
  const mk=(cls,...kids)=>{const d=document.createElement('div');d.className=cls;d.append(...kids.flat().filter(Boolean));return d};

  PC_PAGES['home']=()=>{
    home();
    const S={};let k='';
    for(const e of [...$view.children]){if(e.tagName==='H2')k=e.id;(S[k]??=[]).push(e)}
    document.body.classList.add('pc');
    const sc=$view.querySelector('.pch-scene');
    $view.replaceChildren(sc,mk('pch-wrap',$view.querySelector('.np'),
      mk('pch-cols'+(S['sec-fa']?'':' two'),mk('pch-col',S['sec-standings']),S['sec-fa']&&mk('pch-col',S['sec-fa']),mk('pch-col',S['sec-links']))));
    Board.mount(sc);
  };
})();
