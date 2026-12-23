"""구조를 바꾼 PR에 운영 지도(docs/운영지도.md) 수정이 빠졌는지 점검해요. 빠졌으면 실패로 끝내요.
(.github/workflows/ops-map-check.yml이 PR마다 실행. 규칙은 CLAUDE.md '운영 지도')

사용: python3 scripts/check_ops_map.py <비교할 기준, 예: origin/main>
"""
import re
import subprocess
import sys

MAP = "docs/운영지도.md"
# 고치기만 해도 지도를 봐야 하는 파일: 자동 실행, 검사 기준
ANY_CHANGE = re.compile(r"^(\.github/workflows/|scripts/(check_site|check_fresh)\.)")
# 새로 생기거나 없어질 때만 보는 파일: 수집 코드, 데이터 종류 (매일 바뀌는 값은 해당 없음)
ADD_OR_DELETE = re.compile(r"^(scraper/[^/]+\.py|data/[^/]+\.json)$")


def missing(changes):
    """[(상태, 파일)] → 지도도 고쳐야 하는데 안 고친 파일 목록"""
    if any(f == MAP and s != "D" for s, f in changes):
        return []
    return [f for s, f in changes if ANY_CHANGE.match(f) or (s in "AD" and ADD_OR_DELETE.match(f))]


def main():
    # 이름 바꾸기도 삭제+추가로 봐요(--no-renames). -z: 한글 파일 이름을 그대로 읽어요
    out = subprocess.run(["git", "diff", "--name-status", "--no-renames", "-z", f"{sys.argv[1]}...HEAD"],
                         capture_output=True, text=True, check=True).stdout.split("\0")
    files = missing(list(zip(out[::2], out[1::2])))
    if not files:
        print("이상 없음")
        return 0
    print(f"::error::구조가 바뀌었는데 {MAP}가 그대로임: {', '.join(files)}")
    print("지도에 적힌 내용이 달라졌으면 같은 PR에서 고치기. 달라질 내용이 없으면 PR에 '지도 변경 없음' 라벨 붙이기")
    return 1


if __name__ == "__main__":
    sys.exit(main())
