/* [PB-10] 분석 글 목록. 플레이북 야구장 그림 바로 아래 분석 글 칸이 읽어요.
 * 글이 하나도 없으면 칸도, #/playbook/analysis 화면도 나오지 않아요.
 *
 * 글 하나의 모양:
 *   id      주소에 쓰는 이름 (영문 소문자·숫자·-). #/playbook/analysis/<id>
 *   season  기준 시즌 (숫자)
 *   date    올린 날 'YYYY-MM-DD'. 최신 글이 먼저 나와요
 *   title   제목
 *   lead    핵심 한 줄. 카드에 두 줄까지 보여요
 *   thumb   카드 오른쪽 작은 그래프 (104×96 svg 글자). 없으면 글만 나와요
 *   body    본문 HTML. 값의 출처(KBO 공식 값인지 직접 계산한 값인지)와 계산식을 꼭 적어요
 */

/* [PB-11] '실력이었나, 운이었나'에 쓰는 숫자. 아래 { }는 JSON 형식으로만 써요.
 *   KBO 정규시즌 경기 결과로 한 번 계산해 둔 값 (식은 js/metrics.js team). 끝난 시즌이라 바뀌지 않음
 *   w·l·d 승패무, rs 득점, ra 실점, g10 10점 이상 낸 경기, xw 계산 승수, xwdiff 실제 − 계산, by_margin 1점·2~4점·5점 이상 차이의 [승, 패] */
window.LUCK =
{
 "2024": {
  "kia": {"w": 87, "xw": 78.9, "xwdiff": 8.1},
  "ssg": {"w": 72, "xw": 66.2, "xwdiff": 5.8},
  "kt": {"w": 72, "xw": 67.9, "xwdiff": 4.1},
  "samsung": {"w": 78, "xw": 75.4, "xwdiff": 2.6},
  "doosan": {"w": 74, "xw": 74.5, "xwdiff": -0.5},
  "lg": {"w": 76, "xw": 77.8, "xwdiff": -1.8},
  "hanwha": {"w": 66, "xw": 68.0, "xwdiff": -2.0},
  "kiwoom": {"w": 58, "xw": 60.9, "xwdiff": -2.9},
  "lotte": {"w": 66, "xw": 70.9, "xwdiff": -4.9},
  "nc": {"w": 61, "xw": 68.7, "xwdiff": -7.7}
 },
 "2025": {
  "nc": {"w": 71, "xw": 66.1, "xwdiff": 4.9},
  "lotte": {"w": 66, "xw": 62.5, "xwdiff": 3.5},
  "kt": {"w": 71, "xw": 68.6, "xwdiff": 2.4},
  "ssg": {"w": 75, "xw": 73.6, "xwdiff": 1.4},
  "kiwoom": {"w": 47, "xw": 45.9, "xwdiff": 1.1},
  "kia": {"w": 65, "xw": 64.0, "xwdiff": 1.0},
  "hanwha": {"w": 83, "xw": 83.8, "xwdiff": -0.8},
  "doosan": {"w": 61, "xw": 65.3, "xwdiff": -4.3},
  "lg": {"w": 85, "xw": 89.4, "xwdiff": -4.4},
  "samsung": {"w": 74, "xw": 82.6, "xwdiff": -8.6}
 },
 "2026": {
  "lg": {"w": 78, "l": 65, "d": 1, "rs": 723, "ra": 726, "g10": 13, "xw": 71.2, "xwdiff": 6.8, "by_margin": [[24, 18], [29, 21], [25, 26]]},
  "kt": {"w": 90, "l": 49, "d": 5, "rs": 825, "ra": 649, "g10": 25, "xw": 84.5, "xwdiff": 5.5, "by_margin": [[20, 10], [32, 17], [38, 22]]},
  "ssg": {"w": 65, "l": 74, "d": 5, "rs": 706, "ra": 797, "g10": 13, "xw": 61.8, "xwdiff": 3.2, "by_margin": [[19, 16], [22, 27], [24, 31]]},
  "kiwoom": {"w": 50, "l": 90, "d": 4, "rs": 565, "ra": 817, "g10": 8, "xw": 47.2, "xwdiff": 2.8, "by_margin": [[14, 15], [22, 34], [14, 41]]},
  "samsung": {"w": 83, "l": 58, "d": 3, "rs": 806, "ra": 669, "g10": 22, "xw": 82.4, "xwdiff": 0.6, "by_margin": [[22, 12], [29, 29], [32, 17]]},
  "lotte": {"w": 64, "l": 77, "d": 3, "rs": 679, "ra": 742, "g10": 15, "xw": 64.8, "xwdiff": -0.8, "by_margin": [[9, 18], [35, 29], [20, 30]]},
  "kia": {"w": 79, "l": 63, "d": 2, "rs": 769, "ra": 664, "g10": 16, "xw": 80.5, "xwdiff": -1.5, "by_margin": [[17, 19], [32, 21], [30, 23]]},
  "doosan": {"w": 73, "l": 66, "d": 5, "rs": 688, "ra": 630, "g10": 11, "xw": 75.1, "xwdiff": -2.1, "by_margin": [[14, 18], [31, 27], [28, 21]]},
  "nc": {"w": 64, "l": 78, "d": 2, "rs": 719, "ra": 772, "g10": 13, "xw": 66.4, "xwdiff": -2.4, "by_margin": [[20, 20], [19, 32], [25, 26]]},
  "hanwha": {"w": 57, "l": 83, "d": 4, "rs": 821, "ra": 835, "g10": 22, "xw": 68.9, "xwdiff": -11.9, "by_margin": [[9, 22], [18, 32], [30, 29]]}
 }
};

/* 한화의 득점과 실점을 무작위로 다시 짝지은 결과. hist {승률×100(0.02 간격): 나온 횟수}, low 실제 승률 이하로 나온 횟수 */
const LUCK_SIM={"year": 2026, "team": "hanwha", "n": 100000, "pct": 0.407, "low": 35, "hist": {"40": 59, "42": 830, "44": 5558, "46": 19848, "48": 33397, "50": 26455, "52": 11426, "54": 2238, "56": 180, "58": 9}};

/* 4점 차 이내로 끝난 경기의 이닝별 점수 [1~3회, 4~6회, 7회 이후] 합계. KBO 스코어보드에서 한 번 받은 값 (매일 수집하지 않음)
 *   n 경기 수(무승부 제외), rs 득점, ra 실점, lead6·tie6 6회까지 앞선·동점인 경기의 [승, 패] */
const LUCK_LATE={"games": 720, "teams": {"doosan": {"n": 90, "rs": [117, 101, 144], "ra": [123, 118, 117], "lead6": [29, 3], "tie6": [8, 5]}, "hanwha": {"n": 81, "rs": [111, 144, 152], "ra": [129, 147, 173], "lead6": [21, 11], "tie6": [2, 10]}, "kia": {"n": 89, "rs": [124, 113, 161], "ra": [115, 118, 130], "lead6": [35, 8], "tie6": [5, 3]}, "kiwoom": {"n": 85, "rs": [91, 103, 112], "ra": [93, 130, 123], "lead6": [20, 8], "tie6": [11, 5]}, "kt": {"n": 79, "rs": [149, 98, 141], "ra": [91, 103, 139], "lead6": [38, 4], "tie6": [5, 4]}, "lg": {"n": 92, "rs": [132, 155, 132], "ra": [136, 133, 133], "lead6": [36, 9], "tie6": [6, 9]}, "lotte": {"n": 91, "rs": [108, 157, 146], "ra": [131, 123, 155], "lead6": [31, 6], "tie6": [10, 9]}, "nc": {"n": 91, "rs": [136, 129, 141], "ra": [125, 133, 189], "lead6": [27, 13], "tie6": [4, 14]}, "samsung": {"n": 92, "rs": [104, 161, 140], "ra": [124, 148, 116], "lead6": [33, 5], "tie6": [7, 4]}, "ssg": {"n": 84, "rs": [109, 124, 134], "ra": [114, 132, 128], "lead6": [23, 10], "tie6": [9, 4]}}};

const LUCK_NM=c=>TEAMS.find(t=>t.code===c).name;
const luckSign=v=>(v>0?'+':v<0?'−':'')+Math.abs(v).toFixed(1);
/* 구단별 막대: 가운데가 0, 오른쪽이 계산보다 더 이긴 쪽 */
function luckBars(y){
  const rows=Object.entries(LUCK[y]), max=Math.max(...rows.map(([,t])=>Math.abs(t.xwdiff)));
  return `<div class="lk" role="table" aria-label="${y}년 구단별 실제 승수와 계산 승수">
    <div class="lk-r lk-hd" role="row"><span role="columnheader">구단</span><span role="columnheader">실제</span><span role="columnheader">계산</span><span role="columnheader" class="lk-ax"><i>덜 이김</i><i>더 이김</i></span><span role="columnheader">차이</span></div>
    ${rows.map(([c,t])=>{const w=Math.abs(t.xwdiff)/max*50;
      return `<div class="lk-r" role="row"><b role="cell">${LUCK_NM(c)}</b><span role="cell">${t.w}</span><span role="cell">${t.xw.toFixed(1)}</span><span class="lk-bar" aria-hidden="true"><i class="${t.xwdiff<0?'dn':'up'}" style="width:${w.toFixed(1)}%"></i></span><b role="cell">${luckSign(t.xwdiff)}</b></div>`}).join('')}</div>`;
}
function luckThumb(y){ // 카드용 작은 그래프: 글자 없이 막대만
  const v=Object.values(LUCK[y]).map(t=>t.xwdiff), k=60/(Math.max(...v)-Math.min(...v)), z=18+Math.max(...v)*k;
  return `<svg viewBox="0 0 104 96"><path d="M2 ${z.toFixed(1)}H102" stroke="#c9c9c9"/>${v.map((d,i)=>`<rect x="${4+i*10}" y="${(d<0?z:z-d*k).toFixed(1)}" width="7" height="${Math.max(1,Math.abs(d)*k).toFixed(1)}" rx="1.5" fill="${d<0?'#C4512D':'#3B63B8'}"/>`).join('')}</svg>`;
}
/* 점수 차별 승률: 구단마다 점 하나, 한화만 색으로 */
function luckMargins(){
  const rows=['1점 차','2~4점 차','5점 차 이상'], X=p=>78+(p-.2)/.6*230;
  const pct=(t,i)=>t.by_margin[i][0]/(t.by_margin[i][0]+t.by_margin[i][1]);
  const clamp=p=>Math.max(.2,Math.min(.8,p));
  return `<svg class="lk-g" viewBox="0 0 330 196" role="img" aria-label="점수 차별 승률. 한화 ${rows.map((n,i)=>`${n} ${LUCK[2026].hanwha.by_margin[i].join('승 ')}패`).join(', ')}">
    ${[.2,.35,.5,.65,.8].map(p=>`<path d="M${X(p)} 14V168" class="${p===.5?'ax':'gr'}"/><text x="${X(p)}" y="186" text-anchor="middle">${p.toFixed(2).replace(/0$/,'')}</text>`).join('')}
    ${rows.map((n,i)=>{const y=44+i*50,h=LUCK[2026].hanwha;
      return `<text x="0" y="${y+4}" class="k">${n}</text>${Object.entries(LUCK[2026]).filter(([c])=>c!=='hanwha').map(([,t])=>`<circle cx="${X(clamp(pct(t,i))).toFixed(1)}" cy="${y}" r="5" class="o"/>`).join('')}
        <circle cx="${X(pct(h,i)).toFixed(1)}" cy="${y}" r="7" class="h"/><text x="${X(pct(h,i)).toFixed(1)}" y="${y-13}" text-anchor="middle" class="b">${h.by_margin[i][0]}승 ${h.by_margin[i][1]}패</text>`}).join('')}</svg>`;
}
/* 4점 차 이내 경기의 이닝대별 경기당 득점·실점: 구단마다 점 하나, 한화만 색으로 */
function luckLate(){
  const X=v=>88+(v-1)/1.25*226, T=LUCK_LATE.teams, h=T.hanwha;
  const rows=[['득점','rs'],['실점','ra']].flatMap(([n,k])=>['1~3회','4~6회','7회 이후'].map((q,i)=>({n:`${q} ${n}`,k,i})));
  return `<svg class="lk-g" viewBox="0 0 330 292" role="img" aria-label="4점 차 이내 경기의 이닝대별 경기당 점수. 한화 ${rows.map(r=>`${r.n} ${(h[r.k][r.i]/h.n).toFixed(2)}`).join(', ')}">
    ${[1,1.25,1.5,1.75,2].map(v=>`<path d="M${X(v)} 8V262" class="gr"/><text x="${X(v)}" y="282" text-anchor="middle">${v}점</text>`).join('')}
    <path d="M0 136H326" class="gr"/>
    ${rows.map((r,j)=>{const y=34+j*41+(j>2?6:0),v=h[r.k][r.i]/h.n;
      return `<text x="0" y="${y+4}" class="k">${r.n}</text>${Object.entries(T).filter(([c])=>c!=='hanwha').map(([,t])=>`<circle cx="${X(t[r.k][r.i]/t.n).toFixed(1)}" cy="${y}" r="5" class="o"/>`).join('')}<circle cx="${X(v).toFixed(1)}" cy="${y}" r="7" class="h"/><text x="${X(v).toFixed(1)}" y="${y-11}" text-anchor="middle" class="b">${v.toFixed(2)}</text>`}).join('')}</svg>`;
}
/* 무작위 짝짓기 결과 분포와 실제 승률 */
function luckHist(){
  const S=LUCK_SIM, max=Math.max(...Object.values(S.hist)), X=p=>165+(p-48.5)*13.5;
  return `<svg class="lk-g" viewBox="0 0 330 170" role="img" aria-label="무작위로 다시 짝지은 한화 승률 분포. 실제 승률 ${S.pct}은 왼쪽 끝">
    ${Object.entries(S.hist).map(([p,n])=>`<rect x="${(X(+p)-12.5).toFixed(1)}" y="${(140-n/max*100).toFixed(1)}" width="25" height="${(n/max*100).toFixed(1)}" rx="2" class="o"/>`).join('')}
    <path d="M4 140H326" class="ax"/><path d="M${X(S.pct*100).toFixed(1)} 62V140" class="hl"/>
    <text x="${X(S.pct*100).toFixed(1)}" y="52" text-anchor="middle" class="b">실제 ${S.pct.toFixed(3)}</text>
    ${[40,44,48,52,56].map(p=>`<text x="${X(p)}" y="158" text-anchor="middle">${(p/100).toFixed(2)}</text>`).join('')}</svg>`;
}
/* 그해 차이와 다음 해 차이: 2024·2025년 구단 20번 모두. 그해 차이가 큰 셋만 색과 이름 */
function luckNext(){
  const all=[2024,2025].flatMap(y=>Object.entries(LUCK[y]).map(([c,t])=>({y,c,a:t.xwdiff,b:LUCK[y+1][c].xwdiff}))).sort((p,q)=>Math.abs(p.a)-Math.abs(q.a));
  const Y=v=>100-v*7, top=all.slice(-3);
  return {all,svg:`<svg class="lk-g" viewBox="0 0 330 212" role="img" aria-label="계산과의 차이가 다음 해에 어떻게 바뀌었는지. ${top.map(x=>`${x.y} ${LUCK_NM(x.c)} ${luckSign(x.a)}에서 ${luckSign(x.b)}`).join(', ')}">
    <path d="M112 ${Y(0)}H262" class="ax"/><text x="104" y="${Y(0)+4}" text-anchor="end">계산대로 0</text>
    ${all.map(x=>`<path d="M112 ${Y(x.a).toFixed(1)}L262 ${Y(x.b).toFixed(1)}" class="${top.includes(x)?'hl':'ol'}"/>`).join('')}
    ${top.map(x=>`<circle cx="112" cy="${Y(x.a).toFixed(1)}" r="4" class="h"/><circle cx="262" cy="${Y(x.b).toFixed(1)}" r="4" class="h"/><text x="104" y="${(Y(x.a)+4+(x.c==='nc'?-6:x.c==='samsung'?6:0)).toFixed(1)}" text-anchor="end" class="b">${x.y} ${LUCK_NM(x.c)} ${luckSign(x.a)}</text><text x="272" y="${(Y(x.b)+4+(x.c==='samsung'?6:x.c==='kia'?-6:0)).toFixed(1)}" class="b">${LUCK_NM(x.c)} ${luckSign(x.b)}</text>`).join('')}
    <text x="112" y="204" text-anchor="middle">그해</text><text x="262" y="204" text-anchor="middle">다음 해</text></svg>`};
}
function luckBody(){
  const L=LUCK[2026], h=L.hanwha, lg=L.lg, m=h.by_margin, S=LUCK_SIM, nx=luckNext();
  const lh=LUCK_LATE.teams.hanwha, lt=(k,i)=>(lh[k][i]/lh.n).toFixed(2);
  const ot=Object.entries(LUCK_LATE.teams).filter(([c])=>c!=='hanwha').map(([,t])=>t.lead6), hold=Math.round(ot.reduce((a,x)=>a+x[0],0)/ot.reduce((a,x)=>a+x[0]+x[1],0)*100);
  const big=nx.all.filter(x=>Math.abs(x.a)>=4), less=big.filter(x=>Math.abs(x.b)<Math.abs(x.a)).length;
  const P=(...t)=>t.map(x=>`<p>${x}</p>`).join('');
  const fig=(t,intro,s,g,after)=>`<h3>${t}</h3>${P(...intro)}<p class="lk-s">${s}</p>${g}${P(...after)}`;
  return P(
      `2026년 한화는 ${h.rs}점을 냈다. 10개 구단 가운데 KT 다음으로 많은 점수다. 그런데 정규시즌 성적은 ${h.w}승 ${h.l}패 ${h.d}무, 9위였다. 점수를 이렇게 많이 낸 팀이 왜 9위였을까?`,
      '이 글은 점수와 승리가 얼마나 맞아떨어졌는지를 그래프 다섯 개로 살펴본다.')
    +fig('1. 이 점수면 몇 승을 했을까',[
      '야구는 점수를 많이 내고 적게 내줄수록 이기기 쉽다. 그래서 한 시즌 동안 낸 점수(득점)와 내준 점수(실점)를 알면, 보통 몇 승쯤 하는지 어림잡을 수 있다. 이 글에서는 그 값을 <b>계산 승수</b>라고 부른다.',
      '아래 그래프는 실제 승수에서 계산 승수를 뺀 값이다. 막대가 오른쪽으로 길면 점수에 비해 많이 이긴 팀, 왼쪽으로 길면 점수에 비해 덜 이긴 팀이다.'],
      '2026 정규시즌 구단별 승수',luckBars(2026),[
      `한화의 막대가 왼쪽으로 가장 길다. 득점은 2위였지만 실점도 ${h.ra}점으로 가장 많았다. 낸 점수와 내준 점수가 비슷하니 계산으로는 약 ${h.xw.toFixed(0)}승이 나오는데, 실제로는 ${h.w}승이었다. 약 ${Math.abs(h.xwdiff).toFixed(0)}승이 적다.`,
      `반대쪽 끝은 LG다. ${lg.rs}점을 내고 ${lg.ra}점을 내줘 계산으로는 약 ${lg.xw.toFixed(0)}승이지만 실제로는 ${lg.w}승을 했다. 다만 계산 승수는 어림값이라 실제와 몇 승쯤 다른 것은 흔한 일이다. 우리가 살펴볼 것은 막대가 긴 구단이다.`])
    +fig('2. 몇 점 차 경기에서 이기고 졌을까',[
      '점수와 승수가 어긋날 수 있는 원인은 간단하다. 크게 이겨도 1승이고, 아깝게 져도 1패이기 때문이다. 예를 들어 10대 1로 이기고 다음 날 1대 2로 지면, 두 경기에서 11점을 내고 3점만 내줬는데도 성적은 1승 1패다.',
      '이제 한화의 경우를 살펴보자. 2026년 경기를 최종 점수 차에 따라 1점 차, 2~4점 차, 5점 차 이상의 세 줄로 나눠 봤다. 점 하나는 경기 하나가 아니라 <b>한 구단의 승률</b>이다. 구단이 열 곳이라 줄마다 점이 열 개씩 있고, 승률이 비슷한 구단은 점이 겹쳐 보인다.',
      `예를 들어 맨 윗줄의 주황 점은 한화가 1점 차로 끝난 ${m[0][0]+m[0][1]}경기에서 ${m[0][0]}승 ${m[0][1]}패, 승률 ${(m[0][0]/(m[0][0]+m[0][1])).toFixed(3)}을 기록했다는 뜻이다. 오른쪽에 있는 구단일수록 1점 차로 끝난 경기에서 더 많이 이겼다. 아래 두 줄도 같은 방법으로 읽으면 된다. 가운데 0.5는 이긴 경기와 진 경기의 수가 같은 자리다.`],
      '2026 정규시즌 점수 차별 승률 · 점 하나가 한 구단 · 주황이 한화',`<div class="lk-c">${luckMargins()}</div>`,[
      `5점 차 이상으로 벌어진 경기에서 한화는 ${m[2][0]}승 ${m[2][1]}패로 거의 반반이었다. 하지만 1점 차 경기는 ${m[0][0]}승 ${m[0][1]}패, 2~4점 차 경기는 ${m[1][0]}승 ${m[1][1]}패였다. 1점 차 경기와 2~4점 차 경기 모두 승률이 10개 구단 중 가장 낮다.`,
      '즉 한화가 많이 진 쪽은 크게 벌어진 경기가 아니라 4점 차 이내 경기였다.',
      `그렇다면 한화는 4점 차 이내로 끝난 경기에서 점수를 못 낸 걸까, 많이 내준 걸까? 4점 차 이내로 승부가 난 경기만 모아, 한 경기에 평균 몇 점을 내고 내줬는지 이닝대별로 나눠 봤다. 이번에도 점 하나는 한 구단의 평균이다. 위 세 줄은 낸 점수라 오른쪽일수록 좋고, 아래 세 줄은 내준 점수라 왼쪽일수록 좋다.`])
      +`<p class="lk-s">4점 차 이내 경기의 경기당 점수 · 점 하나가 한 구단 · 주황이 한화</p><div class="lk-c">${luckLate()}</div>`+P(
      `한화는 4점 차 이내 경기에서 7회 이후에 경기당 ${lt('rs',2)}점을 냈다. 10개 구단 중 가장 많다. 경기 후반의 득점은 부족하지 않았다.`,
      `반면 내준 점수도 세 이닝대 모두 10개 구단 중 가장 많았다. 특히 7회 이후에는 경기당 ${lt('ra',2)}점을 내줬다.`,
      `4점 차 이내 경기 가운데 한화가 6회까지 앞선 경기는 ${lh.lead6[0]}승 ${lh.lead6[1]}패였다. 이긴 비율은 ${Math.round(lh.lead6[0]/(lh.lead6[0]+lh.lead6[1])*100)}%로, 나머지 9개 구단을 합친 ${hold}%보다 낮다. 6회까지 동점이던 경기에서도 ${lh.tie6[0]}승 ${lh.tie6[1]}패에 그쳤다.`,
      '정리하면 한화는 4점 차 이내 경기에서 10개 구단 중 점수를 가장 많이 냈지만, 가장 많이 내주기도 했다. 6회까지 앞선 경기를 승리로 끝낸 비율도 나머지 구단보다 낮았다.')
    +fig('3. 우연히 이렇게 될 수도 있을까',[
      '점수를 많이 낸 날에 하필 많이 내주고, 적게 내준 날에 하필 못 치는 일이 겹치면 실력과 상관없이 승수가 줄 수 있다. 득점과 실점이 이렇게 엇갈리는 것만으로 한화처럼 약 12승이나 차이가 날 수 있는지 컴퓨터로 시험해 봤다.',
      `방법은 이렇다. 한화의 144경기 득점과 실점을 카드처럼 따로 적어 두고, 마구 섞어서 다시 짝짓는다. 이렇게 만든 144경기가 가상의 시즌 하나다. 가상의 시즌을 ${S.n/10000}만 번 만들어 승률을 구했다. 막대가 높을수록 아래에 적힌 승률이 자주 나왔다는 뜻이다.`],
      `가상의 시즌 ${S.n/10000}만 번의 승률 · 세로선이 한화의 실제 승률`,`<div class="lk-c">${luckHist()}</div>`,[
      `가상의 시즌은 대부분 승률 0.43~0.53에 모였다. 한화의 실제 승률 ${S.pct.toFixed(3)}만큼 낮거나 더 낮은 경우는 ${S.n/10000}만 번 중 ${S.low}번뿐이었다. 한화의 12승 차이는 득점과 실점이 우연히 엇갈린 것만으로는 설명하기 어려울 만큼 컸다.`])
    +fig('4. 다음 해에도 이어졌을까',[
      '계산과 어긋난 정도가 그 팀만의 특징이라면 다음 해에도 비슷하게 나타날 것이다. 그래서 2024년과 2025년의 10개 구단이 다음 해에 어떻게 바뀌었는지 이어 봤다.',
      '선 하나는 한 구단의 두 해를 이은 것이다. 구단 열 곳을 2024년과 2025년에 한 번씩 이어 모두 스무 개다. 왼쪽 끝이 그해의 차이, 오른쪽 끝이 다음 해의 차이다. 가운데 0에 가까울수록 계산과 실제가 비슷했다는 뜻이다. 그해 차이가 가장 컸던 세 팀만 주황색으로 표시했다.'],
      '실제 승수 − 계산 승수 · 2024·2025년 10개 구단, 모두 20번',`<div class="lk-c">${nx.svg}</div>`,[
      `표시한 세 팀은 모두 다음 해에 차이가 줄었고, NC는 덜 이긴 쪽에서 더 이긴 쪽으로 바뀌었다. 전체로 봐도 계산과 4승 이상 달랐던 ${big.length}번 중 ${less}번은 다음 해에 차이가 줄었다.`,
      '두 해만 살펴본 결과지만, 크게 어긋난 구단은 대체로 다음 해에 계산과 가까워졌다.'])
    +`<h3>정리</h3>`+P(
      `2026년 한화는 득점과 실점으로 어림잡은 것보다 약 ${Math.abs(h.xwdiff).toFixed(0)}승을 덜 했다. 4점 차 이내 경기에서 점수를 가장 많이 내고도 그보다 더 많이 내줬고, 모자란 승수는 우연만으로 보기에는 컸다.`,
      '실력과 운이 각각 얼마였는지까지 나눌 수는 없다. 하지만 2027년 한화를 볼 때 눈여겨볼 곳은 분명하다. 4점 차 이내 경기에서 실점을 얼마나 줄이느냐다.')
    +`<div class="lk-src"><b>출처</b>
  <p>KBO 공식 값: 2024~2026 정규시즌 2,160경기의 점수와 승패. 포스트시즌은 뺐다. 이닝별 점수는 KBO 스코어보드의 2026 정규시즌 ${LUCK_LATE.games}경기.</p>
  <b>계산 방법</b>
  <p>계산 승수는 큐런이 계산한 값으로, KBO 공식 기록이 아니다. 식은 ${METRICS.team.xw.formula}이다(^1.83은 1.83제곱). 야구에서 '피타고리안 승률'이라고 부르는 방법이고, 1.83은 <a href="https://www.mlb.com/glossary/advanced-stats/pythagorean-winning-percentage" target="_blank" rel="noopener">미국 기록 사이트 베이스볼 레퍼런스가 쓰는 값</a>이다.</p>
  <p>가상의 시즌은 득점과 실점이 서로 영향을 주지 않는다고 가정하고, 계산과 차이가 가장 큰 한화만 골라 만들었다.</p>
  <p>승률은 KBO와 같이 무승부를 빼고 승 ÷ (승 + 패)로 냈다.</p></div>`;
}

const ANALYSES = [
  {id:'luck-2026', season:2026, date:'2026-12-22', title:'실력이었나, 운이었나',
   lead:'득점·실점으로 계산한 승수와 실제 승수 비교',
   get thumb(){return luckThumb(2026)}, get body(){return luckBody()}, // METRICS가 이 파일 뒤에 불려서, 화면을 그릴 때 만들어요
  },
];
