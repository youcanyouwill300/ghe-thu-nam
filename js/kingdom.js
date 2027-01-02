// Vương quốc: suy ra hoàn toàn từ lịch sử học, không lưu riêng gì cả nên máy nào mở ra cũng thấy cùng một thành phố.
import * as store from './store.js';
import { dayKey, addDays, daysBetween } from './util.js';

export const QUAN = { sales: 'Thương Cảng', marketing: 'Phố Đèn', taxes: 'Phố Kho Bạc', social: 'Phố Bạn Hữu' };
const NGHI = 3;   // bỏ trống từng này ngày liền thì có chuyện

// Mỗi sự cố: tên, chuyện xảy ra (q = tên khu), và một câu khi xử lý xong
export const SU = {
  bao: ['Bão lớn', q => `Bão quét qua ${q}. Mưa chưa dứt, cư dân đang chờ người chỉ huy.`, 'Bão tan, mái nhà đã lợp lại.'],
  chay: ['Cháy lớn', q => `Lửa bùng lên ở ${q} giữa đêm. Đội chữa cháy thiếu người.`, 'Lửa tắt, khu phố được dựng lại.'],
  lu: ['Nước dâng', q => `Triều cường ngập ${q}. Đi lại phải dùng thuyền.`, 'Nước rút, đê được đắp cao thêm.'],
  suong: ['Sương mù đặc', q => `Sương che kín ${q}. Người đi chợ không nhìn thấy nhau.`, 'Sương tan, phố sáng trở lại.'],
  rong: ['Rồng ghé', q => `Một con rồng bay vòng trên ${q}. Nó chưa phá gì, nhưng không ai dám ra đường.`, 'Rồng bay về núi.'],
  cuopbien: ['Cướp biển', () => 'Ba chiếc thuyền buồm đen chặn cửa biển. Hàng không vào được.', 'Thuyền đen nhổ neo, cảng mở lại.'],
  rung: ['Rừng lấn phố', q => `Vắng người trông, cây rừng mọc tràn vào ${q}.`, 'Đường phố được dọn quang.'],
  thienthach: ['Thiên thạch', q => `Một khối đá trời rơi xuống ${q}, còn nóng đỏ.`, 'Hố được lấp. Mảnh đá đưa vào bảo tàng.'],
};
export const hash = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
export const active = d => !!d && !!(Object.keys(d.lessons || {}).length || d.review?.n || Object.keys(d.spar || {}).length || Object.keys(d.remix || {}).length || d.warm || d.read || Object.keys(d.told || {}).length);
// Một ngày góp bao nhiêu công sửa chữa: mỗi bài, mỗi lượt ôn từ 5 thẻ, mỗi ván đấu, mỗi đề mới là một công
const cong = d => Object.keys(d.lessons || {}).length + ((d.review?.n || 0) >= 5 ? 1 : 0) + Object.keys(d.spar || {}).length + Object.keys(d.remix || {}).length;

export const BAC = [[0, 'Khu trại', 'Người mở đất'], [1, 'Xóm nhỏ', 'Trưởng xóm'], [4, 'Làng', 'Trưởng làng'], [9, 'Thị trấn', 'Trấn trưởng'], [16, 'Thành phố', 'Thị trưởng'], [28, 'Thủ phủ', 'Tổng trấn'], [45, 'Vương quốc', 'Người trị vì'], [75, 'Đế chế', 'Đại đế']];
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
      if (!nha[id]) { slot[l.subject] = (slot[l.subject] ?? -1) + 1; nha[id] = { id, s: l.subject, o: slot[l.subject], best: l.best ?? l.score, day: d.day, k: info[id].city?.[0], ten: info[id].city?.[1] || info[id].title, anh: info[id].city?.[2], bai: info[id].title, y: info[id].outcome, viec: viec[id] }; log.push({ t: 'xay', day: d.day, id }); }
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
