/* [MET-01] 지표 목록: 이 사이트에 나오는 계산 지표의 이름·식·소수점·정상 범위를 여기 한 곳에 적음.
 *   park(구장 지표)는 data/park_factors.json에 저장, 플레이북 '구장 분석' 화면이 읽음 ([PB-09])
 *   team(구단 지표)은 분석 글이 씀 (js/analysis.js의 window.LUCK)
 *   park·team은 KBO 공식 정규시즌 경기 결과로 큐런이 직접 계산한 값 (KBO 공식 발표 값 아님)
 *   pay(연봉·계약 지표)는 분석 글 '308억은 누구의 이야기일까'가 씀. 자료 출처는 글 맨 아래에 적음. 값은 저장하지 않고 식만 둠
 *   pitch(공의 길)는 구종 화면의 '직접 던져 보기'(js/lab.js)이 씀. const는 kg·m·초 단위. 회전 힘 계수는 Alan Nathan의 Hawkeye Spin Analysis Part I,
 *   저항 계수는 Kagan·Nathan의 Statcast and the Baseball Trajectory Calculator에 나온 두 값(1500rpm 0.316, 1860rpm 0.326)을 이은 직선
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
 },
 "pitch": {
  "path":  {"name": "공의 길", "src": "calc", "formula": "중력, 공기 저항, 회전이 만드는 힘 세 가지로 0.002초마다 공의 위치를 계산함"},
  "force": {"name": "회전이 만드는 힘", "src": "calc", "formula": "½ × 공기 밀도 × 공의 단면적 × 속력² × 0.336 × (1 − e^(−6.041 × 공 반지름 × 각속도 ÷ 속력)) × 휘는 데 쓰이는 회전 비율"},
  "side":  {"name": "옆으로 휜 거리", "src": "calc", "formula": "같은 방향으로 던진 회전 없는 공과 홈플레이트에서 옆으로 벌어진 거리"},
  "lift":  {"name": "회전으로 덜 떨어진 거리", "src": "calc", "formula": "같은 방향으로 던진 회전 없는 공과 홈플레이트에서 위아래로 벌어진 거리"},
  "drop":  {"name": "모두 떨어진 거리", "src": "calc", "formula": "공을 놓은 방향 그대로 곧게 갔을 때와 홈플레이트에서 위아래로 벌어진 거리"},
  "const": {"mass": 0.1451, "radius": 0.0366, "air": 1.2, "g": 9.8, "lift": 0.336, "liftRate": 6.041, "drag": 0.316, "dragPerRpm": 0.0000278}
 },
 "pay": {
  "total": {"name": "연봉 총액", "src": "calc", "formula": "KBO가 발표한 평균 연봉 × 인원 (2015년은 KBO가 발표한 총액 그대로)"},
  "grow": {"name": "2015년과 비교한 증가율", "src": "calc", "formula": "(그해 값 ÷ 2015년 값 − 1) × 100. 물가는 한 해 평균 지수끼리, 2026년만 11월 지수로 비교"},
  "median": {"name": "가운데 선수의 연봉", "src": "calc", "formula": "등번호가 100번보다 작은 선수 503명(신인·외국인·아시아쿼터 제외)을 연봉 순서로 세웠을 때 한가운데 값"},
  "top10": {"name": "상위 10% 비중", "src": "calc", "formula": "같은 503명 가운데 연봉이 높은 50명의 연봉 합 ÷ 503명의 연봉 합 × 100"},
  "parent": {"name": "모기업에 기대는 비중", "src": "calc", "formula": "10개 구단이 모기업·계열사에서 받은 돈의 합 ÷ 10개 구단 매출의 합 × 100"},
  "ops3": {"name": "최근 3년 OPS", "src": "calc", "formula": "2024~2026년 1군 OPS를 타석 수만큼 비중을 둬 평균"},
  "aav": {"name": "한 해 평균 금액", "src": "calc", "formula": "옵션을 포함한 최대 총액 ÷ 계약 햇수 (4+2년은 6년)"}
 }
}
