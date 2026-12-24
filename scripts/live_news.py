"""지금 사이트에 떠 있는 뉴스 목록(news.json, mlb_news.json)을 data/로 받아 옴.

뉴스 목록은 저장소에 커밋하지 않고 사이트에만 있음. 그래서 새로 배포할 때, 뉴스를 새로 받을 때, 갱신을 점검할 때 먼저 이 파일을 돌림.
  - 사이트에 파일이 없으면(404) 없는 채로 넘어감 → 화면에는 '뉴스 없음'이나 '불러오지 못함'으로 보임
  - 그 밖의 이유로 못 받으면 실패로 끝냄 → 배포가 멈추고 사이트는 지난번 그대로 남음

사용: python3 scripts/live_news.py
"""
import json
import sys
import time
from pathlib import Path
from urllib.error import HTTPError
from urllib.request import Request, urlopen

SITE = "https://qrunkbo.com/data/"
DATA = Path(__file__).resolve().parent.parent / "data"


def fetch(name):
    for wait in (5, 20, 0):
        try:
            req = Request(f"{SITE}{name}?t={int(time.time())}", headers={"User-Agent": "Mozilla/5.0"})  # t: 중간에 저장된 옛 파일을 받지 않게
            with urlopen(req, timeout=30) as r:
                d = json.load(r)
            (DATA / name).write_text(json.dumps(d, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
            print(f"{name}: {len(d['items'])}개, {d['updated']} 기준")
            return True
        except HTTPError as e:
            if e.code == 404:
                print(f"{name}: 사이트에 없음")
                return True
            err = e
        except (OSError, ValueError, KeyError) as e:
            err = e
        time.sleep(wait)
    print(f"::error::사이트의 {name}을 받지 못함: {err}")
    return False


if __name__ == "__main__":
    sys.exit(0 if all([fetch(n) for n in ("news.json", "mlb_news.json")]) else 1)
