/* [PC-02] PC 홈: 맨 위 야구장 그림과 전광판(js/board.js), 아래는 휴대폰 홈과 같은 칸을 세 줄로.
 * 뉴스·순위·FA 칸은 휴대폰 홈(js/app.js home)이 그린 것을 그대로 옮겨 써요 → 그쪽을 고치면 PC도 같이 바뀜. */
(function(){
  const mk=(cls,...kids)=>{const d=document.createElement('div');d.className=cls;d.append(...kids.flat().filter(Boolean));return d};

  PC_PAGES['home']=()=>{
    home();                                   // 휴대폰 홈을 먼저 그리고
    const S={};let k='';                      // 제목(h2)마다 묶어서
    for(const e of [...$view.children]){if(e.tagName==='H2')k=e.id;(S[k]??=[]).push(e)}
    document.body.classList.add('pc');
    const sc=$view.querySelector('.pch-scene');
    $view.replaceChildren(sc,mk('pch-wrap',$view.querySelector('.np'), // PC 배치로 옮겨 담음
      mk('pch-cols'+(S['sec-fa']?'':' two'),mk('pch-col',S['sec-standings']),S['sec-fa']&&mk('pch-col',S['sec-fa']),mk('pch-col',S['sec-links']))));
    Board.mount(sc); // PC 크기에 맞춰 다시 그림
  };
})();
