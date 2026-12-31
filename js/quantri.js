// Trang quản trị: ai đang vào, lần cuối vào, đã làm gì, thành phố tới đâu, đặt lại mật khẩu.
import { $, $$, esc, fmt, toast, dialog, viDate, dayKey, addDays, pad } from './util.js';
import { icon } from './icons.js';
import * as may from './dongbo.js';
import * as kingdom from './kingdom.js';
import * as city from './cityui.js';
import { loi } from './taikhoan.js';

const gio = t => { const d = new Date(t); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; };
const luc = t => (t ? `${gio(t)}, ${viDate(dayKey(new Date(t))).replace(/^.*?, /, '')}/${new Date(t).getFullYear()}` : 'chưa có');
const cach = (t, n) => { const s = Math.max(0, (n - t) / 1000); return !t ? 'chưa vào' : s < 90 ? 'vừa xong' : s < 5400 ? `${Math.round(s / 60)} phút trước` : s < 129600 ? `${Math.round(s / 3600)} giờ trước` : `${Math.round(s / 86400)} ngày trước`; };
const ten = v => v.charAt(0).toUpperCase() + v.slice(1);
const mo = '<em class="dang">Đang mở app</em>';
const COT = [['ten', 'Người học', u => u.ten.toLowerCase()], ['vao', 'Đăng nhập cuối', u => -u.vao], ['thay', 'Hoạt động cuối', u => (u.mo ? -Infinity : -u.thay)], ['so', 'Bài', u => -u.so], ['diem', 'Điểm', u => -u.diem], ['n30', 'Ngày học / 30', u => -u.n30], ['con', 'Tự xoá sau', u => u.con ?? 999]];
let xep = 'thay', loc = '', tab = 'nguoi', hen = 0;
const hong = (app, e, lai) => { app.innerHTML = `<section class="wrap top"><h1>Quản trị</h1><p>${loi(e)}</p><p><button class="main" id="lai">Thử lại</button></p></section>`; $('#lai').onclick = lai; };
export const dung = () => clearInterval(hen);

export async function danhSach(app, con) {
  dung(); app.innerHTML = '<section class="wrap top qt"><h1>Quản trị</h1><p class="wait">Đang lấy danh sách</p></section>';
  let r; const lay = async () => { r = await may.goi('qt-ds'); };
  try { await lay(); } catch (e) { return con() && hong(app, e, () => danhSach(app, con)); } if (!con()) return;
  const than = () => {
    if (tab === 'log') return r.log.length ? `<div class="scroll"><table><thead><tr><th>Lúc</th><th>Tài khoản</th><th>Việc</th><th>Máy</th></tr></thead><tbody>${r.log.map(l => `<tr><td>${luc(l.luc)}</td><td>${r.ds.some(u => u.id === l.id) ? `<a href="#quan-tri-${esc(l.id)}">${esc(l.id)}</a>` : esc(l.id)}</td><td>${esc(ten(l.viec))}</td><td>${esc(l.may) || '–'}</td></tr>`).join('')}</tbody></table></div>` : '<p>Chưa có lượt nào.</p>';
    const f = COT.find(c => c[0] === xep)[2], q = loc.toLowerCase(), ds = r.ds.filter(u => !q || u.ten.toLowerCase().includes(q) || u.id.includes(q)).sort((a, b) => { const x = f(a), y = f(b); return x < y ? -1 : x > y ? 1 : 0; });
    return ds.length ? `<div class="scroll"><table class="qt-b"><thead><tr>${COT.map(c => `<th ${c[0] === xep ? 'aria-sort="ascending"' : ''} class="${['so', 'diem', 'n30'].includes(c[0]) ? 'so1' : ''}"><button data-x="${c[0]}">${c[1]}</button></th>`).join('')}</tr></thead><tbody>${ds.map(u => `<tr data-u="${esc(u.id)}"><td><a href="#quan-tri-${esc(u.id)}">${esc(u.ten)}</a><small>${esc(u.id)}${u.vai === 'admin' ? ', quản trị' : ''}${u.doi ? ', chờ đổi mật khẩu' : ''}</small></td><td>${cach(u.vao, r.gio)}<small>${luc(u.vao)}</small></td><td>${u.mo ? mo : cach(u.thay, r.gio)}</td><td class="so1">${u.so}<small>${kingdom.bac(u.so).ten}</small></td><td class="so1">${fmt(u.diem)}</td><td class="so1">${u.n30}</td><td>${u.con == null ? 'không xoá' : `<span class="${u.con <= 14 ? 'neg' : ''}">${u.con} ngày</span>`}</td></tr>`).join('')}</tbody></table></div>` : '<p>Không có ai khớp.</p>';
  };
  const noi = () => {
    $('#qt-t').innerHTML = than();
    $$('[data-x]', app).forEach(b => (b.onclick = () => { xep = b.dataset.x; noi(); }));
    $$('[data-u]', app).forEach(t => (t.onclick = e => { if (!e.target.closest('a')) location.hash = 'quan-tri-' + t.dataset.u; }));
  };
  const so = () => { const h = r.gio - 7 * 864e5; $('#qt-s').innerHTML = [['Tài khoản', r.ds.length], ['Đang mở app', r.ds.filter(u => u.mo).length], ['Có học trong 7 ngày', r.ds.filter(u => u.n7 > 0).length], ['Mới tạo trong 7 ngày', r.ds.filter(u => u.tao > h).length], ['Sắp tự xoá (14 ngày)', r.ds.filter(u => u.con != null && u.con <= 14).length]].map(([t, n]) => `<div><dt>${t}</dt><dd>${n}</dd></div>`).join(''); $('#qt-g').textContent = `Cập nhật lúc ${gio(r.gio)}, tự làm mới mỗi phút`; };
  app.innerHTML = `<section class="wrap top qt"><h1>Quản trị</h1><dl class="data" id="qt-s"></dl><div class="tabs" role="tablist"><a href="#quan-tri" data-t="nguoi">Người học</a><a href="#quan-tri" data-t="log">Nhật ký đăng nhập</a></div><div class="qt-h"><input type="text" id="qt-q" placeholder="Tìm theo tên" aria-label="Tìm người học" value="${esc(loc)}"><button class="ghost" id="qt-m">Làm mới</button><small id="qt-g"></small></div><div id="qt-t"></div><p class="note">Đang mở app: có tín hiệu trong 5 phút gần nhất. Tài khoản tự xoá sau ${r.xoaSau} ngày kể từ lần cuối đăng nhập hoặc mở app, cùng toàn bộ tiến độ. Tài khoản quản trị không bị xoá.</p></section>`;
  const tb = () => { $$('[data-t]', app).forEach(a => (a.dataset.t === tab ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'))); $('#qt-q').hidden = tab === 'log'; };
  $$('[data-t]', app).forEach(a => (a.onclick = e => { e.preventDefault(); tab = a.dataset.t; tb(); noi(); }));
  $('#qt-q').oninput = e => { loc = e.target.value; noi(); };
  const moi = async b => { if (b) b.disabled = true; try { await lay(); if (con()) { so(); noi(); } } catch (e) { if (b) toast(loi(e)); } if (b) b.disabled = false; };
  $('#qt-m').onclick = e => moi(e.currentTarget); so(); tb(); noi();
  hen = setInterval(() => { if (!con()) return dung(); if (!document.hidden) moi(); }, 60000);
}

// Giờ nằm sẵn trong mã của mỗi mục (uid = thời điểm ở hệ 36 + 4 ký tự)
const gioMa = i => { const t = parseInt(String(i).slice(0, -4), 36); return t > 16e11 && t < 4e12 ? t : 0; };
function viecNgay(d, bai) {
  const l = [];
  for (const [i, x] of Object.entries(d.lessons)) l.push([x.end, 'hoc', `${x.redo ? 'Luyện lại' : 'Học'} <b>${esc(bai(i))}</b>`, `${x.score} điểm${x.mins ? `, ${x.mins} phút` : ''}`, x.phan]);
  for (const [i, x] of Object.entries(d.spar)) l.push([gioMa(i), 'dau', `Đấu tập <b>${esc(x.title)}</b>`, `${x.score} điểm`]);
  for (const [i, x] of Object.entries(d.remix)) l.push([gioMa(i), 'on', `Làm đề mới của <b>${esc(bai(x.lesson))}</b>`, x.score == null ? '' : `${x.score} điểm`]);
  if (d.review?.n) l.push([0, 'nho', `Ôn <b>${d.review.n} thẻ</b>`, `nhớ ngay ${d.review.ok}`]);
  for (const [i, x] of Object.entries(d.missions)) if (x.done) l.push([0, 'viec', `${x.skip ? 'Bỏ qua' : 'Kể lại'} việc ngoài đời của <b>${esc(bai(x.lesson || i))}</b>`, '']);
  if (d.hoi) l.push([0, 'tim', `Hỏi giáo sư <b>${d.hoi} câu</b>`, '']);
  for (const g of d.gopY) l.push([0, 'tin', `${g.sai ? 'Báo sai' : 'Góp ý'} ở <b>${esc(bai(g.lesson))}</b>${g.text ? `<q>${esc(g.text)}</q>` : ''}`, '']);
  return l.sort((a, b) => b[0] - a[0]);
}

export async function hoSo(app, id, INDEX, con) {
  dung(); app.innerHTML = '<section class="wrap top qt"><p><a href="#quan-tri">Quản trị</a></p><p class="wait">Đang mở hồ sơ</p></section>';
  let r; try { r = await may.goi('qt-xem', { nguoi: id }); } catch (e) { return con() && hong(app, e.code === 'khong_co' ? { code: 'khong_co' } : e, () => hoSo(app, id, INDEX, con)); } if (!con()) return;
  const u = r.nguoi, ngay = r.ngay.sort((a, b) => (a.day < b.day ? -1 : 1)), K = kingdom.build(INDEX, dayKey(), ngay), B = kingdom.BAC, ten1 = Object.fromEntries(INDEX.map(l => [l.id, l.title])), bai = i => ten1[i] || i || 'một bài', toi1 = may.phien()?.id === u.id;
  const ds = ngay.slice().reverse().map(d => [d, viecNgay(d, bai)]).filter(x => x[1].length), phut = ngay.reduce((a, d) => a + Object.values(d.lessons).reduce((s, l) => s + (l.mins || 0), 0), 0), t = dayKey();
  const nhiet = Array.from({ length: 84 }, (_, i) => { const k = addDays(t, i - 83), d = ngay.find(x => x.day === k), n = d ? viecNgay(d, bai).length : 0; return `<i class="l${Math.min(4, n)}" title="${viDate(k)}: ${n} việc"></i>`; }).join('');
  app.innerHTML = `<section class="wrap top qt"><p><a href="#quan-tri">Quản trị</a></p><header class="qt-d"><div><h1>${esc(u.ten)}</h1><p>${esc(u.id)}${u.vai === 'admin' ? ', quản trị viên' : ''}. ${u.mo ? mo : `Hoạt động cuối ${cach(u.thay, r.gio)}`}.</p></div>${toi1 ? '<a class="btn alt" href="#tai-khoan">Đổi mật khẩu của tôi</a>' : '<button class="main" id="qt-mk">Đặt lại mật khẩu</button>'}</header>
    <dl class="data"><div><dt>Đăng nhập cuối</dt><dd>${cach(u.vao, r.gio)}</dd></div><div><dt>Tạo tài khoản</dt><dd>${luc(u.tao).split(', ')[1]}</dd></div><div><dt>Tổng điểm</dt><dd>${fmt(u.diem)}</dd></div><div><dt>Điểm bài trung bình</dt><dd>${u.so ? u.tb : '–'}</dd></div><div><dt>Ngày có học</dt><dd>${u.nh}</dd></div><div><dt>Ngày liền</dt><dd>${u.chuoi}</dd></div><div><dt>Giờ học bài</dt><dd>${fmt(phut / 60, 1)}</dd></div><div><dt>Tự xoá sau</dt><dd>${u.con == null ? 'không xoá' : u.con + ' ngày'}</dd></div></dl>
    <h2>Thành phố: ${esc(K.bac.ten)}</h2><ol class="qt-g">${B.map((b, i) => `<li class="${i < K.bac.i ? 'qua1' : i === K.bac.i ? 'nay' : ''}"><b>${b[1]}</b><small>${b[0]} bài</small></li>`).join('')}</ol>
    <div class="qt-c" data-city="nho" data-xa="${Math.round(Math.max(84, 64 + K.so * 1.9))}"></div>
    <p>${fmt(K.dan)} cư dân, ${K.so} công trình, ${K.nha.filter(b => kingdom.cap(b.best) === 3).length} mái vàng, ${K.the} cây từ thẻ ôn, ${K.tuong} tượng.${K.bac.sau ? ` Còn ${K.bac.sau.con} bài nữa lên ${K.bac.sau.ten}.` : ''}${K.cho.length ? ` Đang có ${K.cho.length} sự cố chờ xử lý vì vắng ${K.nghi} ngày.` : ''}</p>
    ${K.so ? `<details><summary>Các công trình đã dựng</summary>${Object.keys(kingdom.QUAN).map(s => { const l = K.nha.filter(b => b.s === s); return l.length ? `<h3 class="${s}">${kingdom.QUAN[s]}, ${l.length}/${INDEX.filter(x => x.subject === s).length} bài</h3><ul>${l.map(b => `<li>${esc(b.ten)}: ${city.CAP[kingdom.cap(b.best)].toLowerCase()}, ${b.best} điểm, dựng ${viDate(b.day).toLowerCase()}</li>`).join('')}</ul>` : ''; }).join('')}</details>` : ''}
    <h2>Đã làm gì</h2><div class="heat" role="img" aria-label="Mức học 12 tuần gần nhất">${nhiet}</div>
    ${ds.length ? `<div class="qt-n">${ds.map(([d, l], i) => `<details ${i < 3 ? 'open' : ''}><summary>${viDate(d.day)}<small>${l.length} việc</small></summary><ul>${l.map(([g, ic, h, p, phan]) => `<li>${icon(ic)}<div>${h}${phan?.length ? `<details><summary>Điểm từng phần</summary><ul>${phan.map(q => `<li>${esc(q.t)}: ${q.d == null ? 'làm thử, không chấm' : +q.d + ' điểm'}</li>`).join('')}</ul></details>` : ''}</div><span>${p}</span><time>${g ? gio(g) : ''}</time></li>`).join('')}</ul></details>`).join('')}</div>` : '<p>Chưa học bài nào.</p>'}
    <h2>Lượt đăng nhập</h2><div class="scroll"><table><thead><tr><th>Lúc</th><th>Việc</th><th>Máy</th></tr></thead><tbody>${r.log.map(l => `<tr><td>${luc(l.luc)}</td><td>${esc(ten(l.viec))}</td><td>${esc(l.may) || '–'}</td></tr>`).join('')}</tbody></table></div>
    <p class="note">Trang này không hiện ghi chú, câu trả lời hay câu hỏi AI của người học.</p></section>`;
  city.mount(app, K);
  const n = $('#qt-mk'); if (n) n.onclick = () => dialog(`<h2>Đặt lại mật khẩu cho ${esc(u.ten)}?</h2><p>Mọi máy của người này bị đăng xuất. Bạn gửi cho họ mật khẩu tạm, họ phải tự đặt mật khẩu mới khi vào lại. Tiến độ không đổi.</p><label for="mk-t">Mật khẩu tạm<input type="text" id="mk-t" autocomplete="off" spellcheck="false" value="${tam()}"></label><p class="vao-loi" id="mk-l" role="alert" hidden></p><p class="row"><button class="main" id="mk-d">Đặt lại</button><button class="ghost" id="mk-h">Thôi</button></p>`, (d, dong) => {
    $('#mk-h', d).onclick = dong;
    $('#mk-d', d).onclick = async e => {
      const b = e.currentTarget, m = $('#mk-t', d).value.trim(), bao = x => { const l = $('#mk-l', d); l.textContent = x; l.hidden = false; }; if (m.length < 8) return bao('Mật khẩu cần từ 8 ký tự.'); b.disabled = true;
      try { await may.goi('qt-mk', { nguoi: u.id, moi: await may.bamMk(u.id, m) }); d.innerHTML = `<h2>Đã đặt lại</h2><p>Gửi cho ${esc(u.ten)}. Đóng khung này là không xem lại được.</p><p>Tên đăng nhập <b>${esc(u.id)}</b></p><p class="mahoc">${esc(m)}</p><p class="row"><button class="main" id="mk-c">Chép</button><button class="ghost" id="mk-x">Đóng</button></p>`; $('#mk-c', d).onclick = () => navigator.clipboard.writeText(`Tên đăng nhập: ${u.id}\nMật khẩu tạm: ${m}`).then(() => toast('Đã chép.'), () => toast('Trình duyệt không cho chép.')); $('#mk-x', d).onclick = () => { dong(); if (con()) hoSo(app, id, INDEX, con); }; }
      catch (x) { b.disabled = false; bao(loi(x)); }
    };
  });
}
const tam = () => { const C = 'abcdefghjkmnpqrstuvwxyz23456789', o = []; while (o.length < 12) for (const b of crypto.getRandomValues(new Uint8Array(20))) if (b < 248 && o.length < 12) o.push(C[b % 31]); return o.join('').replace(/(.{4})(?=.)/g, '$1-'); };
