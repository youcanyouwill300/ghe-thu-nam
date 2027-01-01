// Vương quốc: suy ra hoàn toàn từ lịch sử học, không lưu riêng gì cả nên máy nào mở ra cũng thấy cùng một thành phố.
import * as store from './store.js';
import { dayKey, addDays, daysBetween } from './util.js';

export const QUAN = { sales: 'Trade Harbor', marketing: 'Lantern Quarter', taxes: 'Treasury Row', social: 'Friends\' Quarter' };
const NGHI = 3;   // bỏ trống từng này ngày liền thì có chuyện

// Mỗi sự cố: tên, chuyện xảy ra (q = tên khu), và một câu khi xử lý xong
export const SU = {
  bao: ['A great storm', q => `A storm swept through ${q}. The rain hasn't stopped, and people are waiting for someone to take charge.`, 'The storm has passed and the roofs are back on.'],
  chay: ['A big fire', q => `Fire broke out in ${q} in the middle of the night. The fire crew is short of hands.`, 'The fire is out and the quarter has been rebuilt.'],
  lu: ['Rising water', q => `A high tide has flooded ${q}. People are getting around by boat.`, 'The water is down and the levee stands higher.'],
  suong: ['Heavy fog', q => `Fog has covered ${q}. People at the market can't see one another.`, 'The fog has lifted and the streets are bright again.'],
  rong: ['A dragon visit', q => `A dragon is circling over ${q}. It hasn't broken anything yet, but nobody dares go outside.`, 'The dragon has flown back to the mountains.'],
  cuopbien: ['Pirates', () => 'Three ships with black sails have blocked the harbor. No cargo can get in.', 'The black ships have weighed anchor and the port is open again.'],
  rung: ['The forest moves in', q => `With no one watching, the trees have spread into ${q}.`, 'The streets are clear again.'],
  thienthach: ['A meteorite', q => `A rock from the sky has landed in ${q}, still glowing.`, 'The crater is filled and the stone is in the museum.'],
};
export const hash = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
export const active = d => !!d && !!(Object.keys(d.lessons || {}).length || d.review?.n || Object.keys(d.spar || {}).length || Object.keys(d.remix || {}).length || d.warm || d.read || Object.keys(d.told || {}).length);
// Một ngày góp bao nhiêu công sửa chữa: mỗi bài, mỗi lượt ôn từ 5 thẻ, mỗi ván đấu, mỗi đề mới là một công
const cong = d => Object.keys(d.lessons || {}).length + ((d.review?.n || 0) >= 5 ? 1 : 0) + Object.keys(d.spar || {}).length + Object.keys(d.remix || {}).length;

export const BAC = [[0, 'Camp', 'Settler'], [1, 'Hamlet', 'Hamlet Elder'], [4, 'Village', 'Village Chief'], [9, 'Town', 'Town Warden'], [16, 'City', 'Mayor'], [28, 'Capital', 'Governor'], [45, 'Kingdom', 'Sovereign'], [75, 'Empire', 'Emperor']];
export const bac = n => { const i = BAC.findLastIndex(b => n >= b[0]); return { i, ten: BAC[i][1], ban: BAC[i][2], sau: BAC[i + 1] ? { ten: BAC[i + 1][1], con: BAC[i + 1][0] - n } : null }; };

// ngay: ngày học của người khác (trang quản trị), xếp từ cũ tới mới; bỏ trống là của chính người đang học
export function build(INDEX, today = dayKey(), ngay) {
  const days = ngay || store.days().slice().reverse(), info = Object.fromEntries(INDEX.map(l => [l.id, l])), nha = {}, slot = {}, log = [];
  let the = 0, tau = 0, tuong = 0, prev = null, last = '';
  const cho = [];   // sự cố đang chờ xử lý
  const xay = (from, gap, on) => {
    const n = gap < NGHI ? 0 : Math.min(3, 1 + Math.floor((gap - NGHI) / 7));
    for (let i = 0; i < n; i++) {
      const h = hash(from + ':' + i), ks = Object.keys(SU).filter(k => k !== last), k = ks[h % ks.length], own = Object.keys(slot), khu = own.length ? own[(h >>> 8) % own.length] : 'sales';
      last = k; const e = { k, khu, day: addDays(from, NGHI + 1 + i * 7), on, id: from + ':' + i, seed: h, gap }; cho.push(e); log.push({ t: 'su', day: e.day, e });
    }
  };
  // việc ngoài đời của từng bài: đã kể lại thì tầng ba của nhà đó sáng đèn
  const viec = {}; for (const d of days) for (const [id, m] of Object.entries(d.missions || {})) if (!viec[id]?.xong) viec[id] = { day: d.day, lam: m.do, hoi: m.report, xong: !!m.done && !m.skip, ke: m.note, ngay: m.doneDay || d.day };
  for (const d of days) {
    if (!active(d)) continue;
    if (prev && Object.keys(nha).length) xay(prev, daysBetween(prev, d.day) - 1, d.day);
    let c = cong(d);
    while (c-- > 0 && cho.length) { const e = cho.shift(); e.xong = d.day; log.push({ t: 'sua', day: d.day, e }); }
    for (const [id, l] of Object.entries(d.lessons || {}).sort((a, b) => a[1].end - b[1].end)) {
      if (!info[id]) continue;
      if (!nha[id]) { slot[l.subject] = (slot[l.subject] ?? -1) + 1; nha[id] = { id, s: l.subject, o: slot[l.subject], best: l.best ?? l.score, day: d.day, k: info[id].city?.[0], ten: info[id].city?.[1] || info[id].title, bai: info[id].title, y: info[id].outcome, viec: viec[id] }; log.push({ t: 'xay', day: d.day, id }); }
      else { const cu = cap(nha[id].best); nha[id].best = Math.max(nha[id].best, l.best ?? l.score); if (cap(nha[id].best) > cu) log.push({ t: 'nang', day: d.day, id }); }
    }
    the += d.review?.n || 0; tau += Object.values(d.missions || {}).filter(m => m.done && !m.skip).length; tuong += Object.values(d.spar || {}).filter(x => x.score >= 70).length;
    prev = d.day;
  }
  if (prev && prev < today && Object.keys(nha).length) xay(prev, daysBetween(prev, today) - 1, today);
  const ds = Object.values(nha), dan = ds.reduce((a, x) => a + 60 + 45 * cap(x.best) + x.best, 0) + the * 3 + tuong * 25 + tau * 30;
  return { nha: ds, so: ds.length, dan, the, tau, tuong, cho, log: log.reverse(), bac: bac(ds.length), nghi: prev ? daysBetween(prev, today) : 0 };
}
// Cấp công trình theo điểm cao nhất: 1 thường, 2 khang trang, 3 mái vàng
export const cap = s => (s >= 85 ? 3 : s >= 60 ? 2 : 1);
