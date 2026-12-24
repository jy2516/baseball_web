"""이 사이트에 있으면 안 되는 기록이 섞였는지, 저장된 값이 정상인지 검사함. 하나라도 걸리면 실패로 끝나서 배포가 멈춤.
(.github/workflows/check.yml이 PR마다, deploy-pages.yml이 배포 직전에 실행)

여기에 두는 데이터는 아래 FILES에 적힌 파일뿐. 새 데이터 파일을 더하려면 여기에도 적어야 함.
  - 경기 일정에는 날짜·시각·대진·구장만. 점수·승패·취소는 넣지 않음
  - 순위는 끝난 시즌의 KBO 최종 순위 한 표만
  - 선수·구단별 기록은 넣지 않음

사용: python3 scripts/check_site.py
"""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
FILES = {"news.json", "mlb_news.json", "weather.json", "schedule.json", "standings.json",
         "fa_market.json", "offseason.json", "foreign_names.json", "park_factors.json"}
LIVE_ONLY = {"news.json", "mlb_news.json"}  # 저장소에 두지 않고 배포할 때만 채우는 파일 (scripts/live_news.py)
CODES = {"lg", "doosan", "kia", "samsung", "lotte", "hanwha", "ssg", "nc", "kt", "kiwoom"}
bad = []


def need(ok, msg):
    if not ok:
        bad.append(msg)


def load(name):
    return json.loads((ROOT / "data" / name).read_text(encoding="utf-8"))


def check_files():
    have = {str(p.relative_to(ROOT / "data")) for p in (ROOT / "data").rglob("*") if p.is_file()}
    need(have <= FILES, f"data/에 허락하지 않은 파일: {sorted(have - FILES)}")
    missing = FILES - LIVE_ONLY - have
    need(not missing, f"data/에 빠진 파일: {sorted(missing)}")
    for f in FILES & have:
        try:
            load(f)
        except ValueError as e:
            bad.append(f"data/{f}를 읽지 못함: {e}")


def check_schedule():
    s = load("schedule.json")
    need(set(s) == {"season", "asof", "source", "games"}, f"schedule.json에 다른 값: {sorted(s)}")
    n = 0
    for day, games in s["games"].items():
        need(re.fullmatch(rf"{s['season']}-\d\d-\d\d", day), f"일정 날짜가 {s['season']} 시즌이 아님: {day}")
        for g in games:
            n += 1
            need(set(g) == {"away", "home", "time", "stadium"}, f"{day} 일정에 허락하지 않은 값: {sorted(g)}")
            need({g.get("away"), g.get("home")} <= CODES and g.get("away") != g.get("home"), f"{day} 구단이 이상함: {g}")
            need(re.fullmatch(r"\d\d:\d\d", g.get("time") or ""), f"{day} 경기 시각이 이상함: {g}")
        teams = [x for g in games for x in (g.get("away"), g.get("home"))]
        need(len(teams) == len(set(teams)), f"{day}에 같은 구단이 두 번 나옴")
    need(0 < n <= 720, f"일정 경기 수가 이상함: {n}")
    return n


def check_standings():
    s = load("standings.json")
    rows = s["rows"]
    need({r["team"] for r in rows} == CODES and len(rows) == 10, "순위표 구단이 10개가 아님")
    need([r["rank"] for r in rows] == list(range(1, 11)), "순위가 1~10이 아님")
    for r in rows:
        need(r["g"] == r["w"] + r["l"] + r["d"] == 144, f"순위표 경기 수가 맞지 않음: {r}")
        need(abs(r["pct"] - r["w"] / (r["w"] + r["l"])) < 0.001, f"순위표 승률이 승·패와 맞지 않음: {r}")
    need(sum(r["w"] for r in rows) == sum(r["l"] for r in rows), "순위표의 승과 패 합이 다름")


def check_parks():
    m = re.search(r"window\.METRICS =\n(\{.*\})", (ROOT / "js/metrics.js").read_text(encoding="utf-8"), re.S)
    lo, hi = json.loads(m.group(1))["park"]["pf_r"]["range"]
    for name, v in load("park_factors.json")["parks"].items():
        for x in (v["pf_r"], *v["per"].values()):
            need(lo <= x <= hi, f"파크팩터가 정상 범위 밖: {name} {x}")
        need(abs(v["home_rpg"] / v["road_rpg"] * 100 - v["pf_r"]) <= 1, f"파크팩터가 식과 맞지 않음: {name}")


def check_code():
    """화면 코드가 이 사이트에 없는 데이터 파일을 읽지 않는지"""
    for p in [ROOT / "index.html", *(ROOT / "js").rglob("*.js")]:
        t = p.read_text(encoding="utf-8")
        for f in re.findall(r"""(?:getJSON\('|fetch\('data/)([\w/]+\.json)""", t):
            need(f in FILES, f"{p.name}이 없는 파일을 읽음: {f}")


def main():
    check_files()
    if not bad:
        n = check_schedule()
        check_standings()
        check_parks()
        check_code()
    if bad:
        for b in bad[:30]:
            print(f"::error::{b}")
        return 1
    print(f"이상 없음 (일정 {n}경기)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
