/* [MLB-03] 구단페이지용 지난 기록. 매일 수집하지 않고 시즌이 끝난 뒤 한 번 직접 적는 값이에요. 2026-12-23에 아래 공식 화면을 보고 확인.
   MLB_2026: [구단 약자, 승, 패] 지구 순위 순서 (mlb.com/standings). 승률·게임 차는 화면에서 계산
   MLB_PS26: 2026 포스트시즌에서 마지막으로 뛴 단계 (mlb.com/postseason/history/2026)
   MLB_WS: 월드시리즈 우승 연도 (mlb.com/postseason/history/world-series). 연고지를 옮기기 전 우승도 지금 구단에 넣음 */
const MLB_2026={
  AE:[['TB',98,64],['NYY',93,68],['BOS',87,75],['BAL',79,82],['TOR',79,83]],
  AC:[['CLE',85,77],['CWS',84,78],['MIN',77,85],['DET',76,86],['KC',69,93]],
  AW:[['HOU',81,81],['TEX',80,82],['SEA',76,86],['ATH',64,98],['LAA',62,100]],
  NE:[['ATL',94,68],['PHI',88,74],['MIA',80,82],['WSH',77,85],['NYM',74,88]],
  NC:[['MIL',103,59],['CHC',89,73],['PIT',82,80],['STL',77,85],['CIN',75,87]],
  NW:[['LAD',100,62],['SD',91,71],['AZ',86,76],['SF',65,97],['COL',58,104]]};
const MLB_PS26={MIL:'월드시리즈 우승',TB:'월드시리즈 준우승',CLE:'리그 챔피언십시리즈 진출',LAD:'리그 챔피언십시리즈 진출',
  NYY:'디비전시리즈 진출',CWS:'디비전시리즈 진출',SD:'디비전시리즈 진출',ATL:'디비전시리즈 진출',
  HOU:'와일드카드시리즈 진출',BOS:'와일드카드시리즈 진출',PHI:'와일드카드시리즈 진출',CHC:'와일드카드시리즈 진출'};
const MLB_WS={
  NYY:[1923,1927,1928,1932,1936,1937,1938,1939,1941,1943,1947,1949,1950,1951,1952,1953,1956,1958,1961,1962,1977,1978,1996,1998,1999,2000,2009],
  STL:[1926,1931,1934,1942,1944,1946,1964,1967,1982,2006,2011],LAD:[1955,1959,1963,1965,1981,1988,2020,2024,2025],
  BOS:[1903,1912,1915,1916,1918,2004,2007,2013,2018],ATH:[1910,1911,1913,1929,1930,1972,1973,1974,1989],
  SF:[1905,1921,1922,1933,1954,2010,2012,2014],PIT:[1909,1925,1960,1971,1979],CIN:[1919,1940,1975,1976,1990],
  ATL:[1914,1957,1995,2021],DET:[1935,1945,1968,1984],CWS:[1906,1917,2005],MIN:[1924,1987,1991],BAL:[1966,1970,1983],CHC:[1907,1908,2016],
  CLE:[1920,1948],PHI:[1980,2008],NYM:[1969,1986],KC:[1985,2015],TOR:[1992,1993],MIA:[1997,2003],HOU:[2017,2022],
  AZ:[2001],LAA:[2002],WSH:[2019],TEX:[2023],MIL:[2026]};
/* 뉴스 제목에서 찾을 구단 이름, 공식 홈페이지 주소(mlb.com/…) */
const MLB_EN={NYY:'Yankees',BOS:'Red Sox',TOR:'Blue Jays',BAL:'Orioles',TB:'Rays',CLE:'Guardians',DET:'Tigers',CWS:'White Sox',MIN:'Twins',KC:'Royals',HOU:'Astros',TEX:'Rangers',SEA:'Mariners',LAA:'Angels',ATH:'Athletics',
  NYM:'Mets',PHI:'Phillies',ATL:'Braves',MIA:'Marlins',WSH:'Nationals',CHC:'Cubs',MIL:'Brewers',STL:'Cardinals',PIT:'Pirates',CIN:'Reds',LAD:'Dodgers',SD:'Padres',SF:'Giants',AZ:'Diamondbacks|D-backs',COL:'Rockies'};
const MLB_SITE=a=>a==='AZ'?'dbacks':MLB_EN[a].replace(' ','').toLowerCase();
