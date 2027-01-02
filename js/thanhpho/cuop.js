// Lịch gặp cướp: cứ mỗi chu kỳ 7 ngày (tính từ lần vào đầu tiên của chu kỳ) thì gặp 3 ngày. Không đụng trình duyệt.
//   ds: { 'YYYY-MM-DD': 1 (có cướp) | 0 (không) }, mỗi ngày vào web một dòng, chốt một lần nên tải lại trang không đổi kết quả
export const TUAN = 7, CAN = 3, DAT = 80;
const so = k => Math.round(Date.parse(k + 'T12:00:00Z') / 864e5);
export function chuKy(ds, nay) { let dau = null; for (const k of Object.keys(ds).filter(k => k < nay).sort()) if (dau === null || so(k) - so(dau) >= TUAN) dau = k; return dau !== null && so(nay) - so(dau) < TUAN ? dau : nay; }
// Người hay vào mấy ngày trong 7 ngày: đếm 28 ngày gần nhất, chưa đủ dữ liệu thì coi như người vào ba ngày
export function nhip(ds, nay) { const n = so(nay), l = Object.keys(ds).filter(k => k < nay && n - so(k) <= 28); if (!l.length) return 3; const tu = Math.min(28, n - Math.min(...l.map(so))); return (l.length + 3) / (tu + 7) * 7; }
export function coCuop(ds, nay, may = Math.random()) {
  if (nay in ds) return !!ds[nay];
  const dau = chuKy(ds, nay), con = TUAN - (so(nay) - so(dau)), gap = Object.entries(ds).filter(([k, v]) => v && k >= dau && k < nay), thieu = CAN - gap.length, n = nhip(ds, nay);
  if (thieu <= 0) return false;
  if (con <= thieu) return true;                       // sắp hết bảy ngày: ngày nào cũng gặp
  if (n <= 3.5) return true;                           // vào thưa: lần nào vào cũng gặp
  const homQua = gap.some(([k]) => so(nay) - so(k) === 1), p = Math.min(1, n / TUAN), sau = (con - 1) * p - Math.sqrt((con - 1) * p * (1 - p));   // số lần còn vào được sau hôm nay, tính theo thói quen và trừ hao một độ lệch chuẩn
  if (homQua && sau >= thieu) return false;            // vừa gặp hôm qua và còn dư ngày: nghỉ một ngày
  if (sau < thieu || con <= thieu * 2 - 1) return true;
  return may < thieu / (sau + 1) * 1.25;
}
