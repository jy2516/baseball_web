"""[MLB-01] MLB 화면(/mlb/)용 영어 뉴스를 GDELT 공개 파일로 받아 data/mlb_news.json에 적어요. 저장소에 커밋하지 않고 사이트에만 배포해요.

KBO 홈 뉴스(scraper/news.py → data/news.json)와 섞이지 않게 출처·코드·저장 파일을 따로 둬요. 키는 필요 없어요.
실행은 .github/workflows/news.yml → deploy-pages.yml (한 시간마다).

GDELT는 전 세계 기사의 제목·주소를 15분마다 파일(GKG 2.1)로 공개해요. 지난번 뒤에 새로 나온 파일만 받아요(한 개 약 4MB).
이용 조건 (https://gdeltproject.org/about, 2026-12-23 확인): 상업·개인 용도 모두 무료, 다시 싣기 허용.
대신 GDELT를 출처로 적고 https://www.gdeltproject.org/ 로 연결해야 해요 (화면 맨 아래에 표시).

고르는 규칙
  - 아래 SITES의 언론사 기사만, 주소에 /mlb/가 있거나 제목에 MLB가 있는 것만 (MLB Trade Rumors는 전부 MLB라 표시가 없어도 됨)
  - 제목에 KBO·NPB가 있으면 뺌 (다른 리그 계약 소식. KBO 화면과 섞이지 않게)
  - 도박·예측시장, 라이브 채팅, 선수별 모음, 설문·질문 모음·구독 안내는 뺌
  - 비슷한 제목은 하나만, 새 기사부터 탭마다 10개 (한 탭에 한 언론사는 5개까지)
탭 나누기 (topic): 제목의 낱말로 한 기사에 하나만 붙임. 이적·계약 → 경기 → 선수 → 리그 순으로 처음 맞는 것.
  - 노사 협상·제도, 코치·프런트 채용은 'Sign'이나 'Free Agent'가 있어도 먼저 리그로 보냄
  - 어디인지 확실하지 않으면 null로 두고 '전체'에만 보여 줌
지난 기사는 쌓지 않아요: 이틀 지난 기사는 파일에서 지워요.
저장하는 것: 제목(영어 그대로)·언론사·원문 링크·GDELT가 기사를 찾은 시각. 본문과 사진은 저장하지 않아요.

사용법: python scraper/news_mlb.py [--verbose]   # --verbose: 뺀 기사와 남긴 기사 제목 출력 (내 컴퓨터에서만)
"""
import html
import io
import json
import re
import sys
import zipfile
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta, timezone
from difflib import SequenceMatcher
from pathlib import Path
from urllib.parse import urlparse

import requests

BASE = 'https://storage.googleapis.com/data.gdeltproject.org/gdeltv2/'  # data.gdeltproject.org와 같은 곳(https 주소)
OUT = Path(__file__).resolve().parent.parent / 'data' / 'mlb_news.json'
KST = timezone(timedelta(hours=9))
KEEP = 10
PER_PRESS = 5
MAX_AGE = timedelta(hours=48)
STEP = timedelta(minutes=15)
SITES = {'espn.com': 'ESPN', 'cbssports.com': 'CBS Sports', 'apnews.com': 'AP', 'nbcsports.com': 'NBC Sports', 'foxsports.com': 'FOX Sports',
         'si.com': 'Sports Illustrated', 'usatoday.com': 'USA Today', 'mlb.com': 'MLB.com', 'mlbtraderumors.com': 'MLB Trade Rumors'}
SKIP_TITLE = re.compile(r'kalshi|polymarket|betting|\bodds\b|\bbets?\b|sportsbook|promo code|\bchat\b|the opener:|^poll:|mailbag|^support mlbtr|rumors - mlb trade rumors', re.I)
SKIP_URL = re.compile(r'/prediction-markets/|/betting/|/players?/', re.I)

LEAGUE_FIRST = re.compile(
    r"\bCBA\b|\bMLBPA\b|collective bargaining|salary cap|competitive balance|(during|as) (the )?lockout|trade draft picks|"
    r"\bhir(e|es|ed|ing)\b|coach|front office|personnel|general manager|\bA?GM\b|coordinator|\bowners?\b|commissioner|manfred", re.I)
TOPICS = [
    ('이적·계약', re.compile(
        r"\b(re-?)?sign(s|ed|ing)?\b|\btrad(e|es|ed|ing)\b|\bacqui(re|res|red|sitions?)\b|\bfree agen(t|ts|cy)\b|\bextension\b|\bcontracts?\b|"
        r"\bminor league deals?\b|\b\d+-year\b|\bdfa\b|\bdesignate[ds]?\b|\bwaivers?\b|\bnon-tender(s|ed)?\b|\b(released|outrights?|outrighted)\b|\broster moves?\b", re.I)),
    ('경기', re.compile(
        r"\b(beats?|defeats?|walk-?off|shutout|no-hitter|sweeps?|recap|probable pitchers|starting lineups?|game [1-7]|extra innings|"
        r"world series|wild card series|division series|[an]lcs|[an]lds|opening day)\b|\b\d{1,2}-\d{1,2} (win|loss|victory)\b", re.I)),
    ('선수', re.compile(
        r"\binjur(y|ies|ed)\b|\bsurgery\b|\brecover(y|ing|s)?\b|\brehab\b|\binjured list\b|\bretir(e|es|ed|ing|ement)\b|passes away|\bprospects?\b|"
        r"\brotation\b|\bcatchers?\b|\bpitchers?\b|\bhome runs?\b|\bWAR\b|\bbounced back\b|\broles\b|\bbase(man|men)\b|\bplayers?\b|\bplanning to return\b|\bto their mlb roster\b|\bon their mlb roster\b", re.I)),
    ('리그', re.compile(
        r"\blockout\b|\bunion\b|\brules?\b|\buniforms?\b|\bballparks?\b|\bstadium\b|\bschedule\b|\bexpansion\b|\bfarm systems?\b|\bhall of fame\b", re.I)),
]


def topic_of(title):
    """기사가 들어갈 탭 이름. 확실하지 않으면 None('전체'에만)."""
    if LEAGUE_FIRST.search(title):
        return '리그'
    return next((n for n, p in TOPICS if p.search(title)), None)


def press_of(url):
    u = urlparse(url)
    if u.scheme in ('http', 'https'):
        for d, name in SITES.items():
            if u.hostname == d or (u.hostname or '').endswith('.' + d):
                return name
    return None


def why_not(title, url, now):
    """뺄 이유. 남길 기사면 None."""
    if re.search(r'\b(KBO|NPB)\b', title):
        return '다른 리그'
    if not re.search(r'\bMLB\b', title) and '/mlb/' not in url and not re.search(r'mlbtraderumors\.com/20\d\d/\d\d/', url):
        return 'MLB 표시 없음'
    if SKIP_TITLE.search(title) or SKIP_URL.search(url):
        return '도박·채팅·모음 페이지'
    m = re.search(r'/(20\d\d)/(\d\d)/', url)  # 주소에 연월이 있으면 옛 기사를 뒤늦게 찾은 것인지 확인
    if m and m[1] + m[2] < (now.astimezone(timezone.utc) - MAX_AGE).strftime('%Y%m'):
        return '지난 기사'
    return None


def read_file(when):
    """15분 파일 하나에서 고른 언론사의 (제목, 주소, 언론사, 시각)을 꺼내요. 파일이 없으면 None."""
    r = requests.get(BASE + when.strftime('%Y%m%d%H%M%S') + '.gkg.csv.zip', timeout=60)
    if r.status_code == 404:  # GDELT가 가끔 한 칸을 건너뜀
        return None
    r.raise_for_status()
    rows = []
    with zipfile.ZipFile(io.BytesIO(r.content)) as z, z.open(z.namelist()[0]) as f:
        for line in f:
            if b'mlb' not in line and b'MLB' not in line:
                continue
            c = line.decode('utf-8', 'replace').rstrip('\n').split('\t')
            if len(c) < 27:
                continue
            m = re.search(r'<PAGE_TITLE>(.*?)</PAGE_TITLE>', c[26])  # GKG 2.1: 5번째 칸 주소, 27번째 칸 제목
            press = press_of(c[4])
            if m and press:
                rows.append((re.sub(r'\s+', ' ', html.unescape(m[1])).strip(), re.sub(r'\.html/email$', '.html', c[4]), press, when))  # /email은 같은 기사의 메일 보내기 주소
    return rows


def main():
    verbose = '--verbose' in sys.argv
    now = datetime.now(KST)
    r = requests.get(BASE + 'lastupdate.txt', timeout=30)
    r.raise_for_status()
    last = datetime.strptime(re.search(r'(\d{14})\.gkg', r.text)[1], '%Y%m%d%H%M%S').replace(tzinfo=timezone.utc)
    if now - last > timedelta(hours=6):
        print(f'GDELT 파일이 멈춤(마지막 {last}): 이전 mlb_news.json을 그대로 둠', file=sys.stderr)
        return 1

    old, since = [], last - MAX_AGE
    try:
        d = json.loads(OUT.read_text(encoding='utf-8'))
        since = max(since, datetime.fromisoformat(d['read_to']))
        old = d['items']
    except (OSError, ValueError, KeyError):  # 처음이거나 파일이 깨졌으면 이틀치를 새로 읽음
        pass
    slots = [last - STEP * i for i in range(int((last - since) / STEP))]
    with ThreadPoolExecutor(4) as ex:
        got = list(ex.map(read_file, slots))
    if slots and all(g is None for g in got):
        print('GDELT 파일을 하나도 못 받음: 이전 mlb_news.json을 그대로 둠', file=sys.stderr)
        return 1

    cand = []
    for title, url, press, when in (x for g in got if g for x in g):
        w = why_not(title, url, now)
        if w:
            if verbose:
                print(f'뺌({w}): {title} <{url}>')
        else:
            cand.append({'title': title, 'press': press, 'url': url, 'time': when.astimezone(KST).isoformat(timespec='minutes')})
    items = []
    for c in cand + old:
        c['topic'] = topic_of(c['title'])  # 규칙을 고치면 이미 받아 둔 기사에도 바로 적용
    for c in sorted(cand + old, key=lambda c: c['time'], reverse=True):
        if now - datetime.fromisoformat(c['time']) <= MAX_AGE and sum(i['topic'] == c['topic'] for i in items) < KEEP and \
           sum((i['topic'], i['press']) == (c['topic'], c['press']) for i in items) < PER_PRESS and \
           not any(SequenceMatcher(None, c['title'].lower(), i['title'].lower()).ratio() >= 0.6 for i in items):
            items.append(c)
    for i in items if verbose else []:
        print('남김:', i['time'], i['press'], i['topic'] or '전체에만', '|', i['title'])
    OUT.write_text(json.dumps({'updated': now.strftime('%Y-%m-%dT%H:%M+09:00'), 'source': 'GDELT Project', 'read_to': last.isoformat(),
                               'items': items}, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    print(f'data/mlb_news.json: {len(items)}개 (새로 읽은 파일 {len(slots)}개)')
    return 0


if __name__ == '__main__':
    sys.exit(main())
