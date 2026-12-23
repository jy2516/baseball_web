"""스토브리그 점검용 기사 모음: 네이버 검색 API로 계약·트레이드·보상선수 기사를 받아 data/stove_news.json에 쌓아요.

사이트 화면에는 쓰지 않아요. Claude의 '스토브리그 오피셜 소식 자동 반영' 정기 작업(한국 8:48부터 3시간마다)이
이 파일을 읽고, '[오피셜]·[공식발표]·계약 완료' 기사만 골라 data/offseason.json·data/fa_market.json에 반영해요 (정연, 2026-12-14).

- 주요 뉴스 수집(.github/workflows/news.yml)과 같이 돌지만, 비시즌(11~2월)에 한국 시간 8·11·14·17·20·23시에만 검색해요.
  그 밖의 시각에는 아무것도 안 함. 한 번에 5번 호출 → 하루 30번 (주요 뉴스 64번과 합쳐 하루 94번, 한 달 약 2,900번.
  네이버 한도: 하루 300, 한 달 5,000)
- 아직 점검하지 않은 기사만 남겨요 (정연, 2026-12-23: 이미 반영되거나 지난 기사는 저장할 필요 없음).
  기사마다 받은 시각(added)을 적고, 정기 작업이 점검을 마치면 --prune <시각>으로 checked_until을 올려
  그 시각까지 받은 기사를 지워요. 발행 시각이 아니라 받은 시각으로 가르므로, 네이버에 늦게 뜬 기사도 빠지지 않아요.
  지운 기사는 링크의 짧은 해시(seen)만 7일 남겨, 같은 기사가 검색에 또 나와도 다시 쌓지 않아요(제목·요약은 안 남김).
  점검이 건너뛰면 기사가 남아 있다가 다음 점검 때 같이 봐요. 7일이 지난 기사는 그냥 지워요.
- 고르는 규칙: 제목·요약에 KBO 표시(구단 이름 등)가 있는 기사만. 제목·요약·언론사·시간·링크만 저장(본문·사진 없음).

사용법:
    NAVER_CLIENT_ID=... NAVER_CLIENT_SECRET=... python scraper/stove_news.py          # 시각이 맞을 때만 검색
    NAVER_CLIENT_ID=... NAVER_CLIENT_SECRET=... python scraper/stove_news.py --force  # 시각과 상관없이 검색
    python scraper/stove_news.py --prune 2026-12-23T08:01+09:00                      # 점검 끝: 그때까지 받은 기사 지우기
"""
import argparse
import hashlib
import json
import os
import sys
from datetime import datetime, timedelta
from email.utils import parsedate_to_datetime

from news import KBO_SIGN, KST, ROOT, clean, fetch, has, press_of, words

OUT = ROOT / 'data' / 'stove_news.json'
QUERIES = [('프로야구 계약', 100), ('프로야구 트레이드', 50), ('보상선수', 50), ('프로야구 공식발표', 100),
           ('FA 등급', 50)]  # FA 승인 공시의 등급(A·B·C), 보상금만 받는 보상 소식
MONTHS = {11, 12, 1, 2}             # 비시즌
HOURS = {8, 11, 14, 17, 20, 23}     # 점검(매 :48)보다 먼저 받아 둠
KEEP_DAYS = 7
NOTE = ('스토브리그 점검용(화면에 안 씀). scraper/stove_news.py가 씀. '
        '점검을 마친 checked_until까지 받은(added) 기사는 지우고 링크 해시(seen)만 7일 남김')


def h(url):
    return hashlib.sha1(url.encode()).hexdigest()[:12]


def load():
    if OUT.exists():
        try:
            return json.loads(OUT.read_text(encoding='utf-8'))
        except Exception as e:
            print(f'이전 파일 읽기 실패: {e}', file=sys.stderr)
    return {}


def split(prev, checked):
    """checked까지 받은 기사는 seen(링크 해시)으로 옮기고, 나머지만 남겨요."""
    items, seen = {}, dict(prev.get('seen', {}))
    for o in prev.get('items', []):
        if (o.get('added') or o['time']) <= checked:
            seen[h(o['url'])] = o['time']
        else:
            items[o['url']] = o
    return items, seen


def save(now, updated, checked, items, seen):
    cut = (now - timedelta(days=KEEP_DAYS)).isoformat(timespec='minutes')
    out = sorted((o for o in items.values() if o['time'] >= cut), key=lambda o: o['time'], reverse=True)
    seen = {k: v for k, v in sorted(seen.items()) if v >= cut}
    OUT.write_text(json.dumps({'_note': NOTE, 'updated': updated, 'checked_until': checked, 'items': out, 'seen': seen},
                              ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--force', action='store_true', help='달·시각과 상관없이 검색')
    ap.add_argument('--prune', metavar='시각', help='점검을 마친 시각(파일의 updated). 그때까지 받은 기사를 지우고 끝냄')
    a = ap.parse_args()
    now = datetime.now(KST)
    if a.prune:
        prev = load()
        checked = max(a.prune, prev.get('checked_until', ''))
        items, seen = split(prev, checked)
        out = save(now, prev.get('updated', ''), checked, items, seen)
        print(f'data/stove_news.json: {checked}까지 점검 끝, 남은 기사 {len(out)}개')
        return 0
    if not a.force and (now.month not in MONTHS or now.hour not in HOURS):
        print(f'스토브리그 검색 안 하는 시각: {now:%m월 %H시}')
        return 0
    if not (os.environ.get('NAVER_CLIENT_ID') and os.environ.get('NAVER_CLIENT_SECRET')):
        print('NAVER_CLIENT_ID / NAVER_CLIENT_SECRET 없음', file=sys.stderr)
        return 1

    prev = load()
    checked = prev.get('checked_until', '')
    items, seen = split(prev, checked)
    added = now.isoformat(timespec='minutes')
    exclude, got = words('news_exclude.txt'), 0
    for q, n in QUERIES:
        try:
            res = fetch(q, n)
        except Exception as e:  # 하나가 실패해도 나머지로 만듦
            print(f'검색 실패: {q}: {e}', file=sys.stderr)
            continue
        for it in res:
            t, d = clean(it.get('title')), clean(it.get('description'))
            url = it.get('originallink') or it.get('link', '')
            if not url or url in items or h(url) in seen or has(t, exclude) or not has(t + ' ' + d, KBO_SIGN):
                continue
            try:
                when = parsedate_to_datetime(it.get('pubDate')).astimezone(KST)
            except Exception:
                continue
            items[url] = {'time': when.isoformat(timespec='minutes'), 'press': press_of(url), 'title': t, 'desc': d,
                          'url': url, 'naver': it.get('link', ''), 'query': q, 'added': added}
            got += 1

    out = save(now, added, checked, items, seen)
    print(f'data/stove_news.json: 새 기사 {got}개, 모두 {len(out)}개')
    return 0


if __name__ == '__main__':
    sys.exit(main())
