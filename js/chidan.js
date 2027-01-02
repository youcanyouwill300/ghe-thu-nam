// Chỉ dẫn trên màn hình: mở đúng trang, làm tối phần còn lại, chỉ vào đúng chỗ và nói một câu. Đi từ việc dễ nhất tới hết.
// Mỗi chặng là một nhóm việc; mỗi bước: h = trang cần mở, o = các chỗ có thể chỉ vào (lấy cái đầu tiên đang hiện), t, b = lời,
// den = chỉ luôn tới chỗ thứ hai, mo = nút máy tự bấm nếu chưa thấy chỗ cần chỉ, bam = người học tự bấm vào chỗ đó để đi tiếp, thu = được nghịch thử ngay tại chỗ.
import { $, $$, esc, clamp, web } from './util.js';
import { icon } from './icons.js';
import * as store from './store.js';
import { phien, laAdmin } from './dongbo.js';
import { usd, thuong, TIEN_BAT } from './thanhpho/kinhte.js';
const MENU = ['.tb-n', '.s-n', '.mth>summary', '.mnu'], nav = k => [`#shell [data-nav="${k}"]`, ...MENU];
let baiMau = () => 'sales-01-batna';
export const datBai = f => { baiMau = f; };
const hoc = () => 'hoc-' + baiMau();

export const chang = () => [
  { k: 'quen', i: 'hoc', t: 'Làm quen trang chính', d: 'Mở app lên thì nhìn vào đâu, bấm vào đâu.', b: [
    { h: 'ban', o: ['.go1'], t: 'Không biết làm gì thì bấm nút này', b: 'App tự chọn việc đáng làm nhất lúc này: ôn thẻ sắp quên, học tiếp bài dở, hoặc mở bài mới.' },
    { h: 'ban', o: ['.plan'], t: 'Việc của hôm nay', b: 'Danh sách ngắn, có số phút từng việc. Làm xong thì dòng đó được đánh dấu. Bấm dòng nào là vào thẳng việc đó.' },
    { h: 'ban', o: ['main a[href^="#hoc-"]:not(.go1):not(.plan a)'], t: 'Bốn môn, học môn nào trước cũng được', b: 'Mỗi môn có sẵn bài kế tiếp. Không môn nào bắt bạn học môn khác trước.' },
    { h: 'ban', o: nav('on'), t: 'Đây là thanh điều hướng', b: 'Mọi trang đều mở từ đây. Con số nhỏ cạnh chữ Ôn là số thẻ đang chờ bạn nhớ lại.' } ] },
  { k: 'bai', i: 'viec', t: 'Học bài đầu tiên', d: 'Một bài gồm những gì và đi qua nó thế nào.', b: [
    { h: 'ban', o: ['.go1'], t: 'Mở một bài', b: 'Mình mở thử một bài để bạn xem bên trong. Xem thôi, chưa tính điểm.' },
    { h: hoc, o: ['#stage h1', '#stage .step', 'main h1'], t: 'Mỗi bài bắt đầu bằng một chuyện', b: 'Đọc tình huống, biết học xong thì làm được gì. Cả bài khoảng 15 phút.' },
    { h: hoc, o: ['#pos'], t: 'Bạn đang ở phần thứ mấy', b: 'Bài chia thành nhiều phần ngắn. Bận giữa chừng thì cứ đóng: lần sau mở lại đúng chỗ này.' },
    { h: hoc, o: ['#stage .nx'], t: 'Xong một phần thì bấm đây', b: 'Các phần đi theo thứ tự: câu chuyện, phim hoặc mô phỏng nếu bài có, ý chính, cách làm, rồi bài luyện.' },
    { h: hoc, o: ['#stage .tn', '#stage .tnb'], t: 'Từ lạ có giải nghĩa', b: 'Chữ gạch chân chấm là thuật ngữ. Chạm vào để xem nghĩa, hoặc nhìn xuống cuối phần đang đọc.' },
    { h: hoc, o: ['#stage [data-hoi]'], t: 'Vướng thì hỏi ngay tại chỗ', b: 'Nút này có ở mọi phần và mọi bài tập. Chưa nộp bài thì giáo sư chỉ gợi hướng, nộp xong thì giải thích hết.' },
    { h: hoc, o: ['#stage .nx', '#stage'], t: 'Làm bài luyện rồi xem điểm', b: 'Nộp xong là thấy mọi đáp án và lý do, kể cả câu bạn không chọn. Gợi ý trừ 15 điểm. Cuối bài có một việc nhỏ để làm ngoài đời.' } ] },
  { k: 'phim', i: 'city', t: 'Xem phim và thử tay', d: 'Nghe giọng đọc, tua, hoặc đọc lời thay vì xem.', b: [
    { h: 'phim', o: ['.ph-man', '.tn-bia'], t: 'Phim ngắn trong bài', b: 'Một tình huống dưới ba phút, dừng giữa chừng cho bạn đoán. Bài luyện cũng có phim ngắn kiểu này. Bấm nút tròn để xem, bấm vào hình để dừng.', thu: 1 },
    { h: 'phim', o: ['[data-a=lui10]'], den: '[data-a=toi10]', mo: '.tn-cach [data-x=phim]', t: 'Lùi lại và tua tới', b: 'Hai nút này lùi hoặc tới 5 giây, phím mũi tên trái phải cũng vậy. Thanh bên cạnh chia theo cảnh, bấm đoạn nào thì nhảy tới đoạn đó.', thu: 1 },
    { h: 'phim', o: ['[data-a=giong]'], mo: '.tn-cach [data-x=phim]', t: 'Bật hoặc tắt giọng đọc', b: 'Phim có giọng đọc sẵn, không cần cài gì. Tắt tiếng thì vẫn còn phụ đề.', thu: 1 },
    { h: 'phim', o: ['.tn-cach'], t: 'Không thích xem phim?', b: 'Đổi sang đọc: cùng nội dung, cùng chỗ dừng lại đoán, không phải chờ hình chạy. App nhớ lựa chọn này cho các bài sau.', thu: 1 } ] },
  { k: 'on', i: 'on', t: 'Ôn để không quên', d: 'Vì sao app hỏi lại bài cũ, và bạn làm gì lúc đó.', b: [
    { h: 'ban', o: nav('on'), t: 'Mở trang Ôn', b: 'Mỗi bài học xong để lại vài thẻ hỏi. Bấm vào đây để sang trang Ôn.', bam: 1 },
    { h: 'on', o: ['main textarea', 'main h1'], t: 'Nhớ ra trước, lật sau', b: 'Gõ điều bạn nhớ rồi mới xem đáp án. Hai đến năm phút là xong một lượt.' },
    { h: 'on', o: ['main h1'], t: 'Chấm thật với mình', b: 'Nhớ ngay thì lâu sau mới hỏi lại, quên thì mai gặp lại. Chấm càng thật, lịch hỏi càng đúng.' } ] },
  { k: 'mon', i: 'sao', t: 'Chọn bài theo môn', d: 'Xem hết bài của một môn và dùng dụng cụ riêng.', b: [
    { h: 'sales', o: ['main a[href^="#hoc-"]'], t: 'Tất cả bài của môn', b: 'Bài xếp theo nhóm. Bài đã học hiện điểm, bấm vào để đọc lại hoặc luyện lại cho điểm cao hơn.' },
    { h: 'sales', o: ['.tbs', '#tool'], t: 'Ba thẻ của mỗi môn', b: 'Bài học, dụng cụ và đấu tập. Bấm thẻ nào thì phần đó hiện ra. Danh sách dài thì có nút số ở dưới để sang trang.', thu: 1 },
    { h: 'sales', o: ['#tool'], mo: '[data-the=dc]', t: 'Dụng cụ của môn', b: 'Môn nào cũng có một dụng cụ để bạn nhập tình huống thật của mình và thấy kết quả ngay.', thu: 1 } ] },
  { k: 'dau', i: 'dau', t: 'Đấu tập', d: 'Nói chuyện thử với một người khó trước khi gặp người thật.', b: [
    { h: 'dau', o: ['main a[href^="#dau-"]'], t: 'Chọn một người để nói chuyện', b: web() ? 'Mỗi người có lý do riêng mà bạn không biết trước. App soạn sẵn đề, bạn nói chuyện bên Claude của mình rồi dán kết quả về để được chấm.' : 'Mỗi người có lý do riêng mà bạn không biết trước. Nói chuyện tự do, hết ván thì giáo sư chấm từng câu.' },
    { h: 'dau', o: ['main a[href="#dau-that"]', 'main h1'], t: 'Chuẩn bị cho chuyện thật', b: 'Sắp gặp khách, sếp hay chủ nhà? Kể tình huống đó ra để tập trước. Đừng ghi tên thật hay số tài khoản.' } ] },
  { k: 'pho2', i: 'city', t: 'Thành phố của bạn', d: 'Học lấy tiền, dùng tiền xây nhà và xây phố.', b: [
    { h: 'thanh-pho', o: ['.tpv'], t: 'Tiền đến từ việc học', b: `Bài đạt 100 điểm được ${usd(thuong(100))}. Cứ thấp hơn 10 điểm thì bớt một bậc, dưới 50 điểm thì không có. Luyện lại cho điểm cao hơn là được thêm phần chênh.` },
    { h: 'thanh-pho', o: ['.tpm', '.tph'], t: 'Mỗi bài học là một công trình', b: 'Học xong bài nào, công trình của bài đó mọc lên. Điểm càng cao nhà càng lớn, từ 85 điểm có mái vàng. Không công trình nào bị mất đi.' },
    { h: 'thanh-pho', o: ['#xay'], t: 'Xây nhà mình trước', b: 'Móng, tường, mái, cửa, rồi sắm đồ từng phòng và xây garage để xe. Xong nhà thì mua thêm xe, nhà khác, cửa tiệm, sân vận động, cầu đường.' },
    { h: 'thanh-pho', o: ['#can'], t: 'Không biết nên xây gì', b: 'Nút này cho biết phố đang thiếu gì nhất: nhà ở, việc làm, cây xanh, đường hay an ninh, và gợi ý món hợp lý kế tiếp.' },
    { h: 'thanh-pho', o: ['.bdt'], t: 'Bản đồ tròn', b: 'Bấm dấu cộng, dấu trừ để phóng to hay nhìn rộng ra. Chỗ sáng là nơi mua bán được: cửa tiệm, xe, nhà, sở thú.', thu: 1 },
    { h: 'thanh-pho', o: ['.tpn'], t: 'Xoay, phóng to, đổi giờ', b: 'Kéo để xoay, cuộn để phóng to. Trời sáng hay tối theo giờ máy của bạn, muốn xem giờ khác thì bấm đồng hồ.', thu: 1 } ] },
  { k: 'xuong', i: 'dan', t: 'Xuống phố', d: 'Đi bộ, lái xe, nói chuyện, bắt trộm, đi sở thú.', b: [
    { h: 'thanh-pho', o: ['#xuong'], t: 'Bấm để xuống phố', b: 'Đi bằng phím mũi tên, điện thoại thì dùng nút tròn. Tới gần ai hay cửa nào, nút để bấm sẽ hiện ra: nói chuyện, vào nhà, lên xe.' },
    { h: 'thanh-pho', o: ['#xuong'], t: 'Cư dân mỗi người một tính', b: 'Mỗi lần gặp nói chuyện được mười lượt, bạn chọn câu trả lời. Hết lượt thì họ bận việc, lần sau gặp lại là chuyện khác.' },
    { h: 'thanh-pho', o: ['#bat', '#xuong'], t: 'Bắt kẻ trộm', b: `Ba ngày trong tuần có trộm phá phố. Đuổi kịp nó thì cảnh sát hỏi bạn năm câu về bài học, đúng từ bốn câu được thưởng ${usd(TIEN_BAT(80))}, đúng hết được ${usd(TIEN_BAT(100))}.` },
    { h: 'thanh-pho', o: ['#zoo'], t: 'Đi sở thú', b: 'Xe buýt đưa bạn tới cổng. Mua vé rồi vào xem thú, cho ăn, cưỡi voi, ngồi xem xiếc.' },
    { h: 'thanh-pho', o: ['#so'], t: 'Sổ thành phố', b: 'Thành phố đang ở bậc nào, còn mấy bài nữa lên bậc, và mọi chuyện đã xảy ra.' } ] },
  { k: 'ky', i: 'nk', t: 'Nhật ký và góp ý', d: 'Xem lại mình đã làm gì, báo chỗ sai, kể lại việc ngoài đời.', b: [
    { h: 'nhat-ky', o: ['.tabs'], t: 'Năm ngăn trong Nhật ký', b: 'Từng ngày đã học gì, trí nhớ đang ở mức nào, góp ý, đính chính và bản sao lưu.' },
    { h: 'nhat-ky', o: ['.heat', 'main h1'], t: 'Mức học từng ngày', b: 'Ô càng đậm là ngày đó làm càng nhiều. Ghi chú và việc ngoài đời bạn kể lại cũng nằm ở trang này.' },
    { h: 'dinh-chinh', o: ['#ftx', 'main h1'], t: 'Thấy bài sai thì ghi vào đây', b: 'Chọn bài, viết chỗ bạn thấy sai. Giáo sư xem lại nguồn rồi trả lời ngay trong mục này.' } ] },
  { k: 'tu', i: 'tn', t: 'Bảng thuật ngữ', d: 'Tra một từ, hoặc tự đố mình.', b: [
    { h: 'thuat-ngu', o: ['main input'], t: 'Gõ để tìm', b: 'Mọi từ trong các bài đều ở đây, kèm một câu giải nghĩa. Từ đã gặp trong bài thì được đánh dấu. Muốn kiểm tra mình thì bấm Đố nhanh năm từ.', thu: 1 } ] },
  { k: 'chinh', i: 'gd', t: 'Chỉnh cho hợp mắt', d: 'Giao diện, chỗ đặt thanh điều hướng, cỡ chữ.', b: [
    { h: 'giao-dien', o: ['.tb-o', '#o-tb'], t: 'Đặt thanh điều hướng ở đâu', b: 'Trái, phải, trên, dưới, hoặc một nút bấm để bật danh sách ra, bấm lần nữa để đóng. Thử bấm một ô xem.', thu: 1 },
    { h: 'giao-dien', o: ['.gds'], t: 'Năm cách trình bày', b: 'Đổi lúc nào cũng được. Điểm, thẻ ôn và thành phố giữ nguyên. Cỡ chữ thì chỉnh ở trang Hướng dẫn.' } ] },
  ...(phien() ? [{ k: 'tk', i: 'tk', t: 'Tài khoản và xếp hạng', d: 'Giữ tài khoản an toàn, xem mình đứng thứ mấy.', b: [
    { h: 'tai-khoan', o: ['#f-hs'], t: 'Tên người khác nhìn thấy', b: 'Đổi tên hiển thị, hoặc ẩn mình khỏi bảng xếp hạng.' },
    { h: 'tai-khoan', o: ['#f-kp', '#kp'], t: 'Tạo mã khôi phục ngay hôm nay', b: 'Quên mật khẩu thì dùng mã này ở trang đăng nhập để tự đặt lại. Mã chỉ hiện một lần, cất vào chỗ riêng.' },
    { h: 'xep-hang', o: ['.hang-t', 'main h1'], t: 'Bảng xếp hạng', b: 'Tính theo điểm bài, thẻ ôn và việc đã làm. Có bảng theo tuần nên người mới vẫn lên đầu được.' } ] }] : []),
  ...(laAdmin() ? [{ k: 'qt', i: 'qt', t: 'Dành cho quản trị viên', d: 'Tạo tài khoản giùm, đặt lại mật khẩu, thêm bài mới.', b: [
    { h: 'quan-tri', o: ['#qt-tk'], t: 'Tạo tài khoản giùm người khác', b: 'Đặt tên đăng nhập, chọn mật khẩu hoặc PIN 6 số, chép rồi gửi cho họ.' },
    { h: 'quan-tri', o: ['#qt-t'], t: 'Xem từng người và đặt lại mật khẩu', b: 'Bấm vào một người để xem họ học tới đâu. Nút Đặt lại mật khẩu nằm ở đầu trang của người đó.' },
    { h: 'quan-tri', o: ['#qt-sb'], t: 'Thêm bài mới', b: 'Bấm trên máy tính, Claude mở ra với lời nhắn viết sẵn. Bấm Gửi một lần là xong phần của bạn.' } ] }] : []),
];
const daXem = () => store.get('cfg')?.cd || {};
const danhDau = k => store.patch('cfg', { k: 'cfg', cd: { [k]: 1 } }).catch(() => { });

// Bản đồ các chặng ở trang Hướng dẫn
export function banDo() {
  const C = chang(), x = daXem(), n = C.filter(c => x[c.k]).length, ke = C.findIndex(c => !x[c.k]), i = ke < 0 ? 0 : ke;
  return `<div class="cd-dau"><p class="row"><button class="main" data-cd="${i}">${icon('di')}${!n ? 'Chỉ tôi từng bước' : ke < 0 ? 'Xem lại từ đầu' : 'Tiếp tục: ' + esc(C[i].t)}</button><span>${n ? `Đã xem ${n} trên ${C.length} chặng` : `${C.length} chặng, mỗi chặng chưa tới một phút. Dừng lúc nào cũng được.`}</span></p></div>
    <ol class="cd-bd">${C.map((c, j) => `<li class="${x[c.k] ? 'qua' : j === ke ? 'ke' : ''}"><button type="button" data-cd="${j}"><i>${x[c.k] ? icon('viec') : j + 1}</i><span><b>${esc(c.t)}</b><small>${esc(c.d)}</small></span><em>${x[c.k] ? 'Xem lại' : `${c.b.length} bước`}</em></button></li>`).join('')}</ol>`;
}

let M = null;   // lượt chỉ dẫn đang chạy
const thay = e => { if (!e || !e.getClientRects().length) return false; const r = e.getBoundingClientRect(); return r.width > 2 && r.height > 2 && getComputedStyle(e).visibility !== 'hidden'; };
const tim = o => { for (const s of o) for (const e of $$(s)) if (!e.closest('.cd') && thay(e)) return e; return null; };
const it = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
export const dangChay = () => !!M;
export function dung() {
  if (!M) return; cancelAnimationFrame(M.raf); M.el.remove(); document.removeEventListener('click', chan, true); document.removeEventListener('keydown', phim, true); document.body.classList.remove('cd-on'); M = null;
  if (location.hash === '#phim') location.hash = 'huong-dan';
}
function chan(e) {
  if (!M || !e.isTrusted && !e.detail) return; if (e.target.closest('.cd')) return; const s = M.b;
  if (s && (s.bam || s.thu) && (M.dich?.contains(e.target) || (s.den && e.target.closest(s.den)))) { if (s.bam) setTimeout(toi, 60); return; }
  e.preventDefault(); e.stopPropagation(); const k = $('.cd-k', M.el); k.classList.remove('nhay'); void k.offsetWidth; k.classList.add('nhay');
}
function phim(e) { if (!M) return; if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); return dung(); } if (/^(INPUT|TEXTAREA)$/.test(e.target.tagName)) return; if (e.key === 'ArrowRight') { e.preventDefault(); toi(); } if (e.key === 'ArrowLeft') { e.preventDefault(); lui(); } }
export function batDau(c = 0) {
  dung(); const el = document.createElement('div'); el.className = 'cd'; el.innerHTML = '<div class="cd-v"></div><svg class="cd-tro" viewBox="0 0 32 32" aria-hidden="true"><path d="M7 4l18 12-8 1.6L13 26z"/></svg><div class="cd-k" role="dialog" aria-live="polite" tabindex="-1"></div>';
  document.body.append(el); document.body.classList.add('cd-on'); M = { el, c, i: 0, C: chang(), n: 0 }; document.addEventListener('click', chan, true); document.addEventListener('keydown', phim, true); ve(); theo();
}
const toi = () => { const c = M?.C[M.c]; if (!c) return; if (M.het) return M.c < M.C.length - 1 ? batDau(M.c + 1) : dung(); if (M.i < c.b.length - 1) { M.i++; ve(); } else { danhDau(c.k); hetChang(); } };
const lui = () => { if (!M) return; if (M.het) { M.het = false; return ve(); } if (M.i) { M.i--; ve(); } };
async function ve() {
  const my = ++M.n, c = M.C[M.c], s = M.b = c.b[M.i], h = typeof s.h === 'function' ? s.h() : s.h; M.dich = null; M.het = false;
  if (decodeURIComponent(location.hash.slice(1)) !== h) { M.el.classList.add('doi'); location.hash = h; }
  khung(c, s); let d = null; for (let t = 0; t < 45 && !d; t++) { await new Promise(r => setTimeout(r, t ? 90 : 140)); if (!M || M.n !== my) return; d = tim(s.o); if (!d && s.mo && t === 6) $(s.mo)?.click(); if (d && t < 4 && M.el.classList.contains('doi')) d = null; }
  M.el.classList.remove('doi'); M.dich = d; if (d && !d.closest('#shell')) { const r = d.getBoundingClientRect(); scrollTo({ top: Math.max(0, scrollY + r.top - (r.height > innerHeight * .55 ? 90 : (innerHeight - r.height) * .36)), behavior: it() ? 'auto' : 'smooth' }); } else d?.scrollIntoView?.({ block: 'nearest', inline: 'center' });
}
function khung(c, s) {
  const k = $('.cd-k', M.el); k.innerHTML = `<header><small>Chặng ${M.c + 1}/${M.C.length}: ${esc(c.t)}</small><button type="button" class="cd-x" aria-label="Thoát chỉ dẫn">${icon('dong')}</button></header><h2>${esc(s.t)}</h2><p>${esc(s.b)}</p>${s.bam ? '<p class="cd-m">Bấm vào chỗ đang sáng, hoặc bấm Tiếp.</p>' : s.thu ? '<p class="cd-m">Thử ngay được, rồi bấm Tiếp.</p>' : ''}<footer><span class="cd-c" aria-label="Bước ${M.i + 1} trên ${c.b.length}">${c.b.map((_, i) => `<i class="${i <= M.i ? 'on' : ''}"></i>`).join('')}</span>${M.i ? '<button type="button" class="cd-l">Lùi</button>' : ''}<button type="button" class="cd-t">${M.i < c.b.length - 1 ? 'Tiếp' : 'Xong chặng này'}</button></footer>`;
  noi(k);
}
function hetChang() {
  M.het = true; M.b = null; M.dich = null; M.n++; const c = M.C[M.c], sau = M.C[M.c + 1], k = $('.cd-k', M.el);
  k.innerHTML = `<header><small>Xong chặng ${M.c + 1}/${M.C.length}</small><button type="button" class="cd-x" aria-label="Thoát chỉ dẫn">${icon('dong')}</button></header><h2>${esc(c.t)}: bạn nắm rồi</h2><p>${sau ? `Tiếp theo: <b>${esc(sau.t)}</b>. ${esc(sau.d)}` : 'Bạn đã đi hết mọi tính năng. Giờ học một bài thật thôi.'}</p><footer><button type="button" class="cd-l cd-d">${sau ? 'Dừng ở đây' : 'Đóng'}</button><button type="button" class="cd-t">${sau ? 'Sang chặng sau' : 'Vào học'}</button></footer>`;
  noi(k); $('.cd-d', k).onclick = () => { dung(); location.hash = 'huong-dan'; }; if (!sau) $('.cd-t', k).onclick = () => { dung(); location.hash = 'ban'; };
}
function noi(k) { $('.cd-x', k).onclick = dung; $('.cd-t', k).onclick = toi; const l = $('.cd-l', k); if (l) l.onclick = lui; k.focus({ preventScroll: true }); }
// Mỗi khung hình đo lại chỗ cần chỉ, vì trang có thể vừa vẽ lại hoặc đang cuộn
function theo() {
  if (!M) return; M.raf = requestAnimationFrame(theo); const v = $('.cd-v', M.el), t = $('.cd-tro', M.el), k = $('.cd-k', M.el), z = parseFloat(getComputedStyle(document.documentElement).zoom) || 1, W = innerWidth / z, H = innerHeight / z;
  if (M.dich && !thay(M.dich)) M.dich = M.b ? tim(M.b.o) : null; const d = M.dich, w = k.offsetWidth, h = k.offsetHeight; M.el.classList.toggle('trong', !d);
  if (!d) { k.style.transform = `translate(${(W - w) / 2}px,${Math.max(12, (H - h) / 2)}px)`; return; }
  const q0 = d.getBoundingClientRect(), d2 = M.b?.den && tim([M.b.den]), q2 = d2 ? d2.getBoundingClientRect() : q0, q = { left: Math.min(q0.left, q2.left), top: Math.min(q0.top, q2.top), right: Math.max(q0.right, q2.right), bottom: Math.max(q0.bottom, q2.bottom) }, p = 7, l = clamp(q.left / z - p, 4, W - 20), tr = clamp(q.top / z - p, 4, H - 20), r = clamp(q.right / z + p, l + 20, W - 4), b = clamp(q.bottom / z + p, tr + 20, H - 4);
  v.style.cssText = `transform:translate(${l}px,${tr}px);width:${r - l}px;height:${b - tr}px`;
  let x, y; const g = 16; if (H - b > h + g + 8) { y = b + g; x = clamp((l + r - w) / 2, 12, W - w - 12); } else if (tr > h + g + 8) { y = tr - h - g; x = clamp((l + r - w) / 2, 12, W - w - 12); } else if (W - r > w + g + 8) { x = r + g; y = clamp((tr + b - h) / 2, 12, H - h - 12); } else if (l > w + g + 8) { x = l - w - g; y = clamp((tr + b - h) / 2, 12, H - h - 12); } else { x = clamp(r - w - 14, 12, W - w - 12); y = H - h - 14; }
  k.style.transform = `translate(${x}px,${y}px)`; const tx = clamp(l + Math.min((r - l) * .62, 220), 8, W - 34), ty = clamp(tr + Math.min((b - tr) * .62, 120), 8, H - 34); t.style.transform = `translate(${tx}px,${ty}px)`;
}
document.addEventListener('click', e => { const b = e.target.closest?.('[data-cd]'); if (b) { e.preventDefault(); batDau(+b.dataset.cd); } });
