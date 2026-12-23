"""CHANGELOG.md에서 날짜별 PR 횟수만 세어 JSON으로 내보냄. 배포할 때 실행 (.github/workflows/deploy-pages.yml).

PR 제목은 GitHub의 CHANGELOG.md에만 있고, 사이트의 개발 기록 그래프에는 날짜와 횟수만 올라감.

사용: python3 scripts/pr_counts.py > pr_counts.json
"""
import json
import re
from pathlib import Path

counts, day = {}, None
for line in Path("CHANGELOG.md").read_text(encoding="utf-8").splitlines():
    m = re.match(r"## (\d{4}-\d\d-\d\d)$", line.strip())
    if m:
        day = m[1]
    elif day and line.startswith("- **PR "):
        counts[day] = counts.get(day, 0) + 1
print(json.dumps(counts))
