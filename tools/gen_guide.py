#!/usr/bin/env python3
"""생활정보 사이트 검색 유입(SEO)용 정적 가이드 페이지 생성기.

저장소의 index.html 안 `const DATA = {...}` 를 파싱해, 그 사이트에 실제로 들어 있는
자료만으로 guide/ 아래 정적 HTML 을 다시 만든다. 기존 index.html 은 건드리지 않는다.

사용법 (각 저장소 루트에서):
    python3 tools/gen_guide.py                 # guide/ 페이지 생성 + sitemap.xml 갱신
    python3 tools/gen_guide.py --check         # 생성만 하고 검증(200·본문길이·h1·JSON-LD)까지
    python3 tools/gen_guide.py --dry-run       # 파일 쓰지 않고 계획만 출력

통합 허브(today-local.com, jeonbuk)에서는:
    python3 tools/gen_guide.py --hub           # tools/guide_regions.json 으로 허브 /guide/ 생성
    python3 tools/gen_guide.py --hub --sites-dir ../   # 지역 사이트 사본을 읽어 guide_regions.json 갱신
"""
from __future__ import annotations

import argparse
import datetime
import html
import json
import re
import sys
from urllib.parse import quote
from collections import Counter, OrderedDict
from pathlib import Path

# ────────────────────────────────────────────────────────── 기본 유틸
def esc(s) -> str:
    return html.escape("" if s is None else str(s), quote=True)


def fmt(n) -> str:
    try:
        return f"{int(n):,}"
    except (TypeError, ValueError):
        return str(n)


def slug_id(i: int) -> str:
    return f"g{i}"


# ────────────────────────────────────────────────────────── 동·읍·면 추출
# 주소(도로명)·지번에서 동·읍·면을 뽑아 /guide/dong/{slug}/ 페이지를 만든다.
_RO_CHO = ["g", "kk", "n", "d", "tt", "r", "m", "b", "pp", "s", "ss", "", "j", "jj",
           "ch", "k", "t", "p", "h"]
_RO_JUNG = ["a", "ae", "ya", "yae", "eo", "e", "yeo", "ye", "o", "wa", "wae", "oe", "yo",
            "u", "wo", "we", "wi", "yu", "eu", "ui", "i"]
_RO_JONG = ["", "k", "k", "ks", "n", "nj", "nh", "t", "l", "lk", "lm", "lb", "ls", "lt",
            "lp", "lh", "m", "p", "ps", "t", "t", "ng", "t", "t", "k", "t", "p", "t"]


def romaja(s: str) -> str:
    """한글을 로마자 슬러그로 바꾼다(국어의 로마자 표기법 음절 단위)."""
    out = []
    for ch in s:
        o = ord(ch)
        if 0xAC00 <= o <= 0xD7A3:
            c = o - 0xAC00
            out.append(_RO_CHO[c // 588] + _RO_JUNG[(c % 588) // 28] + _RO_JONG[c % 28])
        elif ch.isalnum():
            out.append(ch.lower())
        else:
            out.append("-")
    return re.sub(r"-+", "-", "".join(out)).strip("-")


DONG_BAD_WORDS = ("상가", "빌딩", "아파트", "오피스텔", "시설", "타워", "프라자", "주상복합",
                  "몰", "호텔", "병원", "의원", "약국", "마트", "학교", "공원")
DONG_MIN_ITEMS = 3          # 이 수 이상 수록된 동·읍·면만 페이지를 만든다

_RE_CITY = re.compile(r"^[가-힣]{2,8}(시|군|구)$")
_RE_GA = re.compile(r"^([가-힣]{1,12}동)(\d+)가$")
_RE_DONG_N = re.compile(r"^([가-힣]{1,12})(\d+)동$")
_RE_DONG = re.compile(r"^([가-힣]{1,12})동$")
_RE_UP = re.compile(r"^([가-힣]{1,12})(읍|면)$")
_RE_RI = re.compile(r"^([가-힣]{1,12})리$")


def _split_tokens(text) -> list:
    return [t.strip(".,·") for t in re.split(r"[\s,()\[\]/]+", str(text or "")) if t.strip(".,·")]


def _dong_cands(text):
    """문자열에서 (읍·면, 동, 리) 후보를 뽑는다. 도로명(…로·…길)은 걸러진다."""
    up, dong, ri = [], [], []
    for t in _split_tokens(text):
        if any(w in t for w in DONG_BAD_WORDS):
            continue
        m = _RE_GA.match(t)
        if m:
            dong.append(m.group(1))
            continue
        m = _RE_UP.match(t)
        if m:
            up.append(m.group(1) + m.group(2))
            continue
        m = _RE_DONG_N.match(t)
        if m:
            dong.append(m.group(1) + "동")
            continue
        m = _RE_DONG.match(t)
        if m:
            dong.append(m.group(1) + "동")
            continue
        m = _RE_RI.match(t)
        if m:
            ri.append(m.group(1) + "리")
    return up, dong, ri


def pick_dong(addr, jibun, city_tokens=(), ri_parent=None):
    """한 항목의 동·읍·면 이름. 지번(jibun)을 먼저 보고, 없으면 주소에서 뽑는다."""
    ri_parent = ri_parent or {}
    pairs = [_dong_cands(jibun), _dong_cands(addr)]

    def ok(name) -> bool:
        if not name or any(w in name for w in DONG_BAD_WORDS):
            return False
        for c in city_tokens:
            if c != name and c.startswith(name) and len(name) < len(c):
                return False
        return True

    for up, dong, ri in pairs:
        for name in up + dong:
            if ok(name):
                return name
    for up, dong, ri in pairs:
        for name in ri:
            if ok(name):
                return ri_parent.get(name, name)
    return None


def dong_slug(name: str) -> str:
    m = re.match(r"^(.+?)(동|읍|면|리)$", name)
    if m:
        return romaja(m.group(1)) + "-" + romaja(m.group(2))
    return romaja(name)


# ── 구·군별 분할 (Googlebot URL당 HTML 2MB 제한 대응, 2026-12-14)
SPLIT_LIMIT = 2200          # 항목 수가 이보다 많으면 구·군별 하위 페이지로 나눈다
SPLIT_SUBPATHS: set = set()  # 상위 페이지에서 링크로만 잇는 하위 목록(사이트맵에는 넣지 않는다)

_RE_GU = re.compile(r"^(\S+?)(구|군)$")


def gu_of(p) -> str:
    """주소 앞부분에서 구·군 이름을 뽑는다(‘부산 해운대구 …’ → 해운대구)."""
    for tok in (p.get("addr") or "").strip().split()[:3]:
        if _RE_GU.match(tok):
            return tok
    return ""


def gu_slug(name: str) -> str:
    m = _RE_GU.match(name)
    if m:
        return romaja(m.group(1)) + ("-gu" if m.group(2) == "구" else "-gun")
    return romaja(name) or "etc"


def gu_buckets(items):
    g = OrderedDict()
    for it in items:
        g.setdefault(gu_of(it) or "기타", []).append(it)
    return g


def gu_chips(buckets, prefix: str, current: str = None, label="구·군별로 보기") -> str:
    li = []
    for name, arr in sorted(buckets.items(), key=lambda kv: (-len(kv[1]), kv[0])):
        href = prefix + gu_slug(name) + "/"
        cls = ' class="on"' if name == current else ""
        li.append(f'<li{cls}><a href="{esc(href)}">{esc(name)} {fmt(len(arr))}</a></li>')
    return f'<nav class="toc"><b>{esc(label)}</b><ul>{"".join(li)}</ul></nav>'


# ────────────────────────────────────────────────────────── DATA 파싱
def _extract_object(src: str, marker: str = "const DATA"):
    i = src.index(marker)
    start = src.index("{", src.index("=", i))
    depth = 0
    instr = False
    esc_ = False
    for j in range(start, len(src)):
        c = src[j]
        if instr:
            if esc_:
                esc_ = False
            elif c == "\\":
                esc_ = True
            elif c == '"':
                instr = False
            continue
        if c == '"':
            instr = True
        elif c == "{":
            depth += 1
        elif c == "}":
            depth -= 1
            if depth == 0:
                return json.loads(src[start : j + 1])
    raise ValueError("DATA 객체를 찾지 못했습니다")


def _extract_array(src: str, varname: str):
    m = re.search(re.escape(varname) + r"\s*=\s*\[", src)
    if not m:
        return None
    start = src.index("[", m.end() - 1)
    depth = 0
    instr = False
    esc_ = False
    for j in range(start, len(src)):
        c = src[j]
        if instr:
            if esc_:
                esc_ = False
            elif c == "\\":
                esc_ = True
            elif c == '"':
                instr = False
            continue
        if c == '"':
            instr = True
        elif c == "[":
            depth += 1
        elif c == "]":
            depth -= 1
            if depth == 0:
                return json.loads(src[start : j + 1])
    return None


def load_data(repo: Path) -> dict:
    """본문 데이터 — 2026-12-14 경량화 이후에는 data/*.json 에서 읽는다.
    (예전 구조: index.html 안 const DATA)"""
    src = (repo / "index.html").read_text(encoding="utf-8")
    data = None
    ddir = repo / "data"
    if (ddir / "core.json").is_file() or (ddir / "places.json").is_file():
        data = {}
        for fn in ("core.json", "deals.json", "places.json", "events.json", "kids.json", "meta.json"):
            f = ddir / fn
            if not f.is_file():
                continue
            obj = json.loads(f.read_text(encoding="utf-8"))
            if fn == "places.json":
                data["places"] = obj
            elif fn == "deals.json":
                data["deals"] = obj
            else:
                data.update(obj)
    if not data:
        data = _extract_object(src)
    # 병의원 데이터가 별도 파일로 분리된 사이트(iksan, jeongeup 등) 병합
    for m in re.finditer(r'<script src="([^"]*data-[^"]+\.js)"', src):
        f = repo / m.group(1)
        if not f.is_file():
            continue
        js = f.read_text(encoding="utf-8")
        for vm in re.finditer(r"window\.([A-Za-z0-9_]+)\s*=", js):
            arr = _extract_array(js, f"window.{vm.group(1)}")
            if not arr:
                continue
            have = {(p.get("n"), p.get("addr")) for p in data.get("places", [])}
            for p in arr:
                if p.get("g") in ("clinic", "pharm") and (p.get("n"), p.get("addr")) not in have:
                    data.setdefault("places", []).append(p)
    return data


def site_info(repo: Path, data: dict) -> dict:
    src = (repo / "index.html").read_text(encoding="utf-8")
    m = re.search(r"<title>(.*?)</title>", src, re.S)
    title = re.sub(r"\s+", " ", m.group(1)).strip() if m else repo.name
    label = re.split(r"\s+[—–|]\s+", title)[0].strip()
    # 2026-12-18: title 키워드 튜닝("{지역} 심야약국·… 생활정보 | …") 이후 키워드 꼬리가 라벨로 들어가지 않게 절단
    for kw in (" 심야약국", " 야간약국"):
        if kw in label:
            label = label.split(kw)[0].strip()
            break
    for suf in (" 생활정보", "생활정보"):
        if label.endswith(suf):
            label = label[: -len(suf)].strip()
    dm = re.search(r'<meta name="description" content="(.*?)"', src, re.S)
    about = esc(re.sub(r"\s+", " ", dm.group(1)).strip()) if dm else ""
    base = f"https://today-local.com/{repo.name}/"
    sp = repo / "sitemap.xml"
    if sp.is_file():
        lm = re.search(r"<loc>(.*?)</loc>", sp.read_text(encoding="utf-8"))
        if lm:
            u = lm.group(1).strip()
            base = u if u.endswith("/") else u + "/"
    meta = data.get("meta") or {}
    updated = (
        meta.get("updated")
        or meta.get("events_updated")
        or meta.get("deals_updated")
        or ""
    )
    return {"label": label, "title": title, "about": about, "base": base, "updated": updated}


# ────────────────────────────────────────────────────────── 탭 구성
TAB_DEF = [
    ("hospital", "🏥 병의원·약국", "병의원·약국"),
    ("mart", "🛒 마트·편의", "마트·편의"),
    ("sports", "💪 운동·체육", "운동·체육"),
    ("kids", "🛝 놀이터·키즈", "놀이터·키즈"),
    ("trip", "🚗 아이 나들이", "아이 나들이"),
    ("event", "🎉 축제·공연", "축제·공연"),
    ("deal", "🎁 내주변할인", "할인·이벤트"),
    ("bus", "🚌 버스노선표", "버스노선표"),
]

G_LABEL = OrderedDict(
    [
        ("mart_big", "대형마트·슈퍼"),
        ("mart_small", "동네마트·식자재"),
        ("mart_cvs", "편의점"),
        ("mart_life", "생활·편의"),
        ("mart_market", "전통시장"),
        ("fit_public", "공공체육·수영"),
        ("fit_gym", "헬스·PT"),
        ("fit_gym2", "헬스·PT"),
        ("fit_yoga", "요가·필라테스"),
        ("fit_golf", "골프·스크린골프"),
        ("fit_martial", "태권도·무예"),
        ("fit_billiard", "당구장"),
        ("park_play", "근린공원·놀이터"),
        ("park_kids", "키즈카페·실내놀이터"),
        ("park_season", "계절 운영"),
    ]
)

BAND_LABEL = OrderedDict(
    [
        ("1h", "차로 1시간 이내"),
        ("2h", "차로 1시간 ~ 2시간"),
        ("3h", "차로 2시간 ~ 3시간"),
    ]
)


def load_routes_json(repo: Path):
    """사이트가 버스노선 탭에서 쓰는 routes.json(노선·정류장)을 읽는다."""
    f = repo / "routes.json"
    if not f.is_file():
        return None
    try:
        d = json.loads(f.read_text(encoding="utf-8"))
    except Exception:
        return None
    rs = d.get("routes") if isinstance(d, dict) else None
    if not rs:
        return None
    return {"updated": d.get("updated"), "source": d.get("source"), "routes": [r for r in rs if isinstance(r, dict)]}


def routes_json_sections(rj) -> list:
    if not rj or not rj.get("routes"):
        return []
    rs = rj["routes"]
    rows = []
    for r in rs:
        cs = [c for c in (r.get("cs") or []) if isinstance(c, dict)]
        f0 = cs[0].get("f") if cs else r.get("from")
        t0 = cs[0].get("t") if cs else r.get("to")
        nst = sum(len(c.get("stops") or []) for c in cs)
        rows.append([r.get("no"), r.get("type"), r.get("first") if r.get("first") else f0,
                     r.get("last") if r.get("last") else t0, nst])
    note = "노선 " + fmt(len(rs)) + "개와 정류장 " + fmt(sum(x[4] for x in rows)) + "곳입니다."
    if rj.get("updated"):
        note += f" 자료 기준 {rj['updated']}."
    if rj.get("source"):
        note += f" 출처: {rj['source']}."
    head = ["노선", "종류", "기점", "종점", "정류장"]
    html = _table(head, rows)
    # 노선별 정류장 순서
    det = ['<h3>노선별 정류장 순서</h3>']
    for r in rs:
        cs = [c for c in (r.get("cs") or []) if isinstance(c, dict)]
        det.append(f'<p class="nm" style="margin-top:12px">{esc(r.get("no"))}번 <span class="meta">{esc(r.get("type") or "")}</span></p>')
        for c in cs:
            stops = [st[0] for st in (c.get("stops") or []) if isinstance(st, list) and st]
            if not stops:
                continue
            det.append(f'<p class="desc"><b>{esc(c.get("f") or "")} → {esc(c.get("t") or "")}</b> ({fmt(len(stops))}개 정류장) — {esc(" · ".join(stops))}</p>')
        if r.get("k"):
            det.append(f'<p class="links"><a href="{esc(r["k"])}" target="_blank" rel="nofollow noopener">카카오맵 노선 보기</a></p>')
    return [("시내버스 노선 목록", note, html), ("노선별 정류장", "", "\n".join(det))]


def has_bus(bus) -> bool:
    if not isinstance(bus, dict):
        return False
    def nonempty(v):
        if isinstance(v, list):
            return any(isinstance(x, dict) for x in v)
        if isinstance(v, dict):
            return any(nonempty(x) for x in v.values())
        return False
    for k in ("city_to", "city_back", "medical", "inter", "city", "term", "routes",
              "TERM_ROUTES", "sunhwan", "city_routes", "term_routes"):
        v = bus.get(k)
        if isinstance(v, list) and nonempty(v):
            return True
        if isinstance(v, dict) and nonempty(v):
            return True
    b = bus.get("BUS")
    if isinstance(b, dict) and nonempty(b.get("sunhwan")):
        return True
    return False


class Site:
    def __init__(self, repo: Path):
        self.repo = repo
        self.data = load_data(repo)
        self.info = site_info(repo, self.data)
        self.label = self.info["label"]
        self.title = self.info["title"]
        # 2026-12-22: 히어로 <p class="site"> 문구도 키워드 꼬리 없는 라벨 기준으로 통일
        self.display = self.label + " 생활정보"
        self.about = self.info["about"]
        self.base = self.info["base"]
        self.updated = self.info["updated"]
        places = self.data.get("places") or []
        self.places = [p for p in places if isinstance(p, dict)]
        self.clinic = [p for p in self.places if p.get("g") == "clinic"]
        self.pharm = [p for p in self.places if p.get("g") == "pharm"]
        self.mart = [p for p in self.places if str(p.get("g", "")).startswith("mart_")]
        self.sports = [p for p in self.places if str(p.get("g", "")).startswith("fit_")]
        self.park = [p for p in self.places if str(p.get("g", "")).startswith("park_")]
        # 일부 사이트는 공원·키즈카페를 별도 parks 배열로 둔다(당진·내포 등)
        self.parks = [p for p in (self.data.get("parks") or []) if isinstance(p, dict)]
        self.park_all = self.park + [p for p in self.parks
                                     if (p.get("n"), p.get("addr")) not in {(q.get("n"), q.get("addr")) for q in self.park}]
        self.park_extra = [p for p in self.parks
                           if (p.get("n"), p.get("addr")) not in {(q.get("n"), q.get("addr")) for q in self.park}]
        self.kids = [k for k in (self.data.get("kids") or []) if isinstance(k, dict)]
        self.events = [e for e in (self.data.get("events") or []) if isinstance(e, dict)]
        deals = self.data.get("deals") or {}
        self.brands = [b for b in (deals.get("brands") or []) if isinstance(b, dict)]
        self.deals_updated = deals.get("updated") or self.updated
        self.bus = self.data.get("bus")
        self.routes_json = load_routes_json(repo)
        self.tabs = self._tab_counts()
        self.dong_of = {}
        self.dongs = OrderedDict()
        self._build_dongs()

    # ── 동·읍·면별 색인
    def _build_dongs(self):
        texts = [(p.get("addr") or "") + " " + (p.get("jibun") or "") for p in self.places]
        texts += [(p.get("addr") or "") + " " + (p.get("jibun") or "") for p in self.park_extra]
        city_tokens = set()
        for t in texts:
            for tok in _split_tokens(t):
                if _RE_CITY.match(tok):
                    city_tokens.add(tok)
        ri_parent = {}
        for t in texts:
            up, _dong, ri = _dong_cands(t)
            if up and ri:
                for r in ri:
                    ri_parent.setdefault(r, up[0])
        raw = OrderedDict()

        def slot(name):
            return raw.setdefault(name, {"places": [], "parks": [], "trips": [], "stores": [],
                                         "events": [], "city": ""})

        for p in self.places:
            nm = pick_dong(p.get("addr"), p.get("jibun"), city_tokens, ri_parent)
            if nm:
                self.dong_of[id(p)] = nm
                slot(nm)["places"].append(p)
        for p in self.park_extra:
            nm = pick_dong(p.get("addr"), p.get("jibun"), city_tokens, ri_parent)
            if nm:
                self.dong_of[id(p)] = nm
                slot(nm)["parks"].append(p)
        for k in self.kids:
            nm = pick_dong(k.get("region"), "", city_tokens, ri_parent)
            if nm and nm in raw:   # 사이트 자체 자료에 있는 동네만(나들이 지역이 멀리 있어도 걸러진다)
                self.dong_of[id(k)] = nm
                raw[nm]["trips"].append(k)
        # 동·읍·면이 속한 시·군 이름(페이지 제목에 쓸 짧은 지역명)
        for nm, d in raw.items():
            cnt = Counter()
            for it in d["places"] + d["parks"]:
                for tok in _split_tokens((it.get("addr") or "")):
                    if _RE_CITY.match(tok):
                        cnt[tok] += 1
            city = ""
            if cnt:
                city = cnt.most_common(1)[0][0]
            d["city"] = re.sub(r"(특별자치시|특별자치도|광역시|시|군|구)$", "", city) or ""
        # 수록이 너무 적은 곳은 페이지를 만들지 않는다
        dongs = OrderedDict(
            (n, d) for n, d in raw.items()
            if len(d["places"]) + len(d["parks"]) + len(d["trips"]) >= DONG_MIN_ITEMS
        )
        # 할인 매장 배정 — 지점 이름·주소에 동·읍·면 이름이 분면하게 나오는 경우만
        stems = {}
        for nm in dongs:
            stem = re.sub(r"(동|읍|면|리)$", "", nm)
            if len(stem) >= 2 and not any(c.startswith(stem) for c in city_tokens):
                stems.setdefault(stem, []).append(nm)
        for b in self.brands:
            for st in (b.get("stores") or []):
                if not isinstance(st, dict):
                    continue
                txt = (st.get("n") or "") + " " + (st.get("addr") or "")
                hits = {nm for stem, names in stems.items() if stem in txt for nm in names}
                if len(hits) != 1:
                    hits = {nm for nm in dongs if nm in (st.get("addr") or "")}
                if len(hits) == 1:
                    nm = next(iter(hits))
                    self.dong_of[id(st)] = nm
                    dongs[nm]["stores"].append((b, st))
        # 축제·공연 배정 — 장소·주소·지역에 동·읍·면 이름이 그대로 나오는 경우만
        for e in self.events:
            txt = " ".join(str(e.get(k) or "") for k in ("venue", "address", "region"))
            hits = [nm for nm in dongs if nm in txt]
            if len(hits) == 1:
                dongs[hits[0]]["events"].append(e)
        # 정렬·슬러그
        ordered = OrderedDict()
        used = set()
        for nm, d in sorted(dongs.items(), key=lambda kv: (-(len(kv[1]["places"]) + len(kv[1]["parks"])
                                                                + len(kv[1]["trips"])), kv[0])):
            sl = dong_slug(nm)
            base_sl = sl
            i = 2
            while sl in used:
                sl = f"{base_sl}-{i}"
                i += 1
            used.add(sl)
            d["slug"] = sl
            ordered[nm] = d
        self.dongs = ordered
        self.dong_city = {nm: d["city"] for nm, d in ordered.items()}

    def _tab_counts(self):
        t = {
            "hospital": len(self.clinic) + len(self.pharm),
            "mart": len(self.mart),
            "sports": len(self.sports),
            "kids": len(self.park_all),
            "trip": len(self.kids),
            "event": len(self.events),
            "deal": len(self.brands),
            "bus": 1 if (has_bus(self.bus) or self.routes_json) else 0,
        }
        return t

    def present(self):
        return [k for k, *_ in TAB_DEF if self.tabs.get(k)]

    def tab_title(self, key):
        return dict((k, l) for k, l, _ in TAB_DEF)[key]

    def tab_kr(self, key):
        return dict((k, s) for k, _, s in TAB_DEF)[key]


# ────────────────────────────────────────────────────────── 공통 HTML 조각
CSS = """
:root{--ink:#16211c;--ink2:#3d4a44;--muted:#79847e;--paper:#fff;--bg:#f5f6f2;
--line:#e3e7e1;--line2:#edf0ea;--green:#1f6b52;--green-d:#155141;--green-s:#e8f2ec;
--gold:#a97512;--gold-s:#fbf2dd;--blue:#2f5f9e;--blue-s:#eaf0f9}
*{box-sizing:border-box}
html{-webkit-text-size-adjust:100%;scroll-behavior:smooth}
body{margin:0;background:var(--bg);color:var(--ink);line-height:1.6;font-size:15px;
font-family:"Pretendard","Pretendard Variable",-apple-system,BlinkMacSystemFont,"Apple SD Gothic Neo","Malgun Gothic","Noto Sans KR",system-ui,sans-serif;
letter-spacing:-.012em;-webkit-font-smoothing:antialiased}
a{color:var(--green)}
.wrap{max-width:880px;margin:0 auto;padding:0 16px}
header.top{background:var(--paper);border-bottom:1px solid var(--line)}
header.top .wrap{padding:12px 16px}
header.top .back{display:inline-block;font-size:13px;font-weight:700;text-decoration:none;color:var(--green)}
header.top .site{margin:6px 0 0;font-size:12px;color:var(--muted)}
main{padding:22px 0 40px}
h1{font-size:21px;line-height:1.36;margin:0 0 10px;word-break:keep-all}
.lead{margin:0 0 6px;color:var(--ink2);font-size:14px;word-break:keep-all}
.stamp{margin:0 0 18px;font-size:12px;color:var(--muted)}
nav.toc{background:var(--paper);border:1px solid var(--line);border-radius:12px;padding:10px 12px;margin:0 0 20px}
nav.toc b{display:block;font-size:12px;color:var(--muted);margin:0 0 6px;font-weight:700}
nav.toc ul{list-style:none;margin:0;padding:0;display:flex;flex-wrap:wrap;gap:6px}
nav.toc a{display:inline-block;padding:5px 10px;border-radius:999px;background:var(--green-s);
text-decoration:none;font-size:12.5px;font-weight:700;color:var(--green-d)}
h2{font-size:17px;margin:26px 0 8px;padding-top:8px;border-top:1px solid var(--line);word-break:keep-all}
h2 .n{font-size:13px;font-weight:700;color:var(--gold);margin-left:4px}
h3{font-size:14.5px;margin:16px 0 6px;color:var(--ink2);word-break:keep-all}
h3 .n{font-size:12.5px;font-weight:700;color:var(--muted);margin-left:4px}
p.note,div.note{font-size:12.5px;color:var(--muted);margin:6px 0 12px;word-break:keep-all}
ul.list{list-style:none;margin:0;padding:0}
ul.list>li{background:var(--paper);border:1px solid var(--line);border-radius:12px;padding:10px 12px;margin:0 0 8px}
.nm{font-size:15px;font-weight:800;word-break:keep-all;overflow-wrap:anywhere}
.meta,.addr,.hours,.desc,.fee,.age{font-size:13px;color:var(--ink2);margin:2px 0 0;overflow-wrap:anywhere;word-break:keep-all}
.meta{color:var(--muted);font-size:12.5px}
.tel{font-size:13px;margin:3px 0 0;overflow-wrap:anywhere}
.tel a{font-weight:700;text-decoration:none;color:var(--green-d)}
.badges{list-style:none;display:flex;flex-wrap:wrap;gap:4px;margin:5px 0 0;padding:0}
.badges li{font-size:11.5px;font-weight:700;color:var(--gold);background:var(--gold-s);
border-radius:5px;padding:2px 6px}
.links{margin:7px 0 0;font-size:12.5px;display:flex;gap:6px;flex-wrap:wrap}
.links a{display:inline-block;padding:3px 9px;border-radius:999px;border:1px solid var(--green-s);
background:var(--green-s);color:var(--green-d);text-decoration:none;font-weight:700}
.scrollwrap{overflow-x:auto;-webkit-overflow-scrolling:touch;border:1px solid var(--line);border-radius:12px;background:var(--paper);margin:0 0 12px}
table{width:100%;border-collapse:collapse;font-size:13px}
th,td{padding:7px 9px;border-bottom:1px solid var(--line2);text-align:left;vertical-align:top;white-space:nowrap}
th{background:#fafbf8;font-size:12px;color:var(--ink2)}
td.w{white-space:normal;min-width:120px}
td.cell{white-space:normal;overflow-wrap:anywhere}
.sum{list-style:none;padding:0;margin:0 0 16px;display:grid;gap:6px}
.sum li{background:var(--paper);border:1px solid var(--line);border-radius:10px;padding:8px 12px;font-size:13.5px}
.sum b{color:var(--gold)}
.card{display:block;background:var(--paper);border:1px solid var(--line);border-radius:12px;
padding:11px 13px;margin:0 0 8px;text-decoration:none;color:inherit}
.card b{display:block;font-size:15px;font-weight:800}
.card span{display:block;font-size:12.5px;color:var(--muted);margin-top:2px}
.card em{font-style:normal;color:var(--gold);font-weight:800}
footer{border-top:1px solid var(--line);background:var(--paper);padding:20px 0 34px;font-size:13px;color:var(--muted)}
footer h2{font-size:13.5px;border-top:0;margin:0 0 8px;padding:0;color:var(--ink2)}
footer ul{list-style:none;margin:0 0 14px;padding:0;display:flex;flex-wrap:wrap;gap:6px}
footer ul a{display:inline-block;padding:5px 10px;border-radius:999px;background:var(--green-s);
color:var(--green-d);text-decoration:none;font-weight:700;font-size:12.5px}
footer .fine{font-size:12px;line-height:1.6;margin:0}
@media (max-width:420px){h1{font-size:19.5px}body{font-size:14.5px}}
""".strip()


def ld_script(obj) -> str:
    s = json.dumps(obj, ensure_ascii=False)
    s = s.replace("</", "<\\/")
    return f'<script type="application/ld+json">{s}</script>'


def render_page(site: Site, path: str, title: str, desc: str, h1: str, lead: str,
                main_html: str, ld, nav_items=(), foot_items=(), back: str = "../../") -> str:
    """path: 'guide/hospital/' 처럼 사이트 루트 기준. back: 사이트 루트까지 상대경로."""
    canon = site.base + path
    nav = "".join(f'<li><a href="{esc(h)}">{esc(l)}</a></li>' for l, h in nav_items)
    nav_block = f'<nav class="toc"><b>다른 목록 보기</b><ul>{nav}</ul></nav>' if nav else ""
    foot_nav = "".join(f'<li><a href="{esc(h)}">{esc(l)}</a></li>' for l, h in foot_items)
    foot_block = f'<h2>이 사이트의 가이드</h2>\n<ul>\n{foot_nav}\n</ul>' if foot_nav else ""
    stamp = f'자료 기준 {esc(site.updated)}' if getattr(site, "updated", "") else ""
    return f"""<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{esc(title)}</title>
<meta name="description" content="{esc(desc)}">
<meta name="robots" content="index,follow">
<link rel="canonical" href="{esc(canon)}">
<meta property="og:type" content="article">
<meta property="og:title" content="{esc(title)}">
<meta property="og:description" content="{esc(desc)}">
<meta property="og:url" content="{esc(canon)}">
<meta property="og:locale" content="ko_KR">
<meta name="twitter:card" content="summary">
<style>
{CSS}
</style>
{ld_script(ld) if ld else ''}
</head>
<body>
<header class="top"><div class="wrap">
<a class="back" href="{back}">← {esc(site.label)} 생활정보 열기</a>
<p class="site">{esc(getattr(site, "display", site.title))}</p>
</div></header>
<main><div class="wrap">
<h1>{esc(h1)}</h1>
<p class="lead">{lead}</p>
{f'<p class="stamp">{stamp} · 원본 사이트의 자료를 그대로 옮겨 적었습니다.</p>' if stamp else ''}
{nav_block}
{main_html}
</div></main>
<footer><div class="wrap">
{foot_block}
<p class="fine">{esc(site.label)} 생활정보는 병의원·약국, 마트·편의점, 운동·시설, 놀이터·키즈카페, 아이 나들이, 축제·공연, 할인 이벤트, 버스노선표를 한 장에 모은 동네 생활정보 사이트입니다. 이 페이지는 검색으로 바로 찾아올 수 있도록 같은 자료를 이름·주소·전화와 함께 정리한 것입니다. 영업시간·요금·운행 시각은 바뀔 수 있으니 방문 전에 원본 사이트나 해당 업소에 확인하세요.</p>
</div></footer>
</body>
</html>
"""


# ────────────────────────────────────────────────────────── 항목 렌더
def preview_li(p: dict) -> str:
    """상위(허브) 페이지에 이름·분류·주소만 짧게 보여 주는 항목."""
    meta = " · ".join([x for x in (esc(p.get("sub") or ""), esc(p.get("jibun") or "")) if x])
    out = [f'<li>\n<p class="nm">{esc(p.get("n", ""))}</p>']
    if meta:
        out.append(f'<p class="meta">{meta}</p>')
    if p.get("addr"):
        out.append(f'<p class="addr">{esc(p["addr"])}</p>')
    out.append("</li>")
    return "\n".join(out)


def place_li(p: dict, extra_price=None, dong_href=None, dong_name=None) -> str:
    name = esc(p.get("n", ""))
    sub = p.get("sub") or ""
    jibun = p.get("jibun") or dong_name or ""
    out = [f'<li>\n<p class="nm">{name}</p>']
    bits = [esc(sub)] if sub else []
    if jibun:
        if dong_href and dong_name:
            bits.append(f'<a href="{esc(dong_href)}">{esc(jibun)}</a>')
        else:
            bits.append(esc(jibun))
    if bits:
        out.append(f'<p class="meta">{" · ".join(bits)}</p>')
    if p.get("addr"):
        out.append(f'<p class="addr">{esc(p["addr"])}</p>')
    if p.get("tel"):
        tel = re.sub(r"[^0-9]", "", str(p["tel"]))
        out.append(f'<p class="tel">☎ <a href="tel:{tel}">{esc(p["tel"])}</a></p>')
    if p.get("hours"):
        h = esc(p["hours"])
        if p.get("hours_note"):
            h += f' ({esc(p["hours_note"])})'
        out.append(f'<p class="hours">🕒 {h}</p>')
    if extra_price:
        out.append(f'<p class="fee">{esc(extra_price)}</p>')
    badges = [b.get("t") for b in (p.get("badges") or []) if isinstance(b, dict) and b.get("t")]
    if badges:
        out.append('<ul class="badges">' + "".join(f"<li>{esc(b)}</li>" for b in badges) + "</ul>")
    if p.get("desc"):
        out.append(f'<p class="desc">{esc(p["desc"])}</p>')
    links = []
    if p.get("naver"):
        links.append(f'<a href="{esc(p["naver"])}" target="_blank" rel="nofollow noopener">네이버지도</a>')
    if p.get("kakao"):
        links.append(f'<a href="{esc(p["kakao"])}" target="_blank" rel="nofollow noopener">카카오맵</a>')
    if links:
        out.append('<p class="links">' + "".join(links) + "</p>")
    out.append("</li>")
    return "\n".join(out)


def place_li_dong(site, p, prefix="../dong/") -> str:
    """목록 항목 — 지번(동·읍·면)을 그 동네 페이지로 연결해 준다."""
    nm = site.dong_of.get(id(p))
    if nm and nm in site.dongs:
        return place_li(p, dong_href=prefix + site.dongs[nm]["slug"] + "/", dong_name=nm)
    return place_li(p)


def group_places(items, keyfn):
    groups = OrderedDict()
    for it in items:
        groups.setdefault(keyfn(it), []).append(it)
    return groups


SUB_PRIORITY = {
    "종합병원·응급": 1, "내과·가정의학과": 2, "소아청소년과": 3, "정형외과·외과": 4,
    "이비인후과": 5, "산부인과": 6, "피부과·비뇨기과·신경과": 7, "일반의원": 8,
    "치과": 9, "한의원·한방": 10, "안과·기타 전문과": 11, "약국": 20,
}


def by_sub(items):
    order = Counter(p.get("sub") or "기타" for p in items)
    groups = OrderedDict()
    for k, _ in sorted(order.items(), key=lambda kv: (SUB_PRIORITY.get(kv[0], 12), -kv[1], kv[0])):
        groups[k] = []
    for p in items:
        groups[p.get("sub") or "기타"].append(p)
    for k in groups:
        groups[k].sort(key=lambda p: p.get("n") or "")
    return groups


def by_g(items, order=G_LABEL):
    groups = OrderedDict()
    for k in order:
        sel = [p for p in items if p.get("g") == k]
        if sel:
            groups[order[k]] = sel
    rest = [p for p in items if p.get("g") not in order]
    if rest:
        groups["기타"] = rest
    for k in groups:
        groups[k].sort(key=lambda p: p.get("n") or "")
    return groups


def itemlist_ld(name: str, url: str, items, itemfn) -> dict:
    els = []
    for i, it in enumerate(items[:400], 1):
        els.append({"@type": "ListItem", "position": i, "item": itemfn(it)})
    return {
        "@context": "https://schema.org",
        "@type": "ItemList",
        "name": name,
        "url": url,
        "numberOfItems": len(els),
        "itemListElement": els,
    }


def place_ld(p: dict, typ="LocalBusiness") -> dict:
    o = {"@type": typ, "name": p.get("n") or ""}
    if p.get("addr"):
        o["address"] = {"@type": "PostalAddress", "streetAddress": p["addr"], "addressCountry": "KR"}
    if p.get("tel"):
        o["telephone"] = p["tel"]
    lat, lng = p.get("lat"), p.get("lng")
    if isinstance(lat, (int, float)) and isinstance(lng, (int, float)):
        o["geo"] = {"@type": "GeoCoordinates", "latitude": lat, "longitude": lng}
    link = p.get("naver") or p.get("kakao")
    if link:
        o["url"] = link
    if p.get("hours"):
        o["openingHours"] = p["hours"]
    return o


def breadcrumb_ld(site: Site, trail) -> dict:
    return {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        "itemListElement": [
            {"@type": "ListItem", "position": i + 1, "name": n, "item": u}
            for i, (n, u) in enumerate(trail)
        ],
    }


# ────────────────────────────────────────────────────────── 날짜 파싱
DATE_RE = re.compile(r"(\d{2,4})[-.](\d{1,2})[-.](\d{1,2})")


def _iso_day(y, mo, d):
    """연·월·일을 ISO 표기로. 두 자리 연도(26)는 2000년대로 읽는다. 날짜가 아니면 None."""
    y, mo, d = int(y), int(mo), int(d)
    if y < 100:
        y += 2000
    if not (1 <= mo <= 12 and 1 <= d <= 31):
        return None
    return f"{y:04d}-{mo:02d}-{d:02d}"


def parse_period(text):
    """'2026-12-05(토)~12-13(일)', '2026.12.03 ~ 12.19', '26.12.17' 같은 표기에서 (시작, 끝) ISO 날짜를 뽑는다. 못 뽑으면 None."""
    if not text:
        return None, None
    t = re.sub(r"\([월화수목금토일]\)", "", str(text)).strip()
    m = DATE_RE.search(t)
    if not m:
        return None, None
    start = _iso_day(m.group(1), m.group(2), m.group(3))
    if not start:
        return None, None
    y = int(start[:4])
    mo = int(start[5:7])
    lead = t[: m.start()]
    rest = t[m.end():]
    if "~" in lead:
        return None, start
    if "~" not in rest:
        return start, None
    m2 = DATE_RE.search(rest)
    if m2:
        end = _iso_day(m2.group(1), m2.group(2), m2.group(3))
        if end:
            return start, end
    m3 = re.search(r"(\d{1,2})\s*[-월.]\s*(\d{1,2})", rest)
    if m3:
        mo2, d2 = int(m3.group(1)), int(m3.group(2))
        if 1 <= mo2 <= 12 and 1 <= d2 <= 31:
            yy = y + (1 if mo2 < mo else 0)
            return start, f"{yy:04d}-{mo2:02d}-{d2:02d}"
    return start, None


ISO_DAY_RE = re.compile(r"^\d{4}-\d{2}-\d{2}$")


def period_dates(e):
    """행사 dict 의 정규화 필드(a=시작, b=끝)를 먼저 쓰고, 없으면 period 문구를 읽는다."""
    if isinstance(e, dict):
        a = str(e.get("a") or "").strip()
        b = str(e.get("b") or "").strip()
        if ISO_DAY_RE.match(a):
            return a, (b if ISO_DAY_RE.match(b) and b >= a else None)
        return parse_period(e.get("period"))
    return parse_period(e)


_EVENT_ONGOING_WORDS = ("~", "부터", "상시", "상설", "연중", "계속", "매주", "매월", "매일",
                        "미정", "오픈런", "협의", "진행", "기간")


def _event_end_date(e, s, en):
    """endDate 보완(2026-12-28 GSC 비심각 제안) — 원천에 종료일이 분명할 때만 채운다.

    1) 정규화 종료일 필드 b(YYYY-MM-DD)가 시작일 이후면 그 값(파서가 놓친 b 보완)
    2) period 에 날짜가 하나뿐(startDate 와 같은 날)이고 기간·미정 표시가 없으면
       당일 행사(또는 '…까지' 종료일)로 보고 endDate = startDate
    판단이 모호하면 지어내지 않고 그대로(미기재) 둔다.
    """
    if en and (not s or en >= s):
        return en
    if not s:
        return en
    b = str(e.get("b") or "").strip() if isinstance(e, dict) else ""
    if re.match(r"^\d{4}-\d{2}-\d{2}$", b) and b >= s:
        return b
    p = e.get("period") if isinstance(e, dict) else e
    if not p:
        return en
    t = re.sub(r"\([월화수목금토일]\)", "", str(p)).strip()
    t = re.sub(r"\d{1,2}:\d{2}\s*(?:~\s*(?:\d{1,2}:\d{2})?)?", " ", t)  # 시간 표기(~)는 기간이 아니다
    if any(w in t for w in _EVENT_ONGOING_WORDS):
        return en
    m = re.search(r"(?<!\d)(\d{2,4})\s*[-.]\s*(\d{1,2})\s*[-.]\s*(\d{1,2})(?!\d)", t)
    if not m:
        return en
    y, mo, d = int(m.group(1)), int(m.group(2)), int(m.group(3))
    if y < 100:
        y += 2000
    if not (1 <= mo <= 12 and 1 <= d <= 31):
        return en
    if f"{y:04d}-{mo:02d}-{d:02d}" != s:
        return en
    rest = t[:m.start()] + " " + t[m.end():]
    rest = re.sub(r"\(\s*1\s*일\s*\)|(?<!\d)1\s*일", " ", rest)  # '(1일)'은 당일 표기
    if re.search(r"\d", rest):
        return en
    return s


# Event JSON-LD 보완(2026-12-30 GSC 비심각 제안: description·location.address·offers) —
# 원천 자료에 있는 사실만 쓴다. 출연진(performer)·포스터(image)는 원천 필드가 없어 넣지 않는다.
_ADDR_REGION_MAP = (
    ("서울특별시", "서울특별시"), ("부산광역시", "부산광역시"), ("대구광역시", "대구광역시"),
    ("인천광역시", "인천광역시"), ("광주광역시", "광주광역시"), ("대전광역시", "대전광역시"),
    ("울산광역시", "울산광역시"), ("세종특별자치시", "세종특별자치시"), ("경기도", "경기도"),
    ("강원특별자치도", "강원특별자치도"), ("강원도", "강원특별자치도"),
    ("충청북도", "충청북도"), ("충청남도", "충청남도"),
    ("전북특별자치도", "전북특별자치도"), ("전라북도", "전북특별자치도"),
    ("전라남도", "전라남도"), ("경상북도", "경상북도"), ("경상남도", "경상남도"),
    ("제주특별자치도", "제주특별자치도"), ("제주도", "제주특별자치도"),
    ("서울", "서울특별시"), ("부산", "부산광역시"), ("대구", "대구광역시"), ("인천", "인천광역시"),
    ("광주", "광주광역시"), ("대전", "대전광역시"), ("울산", "울산광역시"), ("세종", "세종특별자치시"),
    ("경기", "경기도"), ("강원", "강원특별자치도"), ("충북", "충청북도"), ("충남", "충청남도"),
    ("전북", "전북특별자치도"), ("전남", "전라남도"), ("경북", "경상북도"), ("경남", "경상남도"),
    ("제주", "제주특별자치도"),
)
_EVENT_FREE_RE = re.compile(r"^(?:전석|입장|관람|참가비?|관람료)?\s*무료(?:\s*(?:입장|관람|관람료|참가|참가비|석))?\s*(?:\([^)]*\))?$")
_EVENT_PRICE_RE = re.compile(r"^(?:전석\s*)?(\d{1,3}(?:,\d{3})+|\d+)\s*원$")


def _addr_region(street: str) -> str:
    """도로명 주소 맨 앞의 시·도 표기를 정식 명칭으로 돌려준다(모르면 빈 문자열)."""
    a = str(street or "").strip()
    for short, full in _ADDR_REGION_MAP:
        if a == short or a.startswith(short + " "):
            return full
    return ""


def _event_address(e: dict, venue_addr=None):
    """원천에 근거가 있을 때만 PostalAddress 를 만든다(주소를 지어내지 않는다).

    1) 원천 address 가 있으면 streetAddress (+ 시·도가 분명하면 addressRegion)
    2) 없고, 같은 사이트의 다른 행사에서 같은 venue 에 붙은 주소가 하나뿐이면 그 주소
    3) 도로명 주소가 없으면 원천 region(예: '부산 해운대구')만 addressRegion/addressLocality 로
    """
    street = str(e.get("address") or "").strip()
    if not street and venue_addr:
        street = venue_addr.get(str(e.get("venue") or "").strip(), "") or ""
    if street:
        a = {"@type": "PostalAddress", "streetAddress": street, "addressCountry": "KR"}
        reg = _addr_region(street)
        if reg:
            a["addressRegion"] = reg
        return a
    region = str(e.get("region") or "").strip()
    if region:
        a = {"@type": "PostalAddress", "addressCountry": "KR"}
        toks = region.split()
        if len(toks) >= 2:
            a["addressRegion"] = toks[0]
            a["addressLocality"] = " ".join(toks[1:])
        else:
            a["addressLocality"] = toks[0]
        return a
    return None


def _event_desc(e: dict) -> str:
    """원천 desc 가 없으면 원천 항목(장소·기간·시간·요금·관람)만 나열한 요약을 만든다."""
    d = str(e.get("desc") or "").strip()
    if d:
        return d
    parts = []
    venue = str(e.get("venue") or "").strip()
    hall = str(e.get("hall") or "").strip()
    place = venue + (f" {hall}" if hall and hall not in venue else "")
    if place:
        parts.append("장소: " + place)
    if str(e.get("period") or "").strip():
        parts.append("기간: " + str(e["period"]).strip())
    if str(e.get("time") or "").strip():
        parts.append("시간: " + str(e["time"]).strip())
    if str(e.get("fee") or "").strip():
        parts.append("요금: " + str(e["fee"]).strip())
    if str(e.get("age") or "").strip():
        parts.append("관람: " + str(e["age"]).strip())
    if not parts:
        return ""
    name = str(e.get("name") or "").strip()
    body = " · ".join(parts)
    return (name + ". " + body) if name else body


def _event_offers(e: dict):
    """원천 fee 가 '무료' 또는 단일 금액일 때만 Offer 를 만든다(복합·변동·미정 요금은 제외)."""
    fee = str(e.get("fee") or "").strip()
    if not fee:
        return None
    price = None
    if _EVENT_FREE_RE.match(fee):
        price = "0"
    else:
        m = _EVENT_PRICE_RE.match(fee)
        if m:
            price = m.group(1).replace(",", "")
    if price is None:
        return None
    o = {"@type": "Offer", "price": price, "priceCurrency": "KRW"}
    u = str(e.get("link") or "").strip()
    if re.match(r"^https?://", u):
        o["url"] = u
    return o


def event_ld(e: dict, venue_addr=None) -> dict:
    o = {"@type": "Event", "name": e.get("name") or ""}
    s, en = period_dates(e)
    en = _event_end_date(e, s, en)
    if s:
        o["startDate"] = s
    if en and (not s or en >= s):
        o["endDate"] = en
    loc = {"@type": "Place", "name": e.get("venue") or e.get("region") or ""}
    _addr = _event_address(e, venue_addr)
    if _addr:
        loc["address"] = _addr
    o["location"] = loc
    _desc = _event_desc(e)
    if _desc:
        o["description"] = _desc
    if e.get("link"):
        o["url"] = e["link"]
    o["eventStatus"] = "https://schema.org/EventScheduled"
    org = e.get("organizer") or e.get("org") or e.get("host") or ""
    if isinstance(org, dict):
        org = org.get("name") or ""
    org = str(org).strip() or str(e.get("venue") or e.get("region") or "").strip()
    if org:
        o["organizer"] = {"@type": "Organization", "name": org}
        _ou = str(e.get("link") or e.get("url") or "").strip()
        if re.match(r"^https?://", _ou):
            o["organizer"]["url"] = _ou
    _offers = _event_offers(e)
    if _offers:
        o["offers"] = _offers
    return o


# ────────────────────────────────────────────────────────── 페이지 빌더들
def build_guide_home(site: Site, tabs: list):
    path = "guide/"
    title = f"{site.label} 생활정보 총정리 — 야간병원·약국, 마트 휴무일, 놀이터·키즈카페, 아이랑 갈만한곳 | {site.label}"
    desc = (
        f"{site.label} 시내버스 시간표·야간병원·소아과·아이랑 갈만한곳·축제·동네 할인까지 한 페이지에. 병의원·약국 {fmt(site.tabs['hospital'])}곳, "
        f"마트·편의 {fmt(site.tabs['mart'])}곳, 운동·체육 {fmt(site.tabs['sports'])}곳, 놀이터·키즈 {fmt(site.tabs['kids'])}곳, "
        f"아이 나들이 {fmt(site.tabs['trip'])}곳, 축제·공연 {fmt(site.tabs['event'])}건, 할인 브랜드 {fmt(site.tabs['deal'])}곳을 이름·주소·전화와 함께 정리했습니다."
    )
    h1 = f"{site.label} 생활정보 전체 목록 — 병의원·마트·나들이·축제 한눈에"
    lead = (
        f"{site.label}에서 쓸 병의원·약국, 마트·편의점, 운동 시설, 놀이터·키즈카페, 아이 나들이, "
        f"축제·공연, 할인 이벤트, 버스노선표를 주제별 목록으로 나눠 두었습니다. "
        f"자료 기준일 {site.updated}."
    )
    total = sum(site.tabs[k] for k in ("hospital", "mart", "sports", "kids", "trip"))
    body = [f'<ul class="sum">']
    body.append(f'<li>병의원·약국 <b>{fmt(site.tabs["hospital"])}곳</b> · 마트·편의 <b>{fmt(site.tabs["mart"])}곳</b> · 운동·체육 <b>{fmt(site.tabs["sports"])}곳</b> · 놀이터·키즈 <b>{fmt(site.tabs["kids"])}곳</b></li>')
    body.append(f'<li>아이 나들이 <b>{fmt(site.tabs["trip"])}곳</b> (차로 3시간 안) · 축제·공연·전시 <b>{fmt(site.tabs["event"])}건</b> · 할인 브랜드 <b>{fmt(site.tabs["deal"])}개</b></li>')
    body.append("</ul>")
    body.append(f'<p class="note">사이트에 수록된 장소·행사 <b>{fmt(total)}곳</b>을 주제별로 나눠 정리했습니다. 목록을 누르면 이름·주소·전화·영업시간까지 한 번에 볼 수 있습니다.</p>')
    body.append("<h2>주제별 목록</h2>")
    for k in tabs:
        cnt = site.tabs[k]
        cnt_txt = "시간표" if k == "bus" else f"{fmt(cnt)}{'건' if k in ('event',) else ('개 브랜드' if k == 'deal' else '곳')}"
        body.append(
            f'<a class="card" href="{k}/"><b>{esc(site.tab_title(k))}</b>'
            f'<span><em>{cnt_txt}</em> — {esc(TAB_INTRO[k].format(label=site.label))}</span></a>'
        )
    if site.dongs:
        n_d = len(site.dongs)
        body.append(
            f'<a class="card" href="dong/"><b>🏘️ 동·읍·면별 생활정보</b>'
            f'<span><em>{fmt(n_d)}개 동네</em> — 가까운 동네의 병의원·약국·마트·놀이터·나들이만 모아 보기</span></a>'
        )
    # 대표 항목 — 모두 실제 수록 자료에서 그대로 가져온다
    night = [p for p in site.clinic if p.get("night") or p.get("holiday")]
    if night:
        body.append("<h2>야간·휴일에도 진료하는 병원</h2>")
        body.append('<p class="note">사이트에 야간진료·일·공휴일 진료로 표시된 병원·의원입니다. 진료 여부는 방문 전에 전화로 확인하세요.</p>')
        body.append('<ul class="list">')
        for p in night[:6]:
            body.append(place_li(p))
        body.append("</ul>")
        body.append(f'<p class="note"><a href="hospital/">병의원·약국 {fmt(site.tabs["hospital"])}곳 전체 목록 보기 →</a></p>')
    near = sorted([k for k in site.kids if k.get("band") == "1h"],
                  key=lambda k: (k.get("min") if isinstance(k.get("min"), (int, float)) else 999))
    if near:
        body.append("<h2>차로 1시간 안 아이 나들이</h2>")
        body.append(f'<p class="note">{site.label}에서 가장 가까운 곳부터 적었습니다. 요금·운영시간은 원본 사이트에 정리해 두었습니다.</p>')
        body.append('<ul class="list">')
        for k in near[:6]:
            bits = [x for x in (k.get("region"), k.get("age")) if x]
            rows = [f'<li>\n<p class="nm">{esc(k.get("n",""))}</p>']
            if bits:
                rows.append(f'<p class="meta">{esc(" · ".join(bits))}</p>')
            if isinstance(k.get("min"), (int, float)):
                rows.append(f'<p class="hours">🚗 차로 약 {int(k["min"])}분</p>')
            if k.get("fee"):
                rows.append(f'<p class="fee">💳 {esc(k["fee"])}</p>')
            rows.append("</li>")
            body.append("\n".join(rows))
        body.append("</ul>")
        body.append(f'<p class="note"><a href="trip/">아이 나들이 {fmt(site.tabs["trip"])}곳 전체 보기 →</a></p>')
    cur_ym = _cur_ym()
    months = live_months((site.data.get("meta") or {}).get("months") or [], cur_ym)
    if months and site.events:
        cur = [e for e in site.events if cur_ym in event_months_for(e, cur_ym)]
        if cur:
            body.append(f"<h2>{esc(month_label(cur_ym))} 축제·공연·전시</h2>")
            body.append('<p class="note">이번 달에 열리는 행사 중 일부입니다. 전체 일정은 축제·공연 목록에 있습니다.</p>')
            body.append('<ul class="list">')
            for e in cur[:5]:
                body.append(event_li(e))
            body.append("</ul>")
            body.append(f'<p class="note"><a href="event/">축제·공연·전시 {fmt(site.tabs["event"])}건 전체 보기 →</a></p>')
    if site.brands:
        hot = sorted(site.brands, key=lambda b: -(b.get("hs") or 0))[:5]
        body.append("<h2>혜택이 큰 할인 브랜드</h2>")
        body.append('<p class="note">사이트가 매긴 혜택 점수 순서로 앞선 브랜드입니다. 자세한 조건은 할인·이벤트 목록에 있습니다.</p>')
        body.append('<ul class="list">')
        for b in hot:
            evs = [x for x in (b.get("events") or []) if isinstance(x, dict)]
            rows = [f'<li>\n<p class="nm">{esc(b.get("name",""))}</p>']
            if b.get("desc"):
                rows.append(f'<p class="desc">{esc(b["desc"])}</p>')
            for ev in evs[:2]:
                if ev.get("t"):
                    rows.append(f'<p class="meta">🎁 {esc(ev["t"])}{" · " + esc(ev["w"]) if ev.get("w") else ""}</p>')
            rows.append("</li>")
            body.append("\n".join(rows))
        body.append("</ul>")
        body.append(f'<p class="note"><a href="deal/">할인·이벤트 {fmt(site.tabs["deal"])}개 브랜드 전체 보기 →</a></p>')
    bus = site.bus if isinstance(site.bus, dict) else {}
    seoul = bus.get("seoul") if isinstance(bus.get("seoul"), dict) else {}
    if seoul.get("first"):
        body.append("<h2>버스 첫차·막차</h2>")
        body.append(f'<p class="note">{esc(seoul.get("to") or "서울 방면")} 기준 첫차 {esc(seoul.get("first"))} · 막차 {esc(seoul.get("last"))}'
                    f'{esc(" · " + str(seoul.get("fare"))) if seoul.get("fare") else ""}입니다. 노선별 시간표는 버스노선표에 있습니다.</p>')
        body.append(f'<p class="note"><a href="bus/">버스노선표 전체 보기 →</a></p>')
    # 동·읍·면 분포 (실제 주소·지번에서 뽑은 동네)
    if site.dongs:
        body.append("<h2>동네별 수록 수</h2>")
        body.append('<p class="note">병의원·약국·마트·운동·놀이터 자료를 동·읍·면 단위로 센 것입니다. 동네 이름을 누르면 그 동네만 모아 볼 수 있습니다.</p>')
        body.append('<nav class="toc"><b>동·읍·면별로 보기</b><ul>')
        for nm, dd in list(site.dongs.items())[:18]:
            n_it = len(dd["places"]) + len(dd["parks"]) + len(dd["trips"])
            body.append(f'<li><a href="dong/{esc(dd["slug"])}/">{esc(nm)} {fmt(n_it)}</a></li>')
        body.append(f'<li><a href="dong/">동·읍·면 전체 {fmt(len(site.dongs))}곳</a></li>')
        body.append("</ul></nav>")
    ld = [
        breadcrumb_ld(site, [(f"{site.label} 생활정보", site.base), ("생활정보 가이드", site.base + path)]),
        {
            "@context": "https://schema.org",
            "@type": "CollectionPage",
            "name": h1,
            "url": site.base + path,
            "isPartOf": {"@type": "WebSite", "name": f"{site.label} 생활정보", "url": site.base},
            "hasPart": [
                {"@type": "WebPage", "name": site.tab_title(k), "url": f"{site.base}guide/{k}/"} for k in tabs
            ],
        },
    ]
    main = "\n".join(body)
    return path, title, desc, h1, lead, main, ld


TAB_INTRO = {
    "hospital": "{label} 병의원·약국 목록과 진료시간",
    "mart": "{label} 마트·편의점·생활용품 매장",
    "sports": "{label} 헬스·요가·골프·태권도·공공체육 시설",
    "kids": "{label} 근린공원·놀이터·키즈카페",
    "trip": "{label}에서 차로 3시간 안 아이 나들이",
    "event": "{label} 근처 축제·공연·전시 일정",
    "deal": "{label} 매장에서 쓸 수 있는 할인·이벤트",
    "bus": "{label} 시내버스·시외버스 시간표",
}


def build_places_page(site: Site, tabs: list, key: str):
    path = f"guide/{key}/"
    if key == "hospital":
        items = site.clinic + site.pharm
        title = f"{site.label} 야간병원·휴일 문 여는 병원·소아과·약국 ({fmt(len(items))}곳) | {site.label} 생활정보"
        desc = (
            f"{site.label} 야간·휴일 문 여는 병원과 소아과·약국 총 {fmt(len(items))}곳(병원·의원 {fmt(len(site.clinic))}곳, 약국 {fmt(len(site.pharm))}곳)의 이름·주소·전화·진료시간을 정리했습니다. "
            f"내과·소아청소년과·정형외과·이비인후과 등 진료과별로 찾을 수 있습니다."
        )
        h1 = f"{site.label} 병의원·약국 전체 목록 ({fmt(len(items))}곳)"
        lead = f"{site.label}에서 진료 가능한 병원·의원 {fmt(len(site.clinic))}곳과 약국 {fmt(len(site.pharm))}곳입니다. 진료과목과 동네, 진료시간을 함께 적었습니다."
        sections = []
        if site.clinic:
            sections.append(("clinic", f"병원·의원", len(site.clinic), by_sub(site.clinic)))
        if site.pharm:
            sections.append(("pharm", f"약국", len(site.pharm), by_sub(site.pharm)))
        itemfn = lambda p: place_ld(p, "MedicalClinic" if p.get("g") == "clinic" else "Pharmacy")
    else:
        items = site.mart if key == "mart" else site.sports
        kind_kr = "마트·편의점" if key == "mart" else "운동·체육 시설"
        title = (f"{site.label} 대형마트 휴무일·동네 마트·편의점 ({fmt(len(items))}곳) | {site.label} 생활정보"
                 if key == "mart" else
                 f"{site.label} 헬스장·요가·수영·태권도·공공체육시설 ({fmt(len(items))}곳) | {site.label} 생활정보")
        if key == "mart":
            desc = (f"{site.label} 대형마트 휴무일·동네 마트·편의점·생활용품점 {fmt(len(items))}곳의 이름·주소·전화·영업시간을 정리했습니다. "
                    f"편의점 {fmt(len([p for p in items if p.get('g')=='mart_cvs']))}곳, 대형마트 {fmt(len([p for p in items if p.get('g')=='mart_big']))}곳을 포함합니다.")
            h1 = f"{site.label} 마트·편의점 전체 목록 ({fmt(len(items))}곳)"
            lead = f"{site.label} 안 대형마트·동네마트·편의점·생활용품점 {fmt(len(items))}곳입니다. 영업시간과 전화번호를 함께 적었습니다."
        else:
            desc = (f"{site.label} 헬스장·PT·요가·필라테스·골프·태권도·공공체육시설 {fmt(len(items))}곳의 이름·주소·전화·운영시간을 정리했습니다.")
            h1 = f"{site.label} 운동·체육 시설 전체 목록 ({fmt(len(items))}곳)"
            lead = f"{site.label}의 헬스·요가·골프·태권도·공공체육 시설 {fmt(len(items))}곳입니다. 수강·이용 전에 전화로 확인하세요."
        sections = [(key, kind_kr, len(items), by_g(items))]
        itemfn = lambda p: place_ld(p, "HealthClub" if key == "sports" else "Store")
    body = []
    if not items:
        body.append('<p class="note">이 사이트에는 해당 자료가 아직 없습니다.</p>')
    body.append(dong_chips(site, items, "../dong/"))
    facts = []
    for sid, sec_name, cnt, groups in sections:
        body.append(f'<h2>{esc(sec_name)} <span class="n">{fmt(cnt)}곳</span></h2>')
        only = list(groups.items())
        skip_h3 = len(only) == 1 and only[0][0] == sec_name
        for gname, arr in only:
            if not skip_h3:
                body.append(f'<h3>{esc(gname)} <span class="n">{fmt(len(arr))}곳</span></h3>')
            body.append('<ul class="list">')
            for p in arr:
                body.append(place_li_dong(site, p))
            body.append("</ul>")
    if len(items) > SPLIT_LIMIT:
        return _build_places_split(site, key, items, path, title, desc, h1, lead, itemfn, sections)
    ld = itemlist_ld(h1, site.base + path, items, itemfn)
    main = "\n".join(body)
    return [(path, title, desc, h1, lead, main, ld)]


def _build_places_split(site, key, items, path, title, desc, h1, lead, itemfn, sections):
    """목록이 커서 HTML 2MB 를 넘는 목록 페이지를 구·군별 하위 페이지로 나눈다.
    상위 페이지는 구·군 링크와 건수만 두고, 각 구·군 페이지가 전체 목록을 담는다."""
    buckets = gu_buckets(items)
    kind_kr = {"hospital": "병의원·약국", "mart": "마트·편의점", "sports": "운동·체육 시설"}[key]
    pages = []
    body = [dong_chips(site, items, "../dong/")]
    body.append('<h2>구·군별로 보기</h2>')
    body.append(f'<p class="note">{esc(site.label)} {esc(kind_kr)} {fmt(len(items))}곳을 구·군별로 나눠 정리했습니다. '
                f'구·군 이름을 누르면 그 지역 전체 목록에서 이름·주소·전화·운영시간을 볼 수 있습니다.</p>')
    body.append(gu_chips(buckets, ""))
    for sid, sec_name, cnt, groups in sections:
        body.append(f'<h2>{esc(sec_name)} <span class="n">{fmt(cnt)}곳</span></h2>')
    for gu, arr in sorted(buckets.items(), key=lambda kv: (-len(kv[1]), kv[0])):
        slug = gu_slug(gu)
        body.append(f'<h3><a href="{esc(slug)}/">{esc(gu)}</a> <span class="n">{fmt(len(arr))}곳</span></h3>')
        body.append('<ul class="list">')
        for p in sorted(arr, key=lambda x: x.get("n") or "")[:6]:
            body.append(preview_li(p))
        body.append('</ul>')
        body.append(f'<p class="links"><a href="{esc(slug)}/">{esc(gu)} {esc(kind_kr)} 전체 {fmt(len(arr))}곳 보기</a></p>')
    ld_main = [
        breadcrumb_ld(site, [(f"{site.label} 생활정보", site.base), ("생활정보 가이드", site.base + "guide/"), (h1, site.base + path)]),
        {
            "@context": "https://schema.org",
            "@type": "CollectionPage",
            "name": h1,
            "url": site.base + path,
            "hasPart": [
                {"@type": "WebPage", "name": f"{site.label} {g} {kind_kr}", "url": site.base + path + gu_slug(g) + "/"}
                for g in buckets
            ],
        },
    ]
    pages.append((path, title, desc, h1, lead, "\n".join(body), ld_main))

    for gu, arr in sorted(buckets.items(), key=lambda kv: (-len(kv[1]), kv[0])):
        sp = path + gu_slug(gu) + "/"
        SPLIT_SUBPATHS.add(sp)
        if key == "hospital":
            cl = [p for p in arr if p.get("g") == "clinic"]
            ph = [p for p in arr if p.get("g") == "pharm"]
            secs = []
            if cl:
                secs.append(("병원·의원", len(cl), by_sub(cl)))
            if ph:
                secs.append(("약국", len(ph), by_sub(ph)))
        else:
            secs = [(kind_kr, len(arr), by_g(arr))]
        sub_body = [gu_chips(buckets, "../", gu)]
        for sec_name, cnt, groups in secs:
            sub_body.append(f'<h2>{esc(sec_name)} <span class="n">{fmt(cnt)}곳</span></h2>')
            only = list(groups.items())
            skip_h3 = len(only) == 1 and only[0][0] == sec_name
            for gname, arr2 in only:
                if not skip_h3:
                    sub_body.append(f'<h3>{esc(gname)} <span class="n">{fmt(len(arr2))}곳</span></h3>')
                sub_body.append('<ul class="list">')
                for p in arr2:
                    sub_body.append(place_li_dong(site, p, "../../dong/"))
                sub_body.append("</ul>")
        stitle = f"{site.label} {gu} {kind_kr} ({fmt(len(arr))}곳) | {site.label} 생활정보"
        sdesc = (f"{site.label} {gu}의 {kind_kr} {fmt(len(arr))}곳 이름·주소·전화·운영시간을 정리했습니다. "
                 f"방문 전에 전화로 확인하세요.")
        sh1 = f"{site.label} {gu} {kind_kr} ({fmt(len(arr))}곳)"
        slead = f"{site.label} {gu}에서 찾을 수 있는 {kind_kr} {fmt(len(arr))}곳입니다. 주소·전화·운영시간을 함께 적었습니다."
        sld = [
            breadcrumb_ld(site, [(f"{site.label} 생활정보", site.base), ("생활정보 가이드", site.base + "guide/"),
                                 (h1, site.base + path), (sh1, site.base + sp)]),
            itemlist_ld(sh1, site.base + sp, arr[:120], itemfn),   # 페이지 무게를 줄이려 구조화 데이터는 앞 120곳만
        ]
        pages.append((sp, stitle, sdesc, sh1, slead, "\n".join(sub_body), sld))
    return pages


def build_kids_page(site: Site, tabs: list):
    path = "guide/kids/"
    items = site.park_all
    title = f"{site.label} 키즈카페·실내놀이터·공원·물놀이장 ({fmt(len(items))}곳) | {site.label} 생활정보"
    n_play = len([p for p in items if p.get("g") == "park_play"])
    n_kids = len([p for p in items if p.get("g") == "park_kids"])
    desc = (f"{site.label} 키즈카페·실내놀이터 {fmt(n_kids)}곳과 근린공원·놀이터 {fmt(n_play)}곳, 모두 {fmt(len(items))}곳의 위치·운영시간·이용 정보를 정리했습니다.")
    h1 = f"{site.label} 놀이터·키즈카페 전체 목록 ({fmt(len(items))}곳)"
    lead = f"{site.label}에서 아이와 갈 근린공원·놀이터 {fmt(n_play)}곳과 키즈카페·실내놀이터 {fmt(n_kids)}곳입니다."
    body = []
    body.append(dong_chips(site, items, "../dong/"))
    for gname, arr in by_g(items).items():
        body.append(f'<h2>{esc(gname)} <span class="n">{fmt(len(arr))}곳</span></h2>')
        body.append('<ul class="list">')
        for p in arr:
            body.append(place_li_dong(site, p))
        body.append("</ul>")
    if not items:
        body.append('<p class="note">이 사이트에는 해당 자료가 아직 없습니다.</p>')
    ld = itemlist_ld(h1, site.base + path, items, lambda p: place_ld(p, "Playground" if p.get("g") == "park_play" else "LocalBusiness"))
    return path, title, desc, h1, lead, "\n".join(body), ld


def build_trip_page(site: Site, tabs: list):
    path = "guide/trip/"
    items = site.kids
    title = f"{site.label} 아이랑 갈만한곳 — 무료 나들이·실내 체험 {fmt(len(items))}곳 (차로 3시간 안) | {site.label} 생활정보"
    desc = (f"{site.label} 아이랑 갈 만한 곳 {fmt(len(items))}곳 — 기준점에서 차로 3시간 안. "
            f"1시간 이내 {fmt(len([k for k in items if k.get('band')=='1h']))}곳, 1~2시간 {fmt(len([k for k in items if k.get('band')=='2h']))}곳, 2~3시간 {fmt(len([k for k in items if k.get('band')=='3h']))}곳을 권역별로 정리했습니다.")
    h1 = f"{site.label}에서 차로 3시간 안 아이 나들이 {fmt(len(items))}곳"
    lead = f"{site.label}을 기준으로 차로 1시간·2시간·3시간 안에 닿는 아이 나들이 장소 {fmt(len(items))}곳입니다. 요금과 운영시간, 실내·야외 여부를 함께 적었습니다."
    body = []
    for band, blabel in BAND_LABEL.items():
        arr = [k for k in items if k.get("band") == band]
        if not arr:
            continue
        arr.sort(key=lambda k: (k.get("min") if isinstance(k.get("min"), (int, float)) else 999, k.get("n") or ""))
        body.append(f'<h2>{esc(site.label)}에서 {esc(blabel)} <span class="n">{fmt(len(arr))}곳</span></h2>')
        body.append('<ul class="list">')
        for k in arr:
            out = [f'<li>\n<p class="nm">{esc(k.get("n",""))}</p>']
            bits = [x for x in (k.get("region"), k.get("age")) if x]
            if bits:
                out.append(f'<p class="meta">{esc(" · ".join(bits))}</p>')
            if isinstance(k.get("min"), (int, float)):
                dm = f"차로 약 {int(k['min'])}분"
                if isinstance(k.get("km"), (int, float)):
                    dm += f" · {k['km']}km"
                if k.get("drive_from"):
                    dm += f" ({k['drive_from']} 출발)"
                out.append(f'<p class="meta">🚗 {esc(dm)}</p>')
            if k.get("hours"):
                out.append(f'<p class="hours">🕒 {esc(k["hours"])}</p>')
            if k.get("fee"):
                out.append(f'<p class="fee">💳 {esc(k["fee"])}</p>')
            if k.get("desc"):
                out.append(f'<p class="desc">{esc(k["desc"])}</p>')
            links = []
            if k.get("naver"):
                links.append(f'<a href="{esc(k["naver"])}" target="_blank" rel="nofollow noopener">네이버지도</a>')
            if k.get("kakao"):
                links.append(f'<a href="{esc(k["kakao"])}" target="_blank" rel="nofollow noopener">카카오맵</a>')
            if k.get("src"):
                s0 = k["src"][0] if isinstance(k["src"], list) and k["src"] else None
                if s0:
                    links.append(f'<a href="{esc(s0)}" target="_blank" rel="nofollow noopener">공식 안내</a>')
            if links:
                out.append('<p class="links">' + "".join(links) + "</p>")
            out.append("</li>")
            body.append("\n".join(out))
        body.append("</ul>")
    if not items:
        body.append('<p class="note">이 사이트에는 해당 자료가 아직 없습니다.</p>')
    def tld(k):
        o = {"@type": "TouristAttraction", "name": k.get("n") or ""}
        if k.get("region"):
            o["address"] = {"@type": "PostalAddress", "addressLocality": k["region"], "addressCountry": "KR"}
        if isinstance(k.get("lat"), (int, float)) and isinstance(k.get("lng"), (int, float)):
            o["geo"] = {"@type": "GeoCoordinates", "latitude": k["lat"], "longitude": k["lng"]}
        if k.get("desc"):
            o["description"] = k["desc"]
        if k.get("naver"):
            o["url"] = k["naver"]
        return o
    ld = itemlist_ld(h1, site.base + path, items, tld)
    return path, title, desc, h1, lead, "\n".join(body), ld


MONTH_LABEL = {1: "1월", 2: "2월", 3: "3월", 4: "4월", 5: "5월", 6: "6월",
               7: "7월", 8: "8월", 9: "9월", 10: "10월", 11: "11월", 12: "12월"}


def _kst_today():
    """오늘 날짜(한국시간 KST 기준)."""
    return (datetime.datetime.now(datetime.timezone.utc) + datetime.timedelta(hours=9)).date()


def _cur_ym() -> str:
    """이번 달 'YYYY-MM'(KST). 지난달 월 버킷·제목 표기가 남지 않도록 월 계산의 기준으로 쓴다."""
    return _kst_today().strftime("%Y-%m")


def _ym_ok(m) -> bool:
    return isinstance(m, str) and bool(re.match(r"^\d{4}-\d{2}$", m))


def live_months(months, cur_ym: str) -> list:
    """meta.months 중 이번 달 이전(< cur_ym) 키를 잘라낸다. 남는 달이 없으면 [cur_ym]."""
    out = sorted({m for m in (months or []) if _ym_ok(m) and m >= cur_ym})
    return out or [cur_ym]


def event_months_for(e: dict, cur_ym: str) -> list:
    """행사가 걸친 달 — 이전 달에 시작해 아직 진행 중인 행사는 이번 달(cur_ym) 버킷으로 귀속한다."""
    raw = sorted({m for m in (e.get("months") or []) if _ym_ok(m)})
    out = []
    for m in raw:
        v = cur_ym if m < cur_ym else m
        if v not in out:
            out.append(v)
    return out


def month_label(ym: str) -> str:
    m = re.match(r"(\d{4})-(\d{2})", ym or "")
    if not m:
        return ym
    return f"{m.group(1)}년 {MONTH_LABEL.get(int(m.group(2)), m.group(2))}"


def build_event_page(site: Site, tabs: list):
    path = "guide/event/"
    items = site.events
    cur_ym = _cur_ym()
    months = live_months((site.data.get("meta") or {}).get("months") or [], cur_ym)
    span = ""
    if months:
        first = month_label(months[0])
        last = month_label(months[-1])
        if months[0] == months[-1]:
            span = first
        elif months[0][:4] == months[-1][:4]:
            span = f"{first}~{last.split('년 ')[-1]}"
        else:
            span = f"{first}~{last}"
    n_fest = len([e for e in items if e.get("tlabel") == "축제·행사"])
    n_perf = len([e for e in items if e.get("tlabel") == "공연"])
    n_exh = len([e for e in items if e.get("tlabel") == "전시"])
    title = f"{site.label} 이번 주 축제·주말 행사·어린이 공연 {fmt(len(items))}건 ({span}) | {site.label} 생활정보"
    desc = (f"{site.label} 이번 주 축제·주말 행사 {n_fest}건, 어린이 공연 {n_perf}건, 전시 {n_exh}건을 월별로 정리했습니다. "
            f"기간·장소·시간·요금을 함께 적었습니다.")
    h1 = f"{site.label} 근처 축제·공연·전시 {fmt(len(items))}건"
    lead = (f"{site.label}에서 가까운 축제·행사 {n_fest}건, 공연 {n_perf}건, 전시 {n_exh}건입니다. "
            f"월별로 묶어 기간·장소·시간·요금을 적었습니다.")
    body = []
    order = list(months) if months else [cur_ym]
    # 기간이 여러 달에 걸친 행사도 한 번만 적는다 — 시작 달(이번 달 이전이면 이번 달) 버킷에 배치해 헤더 건수 = 월별 합
    buckets = {}
    for e in items:
        ems = event_months_for(e, cur_ym)
        if not ems:
            continue
        buckets.setdefault(ems[0], []).append(e)
    for m in sorted(buckets):
        if m not in order:
            order.append(m)
    order.sort()
    seen = set()
    for ym in order:
        arr = buckets.get(ym) or []
        if not arr:
            continue
        seen.update(id(e) for e in arr)
        body.append(f'<h2>{esc(month_label(ym))} <span class="n">{fmt(len(arr))}건</span></h2>')
        arr.sort(key=lambda e: (e.get("period") or ""))
        body.append('<ul class="list">')
        for e in arr:
            body.append(event_li(e))
        body.append("</ul>")
    rest = [e for e in items if id(e) not in seen]
    if rest:
        body.append(f'<h2>그 밖의 일정 <span class="n">{fmt(len(rest))}건</span></h2>')
        body.append('<ul class="list">')
        for e in rest:
            body.append(event_li(e))
        body.append("</ul>")
    if not items:
        body.append('<p class="note">이 사이트에는 해당 자료가 아직 없습니다.</p>')
    with_dates = [e for e in items if period_dates(e)[0]]
    # 같은 이름의 장소(venue)에 다른 행사에서 붙은 주소가 하나뿐이면 그 주소를 쓴다(원천 근거).
    venue_addr = {}
    for _e in items:
        _v = str(_e.get("venue") or "").strip()
        _a = str(_e.get("address") or "").strip()
        if not _v or not _a:
            continue
        if _v in venue_addr and venue_addr[_v] != _a:
            venue_addr[_v] = ""
        elif _v not in venue_addr:
            venue_addr[_v] = _a
    venue_addr = {k: v for k, v in venue_addr.items() if v}
    ld = itemlist_ld(h1, site.base + path, with_dates, lambda e: event_ld(e, venue_addr))
    return path, title, desc, h1, lead, "\n".join(body), ld


def event_li(e: dict) -> str:
    out = [f'<li>\n<p class="nm">{esc(e.get("name",""))}</p>']
    bits = [x for x in (e.get("tlabel"), e.get("region"), e.get("venue")) if x]
    if bits:
        out.append(f'<p class="meta">{esc(" · ".join(bits))}</p>')
    if e.get("period"):
        out.append(f'<p class="hours">📅 {esc(e["period"])}</p>')
    if e.get("time"):
        out.append(f'<p class="hours">🕒 {esc(e["time"])}</p>')
    if e.get("address"):
        out.append(f'<p class="addr">{esc(e["address"])}</p>')
    if e.get("fee"):
        out.append(f'<p class="fee">💳 {esc(e["fee"])}</p>')
    if e.get("age"):
        out.append(f'<p class="age">👥 {esc(e["age"])}</p>')
    if e.get("desc"):
        out.append(f'<p class="desc">{esc(e["desc"])}</p>')
    links = []
    if e.get("link"):
        links.append(f'<a href="{esc(e["link"])}" target="_blank" rel="nofollow noopener">공식 안내·예매</a>')
    if isinstance(e.get("lat"), (int, float)) and isinstance(e.get("lng"), (int, float)):
        links.append(f'<a href="https://map.naver.com/p/search/{quote(str(e.get("venue") or e.get("region") or ""))}" target="_blank" rel="nofollow noopener">네이버지도</a>')
    if links:
        out.append('<p class="links">' + "".join(links) + "</p>")
    if e.get("status"):
        out.append(f'<p class="meta">{esc(e["status"])}</p>')
    out.append("</li>")
    return "\n".join(out)


def deal_month(site: Site) -> str:
    """브랜드 이벤트 기간 표기에서 가장 많이 나오는 연·월을 뽑는다(없으면 meta.months)."""
    cnt = Counter()
    for b in site.brands:
        for ev in (b.get("events") or []):
            if not isinstance(ev, dict):
                continue
            for m in re.finditer(r"(20\d{2})\.(\d{1,2})", str(ev.get("w") or "")):
                cnt[f"{m.group(1)}.{int(m.group(2)):02d}"] += 1
    ym = ""
    if cnt:
        ym = cnt.most_common(1)[0][0]
    else:
        months = (site.data.get("meta") or {}).get("months") or []
        if months:
            ym = max([m for m in months if _ym_ok(m)] or [_cur_ym()])
    m = re.match(r"(\d{4})[.-](\d{1,2})", ym)
    return f"{m.group(1)}년 {int(m.group(2))}월" if m else ""


def build_deal_page(site: Site, tabs: list):
    path = "guide/deal/"
    brands = site.brands
    n_events = sum(len([x for x in (b.get("events") or []) if isinstance(x, dict)]) for b in brands)
    n_stores = sum(len([x for x in (b.get("stores") or []) if isinstance(x, dict)]) for b in brands)
    dmon = deal_month(site)
    title = f"{site.label} 동네 할인·이벤트 {fmt(len(brands))}개 브랜드" + (f" ({dmon})" if dmon else "") + f" | {site.label} 생활정보"
    desc = (f"{site.label} 동네 할인·이벤트: 매장이 있는 프랜차이즈 {fmt(len(brands))}개 브랜드의 진행 중 할인 {fmt(n_events)}건과 "
            f"지점 {fmt(n_stores)}곳을 정리했습니다. 브랜드별 행사 조건과 우리 동네 지점을 함께 볼 수 있습니다.")
    h1 = f"{site.label}에서 쓸 수 있는 할인·이벤트 {fmt(len(brands))}개 브랜드"
    lead = (f"{site.label}에 실제 매장이 있는 브랜드 {fmt(len(brands))}곳의 할인·이벤트 {fmt(n_events)}건과 지점 {fmt(n_stores)}곳입니다. "
            f"브랜드 공식 행사 기준으로 정리했고, 매장별 제외 조건은 원본 사이트에 적어 두었습니다.")
    groups = OrderedDict()
    for b in brands:
        groups.setdefault(b.get("catLabel") or "기타", []).append(b)
    body = []
    all_stores = [s for b in brands for s in (b.get("stores") or []) if isinstance(s, dict)]
    body.append(dong_chips(site, all_stores, "../dong/", label="동네별 할인 매장"))
    for gname, arr in groups.items():
        body.append(f'<h2>{esc(gname)} <span class="n">{fmt(len(arr))}개 브랜드</span></h2>')
        for b in arr:
            body.append('<div class="card" style="cursor:default">')
            body.append(f'<b>{esc(b.get("name",""))}</b>')
            if b.get("desc"):
                body.append(f'<span>{esc(b["desc"])}</span>')
            evs = [x for x in (b.get("events") or []) if isinstance(x, dict)]
            if evs:
                body.append('<ul class="list" style="margin-top:8px">')
                for ev in evs:
                    rows = [f'<li>\n<p class="nm">🎁 {esc(ev.get("t",""))}</p>']
                    if ev.get("w"):
                        rows.append(f'<p class="hours">📅 {esc(ev["w"])}</p>')
                    if ev.get("d"):
                        rows.append(f'<p class="desc">{esc(ev["d"])}</p>')
                    if ev.get("s"):
                        rows.append(f'<p class="meta">출처 · {esc(ev["s"])}</p>')
                    if ev.get("u"):
                        rows.append(f'<p class="links"><a href="{esc(ev["u"])}" target="_blank" rel="nofollow noopener">공식 안내</a></p>')
                    rows.append("</li>")
                    body.append("\n".join(rows))
                body.append("</ul>")
            stores = [x for x in (b.get("stores") or []) if isinstance(x, dict)]
            if stores:
                body.append(f'<h3>{esc(b.get("name",""))} 지점 {fmt(len(stores))}곳</h3>')
                body.append('<ul class="list">')
                for s in stores:
                    rows = [f'<li>\n<p class="nm">{esc(s.get("n",""))}</p>']
                    dnm = site.dong_of.get(id(s))
                    if dnm and dnm in site.dongs:
                        rows.append(f'<p class="meta"><a href="../dong/{esc(site.dongs[dnm]["slug"])}/">{esc(dnm)}</a></p>')
                    if s.get("addr"):
                        rows.append(f'<p class="addr">{esc(s["addr"])}</p>')
                    if s.get("hours"):
                        rows.append(f'<p class="hours">🕒 {esc(s["hours"])}</p>')
                    if s.get("tel"):
                        tel = re.sub(r"[^0-9]", "", str(s["tel"]))
                        rows.append(f'<p class="tel">☎ <a href="tel:{tel}">{esc(s["tel"])}</a></p>')
                    lk = []
                    if s.get("naver"):
                        lk.append(f'<a href="{esc(s["naver"])}" target="_blank" rel="nofollow noopener">네이버지도</a>')
                    if s.get("kakao"):
                        lk.append(f'<a href="{esc(s["kakao"])}" target="_blank" rel="nofollow noopener">카카오맵</a>')
                    if lk:
                        rows.append('<p class="links">' + "".join(lk) + "</p>")
                    rows.append("</li>")
                    body.append("\n".join(rows))
                body.append("</ul>")
            body.append("</div>")
    if not brands:
        body.append('<p class="note">이 사이트에는 해당 자료가 아직 없습니다.</p>')
    def dld(b):
        o = {"@type": "Offer", "name": b.get("name") or ""}
        if b.get("desc"):
            o["description"] = b["desc"]
        return o
    ld = itemlist_ld(h1, site.base + path, brands, dld)
    return path, title, desc, h1, lead, "\n".join(body), ld


# ── 동·읍·면 페이지
def dong_chips(site: Site, items, prefix: str, label="동네별로 보기", limit=24) -> str:
    """항목들을 동·읍·면별로 묶어 그 페이지로 가는 칩 목록을 만든다."""
    cnt = Counter()
    for it in items:
        nm = site.dong_of.get(id(it))
        if nm and nm in site.dongs:
            cnt[nm] += 1
    if not cnt:
        return ""
    li = []
    for nm, n in cnt.most_common(limit):
        li.append(f'<li><a href="{esc(prefix + site.dongs[nm]["slug"] + "/")}">{esc(nm)} {fmt(n)}</a></li>')
    if len(cnt) > limit:
        li.append(f'<li><a href="{esc(prefix)}">동·읍·면 전체 {fmt(len(cnt))}곳</a></li>')
    return f'<nav class="toc"><b>{esc(label)}</b><ul>{"".join(li)}</ul></nav>'


def dong_href_of(site: Site, it, prefix="../dong/") -> str:
    nm = site.dong_of.get(id(it))
    if nm and nm in site.dongs:
        return prefix + site.dongs[nm]["slug"] + "/"
    return ""


def dong_buckets(d) -> dict:
    places = d["places"]
    buk = {
        "clinic": [p for p in places if p.get("g") == "clinic"],
        "pharm": [p for p in places if p.get("g") == "pharm"],
        "mart": [p for p in places if str(p.get("g", "")).startswith("mart_")],
        "sports": [p for p in places if str(p.get("g", "")).startswith("fit_")],
        "park": [p for p in places if str(p.get("g", "")).startswith("park_")] + d["parks"],
    }
    known = set()
    for arr in buk.values():
        known.update(id(p) for p in arr)
    buk["etc"] = [p for p in places if id(p) not in known]
    return buk


def build_dong_index(site: Site):
    path = "guide/dong/"
    n = len(site.dongs)
    tot = sum(len(d["places"]) + len(d["parks"]) + len(d["trips"]) for d in site.dongs.values())
    title = f"{site.label} 동·읍·면별 생활정보 {fmt(n)}곳 — 병원·약국·마트·놀이터·버스 | {site.label} 생활정보"
    desc = (f"{site.label} {n}개 동·읍·면의 병원·약국·마트·편의점·놀이터·키즈카페·아이 나들이와 주변 버스 정류장을 "
            f"동네별로 나눠 정리했습니다. 사는 동네 이름을 누르면 이름·주소·전화·영업시간을 한 번에 볼 수 있습니다.")
    h1 = f"{site.label} 동·읍·면별 생활정보 ({fmt(n)}개 동네)"
    lead = (f"{site.label}을 동·읍·면 단위로 나눠, 그 동네에 있는 병의원·약국·마트·편의점·운동시설·놀이터·키즈카페와 "
            f"아이 나들이를 모았습니다. 수록 장소 {fmt(tot)}곳.")
    body = ['<h2>동·읍·면 목록</h2>',
            '<p class="note">수록이 많은 동네부터 적었습니다. 동네 이름을 누르면 그 동네 전체 목록으로 갑니다.</p>']
    rows = []
    for nm, d in site.dongs.items():
        b = dong_buckets(d)
        bits = []
        if b["clinic"] or b["pharm"]:
            bits.append(f"병의원·약국 {fmt(len(b['clinic']) + len(b['pharm']))}")
        if b["mart"]:
            bits.append(f"마트 {fmt(len(b['mart']))}")
        if b["sports"]:
            bits.append(f"운동 {fmt(len(b['sports']))}")
        if b["park"]:
            bits.append(f"놀이터·키즈 {fmt(len(b['park']))}")
        if d["trips"]:
            bits.append(f"나들이 {fmt(len(d['trips']))}")
        if d["stores"]:
            bits.append(f"할인매장 {fmt(len(d['stores']))}")
        rows.append(f'<a class="card" href="{esc(d["slug"] + "/")}"><b>{esc(nm)}</b>'
                    f'<span>{esc(" · ".join(bits))}</span></a>')
    body.append("\n".join(rows))
    ld = [
        breadcrumb_ld(site, [(f"{site.label} 생활정보", site.base), ("생활정보 가이드", site.base + "guide/"),
                             ("동·읍·면별 보기", site.base + path)]),
        {
            "@context": "https://schema.org",
            "@type": "CollectionPage",
            "name": h1,
            "url": site.base + path,
            "isPartOf": {"@type": "WebSite", "name": f"{site.label} 생활정보", "url": site.base},
            "hasPart": [{"@type": "WebPage", "name": nm, "url": site.base + f"guide/dong/{d['slug']}/"}
                        for nm, d in site.dongs.items()],
        },
    ]
    return path, title, desc, h1, lead, "\n".join(body), ld


DONG_KW = [("clinic", "병의원"), ("pharm", "약국"), ("mart", "마트"), ("park", "놀이터"),
           ("trips", "나들이"), ("sports", "운동시설"), ("stores", "할인매장")]


def build_dong_page(site: Site, nm: str):
    d = site.dongs[nm]
    slug = d["slug"]
    path = f"guide/dong/{slug}/"
    area = d.get("city") or re.sub(r"\s*시내권$", "", site.label)
    disp = nm if (not area or nm.startswith(area)) else f"{area} {nm}"
    b = dong_buckets(d)
    cnt = {"clinic": len(b["clinic"]), "pharm": len(b["pharm"]), "mart": len(b["mart"]),
           "park": len(b["park"]), "trips": len(d["trips"]), "sports": len(b["sports"]),
           "stores": len(d["stores"])}
    total = len(d["places"]) + len(d["parks"]) + len(d["trips"])
    kws = [kr for k, kr in DONG_KW if cnt.get(k)]
    kw_txt = "·".join(kws[:4]) if kws else "생활정보"
    title = f"{disp} 생활정보 — 병원·약국·마트·놀이터·버스 | {site.label} 생활정보"
    # 요약 문구 — 실제 수록 수만 쓴다
    bits = []
    if cnt["clinic"]:
        bits.append(f"병원·의원 {fmt(cnt['clinic'])}곳")
    if cnt["pharm"]:
        bits.append(f"약국 {fmt(cnt['pharm'])}곳")
    if cnt["mart"]:
        bits.append(f"마트·편의점 {fmt(cnt['mart'])}곳")
    if cnt["park"]:
        bits.append(f"놀이터·키즈카페 {fmt(cnt['park'])}곳")
    if cnt["sports"]:
        bits.append(f"운동시설 {fmt(cnt['sports'])}곳")
    if cnt["trips"]:
        bits.append(f"아이 나들이 {fmt(cnt['trips'])}곳")
    desc = (f"{disp} 문 여는 병원·약국, 마트·편의점, 놀이터·키즈카페, 주변 버스 정류장 정보를 한눈에. "
            + ", ".join(bits) + "의 이름·주소·전화·영업시간을 정리했습니다." if bits else
            f"{disp} 생활정보 — 병원·약국·마트·놀이터·버스 정보를 한눈에 정리했습니다.")
    if cnt["stores"]:
        desc += f" 이 동네에서 쓸 수 있는 할인·이벤트 매장 {fmt(cnt['stores'])}곳도 함께 적었습니다."
    h1 = f"{disp} {kw_txt} 총정리 ({fmt(total)}곳)"
    lead = (f"{disp}에 있는 " + ", ".join(bits) + "입니다. " if bits else f"{disp} 생활정보입니다. ")
    lead += f"자료 기준 {site.updated}." if site.updated else ""

    body = ['<ul class="sum">']
    row1 = []
    if cnt["clinic"] or cnt["pharm"]:
        row1.append(f'병의원·약국 <b>{fmt(cnt["clinic"] + cnt["pharm"])}곳</b>')
    if cnt["mart"]:
        row1.append(f'마트·편의 <b>{fmt(cnt["mart"])}곳</b>')
    if cnt["sports"]:
        row1.append(f'운동·체육 <b>{fmt(cnt["sports"])}곳</b>')
    if row1:
        body.append("<li>" + " · ".join(row1) + "</li>")
    row2 = []
    if cnt["park"]:
        row2.append(f'놀이터·키즈 <b>{fmt(cnt["park"])}곳</b>')
    if cnt["trips"]:
        row2.append(f'아이 나들이 <b>{fmt(cnt["trips"])}곳</b>')
    if cnt["stores"]:
        row2.append(f'할인 매장 <b>{fmt(cnt["stores"])}곳</b>')
    if row2:
        body.append("<li>" + " · ".join(row2) + "</li>")
    body.append("</ul>")

    # 이 동네 가이드 링크
    cat_links = [(site.tab_title(k), f"../../{k}/") for k in site.present()]
    if cat_links:
        body.append('<h2>이 동네 주제별 목록</h2>')
        body.append('<p class="links">' + "".join(
            f'<a href="{esc(h)}">{esc(l)} 전체</a>' for l, h in cat_links) + "</p>")
        body.append(f'<p class="note">위 링크는 {site.label} 전체 목록입니다. {nm} 항목은 아래에 모아 두었습니다.</p>')

    def section(title_txt, arr, kind="place"):
        if not arr:
            return
        body.append(f'<h2>{esc(title_txt)} <span class="n">{fmt(len(arr))}곳</span></h2>')
        body.append('<ul class="list">')
        for p in arr:
            body.append(place_li(p))
        body.append("</ul>")

    if b["clinic"] or b["pharm"]:
        body.append(f'<h2>병의원·약국 <span class="n">{fmt(len(b["clinic"]) + len(b["pharm"]))}곳</span></h2>')
        for gname, arr in by_sub(b["clinic"] + b["pharm"]).items():
            body.append(f'<h3>{esc(gname)} <span class="n">{fmt(len(arr))}곳</span></h3>')
            body.append('<ul class="list">')
            for p in arr:
                body.append(place_li(p))
            body.append("</ul>")
    if b["mart"]:
        body.append(f'<h2>마트·편의점 <span class="n">{fmt(len(b["mart"]))}곳</span></h2>')
        for gname, arr in by_g(b["mart"]).items():
            body.append(f'<h3>{esc(gname)} <span class="n">{fmt(len(arr))}곳</span></h3>')
            body.append('<ul class="list">')
            for p in arr:
                body.append(place_li(p))
            body.append("</ul>")
    if b["sports"]:
        body.append(f'<h2>운동·체육 시설 <span class="n">{fmt(len(b["sports"]))}곳</span></h2>')
        for gname, arr in by_g(b["sports"]).items():
            body.append(f'<h3>{esc(gname)} <span class="n">{fmt(len(arr))}곳</span></h3>')
            body.append('<ul class="list">')
            for p in arr:
                body.append(place_li(p))
            body.append("</ul>")
    if b["park"]:
        body.append(f'<h2>놀이터·키즈카페 <span class="n">{fmt(len(b["park"]))}곳</span></h2>')
        for gname, arr in by_g(b["park"]).items():
            body.append(f'<h3>{esc(gname)} <span class="n">{fmt(len(arr))}곳</span></h3>')
            body.append('<ul class="list">')
            for p in arr:
                body.append(place_li(p))
            body.append("</ul>")
    if b["etc"]:
        section("그 밖의 시설", b["etc"])
    if d["trips"]:
        body.append(f'<h2>{esc(nm)}에서 가까운 아이 나들이 <span class="n">{fmt(len(d["trips"]))}곳</span></h2>')
        body.append('<p class="note">지역 표기에 이 동네가 들어간 나들이 장소입니다. 요금·운영시간은 아이 나들이 목록에 있습니다.</p>')
        arr = sorted(d["trips"], key=lambda k: (k.get("min") if isinstance(k.get("min"), (int, float)) else 999, k.get("n") or ""))
        body.append('<ul class="list">')
        for k in arr:
            out = [f'<li>\n<p class="nm">{esc(k.get("n", ""))}</p>']
            kb = [x for x in (k.get("region"), k.get("age")) if x]
            if kb:
                out.append(f'<p class="meta">{esc(" · ".join(kb))}</p>')
            if isinstance(k.get("min"), (int, float)):
                out.append(f'<p class="hours">🚗 차로 약 {int(k["min"])}분</p>')
            if k.get("fee"):
                out.append(f'<p class="fee">💳 {esc(k["fee"])}</p>')
            if k.get("desc"):
                out.append(f'<p class="desc">{esc(k["desc"])}</p>')
            out.append("</li>")
            body.append("\n".join(out))
        body.append("</ul>")
    if d["stores"]:
        body.append(f'<h2>이 동네 할인·이벤트 매장 <span class="n">{fmt(len(d["stores"]))}곳</span></h2>')
        body.append('<p class="note">지점 이름·주소에 이 동네가 들어간 매장입니다. 조건은 할인·이벤트 목록의 브랜드 안내를 보세요.</p>')
        body.append('<ul class="list">')
        for br, st in d["stores"]:
            out = [f'<li>\n<p class="nm">{esc(st.get("n") or "")}</p>']
            out.append(f'<p class="meta">{esc(br.get("name") or "")}</p>')
            if st.get("addr"):
                out.append(f'<p class="addr">{esc(st["addr"])}</p>')
            if st.get("hours"):
                out.append(f'<p class="hours">🕒 {esc(st["hours"])}</p>')
            if st.get("tel"):
                tel = re.sub(r"[^0-9]", "", str(st["tel"]))
                out.append(f'<p class="tel">☎ <a href="tel:{tel}">{esc(st["tel"])}</a></p>')
            evs = [x for x in (br.get("events") or []) if isinstance(x, dict)]
            for ev in evs[:1]:
                if ev.get("t"):
                    out.append(f'<p class="desc">🎁 {esc(ev["t"])}{" · " + esc(ev["w"]) if ev.get("w") else ""}</p>')
            out.append("</li>")
            body.append("\n".join(out))
        body.append("</ul>")
        body.append(f'<p class="note"><a href="../../deal/">할인·이벤트 {fmt(site.tabs["deal"])}개 브랜드 전체 보기 →</a></p>')
    if d["events"]:
        body.append(f'<h2>이 동네 축제·공연 <span class="n">{fmt(len(d["events"]))}건</span></h2>')
        body.append('<ul class="list">')
        for e in d["events"][:10]:
            body.append(event_li(e))
        body.append("</ul>")
        body.append(f'<p class="note"><a href="../../event/">축제·공연·전시 {fmt(site.tabs["event"])}건 전체 보기 →</a></p>')

    # 다른 동네
    others = [(n2, dd) for n2, dd in site.dongs.items() if n2 != nm][:12]
    if others:
        body.append("<h2>이 지역 다른 동네</h2>")
        body.append('<nav class="toc"><b>동·읍·면별 보기</b><ul>' +
                    "".join(f'<li><a href="../{esc(dd["slug"])}/">{esc(n2)}</a></li>' for n2, dd in others) +
                    f'<li><a href="../">동·읍·면 전체 {fmt(len(site.dongs))}곳</a></li></ul></nav>')

    ld = [
        breadcrumb_ld(site, [(f"{site.label} 생활정보", site.base), ("생활정보 가이드", site.base + "guide/"),
                             ("동·읍·면별 보기", site.base + "guide/dong/"), (nm, site.base + path)]),
        {
            "@context": "https://schema.org",
            "@type": "CollectionPage",
            "name": h1,
            "url": site.base + path,
            "about": {"@type": "Place", "name": disp, "address": {"@type": "PostalAddress", "addressCountry": "KR"}},
            "isPartOf": {"@type": "WebSite", "name": f"{site.label} 생활정보", "url": site.base},
            "hasPart": [{"@type": "WebPage", "name": f"{nm} {site.tab_kr(k)}",
                          "url": site.base + f"guide/{k}/"} for k in site.present()],
        },
    ]
    return path, title, desc, h1, lead, "\n".join(body), ld


# ── 버스 페이지
def _table(headers, rows, cls=""):
    out = ['<div class="scrollwrap"><table>']
    out.append("<thead><tr>" + "".join(f"<th>{esc(h)}</th>" for h in headers) + "</tr></thead><tbody>")
    for r in rows:
        cells = []
        for v in r:
            cells.append(f'<td class="cell">{esc(v)}</td>' if v not in (None, "") else '<td class="cell">-</td>')
        out.append("<tr>" + "".join(cells) + "</tr>")
    out.append("</tbody></table></div>")
    return "\n".join(out)


def _routes_sections(bus):
    """사이트마다 다른 bus 자료 구조를 공통 섹션 목록으로 바꾼다."""
    secs = []  # (제목, 설명, html)
    if not isinstance(bus, dict):
        return secs

    def add_simple(title, rows, headers, note=""):
        if rows:
            secs.append((title, note, _table(headers, rows)))

    # A) city_to / city_back / medical / inter / seoul  (서산·논산 외 다수)
    for key, label in (("city_to", "시내버스 가는 편"), ("city_back", "시내버스 오는 편"), ("medical", "병원·터미널 방면")):
        arr = [x for x in (bus.get(key) or []) if isinstance(x, dict)]
        if arr:
            add_simple(label, [(x.get("t"), x.get("no"), x.get("via")) for x in arr],
                       ["출발 시각", "노선", "경유"])
    inter = bus.get("inter")
    if isinstance(inter, list):
        for r in inter:
            if not isinstance(r, dict):
                continue
            head = f"시외·고속 {r.get('name','')}"
            info = " · ".join([x for x in (r.get("ride"), r.get("fare"), r.get("dur"), r.get("book"), r.get("tel")) if x])
            html_bits = [f'<p class="note">{esc(info)}</p>' if info else ""]
            for dk in ("up", "down"):
                d = r.get(dk)
                if isinstance(d, dict) and d.get("cols") and d.get("rows"):
                    cols = d["cols"]
                    html_bits.append(f'<h3>{esc(d.get("label") or dk)} — {esc(" → ".join(cols))}</h3>')
                    html_bits.append(_table(cols, [list(map(lambda v: v if v != "" else "-", row)) for row in d["rows"]]))
            if r.get("note"):
                html_bits.append(f'<p class="note">{esc(r["note"])}</p>')
            secs.append((head, "", "\n".join(html_bits)))
    seoul = bus.get("seoul")
    if isinstance(seoul, dict) and seoul.get("fare"):
        rows = [[seoul.get("from_"), seoul.get("to"), seoul.get("first"), seoul.get("last"),
                 seoul.get("trips"), seoul.get("fare"), seoul.get("dur"), seoul.get("book")]]
        secs.append(("서울 방면 요약", "첫차·막차와 요금 요약입니다.",
                     _table(["출발", "도착", "첫차", "막차", "1일 운행", "요금", "소요", "예매"], rows)))

    # B) TERM_* + BUS (당진·내포)
    ti = bus.get("TERM_INFO")
    if isinstance(ti, dict) and ti.get("name"):
        info = " · ".join([x for x in (ti.get("addr"), ti.get("tel"), ti.get("date")) if x])
        secs.append(("터미널 안내", "", f'<p class="desc">{esc(ti["name"])} — {esc(info)}</p>'
                     + (f'<p class="links"><a href="{esc(ti["kakao"])}" target="_blank" rel="nofollow noopener">카카오맵</a></p>' if ti.get("kakao") else "")))
    tr = [x for x in (bus.get("TERM_ROUTES") or []) if isinstance(x, dict)]
    if tr:
        rows = []
        for r in tr:
            rows.append([r.get("dest"), r.get("kind"), r.get("fare"), r.get("dur"),
                         (" · ".join(r.get("times")) if isinstance(r.get("times"), list) else r.get("first")),
                         r.get("count") or (len(r["times"]) if isinstance(r.get("times"), list) else ""), r.get("note")])
        secs.append(("시외·고속 노선 시간표", "터미널에서 출발하는 노선별 시각입니다.",
                     _table(["행선지", "구분", "요금", "소요", "출발 시각", "횟수", "비고"], rows)))
    b = bus.get("BUS") if isinstance(bus.get("BUS"), dict) else {}
    sh = [x for x in (b.get("sunhwan") or []) if isinstance(x, dict)]
    if sh:
        rows = []
        for r in sh:
            rows.append([r.get("no"), r.get("name"), r.get("path"),
                         (" · ".join(r.get("times")) if isinstance(r.get("times"), list) else ""),
                         r.get("first"), r.get("last"), r.get("note")])
        secs.append(("시내버스 노선과 운행 시각", "", _table(["노선", "이름", "경유지", "운행 시각", "첫차", "막차", "비고"], rows)))
    stops = [x for x in (b.get("stops") or []) if isinstance(x, dict)]
    if stops:
        rows = [[s.get("n"), s.get("role"), s.get("addr")] for s in stops]
        secs.append(("주요 정류장·거점", "", _table(["정류장", "역할", "주소"], rows)))
    fares = b.get("fares") if isinstance(b.get("fares"), dict) else None
    if fares:
        bits = []
        for k, lab in (("adult_card", "성인 교통카드"), ("adult_cash", "성인 현금"),
                       ("teen_card", "청소년 카드"), ("teen_cash", "청소년 현금"),
                       ("child_card", "어린이 카드"), ("child_cash", "어린이 현금")):
            v = fares.get(k)
            if isinstance(v, (int, float)):
                bits.append(f"{lab} {fmt(v)}원")
        extra = [fares.get("transfer"), fares.get("cashless"), fares.get("src")]
        txt = " · ".join(bits)
        html = (f'<p class="desc">{esc(txt)}</p>' if txt else "") + "".join(
            f'<p class="note">{esc(x)}</p>' for x in extra if x)
        if html:
            secs.append(("요금·결제", "", html))
    for key, label in (("service_hours", "운행 시간대"), ("note", "안내")):
        v = b.get(key) or bus.get(key)
        if isinstance(v, str) and v.strip():
            secs.append((label if key == "service_hours" else "안내", "", f'<p class="desc">{esc(v)}</p>'))

    # C) 보령 (city_routes / term_routes / ferry / term_info)
    cr = [x for x in (bus.get("city_routes") or []) if isinstance(x, dict)]
    if cr:
        secs.append(("시내버스 노선", "", _table(
            ["노선", "출발", "주요 경유·도착", "첫차", "막차", "운행", "비고"],
            [[c.get("no"), c.get("from_"), c.get("to"), c.get("first"), c.get("last"), c.get("trips"), c.get("note")] for c in cr])))
    tr2 = [x for x in (bus.get("term_routes") or []) if isinstance(x, dict)]
    if tr2:
        secs.append(("시외·고속 노선", "", _table(
            ["행선지", "구분", "요금", "소요", "운행", "비고"],
            [[t.get("dest"), t.get("kind"), t.get("fare"), t.get("dur"), t.get("trip") or t.get("range"), t.get("note")] for t in tr2])))
    for key, label in (("term_info", "터미널 안내"), ("info", "터미널 안내")):
        v = bus.get(key)
        if isinstance(v, dict) and v.get("name"):
            info = " · ".join([x for x in (v.get("addr"), v.get("tel"), v.get("date")) if x])
            secs.append((label, "", f'<p class="desc">{esc(v["name"])} — {esc(info)}</p>'))
    ferry = bus.get("ferry")
    if isinstance(ferry, dict) and ferry.get("name"):
        info = " · ".join([x for x in (ferry.get("addr"), ferry.get("tel")) if x])
        html = f'<p class="desc">{esc(ferry["name"])} — {esc(info)}</p>'
        if ferry.get("note"):
            html += f'<p class="desc">{esc(ferry["note"])}</p>'
        if ferry.get("link"):
            html += f'<p class="links"><a href="{esc(ferry["link"])}" target="_blank" rel="nofollow noopener">여객선 안내</a></p>'
        secs.append(("여객선 터미널", "", html))

    # D) 군산 (city / term / info)
    gc = [x for x in (bus.get("city") or []) if isinstance(x, dict)]
    if gc:
        secs.append(("시내버스 노선", "", _table(
            ["노선", "기점", "경유", "종점", "배차"],
            [[c.get("no"), c.get("from"), c.get("via"), c.get("to"), c.get("head")] for c in gc])))
    gt = [x for x in (bus.get("term") or []) if isinstance(x, dict)]
    if gt:
        secs.append(("시외·고속 노선", "", _table(
            ["행선지", "구분", "요금", "소요", "비고"],
            [[t.get("dest"), t.get("kind"), t.get("fare"), t.get("dur"), t.get("note")] for t in gt])))

    # E) 논산·부여 (routes {지역: [...]} / hubs / fares / city_codes)
    routes = bus.get("routes")
    if isinstance(routes, dict):
        for region, arr in routes.items():
            arr = [x for x in (arr or []) if isinstance(x, dict)]
            if not arr:
                continue
            secs.append((f"{region} 시내버스 노선", "", _table(
                ["노선", "구분", "기점", "종점", "첫차", "막차"],
                [[r.get("no"), r.get("tp"), r.get("start"), r.get("end"), r.get("first"), r.get("last")] for r in arr])))
    cc = [x for x in (bus.get("city_codes") or []) if isinstance(x, dict)]
    if cc:
        secs.append(("시내버스 운영 정보", "", _table(
            ["지역", "도시코드", "노선", "정류장", "운영사"],
            [[c.get("city"), c.get("code"), c.get("routes"), c.get("stops"), c.get("operator")] for c in cc])))
    hubs = bus.get("hubs")
    if isinstance(hubs, dict):
        rows = []
        for region, hh in hubs.items():
            if isinstance(hh, dict):
                for name, arr in hh.items():
                    rows.append([region, name, len(arr) if isinstance(arr, list) else ""])
        if rows:
            secs.append(("정류장 거점", "지역별 주요 정류장(정류소 ID) 수입니다.", _table(["지역", "거점", "정류소"], rows)))
    fares2 = bus.get("fares")
    if isinstance(fares2, dict):
        rows = []
        for region, fv in fares2.items():
            if isinstance(fv, dict):
                rows.append([region, fv.get("adult_cash"), fv.get("adult_card"), fv.get("teen_card"), fv.get("child_card"), fv.get("transfer")])
            elif region == "src":
                pass
        if rows:
            secs.append(("요금", "", _table(["지역", "성인 현금", "성인 카드", "청소년 카드", "어린이 카드", "환승"], rows)))
    note = bus.get("note")
    if isinstance(note, str) and note.strip():
        secs.append(("안내", "", f'<p class="desc">{esc(note)}</p>'))
    return secs


def build_bus_page(site: Site, tabs: list):
    path = "guide/bus/"
    secs = _routes_sections(site.bus) + routes_json_sections(site.routes_json)
    title = f"{site.label} 버스 시간표 — 시내버스 실시간 도착·첫차 막차·시외버스 요금 | {site.label} 생활정보"
    desc = (f"{site.label} 시내버스 시간표와 실시간 도착, 첫차·막차, 시외·고속버스 행선지별 출발 시각과 요금을 정리했습니다. "
            f"버스 탈 때 바로 찾아볼 수 있게 표로 옮겼습니다.")
    h1 = f"{site.label} 버스노선표 — 시내버스·시외버스 시간표"
    lead = f"{site.label}에서 타는 시내버스 노선과 정류장, 시외·고속버스 시간표입니다. 노선·경유지·첫차·막차·요금을 표로 정리했습니다."
    body = []
    for t, note, html in secs:
        body.append(f"<h2>{esc(t)}</h2>")
        if note:
            body.append(f'<p class="note">{esc(note)}</p>')
        body.append(html)
    if not secs:
        body.append('<p class="note">이 사이트에는 버스 자료가 아직 없습니다.</p>')
    ld = breadcrumb_ld(site, [(f"{site.label} 생활정보", site.base),
                              ("생활정보 가이드", site.base + "guide/"),
                              ("버스노선표", site.base + path)])
    return path, title, desc, h1, lead, "\n".join(body), ld


# ────────────────────────────────────────────────────────── 저장·sitemap
def write_page(repo: Path, path: str, html_text: str, dry=False):
    d = repo / path
    if not dry:
        d.mkdir(parents=True, exist_ok=True)
        (d / "index.html").write_text(html_text, encoding="utf-8")
    return d / "index.html"


SITEMAP_HEAD = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
SITEMAP_TAIL = "</urlset>\n"


def update_sitemap(repo: Path, base: str, paths, lastmod: str, dry=False):
    sp = repo / "sitemap.xml"
    others = []
    if sp.is_file():
        txt = sp.read_text(encoding="utf-8")
        for m in re.finditer(r"<url>(.*?)</url>", txt, re.S):
            block = m.group(1)
            loc = re.search(r"<loc>(.*?)</loc>", block)
            if not loc:
                continue
            u = loc.group(1).strip()
            if "/guide/" in u:
                continue
            others.append((u, re.search(r"<lastmod>(.*?)</lastmod>", block)))
    if not any(u.rstrip("/") == base.rstrip("/") for u, _ in others):
        others.insert(0, (base, None))
    lines = [SITEMAP_HEAD]
    for u, lm in others:
        lines.append("  <url>\n")
        lines.append(f"    <loc>{u}</loc>\n")
        if lm:
            lines.append(f"    <lastmod>{lm.group(1)}</lastmod>\n")
        lines.append("  </url>\n")
    for p in paths:
        lines.append("  <url>\n")
        lines.append(f"    <loc>{base}{p}</loc>\n")
        if lastmod:
            lines.append(f"    <lastmod>{lastmod}</lastmod>\n")
        lines.append("  </url>\n")
    lines.append(SITEMAP_TAIL)
    if not dry:
        sp.write_text("".join(lines), encoding="utf-8")
    return sp


# ────────────────────────────────────────────────────────── 검증
def verify(repo: Path, paths) -> list:
    from html.parser import HTMLParser

    class Bal(HTMLParser):
        VOID = {"area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta",
                "param", "source", "track", "wbr"}
        def __init__(self):
            super().__init__(convert_charrefs=True)
            self.stack = []
            self.errs = []
        def handle_starttag(self, tag, attrs):
            if tag not in self.VOID:
                self.stack.append(tag)
        def handle_endtag(self, tag):
            if tag in self.VOID:
                return
            if self.stack and self.stack[-1] == tag:
                self.stack.pop()
            elif tag in self.stack:
                while self.stack and self.stack[-1] != tag:
                    self.errs.append("unclosed <%s>" % self.stack.pop())
                if self.stack:
                    self.stack.pop()
            else:
                self.errs.append("stray </%s>" % tag)

    out = []
    for p in paths:
        f = repo / p / "index.html"
        t = f.read_text(encoding="utf-8")
        body = re.sub(r"<script.*?</script>", " ", t, flags=re.S)
        body = re.sub(r"<style.*?</style>", " ", body, flags=re.S)
        text = re.sub(r"<[^>]+>", " ", body)
        text = re.sub(r"\s+", " ", text).strip()
        lds = re.findall(r'<script type="application/ld\+json">(.*?)</script>', t, re.S)
        ld_ok = 0
        for s in lds:
            try:
                json.loads(s.replace("<\\/", "</"))
                ld_ok += 1
            except Exception:
                pass
        bp = Bal()
        bp.feed(t)
        unbalanced = bp.errs + [f"unclosed <{x}>" for x in bp.stack]
        out.append({
            "path": "/" + p,
            "bytes": len(t.encode("utf-8")),
            "text_len": len(text),
            "h1": len(re.findall(r"<h1[ >]", t)),
            "ld": f"{ld_ok}/{len(lds)}",
            "ld_all": bool(lds) and ld_ok == len(lds),
            "links": len(re.findall(r'<a [^>]*href="[^"]+"', t)),
            "parents": len(re.findall(r'href="(?:\.\./)+["#]', t)),
            "tags_ok": not unbalanced,
            "tag_errors": unbalanced[:5],
            "title": (re.search(r"<title>(.*?)</title>", t, re.S) or [None, ""])[1].strip()[:80],
            "canonical": (re.search(r'rel="canonical" href="([^"]+)"', t) or [None, ""])[1],
        })
    return out


# ────────────────────────────────────────────────────────── 허브 모드
def counts_for(repo: Path) -> dict:
    data = load_data(repo)
    s = Site(repo)
    return s.tabs, s.info


def build_hub(repo: Path, sites_dir: Path | None = None, dry=False):
    regions_file = repo / "tools" / "guide_regions.json"
    if sites_dir:
        order = ["seosancity", "sungyeon", "dangjincity", "naepo", "yesan", "boryeong", "asan",
                 "cheonan", "nonsan-buyeo", "gongju", "sejong", "jeonju", "gunsan", "iksan",
                 "wanju", "jeongeup", "gimje"]
        if repo.name == "jeonbuk":
            want = ["jeonju", "gunsan", "iksan", "wanju", "jeongeup", "gimje"]
        else:
            want = order[:11]
        rows = []
        for r in want:
            d = sites_dir / r
            if not (d / "index.html").is_file():
                continue
            s = Site(d)
            rows.append({
                "repo": r,
                "name": s.label,
                "area": s.info["about"],
                "updated": s.updated,
                "counts": {k: v for k, v in s.tabs.items()},
                "tabs": s.present(),
            })
        if not dry:
            regions_file.parent.mkdir(parents=True, exist_ok=True)
            regions_file.write_text(json.dumps({"regions": rows}, ensure_ascii=False, indent=1), encoding="utf-8")
    regions = json.loads(regions_file.read_text(encoding="utf-8"))["regions"]
    src = (repo / "index.html").read_text(encoding="utf-8")
    m = re.search(r"<title>(.*?)</title>", src, re.S)
    label = re.sub(r"\s+", " ", m.group(1)).strip().split("|")[0].strip()
    base = f"https://today-local.com/{repo.name}/" if repo.name != "seosan-info.github.io" else "https://today-local.com/"
    path = "guide/"
    tot = Counter()
    for r in regions:
        for k, v in r["counts"].items():
            tot[k] += v or 0
    title = f"{label} 지역별 생활정보 가이드 — 병의원·약국 {fmt(tot['hospital'])}곳·나들이 {fmt(tot['trip'])}곳 | {label}"
    desc = (f"{label} {len(regions)}개 지역의 병의원·약국·마트·운동·놀이터·아이 나들이·축제·할인·버스 정보를 "
            f"지역별·주제별 목록으로 모았습니다. 지역을 고르면 그 동네 전체 목록으로 바로 갑니다.")
    h1 = f"{label} 지역별 생활정보 가이드"
    lead = (f"{len(regions)}개 지역의 생활정보를 한자리에 모았습니다. 지역 이름을 누르면 그 동네 병의원·약국·마트·나들이 목록으로, "
            f"표의 숫자를 누르면 해당 주제 목록으로 바로 갑니다.")
    body = ['<div class="scrollwrap"><table><thead><tr><th>지역</th>']
    for k, lbl, _ in TAB_DEF:
        body.append(f"<th>{esc(lbl.split(' ',1)[-1])}</th>")
    body.append("</tr></thead><tbody>")
    for r in regions:
        u = f"https://today-local.com/{r['repo']}/"
        body.append(f'<tr><td class="cell"><a href="{u}guide/"><b>{esc(r["name"])}</b></a></td>')
        for k, _, _ in TAB_DEF:
            v = r["counts"].get(k)
            if v:
                label_txt = "시간표" if k == "bus" else fmt(v)
                body.append(f'<td><a href="{u}guide/{k}/">{label_txt}</a></td>')
            else:
                body.append('<td class="cell">-</td>')
        body.append("</tr>")
    body.append("</tbody></table></div>")
    body.append('<h2>지역별로 보기</h2>')
    for r in regions:
        u = f"https://today-local.com/{r['repo']}/"
        cnts = " · ".join(
            f"{lbl.split(' ',1)[-1]} {fmt(r['counts'][k])}" for k, lbl, _ in TAB_DEF
            if r["counts"].get(k) and k != "bus"
        )
        area = (r.get("area") or "")[:140]
        body.append(f'<a class="card" href="{u}guide/"><b>{esc(r["name"])}</b>')
        body.append(f'<span>{esc(cnts)}</span>')
        if area:
            body.append(f'<span>{esc(area)}</span>')
        body.append('</a>')
    body.append('<h2>주제별로 보기</h2>')
    for k, lbl, kr in TAB_DEF:
        arr = [r for r in regions if r["counts"].get(k)]
        if not arr:
            continue
        body.append(f"<h3>{esc(lbl)} — {esc(kr)}</h3>")
        body.append('<p class="links">' + "".join(
            f'<a href="https://today-local.com/{r["repo"]}/guide/{k}/">{esc(r["name"])}</a>' for r in arr) + "</p>")
    ld = [
        breadcrumb_ld(None, [(label, base), ("지역별 가이드", base + path)]),
        {
            "@context": "https://schema.org",
            "@type": "CollectionPage",
            "name": h1,
            "url": base + path,
            "hasPart": [{"@type": "WebPage", "name": r["name"],
                         "url": f"https://today-local.com/{r['repo']}/guide/"} for r in regions],
        },
    ]
    fake = type("S", (), {})()
    fake.label = label
    fake.title = re.sub(r"\s+", " ", m.group(1)).strip()
    fake.base = base
    fake.updated = ""
    fake.tab_title = lambda k: dict((a, b) for a, b, _ in TAB_DEF)[k]
    foot = [(f"🏠 {label} 통합 허브", base)] + \
           [(r["name"], f"https://today-local.com/{r['repo']}/guide/") for r in regions[:12]]
    html_text = render_page(fake, path, title, desc, h1, lead, "\n".join(body), ld,
                            nav_items=(), foot_items=foot, back=base)
    write_page(repo, path, html_text, dry=dry)
    # sitemap-root.xml 에 허브 가이드 URL 추가
    sp = repo / "sitemap-root.xml" if (repo / "sitemap-root.xml").is_file() else repo / "sitemap.xml"
    if sp.is_file():
        txt = sp.read_text(encoding="utf-8")
        u = base + path
        if u not in txt and "<sitemapindex" not in txt:
            txt = txt.replace("</urlset>", f"  <url>\n    <loc>{u}</loc>\n" +
                              (f"    <lastmod>{regions[0].get('updated')}</lastmod>\n" if regions and regions[0].get("updated") else "") +
                              "  </url>\n</urlset>")
            if not dry:
                sp.write_text(txt, encoding="utf-8")
    return [path], title


# ────────────────────────────────────────────────────────── main
# ── CTR 3차 다듬기(2027-01-02) 시작 — guide/mart·kids·trip 검색 키워드 전면 배치 ──
#  · mart : 휴무일·영업시간·2·4주 일요일
#  · kids : 아이랑 실내 나들이·키즈카페
#  · trip : 실내 나들이·주말 가볼만한곳·키즈카페
#  수치는 모두 이 사이트의 실제 수록 자료(site.mart·site.park_all·site.kids)에서 센 값만 쓴다.
def _ctr3_label(site) -> str:
    L = re.sub(r"\s*심야약국.*$", "", (site.label or "")).strip()
    L = re.sub(r"\s*생활정보$", "", L).strip()
    return L or (site.label or "")


def _ctr3_mart_text(p) -> str:
    return " ".join(str(p.get(k) or "") for k in ("hours", "hours_note", "desc", "tags"))


def ctr3_meta(site, path, title, desc, lead):
    parts = [x for x in (path or "").split("/") if x]
    if len(parts) < 2 or parts[0] != "guide" or parts[1] not in ("mart", "kids", "trip"):
        return title, desc, lead
    if len(parts) > 2 and not parts[2].isdigit():
        return title, desc, lead   # 구·군별 하위 페이지(부산·대구 guide/mart/{gu}/)는 각자 제목 유지
    key = parts[1]
    L = _ctr3_label(site)
    mm = re.search(r"\s*·\s*\d+/\d+부", title or "") or re.search(r"\s*\(\d+/\d+쪽\)", title or "")
    mark = mm.group(0) if mm else ""
    if key == "mart":
        items = list(site.mart)
        if not items:
            return title, desc, lead
        n = len(items)
        gc = {}
        for p in items:
            g = str(p.get("g") or "")
            gc[g] = gc.get(g, 0) + 1
        big = gc.get("mart_big", 0)
        cvs = gc.get("mart_cvs", 0)
        small = gc.get("mart_small", 0)
        life = gc.get("mart_life", 0)
        market = gc.get("mart_market", 0)
        sun24 = 0
        for p in items:
            t = _ctr3_mart_text(p)
            if "일요일" in t and (("둘째" in t and "넷째" in t) or re.search(r"2\s*[·,]\s*4\s*주", t)):
                sun24 += 1
        kind = "대형마트·동네마트·편의점" if big else "동네마트·편의점"
        title = f"{L} {kind} 휴무일·영업시간 (2·4주 일요일){mark} | {fmt(n)}곳 총정리"
        cats = []
        if big:
            cats.append(f"대형마트·슈퍼 {fmt(big)}곳")
        if small:
            cats.append(f"동네마트 {fmt(small)}곳")
        if cvs:
            cats.append(f"편의점 {fmt(cvs)}곳")
        if life:
            cats.append(f"생활용품점 {fmt(life)}곳")
        if market:
            cats.append(f"전통시장 {fmt(market)}곳")
        cat_txt = ", ".join(cats)
        if sun24:
            desc = (f"{L} 마트·편의점 {fmt(n)}곳의 휴무일·영업시간을 한눈에 정리했습니다. "
                    f"2·4주 일요일(둘째·넷째 일요일) 휴무 안내가 있는 곳 {fmt(sun24)}곳 포함 — "
                    f"{cat_txt}의 전화·주소까지 확인하세요.")
        else:
            desc = (f"{L} 마트·편의점 {fmt(n)}곳의 휴무일·영업시간을 한눈에 정리했습니다. "
                    f"{cat_txt} 수록 — 2·4주 일요일 휴무 여부까지 방문 전 확인하세요.")
    elif key == "kids":
        items = list(site.park_all)
        if not items:
            return title, desc, lead
        n = len(items)
        gc = {}
        for p in items:
            g = str(p.get("g") or "")
            gc[g] = gc.get(g, 0) + 1
        n_kids = gc.get("park_kids", 0)
        n_play = gc.get("park_play", 0)
        n_season = gc.get("park_season", 0)
        if n_kids:
            title = f"{L} 아이랑 실내 나들이·키즈카페 추천 | {fmt(n)}곳 영업시간·위치{mark}"
            bits = [f"키즈카페·실내놀이터 {fmt(n_kids)}곳"]
            if n_play:
                bits.append(f"근린공원·놀이터 {fmt(n_play)}곳")
            if n_season:
                bits.append(f"계절 운영 {fmt(n_season)}곳")
            desc = (f"{L} 아이랑 실내 나들이·키즈카페 추천 {fmt(n)}곳 — " + ", ".join(bits) +
                    " 등 위치·영업시간·이용 정보를 한 페이지에 정리했습니다.")
        else:
            title = f"{L} 아이랑 실내 나들이·공원·놀이터 추천 | {fmt(n)}곳 영업시간·위치{mark}"
            desc = (f"{L} 근린공원·놀이터 {fmt(n_play)}곳 등 아이랑 갈 만한 곳 {fmt(n)}곳의 위치·운영시간을 정리했습니다. "
                    f"실내 나들이·키즈카페는 이 사이트에 아직 수록 전입니다.")
    else:
        items = list(site.kids)
        if not items:
            return title, desc, lead
        bands = [str(k.get("band") or "") for k in items]
        if "3h" in bands:
            rh = 3
        elif "2h" in bands:
            rh = 2
        else:
            rh = 1
        n = len(items)
        indoor = len([k for k in items if k.get("indoor") is True])
        free = len([k for k in items if "무료" in str(k.get("fee") or "")])
        title = f"{L} 실내 나들이·주말 가볼만한곳·키즈카페 | {rh}시간 내 {fmt(n)}곳{mark}"
        d = f"{L} 실내 나들이·주말 가볼만한곳·키즈카페 {fmt(n)}곳 (차로 {rh}시간 안). "
        bits = []
        if indoor:
            bits.append(f"실내 {fmt(indoor)}곳")
        if free:
            bits.append(f"무료 {fmt(free)}곳")
        if bits:
            d += ", ".join(bits) + " 포함. "
        btxt = []
        c1 = len([k for k in items if str(k.get("band")) == "1h"])
        c2 = len([k for k in items if str(k.get("band")) == "2h"])
        c3 = len([k for k in items if str(k.get("band")) == "3h"])
        if c1:
            btxt.append(f"1시간 이내 {fmt(c1)}곳")
        if c2:
            btxt.append(f"1~2시간 {fmt(c2)}곳")
        if c3:
            btxt.append(f"2~3시간 {fmt(c3)}곳")
        if btxt:
            d += ", ".join(btxt) + "을 권역별로 정리 — 운영시간·휴무일·요금을 확인하세요."
        desc = d
    return title, desc, lead


def ctr3_twitter(html_text, path, title, desc):
    parts = [x for x in (path or "").split("/") if x]
    if len(parts) < 2 or parts[0] != "guide" or parts[1] not in ("mart", "kids", "trip"):
        return html_text
    if len(parts) > 2 and not parts[2].isdigit():
        return html_text
    if 'name="twitter:title"' in html_text:
        return html_text
    add = ('\n<meta name="twitter:title" content="' + esc(title) + '">'
           '\n<meta name="twitter:description" content="' + esc(desc) + '">')
    anchor = '<meta name="twitter:card" content="summary">'
    if anchor in html_text:
        return html_text.replace(anchor, anchor + add, 1)
    if "</head>" in html_text:
        return html_text.replace("</head>", add.lstrip("\n") + "\n</head>", 1)
    return html_text
# ── CTR 3차 다듬기 끝 ──

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--repo", default=None)
    ap.add_argument("--hub", action="store_true")
    ap.add_argument("--sites-dir", default=None)
    ap.add_argument("--dry-run", action="store_true")
    ap.add_argument("--check", action="store_true")
    args = ap.parse_args()
    repo = Path(args.repo).resolve() if args.repo else Path(__file__).resolve().parent.parent
    if args.hub:
        paths, title = build_hub(repo, Path(args.sites_dir).resolve() if args.sites_dir else None, dry=args.dry_run)
        if args.check:
            for r in verify(repo, paths):
                print(r)
        print(f"[hub] {title} → {paths}")
        return
    site = Site(repo)
    tabs = site.present()
    built = []
    built.append(build_guide_home(site, tabs))
    if site.tabs["hospital"]:
        built.extend(build_places_page(site, tabs, "hospital"))
    if site.tabs["mart"]:
        built.extend(build_places_page(site, tabs, "mart"))
    if site.tabs["sports"]:
        built.extend(build_places_page(site, tabs, "sports"))
    if site.tabs["kids"]:
        built.append(build_kids_page(site, tabs))
    if site.tabs["trip"]:
        built.append(build_trip_page(site, tabs))
    if site.tabs["event"]:
        built.append(build_event_page(site, tabs))
    if site.tabs["deal"]:
        built.append(build_deal_page(site, tabs))
    if site.tabs["bus"]:
        built.append(build_bus_page(site, tabs))
    if site.dongs:
        built.append(build_dong_index(site))
        for nm in site.dongs:
            built.append(build_dong_page(site, nm))

    foot_items = [(f"🏠 {site.label} 생활정보", site.base), ("가이드 전체", site.base + "guide/")] + \
                 [(site.tab_title(k), site.base + f"guide/{k}/") for k in tabs]
    if site.dongs:
        foot_items.append((f"🏘️ 동·읍·면별 {len(site.dongs)}곳", site.base + "guide/dong/"))
    paths = []
    for path, title, desc, h1, lead, main, ld in built:
        title, desc, lead = ctr3_meta(site, path, title, desc, lead)
        depth = len([x for x in path.split("/") if x])
        back = "../" * depth
        up = "../" * (depth - 1)
        nav_items = []
        if path != "guide/":
            nav_items.append(("📋 가이드 전체", up))
            nav_items += [(site.tab_title(k), f"{up}{k}/") for k in tabs]
            if site.dongs:
                nav_items.append(("🏘️ 동·읍·면별", f"{up}dong/"))
        html_text = render_page(site, path, title, desc, h1, lead, main, ld,
                                nav_items=nav_items, foot_items=foot_items, back=back)
        html_text = ctr3_twitter(html_text, path, title, desc)
        write_page(repo, path, html_text, dry=args.dry_run)
        paths.append(path)
        show = path if not path.startswith("guide/dong/") or path == "guide/dong/" else None
        print(f"[write] {path:<16} {title}" if show else f"[write] {path:<16} (동·읍·면)")
    update_sitemap(repo, site.base, [p for p in paths if p not in SPLIT_SUBPATHS], site.updated, dry=args.dry_run)
    # 더 이상 만들지 않는 동·읍·면 페이지 정리(수록이 줄어 기준에 못 미치게 된 경우)
    dong_dir = repo / "guide" / "dong"
    if dong_dir.is_dir() and not args.dry_run:
        keep = {d["slug"] for d in site.dongs.values()}
        for sub in dong_dir.iterdir():
            if sub.is_dir() and sub.name not in keep:
                for f in sub.iterdir():
                    f.unlink()
                sub.rmdir()
    print(f"[sitemap] {repo/'sitemap.xml'} ← {len(paths)}개 guide URL (동·읍·면 {len(site.dongs)}곳 포함)")
    if args.check:
        res = verify(repo, paths)
        for r in res:
            print(r)
        bad = [r for r in res if (not r["tags_ok"]) or r["h1"] != 1 or (not r["ld_all"]) or r["text_len"] < 300]
        bad += [r for r in res if r["path"].count("/") >= 4 and r["parents"] < 2 and r not in bad]
        if bad:
            print(f"[check] 실패 {len(bad)}건: " + ", ".join(r["path"] for r in bad[:10]))
            sys.exit(1)
        print(f"[check] 통과 — 페이지 {len(res)}개(동·읍·면 {len(site.dongs)}곳 포함)")


if __name__ == "__main__":
    main()
