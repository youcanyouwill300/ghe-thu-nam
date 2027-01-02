// Tiền và những thứ mua được trong thành phố. Không đụng trình duyệt, để máy thử chạy được.
// Tiền kiếm được luôn tính lại từ điểm cao nhất của từng bài; kho chỉ giữ những gì đã mua. Nhờ vậy hai máy cùng mở cũng không lệch tiền.
//   tài liệu 'tp': { k:'tp', mua:{ <mã>:{ m:<món>, g:<giá đã trả>, t, c:<màu> } }, hu:{ <mã>:{ o:<món>, g:<mất giá trị>, t, x:0|1, tra } }, quen:{ <cư dân>:<số lần trò chuyện> }, xe:<xe đang đi> }
import * as store from '../store.js';
export const TRON = 50000;   // bài 100 điểm
export const thuong = d => (d >= 100 ? TRON : d >= 50 ? Math.floor(d / 10) * TRON / 10 : 0);   // cứ 10 điểm một bậc, dưới 50 không có
export const usd = n => '$' + Math.round(n).toLocaleString('en-US');

/* Mỗi món: [giá, tên, một câu]. can: phải có món nào trước. o: chỗ trong thành phố [cột, hàng, góc]; góc 9 là trọn một khối phố. */
const M = (id, loai, gia, ten, ke, x = {}) => ({ id, loai, gia, ten, ke, ...x });
export const NHOM = { nha: 'Nhà của bạn', trong: 'Nội thất', xe: 'Xe', bds: 'Nhà trong phố', tiem: 'Cửa tiệm', cong: 'Cầu đường' };
export const MON = [
  M('mong', 'nha', 8000, 'Móng và sàn', 'Bước đầu tiên. Có móng rồi mới dựng tường được.'),
  M('tuong', 'nha', 12000, 'Khung và tường', 'Dựng khung, xây tường ngoài.', { can: 'mong' }),
  M('mai', 'nha', 9000, 'Mái nhà', 'Lợp mái, hết lo mưa.', { can: 'tuong' }),
  M('cua', 'nha', 6000, 'Cửa, điện, nước', 'Lắp xong là dọn vào ở được.', { can: 'mai' }),
  M('gara', 'nha', 8000, 'Garage hai xe', 'Chỗ cất xe riêng, đi thẳng từ trong nhà ra.', { can: 'cua' }),
  M('vuon', 'nha', 4000, 'Vườn trước nhà', 'Cỏ, hoa, lối đi lát đá.', { can: 'cua' }),
  M('rao', 'nha', 3500, 'Hàng rào và cổng', 'Trộm khó vào hơn.', { can: 'cua' }),
  M('tang2', 'nha', 18000, 'Tầng hai', 'Thêm phòng ngủ và ban công.', { can: 'cua' }),
  M('ho', 'nha', 15000, 'Hồ bơi', 'Hồ nhỏ có đèn đáy.', { can: 'vuon' }),
  M('gara4', 'nha', 14000, 'Garage bốn xe', 'Nới garage ra phía sau.', { can: 'gara' }),
  M('pin', 'nha', 9000, 'Pin mặt trời', 'Phủ kín mái phía nắng.', { can: 'tang2' }),
  M('tang3', 'nha', 30000, 'Tầng ba và sân thượng', 'Ngồi trên cao nhìn cả phố.', { can: 'tang2' }),
  M('gara8', 'nha', 26000, 'Hầm xe tám chỗ', 'Đủ chỗ cho cả bộ sưu tập.', { can: 'gara4' }),
  M('sofa', 'trong', 900, 'Bộ sofa', 'Ngồi xem tivi, tiếp khách.'), M('tivi', 'trong', 700, 'Tivi 65 inch', 'Treo tường, đối diện sofa.'), M('tham', 'trong', 250, 'Thảm phòng khách', 'Ấm chân, đỡ vang tiếng.'),
  M('bep', 'trong', 3200, 'Bếp đầy đủ', 'Tủ bếp, bếp nấu, tủ lạnh, đảo bếp.'), M('banan', 'trong', 800, 'Bàn ăn bốn ghế', 'Gỗ sồi.'), M('giuong', 'trong', 1100, 'Giường đôi', 'Nệm dày, hai tủ đầu giường.'),
  M('banlam', 'trong', 600, 'Bàn làm việc', 'Có màn hình và đèn bàn.'), M('sach', 'trong', 450, 'Kệ sách', 'Mỗi bài đã học thêm một cuốn.'), M('tranh', 'trong', 300, 'Bộ tranh treo tường', 'Ba bức, cùng một tông màu.'),
  M('cay', 'trong', 120, 'Cây trong nhà', 'Hai chậu lớn cạnh cửa sổ.'), M('den', 'trong', 220, 'Đèn đứng', 'Ánh sáng vàng, dịu mắt.'), M('beca', 'trong', 650, 'Bể cá', 'Có cá bơi thật sự.'),
  M('dan', 'trong', 2800, 'Đàn piano', 'Đàn đứng, màu đen bóng.'), M('bidanha', 'trong', 1900, 'Bàn bida', 'Rủ bạn về nhà chơi.'), M('bontam', 'trong', 1500, 'Bồn tắm đứng', 'Đặt cạnh cửa sổ.'),
  M('scooter', 'xe', 3200, 'Xe tay ga', 'Nhỏ, nhẹ, luồn phố rất nhanh.', { hang: 0, toc: 13 }), M('hatch', 'xe', 14500, 'Xe nhỏ năm cửa', 'Xe đầu tiên của nhiều người. Ít hao xăng.', { hang: 0, toc: 15 }),
  M('sedan', 'xe', 23000, 'Sedan gia đình', 'Bốn cửa, êm, cốp rộng.', { hang: 0, toc: 17 }), M('pickup', 'xe', 34000, 'Xe bán tải', 'Chở đồ về xây nhà.', { hang: 0, toc: 17 }),
  M('suv', 'xe', 46000, 'SUV bảy chỗ', 'Gầm cao, chở cả nhà.', { hang: 1, toc: 18 }), M('dien', 'xe', 52000, 'Sedan điện', 'Không tiếng máy, tăng tốc gọn.', { hang: 1, toc: 21 }),
  M('sang', 'xe', 98000, 'Sedan hạng sang', 'Thân dài, ghế sau rộng.', { hang: 2, toc: 21 }), M('suvsang', 'xe', 135000, 'SUV hạng sang', 'Vuông vức, mâm lớn.', { hang: 2, toc: 20 }), M('muitran', 'xe', 118000, 'Xe mui trần', 'Để dành cho buổi chiều dọc biển.', { hang: 2, toc: 22 }),
  M('coupe', 'xe', 92000, 'Coupe thể thao', 'Hai cửa, đầu dài, đuôi ngắn.', { hang: 3, toc: 25 }), M('sieuxe', 'xe', 265000, 'Siêu xe động cơ giữa', 'Thấp sát đường, cánh gió sau.', { hang: 3, toc: 30 }), M('hyper', 'xe', 620000, 'Xe đua đường phố', 'Chiếc đắt nhất trong tiệm.', { hang: 3, toc: 34 }),
  M('b1', 'bds', 58000, 'Nhà gỗ nhỏ', 'Một tầng, hiên trước, hợp người mới.', { o: [1, 1, 3] }), M('b2', 'bds', 84000, 'Nhà phố hẹp', 'Ba tầng trên nền đất nhỏ.', { o: [-1, 1, 3] }), M('b3', 'bds', 112000, 'Nhà mái dốc hai tầng', 'Kiểu ngoại ô, có gác mái.', { o: [2, 0, 3] }),
  M('b4', 'bds', 138000, 'Nhà nông trại', 'Ván trắng, mái tôn đen, hiên rộng.', { o: [-2, 0, 3] }), M('b5', 'bds', 175000, 'Nhà gạch nâu', 'Bậc tam cấp, cửa vòm.', { o: [0, 2, 3] }), M('b6', 'bds', 230000, 'Nhà hộp hiện đại', 'Khối lệch tầng, kính lớn.', { o: [2, 1, 3] }),
  M('b7', 'bds', 290000, 'Nhà kiểu Địa Trung Hải', 'Mái ngói đỏ, vòm cong, sân trong.', { o: [-2, 1, 3] }), M('b8', 'bds', 380000, 'Chung cư nhỏ sáu căn', 'Sáu gia đình dọn tới.', { o: [1, 2, 3] }), M('b9', 'bds', 720000, 'Toà tháp kính', 'Cao nhất khu, thấy từ xa.', { o: [-1, -2, 3] }), M('b10', 'bds', 950000, 'Biệt thự có hồ bơi', 'Trọn một khối phố.', { o: [-3, -1, 9] }),
  M('cafe', 'tiem', 42000, 'Tiệm cà phê', 'Ngồi ngoài hiên nhìn người qua lại.', { o: [-1, -1, 3], ban: 'uong' }), M('sachtiem', 'tiem', 48000, 'Tiệm sách', 'Người mê sách tụ về đây.', { o: [0, -2, 3], ban: 'doc' }), M('bida', 'tiem', 68000, 'Quán bida', 'Mở tới khuya.', { o: [1, -1, 3], ban: 'choi' }),
  M('game', 'tiem', 95000, 'Trung tâm trò chơi', 'Máy điện tử, đèn màu.', { o: [1, -2, 3], ban: 'choi' }), M('gym', 'tiem', 76000, 'Phòng tập', 'Kính lớn, tập nhìn ra phố.', { o: [-2, -1, 3], ban: 'tap' }), M('rap', 'tiem', 185000, 'Rạp chiếu phim', 'Bảng đèn chạy quanh mái.', { o: [2, -1, 3], ban: 'choi' }), M('san', 'tiem', 880000, 'Sân vận động', 'Trọn một khối phố, có đèn pha.', { o: [3, -1, 9], ban: 'choi' }),
  M('hoa', 'cong', 9000, 'Hoa dọc vỉa hè', 'Bồn hoa ở mọi góc phố.'), M('dentreo', 'cong', 14000, 'Đèn treo ngang phố', 'Tối xuống là sáng cả dãy.'), M('tram', 'cong', 18000, 'Trạm xe buýt', 'Mái che, ghế ngồi, bảng giờ.'), M('sanchoi', 'cong', 22000, 'Sân chơi trẻ em', 'Xích đu, cầu trượt ở công viên giữa phố.'),
  M('dongho', 'cong', 45000, 'Tháp đồng hồ', 'Chỉ đúng giờ trong thành phố.'), M('duongb', 'cong', 55000, 'Mở đường phía bắc', 'Thêm hai khối phố có nhà dân.', { them: [[0, -2], [1, -2], [-1, -2]] }), M('duongn', 'cong', 55000, 'Mở đường ra biển', 'Nối phố xuống sát bờ biển.', { them: [[0, 2], [1, 2], [-1, 2]] }), M('hocv', 'cong', 160000, 'Công viên hồ nước', 'Hồ, cầu gỗ, đường đi dạo.', { o: [3, 1, 9] }), M('cau', 'cong', 420000, 'Cầu dây văng ra đảo', 'Lái xe ra tận ngọn hải đăng.'),
];
export const mon = id => MON.find(m => m.id === id);
// Ba tiệm có sẵn từ đầu, và lô đất của nhà mình
export const SAN = [{ id: 'xeshop', ten: 'Tiệm xe', ke: 'Xem xe, chọn màu, lái về nhà.', o: [0, -1, 3], ban: 'xe' }, { id: 'quan', ten: 'Quán ăn', ke: 'Món nóng, bàn cạnh cửa sổ.', o: [-1, 0, 3], ban: 'an' }, { id: 'taphoa', ten: 'Tiệm tạp hoá', ke: 'Nước, bánh, đồ ăn vặt.', o: [0, 1, 3], ban: 'vat' }];
export const NHA_TOI = [1, 0, 3];
export const VAT = { an: [['Phở bò', 14], ['Cơm tấm sườn', 13], ['Burger và khoai', 12]], vat: [['Nước suối', 2], ['Bánh quy', 4], ['Trái cây cắt sẵn', 6]], uong: [['Cà phê sữa đá', 6], ['Trà đào', 6], ['Bánh sừng bò', 5]], doc: [['Một cuốn tiểu thuyết', 18], ['Tạp chí tuần', 8]], choi: [['Một lượt chơi', 10], ['Vé cả buổi', 28]], tap: [['Vé tập một ngày', 15]] };
export const MAUXE = ['#e9ebec', '#1d2126', '#8d949b', '#a3262a', '#1f4f8f', '#d8a12c', '#2f6a4c', '#e06a2b', '#6b4a8a'];
export const CUA = ['mong', 'tuong', 'mai', 'cua'];

export function vi(K, doc = store.get('tp')) {
  const d = doc || {}, mua = Object.entries(d.mua || {}).filter(([, x]) => x && x.m), hu = Object.entries(d.hu || {}).filter(([, x]) => x && x.o).map(([id, x]) => ({ id, ...x }));
  const bat = Object.values(d.bat || {}), thu = K.nha.reduce((a, b) => a + thuong(b.best), 0) + bat.reduce((a, x) => a + (x?.g || 0), 0), tra = mua.reduce((a, [, x]) => a + (x.g || 0), 0) + hu.reduce((a, x) => a + (x.tra || 0), 0), co = new Set(mua.map(([, x]) => x.m));
  const xe = mua.filter(([, x]) => mon(x.m)?.loai === 'xe').map(([id, x]) => ({ id, ...x, mon: mon(x.m) })).sort((a, b) => a.t - b.t), cho = co.has('gara8') ? 8 : co.has('gara4') ? 4 : co.has('gara') ? 2 : 1, hong = hu.filter(x => !x.x);
  const taiSan = mua.reduce((a, [, x]) => a + (mon(x.m) ? x.g || 0 : 0), 0), gia = Math.max(0, K.nha.reduce((a, b) => a + b.best * 1000, 0) + taiSan - hong.reduce((a, x) => a + (x.g || 0), 0));
  return { thu, tra, con: thu - tra, co, xe, cho, hong, hu, gia, quen: d.quen || {}, cuop: d.cuop || {}, bat: d.bat || {}, dan: K.dan + [...co].reduce((a, m) => a + (CU[m] || 0), 0), dang: d.xe && xe.some(x => x.id === d.xe) ? d.xe : xe.at(-1)?.id, xongNha: CUA.every(x => co.has(x)), mua };
}
// Vì sao chưa mua được: null là mua được
export function chan(m, V) {
  if (m.loai !== 'xe' && V.co.has(m.id)) return 'co';
  if (m.can && !V.co.has(m.can)) return 'can';
  if (m.loai === 'trong' && !V.xongNha) return 'nha';
  if (['bds', 'tiem', 'cong'].includes(m.loai) && !V.xongNha) return 'nha';
  if (m.loai === 'xe' && V.xe.length >= V.cho) return 'cho';
  return V.con < m.gia ? 'tien' : null;
}
const ma = () => Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36);
const ghi = p => store.patch('tp', { k: 'tp', ...p });
export const mua = (m, c) => { const id = m.loai === 'xe' ? 'x' + ma() : m.id; return [id, ghi({ mua: { [id]: { m: m.id, g: m.gia, t: Date.now(), ...(c ? { c } : {}) } }, ...(m.loai === 'xe' ? { xe: id } : {}) })]; };
export const tieu = (ten, g) => ghi({ mua: { ['v' + ma()]: { m: 'vat', g, t: Date.now() } } });
export const chonXe = id => ghi({ xe: id });
export const pha = (o, g, k) => ghi({ hu: { [k ? 'd' + k : 'h' + ma()]: { o, g, t: Date.now(), x: 0 } } });
export const sua = h => ghi({ hu: { [h.id]: { x: 1, tra: giaSua(h) } } });
export const giaSua = h => Math.max(100, Math.round(h.g * .25 / 100) * 100);
// Thưởng bắt cướp: trả lời đúng từ 80% câu hỏi của cảnh sát. Mỗi ngày nhiều nhất một lần
export const TIEN_BAT = d => (d >= 100 ? 100000 : d >= 80 ? 75000 : 0);
export const ghiCuop = (ngay, c) => ghi({ cuop: { [ngay]: c ? 1 : 0 } });
export const ghiBat = (ngay, d) => ghi({ bat: { [ngay]: { d, g: TIEN_BAT(d), t: Date.now() } } });
// Kẻ trộm nhắm vào đâu: thứ đã mua, chưa bị phá; có hàng rào thì nhà mình thoát. Chưa mua gì thì nhắm ba tiệm có sẵn
export function mucTrom(V, may = Math.random()) { const hu = new Set(V.hong.map(h => h.o)), l = MON.filter(m => m.o && V.co.has(m.id) && !hu.has(m.id)); if (V.xongNha && !V.co.has('rao') && !hu.has('nha')) l.push({ id: 'nha', gia: 35000 }); const d = l.length ? l : SAN.filter(m => !hu.has(m.id)).map(m => ({ ...m, gia: 30000 })); return d[Math.floor(may * d.length)] || null; }
export const matTrom = m => Math.max(1500, Math.min(60000, Math.round(m.gia * .12 / 100) * 100));
// Nhà mua thêm thì có người dọn tới
const CU = { nha: 2, b1: 3, b2: 5, b3: 4, b4: 5, b5: 9, b6: 4, b7: 6, b8: 18, b9: 210, b10: 7, duongb: 40, duongn: 40 };
// Thành phố đang thiếu gì: năm thước đo, thước thấp nhất thành lời khuyên. Mức cần tăng theo bậc thành phố nên luôn có việc để làm
export const DO_TP = { nha: 'Nhà ở', viec: 'Cửa tiệm', xanh: 'Cây xanh, vui chơi', duong: 'Đi lại', an: 'An toàn' };
export function nhuCau(K, V) {
  const c = (...l) => l.reduce((a, x) => a + (V.co.has(x) ? 1 : 0), 0), b = K.bac.i, d = (x, can) => Math.max(0, Math.min(100, Math.round(100 * x / can)));
  const o = { nha: d(1 + c('b1', 'b2', 'b3', 'b4', 'b5', 'b6', 'b7', 'b10') + 3 * c('b8', 'b9') + K.so * .25, 3 + b * 1.7), viec: d(3 + c('cafe', 'sachtiem', 'bida', 'game', 'gym') + 2 * c('rap', 'san'), 5 + b), xanh: d(.6 + c('hoa', 'sanchoi', 'vuon') + 2.5 * c('hocv') + Math.min(3, K.the / 60), 2 + b * .8), duong: d(1 + c('tram', 'dentreo', 'duongb', 'duongn') + 2 * c('cau'), 2 + b * .7), an: Math.max(0, 100 - V.hong.length * 25 - (V.co.has('rao') ? 0 : 10) - (V.co.has('dentreo') ? 0 : 10)) };
  const tb = Math.round(Object.values(o).reduce((a, x) => a + x, 0) / 5), yeu = Object.entries(o).sort((x, y) => x[1] - y[1])[0][0];
  const DS = { nha: ['bds'], viec: ['tiem'], xanh: ['hoa', 'sanchoi', 'hocv', 'vuon'], duong: ['tram', 'dentreo', 'duongb', 'duongn', 'cau'], an: ['rao', 'dentreo'] }[yeu];
  const mon1 = !V.xongNha ? MON.find(m => CUA.includes(m.id) && !V.co.has(m.id)) : MON.filter(m => (DS.includes(m.loai) || DS.includes(m.id)) && !V.co.has(m.id) && (!m.can || V.co.has(m.can))).sort((x, y) => x.gia - y.gia)[0];
  return { o, tb, yeu, mon: mon1, hong: V.hong[0] };
}
export const chao = (id, n) => ghi({ quen: { [id]: n } });
// Khối phố phải có đường tới, kể cả khi chưa học bài nào ở đó
export function khoiThem(V) {
  const s = new Set(); for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) s.add(i + ',' + j);
  for (const m of MON) if (V.co.has(m.id)) { for (const o of m.them || []) s.add(o.join()); if (m.o) { const [i, j] = m.o; s.add(i + ',' + j); if (Math.abs(i) === 3) s.add(Math.sign(i) * 2 + ',' + j); } }
  return s;
}

// Một cuộc trò chuyện: mười lượt qua lại, tới lượt mười thì người kia có việc phải đi. lan: đã nói chuyện trọn bao nhiêu lần rồi
export function cuocNoi(n, lan = 0) {
  const ch = n.chuyen, LUOT = 10, d = k => ch[(lan * LUOT + k) % ch.length]; let k = 0;
  return { chao: n.chao[lan % n.chao.length], LUOT, get luot() { return k; }, hoi: () => d(k), dap(i) { const c = d(k); k++; return { toi: c[1 + i * 2], ho: c[2 + i * 2], het: k >= LUOT, ket: k >= LUOT ? n.ket[lan % n.ket.length] : null }; } };
}
