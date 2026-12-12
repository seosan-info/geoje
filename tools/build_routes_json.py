#!/usr/bin/env python3
"""거제시 시내버스 노선·정류장(routes.json)을 TAGO(38090)에서 만든다.

- 노선 목록: BusRouteInfoInqireService/getRouteNoList (cityCode=38090)
- 노선별 정류장: BusRouteInfoInqireService/getRouteAcctoThrghSttnList (routeId)
- 요청은 사이트가 쓰는 TAGO 프록시(seosan-bus.aitalk-private.workers.dev)를 통해 보낸다.
- 같은 노선번호(routeno)의 여러 routeId 는 운행 방면(cs)으로 묶는다. 방면·정류장 순서가
  완전히 같은 중복 항목은 하나만 남긴다.
사용:  python3 tools/build_routes_json.py [--limit N]
"""
import json, re, sys, time, urllib.parse, urllib.request

API = "https://seosan-bus.aitalk-private.workers.dev/"
CITY = "38090"
UA = "Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Mobile Safari/537.36"


def call(path, **params):
    q = urllib.parse.urlencode({"path": path, **params})
    last = None
    for attempt in range(4):
        try:
            req = urllib.request.Request(API + "?" + q)
            req.add_header("User-Agent", UA)
            with urllib.request.urlopen(req, timeout=30) as r:
                j = json.loads(r.read().decode("utf-8"))
                code = (((j.get("response") or {}).get("header") or {}).get("resultCode"))
                if code and code != "00":
                    raise RuntimeError(f"TAGO resultCode {code}")
                return j
        except Exception as e:            # 일시 오류는 조금 쉬고 다시
            last = e
            time.sleep(2 + attempt * 2)
    raise RuntimeError(f"{path} {params} failed: {last}")


def items(j):
    it = (((j or {}).get("response") or {}).get("body") or {}).get("items") or {}
    it = it.get("item")
    if isinstance(it, dict):
        return [it]
    return it or []


def main():
    limit = None
    if "--limit" in sys.argv:
        limit = int(sys.argv[sys.argv.index("--limit") + 1])

    raw = items(call("BusRouteInfoInqireService/getRouteNoList", cityCode=CITY,
                     numOfRows=1000, pageNo=1))
    print(f"TAGO 노선 응답 {len(raw)}건", flush=True)

    # 노선번호별로 묶는다 — 같은 번호가 상행/하행·지선으로 여러 routeId 로 온다.
    groups = {}
    order = []
    for r in raw:
        no = str(r.get("routeno") or "").strip()
        rid = r.get("routeid")
        if not no or not rid:
            continue
        if no not in groups:
            groups[no] = []
            order.append(no)
        groups[no].append(r)

    out = []
    for i, no in enumerate(order, 1):
        if limit and i > limit:
            break
        cs, seen = [], set()
        tp = ""
        for r in groups[no]:
            rid = r.get("routeid")
            tp = tp or (r.get("routetp") or "")
            j = call("BusRouteInfoInqireService/getRouteAcctoThrghSttnList",
                     cityCode=CITY, routeId=rid, numOfRows=500, pageNo=1)
            stops = []
            for s in sorted(items(j), key=lambda x: int(x.get("nodeord") or 0)):
                nm = (s.get("nodenm") or "").strip()
                if not nm:
                    continue
                try:
                    lat = float(s.get("gpslati"))
                    lon = float(s.get("gpslong"))
                except (TypeError, ValueError):
                    lat = lon = None
                sno = s.get("nodeno")
                stops.append([nm, str(sno) if sno not in (None, "") else (s.get("nodeid") or ""), lat, lon])
            if len(stops) < 2:
                continue
            f = (r.get("startnodenm") or stops[0][0]).strip()
            t = (r.get("endnodenm") or stops[-1][0]).strip()
            key = (f, t, tuple(x[0] for x in stops))
            if key in seen:                 # 같은 방면·같은 정류장 순서는 한 번만
                continue
            seen.add(key)
            cs.append({"f": f, "t": t, "stops": stops})
        if not cs:
            continue
        out.append({
            "no": no,
            "type": tp or "시내버스",
            "k": "https://map.kakao.com/?q=" + urllib.parse.quote(f"{no}번버스 거제"),
            "cs": cs,
        })
        print(f"  [{i}/{len(order)}] {no} · 방면 {len(cs)} · 정류장 {sum(len(c['stops']) for c in cs)}", flush=True)
        time.sleep(0.1)

    def num(no):
        d = re.sub(r"\D", "", no)
        return (int(d) if d else 99999, no)

    out.sort(key=lambda x: num(x["no"]))
    doc = {
        "updated": time.strftime("%Y-%m-%d"),
        "source": f"TAGO 국가대중교통정보센터 거제시({CITY}) 경유정류소 · 카카오맵 버스노선",
        "routes": out,
    }
    total = sum(len(c["stops"]) for r in out for c in r["cs"])
    with open("routes.json", "w", encoding="utf-8") as f:
        json.dump(doc, f, ensure_ascii=False, separators=(",", ":"))
    print(f"완료: 노선 {len(out)}개 · 방면 {sum(len(r['cs']) for r in out)}개 · 정류장 {total}곳 → routes.json")


if __name__ == "__main__":
    main()
