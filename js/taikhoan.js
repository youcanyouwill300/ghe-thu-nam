// Đăng nhập, tài khoản, bảng xếp hạng (chỉ trên web công khai).
import { $, $$, esc, fmt, toast, dialog, dayKey, addDays } from './util.js';
import { icon } from './icons.js';
import * as may from './dongbo.js';
import * as store from './store.js';
import * as kingdom from './kingdom.js';
import * as city from './cityui.js';

const LOI = { sai_mk: 'Tên đăng nhập hoặc mật khẩu chưa đúng.', da_co: 'Tên đăng nhập này đã có người dùng. Chọn tên khác.', sai_dang: 'Xem lại tên đăng nhập và tên hiển thị.', cho_chut: 'Sai quá nhiều lần. Chờ 15 phút rồi thử lại, hoặc nhờ quản trị viên đặt lại mật khẩu.', qua_tai: 'Kho đang bận hoặc hôm nay đã đủ người mới. Thử lại sau ít phút.', het_phien: 'Phiên đăng nhập đã hết. Đăng nhập lại giúp mình.', chan_luu: 'Trình duyệt này đang chặn việc lưu. Mở ở cửa sổ thường, không phải ẩn danh.', khong_duoc: 'Bạn không có quyền làm việc này.', sai_ma: 'Mã khôi phục không đúng, đã dùng rồi hoặc đã hết hạn.', sai_viec: 'Kho chưa cập nhật phần này. Thử lại sau.' };
export const loi = e => { if (!e?.code) console.error(e); return LOI[e?.code] || 'Chưa nối được với kho. Kiểm tra mạng rồi thử lại.'; };
const o = (id, nhan, them, goi = '') => `<label for="${id}">${nhan}<input id="${id}" ${them}>${goi ? `<small>${goi}</small>` : ''}</label>`;
const MK = 8;

// Thành phố mẫu để người mới thấy học rồi thì được gì
function mau(INDEX, n = 26) {
  const mon = ['sales', 'marketing', 'taxes', 'social'].map(s => INDEX.filter(l => l.subject === s)), ds = []; for (let i = 0; ds.length < n; i++) for (const m of mon) if (m[i] && ds.length < n) ds.push(m[i]);
  const t = dayKey(), ngay = []; for (let i = 0; i < n / 2; i++) ngay.push({ day: addDays(t, i - Math.ceil(n / 2) + 1), lessons: Object.fromEntries(ds.slice(i * 2, i * 2 + 2).map((l, j) => [l.id, { subject: l.subject, score: 62 + (i * 17 + j * 11) % 36, end: j + 1 }])), review: { n: 9 }, spar: i % 4 ? {} : { a: { score: 80 } }, missions: i % 3 ? {} : { a: { done: true } } });
  return kingdom.build(INDEX, t, ngay);
}

// Quên mật khẩu: tên đăng nhập, mã khôi phục, mật khẩu mới. Link lấy từ máy quản trị mở thẳng vào đây với mã điền sẵn
let kpSan = null;
export const nhanKp = (id, ma) => { kpSan = { id, ma }; };
export const coKp = () => !!kpSan;
const chia = m => m.replace(/(.{4})(?=.)/g, '$1-');
function quen(app, id, ve) {
  const s = kpSan, f = $('.vao-f', app);
  f.innerHTML = `<h2>Đặt mật khẩu mới</h2><p>${s ? 'Link này dùng được một lần. Chọn mật khẩu mới rồi vào học.' : 'Dùng mã khôi phục bạn đã cất khi còn đăng nhập. Mỗi mã dùng được một lần.'}</p>
    ${o('k-id', 'Tên đăng nhập', `type="text" name="username" autocomplete="username" autocapitalize="none" spellcheck="false" maxlength="24" value="${esc(s?.id || id)}"`)}
    ${o('k-ma', 'Mã khôi phục', `type="text" autocomplete="off" autocapitalize="none" spellcheck="false" maxlength="40" value="${esc(s ? chia(s.ma) : '')}"`)}
    ${o('k-mk', 'Mật khẩu mới', 'type="password" autocomplete="new-password"', `Từ ${MK} ký tự.`)}${o('k-mk2', 'Gõ lại mật khẩu mới', 'type="password" autocomplete="new-password"')}
    <p class="vao-loi" id="v-loi" role="alert" hidden></p><button class="main" type="submit">Đổi và đăng nhập</button><p class="vao-d"><button type="button" class="lnk" id="k-ve">Quay lại đăng nhập</button></p>
    <details><summary>Không có mã khôi phục?</summary><p>Người học: nhắn quản trị viên đặt lại giúp, mất một phút.</p><p>Quản trị viên: nhắn Claude trên máy có khoá quản trị câu "lấy link đặt lại mật khẩu quản trị". Link dùng một lần, hết hạn sau 30 phút.</p></details>`;
  const bao = (t, i) => { const e = $('#v-loi'); e.textContent = t; e.hidden = false; if (i) $(i).focus(); };
  $('#k-ve').onclick = () => { kpSan = null; ve(); }; $(s ? '#k-mk' : id ? '#k-ma' : '#k-id').focus();
  f.onsubmit = async ev => {
    ev.preventDefault(); const i = $('#k-id').value.trim().toLowerCase(), ma = $('#k-ma').value.toLowerCase().replace(/[^0-9a-f]/g, ''), mk = $('#k-mk').value, b = $('[type=submit]', f);
    if (!i) return bao('Bạn chưa gõ tên đăng nhập.', '#k-id'); if (ma.length !== 24) return bao('Mã khôi phục gồm 24 ký tự, chia thành sáu nhóm.', '#k-ma');
    if (mk.length < MK) return bao(`Mật khẩu cần từ ${MK} ký tự.`, '#k-mk'); if (mk !== $('#k-mk2').value) return bao('Hai lần gõ mật khẩu chưa giống nhau.', '#k-mk2');
    b.disabled = true; try { const r = await may.goi('khoiphuc', { id: i, ma, moi: await may.bamMk(i, mk) }); kpSan = null; store.nhanPhien(r, false); try { sessionStorage.setItem('ghe5:kp-het', '1'); } catch { /* bỏ qua */ } location.hash = 'tai-khoan'; location.reload(); } catch (e) { b.disabled = false; bao(loi(e)); }
  };
}

export function cua(app, INDEX) {
  const co = store.coSan(), het = store.state.hetPhien; let moi = false;
  const ve = () => {
    app.innerHTML = `<section class="vao"><div class="vao-c" data-city="vao" data-xa="104" aria-hidden="true"></div><div class="vao-l"><p class="vao-t">Ghế Thứ Năm</p><h1>Mỗi ngày mười lăm phút, một thành phố lớn dần</h1><p>Đàm phán, digital marketing, thuế Mỹ và California, giao tiếp. Học xong một bài thì dựng được một công trình.</p></div>
    <form class="vao-f" novalidate><h2>${moi ? 'Tạo tài khoản' : 'Đăng nhập'}</h2>${het ? '<p class="lim">Bạn đã bị đăng xuất trên máy này. Đăng nhập lại để học tiếp, bài đã làm vẫn được giữ.</p>' : ''}
      ${o('v-id', 'Tên đăng nhập', 'type="text" name="username" autocomplete="username" autocapitalize="none" spellcheck="false" maxlength="24" required', moi ? 'Từ 3 chữ cái không dấu hoặc số. Không cần email.' : '')}
      ${moi ? o('v-ten', 'Tên hiển thị', 'type="text" name="name" autocomplete="nickname" maxlength="40" required', 'Người khác thấy tên này trên bảng xếp hạng. Dùng biệt danh cũng được.') : ''}
      ${o('v-mk', 'Mật khẩu', `type="password" name="password" autocomplete="${moi ? 'new' : 'current'}-password" required`, moi ? `Từ ${MK} ký tự.` : '')}
      ${moi ? o('v-mk2', 'Gõ lại mật khẩu', 'type="password" name="password2" autocomplete="new-password" required') : ''}
      ${co ? `<label class="chon"><input type="checkbox" id="v-giu" checked><span>Đưa ${co} ngày đã học trên trình duyệt này vào tài khoản</span></label>` : ''}
      <p class="vao-loi" id="v-loi" role="alert" hidden></p><button class="main" type="submit">${moi ? 'Tạo và bắt đầu học' : 'Đăng nhập'}</button>
      <p class="vao-d">${moi ? 'Đã có tài khoản?' : 'Mới tới lần đầu?'} <button type="button" class="lnk" id="v-doi">${moi ? 'Đăng nhập' : 'Tạo tài khoản'}</button>${moi ? '' : ' <button type="button" class="lnk" id="v-quen">Quên mật khẩu</button>'}</p>
      <p class="note">${moi ? 'Người quản lý app xem được bài bạn học, điểm, giờ học, góp ý và thành phố. Mọi thứ bạn gõ được cất trong Google Sheet của người đó, nên đừng ghi bí mật hay thông tin của khách. Tài khoản không vào trong 90 ngày sẽ tự xoá.' : 'Có mã khôi phục hoặc là quản trị viên: bấm <b>Quên mật khẩu</b>. Không có mã thì nhắn người gửi link này để đặt lại.'}</p></form></section>`;
    const bao = (t, i) => { const e = $('#v-loi'); e.textContent = t; e.hidden = false; if (i) $(i).focus(); };
    $('#v-doi').onclick = () => { const id = $('#v-id').value; moi = !moi; ve(); $('#v-id').value = id; $('#v-id').focus(); };
    $('.vao-f').onsubmit = async ev => {
      ev.preventDefault(); const id = $('#v-id').value.trim().toLowerCase(), mk = $('#v-mk').value, b = $('[type=submit]', app), chu = b.textContent;
      if (!/^[a-z0-9][a-z0-9._-]{2,23}$/.test(id)) return bao('Tên đăng nhập gồm 3 đến 24 chữ cái không dấu, số, dấu chấm hoặc gạch.', '#v-id');
      if (moi && $('#v-ten').value.trim().length < 2) return bao('Cho mình một tên hiển thị từ 2 chữ.', '#v-ten');
      if (moi && mk.length < MK) return bao(`Mật khẩu cần từ ${MK} ký tự.`, '#v-mk');
      if (moi && mk !== $('#v-mk2').value) return bao('Hai lần gõ mật khẩu chưa giống nhau.', '#v-mk2');
      if (!mk) return bao('Bạn chưa gõ mật khẩu.', '#v-mk');
      b.disabled = true; b.textContent = moi ? 'Đang tạo' : 'Đang vào'; $('#v-loi').hidden = true;
      try {
        const kh = await may.bamMk(id, mk), r = await may.goi(moi ? 'dangky' : 'vao', { id, kh, ...(moi ? { ten: $('#v-ten').value.trim() } : {}) });
        store.nhanPhien(r, !!$('#v-giu')?.checked); location.hash = 'ban'; location.reload();
      } catch (e) { b.disabled = false; b.textContent = chu; bao(loi(e)); }
    };
    const q = $('#v-quen'); if (q) q.onclick = () => quen(app, $('#v-id').value.trim().toLowerCase(), ve); if (kpSan) quen(app, '', ve);
    if (getComputedStyle($('.vao-c')).display !== 'none') city.mount(app, mau(INDEX), { V: null });
  };
  ve();
}

// Mật khẩu tạm do quản trị viên đặt: phải đổi trước khi học tiếp
const formMk = (bat) => `<form class="form" id="f-mk" novalidate>${o('m-cu', bat ? 'Mật khẩu tạm vừa dùng' : 'Mật khẩu hiện tại', 'type="password" autocomplete="current-password"')}${o('m-moi', 'Mật khẩu mới', 'type="password" autocomplete="new-password"', `Từ ${MK} ký tự.`)}${o('m-moi2', 'Gõ lại mật khẩu mới', 'type="password" autocomplete="new-password"')}<p class="vao-loi" id="m-loi" role="alert" hidden></p><p class="row"><button class="main" type="submit">Đổi mật khẩu</button></p></form>`;
function noiMk(xong) {
  $('#f-mk').onsubmit = async ev => {
    ev.preventDefault(); const p = may.phien(), a = $('#m-cu').value, b = $('#m-moi').value, n = $('#f-mk [type=submit]'), bao = t => { const e = $('#m-loi'); e.textContent = t; e.hidden = false; };
    if (b.length < MK) return bao(`Mật khẩu mới cần từ ${MK} ký tự.`); if (b !== $('#m-moi2').value) return bao('Hai lần gõ mật khẩu mới chưa giống nhau.'); if (a === b) return bao('Mật khẩu mới phải khác mật khẩu cũ.');
    n.disabled = true;
    try { const r = await may.goi('doimk', { kh: await may.bamMk(p.id, a), moi: await may.bamMk(p.id, b) }); may.capNhat(r.toi); toast('Đã đổi mật khẩu. Các máy khác phải đăng nhập lại.'); xong(); }
    catch (e) { n.disabled = false; bao(e.code === 'sai_mk' ? 'Mật khẩu hiện tại chưa đúng.' : loi(e)); }
  };
}
export function batDoi(app, xong) { app.innerHTML = `<section class="wrap top hep"><h1>Đặt mật khẩu của riêng bạn</h1><p>Quản trị viên vừa đặt cho bạn một mật khẩu tạm. Đổi sang mật khẩu chỉ mình bạn biết rồi học tiếp.</p>${formMk(true)}</section>`; noiMk(xong); }

export function taiKhoan(app) {
  const p = may.phien(), b = store.dongBo();
  app.innerHTML = `<section class="wrap top hep"><h1>Tài khoản</h1><p>Bạn đang vào bằng <b>${esc(p.id)}</b>. ${b.cho ? `${b.cho} mục đang chờ gửi lên kho.` : 'Tiến độ đã lên kho, đăng nhập ở máy nào cũng học tiếp đúng chỗ.'}</p>
    <h2>Hồ sơ</h2><form class="form" id="f-hs">${o('h-ten', 'Tên hiển thị', `type="text" maxlength="40" value="${esc(p.ten)}"`)}<label class="chon"><input type="checkbox" id="h-an" ${p.an ? 'checked' : ''}><span>Không hiện tôi trên bảng xếp hạng</span></label><p class="row"><button class="main" type="submit">Lưu hồ sơ</button></p></form>
    <h2>Mật khẩu</h2>${formMk()}
    <h2 id="kp">Mã khôi phục</h2><p>${p.kp ? 'Bạn đang có một mã còn dùng được. Tạo mã mới thì mã cũ hết tác dụng.' : 'Quên mật khẩu thì dùng mã này để tự đặt lại ngay ở trang đăng nhập. Tạo một mã rồi cất ở chỗ riêng, như trình quản lý mật khẩu.'}</p><form class="form" id="f-kp" novalidate>${o('kp-mk', 'Mật khẩu hiện tại', 'type="password" autocomplete="current-password"')}<p class="vao-loi" id="kp-l" role="alert" hidden></p><p class="row"><button class="ghost" type="submit">${p.kp ? 'Tạo mã khác' : 'Tạo mã khôi phục'}</button></p></form>
    <h2>Đăng xuất</h2><p>Dữ liệu học được dọn khỏi trình duyệt này, bản trên kho vẫn còn. Nên làm khi dùng chung máy.</p><p class="row"><button class="ghost" id="ra">Đăng xuất</button></p>
    <p class="lim">Người quản lý app xem được bài bạn học, điểm, giờ học, góp ý và thành phố. Tài khoản không vào trong 90 ngày sẽ tự xoá cùng tiến độ.</p></section>`;
  $('#f-hs').onsubmit = async ev => { ev.preventDefault(); const n = $('#f-hs [type=submit]'); n.disabled = true; try { const r = await may.goi('hoso', { ten: $('#h-ten').value.trim(), an: $('#h-an').checked ? 1 : 0 }); may.capNhat(r.toi); $('#h-ten').value = r.toi.ten; toast('Đã lưu hồ sơ.'); } catch (e) { toast(loi(e)); } n.disabled = false; };
  noiMk(() => taiKhoan(app));
  $('#f-kp').onsubmit = async ev => {
    ev.preventDefault(); const b = $('#f-kp [type=submit]'), v = $('#kp-mk').value, bao = t => { const e = $('#kp-l'); e.textContent = t; e.hidden = false; }; if (!v) return bao('Gõ mật khẩu hiện tại để xác nhận là bạn.'); b.disabled = true;
    try { const r = await may.goi('taoma', { kh: await may.bamMk(p.id, v) }), m = chia(r.ma); may.capNhat(r.toi); dialog(`<h2>Mã khôi phục của bạn</h2><p>Cất ngay vào chỗ riêng. Đóng khung này là không xem lại được, và mã chỉ dùng được một lần.</p><p class="mahoc">${m}</p><p class="row"><button class="main" id="kp-c">Chép</button><button class="ghost" id="kp-x">Đã cất, đóng</button></p>`, (d, dong) => { d.dataset.hard = 1; $('#kp-c', d).onclick = () => navigator.clipboard.writeText(m).then(() => toast('Đã chép.'), () => toast('Trình duyệt không cho chép.')); $('#kp-x', d).onclick = () => { dong(); taiKhoan(app); }; }); }
    catch (e) { b.disabled = false; bao(e.code === 'sai_mk' ? 'Mật khẩu hiện tại chưa đúng.' : loi(e)); }
  };
  try { if (sessionStorage.getItem('ghe5:kp-het')) { sessionStorage.removeItem('ghe5:kp-het'); toast('Đã đổi mật khẩu. Mã vừa dùng đã hết, nên tạo mã mới.'); $('#kp').scrollIntoView({ block: 'center' }); } } catch { /* bỏ qua */ }
  const ra = async luon => { $('#ra').disabled = true; const n = await store.dangXuat(luon); if (!n) { location.hash = 'ban'; return location.reload(); } $('#ra').disabled = false; dialog(`<h2>Còn ${n} mục chưa lên kho</h2><p>Mạng hoặc kho đang trục trặc. Đăng xuất lúc này thì các mục đó chờ trên máy này tới khi bạn đăng nhập lại.</p><p class="row"><button class="main" data-x="">Để tôi thử lại sau</button><button class="ghost" data-x="1">Vẫn đăng xuất</button></p>`, (d, dong) => $$('[data-x]', d).forEach(x => (x.onclick = () => { dong(); if (x.dataset.x) ra(true); }))); };
  $('#ra').onclick = () => ra();
}

/* ---------- xếp hạng ---------- */
const BANG = [['d7', 'Tuần này', x => x.d7, 'Điểm 7 ngày'], ['d30', '30 ngày', x => x.d30, 'Điểm 30 ngày'], ['cc', 'Chuyên cần', x => x.n30 * 100 + x.chuoi, 'Ngày học'], ['diem', 'Từ đầu', x => x.diem, 'Tổng điểm']];
let bang = 'd7';
export async function xepHang(app, con) {
  app.innerHTML = '<section class="wrap top"><h1>Xếp hạng</h1><p class="wait">Đang lấy bảng mới nhất</p></section>';
  let r; try { await store.flush().catch(() => {}); r = await may.goi('hang'); } catch (e) { if (con()) app.innerHTML = `<section class="wrap top"><h1>Xếp hạng</h1><p>${loi(e)}</p><p><button class="main" id="lai">Thử lại</button></p></section>`, $('#lai').onclick = () => xepHang(app, con); return; }
  if (!con()) return;
  const ve = () => {
    const B = BANG.find(b => b[0] === bang), v = B[2], ds = r.ds.filter(x => v(x) > 0).sort((a, b) => v(b) - v(a) || b.diem - a.diem), hang = ds.map((x, i) => i), t = r.toi; ds.forEach((x, i) => { hang[i] = i && v(ds[i - 1]) === v(x) ? hang[i - 1] : i + 1; });
    const m = ds.findIndex(x => x.k === t.k), tren = m > 0 ? ds.slice(0, m).reverse().find(x => v(x) > v(ds[m])) : null, so = x => (bang === 'cc' ? `${x.n30}/30` : fmt(v(x)));
    app.innerHTML = `<section class="wrap top hang"><h1>Xếp hạng</h1><div class="hang-t"><p class="hang-m"><b>${m < 0 ? '–' : hang[m]}</b><span>${r.an ? 'Bạn đang ẩn khỏi bảng. Đổi ở <a href="#tai-khoan">Tài khoản</a>.' : m < 0 ? 'Bạn chưa có điểm ở bảng này. Học một bài là có tên.' : m === 0 || !tren ? `Bạn đang dẫn đầu ${ds.length} người.` : bang === 'cc' ? `Trên bạn là ${esc(tren.ten)}, đã học ${tren.n30} ngày.` : `Còn ${fmt(v(tren) - v(ds[m]) + 1)} điểm là vượt ${esc(tren.ten)}.`}</span></p><dl><div><dt>7 ngày</dt><dd>${fmt(t.d7)}</dd></div><div><dt>Tổng điểm</dt><dd>${fmt(t.diem)}</dd></div><div><dt>Ngày liền</dt><dd>${t.chuoi}</dd></div><div><dt>Điểm bài trung bình</dt><dd>${t.so ? t.tb : '–'}</dd></div></dl></div>
      <div class="tabs" role="tablist">${BANG.map(b => `<a href="#xep-hang" role="tab" data-g="${b[0]}" ${b[0] === bang ? 'aria-current="true" aria-selected="true"' : ''}>${b[1]}</a>`).join('')}</div>
      ${ds.length ? `<div class="scroll"><table class="hg-b"><thead><tr><th>Hạng</th><th>Người học</th><th class="so1">${B[3]}</th><th class="so1">Ngày liền</th><th class="so1">Bài</th><th class="so1">Mái vàng</th></tr></thead><tbody>${ds.slice(0, 100).map((x, i) => `<tr class="${x.k === t.k ? 'toi' : ''}"><td><b>${hang[i]}</b></td><td><b>${esc(x.ten)}</b><small>${kingdom.bac(x.so).ten}</small></td><td class="so1"><b>${so(x)}</b></td><td class="so1">${x.chuoi}</td><td class="so1">${x.so}</td><td class="so1">${x.vang}</td></tr>`).join('')}</tbody></table></div>` : '<p>Chưa ai có điểm ở bảng này.</p>'}
      <details><summary>Điểm tính thế nào</summary><ul><li>Mỗi bài được đúng số điểm bạn đạt. Luyện lại thì chỉ cộng phần cao hơn lần trước.</li><li>Mỗi thẻ ôn 1 điểm, tối đa 60 một ngày. Mỗi ván đấu tập được nửa số điểm của ván, tối đa ba ván một ngày.</li><li>Kể lại một việc ngoài đời 20 điểm. Làm một đề mới 10 điểm, tối đa ba đề một ngày.</li><li>Bảng chuyên cần xếp theo số ngày có học trong 30 ngày, rồi tới số ngày liền.</li></ul></details></section>`;
    $$('[data-g]', app).forEach(a => (a.onclick = e => { e.preventDefault(); bang = a.dataset.g; ve(); }));
  };
  ve();
}
