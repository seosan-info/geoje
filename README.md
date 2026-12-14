# 거제 생활정보

경남 거제시 생활정보 사이트 — 병의원·약국·마트·편의점, 아이랑 갈 만한 곳, 축제·공연·5일장, 시내·시외버스 노선표.
https://seosan-info.github.io/geoje/

## 파일 구조 (2026-12-14 경량화)
- `index.html`: 화면 골격·메타만 남긴 130KB 문서 (Googlebot URL당 HTML 2MB 제한 대응)
- `data/places.json`·`data/deals.json`·`data/core.json`: 본문 데이터(장소·할인·축제·키즈·버스·메타)
- `app.js`: 본문 스크립트. `index.html` 이 데이터를 fetch 한 뒤 불러온다.
- 데이터를 갱신할 때는 `index.html` 이 아니라 `data/*.json` 을 고친다.
