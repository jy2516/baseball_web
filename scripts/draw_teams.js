// [DOODLE-04] 구단 유니폼 그림을 다시 그려 assets/teams/에 저장. 색을 바꿀 때만 손으로 돌림 (사이트에서는 저장된 그림만 씀)
// 공식 로고나 실제 유니폼을 옮긴 것이 아니라, 열 구단이 서로 구분되게 색과 무늬를 정해 큐런이 그린 그림
// 쓰는 법: node scripts/draw_teams.js   (playwright 필요)
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..'), OUT = path.join(ROOT, 'assets/teams');

const W = '#FFFFFF';
const TEAMS = {
  lg:      { name: 'LG',  body: W,         sleeve: W,         text: '#C30452', pin: '#222222' },
  doosan:  { name: '두산', body: '#131230', sleeve: '#131230', text: W,         trim: W },
  kia:     { name: 'KIA', body: '#EA0029', sleeve: '#111111', text: W,         trim: W },
  samsung: { name: '삼성', body: '#0A5BC4', sleeve: '#0A5BC4', text: W,         trim: W },
  lotte:   { name: '롯데', body: '#8CC8F0', sleeve: '#8CC8F0', text: '#041E42', trim: '#D7263D' },
  hanwha:  { name: '한화', body: '#FF6600', sleeve: '#FF6600', text: W,         trim: W },
  ssg:     { name: 'SSG', body: W,         sleeve: '#CE0E2D', text: '#CE0E2D', trim: '#FFC832' },
  nc:      { name: 'NC',  body: '#315288', sleeve: '#C9A66B', text: W,         trim: '#1D3560' },
  kt:      { name: 'KT',  body: '#111111', sleeve: W,         text: W,         trim: '#EB1C24' },
  kiwoom:  { name: '키움', body: '#820024', sleeve: '#820024', text: W,         trim: '#F2A7BE' },
};

(async () => {
  const browser = await chromium.launch(), page = await browser.newPage();
  await page.goto('file://' + path.join(ROOT, '404.html'));
  await page.setContent(`<link rel="stylesheet" href="file://${ROOT}/css/hand.css">`);
  await page.addScriptTag({ path: path.join(ROOT, 'js/crayon.js') });
  const files = await page.evaluate(async teams => {
    await document.fonts.load('27px "Qrun Hand"', Object.values(teams).map(t => t.name).join(''));
    const url = c => c.toDataURL('image/webp', .86).split(',')[1];
    return Object.entries(teams).flatMap(([code, t], i) =>
      [[code, url(Crayon.jersey(t, t.name, i + 3, 3))], [code + '-s', url(Crayon.jersey(t, '', i + 3, 1))]]);
  }, TEAMS);
  fs.mkdirSync(OUT, { recursive: true });
  for (const [name, b64] of files) fs.writeFileSync(path.join(OUT, name + '.webp'), Buffer.from(b64, 'base64'));
  await browser.close();
  console.log(`${files.length}장 저장`);
})();
