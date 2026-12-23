/* [MET-01] 지표 목록: 이 사이트에 나오는 계산 지표의 이름·식·소수점·정상 범위를 여기 한 곳에 적음.
 *   park(구장 지표)는 data/park_factors.json에 저장, 플레이북 '구장 분석' 화면이 읽음 ([PB-09])
 *   team(구단 지표)은 분석 글이 씀 (js/analysis.js의 window.LUCK)
 *   모두 KBO 공식 정규시즌 경기 결과로 큐런이 직접 계산한 값 (KBO 공식 발표 값 아님)
 * 순위의 승·패·무·승률(data/standings.json)은 KBO 공식 값 그대로라 여기에 없음.
 * scripts/check_site.py가 이 파일의 범위(range)로 저장된 값을 검사함. 아래 { } 안은 JSON 형식으로만 쓰기
 */
window.METRICS =
{
 "park": {
  "pf_r":   {"name": "득점 파크팩터", "src": "calc", "formula": "(이 구장 경기의 경기당 양 팀 득점) ÷ (이 구장 홈팀의 원정경기 경기당 양 팀 득점) × 100", "digits": 0, "years": "recent3", "range": [50, 200], "term": "saber:pf"}
 },
 "team": {
  "xw":     {"name": "계산 승수", "src": "calc", "formula": "득점^1.83 ÷ (득점^1.83 + 실점^1.83) × (승 + 패)", "digits": 1, "years": "recent3", "range": [20, 120]},
  "xwdiff": {"name": "계산과의 차이", "src": "calc", "formula": "실제 승수 − 계산 승수", "digits": 1, "years": "recent3", "range": [-20, 20]}
 }
}
