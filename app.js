/* 거제 생활정보 — 본문 스크립트 (2026-12-14 HTML 경량화: index.html 에서 분리)
   데이터는 ./data/*.json 에서 fetch 해 window.__SITE_DATA 로 들어온다. */
const ROUTE_NOS = ["10", "10-2", "10-3", "11", "11-2", "11-3", "12-1", "14", "14-1", "16", "16-1", "16-2", "16-3", "16-4", "16-5", "17", "17-1", "20", "20-1", "20-2", "22", "22-1", "23", "23-1", "24-1", "24-2", "25", "25-1", "25-2", "25-3", "30", "30-1", "30-2", "31", "31-1", "32", "32-1", "32-2", "33", "33-1", "33-2", "34", "35", "35-1", "36", "36-1", "36-2", "37", "37-2", "38", "39", "40", "40-1", "40-2", "40-3", "41", "41-1", "41-2", "42", "42-2", "43", "43-1", "50", "50-2", "51", "52", "53", "53-1", "54", "54-1", "55", "55-1", "58", "60", "60-1", "61", "61-1", "62", "63", "65", "67", "67-1", "70", "71", "71-1", "100", "100-1", "101", "102", "103", "104", "110", "111", "112", "113", "114", "116", "120", "120-1", "120-2", "130", "130-2", "131", "131-1", "132", "132-2", "132-3", "132-4", "132-5", "132-6", "132-7", "133", "134", "140", "141", "150", "151", "152", "152-1", "152-2", "300", "300-1", "301", "301-1", "310", "2000", "3000", "4000", "거제1", "거제1-1", "거제1-2", "거제1-3", "거제1-4", "거제1-5", "거제1-6", "거제2", "거제2-1", "거제2-2", "거제2-3", "거제2-4", "거제3", "거제3-1", "거제4", "거제4-1", "거제4-2", "거제5", "남부1", "남부2", "남부3", "남부4", "둔덕1", "둔덕2", "둔덕3", "통학1", "통학1-1", "통학2", "통학2-1", "통학2-2", "통학2-4", "통학3", "통학4", "통학5", "통학6", "통학7", "통학9", "통학9-1"];
/* ── 거제고속·시외버스터미널 출발 노선 (2026. 12. 12. 확인) ─────
   · 출발 시각은 코버스(고속)와 시외버스 통합예매·버스타고 운행정보를 대조해 정리한 참고값입니다.
     요일·계절에 따라 달라질 수 있습니다.
   · 실제 좌석·등급·요금은 예매 페이지에서 날짜와 시간을 골라 확인합니다. */
const TERM_INFO = {"name": "고현버스터미널(거제터미널) · 장승포시외버스터미널", "addr": "고현 경남 거제시 고현천로 10 · 장승포 경남 거제시 옥수로2길 10", "tel": "고현 1688-5003 · 장승포 1688-0078", "date": "2026. 12. 12. 확인"};
const TERM_ROUTES = [{"id": "gj-0", "dest": "부산서부(사상)", "kind": "시외", "fare": "9,000~10,800원", "dur": "약 1시간 20~25분", "times": [["06:10", ""], ["06:40", ""], ["07:10", ""], ["07:30", ""], ["08:00", ""], ["08:20", ""], ["08:40", ""], ["09:00", ""], ["09:20", ""], ["09:40", ""], ["10:00", ""], ["10:30", ""], ["10:50", ""], ["11:10", ""], ["11:30", ""], ["12:00", ""], ["12:30", ""], ["13:00", ""], ["13:30", ""], ["13:50", ""], ["14:10", ""], ["14:30", ""], ["14:50", ""], ["15:10", ""], ["15:30", ""], ["16:00", ""], ["16:20", ""], ["16:40", ""], ["17:00", ""], ["17:20", ""], ["17:40", ""], ["18:00", ""], ["18:20", ""], ["18:40", ""], ["19:00", ""], ["19:20", ""], ["19:40", ""], ["20:10", ""], ["20:30", ""], ["21:00", ""], ["22:10", ""]], "note": "고현 출발 · 하루 41회 · 약 1시간 20~25분 · 9,000원(22:10 심야 10,800원)", "book": "bustago", "srch": "부산서부사상버스터미널", "from": "고현"}, {"id": "gj-1", "dest": "서울남부", "kind": "시외", "fare": "40,700~52,900원", "dur": "약 4시간 20분", "times": [["05:00", ""], ["05:40", ""], ["06:30", ""], ["08:10", ""], ["09:50", ""], ["10:40", ""], ["12:20", ""], ["13:10", ""], ["14:00", ""], ["14:50", ""], ["15:40", ""], ["16:30", ""], ["17:20", ""], ["18:10", ""], ["19:00", ""], ["22:00", ""]], "note": "고현 출발 · 하루 16회 · 약 4시간 20분 · 우등 40,700원·주말프리 52,900원·22:00 심야우등 48,800원", "book": "bustago", "srch": "서울남부터미널", "from": "고현"}, {"id": "gj-2", "dest": "창원", "kind": "시외", "fare": "10,600원", "dur": "약 1시간 40분", "times": [["08:05", ""], ["10:05", ""], ["11:05", ""], ["13:05", ""], ["15:05", ""], ["16:05", ""], ["18:05", ""], ["20:05", ""]], "note": "고현 출발 · 하루 8회 · 약 1시간 40분 · 전편 일반 10,600원", "book": "bustago", "srch": "창원시외버스터미널", "from": "고현"}, {"id": "gj-3", "dest": "진해", "kind": "시외", "fare": "9,300원", "dur": "약 1시간 30분", "times": [["08:00", ""], ["13:00", ""], ["18:00", ""]], "note": "고현 출발 · 하루 3회 · 약 1시간 30분 · 9,300원", "book": "bustago", "srch": "진해시외버스터미널", "from": "고현"}, {"id": "gj-4", "dest": "마산남부", "kind": "시외", "fare": "13,000원", "dur": "약 2시간", "times": [["07:41", ""], ["12:06", ""], ["16:05", ""], ["17:22", ""], ["18:34", ""]], "note": "고현 출발 · 하루 5회 · 약 2시간 · 13,000원", "book": "bustago", "srch": "마산남부터미널", "from": "고현"}, {"id": "gj-5", "dest": "동대구", "kind": "시외", "fare": "22,400원", "dur": "약 2시간 10분", "times": [["06:40", ""], ["08:00", ""], ["15:00", ""], ["16:00", ""], ["19:20", ""], ["20:10", ""]], "note": "고현 출발 · 하루 6회 · 약 2시간 10분 · 전편 우등 22,400원", "book": "bustago", "srch": "동대구터미널", "from": "고현"}, {"id": "gj-6", "dest": "대전복합", "kind": "시외", "fare": "26,500원", "dur": "약 3시간 15~35분", "times": [["07:00", ""], ["09:05", ""], ["10:00", ""], ["11:10", ""], ["12:20", ""], ["13:30", ""], ["14:40", ""], ["15:50", ""], ["16:40", ""], ["18:20", ""], ["19:30", ""]], "note": "고현 출발 · 하루 11회 · 약 3시간 15~35분 · 전편 우등 26,500원", "book": "bustago", "srch": "대전복합터미널", "from": "고현"}, {"id": "gj-7", "dest": "인천공항2터미널", "kind": "공항", "fare": "55,100~66,100원", "dur": "약 6시간 10분", "times": [["00:10", ""], ["02:00", ""], ["04:30", ""], ["06:00", ""], ["07:30", ""], ["10:00", ""], ["11:30", ""], ["23:00", ""]], "note": "고현 출발 · 하루 8회 · 약 6시간 10분 · 일반 55,100원·심야일반 66,100원", "book": "bustago", "srch": "인천공항2터미널", "from": "고현"}, {"id": "gj-8", "dest": "안산", "kind": "시외", "fare": "43,800원", "dur": "약 5시간", "times": [["07:00", ""], ["09:10", ""], ["11:20", ""], ["13:40", ""], ["15:50", ""], ["18:10", ""]], "note": "고현 출발 · 하루 6회 · 약 5시간 · 전편 우등 43,800원", "book": "bustago", "srch": "안산터미널", "from": "고현"}, {"id": "gj-9", "dest": "인천", "kind": "시외", "fare": "44,600원", "dur": "약 5시간 30분", "times": [["09:40", ""], ["12:10", ""], ["15:05", ""], ["18:45", ""]], "note": "고현 출발 · 하루 4회 · 약 5시간 30분 · 전편 우등 44,600원", "book": "bustago", "srch": "인천터미널", "from": "고현"}, {"id": "gj-10", "dest": "동서울", "kind": "시외", "fare": "43,500원", "dur": "약 4시간 45분", "times": [["10:20", ""], ["14:20", ""], ["16:15", ""], ["18:20", ""]], "note": "고현 출발 · 하루 4회 · 약 4시간 45분 · 전편 우등 43,500원", "book": "bustago", "srch": "동서울터미널", "from": "고현"}, {"id": "gj-11", "dest": "김해", "kind": "시외", "fare": "11,300원", "dur": "약 1시간 20분", "times": [["06:40", ""], ["11:20", ""], ["16:20", ""]], "note": "고현 출발 · 하루 3회 · 약 1시간 20분 · 전편 우등 11,300원", "book": "bustago", "srch": "김해시외버스터미널", "from": "고현"}, {"id": "gj-12", "dest": "구미", "kind": "시외", "fare": "28,300원", "dur": "약 3시간 10분", "times": [["09:20", ""], ["13:00", ""], ["18:30", ""]], "note": "고현 출발 · 하루 3회 · 약 3시간 10분 · 전편 우등 28,300원", "book": "bustago", "srch": "구미터미널", "from": "고현"}, {"id": "gj-13", "dest": "청주", "kind": "시외", "fare": "35,100원", "dur": "약 4시간 30분", "times": [["10:30", ""], ["14:30", ""], ["17:00", ""]], "note": "고현 출발 · 하루 3회 · 약 4시간 30분 · 전편 우등 35,100원", "book": "bustago", "srch": "청주시외버스터미널", "from": "고현"}, {"id": "gj-14", "dest": "충주", "kind": "시외", "fare": "42,300원", "dur": "약 4시간 30분", "times": [["11:00", ""], ["12:00", ""], ["14:00", ""], ["17:00", ""]], "note": "고현 출발 · 하루 4회 · 약 4시간 30분 · 전편 우등 42,300원", "book": "bustago", "srch": "충주터미널", "from": "고현"}, {"id": "gj-15", "dest": "성남", "kind": "시외", "fare": "39,900원", "dur": "약 4시간 20분", "times": [["07:40", ""], ["11:50", ""]], "note": "고현 출발 · 하루 2회 · 약 4시간 20분 · 전편 우등 39,900원", "book": "bustago", "srch": "성남종합버스터미널", "from": "고현"}, {"id": "gj-16", "dest": "평택", "kind": "시외", "fare": "40,200원", "dur": "약 4시간 40분", "times": [["10:10", ""], ["17:30", ""]], "note": "고현 출발 · 하루 2회 · 약 4시간 40분 · 전편 우등 40,200원", "book": "bustago", "srch": "평택시외버스터미널", "from": "고현"}, {"id": "gj-17", "dest": "부산서부(사상)", "kind": "시외", "fare": "9,700~11,600원", "dur": "약 1시간 20~50분", "times": [["06:00", ""], ["07:30", ""], ["08:30", ""], ["09:30", ""], ["10:30", ""], ["11:30", ""], ["12:00", ""], ["13:00", ""], ["13:30", ""], ["14:00", ""], ["15:00", ""], ["15:30", ""], ["16:30", ""], ["17:40", ""], ["18:40", ""], ["19:30", ""], ["20:10", ""], ["22:10", ""]], "note": "장승포 출발 · 하루 18회 · 약 1시간 20~50분 · 9,700원(22:10 11,600원)", "book": "bustago", "srch": "부산서부사상버스터미널", "from": "장승포"}, {"id": "gj-18", "dest": "진주", "kind": "시외", "fare": "11,500원", "dur": "약 1시간 45분", "times": [["07:00", ""], ["08:20", ""], ["09:40", ""], ["11:10", ""], ["12:40", ""], ["14:10", ""], ["15:40", ""], ["17:10", ""], ["18:30", ""], ["20:00", ""]], "note": "장승포 출발 · 하루 10회 · 약 1시간 45분 · 11,500원", "book": "bustago", "srch": "진주시외버스터미널", "from": "장승포"}, {"id": "gj-19", "dest": "서울남부", "kind": "시외", "fare": "43,600~52,900원", "dur": "약 4시간 50분~5시간 25분", "times": [["06:40", ""], ["08:20", ""], ["10:50", ""], ["21:10", ""]], "note": "장승포 출발 · 하루 4회 · 약 4시간 50분~5시간 25분 · 43,600~52,900원", "book": "bustago", "srch": "서울남부터미널", "from": "장승포"}, {"id": "gj-20", "dest": "김해공항", "kind": "공항", "fare": "9,400원", "dur": "약 1시간 30분", "times": [["11:30", ""], ["13:30", ""], ["15:30", ""]], "note": "장승포 출발 · 하루 3회 · 약 1시간 30분 · 9,400원", "book": "bustago", "srch": "김해공항정류소", "from": "장승포"}, {"id": "gj-21", "dest": "광주(유스퀘어)", "kind": "시외", "fare": "30,300원", "dur": "약 3시간 50분", "times": [["12:10", ""], ["18:10", ""]], "note": "장승포 출발 · 하루 2회 · 약 3시간 50분 · 30,300원", "book": "bustago", "srch": "광주유스퀘어", "from": "장승포"}, {"id": "gj-22", "dest": "용인", "kind": "시외", "fare": "40,400원", "dur": "약 5시간", "times": [["16:00", ""]], "note": "장승포 출발 · 하루 1회 · 약 5시간 · 40,400원", "book": "bustago", "srch": "용인공영버스터미널", "from": "장승포"}, {"id": "gj-23", "dest": "신갈(용인)", "kind": "시외", "fare": "39,100원", "dur": "약 4시간 40분", "times": [["16:00", ""]], "note": "장승포 출발 · 하루 1회 · 약 4시간 40분 · 39,100원", "book": "bustago", "srch": "신갈고속시외버스정류소", "from": "장승포"}, {"id": "gj-24", "dest": "기흥역", "kind": "시외", "fare": "39,100원", "dur": "약 4시간 50분", "times": [["16:00", ""]], "note": "장승포 출발 · 하루 1회 · 약 4시간 50분 · 39,100원", "book": "bustago", "srch": "용인기흥역시외버스정류소", "from": "장승포"}, {"id": "gj-25", "dest": "고성", "kind": "시외", "fare": "확인 안내", "dur": "약 1시간 25분", "times": [["10:50", ""], ["21:10", ""]], "note": "장승포 출발 · 하루 2회 · 약 1시간 25분 · 요금은 예매처 확인", "book": "bustago", "srch": "고성여객자동차터미널", "from": "장승포"}, {"id": "gj-26", "dest": "통영", "kind": "시외", "fare": "확인 안내", "dur": "약 1시간", "times": [["10:50", ""], ["21:10", ""]], "note": "장승포 출발 · 하루 2회 · 약 1시간 · 요금은 예매처 확인", "book": "bustago", "srch": "통영종합버스터미널", "from": "장승포"}, {"id": "gj-27", "dest": "사천", "kind": "시외", "fare": "확인 안내", "dur": "약 1시간 55분", "times": [["21:10", ""]], "note": "장승포 출발 · 하루 1회 · 약 1시간 55분 · 요금은 예매처 확인", "book": "bustago", "srch": "사천시외버스터미널", "from": "장승포"}, {"id": "gj-28", "dest": "거제(고현)", "kind": "시외", "fare": "2,900원", "dur": "약 29분", "times": [["06:40", ""], ["09:10", ""], ["12:10", ""], ["16:10", ""], ["21:10", ""]], "note": "장승포 출발 · 하루 5회 · 약 29분 · 2,900원", "book": "bustago", "srch": "고현버스터미널", "from": "장승포"}];
const TERM_BOOK = {
  kobus: 'https://www.kobus.co.kr/mrs/rotinf.do',
  bustago: 'https://www.bustago.or.kr/newweb/kr/ticket/ticket.do'
};
const TERM_BANDS = [['am','오전 (~12시)'],['pm','오후 (12~18시)'],['ev','저녁 (18시~)']];
const TERM_KINDS = [['고속','고속'],['시외','시외'],['공항','공항']];
const TERM_ST = { q:'', band:'all', kind:'all' };
const termBandOf = t => { const h = parseInt(String(t).slice(0, 2), 10); return h < 12 ? 'am' : (h < 18 ? 'pm' : 'ev'); };
const termBandLabel = k => (TERM_BANDS.filter(b => b[0] === k)[0] || ['', ''])[1];
const termEsc = s => String(s == null ? '' : s).replace(/[&<>"]/g, m => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;' }[m]));
const DATA = window.__SITE_DATA;


const PLACES = DATA.places, KIDS = DATA.kids, PARKS = DATA.parks;
/* 오늘(KST) 자정 — 종료일이 오늘보다 이전인 지난 행사는 목록에서 뺀다. */
const EV_TODAY = (function(){ const d = new Date(Date.now() + 9 * 3600 * 1000); return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()); })();
const EVENTS = DATA.events.filter(e => !(evEndKey(e) < EV_TODAY));
const DEALS = DATA.deals.brands;
const DEAL_AREA = '거제시';   /* 여러 지점 브랜드의 지도 전체 검색 기준 지역 */
const ALL = PLACES.concat(KIDS, PARKS);
/* 이번 달(KST) — 월 칩·그룹은 이번 달 이후만 세운다(지난달 칩이 남지 않게) */
const CUR_YM = (() => {
  const n = new Date(Date.now() + 9 * 3600e3);
  return n.getUTCFullYear() + '-' + String(n.getUTCMonth() + 1).padStart(2, '0');
})();
const MONTHS = (() => {
  const set = new Set(((DATA.meta && DATA.meta.months) || []).filter(m => /^\d{4}-\d{2}$/.test(m) && m >= CUR_YM));
  set.add(CUR_YM);
  return Array.from(set).sort();
})();
/* 'YYYY-MM' -> '12월' · '2026년 12월' — 어떤 달이 내려와도 undefined가 뜨지 않게 계산한다 */
function ymLabel(ym){
  const m = /^(\d{4})-(\d{1,2})$/.exec(String(ym == null ? '' : ym));
  return m ? (parseInt(m[2], 10) + '월') : String(ym == null ? '' : ym);
}
function ymFull(ym){
  const m = /^(\d{4})-(\d{1,2})$/.exec(String(ym == null ? '' : ym));
  return m ? (m[1] + '년 ' + parseInt(m[2], 10) + '월') : String(ym == null ? '' : ym);
}
/* 행사가 걸친 달 — 시작이 이번 달 이전인 장기 전시·행사는 이번 달로 귀속하고, 이미 끝난 행사는 빈 배열 */
function evMonthsOf(e){
  const raw = (e.months || []).filter(m => /^\d{4}-\d{2}$/.test(m)).sort();
  if (!raw.length || raw[raw.length - 1] < CUR_YM) return [];
  const out = [];
  raw.forEach(m => {
    const v = m < CUR_YM ? CUR_YM : m;
    if (out.indexOf(v) < 0) out.push(v);
  });
  return out;
}
const MONTH_LABEL = {}; MONTHS.forEach(m => { MONTH_LABEL[m] = ymLabel(m); });
const MONTH_FULL  = {}; MONTHS.forEach(m => { MONTH_FULL[m] = ymFull(m); });

/* 🎁 내주변할인 업종 색 */
const DEAL_CAT = {
  beauty:{ c:'#8a3f6b', tint:'#f6eaf1' },
  cafe:{ c:'#8a5a2f', tint:'#f8efe4' },
  chicken:{ c:'#a9512b', tint:'#fbece4' },
  mart:{ c:'#4a6b3f', tint:'#edf3e8' }
};

const ICONS = {
  waste:'<path d="M4.6 7h14.8"/><path d="M9.6 7V4.6h4.8V7"/><path d="M6.4 7l1 12.4a1.6 1.6 0 0 0 1.6 1.5h6a1.6 1.6 0 0 0 1.6-1.5L17.6 7"/><path d="M10 11v5.6"/><path d="M14 11v5.6"/>',
  all:'<rect x="3.2" y="3.2" width="7.2" height="7.2" rx="2.2"/><rect x="13.6" y="3.2" width="7.2" height="7.2" rx="2.2"/><rect x="3.2" y="13.6" width="7.2" height="7.2" rx="2.2"/><rect x="13.6" y="13.6" width="7.2" height="7.2" rx="2.2"/>',
  korean:'<path d="M4 11.2h16a8 8 0 0 1-8 7.6 8 8 0 0 1-8-7.6Z"/><path d="M2.8 11.2h18.4"/><path d="M9.2 7.6c0-1.1.9-1.6.9-2.6"/><path d="M13.4 7.6c0-1.1.9-1.6.9-2.6"/>',
  western:'<path d="M7.2 3.4v6.2a2.4 2.4 0 0 0 4.8 0V3.4"/><path d="M9.6 9.6v11"/><path d="M17.4 3.2c-1.5 1.4-2.2 3.4-2.2 5.4 0 1.4.9 2.4 2.2 2.4v9.6"/>',
  chinese:'<path d="M3.8 11.4h16.4a8.2 8.2 0 0 1-8.2 7.4 8.2 8.2 0 0 1-8.2-7.4Z"/><path d="M7 9.2 8.6 4"/><path d="m12.2 9.2 1.2-5.4"/><path d="m17.4 9.2 1.6-5.2"/>',
  medical:'<rect x="3.4" y="3.4" width="17.2" height="17.2" rx="5.2"/><path d="M12 8v8"/><path d="M8 12h8"/>',
  franchise:'<path d="M4.6 8h10.2v5.6a5 5 0 0 1-5 5h-.2a5 5 0 0 1-5-5V8Z"/><path d="M14.8 9.2h1.8a2.6 2.6 0 0 1 0 5.2h-1.8"/><path d="M4 21.2h12.6"/>',
  fitness:'<path d="M6.6 7.6v8.8"/><path d="M17.4 7.6v8.8"/><path d="M3.6 10v4"/><path d="M20.4 10v4"/><path d="M6.6 12h10.8"/>',
  kids:'<path d="M12 3.4 6.4 12h3.1l-3.1 4.9h11.2L14.5 12h3.1L12 3.4Z"/><path d="M12 16.9v3.7"/>',
  park:'<path d="M12 3.4a5.4 5.4 0 0 1 5.4 5.4c0 2.6-1.8 4.7-4.2 5.3v5.9"/><path d="M8.6 20.2h6.8"/><path d="M12 14.1a5.4 5.4 0 0 1-5.4-5.3"/><path d="M7.4 12.4 5.6 14.2"/><path d="M16.6 12.4l1.8 1.8"/>',
  ev:'<rect x="3.4" y="5" width="17.2" height="15.6" rx="3.2"/><path d="M7.8 3.2v3.4"/><path d="M16.2 3.2v3.4"/><path d="M3.4 9.4h17.2"/><path d="M8.6 13.4h2"/><path d="M13.4 13.4h2"/><path d="M8.6 17h2"/><path d="M13.4 17h2"/>',
  star:'<path d="m12 4 2.4 4.9 5.4.8-3.9 3.8.9 5.4-4.8-2.5-4.8 2.5.9-5.4L4.2 9.7l5.4-.8Z"/>',
  fire:'<path d="M12 2.6c3.2 3.4 5.6 5.6 5.6 9.2A5.6 5.6 0 0 1 12 17.4a5.6 5.6 0 0 1-5.6-5.6c0-2 .8-3.4 2.2-4.7.2 1.4.8 2.3 1.7 2.7-.5-2.4.1-4.6 1.7-7.2Z"/><path d="M12 21.4c-2.1 0-3.8-1.5-3.8-3.5 0-1.3.6-2.3 1.6-3.3.2.9.5 1.5 1.1 1.9.2-1.5.7-2.5 1.1-3 1.6 1.7 3.8 2.6 3.8 4.4 0 2-1.7 3.5-3.8 3.5Z"/>',
  burger:'<path d="M4.4 8.8c0-2.5 3.4-4.4 7.6-4.4s7.6 1.9 7.6 4.4"/><path d="M4.4 11.5h15.2"/><path d="M4.4 14.2h15.2"/><path d="M5.8 16.8c1.3 1.3 3.6 2 6.2 2s4.9-.7 6.2-2"/>',
  mart:'<path d="M4 9.4h16l-1.4 9.2a2 2 0 0 1-2 1.7H7.4a2 2 0 0 1-2-1.7L4 9.4Z"/><path d="m8.4 9.4 2-5.6"/><path d="m15.6 9.4-2-5.6"/><path d="M9.8 13.2v3.4"/><path d="M14.2 13.2v3.4"/>',
  pill:'<rect x="2.9" y="9.1" width="18.2" height="5.8" rx="2.9"/><path d="M12 9.1v5.8"/>',
  building:'<path d="M4 20.6h16"/><path d="M6.4 20.6V9.2L12 5.8l5.6 3.4v11.4"/><path d="M10.2 20.6v-5.2h3.6v5.2"/>',
  golf:'<path d="M7.6 21V4.2"/><path d="M7.6 4.8 16.4 8l-8.8 3.2Z"/><path d="M4.8 21h5.6"/>',
  pin:'<path d="M12 21.2s6.9-6 6.9-10.9a6.9 6.9 0 1 0-13.8 0C5.1 15.2 12 21.2 12 21.2Z"/><circle cx="12" cy="10" r="2.5"/>',
  clock:'<circle cx="12" cy="12" r="8.4"/><path d="M12 7.4V12l3 1.8"/>',
  phone:'<path d="M6.3 3.6h2.6l1.5 3.8-2 1.4a11.4 11.4 0 0 0 5.9 5.9l1.4-2 3.8 1.5v2.6a2.1 2.1 0 0 1-2.3 2.1A15.9 15.9 0 0 1 4.2 5.9a2.1 2.1 0 0 1 2.1-2.3Z"/>',
  car:'<path d="M3.6 15.4v-2.9l1.8-4.4h13.2l1.8 4.4v2.9"/><rect x="2.4" y="15.2" width="19.2" height="3.4" rx="1.2"/><circle cx="6.6" cy="18.9" r="1.2"/><circle cx="17.4" cy="18.9" r="1.2"/>',
  info:'<circle cx="12" cy="12" r="8.6"/><path d="M12 11v5.4"/><path d="M12 7.8v.1"/>',
  filter:'<path d="M4 6.4h16"/><path d="M7 12h10"/><path d="M10 17.6h4"/>',
  none:'<circle cx="11" cy="11" r="6.8"/><path d="m16 16 4.4 4.4"/><path d="M8.6 11h4.8"/>',
  link:'<path d="M10.4 13.6a3.6 3.6 0 0 1 0-5.1l2.1-2.1a3.6 3.6 0 0 1 5.1 5.1l-1 1"/><path d="M13.6 10.4a3.6 3.6 0 0 1 0 5.1l-2.1 2.1a3.6 3.6 0 0 1-5.1-5.1l1-1"/>',
  bus:'<rect x="3.4" y="4.6" width="17.2" height="12.6" rx="2.2"/><path d="M3.4 11.4h17.2"/><path d="M7 20.2v-3"/><path d="M17 20.2v-3"/><circle cx="7.9" cy="14.6" r=".9"/><circle cx="16.1" cy="14.6" r=".9"/>',
  gift:'<rect x="3.2" y="8.6" width="17.6" height="4" rx="1.4"/><path d="M4.6 12.6v7.2a1.6 1.6 0 0 0 1.6 1.6h11.6a1.6 1.6 0 0 0 1.6-1.6v-7.2"/><path d="M12 8.6v12.8"/><path d="M12 8.6C12 6 10.6 3.6 8.6 3.6A2.3 2.3 0 0 0 8.6 8.2c1.6.4 3.4.4 3.4.4Z"/><path d="M12 8.6c0-2.6 1.4-5 3.4-5a2.3 2.3 0 0 1 0 4.6c-1.6.4-3.4.4-3.4.4Z"/>',
  cvs:'<rect x="4" y="3.4" width="16" height="17.2" rx="2.4"/><path d="M4 8.6h16"/><path d="M8 13.2h3.2"/><path d="M8 16.6h8"/><path d="M15.4 12.4v2"/>',
  beauty:'<path d="M9.4 9.4h5.2l1.2 10.2a1.6 1.6 0 0 1-1.6 1.8h-4.4a1.6 1.6 0 0 1-1.6-1.8L9.4 9.4Z"/><path d="M10.6 9.4V5.6h2.8v3.8"/><path d="M10.2 3.2h3.6"/><path d="M10.4 14.4h3.2"/>',
  cafe:'<path d="M5.4 8.4h10.2v5.2a4.6 4.6 0 0 1-4.6 4.6h-1A4.6 4.6 0 0 1 5.4 13.6V8.4Z"/><path d="M15.6 9.6h1.6a2.4 2.4 0 0 1 0 4.8h-1.6"/><path d="M4.6 20.8h12.4"/>',
  bakery:'<path d="M4.2 14.6c0-3.4 3.5-6.2 7.8-6.2s7.8 2.8 7.8 6.2c0 2.1-1.7 3.8-3.8 3.8H8c-2.1 0-3.8-1.7-3.8-3.8Z"/><path d="M9 8.8 8 4.4"/><path d="m14.4 8.8 1.6-4.2"/>',
  dessert:'<path d="M5.4 11.4h13.2l-1.6 8.2a1.6 1.6 0 0 1-1.6 1.2H8.6a1.6 1.6 0 0 1-1.6-1.2L5.4 11.4Z"/><path d="M5.4 11.4a6.6 6.6 0 0 1 13.2 0"/><path d="M12 5.4V3.2"/><circle cx="12" cy="2.6" r=".8"/>',
  snack:'<path d="M4.6 9.8h14.8l-1 9.4a1.8 1.8 0 0 1-1.8 1.6H7.4a1.8 1.8 0 0 1-1.8-1.6l-1-9.4Z"/><path d="M3.6 9.8 8 4.6h8l4.4 5.2"/><path d="M9.8 13.2h4.4"/>',
  burger:'<path d="M4.4 8.8c0-2.5 3.4-4.4 7.6-4.4s7.6 1.9 7.6 4.4"/><path d="M4.4 11.5h15.2"/><path d="M4.4 14.2h15.2"/><path d="M5.8 16.8c1.3 1.3 3.6 2 6.2 2s4.9-.7 6.2-2"/>',
  chicken:'<path d="M15.6 4.4a4.2 4.2 0 0 0-4.2 6.2l-5.6 5.6a2.2 2.2 0 0 0 3.1 3.1l5.6-5.6a4.2 4.2 0 0 0 4.2-6.2l-2.4 2.4-2.5-.6-.6-2.5 2.4-2.4Z"/>',
  pizza:'<path d="M12 21.2 4.4 6.2A16.4 16.4 0 0 1 12 4a16.4 16.4 0 0 1 7.6 2.2L12 21.2Z"/><circle cx="10.2" cy="10.4" r="1.1"/><circle cx="14.2" cy="12.8" r="1.1"/><circle cx="11.4" cy="15.6" r="1.1"/>',
};

/* 1단 탭 */
const TIERS = [
  { id:'clinic',  label:'🏥 병의원·약국',  sm:'🏥 병의원·약국',   icon:'medical', cat:'clinic', cats:['clinic','pharm'],
    subs:[['night','🌙 야간진료'],['holiday','🗓 일·공휴일 진료'],['소아청소년과','소아청소년과'],['내과·가정의학과','내과·가정의학과'],['이비인후과','이비인후과'],
          ['정형외과·외과','정형외과·외과'],['산부인과','산부인과'],
          ['피부과|비뇨의학과','피부과·비뇨기과'],['신경과|신경외과','신경과·신경외과'],
          ['일반의원','일반의원'],['치과','치과'],['한의원·한방','한의원·한방'],
          ['안과|정신건강의학과|재활의학과|성형외과','안과·기타'],
          ['종합병원·응급','종합병원·응급'],['병원·요양병원','병원·요양병원'],['보건소·보건지소','보건소·보건지소'],['약국','약국']] },
  { id:'mart',    label:'🛒 마트·편의',    sm:'🛒 마트·편의',   icon:'mart', cat:'mart',
    subs:[['대형마트·슈퍼','대형마트·슈퍼'],['전통시장','전통시장'],['동네마트·식자재','동네마트·식자재'],['편의점','편의점'],['생활·편의','생활·편의']] },
  { id:'waste',   label:'🗑️ 쓰레기·폐기물', sm:'🗑️ 쓰레기·폐기물', icon:'waste', cat:'waste', subs:[] },
  { id:'park',    label:'🛝 놀이터·키즈',  sm:'🛝 놀이터·키즈', icon:'park', cat:'park',
    subs:[['근린공원·놀이터','근린공원·놀이터'],['키즈카페','키즈카페']] },
  { id:'kids',    label:'🚗 나들이',       sm:'🚗 나들이', icon:'kids', cat:'kids',
    subs:[['1h','1시간 내'],['2h','1~2시간 내'],['3h','2~3시간']] },
  { id:'events',  label:'🎉 축제·공연',    sm:'🎉 축제·공연',   icon:'ev', cat:'events', subs:[] },
  { id:'deal',    label:'🎁 내주변할인',   sm:'🎁 내주변할인',  icon:'gift', cat:'deal',
    subs:[['live','🔥 이벤트 중'],['beauty','뷰티·생활'],
          ['cafe','카페·빵·간식'],['chicken','버거·치킨·피자'],['mart','마트']] },
  { id:'bus',     label:'🚌 버스노선표',   sm:'🚌 버스노선표',   icon:'bus',
    subs:[['city','시내버스'],['inter','시외·고속·공항']] },
  { id:'hotdeal', label:'🎁 무료퀴즈', sm:'🎁 무료퀴즈',  icon:'fire', hot:true, subs:[] }
];
/* ⭐ 즐겨찾기는 3×3 9번째 칸에서 검색창 옆 작은 별 버튼으로 이동(2026-12-09 파일럿).
   탭 목록에는 없지만 state.tier='fav' 화면은 그대로 쓴다. */
/* 2027-01-02: 상단 탭 '운동·체육'을 빼고 '쓰레기·폐기물'로 교체(확정).
   운동·체육 데이터·가이드(guide/sports/)는 그대로 보존하고 푸터·쓰레기 탭 링크로 진입한다. */
const HIDDEN_TIERS = [
  { id:'fitness', label:'💪 운동·체육',    sm:'💪 운동·체육',   icon:'fitness', cat:'fit',
      subs:[['공공체육·수영','공공체육·수영'],['헬스·PT','헬스·PT'],['요가·필라테스','요가·필라테스'],
            ['골프','골프'],['태권도·무예','태권도·무예'],['당구·볼링','당구·볼링'],['구기·클라이밍|구기·풋살','구기·풋살·클라이밍']] },
];
const TIER_MAP = {};
TIERS.concat(HIDDEN_TIERS).forEach(t => TIER_MAP[t.id] = t);

/* 블록(카드 묶음) 스타일 */
const META = {
  clinic:{ c:'#2f6ea8', tint:'#e9f1f8', icon:'medical' },
  pharm:{ c:'#2c7d78', tint:'#e6f2f1', icon:'pill' },
  mart_big:{ c:'#4a6b3f', tint:'#edf3e8', icon:'mart' },
  mart_cvs:{ c:'#5d7a3c', tint:'#eff4e7', icon:'cvs' },
  mart_small:{ c:'#5f6b46', tint:'#f0f2e8', icon:'mart' },
  mart_life:{ c:'#6d6a3a', tint:'#f3f2e6', icon:'building' },
  mart_market:{ c:'#7a5a2f', tint:'#f4efe5', icon:'mart' },
  fit_public:{ c:'#2f6b8f', tint:'#e8f1f6', icon:'fitness' },
  fit_gym:{ c:'#4b5a86', tint:'#eceff7', icon:'fitness' },
  fit_yoga:{ c:'#6a4b86', tint:'#f2ecf8', icon:'fitness' },
  fit_ball:{ c:'#2f7f7a', tint:'#e6f2f1', icon:'fitness' },
  fit_billiard:{ c:'#6a5a3f', tint:'#f4f0e6', icon:'fitness' },
  fit_golf:{ c:'#3f7f4f', tint:'#eaf3ec', icon:'golf' },
  fit_martial:{ c:'#8a5a2f', tint:'#f8efe4', icon:'fitness' },
  park_play:{ c:'#3f7f4f', tint:'#eaf3ec', icon:'park' },
  park_kids:{ c:'#7a5a2f', tint:'#f4efe5', icon:'kids' },
  kids:{ c:'#3f7f4f', tint:'#eaf3ec', icon:'kids' },
  '1h':{ c:'#3f7f4f', tint:'#eaf3ec', icon:'kids' },
  '2h':{ c:'#4b6b7a', tint:'#ecf2f4', icon:'kids' },
  '3h':{ c:'#6a4b86', tint:'#f2ecf8', icon:'kids' },
  festival:{ c:'#a8450f', tint:'#fdeadd', icon:'star' },
  perf:{ c:'#2f5f9e', tint:'#eaf0f9', icon:'ev' }
};
const GROUP_TITLE = {
  clinic:'병원 · 의원', pharm:'약국',
  mart_big:'대형마트 · 슈퍼', mart_small:'동네마트 · 식자재', mart_cvs:'편의점 (GS25·CU·세븐일레븐·이마트24)', mart_life:'생활 · 편의', mart_market:'전통시장',
  fit_public:'공공체육 · 수영', fit_gym:'헬스 · PT', fit_yoga:'요가 · 필라테스',
  fit_golf:'골프 · 스크린골프', fit_martial:'태권도 · 무예',
  fit_billiard:'당구 · 볼링', fit_ball:'구기 · 클라이밍 · 테니스',
  park_play:'근린공원 · 놀이터', park_kids:'키즈카페 · 실내놀이터',
  '1h':'거제에서 차로 1시간 이내', '2h':'거제에서 차로 1시간 ~ 2시간', '3h':'거제에서 차로 2시간 ~ 3시간'
};
const BLOCKS = {
  all:['clinic','pharm','mart_big','mart_market','mart_small','mart_cvs','mart_life','fit_public','fit_gym','fit_yoga','fit_golf','fit_martial','fit_billiard','fit_ball',
       'park_play','park_kids','1h','2h','3h'],
  clinic:['clinic','pharm'],
  mart:['mart_big','mart_market','mart_small','mart_cvs','mart_life'],
  fitness:['fit_public','fit_gym','fit_yoga','fit_golf','fit_martial','fit_billiard','fit_ball'],
  park:['park_play','park_kids'],
  kids:['1h','2h','3h'],
  events:[],
  deal:[],
  bus:[],
  waste:[]
};

const isKid = o => o.cat === 'kids';
const isPark = o => o.cat === 'park';

const state = { tier:'clinic', sub:'all', evm:'all', evt:'all', q:'', pos:null };
/* 나들이 유형 칩 — 거리(state.sub)와 따로 두고 AND로 조합한다
   1h/2h/3h/indoor(state.sub) × museum·theme·water·nature·history·etc(state.kt) */
const KID_BANDS = [['all','전체','전체'],['1h','🚗 1시간 내','1시간 내'],['2h','🚗 1~2시간','1~2시간'],
  ['3h','🚗 2~3시간','2~3시간']];
const KID_TYPES = [['all','전체 유형'],['nature','🌿 공원·자연·숲'],['museum','🏛️ 박물관·전시'],
  ['history','🏯 역사·전통'],['water','🌊 바다·계곡'],['camp','⛺ 캠핑·야영'],['theme','🎡 체험·동물'],['etc','📍 명소·기타']];
const KID_BAND_MAP = {}, KID_TYPE_MAP = {};
KID_BANDS.forEach(b => KID_BAND_MAP[b[0]] = b[2]);
KID_TYPES.forEach(t => KID_TYPE_MAP[t[0]] = t[1]);
state.kt = 'all';
function kidTypeOf(k){ return k.kt || 'etc'; }
function kidTypeOk(k, kt){ const v = kt === undefined ? state.kt : kt; return v === 'all' || kidTypeOf(k) === v; }
function kidBandOk(k, sub){ return sub === 'all' || (sub === 'indoor' ? !!k.indoor : k.band === sub); }
function kidBandCount(sub){ return KIDS.filter(k => kidBandOk(k, sub) && kidTypeOk(k)).length; }
function kidTypeCount(kt){ return KIDS.filter(k => kidTypeOk(k, kt) && kidBandOk(k, state.sub)).length; }


/* ── 비공개 방문 통계 (화면에는 아무것도 표시하지 않음) ──────────────
   Firebase RTDB(site_stats/geoje)에 누적 조회수·날짜별 조회수·탭 클릭 수만 남긴다.
   실패해도 화면·콘솔에 아무 영향이 없도록 전부 try/catch + keepalive 로 보낸다.
   집계 제외: 자동 검증 브라우저(navigator.webdriver) · 로컬 파일(file:) ·
   ?notrack=1 로 한 번 설정하면 그 뒤로도 계속 빠지는 이 기기(localStorage 'site_notrack',
   해제는 ?track=1) · 예전 이름 ?me=1 / ?me=0 도 그대로 인정한다. */
const STAT_URL = 'https://pickle-office-hwan-default-rtdb.asia-southeast1.firebasedatabase.app/site_stats/geoje.json';
const STAT_ME_KEY = 'stat_ignore_me';   /* 예전 이름(?me=1) — 계속 인정 */
const STAT_NT_KEY = 'site_notrack';     /* ?notrack=1 → 이 기기는 영구히 집계 제외 */
function statQuery(){
  try{ return new URLSearchParams(String(location.search || '').replace(/^\?/, '')); }catch(e){ return null; }
}
function statToast(msg){
  try{
    if (!document.body) return;
    let n = document.getElementById('stat-toast');
    if (!n){
      n = document.createElement('div');
      n.id = 'stat-toast';
      n.setAttribute('role', 'status');
      n.style.cssText = 'position:fixed;left:50%;bottom:calc(22px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:9999;max-width:calc(100vw - 36px);padding:10px 16px;border-radius:999px;background:rgba(17,24,39,.94);color:#fff;font-size:13px;font-weight:700;line-height:1.4;letter-spacing:-.02em;text-align:center;box-shadow:0 8px 22px rgba(0,0,0,.24);opacity:0;transition:opacity .25s ease;pointer-events:none;word-break:keep-all';
      document.body.appendChild(n);
    }
    n.textContent = msg;
    n.style.opacity = '1';
    clearTimeout(statToast._t);
    statToast._t = setTimeout(function(){ n.style.opacity = '0'; }, 2400);
  }catch(e){}
}
function statMeSetup(){
  try{
    const q = statQuery();
    if (!q) return;
    const off = (q.get('notrack') === '1') || (q.get('me') === '1');
    const on = (q.get('track') === '1') || (q.get('me') === '0');
    if (off){
      try{ localStorage.setItem(STAT_NT_KEY, '1'); }catch(e){}
      try{ sessionStorage.setItem(STAT_NT_KEY, '1'); }catch(e){}
      statToast('이 기기는 조회수에서 제외됩니다');
    } else if (on){
      try{ localStorage.removeItem(STAT_NT_KEY); localStorage.removeItem(STAT_ME_KEY); }catch(e){}
      try{ sessionStorage.removeItem(STAT_NT_KEY); }catch(e){}
      statToast('이 기기는 다시 조회수를 셉니다');
    } else {
      return;                                  /* 손댈 파라미터가 없으면 주소를 그대로 둔다 */
    }
    ['notrack', 'track', 'me'].forEach(k => q.delete(k));
    const qs = q.toString();
    try{ history.replaceState(null, '', location.pathname + (qs ? '?' + qs : '') + (location.hash || '')); }catch(e){}
  }catch(e){}
}
function statOff(){
  try{
    if (navigator.webdriver === true) return true;      /* 자동 검증 브라우저 */
    if (location.protocol === 'file:') return true;      /* 로컬 HTML 확인 */
    const q = statQuery();
    if (q && q.get('notrack') === '1'){                 /* 주소로 들어온 관리자·테스트 접속 */
      try{ localStorage.setItem(STAT_NT_KEY, '1'); }catch(e){}
      try{ sessionStorage.setItem(STAT_NT_KEY, '1'); }catch(e){}
      return true;
    }
    if (q && q.get('track') === '1'){                   /* ?track=1 → 다시 집계 */
      try{ localStorage.removeItem(STAT_NT_KEY); localStorage.removeItem(STAT_ME_KEY); }catch(e){}
      try{ sessionStorage.removeItem(STAT_NT_KEY); }catch(e){}
      return false;
    }
    try{ if (localStorage.getItem(STAT_NT_KEY) === '1') return true; }catch(e){}
    try{ if (sessionStorage.getItem(STAT_NT_KEY) === '1') return true; }catch(e){}
    try{ if (localStorage.getItem(STAT_ME_KEY) === '1') return true; }catch(e){}
  }catch(e){}
  return false;
}
function statSend(payload){
  try{
    fetch(STAT_URL, {
      method:'PATCH',
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify(payload),
      keepalive:true,
      cache:'no-store'
    }).catch(() => {});
  }catch(e){}
}
function statDay(){
  try{
    const d = new Date(Date.now() + 9 * 3600 * 1000);   // KST
    return d.toISOString().slice(0, 10);
  }catch(e){ return 'unknown'; }
}
function statView(){
  try{
    if (statOff()) return;
    const o = {};
    o['total/views'] = {'.sv':{increment:1}};
    o['daily/' + statDay() + '/views'] = {'.sv':{increment:1}};
    statSend(o);
  }catch(e){}
}
function statTab(tab){
  try{
    if (statOff()) return;
    const key = String(tab || '').replace(/[^a-z0-9_]/gi, '');
    if (!key) return;
    const o = {};
    o['tabs/' + key] = {'.sv':{increment:1}};
    statSend(o);
  }catch(e){}
}

/* ── 평균 체류시간(dwell_sec·dwell_cnt) 집계 ─────────────────────────
   페이지 진입부터 탭 전환·페이지 종료까지의 체류초를 1회 방문당 한 번만 누적한다.
   1초 미만·비정상 값은 보내지 않고, 1800초(30분)를 넘으면 1800초로 자른다.
   집계 제외 조건은 조회수(statOff)와 똑같다. */
var dwellStart = Date.now(), dwellSent = false;
function statDwell(){
  try{
    if (dwellSent) return;
    if (statOff()) return;                                   /* 기존 제외: ?notrack=1·webdriver·file:·저장소 */
    if (navigator.webdriver === true) return;                /* 자동 검증 브라우저 */
    if (location.protocol === 'file:') return;               /* 로컬 파일 */
    if (/^(localhost|127\.0\.0\.1|\[?::1\]?)$/i.test(location.hostname || '')) return;  /* 로컬호스트 */
    if (/[?&](notrack|me)=1(&|$)/.test(location.search || '')) return;                  /* ?notrack=1 */
    if (!/[?&](track=1|me=0)(&|$)/.test(location.search || '')){                        /* 저장소 제외 플래그 */
      try{ if (localStorage.getItem(STAT_NT_KEY) === '1' || sessionStorage.getItem(STAT_NT_KEY) === '1' || localStorage.getItem(STAT_ME_KEY) === '1') return; }catch(e){}
    }
    if (/googlebot|bingbot|yandexbot|duckduckbot|baiduspider|applebot|yeti\/|daumoa|facebookexternalhit|bingpreview|headlesschrome|lighthouse|pagespeed|phantomjs|twitterbot|slackbot|telegrambot|discordbot|petalbot|ahrefsbot|semrushbot|mj12bot|dotbot|gptbot|claudebot|crawler|spider|slurp|bot\//i.test(navigator.userAgent || '')) return;  /* 봇 UA */
    var sec = Math.round((Date.now() - dwellStart) / 1000);
    if (!isFinite(sec) || sec < 1) return;
    if (sec > 1800) sec = 1800;
    dwellSent = true;
    var o = {};
    o['total/dwell_sec'] = {'.sv':{increment:sec}};
    o['total/dwell_cnt'] = {'.sv':{increment:1}};
    o['daily/' + statDay() + '/dwell_sec'] = {'.sv':{increment:sec}};
    o['daily/' + statDay() + '/dwell_cnt'] = {'.sv':{increment:1}};
    statSend(o);
  }catch(e){}
}
document.addEventListener('visibilitychange', function(){
  try{ if (document.visibilityState === 'hidden') statDwell(); }catch(e){}
});
window.addEventListener('pagehide', function(){ try{ statDwell(); }catch(e){} });

const el = {
  q: document.getElementById('q'),
  clear: document.getElementById('clear'),
  searchbox: document.getElementById('searchbox'),
  searchrow: document.getElementById('searchrow'),
  favstar: document.getElementById('favstar'),
  tabs: document.getElementById('tabs'),
  subs: document.getElementById('subs'),
  count: document.getElementById('count'),
  list: document.getElementById('list')
};

const svg = (name, cls) =>
  `<svg${cls ? ` class="${cls}"` : ''} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ''}</svg>`;

function norm(s){ return (s||'').toLowerCase().replace(/\s+/g,' ').trim(); }
/* 띄어쓰기를 무시하고 비교한다 (순대국밥 ↔ 순대 국밥) */
function squash(s){ return norm(s).replace(/\s+/g,''); }

function haystack(o){
  if (isKid(o)){
    const band = o.band === '1h' ? '1시간 내 60분 이내' : (o.band === '3h' ? '2~3시간 3시간 내 180분' : '1~2시간 2시간 내 90분');
    return norm([o.n, o.region, o.age, o.desc, o.fee, o.hours, o.tags, band, '아이나들이 나들이'].join(' '));
  }
  if (isPark(o)){
    return norm([o.n, o.sub, o.addr, o.jibun, o.desc, (o.features||[]).join(' '), o.tags, o.hours].join(' '));
  }
  return norm([o.n, o.sub, o.addr, o.jibun, o.desc, o.tags, o.hours, (o.menu || []).join(' ')].join(' '));
}
function evHay(e){
  return norm([e.name, e.tlabel, e.region, e.venue, e.address, e.period, e.time, e.fee, e.age, e.desc, e.status].join(' '));
}

/* 분류 소속 판정 */
function inTier(o, tier){
  if (isKid(o)) return tier === 'all' || tier === 'kids';
  if (isPark(o)) return tier === 'all' || tier === 'park';
  if (tier === 'all') return true;
  if (tier === 'events') return false;
  const t = TIER_MAP[tier];
  if (!t) return false;
  const cats = t.cats || [t.cat];
  return cats.indexOf(String(o.g || '').split('_')[0]) > -1;
}
/* 🌙 야간 진료·영업 — 데이터에 night 속성이 없어 카드 배지(badges.k='night')로도 판정한다 */
function isNight(o){ return !!o.night || (o.badges || []).some(b => b && b.k === 'night'); }
/* 칩 하나가 여러 진료과를 묶을 수 있다(예: 피부과|비뇨의학과) */
function subMatch(o, sub){
  if (sub.indexOf('|') > -1) return sub.split('|').indexOf(String(o.sub || '')) > -1;
  return o.sub === sub;
}
function inSub(o, tier, sub){
  if (sub === 'all') return true;
  if (tier === 'kids') { if (sub === 'indoor') return !!o.indoor; return o.band === sub; }
  if (tier === 'park') { return sub === '키즈카페' ? o.g === 'park_kids' : o.g === 'park_play'; }
  if (tier === 'clinic' && sub === 'night') return isNight(o);
  if (tier === 'clinic' && sub === 'holiday') return !!o.holiday;
  if (tier === 'clinic' || tier === 'mart' || tier === 'fitness' || tier === 'park') return subMatch(o, sub);
  return o.g === sub;
}
function tierCount(tier){
  if (tier === 'bus') return null;
  if (tier === 'waste') return null;   /* 정적 안내 탭 — 개수 없음 */
  if (tier === 'fav') return favTotal();
  if (tier === 'hotdeal') return null;   /* 실시간 데이터 — 개수는 탭 안에서 센다 */
  if (tier === 'events') return EVENTS.length;
  if (tier === 'deal') return DEALS.length;
  return ALL.filter(o => inTier(o, tier)).length;
}
function subCount(tier, sub){ return ALL.filter(o => inTier(o, tier) && inSub(o, tier, sub)).length; }
function evMatch(e, m){
  if (m !== 'all' && evMonthsOf(e).indexOf(m) < 0) return false;
  return true;
}
const EV_SUBS = ['축제·행사', '공연', '전시'];
function evSubMatch(e, t){
  if (t === 'all') return true;
  if (t === '축제·행사') return e.kind === 'festival' || e.tlabel === '축제' || e.tlabel === '축제·행사';
  return e.tlabel === t;
}
/* 소분류 칩 숫자 — 지금 고른 달(state.evm) 기준 */
function evSubCount(t){ return EVENTS.filter(e => evSubMatch(e, t) && evMatch(e, state.evm)).length; }
/* 월 칩 숫자 — 지금 고른 소분류(state.evt) 기준 */
function evMonthCount(m){ return EVENTS.filter(e => evMatch(e, m) && evSubMatch(e, state.evt)).length; }
/* 전체 보기에서 어느 달 묶음에 넣을지 — 지난달에 시작해 이어지는 전시도 빠지지 않도록
   MONTHS 안에서 첫 달을 고르고, 없으면 months[0]을 쓴다. */
function evAllMonth(e){
  const ms = evMonthsOf(e);
  return ms.length ? ms[0] : '';
}
/* 마감순 정렬 키 — period(기간) 문자열에서 마지막 날짜를 읽는다. 마감일이 없으면 맨 뒤로. */
function evEndKey(e){
  const p = String(e.period || '').replace(/\([^)]*\)/g, ' ');
  const dates = [];
  let m;
  const full = /(\d{4})-(\d{1,2})-(\d{1,2})/g;
  while ((m = full.exec(p))) dates.push(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  const ref = dates.length ? new Date(dates[0]) : null;
  const rest = p.replace(/(\d{4})-(\d{1,2})-(\d{1,2})/g, ' ');
  const short = /(\d{1,2})\s*-\s*(\d{1,2})(?!\d)/g;
  while ((m = short.exec(rest))){
    const mo = +m[1], d = +m[2];
    if (mo < 1 || mo > 12 || d < 1 || d > 31) continue;
    let y = ref ? ref.getUTCFullYear() : 2026;
    if (ref && mo < ref.getUTCMonth() + 1) y += 1;
    dates.push(Date.UTC(y, mo - 1, d));
  }
  if (!dates.length) return Number.POSITIVE_INFINITY;   /* 연중 운영 등 마감일 없는 항목 */
  return Math.max.apply(null, dates);
}

function renderTabs(){
  el.tabs.innerHTML = TIERS.map(t => {
    const on = state.tier === t.id;
    return `<button class="tab${t.hot ? ' tab-hot' : ''}" type="button" role="tab" data-tier="${t.id}" aria-selected="${on}" tabindex="${on ? 0 : -1}">`
      + `${svg(t.icon,'ic')}<span class="lg">${t.label}</span><span class="sm">${t.sm}</span>`
      + (tierCount(t.id) === null ? '' : `<span class="num">${tierCount(t.id)}</span>`) + `</button>`;
  }).join('');
  syncFavStar();
}

/* 검색창 옆 작은 별 — 즐겨찾기 개수 뱃지를 지금 값으로 맞춘다 */
function syncFavStar(){
  const b = document.getElementById('favstar');
  if (!b) return;
  const n = favTotal();
  const num = b.querySelector('.fs-n');
  if (num) num.textContent = String(n);
  const on = state.tier === 'fav';
  const ic = b.querySelector('.fs-ic');
  if (ic) ic.textContent = on ? '★' : '☆';
  b.setAttribute('aria-pressed', String(on));
  b.setAttribute('aria-label', '즐겨찾기 ' + n + '개 ' + (on ? '닫기' : '보기'));
}

function chipRow(label, items, act, mod){
  const head = label ? `<span class="slab">${label}</span>` : '';
  return `<div class="subrow${mod ? ' ' + mod : ''}">${head}` + items.map(([id, text, n, sel]) =>
    `<button type="button" data-${act}="${id}" aria-selected="${sel}" aria-pressed="${sel}"><span class="lbl">${text}</span><span class="n">${n}</span></button>`
  ).join('') + `</div>`;
}

function renderSubs(){
  const t = TIER_MAP[state.tier];
  if (state.tier === 'fav' || state.tier === 'hotdeal' || state.tier === 'waste'){ el.subs.classList.remove('on'); el.subs.innerHTML = ''; return; }
  if (state.tier === 'deal'){
    el.subs.classList.add('on');
    const chips = (t.subs || []).filter(([id]) => id === 'all' || id === 'live' || dealSubCount(id) > 0);
    el.subs.innerHTML = chipRow(null, chips.map(([id, label]) =>
      [id, label, dealSubCount(id), state.sub === id]), 'sub');
    return;
  }
  if (state.tier === 'bus'){
    el.subs.classList.add('on');
    el.subs.innerHTML = chipRow(null, TIERS.find(x => x.id === 'bus').subs
      .map(([id, label]) => [id, label, busCount(id), state.sub === id]), 'sub', 'split2');
    return;
  }
  if (state.tier === 'events'){
    el.subs.classList.add('on');
    const subs = EV_SUBS.map(t => [t, t, evSubCount(t), state.evt === t]);
    const months = MONTHS.map(m => [m, MONTH_LABEL[m], evMonthCount(m), state.evm === m]);
    el.subs.innerHTML = chipRow(null, months, 'm', 'evmon') + chipRow(null, subs, 't', 'evmon');
    return;
  }
  if (state.tier === 'kids'){
    /* 1줄: 거리 · 2줄: 유형 — 두 조건은 AND로 함께 걸린다 */
    el.subs.classList.add('on');
    el.subs.innerHTML =
      chipRow(null, KID_BANDS.map(([id, label]) => [id, label, kidBandCount(id), state.sub === id]), 'sub', 'kidbar')
      + chipRow('유형', KID_TYPES.map(([id, label]) => [id, label, kidTypeCount(id), state.kt === id])
          .filter(r => r[2] > 0 || r[3] || r[0] === 'all'), 'kt', 'kidbar');
    return;
  }
  const list = (t && t.subs) || [];
  const on = list.length > 1;
  el.subs.classList.toggle('on', on);
  if (!on){ el.subs.innerHTML = ''; return; }
  const shown = list.map(([id, label]) => [id, label, subCount(state.tier, id), state.sub === id])
    .filter(c => c[0] === 'all' || c[2] > 0);
  el.subs.innerHTML = chipRow(null, shown, 'sub');
}

const N = {
  place: PLACES.length, kid: KIDS.length, park: PARKS.length, event: EVENTS.length
};

function placeCard(p){
  const m = META[p.g] || META.clinic;
  const isPark = p.g.indexOf('park_') === 0;
  const facts = [];
  const hoursTxt = p.hours === '매일 00:00~24:00' ? '24시간' : p.hours;
  /* 공원 카드에도 입장료를 보여준다(무료·유료 모두 fee 값 그대로) */
  if (isPark && p.fee) facts.push(`<div><dt>입장</dt><dd>${p.fee}</dd></div>`);
  if (p.hours){
    facts.push(`<div><dt>${isPark ? '이용' : (p.cat === 'clinic' ? '진료' : '영업')}</dt><dd>${hoursTxt}${p.hours_note ? `<span class="hnote">${p.hours_note}</span>` : ''}</dd></div>`);
  } else if (!isPark){
    facts.push(`<div><dt>${p.cat==='clinic'?'진료':(p.cat==='fit'?'운영':'영업')}</dt><dd class="na">${(p.cat==='clinic'||p.cat==='pharm')?'전화 문의':'매장 문의'}</dd></div>`);
  }
  if (p.tel) facts.push(`<div><dt>전화</dt><dd>${p.tel}</dd></div>`);
  const jibun = p.jibun && true ? `<span class="jibun"> (${p.jibun.replace(/^거제시 /, '')})</span>` : '';
  const telBtn = p.tel ? `<a class="btn solid" href="tel:${p.tel.replace(/[^0-9+]/g,'')}">${svg('phone')}전화</a>` : '';
  const ddBtn = p.dd ? `<a class="btn dd" href="https://ddocdoc.com/hospital/${p.dd}" target="_blank" rel="noopener">똑닥에서 보기</a>` : '';
  const medb = (p.badges || []).length
    ? `<div class="medb">${p.badges.map(b => `<span class="mb ${b.k}">${b.t}${b.s ? `<i>${b.s}</i>` : ''}</span>`).join('')}</div>`
    : '';
  const specs = (p.specs || []).length
    ? `<p class="specs"><b>진료과목</b><span>${p.specs.join(' · ')}</span></p>`
    : '';
  const feats = (p.features || []).length
    ? `<p class="specs"><b>시설</b><span>${p.features.join(' · ')}</span></p>` : '';
  return `<article class="card" data-cat="${p.cat}" data-g="${p.g}" style="--c:${m.c};--tint:${m.tint}">
    <div class="card-top">
      <span class="ico">${svg(m.icon)}</span>
      <div class="card-id"><h3>${p.n}</h3><span class="chip">${p.sub}</span></div>
    </div>
    ${medb}
    <p class="addr">${svg('pin')}<span>${p.addr}${jibun}</span></p>
    <dl class="facts">${facts.join('')}</dl>
    ${specs}${feats}
    <p class="desc">${p.desc}</p>
    <div class="acts">${telBtn}${ddBtn}
      <a class="btn" href="${p.kakao}" target="_blank" rel="noopener"><span class="brand k" aria-hidden="true"></span>카카오맵</a>
      <a class="btn" href="${p.naver}" target="_blank" rel="noopener"><span class="brand n" aria-hidden="true"></span>네이버지도</a>
    </div>
  </article>`;
}

function parkCard(p){
  const m = META[p.g] || META.park_play;
  const feats = (p.features || []).map(f => `<span class="badge live">${f}</span>`).join('');
  const jibun = p.jibun && true ? `<span class="jibun"> (${p.jibun.replace(/^거제시 /, '')})</span>` : '';
  return `<article class="card" data-cat="park" data-g="${p.g}" style="--c:${m.c};--tint:${m.tint}">
    <div class="card-top">
      <span class="ico">${svg(m.icon)}</span>
      <div class="card-id"><h3>${p.n}</h3><span class="chip">${p.sub}</span></div>
    </div>
    <p class="addr">${svg('pin')}<span>${p.addr}${jibun}</span></p>
    <dl class="facts">
      <div><dt>이용</dt><dd>${p.fee}</dd></div>
      <div><dt>운영</dt><dd>${p.hours}</dd></div>
    </dl>
    ${feats ? `<div class="badges">${feats}</div>` : ''}
    <p class="desc">${p.desc}</p>
    <div class="acts">
      <a class="btn solid" href="${p.kakao}" target="_blank" rel="noopener">${svg('pin')}지도</a>
      <a class="btn" href="${p.naver}" target="_blank" rel="noopener"><span class="brand n" aria-hidden="true"></span>네이버지도</a>
    </div>
  </article>`;
}

function kidCard(k){
  /* 빈 값 가드 — undefined·null·NaN·'undefined' 같은 문자열은 모두 빈 값으로 본다 */
  const kt = v => {
    if (v === undefined || v === null) return '';
    if (typeof v === 'number') return isFinite(v) ? String(v) : '';
    const s = String(v).trim();
    return (s === '' || s === 'undefined' || s === 'null' || s === 'NaN') ? '' : s;
  };
  const num = v => { const x = Number(kt(v)); return kt(v) !== '' && isFinite(x) ? x : null; };
  const minN = num(k.min);
  const bandCls = k.band === '1h' ? 'time' : (k.band === '3h' ? 'h3b' : 'h2b');
  const band = minN === null ? '' : `<span class="badge ${bandCls}">${svg('car')}차 ${minN}분</span>`;
  const kmN = num(k.km);
  const kmBadge = (kmN === null || kmN <= 0) ? ''
    : `<span class="badge">약 ${kmN < 100 ? kmN.toFixed(1) : Math.round(kmN)}km</span>`;
  const ageBadge = kt(k.age) ? `<span class="badge">${kt(k.age)}</span>` : '';
  const inbadge = k.indoor ? `<span class="badge live">실내·복합몰</span>` : '';
  const feeTxt = kt(k.fee), hoursTxt = kt(k.hours);
  const feeRow = `<div><dt>입장</dt><dd${feeTxt ? '' : ' class="na"'}>${feeTxt || '지도에서 확인'}</dd></div>`;
  const hoursRow = `<div><dt>운영</dt><dd${hoursTxt ? '' : ' class="na"'}>${hoursTxt || '시설 문의'}</dd></div>`;
  const nm = kt(k.n) || '이름 미상';
  const kakao = kt(k.kakao) || ('https://map.kakao.com/?q=' + encodeURIComponent(nm));
  const naver = kt(k.naver) || ('https://map.naver.com/p/search/' + encodeURIComponent(nm));
  return `<article class="card" data-cat="kids" data-g="${kt(k.band)}" style="--c:${META.kids.c};--tint:${META.kids.tint}">
    <div class="card-top">
      <span class="ico">${svg('kids')}</span>
      <div class="card-id"><h3>${nm}</h3><span class="chip">${kt(k.region)}</span></div>
    </div>
    <div class="badges">${band}${ageBadge}${kmBadge}${inbadge}</div>
    <dl class="facts">
      ${feeRow}
      ${hoursRow}
    </dl>
    <p class="desc">${kt(k.desc)}</p>
    <div class="acts">
      <a class="btn solid" href="${kakao}" target="_blank" rel="noopener">${svg('pin')}지도</a>
      <a class="btn" href="${naver}" target="_blank" rel="noopener"><span class="brand n" aria-hidden="true"></span>네이버지도</a>
    </div>
  </article>`;
}

function eventCard(e){
  const m = e.kind === 'festival' ? META.festival : META.perf;
  const kindBadge = e.kind === 'festival'
    ? `<span class="badge fest">${svg('star')}축제·행사</span>`
    : `<span class="badge perf">${svg('ev')}${e.tlabel === '전시' ? '전시' : '공연'}</span>`;
  const rows = [];
  rows.push(`<div><dt>${(e.kind === 'festival' || e.exh) ? '기간' : '일시'}</dt><dd>${e.period}</dd></div>`);
  if (e.time) rows.push(`<div><dt>시간</dt><dd>${e.time}</dd></div>`);
  const place = [e.venue, e.hall].filter(Boolean).join(' · ') + (e.address ? ` <span class="jibun">${e.address}</span>` : '');
  rows.push(`<div><dt>장소</dt><dd>${place}</dd></div>`);
  if (e.age) rows.push(`<div><dt>관람</dt><dd>${e.age}</dd></div>`);
  if (e.fee) rows.push(`<div><dt>요금</dt><dd>${e.fee}</dd></div>`);
  if (e.drive_min) rows.push(`<div><dt>차량</dt><dd>약 ${e.drive_min}분</dd></div>`);
  const monthChip = evMonthsOf(e).map(x => ymLabel(x)).join('·');
  const linkLabel = (e.kind === 'festival' || e.exh) ? '공식 안내' : '공식 안내·예매';
  return `<article class="card" data-cat="events" data-g="${e.kind}" style="--c:${m.c};--tint:${m.tint}">
    <div class="card-top">
      <span class="ico">${svg(m.icon)}</span>
      <div class="card-id"><h3>${e.name}</h3><span class="chip">${e.region} · ${e.venue}</span></div>
    </div>
    <div class="badges">${kindBadge}<span class="badge">${monthChip}</span></div>
    <dl class="facts">${rows.join('')}</dl>
    ${e.desc ? `<p class="desc">${e.desc}</p>` : ''}
    ${e.status ? `<p class="desc" style="color:var(--muted2);font-size:12.3px">${e.status}</p>` : ''}
    <div class="acts">
      <a class="btn solid" href="${e.link}" target="_blank" rel="noopener">${svg('link')}${linkLabel}</a>
    </div>
  </article>`;
}

function grpHead(key, items){
  const m = META[key] || META.clinic;
  return `<h2 class="grp" style="--tint:${m.tint};--c:${m.c}"><span class="gi">${svg(m.icon)}</span>${GROUP_TITLE[key] || ''}<span class="gn">${items.length}곳</span><span class="rule"></span></h2>`;
}

function blockItems(key, tier, q){
  const qf = q.replace(/\s+/g, '');
  const matchQ = o => {
    if (!q) return true;
    const hay = haystack(o);
    return hay.includes(q) || hay.replace(/\s+/g, '').includes(qf);
  };
  if (key === '1h' || key === '2h' || key === '3h'){
    return KIDS.filter(k => k.band === key && inSub(k, tier, state.sub) && kidTypeOk(k) && matchQ(k));
  }
  return PLACES.filter(p => p.g === key && inSub(p, tier, state.sub) && matchQ(p));
}

function renderPlaces(){
  const q = norm(state.q);
  if (state.pos){ renderNearby(q); return; }
  const parts = [];
  let shownN = 0;

  BLOCKS[state.tier].forEach(key => {
    const items = blockItems(key, state.tier, q);
    if (!items.length) return;
    shownN += items.length;
    const fn = (key === '1h' || key === '2h' || key === '3h') ? kidCard : placeCard;
    parts.push(grpHead(key, items) + `<div class="grid">${items.map(fn).join('')}</div>`);
  });

  const t = TIER_MAP[state.tier];
  const subLabel = state.sub === 'all' ? '' : (t.subs.find(s => s[0] === state.sub) || [])[1];
  const where = state.tier === 'all' ? '' : `<span class="where">${t.label}${subLabel ? ' · ' + (state.tier === 'kids' ? (KID_BAND_MAP[state.sub] || subLabel) : subLabel) : ''}${(state.tier === 'kids' && state.kt !== 'all') ? ' · <span class="ktlb">' + (KID_TYPE_MAP[state.kt] || '') + '</span>' : ''}</span> `;
  el.count.innerHTML = `${where}<b>${shownN}</b>곳${q ? '이 검색되었습니다' : '을 정리했습니다'}`;

  if (!parts.length){
    el.list.innerHTML = `<div class="empty">${svg('none')}<p>조건에 맞는 곳이 없습니다. 다른 검색어나 분류를 골라 보세요.</p></div>`;
    return;
  }
  el.list.innerHTML = parts.join('');
}

function renderEvents(){
  const q = norm(state.q);
  const parts = [];
  let shownN = 0;
  const order = state.evm === 'all' ? MONTHS : [state.evm];

  order.forEach(mo => {
    const items = EVENTS.filter(e => {
      if (!evSubMatch(e, state.evt)) return false;
      const ems = evMonthsOf(e);
      if (state.evm === 'all' ? ems[0] !== mo : ems.indexOf(mo) < 0) return false;
      return !q || evHay(e).includes(q);
    }).sort((a, b) => (a.near ? 1 : 0) - (b.near ? 1 : 0) || evEndKey(a) - evEndKey(b) || String(a.name).localeCompare(String(b.name), 'ko'));
    if (!items.length) return;
    shownN += items.length;
    parts.push(`<h2 class="mhead"><b>${MONTH_FULL[mo]}</b><span class="mc">${items.length}건</span><span class="mrule"></span></h2>`
      + `<div class="grid">${items.map(eventCard).join('')}</div>`);
  });

  const where = [state.evm === 'all' ? '' : MONTH_FULL[state.evm], state.evt === 'all' ? '' : state.evt].filter(Boolean).join(' · ');
  el.count.innerHTML = `${where ? `<span class="where">${where}</span> ` : ''}<b>${shownN}</b>건${q ? '이 검색되었습니다' : '을 정리했습니다'}`;

  if (!parts.length){
    el.list.innerHTML = `<div class="empty">${svg('none')}<p>조건에 맞는 축제·공연이 없습니다. 다른 달을 골라 보세요.</p></div>`;
    return;
  }
  el.list.innerHTML = parts.join('');
}

/* ── 🎁 내주변 할인·이벤트 ─────────────────────────── */
function dealSubCount(sub){
  if (sub === 'all') return DEALS.length;
  if (sub === 'live') return DEALS.filter(b => b.live).length;
  return DEALS.filter(b => b.cat === sub).length;
}
function dealHay(b){
  return norm([b.name, b.catLabel, b.desc, b.note || '',
    b.events.map(e => [e.t, e.w, e.d, e.s].join(' ')).join(' '),
    b.stores.map(s => [s.n, s.addr, s.hours].join(' ')).join(' ')].join(' '));
}
function dealDist(b){
  if (!state.pos) return null;
  let m = null;
  b.stores.forEach(s => {
    if (typeof s.lat !== 'number' || typeof s.lng !== 'number') return;
    const d = hav([state.pos.lat, state.pos.lng], [s.lat, s.lng]);
    if (m === null || d < m) m = d;
  });
  return m;
}
function nearestStore(b){
  if (!state.pos) return b.stores[0];
  let best = b.stores[0], bd = null;
  b.stores.forEach(s => {
    if (typeof s.lat !== 'number' || typeof s.lng !== 'number') return;
    const d = hav([state.pos.lat, state.pos.lng], [s.lat, s.lng]);
    if (bd === null || d < bd){ bd = d; best = s; }
  });
  return best;
}
function dealCard(b){
  const m = DEAL_CAT[b.cat] || DEAL_CAT.cafe;
  const st = nearestStore(b);
  const dist = dealDist(b);
  const multi = b.stores.length > 3;
  /* 지점이 둘 이상이면 지점별 네이버·카카오 링크를 한 줄에 붙이고,
     하단 지도 버튼은 '지역 전체 지점'이 한눈에 뜨는 검색으로 연다. */
  const many = b.stores.length > 1;
  const areaQ = DEAL_AREA + ' ' + b.name;
  const areaNaver = 'https://map.naver.com/p/search/' + encodeURIComponent(areaQ);
  const areaKakao = 'https://map.kakao.com/?q=' + encodeURIComponent(areaQ);
  const rows = b.stores.map((s, i) => {
    const kk = /kakao\.com/.test(s.kakao || '') ? s.kakao
      : 'https://map.kakao.com/?q=' + encodeURIComponent(s.full || s.n);
    /* 지점 수와 상관없이 지점마다 네이버·카카오(전화 있으면 전화)를 붙인다 */
    const links = `<span class="blm"><a class="nv" href="${s.naver}" target="_blank" rel="noopener" aria-label="${s.n} 네이버지도">네이버</a><a class="kk" href="${kk}" target="_blank" rel="noopener" aria-label="${s.n} 카카오맵">카카오</a>${s.tel ? `<a class="ph" href="tel:${String(s.tel).replace(/[^0-9+]/g,'')}" aria-label="${s.n} 전화">전화</a>` : ''}</span>`;
    return `<li data-more="${i >= 3 ? '1' : '0'}"${i >= 3 ? ' hidden' : ''}><span class="bn">${s.n}</span>${s.hours ? `<span class="bh">${s.hours}</span>` : ''}${links}</li>`;
  }).join('');
  const evs = b.events.length
    ? `<ul class="evlist">${b.events.map((e, i) => `<li${i === 0 ? ' class="top"' : ''}>
        <div class="evhead"><span class="evt">${e.t}</span>${e.hk ? `<span class="hb">${e.hk}</span>` : ''}</div>
        <span class="evw">${e.w}</span><span class="evtg" role="button" tabindex="0" aria-expanded="false">자세히 ▾</span>
        <p class="evd">${e.d}</p>
        <div class="evfoot">${i === 0 ? '<span class="evbest">체감 혜택 최대</span>' : ''}<span class="evsrc">${e.s}</span>
          <a class="evgo" href="${e.u}" target="_blank" rel="noopener">공식 안내${svg('link')}</a></div>
      </li>`).join('')}</ul>`
    : `<p class="noev"><b>진행 중인 공식 이벤트 없음</b></p>`;
  const tel = st.tel ? `<a class="btn" href="tel:${String(st.tel).replace(/[^0-9+]/g,'')}">${svg('phone')}전화</a>` : '';
  return `<article class="card dcard" data-cat="${b.cat}" data-live="${b.live ? 1 : 0}" style="--c:${m.c};--tint:${m.tint}">
    <div class="card-top">
      <span class="ico">${svg(b.icon || 'gift')}</span>
      <div class="card-id"><h3>${b.name}${b.live ? '<span class="evfire"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3c1.6 3.2-.9 4.6-.9 6.8 0 1-.7 1.8-1.7 1.8-1 0-1.8-.9-1.8-2.2C6 11.2 5 13.5 5 15.4 5 18.6 8 21 12 21s7-2.6 7-6c0-3.6-2.6-6.8-7-12Z"/></svg>이벤트 중</span>' : ''}</h3>
        <span class="chip">${b.catLabel} · 거제 ${b.stores.length}곳</span></div>
    </div>
    <p class="desc">${b.desc}</p>
    ${b.note ? `<p class="bnote">${b.note}</p>` : ''}
    ${evs}
    <div class="brwrap">
      <div class="brhead"><b>거제 ${b.stores.length}곳</b>
        ${dist !== null ? `<span class="brnear"><span class="distb${dist <= 500 ? ' near' : ''}">${fmtDist(dist)}</span></span>` : ''}</div>
      <ul class="brlist">${rows}</ul>
      ${multi ? `<button class="brmore" type="button">나머지 ${b.stores.length - 3}곳 보기</button>` : ''}
      <p class="braddr">${st.n} · ${st.addr}${st.tel ? ' · ' + st.tel : ''}</p>
    </div>
    <div class="acts">${tel}
      <a class="btn" href="${many ? areaKakao : st.kakao}" target="_blank" rel="noopener"><span class="brand k" aria-hidden="true"></span>${many ? '카카오맵 전체' : '카카오맵'}</a>
      <a class="btn" href="${many ? areaNaver : st.naver}" target="_blank" rel="noopener"><span class="brand n" aria-hidden="true"></span>${many ? '네이버지도 전체' : '네이버지도'}</a>
    </div>
  </article>`;
}
function renderDeals(){
  const q = norm(state.q);
  const qf = q.replace(/\s+/g, '');
  let items = DEALS.filter(b => {
    if (state.sub === 'live' && !b.live) return false;
    if (state.sub !== 'all' && state.sub !== 'live' && b.cat !== state.sub) return false;
    if (!q) return true;
    const hay = dealHay(b);
    return hay.includes(q) || hay.replace(/\s+/g, '').includes(qf);
  });
  if (state.pos){
    items = items.slice().sort((a, b) => {
      if (a.live !== b.live) return a.live ? -1 : 1;
      const da = dealDist(a), db = dealDist(b);
      return (da === null ? 1e12 : da) - (db === null ? 1e12 : db);
    });
  }
  const liveN = items.filter(b => b.live).length;
  const t = TIER_MAP[state.tier];
  const subLabel = state.sub === 'all' ? '' : (t.subs.find(s => s[0] === state.sub) || [])[1];
  const where = subLabel ? `<span class="where">${subLabel}</span> ` : '';
  el.count.innerHTML = `${where}<b>${items.length}</b>개 브랜드 · 이벤트 중 <b>${liveN}</b>곳${q ? ' 검색' : ''}`;
  if (!items.length){
    el.list.innerHTML = `<div class="empty">${svg('none')}<p>조건에 맞는 내주변 할인이 없습니다. 업종을 바꾸거나 검색어를 지워 보세요.</p></div>`;
    return;
  }
  const parts = [];
  if (liveN){
    parts.push(`<h2 class="grp" style="--tint:#ffe9d8;--c:#a8450f"><span class="gi">${svg('star')}</span>지금 이벤트 중<span class="gn">${liveN}곳</span><span class="rule"></span></h2>`);
    parts.push(`<div class="grid">${items.filter(b => b.live).map(dealCard).join('')}</div>`);
  }
  const rest = items.filter(b => !b.live);
  if (rest.length){
    parts.push(`<h2 class="grp" style="--tint:#f1f3ee;--c:#79847e"><span class="gi">${svg('none')}</span>공식 이벤트 확인 안 됨<span class="gn">${rest.length}곳</span><span class="rule"></span></h2>`);
    parts.push(`<div class="grid">${rest.map(dealCard).join('')}</div>`);
  }
  el.list.innerHTML = parts.join('');
}

/* ── 버스 시간표 ── */
const BANDS = [['am','오전','12시 전'],['pm','오후','12시 ~ 18시'],['ev','저녁','18시 이후']];
const bandOf = t => { const h = parseInt(String(t).slice(0, 2), 10); return h < 12 ? 'am' : (h < 18 ? 'pm' : 'ev'); };
const ROUTE_SET = new Set(ROUTE_NOS);
const routeKey = no => String(no || '').replace(/[^0-9]/g, '');
/* 네이버지도 버스: 거제 시내버스 실시간 위치(노선별 도착·차량 위치) */
/* 버스 노선·실시간 위치: 모바일은 네이버지도 모바일 버스 검색, PC는 네이버지도 PC 검색 */
const naverBusHref = q => { const e = encodeURIComponent(q); return /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) ? 'https://m.map.naver.com/bus/search?query=' + e : 'https://map.naver.com/p/search/' + e; };
const naverBusUrl = no => naverBusHref('거제 ' + no + '번 버스');
const naverBusFromK = (k, no) => { let q = ''; if (k) { const m = /^https:\/\/map\.naver\.com\/p\/search\/(.+)$/.exec(k) || /^https:\/\/map\.kakao\.com\/\?q=(.+)$/.exec(k); if (m) { try { q = decodeURIComponent(m[1]); } catch(e){} } } return q ? naverBusHref(q) : naverBusUrl(no); };
function liveBtn(no, cls){
  const k = routeKey(no);
  if (!k) return '';
  const tip = k + '번 버스 실시간 위치 — 네이버지도에서 지금 어디 있는지 확인';
  return `<a class="${cls || 'rtbtn'} live" href="${naverBusUrl(k)}" target="_blank" rel="noopener" title="${tip}" aria-label="${tip}">실시간 위치</a>`;
}

function routeBtn(no){
  const k = routeKey(no);
  if (!k || !ROUTE_SET.has(k)) return '<span class="rtna">—</span>';
  return `<span class="rtmaps"><button class="rtbtn" type="button" data-route="${k}" aria-label="${k}번 노선도 보기">노선도</button>${liveBtn(k)}</span>`;
}
function rnoCell(no){
  const raw = String(no == null ? '' : no).trim();
  const num = raw.replace(/\*/g, '');
  if (!num) return '<span class="rtna">—</span>';
  const peak = raw.indexOf('*') > -1;
  const known = ROUTE_SET.has(num);
  const on = isFav('cbus:' + num);
  const tv = raw.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const star = '<button type="button" class="snfav" data-fav="cbus:' + num + '" data-route="' + num + '"'
    + ' aria-pressed="' + on + '" title="' + num + '번 시내버스 즐겨찾기"'
    + ' aria-label="' + num + '번 시내버스 즐겨찾기 ' + (on ? '해제' : '추가') + '">' + (on ? '★' : '☆') + '</button>';
  return star + '<button type="button" class="sn rlink' + (peak ? ' peak' : '') + (known ? '' : ' unk') + (on ? ' fv' : '') + '"'
    + ' data-route="' + num + '" title="' + num + '번 노선 정류장 지도·실시간 버스 위치" aria-label="' + num + '번 노선도 보기">'
    + tv + '</button>';
}
function busBody(rows){
  return BANDS.map(([k, label, sub]) => {
    const items = rows.filter(r => bandOf(r.t) === k);
    if (!items.length) return '';
    return `<tr class="bd"><td colspan="2">${label}<i>${sub}</i></td></tr>`
      + items.map(r => `<tr><td class="xt0">${r.t}</td>`
          + `<td class="xc">${rnoCell(r.no)}<span class="xvia">${r.via || ''}</span></td></tr>`).join('');
  }).join('');
}
function busTable(dir, dirCls, path, rows){
  return `<div class="xtbox">
    <p class="xthead"><span class="xdir ${dirCls}">${dir}</span><span class="xpath">${path}</span><span class="tcnt">${rows.length}편</span></p>
    <table class="xtab ct"><thead><tr><th>출발</th><th>노선 · 경유</th></tr></thead>
      <tbody>${busBody(rows)}</tbody></table>
  </div>`;
}
function busCard(title, badge, inner){
  return `<section class="xcard acc" data-open="false">
    <button class="acc-h" type="button" aria-expanded="false">
      <span class="xh2" role="heading" aria-level="2">${title}</span>
      <span class="xbadge">${badge}</span>
      <span class="tg" aria-hidden="true">▾</span>
    </button>
    <div class="acc-b">${inner}</div>
  </section>`;
}
function busCount(sub){
  if (sub === 'inter') return TERM_ROUTES.length;
  return CITY_ROUTES.length;
}
function renderBus(){ if (state.sub === 'inter') renderInter(); else renderCity(); }

const CITY_ROUTES = ((DATA.bus || {}).routes || []).slice();
function cityRouteRow(r){
  const no = String(r.no);
  const dir = (r.dirs || []).map(d => termEsc(d)).join(' / ');
  const span = (r.first && r.last) ? (r.first + '~' + r.last) : '';
  return '<div class="rtline">'
    + '<button type="button" class="sn rlink" data-route="' + termEsc(no) + '" title="' + termEsc(no) + '번 노선 정류장 지도·실시간 버스 위치" aria-label="' + termEsc(no) + '번 노선도 보기"><b>' + termEsc(no) + '</b></button>'
    + '<div class="rtmeta"><span class="rtdir">' + (dir || termEsc(r.tp || '시내버스')) + '</span>'
    + (span ? '<span class="rtspan">' + span + '</span>' : '') + '</div>'
    + '<a class="rtbtn live" href="' + naverBusUrl(no) + '" target="_blank" rel="noopener">실시간</a>'
    + '</div>';
}
function cityCard(){
  const list = CITY_ROUTES.slice().sort((a, b) => {
    const na = Number(String(a.no).replace(/\D/g, '')), nb = Number(String(b.no).replace(/\D/g, ''));
    return (na - nb) || String(a.no).localeCompare(String(b.no), 'ko', { numeric:true });
  });
  return busCard('거제 시내버스 노선 ' + list.length + '개',
    'TAGO 2026-12-12 기준',
    '<div class="rtlines">' + list.map(cityRouteRow).join('') + '</div>');
}

/* ── 기차·터미널 안내 (거제는 철도 없음 — 가까운 역 마산·창원) ─────────── */
function trainCard(){
  const ts = (DATA.trains || []);
  if (!ts.length) return '';
  const rows = ts.map(t => '<div class="rtline"><b>' + termEsc(t.name) + '</b>'
    + '<div class="rtmeta"><span class="rtdir">' + termEsc(t.line || '') + ' · ' + termEsc(t.addr || '') + '</span>'
    + (t.note ? '<span class="rtspan">' + termEsc(t.note) + '</span>' : '') + '</div></div>').join('');
  return busCard('기차역 ' + ts.length + '곳', DATA.train_note || '코레일 시간표 기준', '<div class="rtlines">' + rows + '</div>');
}

function renderCity(){
  el.count.innerHTML = '';
  el.list.innerHTML = nsShell() + cityCard() + trainCard();
  nstopBind();
}

/* ── 거제터미널 출발 노선: 검색 · 시간대/종류 필터 · 카드 ───────────── */
function termMatch(r){
  if (TERM_ST.kind !== 'all' && r.kind !== TERM_ST.kind) return false;
  const q = TERM_ST.q.trim().toLowerCase();
  if (!q) return true;
  const hay = (r.dest + ' ' + (r.srch || '') + ' ' + r.kind).toLowerCase();
  return q.split(/\s+/).every(t => hay.indexOf(t) > -1);
}
function termGroups(r){
  const src = (r.dirs && r.dirs.length) ? r.dirs : [{d: '', p: '', t: r.times}];
  return src.map(g => ({
    d: g.d || '',
    p: g.p || '',
    items: (g.t || []).map(x => Array.isArray(x) ? {t: x[0], a: x[1] || ''} : {t: x, a: ''})
  }));
}
function termTimesOf(r){
  const all = termGroups(r).reduce((acc, g) => acc.concat(g.items.map(it => it.t)), []);
  return TERM_ST.band === 'all' ? all : all.filter(t => termBandOf(t) === TERM_ST.band);
}
function termCard(r){
  const groups = termGroups(r);
  const cls = r.kind === '고속' ? 'fx' : (r.kind === '공항' ? 'ap' : 'ix');
  const inBand = it => TERM_ST.band === 'all' || termBandOf(it.t) === TERM_ST.band;
  const shownOf = g => g.items.filter(inBand);
  const total = groups.reduce((n, g) => n + g.items.length, 0);
  const shown = groups.reduce((n, g) => n + shownOf(g).length, 0);
  /* 방향이 둘 이상이면 방향별 편수(상행 4회 · 하행 4회)를, 한 방향이면 하루 편수를 적는다. */
  const counts = groups.filter(g => g.d).map(g => g.d + ' ' + shownOf(g).length + '회').join(' · ')
    || (TERM_ST.band === 'all' ? '하루 ' + total + '회' : termBandLabel(TERM_ST.band) + ' ' + shown + '회');
  const meta = [r.fare, r.dur, counts].filter(Boolean).join(' · ');
  const many = shown > 12;
  const chip = it => it.a
    ? `<span class="tt pt"><b>${it.t}</b><span class="tarr">→ ${it.a}</span></span>`
    : `<span class="tt">${it.t}</span>`;
  const groupHtml = g => {
    const its = shownOf(g);
    const body = its.length ? its.map(chip).join('')
      : `<span class="tt none">${TERM_ST.band === 'all' ? '등록된 출발 시각 없음' : '이 시간대 출발 없음'}</span>`;
    const head = (g.d || g.p)
      ? `<p class="tdir-h">${g.d ? `<span class="tdir-t${g.d === '하행' ? ' down' : ''}">${termEsc(g.d)}</span>` : ''}${g.p ? `<span class="tdir-p">${termEsc(g.p)}</span>` : ''}</p>`
      : '';
    return `<div class="tdir">${head}<div class="tc-times${many ? ' many' : ''}">${body}</div></div>`;
  };
  return `<article class="tcard" data-open="false" data-kind="${r.kind}">
    <div class="tc-h"><span class="tbadge ${cls}">${r.kind}</span><b class="tc-d">${termEsc(r.dest)}</b>${favBtn('bus:' + r.id, true, false)}</div>
    <p class="tc-m">${meta}</p>
    ${r.note ? `<p class="tc-note">${termEsc(r.note)}</p>` : ''}
    <div class="tdirs">${groups.map(groupHtml).join('')}</div>
    <div class="tc-f">
      ${many ? `<button class="tmore" type="button" data-label="${shown}회 모두 보기">${shown}회 모두 보기</button>` : ''}
      <a class="tbook" href="${TERM_BOOK[r.book]}" target="_blank" rel="noopener">예매하기</a>
    </div>
  </article>`;
}
function termUI(){
  const chip = (key, val, label) => `<button type="button" class="tchip" data-${key}="${val}" aria-pressed="${TERM_ST[key] === val}">${label}</button>`;
  return `<div class="term">
    <div class="tsearch${TERM_ST.q ? ' has-q' : ''}">
      <span class="tsic"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.6"/><path d="m15.7 15.7 4.6 4.6"/></svg></span>
      <input id="tq" type="search" inputmode="search" autocomplete="off" placeholder="노선 검색 (예: 서울, 인천공항, 대전)" aria-label="노선 검색" value="${termEsc(TERM_ST.q)}">
      <button class="tclear" type="button" aria-label="검색어 지우기">×</button>
    </div>
    <div class="tchips" role="group" aria-label="시간대">${TERM_BANDS.map(b => chip('band', b[0], b[1])).join('')}</div>
    <div class="tchips" role="group" aria-label="노선 종류">${TERM_KINDS.map(k => chip('kind', k[0], k[1])).join('')}</div>
    <div class="tlist" id="tlist"></div>
  </div>`;
}
function termListRender(){
  const box = document.getElementById('tlist');
  if (!box) return;
  const list = TERM_ROUTES.filter(termMatch);
  box.innerHTML = list.length
    ? list.map(termCard).join('')
    : '<div class="empty"><p>조건에 맞는 노선이 없습니다. 도착지를 다시 입력하거나 켜 둔 필터를 한 번 더 눌러 해제해 보세요.</p></div>';
}
function termBind(){
  const q = document.getElementById('tq');
  const wrap = document.querySelector('#list .tsearch');
  if (q){
    q.addEventListener('input', () => {
      TERM_ST.q = q.value;
      if (wrap) wrap.classList.toggle('has-q', !!q.value);
      termListRender();
    });
  }
  const clr = document.querySelector('#list .tclear');
  if (clr) clr.addEventListener('click', () => {
    if (!q) return;
    q.value = ''; TERM_ST.q = '';
    if (wrap) wrap.classList.remove('has-q');
    termListRender(); q.focus();
  });
  document.querySelectorAll('#list .tchip').forEach(b => b.addEventListener('click', () => {
    const key = b.dataset.band !== undefined ? 'band' : 'kind';
    const val = key === 'band' ? b.dataset.band : b.dataset.kind;
    /* 켜진 칩을 한 번 더 누르면 해제(전체 시간대·전체 종류)된다. */
    const next = b.getAttribute('aria-pressed') === 'true' ? 'all' : val;
    TERM_ST[key] = next;
    document.querySelectorAll('#list .tchip[data-' + key + ']').forEach(x => x.setAttribute('aria-pressed', String(x.dataset[key] === next)));
    termListRender();
  }));
}
function renderInter(){
  nstopStop();
  el.count.innerHTML = '';
  el.list.innerHTML = termUI();
  termListRender();
  termBind();
}

/* ── 내 위치 가까운 순 ─────────────────────────────────── */
const COORD = {};
ALL.forEach(o => { if (o.lat && o.lng) COORD[o.n] = [o.lat, o.lng]; });
function hav(a, b){
  const R = 6371000, d2r = Math.PI / 180;
  const dLat = (b[0] - a[0]) * d2r, dLng = (b[1] - a[1]) * d2r;
  const s = Math.sin(dLat / 2) ** 2 + Math.cos(a[0] * d2r) * Math.cos(b[0] * d2r) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(s));
}
function distOf(o){
  const c = COORD[o.n];
  if (!c || !state.pos) return null;
  return hav([state.pos.lat, state.pos.lng], c);
}
function fmtDist(m){ return m < 950 ? '약 ' + (Math.round(m / 10) * 10).toLocaleString('ko-KR') + 'm' : '약 ' + (m / 1000).toFixed(1) + 'km'; }
function markDistances(){
  document.querySelectorAll('#list article.card').forEach(card => {
    const h = card.querySelector('h3'); if (!h) return;
    const m = (state.pos && COORD[h.textContent]) ? distOf({ n: h.textContent }) : null;
    if (m === null) return;
    const b = document.createElement('span');
    b.className = 'distb' + (m <= 500 ? ' near' : '');
    b.textContent = fmtDist(m);
    const chip = card.querySelector('.card-id .chip');
    (chip ? chip.parentNode : card).appendChild(b);
  });
}
function renderNearby(q){
  let items = [];
  BLOCKS[state.tier].forEach(key => { items = items.concat(blockItems(key, state.tier, q)); });
  items.sort((a, b) => {
    const da = distOf(a), db = distOf(b);
    return (da === null ? 1e12 : da) - (db === null ? 1e12 : db);
  });
  const t = TIER_MAP[state.tier];
  const subLabel = state.sub === 'all' ? '' : ((t.subs.find(x => x[0] === state.sub) || [])[1] || '');
  const where = state.tier === 'all' ? '' : `<span class="where">${t.label}${subLabel ? ' · ' + (state.tier === 'kids' ? (KID_BAND_MAP[state.sub] || subLabel) : subLabel) : ''}${(state.tier === 'kids' && state.kt !== 'all') ? ' · <span class="ktlb">' + (KID_TYPE_MAP[state.kt] || '') + '</span>' : ''}</span> `;
  el.count.innerHTML = `${where}<b>${items.length}</b>곳을 가까운 순으로 정리했습니다`;
  if (!items.length){
    el.list.innerHTML = `<div class="empty">${svg('none')}<p>조건에 맞는 곳이 없습니다. 다른 검색어나 분류를 골라 보세요.</p></div>`;
    return;
  }
  const cardOf = o => isKid(o) ? kidCard(o) : placeCard(o);
  el.list.innerHTML = `<p class="nearhead">📍 내 위치에서 가까운 순<span class="nc">${items.length}곳</span></p>`
    + `<div class="grid">${items.map(cardOf).join('')}</div>`;
}
const geobtn = document.getElementById('geobtn');
const geomsg = document.getElementById('geomsg');
const geoState = { on:false, busy:false };
function geoUI(){
  if (!geobtn) return;
  geobtn.setAttribute('aria-pressed', geoState.on ? 'true' : 'false');
  geobtn.disabled = geoState.busy;
  const tx = geobtn.querySelector('.gtx');
  if (tx) tx.textContent = geoState.busy ? '위치 확인 중…' : (geoState.on ? '정렬 중' : '내 위치');
}
function geoMsg(t, warn){
  if (!geomsg) return;
  geomsg.textContent = t || '';
  geomsg.className = 'geomsg' + (warn ? ' warn' : '');
}
if (geobtn) geobtn.addEventListener('click', () => {
  if (geoState.on){
    geoState.on = false; state.pos = null; geoUI(); geoMsg('기본 순서로 보여드립니다.', false); render(); return;
  }
  if (!navigator.geolocation){
    geoMsg('이 브라우저에서는 위치 기능을 쓸 수 없어 기본 순서로 보여드립니다.', true); return;
  }
  geoState.busy = true; geoUI(); geoMsg('현재 위치를 확인하는 중입니다…', false);
  navigator.geolocation.getCurrentPosition(p => {
    geoState.busy = false; geoState.on = true;
    state.pos = { lat: p.coords.latitude, lng: p.coords.longitude };
    geoUI(); geoMsg('현재 위치에서 가까운 순입니다. 카드마다 거리를 표시했어요.', false);
    render();
  }, err => {
    geoState.busy = false; geoState.on = false; state.pos = null; geoUI();
    const e = err && err.code;
    /* 위치 차단(err.code 1)은 버스 탭과 똑같이 안내 팝업을 매번 띄운다 */
    if (e === 1) nsLocAlarm(function(){ geobtn.click(); });
    geoMsg(e === 1 ? '위치 권한이 거부되어 기본 순서로 보여드립니다. 주소창의 위치 권한을 허용하면 가까운 순으로 볼 수 있어요.'
      : e === 3 ? '위치 확인 시간이 초과됐습니다. 잠시 뒤 다시 눌러 주세요.'
      : '현재 위치를 확인하지 못했습니다. 기본 순서로 보여드립니다.', true);
  });
});



/* ── 🗑️ 쓰레기·폐기물 탭 1차 — 지자체 공식 페이지 확인분만 수록 (2027-01-02) ── */
const WASTE_INFO = {"city": "거제시", "title": "거제시 쓰레기·폐기물 한눈에", "intro": "거제시 공식 안내에서 확인한 내용만 담았습니다. 동네별 수거일·품목별 수수료는 아래 공식 페이지에서 확인하세요.", "sections": [{"city": "거제시", "bulk": {"tag": "대형폐기물", "title": "대형폐기물 신고·배출 방법", "when": "거제시 대형폐기물 인터넷신고(스티커·납부필증 부착) · 자원순환과 055-639-4835", "steps": ["대상: 가구류, 가전제품 등 종량제봉투에 담기 어려운 대형폐기물", "<b>인터넷 신청</b>: 거제시 대형폐기물 인터넷신고 홈페이지에서 품목별·사이즈별 수수료 확인 → 배출 신청 → 스티커·납부필증을 부착해 배출", "신청 후 처리 절차는 인터넷신고 홈페이지 ‘신청처리절차’ 안내를 따릅니다.", "문의: 거제시 자원순환과(자원재활용팀) 055-639-4835, 4837"], "note": "거제시 공식 홈페이지와 대형폐기물 인터넷신고 사이트가 모두 작업 환경에서 접속 차단되어 상세 절차·수수료표는 직접 확인하지 못했습니다(링크 미검증). 수수료는 인터넷신고 홈페이지 ‘품목별 수수료 안내’에서 확인하세요.", "links": [{"label": "거제시 대형폐기물 인터넷신고", "url": "https://geoje.storyweb.co.kr/"}, {"label": "거제시 대형폐기물 안내", "url": "https://www.geoje.go.kr/index.geoje?menuCd=DOM_000008903003007000"}]}, "cards": [{"tag": "폐가전", "title": "폐가전제품 무상방문수거", "when": "평일 운영 · 1599-0903", "bullets": ["TV·냉장고·세탁기·에어컨 등 대형 폐가전은 <b>무상 방문수거</b>로 처리합니다.", "신청: <b>1599-0903</b> 또는 <a href=\"https://www.15990903.or.kr/\" target=\"_blank\" rel=\"noopener noreferrer\">www.15990903.or.kr</a> (평일 운영 · 주말·공휴일 휴무)"], "note": "소형폐가전은 5개 이상 모이면 1599-0903으로 예약해 무상수거, 5개 미만은 동 주민센터·아파트 단지의 폐가전 수거함에 배출합니다."}], "contacts": [{"name": "거제시 자원순환과 자원재활용팀", "note": "대형폐기물 담당(4837)", "tel": "055-639-4835"}, {"name": "거제시 대표전화", "note": "거제시청", "tel": "055-639-4835"}, {"name": "폐가전 무상방문수거", "note": "24시간 접수 · 평일 운영", "tel": "1599-0903"}], "links": [{"label": "거제시 대형폐기물 인터넷신고", "url": "https://geoje.storyweb.co.kr/"}, {"label": "거제시 대형폐기물 안내", "url": "https://www.geoje.go.kr/index.geoje?menuCd=DOM_000008903003007000"}]}], "sources": [{"label": "거제시 대형폐기물 인터넷신고", "url": "https://geoje.storyweb.co.kr/"}, {"label": "거제시 대형폐기물 안내", "url": "https://www.geoje.go.kr/index.geoje?menuCd=DOM_000008903003007000"}], "unknown": "확인일: 2027-01-02 · 동네별 배출 요일·세부 수수료는 지자체 공식 페이지에서 확인해 주세요"};
function wstTel(t){ return String(t || '').replace(/[^0-9+]/g, ''); }
function wstLinkHtml(l){ return `<a class="wst-link ext" href="${l.url}" target="_blank" rel="noopener noreferrer">${l.label}</a>`; }
function renderWaste(){
  const w = WASTE_INFO;
  const multi = w.sections.length > 1;
  const secs = w.sections.map(s => {
    const b = s.bulk;
    const bulk = `<section class="wst-card">`
      + `<h3 class="wst-sec-t"><span class="wst-tag">${b.tag}</span>${b.title}</h3>`
      + (b.when ? `<p class="wst-when">${b.when}</p>` : '')
      + `<ol class="wst-steps">${b.steps.map(x => `<li>${x}</li>`).join('')}</ol>`
      + (b.note ? `<p class="wst-note">${b.note}</p>` : '')
      + (b.links && b.links.length ? `<div class="wst-links">${b.links.map(wstLinkHtml).join('')}</div>` : '')
      + `</section>`;
    const cards = s.cards.map(c => `<section class="wst-card">`
      + `<h3 class="wst-sec-t"><span class="wst-tag">${c.tag}</span>${c.title}</h3>`
      + (c.when ? `<p class="wst-when">${c.when}</p>` : '')
      + `<ul class="wst-list">${c.bullets.map(x => `<li>${x}</li>`).join('')}</ul>`
      + (c.note ? `<p class="wst-note">${c.note}</p>` : '')
      + `</section>`).join('');
    const contacts = `<section class="wst-card">`
      + `<h3 class="wst-sec-t"><span class="wst-tag">문의</span>담당 부서 · 전화번호</h3>`
      + `<ul class="wst-contact">${s.contacts.map(c => `<li><b>${c.name}</b>${c.note ? ' · ' + c.note : ''}${c.tel ? ` <a href="tel:${wstTel(c.tel)}">${c.tel}</a>` : ''}</li>`).join('')}</ul>`
      + `</section>`;
    const links = (s.links && s.links.length ? `<section class="wst-card">`
      + `<h3 class="wst-sec-t"><span class="wst-tag">바로가기</span>공식 쓰레기 배출 안내</h3>`
      + `<div class="wst-links">${s.links.map(wstLinkHtml).join('')}</div>`
      + `</section>` : '');
    return (multi ? `<h3 class="wst-city">${s.city}</h3>` : '') + bulk + cards + contacts + links;
  }).join('');
  const src = `<div class="wst-src">`
    + `<p><b>출처</b> · ${w.sources.map(s => `<a href="${s.url}" target="_blank" rel="noopener noreferrer">${s.label}</a>`).join(' · ')}</p>`
    + `<p>${w.unknown}</p>`
    + `<p><a class="wst-sports" href="./guide/sports/">운동·체육 정보 보기 →</a></p>`
    + `</div>`;
  el.list.innerHTML = `<div class="wst">`
    + `<div class="wst-head"><h2>${w.title}</h2><p>${w.intro}</p></div>`
    + secs + src + `</div>`;
  el.count.innerHTML = `<span class="where">쓰레기·폐기물</span> <b>${w.city}</b> 공식 안내`;
}

function render(){
  if (state.tier === 'fav') renderFav();
  else if (state.tier === 'hotdeal') renderHotdeal();
  else if (state.tier === 'bus') renderBus();
  else if (state.tier === 'events') renderEvents();
  else if (state.tier === 'deal') renderDeals();
  else if (state.tier === 'waste') renderWaste();
  else renderPlaces();
  markDistances();
}

function renderAll(){
  renderTabs(); renderSubs(); render();
}

/* 탭을 바꾸면 새 목록이 탭바 바로 아래, 처음부터 보이게 한다.
   sticky 툴바는 화면에 붙어 있는 동안 offsetTop이 '지금 붙은 위치'로 바뀌기 때문에
   예전의 `window.scrollY > tb.offsetTop` 조건은 스크롤 중에는 성립하지 않았다. */
function scrollListTop(){
  const tb = document.querySelector('.toolbar');
  if (!tb) return;
  const stick = parseFloat(getComputedStyle(tb).top) || 0;
  /* 아직 목록 맨 위(탭바가 붙기 전)에 있으면 아무것도 하지 않는다 — 초기 로드·맨 위에서의 불필요한 점프 방지 */
  if (tb.getBoundingClientRect().top > stick + 1) return;
  const de = document.documentElement, keep = de.style.scrollBehavior;
  de.style.scrollBehavior = 'auto';            /* html{scroll-behavior:smooth}를 잠시 끄고 즉시 이동 */
  void de.offsetHeight;                        /* 같은 태스크에서도 smooth가 즉시 꺼지도록 강제 리플로우 */
  window.scrollTo({ top: 0, behavior: 'auto' });
  const y = Math.round(tb.getBoundingClientRect().top);   /* 붙기 전, 툴바의 실제 문서 위치 */
  /* 목표를 y로 두면 sticky 툴바 높이(stick)만큼 첫 줄이 가려지므로 그만큼 빼 준다 */
  if (y > stick) window.scrollTo({ top: y - stick, behavior: 'auto' });
  void de.offsetHeight;
  de.style.scrollBehavior = keep;
}

function selectTier(id){
  try{ statTab(id); }catch(e){}
  state.tier = id; state.sub = id === 'bus' ? 'city' : 'all'; state.evm = 'all'; state.evt = 'all'; state.kt = 'all';
  el.q.placeholder = id === 'fav' ? '즐겨찾기에서 검색'
    : id === 'deal' ? '브랜드·이벤트·매장 검색'
    : id === 'events' ? '축제·공연·지역 검색'
    : id === 'kids' ? '나들이·지역·연령 검색'
    : '이름·진료과·지역 검색';
  const gr = document.querySelector('.georow');
  /* 내 위치 버튼은 히어로에 늘 보이게 둔다 (2026-12-15) */
  if (geoState.on && (id === 'bus' || id === 'events' || id === 'fav')) geoMsg('', false);
  if (id === 'bus' || id === 'fav' || id === 'waste'){ state.q = ''; el.q.value = ''; el.searchbox.classList.remove('has-q'); }
  el.searchbox.style.display = (id === 'bus' || id === 'hotdeal' || id === 'waste') ? 'none' : '';
  if (el.searchrow) el.searchrow.classList.toggle('solo', id === 'bus' || id === 'hotdeal' || id === 'waste');
  renderAll();
  scrollListTop();
}

el.tabs.addEventListener('click', e => {
  const b = e.target.closest('[data-tier]');
  if (!b) return;
  if (b.dataset.tier === state.tier){
    if (state.sub !== 'all' || state.evm !== 'all' || state.evt !== 'all' || state.kt !== 'all'){ state.sub = state.tier === 'bus' ? 'city' : 'all'; state.evm = 'all'; state.evt = 'all'; state.kt = 'all'; renderAll(); }
    return;
  }
  selectTier(b.dataset.tier);
});
el.tabs.addEventListener('keydown', e => {
  if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
  const list = [...el.tabs.querySelectorAll('.tab')];
  const i = list.findIndex(t => t.getAttribute('aria-selected') === 'true');
  const next = list[(i + (e.key === 'ArrowRight' ? 1 : list.length - 1)) % list.length];
  if (next){ e.preventDefault(); next.focus(); next.click(); }
});
/* 검색창 옆 작은 별 → 즐겨찾기 화면(⭐ 목록 그대로). 다시 누르면 보던 탭으로 돌아간다. */
let favBack = 'clinic';
if (el.favstar) el.favstar.addEventListener('click', () => {
  if (state.tier === 'fav'){
    selectTier(TIER_MAP[favBack] ? favBack : 'clinic');
  } else {
    favBack = TIER_MAP[state.tier] ? state.tier : 'clinic';
    selectTier('fav');
  }
});
el.list.addEventListener('click', e => {
  const tm = e.target.closest('.tmore');
  if (tm){
    const tcard = tm.closest('.tcard');
    if (tcard){
      const open = tcard.dataset.open === 'true';
      tcard.dataset.open = String(!open);
      tm.textContent = open ? (tm.dataset.label || '더 보기') : '접기';
    }
    return;
  }
  const more = e.target.closest('.brmore');
  if (more){
    const card = more.closest('.dcard');
    if (card) card.querySelectorAll('.brlist li[data-more="1"]').forEach(li => li.hidden = false);
    more.remove();
    return;
  }
  const h = e.target.closest('.acc-h');
  if (!h) return;
  const box = h.closest('.acc');
  if (!box) return;
  const open = box.getAttribute('data-open') === 'true';
  box.setAttribute('data-open', open ? 'false' : 'true');
  h.setAttribute('aria-expanded', String(!open));
});
el.subs.addEventListener('click', e => {
  const b = e.target.closest('button[data-sub],button[data-m],button[data-t],button[data-kt]');
  if (!b) return;
  if (b.dataset.sub !== undefined){
    /* 버스노선표의 시내버스 / 시외·고속·공항은 보기 모드라 항상 하나가 켜져 있다. */
    if (state.tier === 'bus'){
      if (b.dataset.sub === state.sub) return;
      state.sub = b.dataset.sub; renderSubs(); render(); return;
    }
    /* 켜진 칩을 한 번 더 누르면 해제되어 그 탭의 모든 항목을 본다. */
    state.sub = b.dataset.sub === state.sub ? 'all' : b.dataset.sub;
    renderSubs(); render(); return;
  }
  if (b.dataset.kt !== undefined){
    /* 유형 칩 — 거리와 AND 조합. 켜진 유형을 다시 누르면 유형 전체 */
    state.kt = b.dataset.kt === state.kt ? 'all' : b.dataset.kt;
    renderSubs(); render(); return;
  }
  if (b.dataset.m !== undefined){
    state.evm = b.dataset.m === state.evm ? 'all' : b.dataset.m;
    renderSubs(); render(); return;
  }
  if (b.dataset.t !== undefined){
    /* 켜진 칩을 한 번 더 누르면 해제되어 소분류 전체를 본다. */
    state.evt = b.dataset.t === state.evt ? 'all' : b.dataset.t;
    renderSubs(); render(); return;
  }
});
el.q.addEventListener('input', () => {
  state.q = el.q.value;
  el.searchbox.classList.toggle('has-q', !!state.q);
  render();
});
el.clear.addEventListener('click', () => {
  el.q.value = ''; state.q = ''; el.searchbox.classList.remove('has-q'); render(); el.q.focus();
});
document.getElementById('totop').addEventListener('click', e => {
  e.preventDefault(); window.scrollTo({ top:0, behavior:'smooth' });
});
(function(){
  const init = () => {
    const fab = document.getElementById('totopFab');
    if (!fab || fab.dataset.nsBound) return;
    fab.dataset.nsBound = '1';
    const sync = () => fab.classList.toggle('on', (window.scrollY || window.pageYOffset || 0) > 420);
    window.addEventListener('scroll', sync, { passive:true });
    fab.addEventListener('click', () => window.scrollTo({ top:0, behavior:'smooth' }));
    sync();
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();


/* ══ 즐겨찾기 · 지금 문 연 곳 · 홈 화면에 추가 ══════ */
const FAV_KEY = 'geoje_favs';
let favs = new Set();
try { const raw = localStorage.getItem(FAV_KEY); if (raw) favs = new Set(JSON.parse(raw)); } catch(e){}
function isFav(id){ return favs.has(id); }
function saveFavs(){ try { localStorage.setItem(FAV_KEY, JSON.stringify([...favs])); } catch(e){} }
function toggleFav(id){ if (favs.has(id)) favs.delete(id); else favs.add(id); saveFavs(); }
function favBtn(id, small, asSpan){
  const on = isFav(id);
  const safe = String(id).replace(/&/g, '&amp;').replace(/"/g, '&quot;');
  const tag = asSpan ? 'span' : 'button';
  const attrs = asSpan ? ' role="button" tabindex="0"' : ' type="button"';
  return `<${tag} class="fav${small ? ' sp' : ''}"${attrs} data-fav="${safe}" aria-pressed="${on}"
    aria-label="${on ? '즐겨찾기 해제' : '즐겨찾기 추가'}: ${safe}">${on ? '★' : '☆'}</${tag}>`;
}
function favCityCount(){ let n = 0; favs.forEach(x => { if (String(x).indexOf('cbus:') === 0) n++; }); return n; }
function favBusCount(){ let n = 0; favs.forEach(x => { const s = String(x); if (s.indexOf('bus:') === 0 || s.indexOf('cbus:') === 0) n++; }); return n; }
function favPlaceCount(){ return Math.max(0, favs.size - favBusCount()); }
function syncBusFavMarks(){
  document.querySelectorAll('#list .sn.rlink[data-route], #list .nno[data-route]').forEach(b => {
    b.classList.toggle('fv', isFav('cbus:' + b.dataset.route));
  });
}
function updateFavButtons(){
  document.querySelectorAll('[data-fav]').forEach(b => {
    const on = isFav(b.dataset.fav);
    b.setAttribute('aria-pressed', String(on));
    b.textContent = on ? '★' : '☆';
    b.setAttribute('aria-label', (on ? '즐겨찾기 해제' : '즐겨찾기 추가') + ': ' + b.dataset.fav);
  });
}

/* ── 지금 문 연 곳: 한국시간 기준, 검증된 운영시간(hx)만 계산 ── */
function kstNow(){
  try {
    const p = new Intl.DateTimeFormat('en-US', { timeZone:'Asia/Seoul', weekday:'short', hour:'2-digit', minute:'2-digit', hour12:false }).formatToParts(new Date());
    const wd = { Sun:0, Mon:1, Tue:2, Wed:3, Thu:4, Fri:5, Sat:6 }, o = {};
    p.forEach(x => { o[x.type] = x.value; });
    let h = parseInt(o.hour, 10); if (h === 24) h = 0;
    return { day: wd[o.weekday], mins: h * 60 + parseInt(o.minute, 10) };
  } catch(e){ return null; }
}
function hxParse(hx){
  if (!hx) return null;
  if (hx === 'always') return 'always';
  const out = [];
  hx.split(';').forEach(part => {
    const m = part.trim().match(/^([0-6](?:-[0-6])?)\s+(\d{2}):(\d{2})-(\d{2}):(\d{2})$/);
    if (!m) return;
    const a = m[1].split('-').map(Number), days = [];
    if (a.length === 1) days.push(a[0]);
    else { let i = a[0]; for (let k = 0; k < 7; k++){ days.push(i); if (i === a[1]) break; i = (i + 1) % 7; } }
    out.push({ days, s: (+m[2]) * 60 + (+m[3]), e: (+m[4]) * 60 + (+m[5]) });
  });
  return out.length ? out : null;
}
function isOpenNow(p){
  const rule = hxParse(p && p.hx);
  if (!rule) return null;
  if (rule === 'always') return true;
  const now = kstNow(); if (!now) return null;
  const prev = (now.day + 6) % 7;
  for (let i = 0; i < rule.length; i++){
    const r = rule[i];
    if (r.e > r.s){
      if (r.days.indexOf(now.day) > -1 && now.mins >= r.s && now.mins < r.e) return true;
    } else {
      if (r.days.indexOf(now.day) > -1 && now.mins >= r.s) return true;
      if (r.days.indexOf(prev) > -1 && now.mins < r.e) return true;
    }
  }
  return false;
}
/* 지금 문 연 곳 — 병의원·약국 / 마트·편의 / 놀이터·키즈 세 탭에서 쓴다 */
function openCount(tier){
  tier = tier || state.tier;
  if (tier === 'clinic') return ALL.filter(o => (o.cat === 'clinic' || o.cat === 'pharm') && isOpenNow(o) === true).length;
  if (tier === 'mart' || tier === 'park'){
    /* 화면 목록과 같은 묶음(BLOCKS) 기준으로 세야 칩 숫자와 목록 수가 맞는다 */
    const keys = BLOCKS[tier] || [];
    return PLACES.filter(o => keys.indexOf(o.g) > -1 && isOpenNow(o) === true).length;
  }
  return 0;
}

/* ── 홈 화면에 추가 (PWA) ──
   설치 조건(HTTPS + 서비스워커)은 페이지를 읽자마자 갖춰야 한다. 예전에는 </body> 앞 맨 끝
   스크립트에서 등록해, 설치 버튼을 먼저 누르면 beforeinstallprompt 가 아직 오지 않아
   브라우저가 설치 팝업을 띄울 수 없고 안내 모달만 떴다. → 스크립트 맨 앞에서 바로 등록. */
if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(() => {});
let deferredPrompt = null;
let deferredWaits = [];
const IM_STEPS = {
  android: ['크롬은 오른쪽 위 <b>⋮</b> 메뉴를 엽니다.', '<b>홈 화면에 추가</b>(또는 앱 설치)를 누르고 <b>추가</b>를 선택합니다.',
    '삼성 인터넷은 주소창 오른쪽 <b>↓</b> 아이콘을 누르거나, 크롬·삼성 인터넷 메뉴(<b>⋮ / ☰</b>)에서 <b>홈 화면에 추가</b>(또는 앱 설치)를 선택합니다.'],
  samsung: ['주소창 오른쪽의 <b>↓</b>(또는 <b>+</b>) 설치 아이콘을 누릅니다. 아이콘이 없으면 오른쪽 아래 <b>☰</b> 메뉴 → <b>현재 페이지 추가</b> → <b>홈 화면</b>을 고릅니다.',
    '<b>추가</b>를 누르면 홈 화면에 아이콘이 생기고, 앱처럼 전체 화면으로 열립니다.'],
  ios: ['사파리 하단의 <b>공유</b> 버튼을 누릅니다.', '목록에서 <b>홈 화면에 추가</b>를 선택하고 <b>추가</b>를 누릅니다.']
};
function isSamsungBrowser(){ return /SamsungBrowser/i.test(navigator.userAgent || ''); }
function imSteps(os){
  if (os === 'android' && isSamsungBrowser()) return IM_STEPS.samsung;
  return IM_STEPS[os] || IM_STEPS.android;
}
function imRender(os){
  const body = document.getElementById('imosbody');
  if (!body) return;
  body.innerHTML = imSteps(os).map((t, i) => '<div class="im-step"><b>' + (i + 1) + '</b><span>' + t + '</span></div>').join('');
  document.querySelectorAll('#imtabs button').forEach(b => b.setAttribute('aria-selected', String(b.dataset.os === os)));
}
/* 설치 버튼을 눌렀을 때 beforeinstallprompt 가 아직 안 왔으면 잠깐 기다린다. */
function awaitDeferred(ms){
  if (deferredPrompt) return Promise.resolve();
  return new Promise(resolve => {
    let done = false;
    const fin = () => { if (done) return; done = true; clearTimeout(timer); resolve(); };
    const timer = setTimeout(fin, ms);
    deferredWaits.push(fin);
  });
}
function flushDeferredWaits(){
  const list = deferredWaits; deferredWaits = [];
  list.forEach(f => { try { f(); } catch(e){} });
}
/* 안드로이드 인앱 브라우저(카카오톡·당근·네이버·인스타그램·페이스북 등)에서는
   beforeinstallprompt 가 오지 않아 설치 팝업을 띄울 수 없다. → intent:// 로 크롬에 넘긴다. */
const INAPP_RE = /KAKAOTALK|NAVER\(inapp|Instagram|FBAN|FBAV|FB_IAB|Karrot|daangn|Line\/|Twitter|Snapchat|Pinterest|WhatsApp|Threads|musical_ly|everytime/i;
function isIOS(){
  return /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
}
function isInAppAndroid(){
  const ua = navigator.userAgent || '';
  return /Android/i.test(ua) && (INAPP_RE.test(ua) || /;\s*wv\)/i.test(ua));
}
function hereUrl(){ return location.protocol + '//' + location.host + location.pathname + location.search; }
function chromeIntent(){
  return 'intent://' + location.host + location.pathname + location.search +
    '#Intent;scheme=https;package=com.android.chrome;' +
    'S.browser_fallback_url=' + encodeURIComponent(hereUrl()) + ';end';
}
function imCopyUrl(){
  const btn = document.getElementById('imcopy');
  const box = document.getElementById('imurl');
  const url = hereUrl();
  let done = false;
  const ok = () => {
    if (done) return; done = true;
    if (!btn) return;
    if (!btn.dataset.label) btn.dataset.label = btn.textContent;
    btn.textContent = '복사됨 ✓'; btn.classList.add('done');
    setTimeout(() => { btn.textContent = btn.dataset.label; btn.classList.remove('done'); }, 1800);
  };
  const legacy = () => {
    try {
      const ta = document.createElement('textarea');
      ta.value = url; ta.setAttribute('readonly', '');
      ta.style.position = 'fixed'; ta.style.top = '-1000px'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.focus(); ta.select();
      try { ta.setSelectionRange(0, url.length); } catch(e){}
      const copied = document.execCommand('copy');
      document.body.removeChild(ta);
      return copied;
    } catch(e){ return false; }
  };
  const failed = () => {
    if (done) return;
    if (legacy()){ ok(); return; }
    /* 인앱 브라우저가 클립보드를 막는 경우 — 주소를 그대로 보여 주고 길게 눌러 복사하게 한다. */
    done = true;
    if (btn) btn.textContent = '주소를 길게 눌러 복사';
    if (box){ box.hidden = false; box.textContent = url; }
  };
  /* 클립보드 API 가 답하지 않는 인앱 브라우저가 있어 1초 뒤에는 직접 복사로 넘어간다. */
  const guard = setTimeout(failed, 1000);
  if (navigator.clipboard && navigator.clipboard.writeText && window.isSecureContext){
    navigator.clipboard.writeText(url).then(() => { clearTimeout(guard); ok(); },
      () => { clearTimeout(guard); failed(); });
  } else {
    clearTimeout(guard); failed();
  }
}
/* #imodal 은 이 스크립트 뒤에 있으므로, 처음 열 때 한 번만 이벤트를 연결한다. */
let imBound = false;
function imBind(){
  const m = document.getElementById('imodal');
  if (!m || imBound) return;
  imBound = true;
  m.addEventListener('click', e => { if (e.target === m) imClose(); });
  const c = document.getElementById('imclose'); if (c) c.addEventListener('click', imClose);
  const t = document.getElementById('imtabs');
  if (t) t.addEventListener('click', e => { const x = e.target.closest('button[data-os]'); if (x) imRender(x.dataset.os); });
  const cp = document.getElementById('imcopy'); if (cp) cp.addEventListener('click', imCopyUrl);
}
function imOpen(){
  const m = document.getElementById('imodal'); if (!m) return;
  imBind();
  const inapp = isInAppAndroid();
  const ch = document.getElementById('imchrome'), cp = document.getElementById('imcopy'), box = document.getElementById('imurl');
  const url = hereUrl();
  if (ch){
    if (inapp){ ch.href = chromeIntent(); ch.hidden = false; }
    else { ch.hidden = true; ch.removeAttribute('href'); }
  }
  if (cp) cp.hidden = inapp;
  if (box){ box.textContent = url; box.hidden = !inapp; }
  imRender(isIOS() && !inapp ? 'ios' : 'android');
  m.hidden = false;
  const c = document.getElementById('imclose'); if (c) c.focus();
}
function imClose(){ const m = document.getElementById('imodal'); if (m) m.hidden = true; }
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferredPrompt = e; flushDeferredWaits(); });
window.addEventListener('appinstalled', () => { deferredPrompt = null; flushDeferredWaits(); });

/* ── 화면에 별·영업중 배지 붙이기 ── */
const FAV_TIERS = ['clinic','mart','fitness','park','kids'];
function decorateCards(){
  document.querySelectorAll('#list article.card').forEach(card => {
    const h = card.querySelector('.card-top h3');
    if (!h) return;
    const name = h.textContent.replace(/🔥\s*이벤트 중/g, '').trim();
    const top = card.querySelector('.card-top');
    if (top && !top.querySelector('[data-fav]')) top.insertAdjacentHTML('beforeend', favBtn(name));
    const p = ALL.filter(o => o.n === name)[0];
    if (p && isOpenNow(p) === true && !card.querySelector('.badge.opennow')){
      const html = '<span class="badge opennow"><em>●</em>' + (p.hxlabel || '지금 영업중') + '</span>';
      const b = card.querySelector('.badges');
      if (b) b.insertAdjacentHTML('afterbegin', html);
      else {
        const f = card.querySelector('.facts');
        if (f) f.insertAdjacentHTML('beforebegin', '<div class="badges">' + html + '</div>');
      }
    }
  });
}

/* ── 시내버스 노선 (⭐ 즐겨찾기 · 노선 담기) ───────────────────── */
let _cityRoutes = null;
function cityRouteList(){
  if (_cityRoutes) return _cityRoutes;
  const vias = {}, order = [];
  [BUS.city_to, BUS.city_back, BUS.medical].forEach(rows => rows.forEach(r => {
    const raw = String(r.no == null ? '' : r.no).trim();
    if (!/^\d+\*?$/.test(raw)) return;
    const k = raw.replace(/\*/g, '');
    if (!ROUTE_SET.has(k)) return;
    if (!vias[k]){ vias[k] = []; order.push(k); }
    const v = String(r.via || '').trim();
    if (v && vias[k].indexOf(v) < 0 && vias[k].length < 3) vias[k].push(v);
  }));
  order.sort((a, b) => (+a) - (+b));
  _cityRoutes = order.map(k => ({ no: k, via: vias[k].join(' · ') }));
  return _cityRoutes;
}
function cityRouteCard(r){
  return `<article class="card" data-cat="busroute" data-g="city" style="--c:#2f6b8f;--tint:#e8f1f6">
    <div class="card-top">
      <span class="ico">${svg('bus')}</span>
      <div class="card-id"><h3>${r.no}번 시내버스</h3><span class="chip">시내버스 · 거제</span></div>
      ${favBtn('cbus:' + r.no)}
    </div>
    ${r.via ? `<p class="desc">${r.via} 경유</p>` : ''}
    <div class="acts"><button class="btn solid" type="button" data-route="${r.no}">${svg('pin')}노선도</button>${liveBtn(r.no, 'btn')}</div>
  </article>`;
}

/* ── ⭐ 즐겨찾기: 모든 분류의 별표 항목을 한 화면에 ─────────────── */
function favTotal(){ return favs.size; }
function favHead(emo, title, n, unit, c, tint){
  return `<h2 class="grp" style="--tint:${tint};--c:${c}"><span class="gi" style="font-size:14px">${emo}</span>${title}<span class="gn">${n}${unit}</span><span class="rule"></span></h2>`;
}
function favHit(txt, q){
  if (!q) return true;
  const hay = norm(txt);
  return hay.indexOf(q) > -1 || hay.replace(/\s+/g, '').indexOf(q.replace(/\s+/g, '')) > -1;
}
function favEmpty(msg){
  return `<div class="empty">${svg('star')}<p>${msg}</p></div>`;
}
const FAV_GROUPS = [
  ['clinic', '🏥', '병의원·약국', '곳', '#2f6ea8', '#e9f1f8'],
  ['mart', '🛒', '마트·편의', '곳', '#4a6b3f', '#edf3e8'],
  ['fitness', '💪', '운동·체육', '곳', '#4b5a86', '#eceff7'],
  ['park', '🛝', '놀이터·키즈', '곳', '#3f7f4f', '#eaf3ec'],
  ['kids', '🚗', '나들이', '곳', '#3f7f4f', '#eaf3ec']
];
function renderFav(){
  const q = norm(state.q);
  const parts = [];
  FAV_GROUPS.forEach(g => {
    const items = ALL.filter(o => isFav(o.n) && inTier(o, g[0]) && favHit(haystack(o), q));
    if (!items.length) return;
    parts.push(favHead(g[1], g[2], items.length, g[3], g[4], g[5])
      + `<div class="grid">${items.map(o => isKid(o) ? kidCard(o) : placeCard(o)).join('')}</div>`);
  });
  const evs = EVENTS.filter(e => isFav(e.name) && favHit(evHay(e), q));
  if (evs.length) parts.push(favHead('🎉', '축제·공연', evs.length, '건', '#a8450f', '#fdeadd')
    + `<div class="grid">${evs.map(eventCard).join('')}</div>`);
  const ds = DEALS.filter(b => isFav(b.name) && favHit(dealHay(b), q));
  if (ds.length){
    const dc = DEAL_CAT[ds[0].cat] || { c:'#8a5a2f', tint:'#f8efe4' };
    parts.push(favHead('🎁', '내주변할인', ds.length, '개', dc.c, dc.tint)
      + `<div class="grid">${ds.map(dealCard).join('')}</div>`);
  }
  const cr = cityRouteList().filter(r => isFav('cbus:' + r.no) && favHit(r.no + ' ' + r.via, q));
  if (cr.length) parts.push(favHead('🚌', '시내버스 노선', cr.length, '개', '#2f6b8f', '#e8f1f6')
    + `<div class="grid">${cr.map(cityRouteCard).join('')}</div>`);
  const tr = TERM_ROUTES.filter(r => isFav('bus:' + r.id) && favHit(r.dest + ' ' + r.kind + ' ' + (r.srch || ''), q));
  if (tr.length) parts.push(favHead('🚌', '거제터미널 시외·공항', tr.length, '개', '#2f6b8f', '#e8f1f6')
    + `<div class="tlist">${tr.map(termCard).join('')}</div>`);

  el.count.innerHTML = `<span class="where">⭐ 즐겨찾기</span> <b>${favTotal()}</b>개 항목`
    + (q ? ' 검색 결과' : '');
  if (!parts.length){
    el.list.innerHTML = favTotal()
      ? `<div class="empty">${svg('none')}<p>검색어에 맞는 즐겨찾기가 없습니다. 다른 검색어를 입력해 보세요.</p></div>`
      : favEmpty('아직 즐겨찾기한 항목이 없습니다.<br>각 탭에서 ☆를 누르면 여기에 모여서 한눈에 볼 수 있어요!');
    return;
  }
  el.list.innerHTML = parts.join('');
}

/* ── 🔥 실시간핫딜 — hotdeal/deals.json 실시간 카드 (2026-12-11 교체)
   방문자가 탭을 열 때 deals.json 하나만 브라우저에서 직접 fetch한다.
   쿠팡 파트너스 API 호출은 0회라 방문자 수와 무관하게 한도 걱정이 없고,
   값은 매시 갱신되는 최신 핫딜 그대로다. 실패해도 기존 화면은 그대로 둔다. */
const HOTDEAL_JSON = 'https://today-local.com/hotdeal/deals.json';
const HOTDEAL_URL  = 'https://today-local.com/hotdeal/';
/* 앱 모드(홈 화면에 추가해서 연 경우)에서만 hotdeal/?app=1 로 보낸다.
   그 페이지에서만 카드가 intent:// 로 쿠팡 앱에 바로 넘어가고,
   일반 브라우저 접속은 지금처럼 쿠팡 링크로 바로 간다. */
const HD_APP = (() => {
  try {
    return (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches)
      || navigator.standalone === true;
  } catch (e) { return false; }
})();
const HOTDEAL_APP = HOTDEAL_URL + '?app=1';
const hdHome = () => HD_APP ? HOTDEAL_APP : HOTDEAL_URL;
const HD_TTL = 5 * 60 * 1000;   /* 5분 캐시 — 탭을 오갈 때마다 받지 않는다 */
const HD_SHOW = 12;             /* 탭에는 앞 12개만, 나머지는 전체 페이지에서 */
let HD_ITEMS = null, HD_AT = 0, HD_BUSY = false, HD_FAIL = false;

function hdEsc(s){
  return String(s == null ? '' : s).replace(/[&<>"]/g, m => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;' }[m]));
}
function hdHttp(u){ return /^https?:\/\//i.test(String(u || '')) ? String(u) : ''; }
function hdWon(n){
  const v = Math.round(Number(n) || 0);
  return v > 0 ? v.toLocaleString('ko-KR') + '원' : '';
}
let HD_TOTAL = 0;
function hdCard(d){
  const name = hdEsc(d.name || d.title || '핫딜 상품');
  const off = Math.round(Number(d.discount || d.discountRate || 0));
  const price = Math.round(Number(d.price || 0));
  const orig = Math.round(Number(d.originalPrice || 0));
  const img = hdHttp(d.image || d.imageUrl || d.thumbnail);
  const url = HD_APP ? HOTDEAL_APP : (hdHttp(d.url || d.link) || HOTDEAL_URL);
  const imgBadge = off > 0 ? `<span class="hd-badge-img gb">${off}%</span>`
    : (d.rocket ? `<span class="hd-badge-img rk">로켓</span>` : '');
  const tags = [];
  if (d.group) tags.push(`<span class="hd-tag">${hdEsc(d.group)}</span>`);
  if (d.rocket) tags.push(`<span class="hd-tag rk">🚀 로켓배송</span>`);
  if (Array.isArray(d.badges)) {
    for (const b of d.badges.slice(0, 2)) {
      tags.push(`<span class="hd-tag${b==='관측최저'?' hot':''}">${hdEsc(b)}</span>`);
    }
  }
  const priceHtml = off > 0
    ? `<span class="hd-disc">${off}%</span><span class="hd-price">${hdWon(price)}</span>${orig > price ? `<span class="hd-orig">${hdWon(orig)}</span>` : ''}`
    : `<span class="hd-price">${hdWon(price)}</span>`;
  return `<a class="hd-card" href="${hdEsc(url)}" target="_blank" rel="noopener noreferrer sponsored"`
    + ` aria-label="${name} — ${HD_APP ? '쿠팡 최저가 열기 (새 탭)' : '쿠팡에서 최저가 확인 (새 탭)'}">`
    + `<span class="hd-ph">${img ? `<img src="${hdEsc(img)}" alt="" loading="lazy" decoding="async">` : ''}${imgBadge}</span>`
    + `<span class="hd-body">`
    + `<span class="hd-name">🔥 ${name}</span>`
    + (tags.length ? `<span class="hd-tags">${tags.join('')}</span>` : '')
    + `<span class="hd-pricerow">${priceHtml}</span>`
    + `</span>`
    + `<span class="hd-cta">최저가 보기</span></a>`;
}
function hdNote(){
  return `<p class="hd-topnote">이 페이지의 쿠팡 링크는 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.</p>`;
}
function hdTail(){
  return `<a class="hd-all" href="${hdHome()}" target="_blank" rel="noopener noreferrer">전체 ${HD_TOTAL || ''}개 핫딜 더보기 →</a>`;
}
function hdPaint(){
  if (!el || !el.list || state.tier !== 'hotdeal') return;
  const n = HD_ITEMS ? HD_ITEMS.length : 0;
  el.count.innerHTML = `<span class="where">🔥 실시간핫딜</span> <b>${HD_ITEMS ? Math.min(n, HD_SHOW) : '·'}</b>개 상품`;
  if (n){
    const head = `<div class="hd-head"><div class="hd-head-t">🛒 오늘의 쿠팡 최저가</div>`
      + `<a class="hd-head-quiz" href="https://today-local.com/free-quiz/" aria-label="오늘의 무료 공짜 퀴즈·응모 보기">🎁 무료퀴즈 →</a>`
      + `<a class="hd-head-more" href="${hdHome()}" target="_blank" rel="noopener noreferrer">전체 ${HD_TOTAL || n}개<span class="hd-more-b"> 보기</span> →</a></div>`;
    el.list.innerHTML = `<div class="hd-box">${head}${hdNote()}<div class="hd-list">${HD_ITEMS.slice(0, HD_SHOW).map(hdCard).join('')}</div></div>` + hdTail();
    return;
  }
  if (HD_FAIL){
    el.list.innerHTML = hdNote() + `<div class="hd-err"><p>지금은 실시간 핫딜을 불러오지 못했어요.<br>잠시 뒤 다시 눌러 주세요.</p>`
      + `<button type="button" id="hd-retry">다시 시도</button>`
      + `<a href="${hdHome()}" target="_blank" rel="noopener noreferrer">핫딜 페이지 바로 열기 →</a></div>` + hdTail();
    const rb = document.getElementById('hd-retry');
    if (rb) rb.addEventListener('click', () => { HD_FAIL = false; hdPaint(); hdFetch(); });
    return;
  }
  el.list.innerHTML = hdNote() + `<div class="hd-load"><span class="hd-spin" aria-hidden="true"></span><span>실시간 핫딜을 불러오는 중…</span></div>`;
}
function hdFetch(){
  if (HD_BUSY) return;
  HD_BUSY = true;
  fetch(HOTDEAL_JSON, { cache: 'no-store' })
    .then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
    .then(j => {
      const arr = Array.isArray(j) ? j : ((j && (j.items || j.deals)) || []);
      HD_TOTAL = (j && j.counts && j.counts.total) || arr.length;
      const valid = arr.filter(d => d && (d.name || d.title) && Number(d.price) > 0);
      HD_ITEMS = valid.slice(0, 40);
      HD_AT = Date.now();
      HD_FAIL = !HD_ITEMS.length;
    })
    .catch(() => { if (!HD_ITEMS) HD_FAIL = true; })
    .finally(() => { HD_BUSY = false; hdPaint(); });
}
function renderHotdeal(){
  hdPaint();
  if (!HD_ITEMS || Date.now() - HD_AT > HD_TTL) hdFetch();
}
/* 앱 모드에서는 상단 띠배너도 ?app=1 주소로 (일반 접속은 그대로) */
if (HD_APP){
  const _dock = document.querySelector('.dealdock');
  if (_dock) _dock.setAttribute('href', HOTDEAL_APP);
}
/* ── 세부 필터에 🟢 지금 문 연 곳 칩 추가 (즐겨찾기는 9번째 탭으로 일원화) ── */
function addFavChips(){
  const box = document.getElementById('subs');
  if (!box || !box.classList.contains('on')) return;
  const row = box.querySelector('.subrow');
  if (!row) return;
  const mk = (id, label, n, on) => '<button type="button" data-sub="' + id + '" aria-pressed="' + on + '" aria-selected="' + on + '">'
    + '<span class="lbl">' + label + '</span><span class="n">' + n + '</span></button>';
  if (state.tier === 'clinic' || state.tier === 'mart' || state.tier === 'park'){
    const oc = openCount(state.tier);
    if (oc > 0 && !row.querySelector('[data-sub="opennow"]'))
      row.insertAdjacentHTML('afterbegin', mk('opennow', '<svg class="cic" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="12" cy="12" r="8"/></svg>지금 문 연 곳', oc, state.sub === 'opennow'));
  }
}

/* ── 기존 렌더러를 감싸서 기능 얹기 ── */
const _inSub0 = inSub;
inSub = function(o, tier, sub){
  if (sub === 'fav') return isFav(o.n);
  if (sub === 'opennow') return isOpenNow(o) === true;
  return _inSub0(o, tier, sub);
};
const _renderSubs0 = renderSubs;
renderSubs = function(){ _renderSubs0(); addFavChips(); };
const _renderBus0 = renderBus;
renderBus = function(){
  if (state.sub === 'favbus'){
    const cr = cityRouteList().filter(r => isFav('cbus:' + r.no));
    const tr = TERM_ROUTES.filter(r => isFav('bus:' + r.id));
    const parts = [];
    if (cr.length) parts.push(favHead('🚌', '시내버스 노선', cr.length, '개', '#2f6b8f', '#e8f1f6')
      + `<div class="grid">${cr.map(cityRouteCard).join('')}</div>`);
    if (tr.length) parts.push(favHead('🚌', '시외·고속·공항 노선', tr.length, '개', '#2f6b8f', '#e8f1f6')
      + `<div class="tlist">${tr.map(termCard).join('')}</div>`);
    el.count.innerHTML = '<b>' + (cr.length + tr.length) + '</b>개 <span class="where">즐겨찾는 노선</span>';
    el.list.innerHTML = parts.length ? parts.join('') : ('<div class="empty">' + svg('star') + '<p>즐겨찾는 노선이 없습니다.<br>시내버스는 ‘시내버스’ 탭에서, 시외·고속·공항 노선은 노선 오른쪽 ☆를 눌러 담아 두면 다음에 바로 볼 수 있어요.</p></div>');
    return;
  }
  _renderBus0();
};
const _render0 = render;
render = function(){ _render0(); decorateCards(); };

/* ── 이벤트 연결 ── */
(function(){
  const listEl = document.getElementById('list');
  if (listEl) listEl.addEventListener('click', e => {
    const b = e.target.closest('[data-fav]');
    if (!b) return;
    e.preventDefault(); e.stopPropagation();
    toggleFav(b.dataset.fav);
    updateFavButtons();
    syncBusFavMarks();
    renderTabs();
    renderSubs();
    if (state.tier === 'fav' || state.sub === 'fav' || state.sub === 'favbus') render();
  }, true);
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') imClose();
    if ((e.key === 'Enter' || e.key === ' ') && e.target.closest && e.target.closest('[data-fav]')){
      e.preventDefault(); e.target.closest('[data-fav]').click();
    }
  });
  const b = document.getElementById('installBtn');
  if (b) b.addEventListener('click', async function(){
    /* 안드로이드 인앱 브라우저에서는 prompt() 가 동작하지 않으므로 크롬 안내 모달로 보낸다. */
    if (isInAppAndroid()){ imOpen(); return; }
    if (!deferredPrompt) await awaitDeferred(1200);
    if (deferredPrompt){
      deferredPrompt.prompt();
      try { await deferredPrompt.userChoice; } catch(err){}
      deferredPrompt = null;
      return;
    }
    imOpen();
  });
})();
updateFavButtons();

/* ══ 📍 내 위치 가까운 버스정류장 — 상행·하행 실시간 TOP 3 ═══════════
   · TAGO(국가대중교통정보센터) 자료를 Worker 프록시(?path=)로 받아 브라우저에서 계산한다.
   · 가까운 정류장 두 곳(같은 이름 = 상행·하행)을 고르고, 각 방면으로 지금 오는
     버스 TOP 3 를 BIS 도착정보 → 실시간 GPS 위치 순으로 채운다.
   · 정류장·노선 정류장 목록은 브라우저에 캐시하고, 30초마다 자동 갱신한다. */
/* ══ 2026-12-28 공공데이터포털 버스 서버 지연 방어 ═══════════════════════
   · 6초 타임아웃(AbortController), 0바이트·x-tago-error: PARSE·파싱 실패를 실패로 처리
   · 정상 수신분은 localStorage 에 장기 보관하고, 실패 시 직전 정상 데이터로 폴백
   · 정상 데이터도 없으면 무한 '확인 중' 대신 지연 안내 문구 표시 */
var __BUSST = { fail: 0, ok: 0, lastFail: 0, lastOk: 0, code: '', nodeFail: {}, nodeOk: {} };
var BUS_DELAY_MSG = '공공데이터포털 버스 서버 지연 중 · 잠시 후 다시 눌러 주세요';
function __busNodeOf(url){
  try {
    url = String(url || '');
    if (url.indexOf('action=fastest') >= 0 && /[?&]offset=(?!0(&|$))/.test(url)) return '';
    if (url.indexOf('action=fastest') < 0 && url.indexOf('getSttnAcctoArvlPrearngeInfoList') < 0) return '';
    var m = /[?&]nodeId=([^&]+)/i.exec(url);
    return m ? decodeURIComponent(m[1]) : '';
  } catch(e){ return ''; }
}
function __busMarkFail(code, nid){
  __BUSST.fail++; __BUSST.lastFail = Date.now(); __BUSST.code = String(code || '');
  if (nid) __BUSST.nodeFail[nid] = Date.now();
}
function __busMarkOk(nid){
  __BUSST.ok++; __BUSST.lastOk = Date.now();
  if (nid) __BUSST.nodeOk[nid] = Date.now();
}
function __busDown(ms){ return !!(__BUSST.lastFail && __BUSST.lastFail > __BUSST.lastOk && (Date.now() - __BUSST.lastFail) < (ms || 15000)); }
function __busNodeFail(nid){
  return !!(nid && (__BUSST.nodeFail[nid] || 0) > (__BUSST.nodeOk[nid] || 0) && (Date.now() - __BUSST.nodeFail[nid]) < 30000);
}
function __nsClockAt(ts){
  var d = new Date((ts || Date.now()) + 9 * 3600 * 1000);
  return (d.getUTCHours() < 10 ? '0' : '') + d.getUTCHours() + ':' + (d.getUTCMinutes() < 10 ? '0' : '') + d.getUTCMinutes();
}
function __busTopAge(nid){
  try {
    if (typeof nsTopAge === 'function') return nsTopAge(nid) || 0;
    if (typeof nsTopKey === 'function'){ var o = JSON.parse(localStorage.getItem(nsTopKey(nid)) || 'null'); return o ? (Date.now() - o.t) : 0; }
  } catch(e){}
  return 0;
}
function __busTxt(url, ms){
  ms = ms || 10000;
  var _nid = __busNodeOf(url);
  var ctrl = (typeof AbortController !== 'undefined') ? new AbortController() : null;
  var tm = ctrl ? setTimeout(function(){ try { ctrl.abort(); } catch(e){} }, ms) : null;
  var opt = { cache:'no-store' };
  if (ctrl) opt.signal = ctrl.signal;
  return fetch(url, opt).then(function(r){
    if (!r.ok){
      if (tm) clearTimeout(tm);
      var e = new Error('HTTP ' + r.status); e.http = r.status; __busMarkFail('HTTP' + r.status, _nid); throw e;
    }
    var te = '', wc = '';
    try { te = String(r.headers.get('x-tago-error') || ''); } catch(e){}
    try { wc = String(r.headers.get('x-worker-cache') || ''); } catch(e){}
    return r.text().then(function(t){
      if (tm) clearTimeout(tm);
      if (!t || !t.trim()){
        var code = (te && te !== 'NONE') ? te : 'EMPTY';
        var e = new Error('TAGO ' + code); e.empty = 1; e.tago = code; __busMarkFail(code, _nid); throw e;
      }
      var j;
      try { j = JSON.parse(t); }
      catch(err){ var er = new Error('PARSE'); er.tago = 'PARSE'; __busMarkFail('PARSE', _nid); throw er; }
      if (te && te !== 'NONE'){ try { j.__te = te; j.__wc = wc; } catch(e){} }
      if (j && j.stale){ try { __BUSST.staleAt = (Number(j.cachedAtMs) || (j.cachedAt ? Date.parse(j.cachedAt) : 0) || Number(j.ts) || Date.now()); } catch(e){} }
      __busMarkOk(_nid);
      return j;
    });
  }, function(e){
    if (tm) clearTimeout(tm);
    var to = !!(e && (e.name === 'AbortError' || e.abort));
    var er = new Error(to ? 'TIMEOUT' : 'NET'); er.timeout = to; er.abort = to; er.tago = to ? 'TIMEOUT' : 'NET';
    __busMarkFail(er.tago, _nid); throw er;
  });
}
function __busCacheBySuffix(suf){
  try {
    for (var i = 0; i < localStorage.length; i++){
      var k = localStorage.key(i);
      if (!k || k.length < suf.length || k.slice(-suf.length) !== suf) continue;
      var o = JSON.parse(localStorage.getItem(k) || 'null');
      if (o && o.v && (o.v.length || (o.v.items && o.v.items.length))) return { v:o.v, t:o.t || 0 };
    }
  } catch(e){}
  return null;
}
function __busStopsFailUi(){
  try {
    var box = document.getElementById('nstopBody');
    if (!box) return;
    if (box.querySelector('.nrow')) return;
    if (box.innerHTML.indexOf(BUS_DELAY_MSG) >= 0) return;
    box.innerHTML = '<p class="nstop-empty">' + BUS_DELAY_MSG + '</p>';
    var t = document.getElementById('nstopLiveTxt');
    if (t) t.textContent = BUS_DELAY_MSG;
    var b = document.getElementById('nstopLive');
    if (b) b.classList.add('is-wait');
  } catch(e){}
}
function __busStopsOld(){
  var best = null;
  try {
    for (var i = 0; i < localStorage.length; i++){
      var k = localStorage.key(i);
      if (!k || !/_stops_v\d+$/.test(k)) continue;
      var o = JSON.parse(localStorage.getItem(k) || 'null');
      if (o && o.full && o.v && o.v.length && (!best || o.v.length > best.length)) best = o.v;
    }
  } catch(e){}
  return best;
}
/* 정류장 목록(nsStops) — 실패·부분 수신 시 만료된 정상 캐시라도 폴백, 캐시도 없으면 지연 안내 */
if (typeof nsStops === 'function' && !nsStops.__busW){
  var __nsStopsRaw = nsStops;
  nsStops = function(){
    return __nsStopsRaw.apply(this, arguments).then(function(v){
      if (v && v.__static) return v;   /* 정적 정류장 목록은 옛 live 캐시와 비교·덮어쓰지 않는다 */
      var old = __busStopsOld();
      if (old && (!v || !v.length || (old.length > v.length && old.length >= 50))) return old;
      if (!v || !v.length){ __BUSST.stopsFail = Date.now(); __busStopsFailUi(); }
      return v || old || [];
    }, function(e){
      var old = __busStopsOld(); if (old) return old;
      __BUSST.stopsFail = Date.now(); __busStopsFailUi();
      throw e;
    });
  };
  nsStops.__busW = 1;
}
/* 정류장 목록이 없을 때 임시 카드('도착정보 없음') 대신 지연 안내를 보여 준다 */
if (typeof nsProvisional === 'function' && !nsProvisional.__busW){
  var __nsProvisionalRaw = nsProvisional;
  nsProvisional = function(){
    var out = __nsProvisionalRaw.apply(this, arguments);
    try { if (__busDown(30000) || (__BUSST.stopsFail && Date.now() - __BUSST.stopsFail < 30000)) __busStopsFailUi(); } catch(e){}
    return out;
  };
  nsProvisional.__busW = 1;
}
/* 노선 정류장 순서(nsRouteStops) — 실패 시 만료된 정상 캐시라도 폴백 */
if (typeof nsRouteStops === 'function' && !nsRouteStops.__busW){
  var __nsRouteStopsRaw = nsRouteStops;
  nsRouteStops = function(rid){
    return __nsRouteStopsRaw.apply(this, arguments).then(function(v){
      if (v && v.length) return v;
      var o = __busCacheBySuffix('_rs_' + rid); return (o && o.v) || v || [];
    }, function(e){ var o = __busCacheBySuffix('_rs_' + rid); if (o && o.v && o.v.length) return o.v; throw e; });
  };
  nsRouteStops.__busW = 1;
}
/* 정류장 경유 노선(nsNodeRoutes) — 실패 시 만료된 정상 캐시라도 폴백 */
if (typeof nsNodeRoutes === 'function' && !nsNodeRoutes.__busW){
  var __nsNodeRoutesRaw = nsNodeRoutes;
  nsNodeRoutes = function(id){
    return __nsNodeRoutesRaw.apply(this, arguments).then(function(v){
      if (v && v.length) return v;
      var o = __busCacheBySuffix('_routes_' + id); return (o && o.v) || v || [];
    }, function(e){ var o = __busCacheBySuffix('_routes_' + id); if (o && o.v && o.v.length) return o.v; throw e; });
  };
  nsNodeRoutes.__busW = 1;
}
/* 직전 정상 도착 스냅샷 보호 — 빈 결과로 좋은 스냅샷을 덮어쓰지 않는다 */
if (typeof nsTopSave === 'function' && !nsTopSave.__busW){
  var __nsTopSaveRaw = nsTopSave;
  nsTopSave = function(id, res){
    try {
      if (!(res && res.items && res.items.length) && !(res && res.err)){
        var old = nsTopCache(id, null);
        if (old && old.items && old.items.length) return;
      }
    } catch(e){}
    return __nsTopSaveRaw.apply(this, arguments);
  };
  nsTopSave.__busW = 1;
}
/* 도착 카드 — 지연(실패) 상태면 지난 정상 정보 시각·안내 문구를 함께 표시 */
if (typeof nsCard === 'function' && !nsCard.__busW){
  var __nsCardRaw = nsCard;
  nsCard = function(d, g){
    var res = d && d.res, items = (res && res.items) || [];
    var err = !!(res && res.err);
    if (err && res.loading) res.loading = 0;
    var html = __nsCardRaw.apply(this, arguments);
    if (err){
      try {
        var lag = items.length
          ? ('직전 정상 정보 (' + __nsClockAt(res.staleTs) + ' 기준) · 공공데이터포털 버스 서버 지연 중')
          : BUS_DELAY_MSG;
        var badge = items.length ? '<span class="nbadge wait">지난 정보</span>' : '<span class="nbadge none">지연</span>';
        html = html.replace(/<span class="nbadge[^"]*">[\s\S]*?<\/span>/, badge);
        if (items.length){
          html = html.replace(/<\/article>\s*$/, '<p class="nempty nlag">' + nsEsc(lag) + '</p></article>');
        } else if (/<p class="(?:nempty|nstop-note)">[\s\S]*?<\/p>/.test(html)){
          html = html.replace(/<p class="(?:nempty|nstop-note)">[\s\S]*?<\/p>/, '<p class="nempty nlag">' + nsEsc(lag) + '</p>');
        } else {
          html = html.replace(/<\/article>\s*$/, '<p class="nempty nlag">' + nsEsc(lag) + '</p></article>');
        }
      } catch(e){}
    }
    return html;
  };
  nsCard.__busW = 1;
}
/* 그리기 직전 지연 상태를 판정해 직전 정상값(30분 내)으로 폴백하고, 지연 안내 문구를 붙인다 */
if (typeof nstopPaint === 'function' && !nstopPaint.__busW){
  var __nstopPaintRaw = nstopPaint;
  nstopPaint = function(){
    try {
      var dirs = (typeof NSTOP !== 'undefined' && NSTOP.dirs) ? NSTOP.dirs : [];
      for (var i = 0; i < dirs.length; i++){
        var d = dirs[i], nid = d && d.node && d.node.id;
        if (!d || !nid) continue;
        var r = d.res;
        if (!r){ r = {}; d.res = r; }
        if (r.loading) continue;
        if (r.err){
          if (r.stale || (r.items && r.items.length)) continue;
        }
        if (r.err || __busNodeFail(nid)){
          var has = !!(r.items && r.items.length);
          var c = has ? null : nsTopCache(nid, 1800e3);
          if (c && c.items && c.items.length){
            var age = __busTopAge(nid);
            var nr = Object.assign({}, c, { stale:1, err:1, loading:0, staleTs: Date.now() - age });
            nr.routes = (r.routes && r.routes.length) ? r.routes : (c.routes || []);
            nr.dirLabel = r.dirLabel || c.dirLabel || '';
            d.res = nr;
          } else {
            d.res = Object.assign({}, r, { err:1, loading:0 });
            if (!d.res.staleTs) d.res.staleTs = Date.now() - __busTopAge(nid);
          }
        }
      }
    } catch(e){}
    var out = __nstopPaintRaw.apply(this, arguments);
    try {
      var anyErr = false, anyStale = false, anyClock = '';
      ((typeof NSTOP !== 'undefined' && NSTOP.dirs) ? NSTOP.dirs : []).forEach(function(d){
        var r = d && d.res;
        if (r && r.err){
          anyErr = true;
          if (r.items && r.items.length){ anyStale = true; anyClock = anyClock || __nsClockAt(r.staleTs); }
        }
      });
      if (anyErr){
        var t = document.getElementById('nstopLiveTxt');
        if (t) t.textContent = anyStale ? ('직전 정상 정보 (' + anyClock + ' 기준) · 공공데이터포털 버스 서버 지연 중') : BUS_DELAY_MSG;
        var b = document.getElementById('nstopLive');
        if (b) b.classList.add('is-wait');
      }
    } catch(e){}
    return out;
  };
  nstopPaint.__busW = 1;
}
/* ══ 2026-12-31 v3.7 프론트 완화 ═══════════════════════════════════════════
   1) 실시간 조회(action=fastest·도착·버스위치)가 6초 타임아웃·NET 이면 0.5초 뒤 1회 재시도(2차 5초 상한)
   2) Worker v3.7 stale 응답의 cachedAtMs / cachedAt(KST ISO)을 직전 정상 시각으로 사용
   3) 실시간 실패·stale 이면 '직전 정상 정보 (HH:MM 기준)' 안내 + 접힌 정적 노선·첫차/막차 표를 펼쳐 즉시 노출
   4) 정류장 목록 실패로 근거 없이 '도착정보 없음'으로 보이던 카드를 '지연' 안내로 바꾼다 */
if (typeof __busTxt === 'function' && !__busTxt.__busW37){
  var __busTxtRaw37 = __busTxt;
  __busTxt = function(url, ms){
    ms = ms || 10000;
    var u = String(url || '');
    var rt = (u.indexOf('action=fastest') >= 0 || u.indexOf('ArvlInfoInqireService') >= 0 || u.indexOf('BusLcInfoInqireService') >= 0 || /[?&]nodeId=/.test(u));
    return __busTxtRaw37(url, ms).catch(function(e){
      var to = !!(e && (e.timeout || e.abort || e.tago === 'TIMEOUT' || e.tago === 'NET'));
      if (!rt || !to) throw e;
      return new Promise(function(r){ setTimeout(r, 500); }).then(function(){ return __busTxtRaw37(url, Math.min(ms, 5000)); });
    });
  };
  __busTxt.__busW37 = 1;
}
if (typeof nsStops === 'function' && !nsStops.__busW37){
  var __nsStopsRaw37 = nsStops;
  nsStops = function(){
    return __nsStopsRaw37.apply(this, arguments).then(function(v){
      if (v && v.length){ try { __BUSST.stopsFail = 0; } catch(e){} }
      return v;
    });
  };
  nsStops.__busW37 = 1;
}
if (!window.__busStaticOpen37){
  window.__busStaticOpen37 = function(){
    try{
      if (window.__busStaticOpened37) return;
      var boxes = document.querySelectorAll('#list .acc[data-open="false"]');
      for (var i = 0; i < boxes.length; i++){
        var b = boxes[i];
        if (!b.querySelector('table.xtab, .rtlines, .xtab')) continue;
        b.setAttribute('data-open', 'true');
        var h = b.querySelector('.acc-h');
        if (h) h.setAttribute('aria-expanded', 'true');
        window.__busStaticOpened37 = 1;
      }
    }catch(e){}
  };
}
if (typeof __busStopsFailUi === 'function' && !__busStopsFailUi.__busW37){
  var __busStopsFailUiRaw37 = __busStopsFailUi;
  __busStopsFailUi = function(){
    var out = __busStopsFailUiRaw37.apply(this, arguments);
    try { if (window.__busStaticOpen37) window.__busStaticOpen37(); } catch(e){}
    return out;
  };
  __busStopsFailUi.__busW37 = 1;
}
if (typeof nstopPaint === 'function' && !nstopPaint.__busW37){
  var __nstopPaintRaw37 = nstopPaint;
  nstopPaint = function(){
    try{
      var downNow = false;
      try { downNow = (typeof __busDown === 'function' && __busDown(60000)) || (__BUSST.stopsFail && Date.now() - __BUSST.stopsFail < 60000); } catch(e){}
      var dirs = (typeof NSTOP !== 'undefined' && NSTOP.dirs) ? NSTOP.dirs : [];
      for (var i = 0; i < dirs.length; i++){
        var d = dirs[i]; if (!d) continue;
        var r = d.res;
        if (downNow && r && !r.loading && !r.err && !(r.items && r.items.length)){
          d.res = Object.assign({}, r, { err:1, stale:0, staleTs: (__BUSST.staleAt || Date.now()) });
          r = d.res;
        }
        if (r && r.err){ if (window.__busStaticOpen37) window.__busStaticOpen37(); }
      }
    }catch(e){}
    return __nstopPaintRaw37.apply(this, arguments);
  };
  nstopPaint.__busW37 = 1;
}

const NSTOP = {
  api: 'https://seosan-bus.aitalk-private.workers.dev/?path=',
  key: 'geoje_nearstop',
  groups: [], gi: 0, dirs: [], lat: null, lng: null,
  busy: false, timer: null, at: null, note: '', auto: false, autoTried: false,
  pickKey: 'geoje_stop_sel',   /* 마지막으로 고른 정류장 */
  mode: 'idle',                     /* idle | near(내 위치) | stop(고른 정류장) */
  sel: null, denied: false, all: null
};
const NS_DEF = { lat: 34.8805, lng: 128.6211 };   /* 거제 시내 중심(중부동) — 위치를 못 받을 때 */
const NS_CITY = '38090';                          /* 거제시 TAGO cityCode — 도착정보·정류장 호출에 항상 붙인다 */
const NS_DEF_LABEL = '거제 시내 중심(고현)';
/* 주요 거점 칩 — 화면에는 알기 쉬운 이름을, 조회에는 TAGO 정류장 이름을 쓴다 */
const NS_HUBS = [
  { t:'고현버스터미널', ns:['터미널(일반)','터미널(순환)'] },
  { t:'거제시청', ns:['거제시청'] },
  { t:'고현시장', ns:['고현시장','고현수협앞'] },
  { t:'장승포', ns:['장승포수협','장승포신협'] },
  { t:'옥포', ns:['옥포사거리','옥포국제시장'] },
  { t:'장평', ns:['장평오거리','장평시장'] },
  { t:'거제문화예술회관', ns:['거제문화예술회관'] },
  { t:'수월', ns:['수월삼거리','수월'] },
  { t:'사등', ns:['사등면사무소'] },
  { t:'연초', ns:['연초삼거리','연초면사무소'] },
  { t:'거제면(읍내)', ns:['거제면사무소'] },
  { t:'하청', ns:['하청삼거리','하청중학교'] },
  { t:'능포', ns:['능포동주민센터','능포종점'] },
  { t:'아주', ns:['아주농협','아주동주민센터'] }
];
/* ══ 🧭 정류장 방면 이름 — 같은 이름 정류장(양방향·인접 승강장) 구분 ═══════
   · TAGO 정류장 목록·도착정보에는 방면(상행/하행) 필드가 없다. 정류장 자체는
     이름·번호·좌표뿐이라, 같은 이름 카드가 2~3장 뜨면 어느 쪽인지 알 수 없었다.
   · 그래서 이미 배포한 정적 `routes.json`(노선별 경유 정류장 순서)에서 ‘이 정류장
     다음 정류장’을 세어 가장 많이 가는 곳을 `○○ 방면`으로 쓴다. 다음 정류장이
     없는 종점 승강장은 `○○에서 도착`. 서버·API 호출 없이 정적 파일 1회로 끝난다. */
const NSD = { map:null, p:null };
function nsDirBuild(routes){
  const acc = {}, out = {};
  const add = (code, kind, nm) => {
    const k = String(code == null ? '' : code);
    if (!k) return;
    const e = acc[k] || (acc[k] = { n:{}, p:{}, own:'' });
    if (kind === 'own'){ if (nm) e.own = nm; return; }
    if (nm) e[kind][nm] = (e[kind][nm] || 0) + 1;
  };
  (routes || []).forEach(r => (r && r.cs || []).forEach(c => {
    const st = (c && c.stops) || [];
    for (let i = 0; i < st.length; i++){
      const s = st[i] || [];
      add(s[1], 'own', String(s[0] || '').trim());
      if (st[i + 1]) add(s[1], 'n', String(st[i + 1][0] || '').trim());
      if (i > 0) add(s[1], 'p', String(st[i - 1][0] || '').trim());
    }
  }));
  const pick = (o, own, max) => {
    const list = Object.keys(o).filter(nm => nm && nm !== own).sort((a, b) => o[b] - o[a]);
    if (!list.length) return [];
    const names = [list[0]];
    if (max > 1 && list[1] && o[list[1]] * 2 >= o[list[0]] && (list[0] + '·' + list[1]).length <= 11) names.push(list[1]);
    return names.slice(0, max);
  };
  Object.keys(acc).forEach(k => {
    const e = acc[k];
    const nx = pick(e.n, e.own, 2), pv = pick(e.p, e.own, 1);
    if (nx.length) out[k] = nx.join('·') + ' 방면';
    else if (pv.length) out[k] = pv[0] + '에서 도착';
  });
  /* 지역마다 정류장 코드 형식이 다르다(TAGO nodeid `KYB328010670` · nodeno `3280670`
     · 부산 `BSB518400000`). 숫자만 남긴 별칭을 함께 두어 둘 다로 찾히게 한다. */
  Object.keys(out).forEach(k => {
    const dg = k.replace(/[^0-9]/g, '');
    if (dg && dg !== k && !out[dg]) out[dg] = out[k];
  });
  return out;
}
function nsDirOf(node){
  const m = NSD.map;
  if (!m || !node) return '';
  const id = String(node.id == null ? '' : node.id), no = String(node.no == null ? '' : node.no);
  return m[id] || m[no] || m[id.replace(/[^0-9]/g, '')] || m[no.replace(/[^0-9]/g, '')] || '';
}
/* 정적 routes.json 1회 로드 → 방면 이름표를 만들고 카드만 다시 그린다 (실시간 조회는 그대로) */
function nsDirLoad(){
  if (NSD.map || NSD.p) return NSD.p;
  const load = () => (typeof loadRoutes === 'function') ? loadRoutes()
    : fetch('./routes.json', { cache:'force-cache' }).then(r => r.json());
  NSD.p = load().then(d => {
    NSD.map = nsDirBuild(d && d.routes);
    if (Object.keys(NSD.map).length && typeof nstopPaint === 'function' && document.getElementById('nstopBody')) nstopPaint();
    return NSD.map;
  }).catch(() => { NSD.map = {}; });
  return NSD.p;
}
const nsEsc = s => String(s == null ? '' : s).replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
const nsPad = n => (n < 10 ? '0' : '') + n;
function nsClock(){ const d = new Date(Date.now() + 9 * 3600 * 1000); return nsPad(d.getUTCHours()) + ':' + nsPad(d.getUTCMinutes()); }
/* 운행 시간대 밖(06시 전·23시 후)이면 도착정보 0건을 '운행 종료 시간대'로 안내한다 */
function nsNight(){ const h = Number(nsClock().slice(0, 2)); return h < 6 || h >= 23; }
function nsDistance(a, b, c, d){
  const R = 6371000, P = Math.PI / 180;
  const x = Math.sin((c - a) * P / 2) * Math.sin((c - a) * P / 2)
    + Math.cos(a * P) * Math.cos(c * P) * Math.sin((d - b) * P / 2) * Math.sin((d - b) * P / 2);
  return 2 * R * Math.asin(Math.sqrt(x));
}
/* Worker 프록시 → TAGO items 배열 */
function nsItems(path, params){
  const q = new URLSearchParams();
  for (const k in params) if (params[k] != null) q.set(k, params[k]);
  /* 응답 없는 1개 노선이 전체를 붙잡지 않게 4.5초에 끊는다 */
  return __busTxt(NSTOP.api + path + '&' + q.toString() + '&_=' + Date.now(), 10000)
    .then(j => {
      const it = j && j.response && j.response.body && j.response.body.items;
      let v = (it && it.item !== undefined) ? it.item : it;
      if (Array.isArray(v)) return v;
      if (v && typeof v === 'object') return [v];
      if (j && j.__te && j.__te !== 'NONE') throw new Error('TAGO ' + j.__te);
      return [];
    });
}
/* 동시 요청 수 제한 (TAGO 동시 세션 보호) */
function nsEach(list, limit, fn){
  return new Promise(resolve => {
    const out = new Array(list.length);
    let i = 0, left = list.length;
    if (!list.length) return resolve(out);
    const run = () => {
      const k = i++;
      if (k >= list.length) return;
      Promise.resolve(fn(list[k], k)).then(v => { out[k] = v; })
        .catch(() => { out[k] = null; })
        .then(() => { if (--left === 0) resolve(out); else run(); });
    };
    for (let j = 0; j < Math.min(limit, list.length); j++) run();
  });
}
/* ══ 정적 정류장 목록(data/stops_min.json) 우선 (2027-01-01) ═══════════════
   · TAGO getSttnNoList(도시 전체 정류장 목록)가 504로 막혀도 거점 칩·이름 검색·내 위치
     근접이 먼저 동작하도록, routes.json에서 뽑아 둔 정류장 목록을 정적 파일로 읽는다.
   · 파일을 못 받으면(404·빈 목록) 기존 localStorage 캐시 + getSttnNoList(live) 경로로 폴백한다.
   · 정적 목록에는 nodeno가 없어 no는 빈 문자열이다(routes.json 정류장 배열이 4필드). */
const NS_STATIC = { p:null, v:1, data:null };
function nsStopsStatic(){
  if (NS_STATIC.p) return NS_STATIC.p;
  NS_STATIC.p = fetch('./data/stops_min.json?v=' + NS_STATIC.v, { cache:'force-cache' })
    .then(r => { if (!r.ok) throw new Error('stops ' + r.status); return r.json(); })
    .then(j => {
      const v = ((j && j.stops) || []).map(s => ({
        id: String(s[0] || ''), nm: String(s[1] == null ? '' : s[1]).trim(), no: '',
        lat: Number(s[2]), lng: Number(s[3])
      })).filter(s => s.id && s.nm && isFinite(s.lat) && isFinite(s.lng));
      if (!v.length) throw new Error('empty stops');
      v.__static = 1;
      NS_STATIC.data = v;
      return v;
    })
    .catch(() => { NS_STATIC.p = null; return null; });
  return NS_STATIC.p;
}
function nsStops(){
  return nsStopsStatic().then(st => (st && st.length) ? st : nsStopsLive());
}
/* geoje 정류장 전체 — 정적 목록 실패 시에만 쓰는 live 경로 */
function nsStopsLive(){
  try {
    const raw = localStorage.getItem('geoje_stops_v1');
    if (raw){
      const o = JSON.parse(raw);
      if (o && o.full && o.v && o.v.length && Date.now() - o.t < 30 * 24 * 3600 * 1000) return Promise.resolve(o.v);
    }
  } catch(e){}
  const one = (pg, tryN) => nsItems('BusSttnInfoInqireService/getSttnNoList', { cityCode:NS_CITY, numOfRows:1000, pageNo:pg })
    .catch(e => (tryN > 1 ? new Promise(r => setTimeout(r, 700)).then(() => one(pg, tryN - 1)) : Promise.reject(e)));
  /* 정류장이 2,000곳을 넘는 시(부산 8,404 · 광주 4,397 · 대구 4,261 · 제주 4,340 등)는
     두 페이지만 받으면 뒤쪽 정류장이 목록에 없어 거점 칩·이름 검색이 안 잡힌다.
     첫 장이 꽉 찼으면 다음 장을 이어 받아 전체를 모은다(최대 12장=12,000곳, 12시간 캐시). */
  const grab = (pg, acc) => one(pg, 2).then(list => {
    if (!list.length) return { parts: acc, done: false };   /* 빈 응답(TAGO 일시 오류·지연)은 마지막 장이 아니라 실패로 본다 */
    const next = acc.concat(list);
    return (list.length >= 1000 && pg < 12) ? grab(pg + 1, next) : { parts: next, done: true };
  }).catch(() => ({ parts: acc, done: false }));
  return one(1, 2).then(first => {
    if (!first.length) return { parts: first, done: false };
    return (first.length < 1000) ? { parts: first, done: true } : grab(2, first);
  }).then(res => {
    const v = res.parts.map(s => ({
      id: String(s.nodeid || ''), nm: String(s.nodenm || '').trim(), no: String(s.nodeno || ''),
      lat: Number(s.gpslati), lng: Number(s.gpslong)
    })).filter(s => s.id && s.nm && isFinite(s.lat) && isFinite(s.lng));
    if (res.done) { try { localStorage.setItem('geoje_stops_v1', JSON.stringify({ t:Date.now(), v:v, full:true })); } catch(e){} }
    return v;
  });
}
/* 노선 정류장 순서 — 6시간 캐시 */
function nsRouteStops(rid){
  const key = 'geoje_rs_' + rid;
  try {
    const raw = localStorage.getItem(key);
    if (raw){
      const o = JSON.parse(raw);
      if (o && o.v && Date.now() - o.t < 7 * 24 * 3600 * 1000) return Promise.resolve(o.v);
    }
  } catch(e){}
  return nsItems('BusRouteInfoInqireService/getRouteAcctoThrghSttnList', { cityCode:NS_CITY, routeId:rid, numOfRows:400 })
    .then(list => {
      const v = list.map(s => ({ nodeid:String(s.nodeid || ''), nodenm:String(s.nodenm || ''), nodeord:Number(s.nodeord) || 0 }));
      try { localStorage.setItem(key, JSON.stringify({ t:Date.now(), v:v })); } catch(e){}
      return v;
    });
}
function nsSaved(){
  try { const r = JSON.parse(localStorage.getItem(NSTOP.key) || 'null'); if (r && isFinite(r.lat) && isFinite(r.lng)) return r; } catch(e){}
  return null;
}
function nsSave(lat, lng, name){
  try { localStorage.setItem(NSTOP.key, JSON.stringify({ lat:lat, lng:lng, name:name || '', ts:Date.now() })); } catch(e){}
}
/* ── 정류장 이름 검색 · 거점 칩 → 그 정류장 기준 상행·하행 TOP 3 ────── */
const nsNorm = s => String(s == null ? '' : s).replace(/\s+/g, '').toLowerCase();
function nsSavedPick(){
  try {
    const r = JSON.parse(localStorage.getItem(NSTOP.pickKey) || 'null');
    if (r && r.nm && isFinite(r.lat) && isFinite(r.lng)) return r;
  } catch(e){}
  return null;
}
function nsSavePick(o){
  try { if (o) localStorage.setItem(NSTOP.pickKey, JSON.stringify(o)); else localStorage.removeItem(NSTOP.pickKey); } catch(e){}
}
function nsFindList(all, q){
  const k = nsNorm(q);
  if (!k) return [];
  const starts = [], inner = [], seen = {};
  all.forEach(s => {
    const i = nsNorm(s.nm).indexOf(k);
    if (i < 0 || seen[s.nm]) return;
    seen[s.nm] = 1;
    (i === 0 ? starts : inner).push(s);
  });
  return starts.concat(inner).slice(0, 8);
}
/* 같은 이름 = 상행·상대편 정류장(700m 안)을 한 묶음으로 */
function nsStopGroup(all, st){
  const nodes = all.filter(s => s.nm === st.nm && nsDistance(st.lat, st.lng, s.lat, s.lng) < 700)
    .sort((a, b) => nsDistance(st.lat, st.lng, a.lat, a.lng) - nsDistance(st.lat, st.lng, b.lat, b.lng));
  const list = (nodes.length ? nodes : [st]).map(s => ({ id:s.id, nm:s.nm, no:s.no, distance:0, lat:s.lat, lng:s.lng, live:0 }));
  return { name: st.nm, distance: 0, nodes: list, live: false };
}
/* 거점 칩 → 이름이 같은 정류장들(예: 구터미널 3곳)을 모두 묶는다 */
function nsHubGroup(all, hub){
  const nodes = [], seen = {};
  hub.ns.forEach(nm => all.forEach(s => {
    if (s.nm !== nm || seen[s.id]) return;
    seen[s.id] = 1;
    nodes.push({ id:s.id, nm:s.nm, no:s.no, distance:0, lat:s.lat, lng:s.lng, live:0 });
  }));
  return { name: hub.t, distance: 0, nodes: nodes, live: false };
}
function nsHubState(){
  const box = document.querySelector('.nstop-hubs');
  if (!box) return;
  const cur = (NSTOP.mode === 'stop' && NSTOP.sel) ? NSTOP.sel.hub : '';
  Array.prototype.forEach.call(box.querySelectorAll('[data-ns-hub]'), b => {
    const h = NS_HUBS[Number(b.getAttribute('data-ns-hub'))];
    b.setAttribute('aria-pressed', (h && h.t === cur) ? 'true' : 'false');
  });
}
/* 고른 정류장(또는 거점)으로 전환 */
function nsPickStop(st){
  const box = document.getElementById('nstopBody');
  NSTOP.mode = 'stop';
  NSTOP.sel = { nm: st.nm, id: st.id || '', label: st.label || st.nm, hub: (st.hub && st.hub.t) || '', lat: st.lat, lng: st.lng, no: st.no || '' };
  NSTOP.groups = []; NSTOP.gi = 0; NSTOP.dirs = []; NSTOP.at = null; NSTOP.auto = false; NSTOP.note = '';
  NSTOP.denied = false;
  nsSavePick(NSTOP.sel);
  nsBar('‘' + (st.label || st.nm) + '’ 도착정보를 확인하는 중…', true);
  if (box && !nsStopsSync()) box.innerHTML = '<p class="nstop-wait">정류장 정보를 불러오는 중…</p>';
  nsHubState();
  nsStops().then(all => {
    NSTOP.all = all;
    const g = st.hub ? nsHubGroup(all, st.hub) : nsStopGroup(all, st);
    if (!g.nodes.length) throw new Error('no node');
    NSTOP.groups = [g];
    /* 거점 프리페치 캐시(45초)가 있으면 노선별 BIS 확인(live 점)을 기다리지 않고 곧바로 그린다 */
    if (g.nodes.length && nsTopCache(g.nodes[0].id, 45e3)){ nstopLoad(false); nstopStart(); }
    return nsEach(g.nodes.slice(0, 2), 2, n =>
      nsItems('ArvlInfoInqireService/getSttnAcctoArvlPrearngeInfoList', { cityCode:NS_CITY, nodeId:n.id, numOfRows:20 })
        .then(list => { n.live = list.length; }).catch(() => {}));
  }).then(() => {
    NSTOP.groups[0].live = NSTOP.groups[0].nodes.some(n => n.live > 0);
    nstopLoad(false);
    nstopStart();
  }).catch(() => {
    nsBar('공공데이터포털 버스 서버 지연 중 · 잠시 후 다시 눌러 주세요', true);
    if (box) box.innerHTML = '<p class="nstop-empty">공공데이터포털 버스 서버 지연 중 · 잠시 후 다시 눌러 주세요. '
      + '<button type="button" class="nstop-link" data-ns-retry>내 위치로 찾기</button></p>';
  });
}
function nsSearchPaint(){
  const sr = document.getElementById('nstopSr');
  const q = document.getElementById('nstopQ');
  if (!sr || !q) return;
  if (!nsNorm(q.value)){ sr.classList.remove('on'); sr.innerHTML = ''; return; }
  const paint = all => {
    const list = nsFindList(all, q.value);
    if (!list.length){
      sr.innerHTML = '<li class="nsmsg">‘' + nsEsc(q.value) + '’ 이름의 정류장이 없습니다. 다른 낱말로 찾아보세요.</li>';
      sr.classList.add('on');
      return;
    }
    sr.innerHTML = list.map(s => '<li><button type="button" data-ns-stop="' + nsEsc(s.id) + '">'
      + '<b>' + nsEsc(s.nm) + '</b><span>' + (s.no ? 'No. ' + nsEsc(s.no) : '') + '</span></button></li>').join('');
    sr.classList.add('on');
  };
  if (NSTOP.all && NSTOP.all.length) return paint(NSTOP.all);
  sr.innerHTML = '<li class="nsmsg">정류장 목록을 불러오는 중…</li>';
  sr.classList.add('on');
  nsStops().then(all => { NSTOP.all = all; if (q.value) paint(all); })
    .catch(() => { sr.innerHTML = '<li class="nsmsg">공공데이터포털 버스 서버 지연 중 · 잠시 후 다시 눌러 주세요.</li>'; });
}
function nsSearchClose(){
  const sr = document.getElementById('nstopSr');
  if (sr) sr.classList.remove('on');
  const q = document.getElementById('nstopQ');
  if (q) q.setAttribute('aria-expanded', 'false');
}
/* ══ 🧭 거점 이름 해석 — NS_HUBS 이름이 TAGO 정류장 이름과 조금 달라도 찾는다 ═══
   · 광양 '광양시청' = TAGO '광양시청 앞'·'광양시청 건너', 청주 '오송역' = '오송역5'처럼
     승강장 표기가 조금씩 달라 이름이 어긋나면 칩을 눌러도 아무 일이 없었다.
   · 정확 일치 → 공백·괄호만 다른 이름 → 이름이 검색어로 시작 → 검색어가 이름에 포함
     순으로 본다. 앞 단계에서 하나라도 찾으면 뒤 단계는 보지 않는다. */
const nsFlatNm = s => String(s == null ? '' : s).replace(/[\s\(\)\[\]·.,\-]/g, '');
function nsHubNames(all, hub){
  const qs = ((hub && hub.ns && hub.ns.length ? hub.ns : [(hub && hub.t) || ''])).filter(Boolean);
  const take = arr => Object.keys(arr.reduce((o, nm) => (o[nm] = 1, o), {}))
    .sort((a, b) => a.length - b.length || (a < b ? -1 : 1)).slice(0, 3);
  /* 1) 이름이 그대로 있는 경우 */
  const exact = {}, flat = {};
  all.forEach(s => {
    const f = nsFlatNm(s.nm);
    (flat[f] = flat[f] || {})[s.nm] = 1;
  });
  qs.forEach(q => { if (flat[nsFlatNm(q)]) Object.keys(flat[nsFlatNm(q)]).forEach(nm => { if (nm === q) exact[nm] = 1; }); });
  if (Object.keys(exact).length) return Object.keys(exact);
  /* 2) 공백·괄호만 다른 경우 */
  const same = {};
  qs.forEach(q => Object.keys(flat[nsFlatNm(q)] || {}).forEach(nm => { same[nm] = 1; }));
  if (Object.keys(same).length) return take(same);
  /* 3) 이름이 검색어로 시작 / 4) 검색어가 이름에 포함 */
  const pref = [], part = [];
  qs.forEach(q => {
    const f = nsFlatNm(q);
    if (f.length < 2) return;
    all.forEach(s => {
      const nf = nsFlatNm(s.nm);
      if (nf.indexOf(f) === 0) pref.push(s.nm);
      else if (nf.indexOf(f) > 0) part.push(s.nm);
    });
  });
  if (pref.length) return take(pref);
  if (part.length) return take(part);
  return [];
}
function nsHubPick(i, retry){
  const hub = NS_HUBS[i];
  if (!hub) return;
  const go = all => {
    NSTOP.all = all;
    const hubN = nsHubNames(all, hub);
    let first = null;
    for (const nm of hubN){ first = all.filter(s => s.nm === nm)[0]; if (first) break; }
    if (!first){
      if (!retry){ NSTOP.all = null; nsBar('‘' + hub.t + '’ 정류장을 다시 찾는 중…', true); return nsHubPick(i, true); }
      nsBar('거점 정류장을 찾지 못했습니다', true); return;
    }
    nsPickStop({ nm:first.nm, id:first.id, label:hub.t, hub: (typeof hubN !== 'undefined' ? { t:hub.t, ns:hubN } : hub), lat:first.lat, lng:first.lng, no:first.no });
  };
  if (NSTOP.all && NSTOP.all.length) return go(NSTOP.all);
  nsBar('‘' + hub.t + '’ 정류장을 찾는 중…', true);
  nsStops().then(go)
    .catch(() => { nsBar('공공데이터포털 버스 서버 지연 중 · 잠시 후 다시 눌러 주세요', true); });
}
/* ── 위치 조회 · 차단 안내 알람 ────────────────────────────────────
   자동 진입과 '📍 내 위치로 찾기' 버튼이 같은 nsGeoRun 을 쓴다.
   · 버튼은 권한 상태와 상관없이 항상 getCurrentPosition 을 부른다.
     아직 묻지 않은 상태(prompt)면 이 호출이 브라우저 허용 창을 띄운다.
   · 브라우저가 이미 막아(denied) 시스템 창이 뜨지 않고 곧바로 거부(code 1)되면,
     버튼으로 부른 경우에만 기기별(삼성 인터넷·갤럭시 크롬·아이폰 사파리)
     위치 허용 스샷 가이드 팝업을 띄운다. 상단 안내 카드는 두지 않는다.
   · 탭 진입 자동 동작에서 거부·실패하면 팝업 없이 거점 버튼·검색창만 남긴다. */
const LM = { on:false, prev:null, retry:null };
function nsLocAlarm(retry){
  const m = document.getElementById('locmodal');
  if (!m || !m.hidden) return;
  LM.retry = typeof retry === 'function' ? retry : null;
  locTab(locPickTab(), false);
  LM.prev = document.activeElement;
  m.hidden = false;
  document.body.classList.add('lock');
  LM.on = true;
  const ok = document.getElementById('locmodalOk');
  if (ok){ try { ok.focus({ preventScroll:true }); } catch(e){ try { ok.focus(); } catch(e2){} } }
}
/* 팝업 탭 기본값 — 아이폰·아이패드는 사파리, 갤럭시는 삼성 인터넷(삼성 브라우저)·크롬 */
function locPickTab(){
  const ua = navigator.userAgent || '';
  if (/iPad|iPhone|iPod/.test(ua)) return 2;
  if (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1) return 2;
  if (/SamsungBrowser/i.test(ua)) return 0;
  if (/Android/i.test(ua)) return 1;
  return 0;
}
function locTab(i, focusTab){
  const m = document.getElementById('locmodal');
  if (!m) return;
  const idx = (i === 1 || i === 2) ? i : 0;
  Array.prototype.forEach.call(m.querySelectorAll('.loc-tab'), b => {
    const on = Number(b.getAttribute('data-loctab')) === idx;
    b.setAttribute('aria-selected', on ? 'true' : 'false');
    b.tabIndex = on ? 0 : -1;
    if (on && focusTab){ try { b.focus({ preventScroll:true }); } catch(e){ try { b.focus(); } catch(e2){} } }
  });
  Array.prototype.forEach.call(m.querySelectorAll('[data-locpane]'), p => {
    p.classList.toggle('on', Number(p.getAttribute('data-locpane')) === idx);
  });
  const body = m.querySelector('.loc-body');
  if (body) body.scrollTop = 0;
}
function nsLocAlarmClose(){
  const m = document.getElementById('locmodal');
  if (!m || m.hidden) return;
  m.hidden = true;
  document.body.classList.remove('lock');
  LM.on = false;
  if (LM.prev && LM.prev.focus){ try { LM.prev.focus(); } catch(e){} }
  LM.prev = null;
}
function nsGeoRun(manual){
  const btn = document.getElementById('nstopRf');
  if (!navigator.geolocation){
    nsBar('이 브라우저에서는 위치 기능을 쓸 수 없어요 · 거점이나 정류장 이름으로 찾아보세요', false);
    return;
  }
  if (btn) btn.disabled = true;
  nsBar('현재 위치에서 가까운 정류장을 찾는 중…', true);
  navigator.geolocation.getCurrentPosition(p => {
    if (btn) btn.disabled = false;
    NSTOP.denied = false;
    nsSavePick(null);
    nstopNearby(p.coords.latitude, p.coords.longitude, false);
  }, err => {
    if (btn) btn.disabled = false;
    const c = err && err.code;
    NSTOP.denied = (c === 1);
    if (c === 1){
      /* 시스템 허용 창이 다시 뜨지 않는 차단 상태 — 버튼으로 불렀을 때만 알람 */
      if (manual) nsLocAlarm(function(){ nsGeoRun(true); });
      else nsBar('거점을 고르거나 정류장 이름으로 찾아보세요', false);
      return;
    }
    const msg = c === 3 ? '위치 확인이 늦어져 ' + NS_DEF_LABEL + ' 기준으로 보여드립니다.'
      : '위치를 확인하지 못해 ' + NS_DEF_LABEL + ' 기준으로 보여드립니다.';
    const sv = nsSaved();
    if (sv) nstopNearby(sv.lat, sv.lng, true, msg);
    else nstopNearby(NS_DEF.lat, NS_DEF.lng, false, msg);
  }, { enableHighAccuracy:true, timeout:9000, maximumAge:60000 });
}
/* 버스노선표 탭을 열면 버튼 없이 한 번, 내 위치로 가까운 정류장·실시간 도착을 채운다.
   · 세션당 1회(NSTOP.autoTried) — 탭을 오갈 때마다 같은 위치 요청을 반복하지 않는다.
     수동 '📍 내 위치로 찾기' 버튼은 언제나 다시 동작한다.
   · 이미 목록이 있거나 사용자가 고른 정류장(nsSavedPick)이 있으면 그 선택을 그대로 둔다.
   · 허용(granted)이면 조용히 조회하고, 물어보는 상태(prompt)면 이 진입을 계기로 1회 요청한다.
   · 차단(denied)이면 안내 카드 없이 거점 버튼·검색창만 깔끔히 남긴다. */
function nsAutoStart(){
  if (NSTOP.autoTried || NSTOP.groups.length || NSTOP.busy) return true;
  NSTOP.autoTried = true;
  if (!navigator.geolocation) return false;
  if (navigator.permissions && navigator.permissions.query){
    let p = null;
    try { p = navigator.permissions.query({ name:'geolocation' }); } catch(e){ p = null; }
    if (p && p.then){
      p.then(st => {
        if (st && st.state === 'denied'){
          NSTOP.denied = true;
          nsBar('거점을 고르거나 정류장 이름으로 찾아보세요', false);
          return;
        }
        nsGeoRun(false);
      }).catch(() => nsGeoRun(false));
      return true;
    }
  }
  nsGeoRun(false);
  return true;
}
function nsShell(){
  return '<section class="nstop" id="nstop" aria-labelledby="nstopT">'
    + '<p class="nstop-live" id="nstopLive"><i class="live-dot" aria-hidden="true"></i><b>실시간</b> '
    + '<span id="nstopLiveTxt">내 위치로 가까운 정류장을 찾아보세요</span>'
    + '<span class="nstop-cd" aria-hidden="true">·</span><span class="nstop-cd">30초 자동 갱신</span></p>'
    + '<div class="nstop-h"><h2 id="nstopT"><span aria-hidden="true">📍</span>내 위치 가까운 버스정류장'
    + '<span class="nstop-top">상행·하행 TOP 3</span></h2>'
    + '<div class="nstop-tools"><button class="nstop-rf" type="button" id="nstopRf">📍 내 위치로 찾기</button></div></div>'
    + '<div class="nstop-find">'
    + '<div class="nstop-search" id="nstopSearch">'
    + '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.6"/><path d="m15.7 15.7 4.6 4.6"/></svg>'
    + '<input id="nstopQ" type="search" inputmode="search" autocomplete="off" placeholder="정류장 이름으로 찾기 (예: 터미널, 시청)" aria-label="정류장 이름 검색" aria-expanded="false" aria-controls="nstopSr">'
    + '<button class="nstop-qc" type="button" id="nstopQc" aria-label="검색어 지우기">×</button>'
    + '<ul class="nstop-sr" id="nstopSr" role="listbox" aria-label="정류장 검색 결과"></ul>'
    + '</div>'
    + '<div class="nstop-hubs" role="group" aria-label="주요 거점 정류장">'
    + NS_HUBS.map((h, i) => '<button type="button" class="nstop-hub" data-ns-hub="' + i + '" aria-pressed="false">' + nsEsc(h.t) + '</button>').join('')
    + '</div></div>'
    + '<div id="nstopBody"><p class="nstop-idle">거점을 고르거나 정류장 이름으로 찾으면, 위치 권한 없이도 '
    + '지금 오는 버스 TOP 3를 보여드립니다.</p></div>'
    + '<p class="nstop-upd">최종 업데이트 <b id="nstopAt">—</b></p>'
    + '</section>';
}
function nsBar(txt, wait){
  const t = document.getElementById('nstopLiveTxt');
  const b = document.getElementById('nstopLive');
  if (t) t.textContent = txt;
  if (b) b.classList.toggle('is-wait', !!wait);
}
function nsChip(g, i){
  return '<button type="button" class="nstop-chip" data-ns-g="' + i + '" aria-pressed="' + (i === NSTOP.gi) + '">'
    + (g.live ? '<i class="live-dot" aria-hidden="true"></i>' : '')
    + '<b>' + nsEsc(g.name) + '</b><span>' + g.distance + 'm</span></button>';
}
function nsRow(it){
  const no = String(it.no == null ? '' : it.no).replace(/\*/g, '');
  const fv = isFav('cbus:' + no) ? ' fv' : '';
  const min = Number(it.min) || 0;
  let main;
  if (it.src === 'bis' && min <= 0) main = '<b>곧</b> 도착';
  else if (min < 60) main = '<b>' + min + '</b>분 후 도착';
  else main = '<b>' + Math.floor(min / 60) + '</b>시간 ' + (min % 60 ? (min % 60) + '분 후 도착' : '후 도착');
  let sub = '';
  if (it.src === 'bis'){
    if (it.stops != null) sub = it.stops <= 0 ? '정류장 도착' : it.stops + '정거장 전';
    if (it.dest) sub += (sub ? ' · ' : '') + it.dest;
  } else {
    sub = (it.stops ? it.stops + '정거장 전' : '') + (it.at ? (it.stops ? ' · ' : '') + '현재 ' + it.at : '');
    if (!sub) sub = 'GPS 위치 기준';
  }
  return '<li class="nrow' + (it.src === 'bis' ? ' bis' : '') + '">'
    + '<button type="button" class="nno' + fv + '" data-route="' + nsEsc(no) + '" title="' + nsEsc(no) + '번 노선도·실시간 버스 위치" aria-label="' + nsEsc(no) + '번 노선도 보기">' + nsEsc(it.no) + '</button>'
    + '<span class="nmain">' + main + '</span>'
    + (sub ? '<span class="nsub">' + nsEsc(sub) + '</span>' : '')
    + '</li>';
}
function nsCard(d, g){
  const res = d.res;
  const items = (res && res.items) || [];
  const routes = (res && res.routes) || [];
  const hasBis = items.some(x => x.src === 'bis');
  const badge = (items.length && res && res.stale)
    ? '<span class="nbadge wait">지난 정보</span>'
    : items.length
    ? (hasBis ? '<span class="nbadge live"><i class="live-dot" aria-hidden="true"></i>실시간</span>' : '<span class="nbadge gps">실시간 GPS</span>')
    : (res && res.loading ? '<span class="nbadge wait"><i class="live-dot" aria-hidden="true"></i>확인 중</span>'
      : '<span class="nbadge none">도착정보 없음</span>');
  const dir = (res && res.dirLabel) || nsDirOf(d.node) || '';
  const names = [];
  routes.forEach(r => { if (r.no && names.indexOf(r.no) < 0) names.push(r.no); });
  const foot = names.length
    ? '<p class="nfoot">이 방면 노선 <b>' + names.length + '개</b> · ' + nsEsc(names.slice(0, 12).join(' ')) + (names.length > 12 ? ' …' : '') + '</p>'
    : '';
  const body = items.length
    ? '<ol class="nlist">' + items.map(nsRow).join('') + '</ol>'
    : (res && res.loading ? '<p class="nempty">실시간 도착정보 확인 중…</p>'
      : '<p class="nempty">' + (nsNight() ? '현재 도착 예정 버스 없음 · 운행 종료 시간대일 수 있습니다'
      : '지금 이 방면으로 다가오는 버스가 없습니다') + '</p>');
  return '<article class="ndir' + (items.length ? ' is-live' : '') + '">'
    + '<header><button type="button" class="ndir-nm" data-stop-map data-nm="' + nsEsc((d.node && d.node.nm) || g.name)
    + '" data-no="' + nsEsc((d.node && d.node.no) || '') + '" data-lat="' + (d.node && d.node.lat != null ? d.node.lat : '')
    + '" data-lng="' + (d.node && d.node.lng != null ? d.node.lng : '') + '" title="정류장 위치 보기">'
    + nsEsc((d.node && d.node.nm) || g.name) + (d.node && d.node.no ? '<i>No. ' + nsEsc(d.node.no) + '</i>' : '') + '</button>'
    + badge + '</header>'
    + (dir ? '<p class="ndir-line"><span class="ndir-dir">' + nsEsc(dir) + '</span></p>' : '')
    + body + foot + '</article>';
}
function nstopPaint(){
  const box = document.getElementById('nstopBody');
  try { nsDirLoad(); } catch(e){}
  const g = NSTOP.groups[NSTOP.gi];
  if (!box || !g) return;
  let note = '';
  const first = NSTOP.groups[0];
  if (NSTOP.auto && NSTOP.gi > 0 && first && !first.live){
    note = '<p class="nstop-note">가장 가까운 ' + nsEsc(first.name) + '(' + first.distance + 'm)에 지금 실시간 도착정보가 없어 '
      + nsEsc(g.name) + '(' + g.distance + 'm)을 보여드립니다. <button type="button" data-ns-g="0">그래도 ' + nsEsc(first.name) + ' 보기</button></p>';
  } else if (NSTOP.note){
    note = '<p class="nstop-note">' + nsEsc(NSTOP.note) + '</p>';
  }
  const chips = NSTOP.mode === 'near'
    ? '<div class="nstop-chips" role="group" aria-label="가까운 정류장">' + NSTOP.groups.map(nsChip).join('') + '</div>'
    : '';
  const selLine = (NSTOP.mode === 'stop' && NSTOP.sel)
    ? '<p class="nstop-sel">고른 정류장 '
      + '<button type="button" class="ns-nm" data-stop-map data-nm="' + nsEsc(NSTOP.sel.nm || NSTOP.sel.label)
      + '" data-no="' + nsEsc(NSTOP.sel.no || '') + '" data-lat="' + (NSTOP.sel.lat == null ? '' : NSTOP.sel.lat)
      + '" data-lng="' + (NSTOP.sel.lng == null ? '' : NSTOP.sel.lng) + '" title="정류장 위치 보기">'
      + nsEsc(NSTOP.sel.label || NSTOP.sel.nm) + '</button> 기준 TOP 3 · '
      + '<button type="button" data-ns-back>📍 내 위치로 돌아가기</button></p>' : '';
  const cards = NSTOP.dirs.length
    ? '<div class="nstop-grid">' + NSTOP.dirs.map(d => nsCard(d, g)).join('') + '</div>'
    : '<p class="nstop-wait">도착 정보를 확인하는 중…</p>';
  box.innerHTML = note + selLine + chips + cards;
  nsHubState();
  const at = document.getElementById('nstopAt');
  if (at) at.textContent = NSTOP.at || '—';
  const any = NSTOP.dirs.some(d => d.res && d.res.items && d.res.items.length);
  const gpsOnly = any && !NSTOP.dirs.some(d => d.res && d.res.items.some(x => x.src === 'bis'));
  const loading = NSTOP.dirs.some(d => !!(d.res && d.res.loading));
  if (!NSTOP.dirs.length) nsBar('도착정보 확인 중…', true);
  else if (any) nsBar(gpsOnly ? 'GPS 위치로 계산한 도착 순서' : '도착정보 연동 중', false);
  else if (loading) nsBar('도착정보 확인 중…', true);
  else nsBar('도착정보 없음 · 노선만 표시', true);
  if (typeof NSF !== 'undefined' && NSF.staleT && Date.now() - NSF.staleT < 180000){
    const _sb = document.getElementById('nstopLiveTxt');
    if (_sb && _sb.textContent.indexOf('일시 지연') < 0) _sb.textContent += ' · 직전 정상 정보(일시 지연)';
  }
}
/* 내 위치 → 가까운 정류장 묶음(같은 이름 = 상행·하행) */
function nstopNearby(lat, lng, silent, note){
  NSTOP.lat = lat; NSTOP.lng = lng; NSTOP.note = note || '';
  NSTOP.mode = 'near'; NSTOP.sel = null;
  NSTOP.dirs = []; NSTOP.at = null; NSTOP.auto = false;
  nsBar(silent ? '최근 위치 기준으로 정류장을 찾는 중…' : '현재 위치에서 가까운 정류장을 찾는 중…', true);
  const box = document.getElementById('nstopBody');
  if (box) box.innerHTML = '<p class="nstop-wait">가까운 정류장을 찾는 중…</p>';
  nsStops().then(all => {
    const near = all.map(s => ({ s:s, d:Math.round(nsDistance(lat, lng, s.lat, s.lng)) }))
      .sort((a, b) => a.d - b.d).slice(0, 40);
    const groups = [];
    near.forEach(it => {
      let g = null;
      for (const x of groups){
        if (x.name !== it.s.nm || x.nodes.length >= 2) continue;
        if (nsDistance(x.nodes[0].lat, x.nodes[0].lng, it.s.lat, it.s.lng) < 600){ g = x; break; }
      }
      if (!g){ g = { name: it.s.nm, distance: it.d, nodes: [], live: false }; groups.push(g); }
      g.nodes.push({ id: it.s.id, no: it.s.no, distance: it.d, lat: it.s.lat, lng: it.s.lng, live: 0 });
    });
    groups.sort((a, b) => a.distance - b.distance);
    NSTOP.groups = groups.slice(0, 8);
    if (!NSTOP.denied) nsSave(lat, lng, NSTOP.groups[0] ? NSTOP.groups[0].name : '');
    if (!NSTOP.groups.length) throw new Error('no stops');
    /* 앞쪽 4개 정류장의 실시간 도착정보 유무만 미리 확인 → 비어 있지 않은 가장 가까운 정류장 선택 */
    const probe = [];
    NSTOP.groups.slice(0, 4).forEach(g => g.nodes.forEach(n => probe.push(n)));
    return nsEach(probe, 4, n => nsItems('ArvlInfoInqireService/getSttnAcctoArvlPrearngeInfoList', { cityCode:NS_CITY, nodeId:n.id, numOfRows:20 })
      .then(list => { n.live = list.length; }));
  }).then(() => {
    NSTOP.groups.slice(0, 4).forEach(g => { g.live = g.nodes.some(n => n.live > 0); });
    let gi = 0;
    for (let i = 0; i < NSTOP.groups.length; i++){ if (NSTOP.groups[i].live){ gi = i; break; } }
    NSTOP.gi = gi;
    NSTOP.auto = gi > 0;
    nstopLoad(false);
    nstopStart();
  }).catch(() => {
    nsBar('공공데이터포털 버스 서버 지연 중 · 잠시 후 다시 눌러 주세요', true);
    if (box) box.innerHTML = '<p class="nstop-empty">공공데이터포털 버스 서버 지연 중 · 잠시 후 다시 눌러 주세요. '
      + '<button type="button" class="nstop-link" data-ns-retry>다시 찾기</button></p>';
  });
}
/* ── 0초 선표시용 캐시 ──────────────────────────────────────────
   · nsTopCache: 정류장 한 곳의 마지막 도착 TOP 3 (탭을 다시 열면 곧바로 그린다)
   · nsNodeRoutes(…Sync): 정류장 경유 노선 목록 12시간 캐시 (탭 진입 즉시 카드 뼈대)
   · nsPrefetchMeta: 노선 정류장 순서 6시간 캐시를 백그라운드로 미리 채운다 */
function nsTopKey(id){ return NSTOP.key + '_top_' + id; }
function nsTopCache(id, ttl){
  try {
    const o = JSON.parse(localStorage.getItem(nsTopKey(id)) || 'null');
    if (o && o.v && (ttl == null || Date.now() - o.t < ttl)) return o.v;
  } catch(e){}
  return null;
}
function nsTopAge(id){
  try {
    const o = JSON.parse(localStorage.getItem(nsTopKey(id)) || 'null');
    return o ? (Date.now() - o.t) : null;
  } catch(e){ return null; }
}
function nsTopSave(id, res){
  try { localStorage.setItem(nsTopKey(id), JSON.stringify({ t:Date.now(), v:res })); } catch(e){}
}
function nsStopsSync(){
  if (NS_STATIC.data && NS_STATIC.data.length) return NS_STATIC.data;
  try {
    const o = JSON.parse(localStorage.getItem(NSTOP.key.replace(/_nearstop$/, '_stops_v1')) || 'null');
    if (o && o.full && o.v && o.v.length) return o.v;
  } catch(e){}
  return null;
}
function nsNodeRoutesSync(id){
  try {
    const o = JSON.parse(localStorage.getItem(NSTOP.key + '_routes_' + id) || 'null');
    if (o && o.v && o.v.length && Date.now() - o.t < 7 * 24 * 3600e3) return o.v;
  } catch(e){}
  return [];
}
function nsNodeRoutes(id){
  const key = NSTOP.key + '_routes_' + id;
  try {
    const o = JSON.parse(localStorage.getItem(key) || 'null');
    if (o && o.v && o.v.length && Date.now() - o.t < 7 * 24 * 3600e3) return Promise.resolve(o.v);
  } catch(e){}
  return nsItems('BusSttnInfoInqireService/getSttnThrghRouteList', { cityCode:NS_CITY, nodeid:id, numOfRows:60 })
    .then(list => {
      if (list && list.length){ try { localStorage.setItem(key, JSON.stringify({ t:Date.now(), v:list })); } catch(e){} }
      return list || [];
    });
}
/* 캐시된 노선 목록만으로 카드를 곧바로 그린다 (실시간은 곧 상태 띠만 바뀐다) */
function nsTopMeta(n){
  const rts = nsNodeRoutesSync(n.id);
  const seen = {}, routes = [];
  rts.forEach(r => { const id = String(r.routeid || ''); if (!id || seen[id]) return; seen[id] = 1; routes.push(r); });
  return { items:[], routes: routes.slice(0, 24).map(r => ({ no:String(r.routeno), id:String(r.routeid) })),
    count: routes.length, dirLabel:'', loading:true };
}
/* 노선 정류장 순서(6시간 캐시)를 백그라운드로 미리 받아 둔다 — 다음 갱신부터 1라운드 */
function nsPrefetchMeta(g){
  if (!g) return;
  const mark = NSTOP.key + '_meta_' + g.name;
  if (NSTOP.meta === g.name) return;
  NSTOP.meta = g.name;
  setTimeout(() => {
    try {
      /* TAGO 동시 세션을 아끼려고 노선 목록(2회)만 먼저 받고, 정류장 순서는 앞 6개 노선만 */
      nsEach(g.nodes.slice(0, 2), 2, n => nsNodeRoutes(n.id).then(rts =>
        nsEach((rts || []).slice(0, 6), 2, r => nsRouteStops(r.routeid).catch(() => []))
      )).catch(() => {});
    } catch(e){}
  }, 2000);
}

/* ── action=fastest — 서버 한 방 조회 + 접속 즉시 프리페치 (Worker v3.2) ─────────
   Worker v3.2 는 한 요청에 담긴 정류장 수에 따라 노선 묶음(perLimit)을 1곳 6 · 2곳 3 · 3곳 2 로 줄인다.
   그래서 fastest 는 정류장마다 따로(정류장당 1콜) 부르고, 3곳 이상이면 2+1 로 나눠 부른다.
   · offset=0 응답의 nextOffset(다음 노선 묶음)을 최대 2묶음까지 백그라운드로 이어받아
     첫 화면을 먼저 그린 뒤 정렬·병합해 갱신한다.
   · 진행 중인 요청을 그대로 돌려주어(NSF.wait) 프리페치와 탭 클릭이 중복 호출하지 않는다.
   · Worker 500(스크립트 오류)은 0.4초 뒤 1회 다시 시도하고, 그래도 실패하면 그 정류장만 5분 건너뛴다. */
const NSF = {
  api: 'https://seosan-bus.aitalk-private.workers.dev/',
  city: (typeof NS_CITY !== 'undefined' && NS_CITY) ? NS_CITY : '34050',
  wait: {}, more: {}, next: {}, hubPre: 0
};
const NSF_BAD_TTL = 5 * 60e3;      /* 500 정류장 건너뛰기 — v3.2 에서 대부분 200 이라 30분 → 5분 */
function nsfUrl(nodeId, city, extra){
  const q = new URLSearchParams();
  q.set('action', 'fastest');
  q.set('nodeId', nodeId);
  q.set('cityCode', city || NSF.city);
  q.set('limit', '12');
  q.set('offset', String((extra && extra.offset) || 0));
  if (extra && extra.skipEnd) q.set('skipEnd', extra.skipEnd);
  if (extra && extra.onlyEnd) q.set('onlyEnd', extra.onlyEnd);
  return NSF.api + '?' + q.toString();
}
/* fastest 응답 한 정류장분 → 카드가 쓰는 {items, routes, dirLabel, count}
   items 는 카드용 TOP 3, all 은 nextOffset 병합용 전체 목록 */
function nsfRes(nodeId, part){
  const items = [];
  (part.arvl || []).forEach(a => {
    const no = String(a.no == null ? '' : a.no).trim();
    const sec = Number(a.sec);
    if (!no || !isFinite(sec)) return;
    const stops = Number(a.stops);
    items.push({ no:no, min:Math.max(0, Math.round(sec / 60)), stops:isFinite(stops) ? stops : null,
      src:'bis', routeId:'', at:'', dest:String(a.dest || '') });
  });
  (part.buses || []).forEach(b => {
    const no = String(b.no == null ? '' : b.no).trim();
    if (!no) return;
    const away = Number(b.away), mn = Number(b.min);
    items.push({ no:no,
      min:isFinite(mn) ? Math.max(1, Math.round(mn)) : Math.max(1, Math.round((isFinite(away) ? away : 1) * 1.5)),
      stops:isFinite(away) ? Math.max(0, away) : null, src:'gps', routeId:String(b.rid || ''),
      at:String(b.cur || ''), dest:String(b.dest || '') });
  });
  items.sort((a, b) => a.min - b.min);
  /* 같은 노선은 가장 빨리 오는 한 대만 */
  const seen = {}, uniq = [];
  items.forEach(it => { const k = String(it.no).replace(/\*/g, ''); if (seen[k]) return; seen[k] = 1; uniq.push(it); });
  const old = nsTopCache(nodeId, 12 * 3600e3);          /* 지난 계산의 방면 이름만 재사용 */
  const rts = (typeof nsNodeRoutesSync === 'function') ? nsNodeRoutesSync(nodeId) : [];
  const routes = (rts || []).slice(0, 24).map(r => ({ no:String(r.routeno == null ? '' : r.routeno), id:String(r.routeid || '') }));
  return {
    items: uniq.slice(0, 3),
    all: uniq,
    routes: routes,
    count: Number(part.totalRoutes) || routes.length,
    dirLabel: (old && old.dirLabel) || '',
    loading: false,
    fast: 1,
    veh: uniq.some(x => x.src === 'gps') ? 1 : 0      /* bus_index 스윕 사이트가 참고하는 필드 */
  };
}
function nsFastNode(nodeId, extra){
  const city = (extra && extra.city) || NSF.city;
  const key = nodeId + '|' + city + '|' + ((extra && extra.skipEnd) || '') + '|' + ((extra && extra.onlyEnd) || '') + '|' + ((extra && extra.offset) || 0);
  if (NSF.wait[key]) return NSF.wait[key];             /* 진행 중인 요청을 그대로 구독 */
  /* Worker 가 500(스크립트 오류)을 낸 정류장은 5분 동안 fastest 를 건너뛴다 */
  if (!(extra && extra.offset)){
    try {
      const bad = JSON.parse(localStorage.getItem('fastest_bad_' + nodeId) || 'null');
      if (bad && Date.now() - bad < NSF_BAD_TTL) return Promise.reject(new Error('fastest skip'));
    } catch(e){}
  }
  const one = () => __busTxt(nsfUrl(nodeId, city, extra), 10000);
  const p = one().catch(e => {
    if (!/^HTTP 5/.test(String((e && e.message) || ''))) throw e;   /* v3.7: 5xx(504 포함) 0.4초 뒤 1회 재시도 */
    return new Promise(res => setTimeout(res, 400)).then(one);
  }).then(j => {
    if (!j || j.ok !== true) throw new Error('fastest');
    if (j.__te && j.__te !== 'NONE' && !((j.arvl || []).length) && !((j.buses || []).length) && !((j.parts && j.parts[0] && ((j.parts[0].arvl || []).length || (j.parts[0].buses || []).length)))) throw new Error('fastest ' + j.__te);
    if (j.stale) NSF.staleT = Date.now();   /* Worker v3.4: 캐시 만료 시 직전 정상 정보(stale) */
    const part = (j.parts && j.parts[0]) || { nodeId:nodeId, arvl:(j.arvl || []), buses:(j.buses || []), totalRoutes:0 };
    if (!(extra && extra.offset)){
      /* 다음 노선 묶음 위치 — nsFastMore 가 이어받아 병합한다 */
      NSF.next[nodeId] = (part.nextOffset == null) ? null : Number(part.nextOffset);
    }
    const _r = nsfRes(nodeId, part);
    if (j.stale){ _r.stale = 1; _r.err = 1; _r.staleTs = (Number(j.cachedAtMs) || (j.cachedAt ? Date.parse(j.cachedAt) : 0) || Number(j.ts) || Date.now()); }
    return { res:_r, part:part };
  }).catch(e => {
    if (/^HTTP 5/.test(String((e && e.message) || '')) && !/^HTTP 504/.test(String((e && e.message) || ''))){
      try { localStorage.setItem('fastest_bad_' + nodeId, String(Date.now())); } catch(_){}
    }
    throw e;
  });
  const done = p.then(v => { delete NSF.wait[key]; return v; },
    e => { delete NSF.wait[key]; throw e; });
  NSF.wait[key] = done;
  return done;
}
/* fastest 가 0건이면 BIS 도착정보 1회로 보완한다 — GPS 로 잡히지 않는 도착도 표시 */
function nsFastBis(nodeId, city){
  return nsItems('ArvlInfoInqireService/getSttnAcctoArvlPrearngeInfoList',
    { cityCode:city || NSF.city, nodeId:nodeId, numOfRows:20 }).then(list => {
    const out = [];
    (list || []).forEach(it => {
      const no = String(it.routeno == null ? '' : it.routeno).trim();
      const sec = Number(it.arrtime);
      if (!no || !isFinite(sec)) return;
      const stops = Number(it.arrprevstationcnt);
      out.push({ no:no, min:Math.max(0, Math.round(sec / 60)), stops:isFinite(stops) ? stops : null,
        src:'bis', routeId:String(it.routeid || ''), at:'', dest:String(it.routeDestNm || '') });
    });
    out.sort((a, b) => a.min - b.min);
    return out;
  }).catch(() => []);
}
/* 정류장 묶음 → { nodeId: res } — 정류장마다 한 콜(동시에). 3곳 이상은 2+1 로 나눈다(v3.2 perLimit) */
function nsFastBoard(nodes){
  const all = (nodes || []).filter(n => n && n.id);
  if (!all.length) return Promise.reject(new Error('no node'));
  const cityOf = n => n.c || (n.cs && n.cs[0]) || NSF.city;
  const board = list => Promise.all(list.map(n => {
    return nsFastNode(n.id, { city:cityOf(n) }).then(v => ({ id:n.id, res:v.res })).catch(() => null);
  })).then(rows => {
    const map = {};
    rows.forEach(x => { if (x) map[x.id] = x.res; });
    if (!Object.keys(map).length) throw new Error('fastest empty');
    /* 표시할 버스가 0대인 정류장만 BIS 도착정보 1회로 보완(정류장당 1콜) */
    const thin = list.filter(n => !map[n.id] || !((map[n.id].items || []).length));
    if (!thin.length) return map;
    return Promise.all(thin.map(n => nsFastBis(n.id, cityOf(n)))).then(fills => {
      fills.forEach((f, i) => {
        if (!f || !f.length) return;
        const n = thin[i], cur = map[n.id];
        const merged = (f.concat((cur && (cur.all || cur.items)) || [])).sort((a, b) => a.min - b.min);
        const seen = {}, items = [];
        merged.forEach(it => { const k = String(it.no).replace(/\*/g, ''); if (seen[k]) return; seen[k] = 1; items.push(it); });
        map[n.id] = Object.assign({ routes:[], count:0, dirLabel:'', loading:false }, cur || {}, { items:items.slice(0, 3), all:items, fast:1 });
      });
      return map;
    });
  });
  if (all.length <= 2) return board(all);
  return board(all.slice(0, 2)).catch(() => ({}))
    .then(m => board(all.slice(2)).then(m2 => Object.assign(m, m2)).catch(() => m));
}
/* offset=0 응답의 nextOffset 을 이어받아 다음 노선 묶음을 백그라운드로 받아 정렬·병합한다.
   · TOP 3 가 3대 미만이면 최대 2묶음, 3대가 찼어도 3번째가 3분보다 뒤면 1묶음 더 본다
     (뒷묶음 노선이 더 빨리 올 수 있다). 정류장당 60초에 1회. */
function nsFastMore(nodes){
  (nodes || []).forEach(n => {
    if (!n || !n.id) return;
    const city = n.c || (n.cs && n.cs[0]) || NSF.city;
    const cur0 = nsTopCache(n.id, 45e3);
    const cnt0 = (cur0 && (cur0.items || []).length) || 0;
    const third = cur0 && (cur0.items || [])[2];
    const pages = (cnt0 < 3) ? 2 : ((third && third.min > 3) ? 1 : 0);
    const next0 = NSF.next[n.id];
    if (!pages || next0 == null) return;
    if (NSF.more[n.id] && Date.now() - NSF.more[n.id] < 60000) return;
    NSF.more[n.id] = Date.now();
    const sig = list => (list || []).slice(0, 3).map(x => String(x.no).replace(/\*/g, '') + ':' + x.min).join(',');
    const step = (off, left) => {
      if (off == null || left <= 0) return;
      nsFastNode(n.id, { city:city, offset:off }).then(v => {
        const extra = (v.res && (v.res.all || v.res.items)) || [];
        const now = nsTopCache(n.id, 45e3) || cur0;
        if (!extra.length || !now) return;
        const all = ((now.all || now.items) || []).concat(extra).sort((a, b) => a.min - b.min);
        const seen = {}, items = [];
        all.forEach(it => { const k = String(it.no).replace(/\*/g, ''); if (seen[k]) return; seen[k] = 1; items.push(it); });
        const merged = { items:items.slice(0, 3), all:items, routes:now.routes || [], count:now.count,
          dirLabel:now.dirLabel || '', loading:false, fast:1, veh:now.veh || 0 };
        if (sig(merged.items) !== sig(now.items)){
          nsTopSave(n.id, merged);
          let hit = false;
          (NSTOP.dirs || []).forEach(d => { if (d.node && d.node.id === n.id && d.res){ d.res = merged; hit = true; } });
          if (hit && document.getElementById('nstopBody')) nstopPaint();
        }
        const nx = (v.part && v.part.nextOffset != null) ? Number(v.part.nextOffset) : null;
        if (nx != null && left > 1 && (merged.items || []).length < 3) step(nx, left - 1);
      }).catch(() => {});
    };
    step(next0, pages);
  });
}
/* 주요 거점 정류장 백그라운드 프리페치 —
   기본 정류장 프리페치가 끝난 뒤 화면 상단 거점 버튼(상위 4곳)의 도착정보를 1.5초 간격으로
   미리 받아 45초 캐시에 넣는다. 거점 버튼을 눌러도 '확인 중' 없이 곧바로 도착 시간이 뜬다. */
function nsHubPrefetch(){
  if (NSF.hubPre) return;
  const all = (NSTOP.all && NSTOP.all.length) ? NSTOP.all : ((typeof nsStopsSync === 'function') ? nsStopsSync() : null);
  if (!all || !all.length) return;                       /* 정류장 목록이 아직 없으면 다음 호출에서 */
  if (NSTOP.busy){ setTimeout(() => { try { nsHubPrefetch(); } catch(e){} }, 2500); return; }
  if (typeof NS_HUBS === 'undefined' || !NS_HUBS || !NS_HUBS.length) return;
  NSF.hubPre = 1;
  const curSel = (NSTOP.mode === 'stop' && NSTOP.sel) ? NSTOP.sel.hub : '';
  const jobs = [];
  NS_HUBS.slice(0, 4).forEach(h => {
    if (h.t === curSel) return;                          /* 지금 화면에 뜬 거점은 nstopLoad 가 받는다 */
    const g = nsHubGroup(all, h);
    (g.nodes || []).filter(n => n && n.id).slice(0, 2).forEach(n => jobs.push(n));
  });
  const step = i => {
    if (i >= jobs.length || NSTOP.busy || document.hidden) return;
    const n = jobs[i];
    const city = n.c || (n.cs && n.cs[0]) || NSF.city;
    const go = nsTopCache(n.id, 45e3) ? Promise.resolve() : Promise.race([
      nsFastNode(n.id, { city:city }).then(v => { if (v && v.res) nsTopSave(n.id, v.res); }).catch(() => {}),
      new Promise(res => setTimeout(res, 8000))
    ]);
    go.then(() => setTimeout(() => { try { step(i + 1); } catch(e){} }, 1500));
  };
  setTimeout(() => { try { step(0); } catch(e){} }, 400);
}
/* 정류장 한 곳의 도착 TOP 3 (BIS 우선 + 실시간 GPS 보완)
   · BIS 도착정보와 경유 노선 목록을 동시에 출발
   · 노선별로 정류장 순서(대부분 캐시)를 본 뒤, 그 정류장을 지나는 노선만 실시간 위치를
     조회한다 — TAGO 동시 세션(30개)을 아끼면서 한 라운드에 끝낸다 (동시 8개) */
function nsStopTop3(nodeId){
  return Promise.all([
    nsItems('ArvlInfoInqireService/getSttnAcctoArvlPrearngeInfoList', { cityCode:NS_CITY, nodeId:nodeId, numOfRows:40 }).catch(() => []),
    nsNodeRoutes(nodeId).catch(() => [])
  ]).then(both => {
    const bis = both[0], rts = both[1];
    const seen = {}, routes = [];
    rts.forEach(r => { const id = String(r.routeid || ''); if (!id || seen[id]) return; seen[id] = 1; routes.push(r); });
    const use = routes.slice(0, 16);
    return nsEach(use, 8, r => nsRouteStops(r.routeid).catch(() => []).then(st => {
      let i = -1;
      for (let k = 0; k < st.length; k++){ if (st[k].nodeid === nodeId){ i = k; break; } }
      if (i < 0) return { r:r, ord:0, len:st.length, next:'', prev:'', locs:[] };
      const info = { r:r, ord:st[i].nodeord || (i + 1), len:st.length,
        next:(st[i + 1] || {}).nodenm || '', prev:(st[i - 1] || {}).nodenm || '', locs:[] };
      return nsItems('BusLcInfoInqireService/getRouteAcctoBusLcList', { cityCode:NS_CITY, routeId:r.routeid, numOfRows:40 }).catch(() => [])
        .then(locs => { info.locs = locs || []; return info; });
    })).then(infos0 => {
      const infos = infos0.filter(x => !!x);
      const nextCount = {}, endCount = {};
      infos.forEach(x => {
        if (x.next) nextCount[x.next] = (nextCount[x.next] || 0) + 1;
        const e = String(x.r.endnodenm || '').trim();
        if (e && e !== String(x.r.startnodenm || '').trim()) endCount[e] = (endCount[e] || 0) + 1;
      });
      const nexts = Object.keys(nextCount).sort((a, b) => nextCount[b] - nextCount[a]);
      const ends = Object.keys(endCount).sort((a, b) => endCount[b] - endCount[a]);
      const out = [];
      bis.forEach(it => {
        const no = String(it.routeno == null ? '' : it.routeno).trim();
        const sec = Number(it.arrtime);
        if (!no || !isFinite(sec)) return;
        const stops = Number(it.arrprevstationcnt);
        out.push({ no:no, min:Math.max(0, Math.round(sec / 60)), stops:isFinite(stops) ? stops : null,
          src:'bis', routeId:String(it.routeid || ''), at:'', dest:String(it.routeDestNm || '') });
      });
      const bisRid = {}, bisNo = {};
      out.forEach(x => { if (x.routeId) bisRid[x.routeId] = 1; bisNo[x.no] = 1; });
      infos.filter(x => x.ord > 0).forEach(x => {
        (x.locs || []).forEach(b => {
          const o = Number(b.nodeord);
          if (!o) return;
          let away = x.ord - o;
          if (away <= 0){
            const loop = String(x.r.startnodenm || '') === String(x.r.endnodenm || '');
            if (loop && x.len > o) away = (x.len - o) + x.ord; else return;
          }
          if (away > 45) return;
          const no = String(b.routenm == null ? x.r.routeno : b.routenm).trim();
          if (bisRid[String(x.r.routeid)] || bisNo[no]) return;
          out.push({ no:no, min:Math.max(1, Math.round(away * 1.5)), stops:away, src:'gps',
            routeId:String(x.r.routeid), at:String(b.nodenm || ''), dest:'' });
        });
      });
      out.sort((a, b) => a.min - b.min);
      return {
        items: out.slice(0, 3),
        dirLabel: nexts[0] ? (nexts[0] + ' 방면') : (ends[0] ? (ends[0] + ' 방면') : ''),
        routes: routes.slice(0, 24).map(r => ({ no:String(r.routeno), id:String(r.routeid) })),
        count: routes.length
      };
    });
  }).catch(() => null);
}

/* 정류장 카드 — ① 캐시/노선 목록으로 0ms 선표시 → ② 실시간 도착이 오면 카드만 교체 */
function nstopLoad(silent, peek){
  const g = NSTOP.groups[NSTOP.gi];
  if (!g) return;
  /* 새 정류장을 클릭하면 이전에 진행 중이던 조회는 버리고 방금 클릭한 정류장을 즉시 조회한다 */
  var _q = NSTOP.gi + '|' + (g.name || '') + '|' + ((g.nodes && g.nodes[0] && g.nodes[0].id) || '');
  if (NSTOP.busy && NSTOP.busyQ !== _q){ NSTOP.gen++; NSTOP.busy = false; }
  const nodes = g.nodes.slice(0, 2);
  /* ① 탭을 열면 캐시(최대 10분)로 곧바로 그린다 — '확인 중' 빈 화면을 거치지 않는다.
        90초가 지난 캐시는 '지난 정보' 배지로 표시하고 뒤에서 새 값으로 바꾼다. */
  if (!silent || !NSTOP.dirs.length){
    const fresh = nodes.map(n => {
      const c = nsTopCache(n.id, 600e3);
      if (!c) return null;
      const a = nsTopAge(n.id);
      if (a != null && a > 90e3) return Object.assign({}, c, { stale:1 });
      return c;
    });
    NSTOP.dirs = nodes.map((n, i) => ({ node:n, res: fresh[i] || nsTopMeta(n) }));
    if (!NSTOP.at) NSTOP.at = nsClock();
    if (document.getElementById('nstopBody')) nstopPaint();
  }
  /* peek: 45초 안 캐시가 다 있으면 네트워크를 부르지 않고 그 캐시 화면을 그대로 둔다 */
  if (peek && nodes.every(n => { const a = nsTopAge(n.id); return a != null && a < 45e3; })) return;
  if (NSTOP.busy){ setTimeout(function(){ if (!NSTOP.busy) nstopLoad(silent); }, 300); return; }
  NSTOP.busyQ = _q;
  NSTOP.reqId = (NSTOP.reqId || 0) + 1;
  var _req = NSTOP.reqId;
  NSTOP.busy = true;
  /* ② 정류장마다 응답이 오는 대로 그 카드만 채운다 (두 곳을 다 기다리지 않는다) */
  let left = nodes.length;
  const put = function(i, res){
    if (_req !== NSTOP.reqId) return;
    const d = NSTOP.dirs[i];
    if (!d || !d.node || d.node.id !== nodes[i].id) return;
    if (res && res.items && res.items.length) nsTopSave(nodes[i].id, res);
    else {
      /* 이번 응답이 비었거나 실패해도 방금까지 보던 값(3분)이 있으면 지우지 않는다 */
      const c = nsTopCache(nodes[i].id, 180e3);
      if (c && c.items && c.items.length){
        res = Object.assign({}, c, { stale:1,
          routes:(res && res.routes && res.routes.length) ? res.routes : (c.routes || []) });
      }
    }
    d.res = res || { items:[], routes:[], dirLabel:'', count:0, loading:false };
    NSTOP.at = nsClock();
    if (document.getElementById('nstopBody')) nstopPaint();
  };
  const done = function(){
    if (--left > 0 || _req !== NSTOP.reqId) return;
    NSTOP.busy = false; NSTOP.at = nsClock(); nstopPaint();
    nsFastMore(nodes); nsPrefetchMeta(g);
  };
  if (!nodes.some(function(n, i){ const d = NSTOP.dirs[i]; return d && d.res && d.res.items && d.res.items.length; }))
    nsBar('도착정보 확인 중…', true);
  nodes.forEach(function(n, i){
    nsFastBoard([n]).then(function(map){ return (map && map[n.id]) || null; })
      .catch(function(){ try { return Promise.resolve(nsStopTop3(n.id)); } catch(e) { return Promise.resolve(null); } })
      .then(function(res){ put(i, res); }).then(done, done);
  });
  /* 응답이 오래 걸려도 화면이 '확인 중'에 묶이지 않게 8초 뒤 한 번 더 그린다 */
  setTimeout(function(){
    if (_req !== NSTOP.reqId || !NSTOP.busy) return;
    NSTOP.busy = false; NSTOP.at = nsClock();
    try { (NSTOP.dirs || []).forEach(function(d){ if (d.res && d.res.loading) d.res = Object.assign({}, d.res, { loading:0, err:1 }); }); } catch(e){}
    if (document.getElementById('nstopBody')) nstopPaint();
    }, 8000);
}

function nstopPick(i){
  if (!NSTOP.groups[i] || i === NSTOP.gi) return;
  NSTOP.gi = i;
  NSTOP.mode = 'near';
  NSTOP.note = '';
  NSTOP.auto = false;
  nstopLoad(false);
  nstopStart();
}
/* '📍 내 위치로 찾기'·'다시 찾기' 버튼 — 누를 때마다 항상 위치를 새로 조회한다 */
function nstopLocate(){ nsGeoRun(true); }
/* ── 버스 탭 백그라운드 프리페치 ─────────────────────────────────
   탭을 누르기 전에 정류장 목록과 도착정보를 미리 받아 둔다.
   · 버스 탭을 누르면 nstopBind 가 이미 받아 둔 NSTOP.groups·dirs 로 곧바로 그린다.
   · 위치 권한 팝업은 띄우지 않는다 — 저장한 정류장 → 최근 저장 위치 → 첫 거점 → 기본 중심 순.
   · 사용자가 먼저 탭을 눌러 조회 중(NSTOP.busy)이거나 목록이 이미 있으면 중복 호출하지 않는다. */
function nsNearGroups(all, lat, lng, max){
  const near = all.map(s => ({ s:s, d:Math.round(nsDistance(lat, lng, s.lat, s.lng)) }))
    .sort((a, b) => a.d - b.d).slice(0, 40);
  const groups = [];
  near.forEach(it => {
    let g = null;
    for (const x of groups){
      if (x.name !== it.s.nm || x.nodes.length >= 2) continue;
      if (nsDistance(x.nodes[0].lat, x.nodes[0].lng, it.s.lat, it.s.lng) < 600){ g = x; break; }
    }
    if (!g){ g = { name: it.s.nm, distance: it.d, nodes: [], live: false }; groups.push(g); }
    g.nodes.push({ id: it.s.id, no: it.s.no, distance: it.d, lat: it.s.lat, lng: it.s.lng, live: 0 });
  });
  groups.sort((a, b) => a.distance - b.distance);
  return groups.slice(0, max || 8);
}
function nstopPrefetch(){
  if (NSTOP.pre || NSTOP.busy || NSTOP.groups.length) return;
  NSTOP.pre = 1;
  const guard = setTimeout(() => { NSTOP.pre = 0; }, 25000);   /* 응답이 멈춰도 프리페치 잠금이 남지 않게 */
  const end = () => { clearTimeout(guard); NSTOP.pre = 0; };
  const taken = () => !!(NSTOP.busy || NSTOP.groups.length);
  const p = nsSavedPick();
  const sv = nsSaved();
  nsStops().then(all => {
    if (taken()) return;
    NSTOP.all = all;
    if (p){
      const hb = p.hub ? NS_HUBS.filter(h => h.t === p.hub)[0] : null;
      const g = hb ? nsHubGroup(all, hb) : nsStopGroup(all, p);
      if (!g || !g.nodes.length || !g.nodes[0].id) return;
      NSTOP.mode = 'stop'; NSTOP.note = ''; NSTOP.auto = false;
      NSTOP.sel = { nm:g.nodes[0].nm, id:g.nodes[0].id, label:(p.label || (hb && hb.t) || p.nm),
        hub:(hb && hb.t) || '', lat:g.nodes[0].lat, lng:g.nodes[0].lng, no:g.nodes[0].no || '' };
      NSTOP.groups = [g]; NSTOP.gi = 0;
      return nstopLoad(true);
    }
    if (sv){
      const groups = nsNearGroups(all, sv.lat, sv.lng, 8);
      if (!groups.length) return;
      NSTOP.lat = sv.lat; NSTOP.lng = sv.lng;
      NSTOP.mode = 'near'; NSTOP.sel = null; NSTOP.note = ''; NSTOP.auto = false;
      NSTOP.groups = groups; NSTOP.gi = 0;
      return nstopLoad(true);
    }
    const hub = NS_HUBS[0];
    const hg = hub ? nsHubGroup(all, hub) : null;
    if (hg && hg.nodes.length && hg.nodes[0].id){
      NSTOP.mode = 'stop'; NSTOP.note = ''; NSTOP.auto = false;
      NSTOP.sel = { nm:hg.nodes[0].nm, id:hg.nodes[0].id, label:hub.t, hub:hub.t,
        lat:hg.nodes[0].lat, lng:hg.nodes[0].lng, no:hg.nodes[0].no || '' };
      NSTOP.groups = [hg]; NSTOP.gi = 0;
      return nstopLoad(true);
    }
    const groups = nsNearGroups(all, NS_DEF.lat, NS_DEF.lng, 8);
    if (!groups.length) return;
    NSTOP.lat = NS_DEF.lat; NSTOP.lng = NS_DEF.lng;
    NSTOP.mode = 'near'; NSTOP.sel = null; NSTOP.auto = false;
    NSTOP.note = '아직 위치를 확인하지 않아 ' + NS_DEF_LABEL + ' 기준으로 보여드립니다.';
    NSTOP.groups = groups; NSTOP.gi = 0;
    return nstopLoad(true);
  }).catch(end).then(end).then(function(){ setTimeout(function(){ try{ nsHubPrefetch(); }catch(e){} }, 600); });
}
function nstopStart(){
  nstopStop();
  NSTOP.timer = setInterval(() => {
    if (document.hidden) return;
    if (!document.getElementById('nstop')){ nstopStop(); return; }
    if (!NSTOP.groups.length) return;
    nstopLoad(true);
  }, 30000);
}
function nstopStop(){ if (NSTOP.timer){ clearInterval(NSTOP.timer); NSTOP.timer = null; } }
/* 아직 정류장 목록이 없어도 카드 틀을 곧바로 그린다 — '확인 중' 상태로 두고 실시간이 오면 교체 */
function nsProvisional(label){
  const box = document.getElementById('nstopBody');
  if (!box || box.querySelector('.ndir')) return;
  const nm = label || ((NS_HUBS[0] || {}).t) || '정류장';
  box.innerHTML = '<div class="nstop-grid">' + [0, 1].map(() => nsCard({ node:{ nm:nm, no:'', lat:null, lng:null } },
    { items:[], routes:[], dirLabel:'', count:0, loading:true })).join('') + '</div>';
  nsBar('도착정보 확인 중…', true);
}
function nstopBind(){
  const rf = document.getElementById('nstopRf');
  if (rf && !rf.dataset.nsBound){ rf.dataset.nsBound = '1'; rf.addEventListener('click', nstopLocate); }
  const body = document.getElementById('nstopBody');
  if (body && !body.dataset.nsBound){
    body.dataset.nsBound = '1';
    body.addEventListener('click', e => {
      const chip = e.target.closest('[data-ns-g]');
      if (chip){ nstopPick(Number(chip.dataset.nsG)); return; }
      if (e.target.closest('[data-ns-back]')){ nsSavePick(null); NSTOP.denied = false; NSTOP.mode = 'idle'; nstopLocate(); return; }
      if (e.target.closest('[data-ns-retry]')){ NSTOP.denied = false; nstopLocate(); return; }
    });
  }
  const q = document.getElementById('nstopQ');
  const qw = document.getElementById('nstopSearch');
  if (q && !q.dataset.nsBound){
    q.dataset.nsBound = '1';
    q.addEventListener('input', () => {
      if (qw) qw.classList.toggle('has-q', !!q.value);
      q.setAttribute('aria-expanded', q.value ? 'true' : 'false');
      nsSearchPaint();
    });
    q.addEventListener('focus', nsSearchPaint);
    q.addEventListener('keydown', e => {
      if (e.key === 'Escape'){ nsSearchClose(); q.setAttribute('aria-expanded', 'false'); q.blur(); }
      else if (e.key === 'Enter'){
        const b = document.querySelector('#nstopSr button[data-ns-stop]');
        if (b){ e.preventDefault(); b.click(); }
      }
    });
  }
  const qc = document.getElementById('nstopQc');
  if (qc && !qc.dataset.nsBound){
    qc.dataset.nsBound = '1';
    qc.addEventListener('click', () => {
      if (q){ q.value = ''; q.setAttribute('aria-expanded', 'false'); q.focus(); }
      if (qw) qw.classList.remove('has-q');
      nsSearchClose();
    });
  }
  const sr = document.getElementById('nstopSr');
  if (sr && !sr.dataset.nsBound){
    sr.dataset.nsBound = '1';
    sr.addEventListener('click', e => {
      const b = e.target.closest('[data-ns-stop]');
      if (!b) return;
      const id = b.getAttribute('data-ns-stop');
      const st = (NSTOP.all || []).filter(s => s.id === id)[0];
      if (!st) return;
      nsSearchClose();
      if (q){ q.value = ''; q.setAttribute('aria-expanded', 'false'); }
      if (qw) qw.classList.remove('has-q');
      nsPickStop({ nm:st.nm, id:st.id, lat:st.lat, lng:st.lng });
    });
  }
  const hubs = document.querySelector('.nstop-hubs');
  if (hubs && !hubs.dataset.nsBound){
    hubs.dataset.nsBound = '1';
    hubs.addEventListener('click', e => {
      const b = e.target.closest('[data-ns-hub]');
      if (b) nsHubPick(Number(b.getAttribute('data-ns-hub')));
    });
  }
  if (!document.documentElement.dataset.nsOutside){
    document.documentElement.dataset.nsOutside = '1';
    document.addEventListener('click', e => {
      if (e.target.closest && e.target.closest('.nstop-find')) return;
      nsSearchClose();
    });
  }
  const _cold = function(){
      nsProvisional(NSTOP.sel ? NSTOP.sel.label : (NS_HUBS[0] || {}).t);
      const p = nsSavedPick();
      if (p){
        const hb = p.hub ? NS_HUBS.filter(h => h.t === p.hub)[0] : null;
        nsPickStop({ nm:p.nm, id:p.id, label:p.label, hub:hb || null, lat:p.lat, lng:p.lng });
      } else if (!nsAutoStart()){
        const sv = nsSaved();
        if (sv) nstopNearby(sv.lat, sv.lng, true);
      }
  };
  if (NSTOP.groups.length){ nstopPaint(); nstopLoad(true, 1); }
  else if (NSTOP.pre){
    /* 선조회(프리페치)가 이미 돌고 있으면 그 응답을 그대로 쓴다 — 같은 정류장을 두 번 조회하지 않는다 */
    nsProvisional(NSTOP.sel ? NSTOP.sel.label : (NS_HUBS[0] || {}).t);
    const _t0 = Date.now();
    const _w = setInterval(function(){
      if (NSTOP.groups.length){ clearInterval(_w); try{ nstopPaint(); nstopLoad(true, 1); }catch(e){} return; }
      if (Date.now() - _t0 > 7000){ clearInterval(_w); try{ _cold(); }catch(e){} }
    }, 250);
  }
  else _cold();
  nsHubState();
  nstopStart();
}

renderAll();

/* 메인 화면 렌더링을 마친 뒤 버스 탭 자료를 백그라운드로 미리 받아 둔다 — 탭 클릭 즉시 표시 */
setTimeout(function(){ try{ nstopPrefetch(); }catch(e){} }, 200);
try{ statMeSetup(); }catch(e){}
try{ statView(); }catch(e){}

/* 리틀리 띠 높이를 재서 툴바가 띠 아래에 붙게 한다 (2026-12-02 콤팩트 통일 띠) */
(function(){
  var dock = document.querySelector('.dealdock'), root = document.documentElement;
  if(!dock) return;
  function measure(){ root.style.setProperty('--dock-h', dock.offsetHeight + 'px'); }
  measure();
  window.addEventListener('resize', measure);
  window.addEventListener('orientationchange', measure);
  if('ResizeObserver' in window) new ResizeObserver(measure).observe(dock);
  if(document.fonts && document.fonts.ready) document.fonts.ready.then(measure).catch(function(){});
})();

/* ── NAVER Maps API v3 (NCP Maps, Dynamic Map) 공통 도우미 ───────────── */
function nvReady(){ return !!(window.naver && window.naver.maps); }
function nvLatLng(lat, lng){ return new window.naver.maps.LatLng(Number(lat), Number(lng)); }
function nvSize(w, h){ return new window.naver.maps.Size(w, h); }
function nvPoint(x, y){ return new window.naver.maps.Point(x, y); }
function nvDrop(list){
  (list || []).forEach(o => { try { if (o && typeof o.setMap === 'function') o.setMap(null); } catch(e){} });
}
function nvBounds(pts){
  let s = Infinity, w = Infinity, n = -Infinity, e = -Infinity;
  (pts || []).forEach(p => {
    const la = Number(p && p[0]), ln = Number(p && p[1]);
    if (!isFinite(la) || !isFinite(ln)) return;
    if (la < s) s = la; if (la > n) n = la;
    if (ln < w) w = ln; if (ln > e) e = ln;
  });
  if (!isFinite(s) || !isFinite(w)) return null;
  if (s === n){ s -= 0.0004; n += 0.0004; }
  if (w === e){ w -= 0.0004; e += 0.0004; }
  return new window.naver.maps.LatLngBounds(nvLatLng(s, w), nvLatLng(n, e));
}
function nvFit(map, pts, opts){
  const b = nvBounds(pts);
  if (!b || !map || typeof map.fitBounds !== 'function') return;
  const o = Object.assign({ top:24, right:24, bottom:24, left:24 }, opts || {});
  map.fitBounds(b, o);
}
function nvOpenInfo(holder, map, anchor, html, maxWidth){
  if (!holder || !map || !nvReady()) return;
  try {
    const nmaps = window.naver.maps;
    if (!holder.info){
      holder.info = new nmaps.InfoWindow({ content:'', maxWidth: maxWidth || 250, borderWidth:0, backgroundColor:'#fff' });
    }
    if (typeof holder.info.close === 'function') holder.info.close();
    if (typeof holder.info.setContent === 'function') holder.info.setContent(html);
    holder.info.open(map, anchor);
  } catch(e){}
}

/* ── 정류장 위치 보기 (정류장 이름 클릭 → 지도 핀) ─────────────── */
const SM = { map:null, mark:null, info:null, on:false };
let _smHistClosing = false;
const smEsc = s => String(s == null ? '' : s).replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
function smMapMsg(html){
  const el = document.getElementById('smmapMsg'), cv = document.getElementById('smmapCanvas');
  if (el){ if (html){ el.innerHTML = html; el.hidden = false; } else { el.innerHTML = ''; el.hidden = true; } }
  if (cv) cv.style.visibility = html ? 'hidden' : '';
}
function smOpen(name, no, lat, lng){
  const m = document.getElementById('smodal');
  if (!m) return;
  const nm = String(name || '정류장');
  const ok = isFinite(Number(lat)) && isFinite(Number(lng)) && Number(lat) !== 0 && Number(lng) !== 0;
  const la = ok ? Number(lat) : null, ln = ok ? Number(lng) : null;
  document.getElementById('smtitle').textContent = '정류장 위치';
  document.getElementById('smsub').textContent = no ? 'No. ' + no : '';
  document.getElementById('smname').innerHTML = smEsc(nm) + (no ? '<span>No. ' + smEsc(no) + '</span>' : '');
  document.getElementById('smmeta').textContent = ok
    ? '위도 ' + la.toFixed(5) + ' · 경도 ' + ln.toFixed(5) + ' · 지도를 움직여 주변을 볼 수 있습니다.'
    : '좌표를 확인하지 못해 지도를 열 수 없습니다. 아래 지도 앱에서 정류장 이름으로 찾아보세요.';
  document.getElementById('smlinks').innerHTML = ok
    ? '<a class="kakao" href="https://map.kakao.com/link/map/' + encodeURIComponent(nm) + ',' + la + ',' + ln + '" target="_blank" rel="noopener">카카오맵 위치</a>'
      + '<a href="https://map.kakao.com/link/to/' + encodeURIComponent(nm) + ',' + la + ',' + ln + '" target="_blank" rel="noopener">카카오맵 길찾기</a>'
      + '<a class="naver" href="https://map.naver.com/p/search/' + encodeURIComponent(nm + ' 정류장') + '" target="_blank" rel="noopener">네이버지도</a>'
    : '<a class="kakao" href="https://map.kakao.com/?q=' + encodeURIComponent(nm) + '" target="_blank" rel="noopener">카카오맵에서 찾기</a>'
      + '<a class="naver" href="https://map.naver.com/p/search/' + encodeURIComponent(nm) + '" target="_blank" rel="noopener">네이버지도에서 찾기</a>';
  m.hidden = false;
  document.body.classList.add('lock');
  SM.on = true;
  if (SM.info){ try { SM.info.close(); } catch(e){} }
  if (SM.mark){ try { SM.mark.setMap(null); } catch(e){} SM.mark = null; }
  if (!ok){
    smMapMsg('좌표를 확인하지 못했습니다.');
  } else if (!nvReady()){
    smMapMsg('지도(네이버 지도)를 불러오지 못했습니다.<br>인터넷 연결을 확인하거나 아래 지도 앱 링크로 위치를 확인해 주세요.');
  } else {
    smMapMsg(null);
    try {
      const nmaps = window.naver.maps;
      if (!SM.map){
        SM.map = new nmaps.Map(document.getElementById('smmapCanvas'), {
          center: nvLatLng(la, ln), zoom: 17, minZoom: 6, maxZoom: 19, scrollWheel: false,
          zoomControl: true, zoomControlOptions: { position: (nmaps.Position && nmaps.Position.RIGHT_TOP != null) ? nmaps.Position.RIGHT_TOP : 7 }
        });
      } else {
        if (typeof SM.map.setCenter === 'function') SM.map.setCenter(nvLatLng(la, ln));
        if (typeof SM.map.setZoom === 'function') SM.map.setZoom(17);
        if (nmaps.Event && nmaps.Event.trigger) nmaps.Event.trigger(SM.map, 'resize');
      }
      SM.mark = new nmaps.Marker({
        map: SM.map, position: nvLatLng(la, ln), zIndex: 100, title: nm,
        icon: { content: '<span class="smpin"></span>', size: nvSize(22, 22), anchor: nvPoint(11, 11) }
      });
      nvOpenInfo(SM, SM.map, SM.mark,
        '<div class="bpop"><b>' + smEsc(nm) + '</b>' + (no ? '<span class="bpc">No. ' + smEsc(no) + '</span>' : '') + '</div>', 230);
      setTimeout(() => {
        if (!SM.on || !SM.map || !nvReady()) return;
        try {
          const nv = window.naver.maps;
          if (nv.Event && nv.Event.trigger) nv.Event.trigger(SM.map, 'resize');
          if (typeof SM.map.autoResize === 'function') SM.map.autoResize();
          if (typeof SM.map.setCenter === 'function') SM.map.setCenter(nvLatLng(la, ln));
          if (SM.info && SM.mark) SM.info.open(SM.map, SM.mark);
        } catch(e){}
      }, 160);
    } catch(err){
      if (SM.mark){ try { SM.mark.setMap(null); } catch(e){} SM.mark = null; }
      smMapMsg('지도(네이버 지도)를 불러오지 못했습니다.<br>아래 지도 앱 링크로 위치를 확인해 주세요.');
    }
  }
  if (!(history.state && history.state.stopModal)) history.pushState({ stopModal:true }, '');
}
function smClose(fromHistory){
  const m = document.getElementById('smodal');
  if (!m || m.hidden) return;
  m.hidden = true;
  SM.on = false;
  document.body.classList.remove('lock');
  if (SM.info){ try { SM.info.close(); } catch(e){} }
  if (SM.mark){ try { SM.mark.setMap(null); } catch(e){} SM.mark = null; }
  if (fromHistory || _smHistClosing) return;
  if (history.state && history.state.stopModal){ _smHistClosing = true; history.back(); }
}
window.addEventListener('popstate', () => {
  _smHistClosing = false;
  const m = document.getElementById('smodal');
  if (m && !m.hidden) smClose(true);
});
document.addEventListener('keydown', e => {
  const m = document.getElementById('smodal');
  if (e.key === 'Escape' && m && !m.hidden) smClose();
});
document.addEventListener('click', e => {
  const t = e.target.closest('[data-stop-map]');
  if (t){
    e.preventDefault();
    smOpen(t.getAttribute('data-nm'), t.getAttribute('data-no'), t.getAttribute('data-lat'), t.getAttribute('data-lng'));
    return;
  }
  if (e.target.closest('[data-sclose]')) smClose();
});

/* 위치 허용 안내 팝업 닫기·탭 전환 — 확인·다시 시도·바깥 클릭·Esc */
document.addEventListener('click', e => {
  const tab = e.target.closest('[data-loctab]');
  if (tab){ locTab(Number(tab.getAttribute('data-loctab')), false); return; }
  if (e.target.closest('#locmodalOk') || e.target.closest('[data-locclose]')){ nsLocAlarmClose(); return; }
  if (e.target.closest('#locmodalRetry')){
    const fn = LM.retry;
    nsLocAlarmClose();
    if (fn) setTimeout(fn, 80);
  }
});
document.addEventListener('keydown', e => {
  if (!LM.on) return;
  if (e.key === 'Escape'){ nsLocAlarmClose(); return; }
  if (e.key === 'ArrowRight' || e.key === 'ArrowLeft'){
    const cur = document.querySelector('#locmodal .loc-tab[aria-selected="true"]');
    if (!cur) return;
    const n = Number(cur.getAttribute('data-loctab')) || 0;
    locTab(e.key === 'ArrowRight' ? (n + 1) % 3 : (n + 2) % 3, true);
    e.preventDefault();
  }
});

/* ── 노선도 모달 (NAVER Maps API v3) ── */
let _routes = null, _map = null, _cur = null, _hasCourse = false;
let _bmlines = [], _bmmarks = [];
const RM = { on:false, no:null, pops:{} };
const bm = document.getElementById('bmodal');
const bmTitle = document.getElementById('bmtitle');
const bmSub = document.getElementById('bmsub');
const bmList = document.getElementById('bmtabs');
const bmStops = document.getElementById('bmstops');
const bmKakao = document.getElementById('bmkakao');
const bmLive = document.getElementById('bmlive');
/* 노선도 모달을 연 상태에서 뒤로가기 → 사이트를 나가지 않고 모달만 닫기 */
let _bmHistClosing = false;
function bmOpen(no){
  bm.hidden = false;
  document.body.classList.add('lock');
  RM.on = true;
  bmReset();
  ensureMap();
  rlStart(String(no).replace(/[^0-9]/g, ''));
  if (!(history.state && history.state.routeModal)) history.pushState({ routeModal: true }, '');
  bmTitle.textContent = no + '번 노선도';
  bmLive.href = naverBusUrl(String(no).replace(/[^0-9]/g, ''));
  bmSub.textContent = '';
  bmStops.innerHTML = '<li><span class="sq"></span><span class="snm">정류장을 불러오는 중…</span><span class="sno"></span></li>';
  bmList.innerHTML = '';
  loadRoutes().then(rs => {
    const r = rs.routes.find(x => x.no === no);
    if (!r) return bmDynRoute(no);
    bmSub.textContent = r.type || '시내버스';
    bmKakao.href = naverBusFromK(r.k, no);
    if (r.cs.length > 1){
      bmList.innerHTML = r.cs.map((c, i) => `<button type="button" role="tab" aria-selected="${i === 0}" data-course="${i}">${rlEsc(c.f)} → ${rlEsc(c.t)}</button>`).join('');
    }
    drawCourse(r, 0);
  }).catch(() => { bmDynRoute(no); });
}
/* 정적 routes.json에 없는 노선 → TAGO에서 정류장·방향을 즉석 조회 (111·732 등) */
const BM_API = 'https://seosan-bus.aitalk-private.workers.dev/';
function bmTago(p){
  return __busTxt(BM_API + '?path=' + p + '&_=' + Date.now(), 10000);
}
function bmItems(j){
  const it = j && j.response && j.response.body && j.response.body.items && j.response.body.items.item;
  return Array.isArray(it) ? it : (it ? [it] : []);
}
function bmDynRoute(no){
  const num = String(no).replace(/[^0-9]/g, '');
  if (!num) return;
  bmSub.textContent = 'TAGO 확인 중…';
  bmStops.innerHTML = '<li><span class="sq"></span><span class="snm">TAGO에서 정류장을 불러오는 중…</span><span class="sno"></span></li>';
  bmTago('BusRouteInfoInqireService/getRouteNoList&cityCode=' + NS_CITY + '&routeNo=' + encodeURIComponent(num) + '&numOfRows=20')
    .then(j => {
      const rts = bmItems(j).filter(x => String(x.routeno) === num);
      if (!rts.length) throw new Error('no route');
      return Promise.all(rts.slice(0, 4).map(rt =>
        bmTago('BusRouteInfoInqireService/getRouteAcctoThrghSttnList&cityCode=' + NS_CITY + '&routeId=' + encodeURIComponent(rt.routeid) + '&numOfRows=300')
          .then(j2 => {
            const st = bmItems(j2).sort((a, b) => (+a.nodeord) - (+b.nodeord))
              .map(s => [s.nodenm, s.nodeno ? String(s.nodeno) : '', +s.gpslati, +s.gpslong])
              .filter(s => isFinite(s[2]) && isFinite(s[3]));
            return { f: rt.startnodenm || (st[0] ? st[0][0] : ''), t: rt.endnodenm || (st.length ? st[st.length - 1][0] : ''), stops: st };
          }).catch(() => null)
      )).then(cs => {
        const list = cs.filter(c => c && c.stops.length > 1);
        if (!list.length) throw new Error('no stops');
        if (!RM.on || RM.no !== num) return;
        const r = { no: num, type: (rts[0].routetp || '시내버스') + ' · TAGO', k: '', cs: list, dyn: true };
        bmSub.textContent = r.type;
        bmKakao.href = naverBusUrl(num);
        bmList.innerHTML = list.length > 1
          ? list.map((c, i) => `<button type="button" role="tab" aria-selected="${i === 0}" data-course="${i}">${rlEsc(c.f)} → ${rlEsc(c.t)}</button>`).join('')
          : '';
        drawCourse(r, 0);
      });
    })
    .catch(() => {
      if (!RM.on || RM.no !== num) return;
      bmSub.textContent = '';
      bmStops.innerHTML = '<li><span class="sq"></span><span class="snm">공공데이터포털 버스 서버 지연 중일 수 있습니다 · 노선 정류장 자료를 찾지 못했습니다. 실시간 버스 위치만 지도에 표시합니다.</span><span class="sno"></span></li>';
    });
}
function bmReset(){
  _hasCourse = false;
  nvDrop(RLOC.dynLines); RLOC.dynLines = [];
  nvDrop(RLOC.dynMarks); RLOC.dynMarks = [];
  nvDrop(RLOC.busMarks); RLOC.busMarks = [];
  if (RLOC.info){ try { RLOC.info.close(); } catch(e){} }
  bmClearCourse();
  RLOC.dynKey = null; RLOC.viewKey = null;
}
function bmClearCourse(){
  nvDrop(_bmlines); _bmlines = [];
  nvDrop(_bmmarks); _bmmarks = [];
  if (RM.info){ try { RM.info.close(); } catch(e){} }
}
function loadRoutes(){
  if (_routes) return Promise.resolve(_routes);
  return fetch('./routes.json?v=20261212c', { cache: 'force-cache' }).then(r => r.json()).then(d => { _routes = d; return d; });
}
function drawCourse(r, idx){
  const c = r.cs[idx];
  _cur = r;
  bmList.querySelectorAll('button[data-course]').forEach(b => b.setAttribute('aria-selected', String(b.dataset.course === String(idx))));
  bmStops.innerHTML = c.stops.map((s, i) => `<li><span class="sq">${i + 1}</span><span class="snm">${rlEsc(s[0])}</span><span class="sno">${rlEsc(s[1] || '')}</span></li>`).join('');
  if (!ensureMap()) return;
  bmClearCourse();
  const pts = c.stops.filter(s => isFinite(s[2]) && isFinite(s[3])).map(s => [+s[2], +s[3]]);
  if (pts.length < 2) return;
  _hasCourse = true;
  const nmaps = window.naver.maps;
  const path = pts.map(p => nvLatLng(p[0], p[1]));
  _bmlines.push(new nmaps.Polyline({ map: _map, path: path, strokeColor:'#0f3d2e', strokeWeight:8, strokeOpacity:.16, strokeLineJoin:'round', strokeLineCap:'round', zIndex:10 }));
  _bmlines.push(new nmaps.Polyline({ map: _map, path: path, strokeColor:'#1f6b52', strokeWeight:3.6, strokeOpacity:.95, strokeLineJoin:'round', strokeLineCap:'round', zIndex:20 }));
  c.stops.forEach((s, i) => {
    if (!isFinite(s[2]) || !isFinite(s[3])) return;
    const cls = i === 0 ? ' st' : (i === c.stops.length - 1 ? ' en' : '');
    const m = new nmaps.Marker({
      map: _map, position: nvLatLng(s[2], s[3]), title: `${i + 1}. ${s[0]}`, zIndex: (i === 0 || i === c.stops.length - 1) ? 120 : 100,
      icon: { content: `<span class="bpin${cls}">${i + 1}</span>`, size: nvSize(23, 23), anchor: nvPoint(11.5, 11.5) }
    });
    const html = `<div class="bpop"><b>${rlEsc(i + 1 + '. ' + s[0])}</b>`
      + (s[1] ? `<span class="bpc">정류장 ${rlEsc(s[1])}</span>` : '<span class="bpc">정류장 번호 없음</span>')
      + `<a href="https://map.naver.com/p/search/${encodeURIComponent(s[0] + ' 정류장')}" target="_blank" rel="noopener">네이버지도에서 보기</a></div>`;
    if (nmaps.Event && nmaps.Event.addListener){
      nmaps.Event.addListener(m, 'click', function(){ nvOpenInfo(RM, _map, m, html, 230); });
    }
    _bmmarks.push(m);
    RM.pops[i] = html;
  });
  if (nmaps.Event && nmaps.Event.trigger) nmaps.Event.trigger(_map, 'resize');
  try { nvFit(_map, pts, { maxZoom: 16 }); } catch(e){}
}
function ensureMap(){
  const failMsg = '지도(네이버 지도)를 불러오지 못했습니다.<br>인터넷 연결을 확인하거나 위 <b>네이버지도로 노선 보기</b>를 눌러 주세요.';
  const msg = document.getElementById('bmMapMsg');
  if (!nvReady()){
    if (msg){ msg.hidden = false; msg.innerHTML = failMsg; }
    return null;
  }
  try {
    const nmaps = window.naver.maps;
    if (!_map){
      _map = new nmaps.Map(document.getElementById('bmmapCanvas'), {
        center: nvLatLng(34.9407, 127.6955), zoom: 11, minZoom: 7, maxZoom: 19, scrollWheel: false,
        zoomControl: true, zoomControlOptions: { position: (nmaps.Position && nmaps.Position.RIGHT_TOP != null) ? nmaps.Position.RIGHT_TOP : 7 }
      });
    }
    if (msg) msg.hidden = true;
    if (nmaps.Event && nmaps.Event.trigger) nmaps.Event.trigger(_map, 'resize');
    if (typeof _map.autoResize === 'function') _map.autoResize();
    return _map;
  } catch(err){
    if (msg){ msg.hidden = false; msg.innerHTML = failMsg; }
    return null;
  }
}
/* ── 노선도 모달: TAGO 실시간 버스 위치 (30초 자동 갱신) ───────────── */
const RLOC = { api: 'https://seosan-bus.aitalk-private.workers.dev/?action=loc&routeNo=',
  path: 'https://seosan-bus.aitalk-private.workers.dev/?path=',
  timer: null, seq: 0, no: null, busMarks: [], dynLines: [], dynMarks: [], info: null, dynKey: null, viewKey: null, stops: {} };
const rlEsc = s => String(s == null ? '' : s).replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
function rlStop(){
  if (RLOC.timer){ clearInterval(RLOC.timer); RLOC.timer = null; }
  RLOC.seq++; RLOC.no = null;
  nvDrop(RLOC.busMarks); RLOC.busMarks = [];
  nvDrop(RLOC.dynLines); RLOC.dynLines = [];
  nvDrop(RLOC.dynMarks); RLOC.dynMarks = [];
  if (RLOC.info){ try { RLOC.info.close(); } catch(e){} }
  RLOC.dynKey = null; RLOC.viewKey = null;
  const bar = document.getElementById('bmlivebar');
  if (bar) bar.hidden = true;
}
function rlStatus(kind, html, at){
  const bar = document.getElementById('bmlivebar');
  const txt = document.getElementById('bmlivetxt');
  const atEl = document.getElementById('bmliveat');
  if (!bar) return;
  bar.hidden = false;
  bar.classList.toggle('none', kind === 'none');
  bar.classList.toggle('err', kind === 'err');
  if (txt) txt.innerHTML = html;
  if (atEl) atEl.textContent = at || '';
}
/* 정류장 좌표·순서 (routeId별 캐시) — 버스 진행 방향 계산에 사용 */
function rlStops(rid){
  if (!rid) return Promise.resolve(null);
  const hit = RLOC.stops[rid];
  if (hit) return hit;
  const p = __busTxt(RLOC.path + 'BusRouteInfoInqireService/getRouteAcctoThrghSttnList&cityCode=' + NS_CITY + '&routeId=' + encodeURIComponent(rid) + '&numOfRows=300&pageNo=1&_=' + Date.now(), 10000)
    .then(j => bmItems(j).map(s => ({ ord: Math.round(+s.nodeord), nm: String(s.nodenm || ''), lat: +s.gpslati, lng: +s.gpslong, id: s.nodeid }))
      .filter(s => isFinite(s.lat) && isFinite(s.lng) && isFinite(s.ord)).sort((a, b) => a.ord - b.ord))
    .catch(() => { delete RLOC.stops[rid]; return null; });
  RLOC.stops[rid] = p;
  return p;
}
const rlRad = Math.PI / 180;
function rlMeters(a, b){
  const dLat = (b[0] - a[0]) * 111320, dLng = (b[1] - a[1]) * 111320 * Math.cos((a[0] + b[0]) / 2 * rlRad);
  return Math.sqrt(dLat * dLat + dLng * dLng);
}
function rlBear(a, b){
  const p1 = a[0] * rlRad, p2 = b[0] * rlRad, dl = (b[1] - a[1]) * rlRad;
  const y = Math.sin(dl) * Math.cos(p2);
  const x = Math.cos(p1) * Math.sin(p2) - Math.sin(p1) * Math.cos(p2) * Math.cos(dl);
  return (Math.atan2(y, x) / rlRad + 360) % 360;
}
/* 현재 정류장(nodeord) → 다음 정류장 방향의 각도(도) */
function rlDir(it, stops){
  if (!stops || stops.length < 2) return null;
  const ord = Math.round(+it.nodeord);
  let i = stops.findIndex(s => s.ord === ord);
  if (i < 0) i = Math.min(stops.length - 1, Math.max(0, ord - 1));
  const cur = stops[i], lastIdx = stops.length - 1;
  const isLoop = rlMeters([stops[0].lat, stops[0].lng], [stops[lastIdx].lat, stops[lastIdx].lng]) < 80;
  const nexts = stops.slice(i + 1);
  if (isLoop && nexts.length < 2) nexts.push(stops[0]);
  const bus = [+it.gpslati, +it.gpslong];
  const dist = s => rlMeters(bus, [s.lat, s.lng]);
  /* 바로 다음 정류장이 너무 가까우면(회차점 등) 120m 이상 앞 정류장을 기준으로 방향을 잡음 */
  const aim = nexts.find(s => dist(s) >= 120) || nexts[0] || null;
  let deg = NaN;
  if (aim && dist(aim) >= 15) deg = rlBear(bus, [aim.lat, aim.lng]);
  if (!isFinite(deg) && i > 0) deg = rlBear([stops[i - 1].lat, stops[i - 1].lng], [cur.lat, cur.lng]);
  if (!isFinite(deg)) return null;
  return { deg: Math.round(deg), next: nexts[0] || null, aim: aim, end: !nexts.length };
}
function rlDraw(items, byId){
  if (!_map || !nvReady()) return;
  const nmaps = window.naver.maps;
  nvDrop(RLOC.busMarks); RLOC.busMarks = [];
  const pos = [];
  items.forEach(it => {
    const lat = Number(it.gpslati), lng = Number(it.gpslong);
    if (!isFinite(lat) || !isFinite(lng) || !lat || !lng) return;
    pos.push([lat, lng]);
    const no = String(it.routenm == null ? RLOC.no : it.routenm).replace(/\*/g, '').trim() || String(RLOC.no || '');
    const veh = String(it.vehicleno == null ? '' : it.vehicleno).trim();
    const stop = String(it.nodenm == null ? '' : it.nodenm).trim();
    const d = rlDir(it, byId && byId[String(it.routeid || '')]);
    const arrow = d ? '<i class="bd" style="transform:rotate(' + d.deg + 'deg)" aria-hidden="true">\u25B2</i>' : '';
    const title = '실시간 버스 ' + no + (veh ? ' · ' + veh : '') + (d && d.next && d.next.nm ? ' · 다음 ' + d.next.nm : '');
    const m = new nmaps.Marker({
      map: _map, position: nvLatLng(lat, lng), title: title, zIndex: 900,
      icon: { content: '<div class="nv-bus-w"><span class="bbus"><em>\uD83D\uDE8C</em>' + rlEsc(no) + arrow + '</span></div>',
        size: nvSize(68, 28), anchor: nvPoint(34, 26) }
    });
    const rows = [];
    rows.push('<span class="bpc">현재: ' + rlEsc(stop || '위치 확인 중') + (it.nodeord ? ' · ' + rlEsc(it.nodeord) + '번째' : '') + '</span>');
    if (d && d.next && d.next.nm) rows.push('<span class="bpc">다음 정류장: ' + rlEsc(d.next.nm) + (d.end ? ' (종점)' : '') + '</span>');
    if (it.startnodenm || it.endnodenm) rows.push('<span class="bpc">' + rlEsc(it.startnodenm || '') + ' → ' + rlEsc(it.endnodenm || '') + '</span>');
    const html = '<div class="bpop bbus-pop"><b>\uD83D\uDE8C ' + rlEsc(no) + '번 · ' + rlEsc(veh || '차량번호 미상') + '</b>' + rows.join('') + '</div>';
    if (nmaps.Event && nmaps.Event.addListener){
      nmaps.Event.addListener(m, 'click', function(){ nvOpenInfo(RLOC, _map, m, html, 250); });
    }
    RLOC.busMarks.push(m);
  });
  if (!_hasCourse && pos.length && RLOC.viewKey !== RM.no){
    try { nvFit(_map, pos, { maxZoom: 15 }); RLOC.viewKey = RM.no; } catch(e){}
  }
}
/* 정적 노선 자료가 없는 노선: TAGO 정류장으로 경로선을 그림 */
function rlLiveRoute(groups){
  if (!_map || !nvReady() || _hasCourse) return;
  const nmaps = window.naver.maps;
  groups = (groups || []).filter(g => g && g.length > 1);
  if (!groups.length) return;
  const key = String(RM.no) + '|' + groups.map(g => g.length + ':' + g[0].id).join(',');
  if (RLOC.dynKey === key) return;
  nvDrop(RLOC.dynLines); RLOC.dynLines = [];
  nvDrop(RLOC.dynMarks); RLOC.dynMarks = [];
  const all = [];
  groups.forEach(g => {
    const pts = g.map(s => [s.lat, s.lng]);
    RLOC.dynLines.push(new nmaps.Polyline({ map: _map, path: pts.map(p => nvLatLng(p[0], p[1])),
      strokeColor:'#1f6b52', strokeWeight:4, strokeOpacity:.85, strokeStyle:'dash' }));
    RLOC.dynMarks.push(new nmaps.Marker({ map: _map, position: nvLatLng(pts[0][0], pts[0][1]), zIndex: 50,
      icon: { content:'<span class="smpin small st"></span>', size: nvSize(12, 12), anchor: nvPoint(6, 6) } }));
    RLOC.dynMarks.push(new nmaps.Marker({ map: _map, position: nvLatLng(pts[pts.length-1][0], pts[pts.length-1][1]), zIndex: 50,
      icon: { content:'<span class="smpin small en"></span>', size: nvSize(12, 12), anchor: nvPoint(6, 6) } }));
    pts.forEach(p => all.push(p));
  });
  if (all.length){
    try { nvFit(_map, all, { maxZoom: 15 }); RLOC.viewKey = RM.no; } catch(e){}
  }
  RLOC.dynKey = key;
}
function rlRender(items, byId){
  const n = items.length;
  if (n){
    const d = new Date(Date.now() + 9 * 3600 * 1000);
    rlStatus('live', '<b>실시간 운행 버스 ' + n + '대</b> 위치 표시 중 <span style="color:#41806a">· 30초마다 자동 갱신</span>',
      nsPad(d.getUTCHours()) + ':' + nsPad(d.getUTCMinutes()));
    rlDraw(items, byId);
  } else {
    nvDrop(RLOC.busMarks); RLOC.busMarks = [];
    rlStatus('none', '현재 운행 중인 버스가 없습니다 (배차 대기 중) <span style="color:#8a948d">· TAGO 실시간 위치</span>', '');
  }
}
function rlLoad(no){
  if (!RM.on || RM.no !== no) return;
  const seq = ++RLOC.seq;
  __busTxt(RLOC.api + encodeURIComponent(no) + '&_=' + Date.now(), 10000)
    .then(j => {
      if (seq !== RLOC.seq || !RM.on || RM.no !== no) return;
      const items = Array.isArray(j && j.items) ? j.items : [];
      if (!items.length){ rlRender(items, null); return; }
      const ids = [];
      items.forEach(it => { const id = String(it.routeid || ''); if (id && ids.indexOf(id) < 0) ids.push(id); });
      Promise.all(ids.map(id => rlStops(id))).then(list => {
        if (seq !== RLOC.seq || !RM.on || RM.no !== no) return;
        const byId = {};
        ids.forEach((id, k) => { byId[id] = list[k]; });
        rlRender(items, byId);
        rlLiveRoute(list.filter(Boolean));
      });
    })
    .catch(() => {
      if (seq !== RLOC.seq || !RM.on || RM.no !== no) return;
      nvDrop(RLOC.busMarks); RLOC.busMarks = [];
      rlStatus('err', '공공데이터포털 버스 서버 지연 중 · 잠시 후 다시 눌러 주세요 <span style="color:#9c7226">· 잠시 후 다시 시도합니다</span>', '');
    });
}
function rlStart(no){
  rlStop();
  const key = String(no).replace(/[^0-9]/g, '');
  if (!key) return;
  RM.no = key;
  RLOC.no = key;
  rlStatus('live', '실시간 버스 위치를 확인하는 중…', '');
  rlLoad(key);
  RLOC.timer = setInterval(() => {
    if (!RM.on || RM.no !== RLOC.no){ rlStop(); return; }
    if (document.hidden) return;
    rlLoad(RLOC.no);
  }, 30000);
}

function bmClose(fromHistory){
  if (bm.hidden) return;
  bm.hidden = true;
  RM.on = false;
  rlStop();
  document.body.classList.remove('lock');
  bmClearCourse();
  _hasCourse = false;
  _cur = null;
  if (fromHistory || _bmHistClosing) return;
  if (history.state && history.state.routeModal){ _bmHistClosing = true; history.back(); }
}
window.addEventListener('popstate', () => {
  _bmHistClosing = false;
  if (!bm.hidden) bmClose(true);
});
document.addEventListener('click', e => {
  const open = e.target.closest('[data-route]');
  if (open){ bmOpen(open.dataset.route); return; }
  const cs = e.target.closest('#bmtabs button[data-course]');
  if (cs && _cur){ drawCourse(_cur, Number(cs.dataset.course)); return; }
  if (e.target.closest('[data-close]')) bmClose();
});
bmList.addEventListener('keydown', e => {
  if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
  const list = [...bmList.querySelectorAll('button')];
  const i = list.findIndex(b => b.getAttribute('aria-selected') === 'true');
  const nx = list[(i + (e.key === 'ArrowRight' ? 1 : list.length - 1)) % list.length];
  if (nx){ e.preventDefault(); nx.focus(); nx.click(); }
});
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !bm.hidden) bmClose(); });


/* ══ 인피드 특가 안내 카드 ════════════════════════════════════════════════
   🎁 내주변할인 목록의 3번째 카드 뒤(목록이 3개 미만이면 맨 끝)에
   기존 .card 모양을 그대로 따르는 실시간 쿠팡 특가(hotdeal) 안내 카드 1장을 끼워 넣는다.
   2026-12-24: 12/14 종료된 옛 리틀리 링크를 hotdeal 페이지로 교체했다.
   DATA(deal) 배열에는 아무것도 넣지 않으므로 탭 카운트·08:30·14:00 갱신과 무관하다. */
(function(){
  if (window.__infeedDealCard) return;
  window.__infeedDealCard = true;
  /* 2026-12-24 — 상품·가격이 매일 바뀌는 특가는 hotdeal 페이지에서 실시간으로 보여 준다. */
  var DEF = {
    deal: { icon:'🔥', title:'실시간 쿠팡 특가 한눈에 보기', badge:'매일 바뀌는 특가',
            desc:'로켓배송·오늘만 특가를 한 페이지에 모아 둡니다. 상품과 가격은 실시간으로 바뀝니다.',
            go:'실시간 특가 보기', href:'https://today-local.com/hotdeal/' }
  };
  function infeedCardHTML(kind){
    var d = DEF[kind];
    return '<div class="card infeed" data-infeed="' + kind + '">'
      + '<div class="card-top"><span class="ico" aria-hidden="true">' + d.icon + '</span>'
      + '<div class="card-id"><h3>' + d.title + '</h3>'
      + '<span class="chip ifchip">' + d.badge + '</span></div></div>'
      + '<p class="desc">' + d.desc + '</p>'
      + '<div class="acts"><a class="btn infeed-go" href="' + d.href + '" target="_blank" rel="noopener noreferrer" data-infeed-go="' + kind + '">' + d.go + ' →</a></div>'
      + '</div>';
  }
  var busy = false;
  function infeedMount(){
    if (busy) return;
    var list = el && el.list;
    if (!list) return;
    busy = true;
    try{
      var kind = state && state.tier;
      var want = (kind === 'deal') ? kind : null;   /* 2026-12-24 아이 나들이는 맥락형 1줄 카드(ctxdeal)가 대신한다 — 리틀리 인피드 종료(12/14) */
      var cur = list.querySelector('[data-infeed]');
      if (cur && want && cur.getAttribute('data-infeed') === want) return;
      if (cur && cur.parentNode) cur.parentNode.removeChild(cur);
      if (!want) return;
      var cards = list.querySelectorAll('.grid > .card');
      var box = document.createElement('div');
      box.innerHTML = infeedCardHTML(want);
      var card = box.firstChild;
      if (cards.length >= 3){
        cards[2].parentNode.insertBefore(card, cards[2].nextSibling);
      } else if (cards.length){
        cards[cards.length - 1].parentNode.appendChild(card);
      } else {
        var grid = list.querySelector('.grid');
        (grid || list).appendChild(card);
      }
    }catch(e){}
    finally{ setTimeout(function(){ busy = false; }, 0); }
  }
  /* 클릭 집계는 hotdeal 페이지 자체 통계로 본다.
     site_stats 는 조회수·탭 경로만 쓰기 허용이라 새 경로를 따로 쓰면 거부되므로 시도하지 않는다. */
  var _renderInfeed = render;
  render = function(){ _renderInfeed(); infeedMount(); };
  /* 전주처럼 render() 를 거치지 않고 목록을 다시 그리는 패치(80곳 더 보기)도
     특가 카드가 사라지지 않도록 목록 변화를 지켜본다. */
  try{
    if (window.MutationObserver && el && el.list)
      new MutationObserver(function(){ infeedMount(); }).observe(el.list, { childList: true });
  }catch(e){}
  infeedMount();
})();
/* [subscroll] 서브 칩을 다시 그려도 가로 스크롤이 왼쪽으로 돌아가지 않게 (2026-12-10) */
(function(){
  try{
    if (typeof renderSubs !== 'function' || !el || !el.subs) return;
    var _renderSubsScroll = renderSubs;
    renderSubs = function(){
      var box = el.subs, tier = state.tier, i;
      var prev = [], rows = box.children;
      for (i = 0; i < rows.length; i++) prev.push({ cls: rows[i].className, x: rows[i].scrollLeft });
      var sameTier = box.__subTier === tier;
      _renderSubsScroll.apply(this, arguments);
      if (sameTier){
        rows = box.children;
        for (i = 0; i < rows.length; i++){
          var r = rows[i], p = prev[i];
          if (!p || p.cls !== r.className || !p.x) continue;
          var snap = r.style.scrollSnapType;
          r.style.scrollSnapType = 'none';
          r.scrollLeft = p.x;
          void r.offsetWidth;
          (function(row, s){ requestAnimationFrame(function(){ row.style.scrollSnapType = s; }); })(r, snap);
        }
      }
      box.__subTier = tier;
    };
  }catch(e){}
})();

/* 상단 복귀 버튼: ?me=1 로 들어온 경우 허브로도 me=1 을 넘긴다.
   주소에서 me=1 이 지워진 뒤(history.replaceState)에도 이 기기가 조회수 제외 상태면 유지한다. */
(function(){
  try {
    var meOn = /[?&]me=1/.test(location.search) || (typeof statOff === 'function' && statOff());
    if (meOn) {
      var b = document.getElementById('hubBtn');
      if (b) b.href = 'https://today-local.com/gyeongnam/?me=1';
    }
  } catch(e){}
})();

/* 카드 슬림화 + 설명 2줄 접기 · 더보기 토글 — 2026-12-11
   병의원·약국·마트·운동·놀이터·나들이·축제 카드 공통:
   1) '● 지금 영업중' 배지를 이름 오른쪽(☆ 왼쪽)으로 옮긴다
   2) 진료과목(취급 품목·종목 포함) 분류 줄은 지운다 (상단 칩과 중복)
   3) 주소는 동/읍/면 이름만 보여 준다 (원본 데이터·검색은 그대로)
   4) 진료·영업·운영 시간, 시설 안내, 축제 시간·관람·차량은 '더보기' 안으로
   5) 전화 줄은 하단 전화 버튼과 중복이므로 지운다
   6) 설명에 이미 시간이 적힌 카드는 시간 줄을 겹쳐 보여 주지 않는다
   렌더 결과(DOM)만 다듬고 데이터 객체는 건드리지 않는다. */
(function(){
  try{
    if (window.__slimCards) return;
    window.__slimCards = 1;
    if (typeof render !== 'function') return;

    var HOUR = { '진료': 1, '영업': 1, '운영': 1, '이용': 1 };   /* 시간 안내 줄 → 더보기 */
    var HIDE = { '시간': 1, '관람': 1, '차량': 1 };              /* 축제·공연 부가 줄 → 더보기 */

    /* 주소에서 동/읍/면(없으면 리·구·시/군)만 뽑는다.
       괄호 안(법정동)을 먼저 보고, 없으면 도로명 주소 안에서 찾는다. */
    function pickLoc(s){
      var toks = String(s || '').split(/[\s,]+/), dong = '', li = '', gu = '', si = '', i, t;
      for (i = 0; i < toks.length; i++){
        t = toks[i].replace(/[^가-힣0-9]/g, '');
        if (!t || t.length > 7) continue;
        if (!dong && /(동|읍|면)$/.test(t)) dong = t;
        else if (!li && /리$/.test(t)) li = t;
        else if (!gu && /구$/.test(t)) gu = t;
        else if (!si && /(시|군)$/.test(t)) si = t;
      }
      return { dong: dong, li: li, gu: gu, si: si };
    }
    function shortLoc(txt){
      if (!txt) return '';
      var s = String(txt);
      var par = s.match(/\(([^)]*)\)/);
      if (par){
        var p1 = pickLoc(par[1]);
        var inPar = p1.dong || p1.li || p1.gu;
        if (inPar) return inPar;
      }
      var p2 = pickLoc(s.replace(/\([^)]*\)/g, ' '));
      return p2.dong || p2.li || p2.gu || p2.si;
    }
    function txtOf(el){ return el ? (el.textContent || '').trim() : ''; }
    function hasTime(txt){
      return /\d{1,2}\s*:\s*\d{2}\s*[~∼\-–]\s*\d{1,2}\s*:\s*\d{2}/.test(txt)
          || /\d{1,2}\s*:\s*\d{2}\s*(까지|부터)/.test(txt);
    }
    function rowsOf(dl){
      var out = [], kids = dl.children, i;
      for (i = 0; i < kids.length; i++) if (kids[i].tagName === 'DIV') out.push(kids[i]);
      return out;
    }

    /* ── 1단계: 카드 내용 다듬기 (DOM 쓰기만) ── */
    function slimCard(card, pending){
      if (!card || card.getAttribute('data-slim') === '1') return;
      card.setAttribute('data-slim', '1');
      var i, j, el, row, dt, dd, lab, descs, dtext = '';

      descs = card.querySelectorAll('p.desc');
      for (i = 0; i < descs.length; i++) dtext += ' ' + txtOf(descs[i]);

      /* 설명 끝에 붙은 '문의 041-000-0000'은 하단 전화 버튼과 중복 */
      if (card.querySelector('a[href^="tel:"]')){
        for (i = 0; i < descs.length; i++){
          var raw = descs[i].textContent;
          var fixed = raw.replace(/\s*(?:문의|전화)\s*0\d{1,2}-\d{3,4}-\d{4}\s*\.?\s*$/, '');
          if (fixed !== raw) descs[i].textContent = fixed;
        }
        dtext = '';
        for (i = 0; i < descs.length; i++) dtext += ' ' + txtOf(descs[i]);
      }

      /* 주소 줄은 지우고 동/읍/면 이름만 칩으로 옮긴다 (원본 데이터·검색은 그대로) */
      var ad = card.querySelector('.addr');
      var adSpan = ad ? ad.querySelector('span') : null;
      var loc = adSpan ? shortLoc(adSpan.textContent || '') : '';
      if (ad && ad.parentNode) ad.parentNode.removeChild(ad);

      var extra = document.createElement('div');
      extra.className = 'extra';
      var exdl = null;
      function pushRow(node){
        if (!exdl){ exdl = document.createElement('dl'); exdl.className = 'facts'; extra.appendChild(exdl); }
        exdl.appendChild(node);
      }

      /* 분류 메타 줄: 진료과목 등은 삭제, 시설 안내는 더보기로 */
      var specs = card.querySelectorAll('p.specs');
      for (i = specs.length - 1; i >= 0; i--){
        el = specs[i];
        lab = txtOf(el.querySelector('b'));
        if (lab === '시설') pushRow(el);
        else if (el.parentNode) el.parentNode.removeChild(el);
      }

      /* facts 줄 정리 */
      var keepRows = [];
      var dls = card.querySelectorAll('dl.facts');
      for (i = 0; i < dls.length; i++){
        var rows = rowsOf(dls[i]);
        for (j = 0; j < rows.length; j++){
          row = rows[j];
          if (!row.parentNode) continue;
          dt = row.querySelector('dt');
          dd = row.querySelector('dd');
          lab = txtOf(dt);
          if (lab === '전화'){
            if (card.querySelector('a[href^="tel:"]')) row.parentNode.removeChild(row);
            continue;
          }
          if (HOUR[lab]){
            row.parentNode.removeChild(row);
            var na = dd && dd.className && /\bna\b/.test(dd.className);
            if (!na && !hasTime(dtext)) keepRows.push(row);   /* '전화 문의' 같은 빈 줄·설명 중복 시간은 넣지 않는다 */
            continue;
          }
          if (HIDE[lab]){
            row.parentNode.removeChild(row);
            keepRows.push(row);
            continue;
          }
          if (lab === '장소' && dd){
            var jb = dd.querySelector('.jibun');
            if (jb && jb.parentNode) jb.parentNode.removeChild(jb);
            var chip = card.querySelector('.card-id .chip');
            var ct = chip ? chip.textContent : '';
            var parts = txtOf(dd).split('·'), all = parts.length > 0, k;
            for (k = 0; k < parts.length; k++){
              parts[k] = parts[k].trim();
              if (!parts[k] || ct.indexOf(parts[k]) < 0){ all = false; break; }
            }
            if (all) row.parentNode.removeChild(row);
          }
        }
      }
      for (i = 0; i < keepRows.length; i++) pushRow(keepRows[i]);
      /* 빈 facts 상자 정리 */
      var dls2 = card.querySelectorAll('dl.facts');
      for (i = 0; i < dls2.length; i++){
        if (dls2[i].closest('.extra')) continue;
        if (!dls2[i].querySelector('div') && dls2[i].parentNode) dls2[i].parentNode.removeChild(dls2[i]);
      }

      /* '약 12km'·'차 19분' 고정 배지 제거 (위치 기준 거리 칩만 남긴다) */
      var bs = card.querySelectorAll('.badge');
      for (i = bs.length - 1; i >= 0; i--){
        var btxt = txtOf(bs[i]);
        if ((/^약\s*[\d.]+\s*km$/.test(btxt) || /^(?:군내\s*·\s*)?차\s*\d+\s*분$/.test(btxt)) && bs[i].parentNode){
          bs[i].parentNode.removeChild(bs[i]);
          continue;
        }
        if (bs[i].classList.contains('time') && /분/.test(btxt) && bs[i].parentNode) bs[i].parentNode.removeChild(bs[i]);
      }

      /* 똑닥 정보 없음 배지 제거 */
      var mbs = card.querySelectorAll('.medb .mb');
      for (i = mbs.length - 1; i >= 0; i--){
        if (/똑닥\s*정보\s*없음/.test(txtOf(mbs[i])) && mbs[i].parentNode) mbs[i].parentNode.removeChild(mbs[i]);
      }
      var medb = card.querySelector('.medb');
      if (medb && !medb.children.length && medb.parentNode) medb.parentNode.removeChild(medb);

      /* 할인 카드의 지점 주소 줄: 전화번호·긴 주소 중복은 줄인다 */
      var br = card.querySelector('.braddr');
      if (br && card.querySelector('a[href^="tel:"]')){
        var seg = (br.textContent || '').split('·');
        var keepS = [];
        for (i = 0; i < seg.length; i++){
          var sv = seg[i].trim();
          if (!sv) continue;
          if (/^0\d{1,2}-\d{3,4}-\d{4}$/.test(sv)) continue;              /* 전화번호 중복 */
          if (i > 0){ var sl = shortLoc(sv); if (sl) sv = sl; }            /* 주소는 동 이름만 */
          keepS.push(sv);
        }
        if (keepS.length) br.textContent = keepS.join(' · ');
      }

      /* 할인 카드: 가까운 지점 요약줄과 하단 버튼줄(지점 목록에 이미 링크가 있음)은 들어낸다 */
      if (card.classList.contains('dcard')){
        var br0 = card.querySelector('.braddr');
        if (br0 && br0.parentNode) br0.parentNode.removeChild(br0);
        var acts0 = card.querySelector('.acts');
        if (acts0 && acts0.parentNode) acts0.parentNode.removeChild(acts0);
      }

      /* '● 지금 영업중' 배지를 이름 오른쪽으로 */
      var ob = card.querySelector('.badge.opennow');
      var idBox = card.querySelector('.card-id');
      if (ob && idBox){
        var h3 = idBox.querySelector('h3');
        if (h3){
          var crow = idBox.querySelector('.cid-row');
          if (!crow){
            crow = document.createElement('div'); crow.className = 'cid-row';
            h3.parentNode.insertBefore(crow, h3);
            crow.appendChild(h3);
          }
          ob.parentNode.removeChild(ob);
          crow.appendChild(ob);
        }
      }
      var bwrap = card.querySelector('.badges');
      if (bwrap && !bwrap.children.length && bwrap.parentNode) bwrap.parentNode.removeChild(bwrap);

      /* 분류 칩 옆에 동 이름 칩, 그 옆에 거리 칩을 같은 크기로 나란히 */
      if (idBox){
        var dchip = idBox.querySelector('.chip');
        var dlist = idBox.querySelectorAll('.distb');
        if (dchip || dlist.length || loc){
          var crow2 = document.createElement('div');
          crow2.className = 'chiprow';
          if (dchip) idBox.insertBefore(crow2, dchip); else if (dlist.length) idBox.insertBefore(crow2, dlist[0]); else idBox.appendChild(crow2);
          if (dchip) crow2.appendChild(dchip);
          if (loc){
            var lchip = document.createElement('span');
            lchip.className = 'chip';
            lchip.innerHTML = '\u{1F4CD} ';
            lchip.appendChild(document.createTextNode(loc));
            crow2.appendChild(lchip);
          }
          for (var di = 0; di < dlist.length; di++) crow2.appendChild(dlist[di]);

          /* 거리 칩: 누르면 위치 권한 요청 → 가까운 순 정렬 (다시 누르면 해제) */
          var h3n = card.querySelector('h3');
          var nm = h3n ? h3n.textContent.trim() : '';
          var hasC = false;
          try{ hasC = (typeof COORD !== 'undefined') && !!COORD[nm] && !!COORD[nm].length; }catch(e2){}
          if (!dlist.length && hasC){
            var db = document.createElement('button');
            db.type = 'button';
            db.className = 'chip distbtn';
            db.setAttribute('aria-label', '내 위치로 가까운 순 정렬');
            db.textContent = '가까운순';
            db.addEventListener('click', function(e3){
              e3.preventDefault(); e3.stopPropagation();
              var g = document.getElementById('geobtn');
              if (g) g.click();
            });
            crow2.appendChild(db);
          } else {
            for (var dj = 0; dj < dlist.length; dj++){
              (function(sp){
                sp.setAttribute('role', 'button');
                sp.setAttribute('tabindex', '0');
                sp.setAttribute('aria-label', '가까운 순 정렬 해제');
                sp.addEventListener('click', function(e4){
                  e4.preventDefault(); e4.stopPropagation();
                  var g2 = document.getElementById('geobtn');
                  if (g2) g2.click();
                });
              })(dlist[dj]);
            }
          }
        }
      }

      /* 더보기 영역 붙이기 */
      var hasExtra = !!exdl;
      if (hasExtra){
        var acts = card.querySelector('.acts');
        if (acts && acts.parentNode === card) card.insertBefore(extra, acts);
        else card.appendChild(extra);
      }
      pending.push({ card: card, descs: descs, extra: hasExtra ? extra : null });
    }

    /* ── 2단계: 두 줄 넘침을 한 번에 재고 버튼을 붙인다 ── */
    function decorate(){

      var list = document.getElementById('list');
      if (!list) return;
      var cards = list.querySelectorAll('article.card'), pending = [], i, p;
      for (i = 0; i < cards.length; i++){ try{ slimCard(cards[i], pending); }catch(e){} }

      var over = [];
      for (i = 0; i < pending.length; i++){
        p = pending[i];
        var o = false;
        for (var j = 0; j < p.descs.length; j++){
          if (p.descs[j].scrollHeight - p.descs[j].clientHeight > 1){ o = true; break; }
        }
        over.push(o);
      }
      for (i = 0; i < pending.length; i++){
        p = pending[i];
        if (!over[i] && !p.extra) continue;
        if (p.card.querySelector('[data-dc-more]')) continue;
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'dc-more';
        b.setAttribute('data-dc-more', '1');
        b.setAttribute('aria-expanded', 'false');
        b.textContent = '더보기';
        (function(card, btn){
          btn.addEventListener('click', function(e){
            e.preventDefault(); e.stopPropagation();
            var open = card.classList.toggle('dc-open');
            btn.textContent = open ? '접기' : '더보기';
            btn.setAttribute('aria-expanded', open ? 'true' : 'false');
          });
        })(p.card, b);
        if (p.extra) p.extra.parentNode.insertBefore(b, p.extra.nextSibling);
        else {
          var last = p.descs[p.descs.length - 1];
          if (last && last.nextSibling) last.parentNode.insertBefore(b, last.nextSibling);
          else if (last) last.parentNode.appendChild(b);
        }
      }
    }

    var _r = render;
    render = function(){ var out = _r.apply(this, arguments); try{ decorate(); }catch(e){} return out; };
    if (document.readyState === 'loading'){
      document.addEventListener('DOMContentLoaded', function(){ setTimeout(decorate, 60); });
    } else setTimeout(decorate, 60);
  }catch(e){}
})();

/* ══ 탭별 맥락형 쿠팡 1줄 네이티브 카드 (2026-12-24 · 전 지역 181곳) ═════════
   병원·약국(clinic) · 아이 나들이(kids) · 축제·공연(events) 탭 목록의 3번째 카드 뒤에
   a.ctxdeal 1줄 카드 1장을 끼워 넣는다. 팝업·하단 고정 배너 없음, DATA 배열은 건드리지 않는다.
   · 상품·가격·링크: https://today-local.com/hotdeal/deals.json 을 페이지 로드 때
     실시간 조회해 featured 검증 특가(쿠팡 단축 링크·가격·할인율) 중 맥락에 맞는 상품을
     KST 날짜 해시로 매일 자동 회전 선택한다. 실패·로딩 전에는 아래 CTX_DEALS
     (2027-01-01 06:25 deals.json 기준)로 표시한다.
   · 클릭 집계: site_stats/<지역>/tabs/ctx_{hospital|trip|fest} — 기존 statSend 재사용.
     RTDB 규칙상 새 최상위 키(ctx_deal 등)는 401이라 이미 열려 있는 tabs/* 경로에 쌓는다.
     ?notrack=1 · navigator.webdriver · file: · localStorage 제외는 statOff() 그대로 적용된다. */
const CTX_DEALS = {
  clinic: { key:'hospital', name:'2080 진지발리스 허벌민트 잇몸치약 10개', price:14740, off:51,
            img:'https://today-local.com/hotdeal/assets/featured/2080-toothpaste.jpg',
            url:'https://link.coupang.com/a/jb1PxSgFiK', c:'#2f6ea8' },
  kids:   { key:'trip',     name:'버드시아 논슬립 2단 디딤대 (연그레이)', price:9900, off:60,
            img:'https://thumbnail.coupangcdn.com/thumbnails/remote/640x640ex/image/vendor_inventory/2283/398f6a2ee59785724ede280a9291b03cc2c385ad134cd86e8af37a48d3ea.jpg',
            url:'https://link.coupang.com/a/jknBKQ2e2S', c:'#3f7f4f' },
  events: { key:'fest', name:'스너글 섬유유연제 허거블 코튼 2.6L 2개', price:20160, off:57,
            img:'https://thumbnail.coupangcdn.com/thumbnails/remote/640x640ex/image/retail/images/32078140517252-9690145f-935b-4aaf-bc7c-40aedc5cd46d.png',
            url:'https://link.coupang.com/a/i2GzKLwb4m', c:'#a8450f' }
};
const CTX_LIVE = {};
const CTX_DEALS_URL = 'https://today-local.com/hotdeal/deals.json';
function ctxEsc(s){ return String(s == null ? '' : s).replace(/[&<>"]/g, m => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;' }[m])); }
function ctxValidDeal(it){
  try{
    if (!it || !it.name || !it.url) return null;
    const url = String(it.url);
    if (!/^https:\/\/link\.coupang\.com\//.test(url)) return null;
    const price = Math.round(Number(it.price));
    if (!(price > 0 && price < 100000000)) return null;
    let off = Math.round(Number(it.discount) || 0);
    if (!off && Number(it.originalPrice) > price) off = Math.round((1 - price / Number(it.originalPrice)) * 100);
    if (!(off >= 10 && off <= 99)) return null;
    const im = String(it.image || '').trim();
    const img = /^https:\/\//.test(im) ? im : '';
    return { id:String(it.id || it.name), name:String(it.name), price:price, off:off, img:img, url:url,
             group:String(it.group || ''), cat:String(it.category || ''), feat:!!it.featured };
  }catch(e){ return null; }
}
function ctxChoose(j){
  try{
    const items = (j && j.items) || [];
    const seen = {}, pool = [];
    items.forEach(it => {
      const v = ctxValidDeal(it);
      if (!v || seen[v.id]) return;
      seen[v.id] = 1;
      v.kw = v.name + ' ' + v.cat + ' ' + v.group;
      pool.push(v);
    });
    if (!pool.length) return null;
    const feat = pool.filter(v => v.feat);
    const base = feat.length >= 3 ? feat : pool;          /* featured(검증 특가) 우선 */
    const match = re => base.filter(v => re.test(v.kw));
    const picks = {
      clinic: match(/뷰티|로션|크림|치약|클렌징|샴푸|세럼|마스크|영양제|비타민|건강|마사지|안마|체온|손소독|위생/),
      kids:   match(/출산|유아|아동|키즈|베이비|어린이|기저귀|이유식|칫솔|부츠|장난감|완구|유모차|턱받이/),
      events: match(/생활·주방|가구|홈인테리어|겨울|이불|전기요|난방|방풍|크리스마스|트리|홈파티|프라이팬|식기|커피|생필품|식품/)
    };
    const d = new Date(Date.now() + 9 * 3600 * 1000);     /* KST 날짜 */
    const ord = Math.floor(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()) / 86400000);
    const live = {}, used = {};
    let i = 0;
    ['clinic', 'kids', 'events'].forEach(k => {
      let cand = picks[k].filter(v => !used[v.id]);
      if (!cand.length) cand = base.filter(v => !used[v.id]);
      if (!cand.length) cand = base;
      const p = cand[(ord + i * 7) % cand.length];
      i++;
      if (!p) return;
      used[p.id] = 1;
      live[k] = { key:CTX_DEALS[k].key, name:p.name, price:p.price, off:p.off, img:p.img, url:p.url, c:CTX_DEALS[k].c };
    });
    return live;
  }catch(e){ return null; }
}
function statCtxDeal(key){
  try{
    if (statOff()) return;
    const k = String(key || '').replace(/[^a-z0-9_]/gi, '');
    if (!k) return;
    const o = {};
    o['tabs/ctx_' + k] = {'.sv':{increment:1}};
    statSend(o);
  }catch(e){}
}
const CTX_FLAME = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3c1.6 3.2-.9 4.6-.9 6.8 0 1-.7 1.8-1.7 1.8-1 0-1.8-.9-1.8-2.2C6 11.2 5 13.5 5 15.4 5 18.6 8 21 12 21s7-2.6 7-6c0-3.6-2.6-6.8-7-12Z"/></svg>';
function ctxDealHTML(t){
  const d = CTX_LIVE[t] || CTX_DEALS[t]; if (!d) return '';
  const won = Math.round(d.price).toLocaleString('ko-KR') + '원';
  const name = ctxEsc(d.name);
  const img = d.img ? String(d.img) : '';
  const thumb = /^https:\/\//.test(img)
    ? `<span class="ctx-thumb"><img src="${ctxEsc(img)}" alt="" width="56" height="56" loading="lazy" decoding="async" onerror="this.parentNode.style.display='none'"></span>`
    : '';
  return `<a class="ctxdeal" data-ctx-deal="${d.key}" style="--c:${d.c}" href="${d.url}" target="_blank" rel="noopener noreferrer sponsored"`
    + ` aria-label="특가 · 광고 — ${name} ${d.off}% ${won}, 특가 보기">`
    + thumb
    + `<span class="ctx-main"><span class="ctx-name">${name}</span>`
    + `<span class="ctx-row"><span class="ctx-ad">${CTX_FLAME}특가 · 광고</span>`
    + `<span class="ctx-price"><b>${d.off}%</b>${won}</span>`
    + `<span class="ctx-cta">특가 보기 →</span></span>`
    + `<span class="ctx-note">쿠팡 파트너스 활동의 일환으로 일정액의 수수료를 제공받습니다.</span></span>`
    + `</a>`;
}
function ctxDealMount(){
  try{
    const list = el && el.list; if (!list) return;
    const old = list.querySelector('.ctxdeal');
    if (old && old.parentNode) old.parentNode.removeChild(old);
    if (!state || (state.tier !== 'clinic' && state.tier !== 'kids' && state.tier !== 'events')) return;
    if (state.pos) return;                      /* 내 위치 순(nearby) 화면은 구조가 달라 넣지 않는다 */
    const html = ctxDealHTML(state.tier); if (!html) return;
    const grid = list.querySelector('.grid'); if (!grid) return;
    const cards = grid.querySelectorAll(':scope > article.card');
    const box = document.createElement('template');
    box.innerHTML = html;
    const card = box.content.firstChild;
    if (cards.length >= 3) cards[2].parentNode.insertBefore(card, cards[2].nextSibling);
    else if (cards.length) cards[cards.length - 1].parentNode.appendChild(card);
    else grid.appendChild(card);
  }catch(e){}
}
const _renderCtx0 = render;
render = function(){ _renderCtx0(); ctxDealMount(); };
if (el && el.list) el.list.addEventListener('click', e => {
  const a = e.target.closest && e.target.closest('[data-ctx-deal]');
  if (a) statCtxDeal(a.getAttribute('data-ctx-deal'));
});
try{ ctxDealMount(); }catch(e){}
/* 최신 검증 특가(hotdeal/deals.json) 실시간 조회 — 실패하면 CTX_DEALS 그대로 */
(function(){
  try{
    if (!window.fetch) return;
    const d = new Date(Date.now() + 9 * 3600 * 1000);
    const day = '' + d.getUTCFullYear() + ('0' + (d.getUTCMonth() + 1)).slice(-2) + ('0' + d.getUTCDate()).slice(-2);
    fetch(CTX_DEALS_URL + '?d=' + day, { cache:'no-store' })
      .then(r => r.ok ? r.json() : null)
      .then(j => {
        const live = ctxChoose(j); if (!live) return;
        Object.keys(live).forEach(k => { CTX_LIVE[k] = live[k]; });
        try{ ctxDealMount(); }catch(e){}
      }).catch(() => {});
  }catch(e){}
})();
