"""임시: 최신순과 관련도순 비교. 기사 제목은 찍지 않고 개수만 찍음."""
import os, sys, time
from datetime import datetime, timedelta
import requests
import news as N
now = datetime.now(N.KST); d = f'{now.day}일'
kbo = [n for n in N.kbo_players() if n not in N.words('news_mlb_players.txt')]
ex, pl = N.words('news_exclude.txt'), N.words('news_mlb_players.txt')
def get(q, start=1, n=20, sort='sim'):
    time.sleep(.2)
    r = requests.get(N.API, params={'query': q, 'display': n, 'start': start, 'sort': sort}, timeout=15, headers={
        'X-NCP-APIGW-API-KEY-ID': os.environ['NAVER_CLIENT_ID'], 'X-NCP-APIGW-API-KEY': os.environ['NAVER_CLIENT_SECRET']})
    r.raise_for_status(); return r.json().get('items', [])
def look(items, mlb=False):
    out = {}
    f72 = f24 = 0
    for i in items:
        h = (now - N.parsedate_to_datetime(i['pubDate'])).total_seconds() / 3600
        if h > 72: continue
        f72 += 1; f24 += h <= 24
        it = {'title': N.clean(i['title']), 'desc': N.clean(i['description']), 'link': i['link'], 'url': i['originallink'] or i['link']}
        if N.keep(it, ex, pl, mlb, kbo) is None:
            out[it['url']] = (N.score(it['title'], N.press_of(it['url']), h, kbo) - (4 if mlb else 0), h, it['title'])
    return f72, f24, out
def pick(c):
    o = []
    for u, x in sorted(c.items(), key=lambda z: -z[1][0]):
        if any(N.similar(x[2], y[2]) or N.same_player(x[2], y[2], kbo) for _, y in o): continue
        o.append((u, x))
        if len(o) == 5: break
    return o
def show(name, o): print(name, len(o), '개, 점수/시간:', ' '.join(f'{x[0]:.1f}/{x[1]:.0f}h' for _, x in o))
base = {}
for q, n, m in N.QUERIES:
    a, b, c = look(get(q, n=n, sort='date'), m); base.update(c); print(f'date {q} {n}: 72h {a} 24h {b} 통과 {len(c)}')
top = pick(base); show('지금 방식', top)
allc = {}
for q, s in [('프로야구',1),('프로야구',21),('KBO',1),('KBO',21),('KBO FA',1),('KBO 계약',1),('KBO 영입',1),('KBO 트레이드',1),('KBO 부상',1),('KBO 연봉',1),('KBO 감독',1),
             (f'프로야구 {d}',1),(f'프로야구 {d}',21),(f'KBO {d}',1),(f'KBO FA {d}',1),(f'KBO 계약 {d}',1),(f'KBO 외국인 선수 {d}',1),(f'KBO 부상 {d}',1),(f'KBO 구단 {d} 발표',1)]:
    a, b, c = look(get(q, s)); new = len(set(c) - set(allc)); allc.update(c)
    print(f'sim {q} @{s}: 72h {a} 24h {b} 통과 {len(c)} 처음 나온 것 {new} | 단독 top', ' '.join(f'{x[0]:.1f}' for _, x in pick(c)))
for q in ['코리안 메이저리거','메이저리그 한국인','이정후 김하성 부상 이적']:
    a, b, c = look(get(q), True); print(f'sim MLB {q}: 72h {a} 24h {b} 통과 {len(c)}')
o = pick(allc); show('관련도순 전부', o)
print('지금 5개 중 같은 소식이 관련도순에도 있음:', sum(any(N.similar(x[2], y[2]) or N.same_player(x[2], y[2], kbo) for y in allc.values()) for _, x in top))
