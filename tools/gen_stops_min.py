#!/usr/bin/env python3
"""정적 정류장 목록(data/stops_min.json) 생성기.

routes.json(TAGO 경유정류소)의 각 정류장을 nodeid 기준으로 중복 제거해
앱이 바로 fetch할 수 있는 경량 JSON으로 뽑는다.

형식:
  {"v":1,"updated":"YYYY-MM-DD","source":"routes.json",
   "stops":[["BSB509950000","부산역",35.115,129.039], ...]}

사용:
  python3 tools/gen_stops_min.py                 # 저장소 루트 기준 자동
  python3 tools/gen_stops_min.py --repo . --out data/stops_min.json
  python3 tools/gen_stops_min.py --updated 2027-01-01

검증(실패 시 exit 2):
  - 모든 nodeid가 같은 접두사(BSB/USB …)를 가진다 (--prefix로 명시 가능)
  - app.js(또는 index.html) NS_HUBS의 거점 칩 이름이 정류장 목록에서 전부 매칭된다
"""
import argparse
import gzip
import json
import re
import sys
from pathlib import Path


def read_ns(app_js: Path):
    txt = app_js.read_text(encoding='utf-8', errors='ignore')
    m = re.search(r'const NS_CITY\s*=\s*["\']([^"\']+)', txt)
    city = m.group(1) if m else ''
    hubs = []
    m = re.search(r'const NS_HUBS\s*=\s*\[(.*?)\];', txt, re.S)
    if m:
        for hm in re.finditer(r"\{\s*t\s*:\s*'([^']+)'\s*,\s*ns\s*:\s*\[([^\]]*)\]", m.group(1)):
            names = re.findall(r"'([^']*)'", hm.group(2)) or re.findall(r'"([^"]*)"', hm.group(2))
            hubs.append((hm.group(1), names))
    return city, hubs


def flat(s: str) -> str:
    return re.sub(r'[\s\(\)\[\]·.,\-]', '', s or '')


def hub_hits(stops, hubs):
    """mirror of nsHubNames(): exact -> flat-equal -> prefix -> contains"""
    by_name = {}
    for s in stops:
        by_name.setdefault(s[1], 1)
    out = []
    for t, names in hubs:
        exact = [n for n in names if n in by_name]
        if exact:
            out.append((t, 'exact', exact))
            continue
        same = [n for n in by_name if any(flat(n) == flat(q) for q in names)]
        if same:
            out.append((t, 'flat', same[:3]))
            continue
        pref = [n for n in by_name if any(flat(n).startswith(flat(q)) for q in names if len(flat(q)) >= 2)]
        if pref:
            out.append((t, 'prefix', sorted(pref, key=len)[:3]))
            continue
        part = [n for n in by_name if any(flat(q) in flat(n) for q in names if len(flat(q)) >= 2)]
        out.append((t, 'contains' if part else 'MISS', sorted(part, key=len)[:3]))
    return out


def build(repo: Path, prefix: str = '', updated: str = '', multi_ok: bool = False):
    rj = repo / 'routes.json'
    d = json.loads(rj.read_text(encoding='utf-8'))
    routes = d.get('routes') if isinstance(d, dict) else d
    stops = {}
    for rt in routes or []:
        for c in rt.get('cs') or []:
            for s in c.get('stops') or []:
                if len(s) < 4 or not s[1]:
                    continue
                sid = str(s[1]).strip()
                nm = str(s[0] or '').strip()
                lat, lng = s[2], s[3]
                if not nm or not isinstance(lat, (int, float)) or not isinstance(lng, (int, float)) or not lat or not lng:
                    continue
                if not re.fullmatch(r'[A-Za-z0-9]+', sid):
                    continue
                if sid not in stops:
                    stops[sid] = [sid, nm, round(float(lat), 6), round(float(lng), 6)]
    arr = sorted(stops.values(), key=lambda x: x[0])
    if not arr:
        raise SystemExit('no stops in routes.json')
    # nodeid 접두사 검증 — 한 도시의 정류장만 섞였는지 확인
    #  · 숫자만 된 nodeid 도시(창원 등)는 접두사가 없어 숫자 일관성만 본다.
    #  · 두 시·군 통합 사이트(영덕·울진 등)는 서로 다른 접두사가 섞이며 --multi-prefix-ok로 허용한다.
    if all(x[0].isdigit() for x in arr):
        pass
    else:
        pfx = {}
        for x in arr:
            pfx[x[0][:3] if x[0][:3].isalpha() else '?'] = pfx.get(x[0][:3], 0) + 1
        letters = {k for k in pfx if k != '?'}
        if len(letters) <= 1 or multi_ok:
            want = prefix or (sorted(letters)[0] if letters else '')
            if want:
                bad = [x[0] for x in arr if not x[0].startswith(want)]
                if bad and not multi_ok:
                    raise SystemExit(f'prefix mismatch ({want}): {len(bad)} e.g. {bad[:5]}')
        else:
            raise SystemExit(f'prefix mismatch (multi): {sorted(letters)} — --multi-prefix-ok로 허용')
    out = {
        'v': 1,
        'updated': updated or '2027-01-01',
        'source': 'routes.json',
        'stops': arr,
    }
    return out, routes or []


def main():
    here = Path(__file__).resolve().parent
    ap = argparse.ArgumentParser()
    ap.add_argument('--repo', type=Path, default=here.parent)
    ap.add_argument('--prefix', default='')
    ap.add_argument('--updated', default='')
    ap.add_argument('--out', type=Path, default=None)
    ap.add_argument('--expect', type=int, default=0, help='기대 정류장 수(다르면 실패)')
    ap.add_argument('--multi-prefix-ok', action='store_true', help='통합 사이트(접두사 혼재 허용)')
    a = ap.parse_args()
    repo = a.repo.resolve()
    out_path = a.out if a.out else (repo / 'data' / 'stops_min.json')
    if not out_path.is_absolute():
        out_path = (repo / out_path).resolve()

    data, routes = build(repo, a.prefix, a.updated, a.multi_prefix_ok)
    if a.expect and len(data['stops']) != a.expect:
        raise SystemExit(f"stop count {len(data['stops'])} != expected {a.expect}")
    raw = json.dumps(data, ensure_ascii=False, separators=(',', ':')).encode('utf-8')
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_bytes(raw)

    src = repo / 'app.js' if (repo / 'app.js').exists() else repo / 'index.html'
    city, hubs = read_ns(src)
    hits = hub_hits(data['stops'], hubs)
    print(f'{repo.name}: routes={len(routes)} stops={len(data["stops"])} NS_CITY={city} prefix={data["stops"][0][0][:3]}')
    print(f'  out={out_path} raw={len(raw):,}B ({len(raw)/1024:.1f}KB) gzip={len(gzip.compress(raw, 9)):,}B')
    for t, mode, names in hits:
        print(f'  hub {t:16s} {mode:8s} {names[:4]}')
    miss = [h for h in hits if h[1] == 'MISS']
    if miss:
        print('  WARNING missing hubs:', miss)
        sys.exit(2)
    if hubs:
        print(f'  hubs matched {len(hits)}/{len(hubs)}')


if __name__ == '__main__':
    main()
