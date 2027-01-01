// Đăng nhập, tài khoản, bảng xếp hạng (chỉ trên web công khai).
import { $, $$, esc, fmt, toast, dialog, dayKey, addDays } from './util.js';
import { icon } from './icons.js';
import * as may from './dongbo.js';
import * as store from './store.js';
import * as kingdom from './kingdom.js';
import * as city from './cityui.js';
import { ngu } from './ui.js';

const LOI = { sai_mk: 'Wrong username or password.', da_co: 'That username is taken. Choose another.', sai_dang: 'Check your username and display name.', cho_chut: 'Too many failed attempts. Wait 15 minutes and try again, or ask the administrator to reset your password.', qua_tai: 'The server is busy, or today\'s limit for new accounts has been reached. Try again in a few minutes.', het_phien: 'Your session has ended. Please sign in again.', chan_luu: 'This browser is blocking storage. Open the page in a normal window, not a private one.', khong_duoc: 'You don\'t have permission to do this.' };
export const loi = e => { if (!e?.code) console.error(e); return LOI[e?.code] || 'Can\'t reach the server. Check your connection and try again.'; };
const o = (id, nhan, them, goi = '') => `<label for="${id}">${nhan}<input id="${id}" ${them}>${goi ? `<small>${goi}</small>` : ''}</label>`;
const MK = 8;

// Thành phố mẫu để người mới thấy học rồi thì được gì
function mau(INDEX, n = 26) {
  const mon = ['sales', 'marketing', 'taxes', 'social'].map(s => INDEX.filter(l => l.subject === s)), ds = []; for (let i = 0; ds.length < n; i++) for (const m of mon) if (m[i] && ds.length < n) ds.push(m[i]);
  const t = dayKey(), ngay = []; for (let i = 0; i < n / 2; i++) ngay.push({ day: addDays(t, i - Math.ceil(n / 2) + 1), lessons: Object.fromEntries(ds.slice(i * 2, i * 2 + 2).map((l, j) => [l.id, { subject: l.subject, score: 62 + (i * 17 + j * 11) % 36, end: j + 1 }])), review: { n: 9 }, spar: i % 4 ? {} : { a: { score: 80 } }, missions: i % 3 ? {} : { a: { done: true } } });
  return kingdom.build(INDEX, t, ngay);
}

export function cua(app, INDEX) {
  const co = store.coSan(), het = store.state.hetPhien; let moi = false;
  const ve = () => {
    app.innerHTML = `<section class="vao"><div class="vao-c" data-city="vao" data-xa="104" aria-hidden="true"></div><div class="vao-l"><p class="vao-t">The Fifth Seat${ngu()}</p><h1>Fifteen minutes a day, a city that keeps growing</h1><p>Negotiation, digital marketing, US and California taxes, conversation. Every lesson you finish puts up a building.</p></div>
    <form class="vao-f" novalidate><h2>${moi ? 'Create account' : 'Sign in'}</h2>${het ? '<p class="lim">You were signed out on this device. Sign in again to continue. Your work here has been kept.</p>' : ''}
      ${o('v-id', 'Username', 'type="text" name="username" autocomplete="username" autocapitalize="none" spellcheck="false" maxlength="24" required', moi ? 'At least 3 letters or numbers, no accents. No email needed.' : '')}
      ${moi ? o('v-ten', 'Display name', 'type="text" name="name" autocomplete="nickname" maxlength="40" required', 'Others see this name on the leaderboard. A nickname is fine.') : ''}
      ${o('v-mk', 'Password', `type="password" name="password" autocomplete="${moi ? 'new' : 'current'}-password" required`, moi ? `At least ${MK} characters.` : '')}
      ${moi ? o('v-mk2', 'Type the password again', 'type="password" name="password2" autocomplete="new-password" required') : ''}
      ${co ? `<label class="chon"><input type="checkbox" id="v-giu" checked><span>Move ${(n => (+n === 1 ? "the # day" : "the # days").replace('#', n))(co)} studied in this browser into the account</span></label>` : ''}
      <p class="vao-loi" id="v-loi" role="alert" hidden></p><button class="main" type="submit">${moi ? 'Create and start learning' : 'Sign in'}</button>
      <p class="vao-d">${moi ? 'Already have an account?' : 'First time here?'} <button type="button" class="lnk" id="v-doi">${moi ? 'Sign in' : 'Create account'}</button></p>
      <p class="note">${moi ? 'The person who runs this app can see your lessons, scores, study time, feedback and city. Everything you type is stored in that person\'s Google Sheet, so don\'t write secrets or client information. Accounts unused for 90 days are deleted automatically.' : 'Forgot your password? Message the person who sent you this link to reset it.'}</p></form></section>`;
    const bao = (t, i) => { const e = $('#v-loi'); e.textContent = t; e.hidden = false; if (i) $(i).focus(); };
    $('#v-doi').onclick = () => { const id = $('#v-id').value; moi = !moi; ve(); $('#v-id').value = id; $('#v-id').focus(); };
    $('.vao-f').onsubmit = async ev => {
      ev.preventDefault(); const id = $('#v-id').value.trim().toLowerCase(), mk = $('#v-mk').value, b = $('[type=submit]', app), chu = b.textContent;
      if (!/^[a-z0-9][a-z0-9._-]{2,23}$/.test(id)) return bao('A username has 3 to 24 letters without accents, numbers, periods or dashes.', '#v-id');
      if (moi && $('#v-ten').value.trim().length < 2) return bao('Please choose a display name of at least 2 characters.', '#v-ten');
      if (moi && mk.length < MK) return bao(`The password needs at least ${MK} characters.`, '#v-mk');
      if (moi && mk !== $('#v-mk2').value) return bao('The two passwords don\'t match.', '#v-mk2');
      if (!mk) return bao('You haven\'t typed a password.', '#v-mk');
      b.disabled = true; b.textContent = moi ? 'Creating' : 'Signing in'; $('#v-loi').hidden = true;
      try {
        const kh = await may.bamMk(id, mk), r = await may.goi(moi ? 'dangky' : 'vao', { id, kh, ...(moi ? { ten: $('#v-ten').value.trim() } : {}) });
        store.nhanPhien(r, !!$('#v-giu')?.checked); location.hash = 'ban'; location.reload();
      } catch (e) { b.disabled = false; b.textContent = chu; bao(loi(e)); }
    };
    if (getComputedStyle($('.vao-c')).display !== 'none') city.mount(app, mau(INDEX));
  };
  ve();
}

// Mật khẩu tạm do quản trị viên đặt: phải đổi trước khi học tiếp
const formMk = (bat) => `<form class="form" id="f-mk" novalidate>${o('m-cu', bat ? 'The temporary password you just used' : 'Current password', 'type="password" autocomplete="current-password"')}${o('m-moi', 'New password', 'type="password" autocomplete="new-password"', `At least ${MK} characters.`)}${o('m-moi2', 'Type the new password again', 'type="password" autocomplete="new-password"')}<p class="vao-loi" id="m-loi" role="alert" hidden></p><p class="row"><button class="main" type="submit">Change password</button></p></form>`;
function noiMk(xong) {
  $('#f-mk').onsubmit = async ev => {
    ev.preventDefault(); const p = may.phien(), a = $('#m-cu').value, b = $('#m-moi').value, n = $('#f-mk [type=submit]'), bao = t => { const e = $('#m-loi'); e.textContent = t; e.hidden = false; };
    if (b.length < MK) return bao(`The new password needs at least ${MK} characters.`); if (b !== $('#m-moi2').value) return bao('The two new passwords don\'t match.'); if (a === b) return bao('The new password must be different from the old one.');
    n.disabled = true;
    try { const r = await may.goi('doimk', { kh: await may.bamMk(p.id, a), moi: await may.bamMk(p.id, b) }); may.capNhat(r.toi); toast('Password changed. Other devices will have to sign in again.'); xong(); }
    catch (e) { n.disabled = false; bao(e.code === 'sai_mk' ? 'The current password isn\'t right.' : loi(e)); }
  };
}
export function batDoi(app, xong) { app.innerHTML = `<section class="wrap top hep"><h1>Set your own password</h1><p>The administrator just gave you a temporary password. Change it to one only you know, then carry on.</p>${formMk(true)}</section>`; noiMk(xong); }

export function taiKhoan(app) {
  const p = may.phien(), b = store.dongBo();
  app.innerHTML = `<section class="wrap top hep"><h1>Account</h1><p>You're signed in as <b>${esc(p.id)}</b>. ${b.cho ? `${(n => (+n === 1 ? "# item" : "# items").replace('#', n))(b.cho)} waiting to be sent to the server.` : 'Your progress is on the server. Sign in on any device and pick up where you left off.'}</p>
    <h2>Profile</h2><form class="form" id="f-hs">${o('h-ten', 'Display name', `type="text" maxlength="40" value="${esc(p.ten)}"`)}<label class="chon"><input type="checkbox" id="h-an" ${p.an ? 'checked' : ''}><span>Don't show me on the leaderboard</span></label><p class="row"><button class="main" type="submit">Save profile</button></p></form>
    <h2>Password</h2>${formMk()}
    <h2>Sign out</h2><p>Your study data is cleared from this browser and stays on the server. Do this on a shared device.</p><p class="row"><button class="ghost" id="ra">Sign out</button></p>
    <p class="lim">The person who runs this app can see your lessons, scores, study time, feedback and city. Accounts unused for 90 days are deleted automatically, along with their progress.</p></section>`;
  $('#f-hs').onsubmit = async ev => { ev.preventDefault(); const n = $('#f-hs [type=submit]'); n.disabled = true; try { const r = await may.goi('hoso', { ten: $('#h-ten').value.trim(), an: $('#h-an').checked ? 1 : 0 }); may.capNhat(r.toi); $('#h-ten').value = r.toi.ten; toast('Profile saved.'); } catch (e) { toast(loi(e)); } n.disabled = false; };
  noiMk(() => taiKhoan(app));
  const ra = async luon => { $('#ra').disabled = true; const n = await store.dangXuat(luon); if (!n) { location.hash = 'ban'; return location.reload(); } $('#ra').disabled = false; dialog(`<h2>${(n => (+n === 1 ? "# item" : "# items").replace('#', n))(n)} not on the server yet</h2><p>The connection or the server is having trouble. If you sign out now, those items wait on this device until you sign in again.</p><p class="row"><button class="main" data-x="">I'll try again later</button><button class="ghost" data-x="1">Sign out anyway</button></p>`, (d, dong) => $$('[data-x]', d).forEach(x => (x.onclick = () => { dong(); if (x.dataset.x) ra(true); }))); };
  $('#ra').onclick = () => ra();
}

/* ---------- xếp hạng ---------- */
const BANG = [['d7', 'This week', x => x.d7, '7-day points'], ['d30', '30 days', x => x.d30, '30-day points'], ['cc', 'Consistency', x => x.n30 * 100 + x.chuoi, 'Study days'], ['diem', 'All time', x => x.diem, 'Total points']];
let bang = 'd7';
export async function xepHang(app, con) {
  app.innerHTML = '<section class="wrap top"><h1>Ranking</h1><p class="wait">Getting the latest ranking</p></section>';
  let r; try { await store.flush().catch(() => {}); r = await may.goi('hang'); } catch (e) { if (con()) app.innerHTML = `<section class="wrap top"><h1>Ranking</h1><p>${loi(e)}</p><p><button class="main" id="lai">Try again</button></p></section>`, $('#lai').onclick = () => xepHang(app, con); return; }
  if (!con()) return;
  const ve = () => {
    const B = BANG.find(b => b[0] === bang), v = B[2], ds = r.ds.filter(x => v(x) > 0).sort((a, b) => v(b) - v(a) || b.diem - a.diem), hang = ds.map((x, i) => i), t = r.toi; ds.forEach((x, i) => { hang[i] = i && v(ds[i - 1]) === v(x) ? hang[i - 1] : i + 1; });
    const m = ds.findIndex(x => x.k === t.k), tren = m > 0 ? ds.slice(0, m).reverse().find(x => v(x) > v(ds[m])) : null, so = x => (bang === 'cc' ? `${x.n30}/30` : fmt(v(x)));
    app.innerHTML = `<section class="wrap top hang"><h1>Ranking</h1><div class="hang-t"><p class="hang-m"><b>${m < 0 ? '–' : hang[m]}</b><span>${r.an ? 'You\'re hidden from the leaderboard. Change this in <a href="#tai-khoan">Account</a>.' : m < 0 ? 'You have no points on this board yet. One lesson puts you on it.' : m === 0 || !tren ? `You're in first place out of ${ds.length}.` : bang === 'cc' ? `Next above you is ${esc(tren.ten)}, with ${(n => (+n === 1 ? "# study day" : "# study days").replace('#', n))(tren.n30)}.` : `${(n => (+n === 1 ? "# more point" : "# more points").replace('#', n))(fmt(v(tren) - v(ds[m]) + 1))} to pass ${esc(tren.ten)}.`}</span></p><dl><div><dt>7 days</dt><dd>${fmt(t.d7)}</dd></div><div><dt>Total points</dt><dd>${fmt(t.diem)}</dd></div><div><dt>Day streak</dt><dd>${t.chuoi}</dd></div><div><dt>Average lesson score</dt><dd>${t.so ? t.tb : '–'}</dd></div></dl></div>
      <div class="tabs" role="tablist">${BANG.map(b => `<a href="#xep-hang" role="tab" data-g="${b[0]}" ${b[0] === bang ? 'aria-current="true" aria-selected="true"' : ''}>${b[1]}</a>`).join('')}</div>
      ${ds.length ? `<div class="scroll"><table class="hg-b"><thead><tr><th>Rank</th><th>Learner</th><th class="so1">${B[3]}</th><th class="so1">Day streak</th><th class="so1">Lessons</th><th class="so1">Gold roofs</th></tr></thead><tbody>${ds.slice(0, 100).map((x, i) => `<tr class="${x.k === t.k ? 'toi' : ''}"><td><b>${hang[i]}</b></td><td><b>${esc(x.ten)}</b><small>${kingdom.bac(x.so).ten}</small></td><td class="so1"><b>${so(x)}</b></td><td class="so1">${x.chuoi}</td><td class="so1">${x.so}</td><td class="so1">${x.vang}</td></tr>`).join('')}</tbody></table></div>` : '<p>Nobody has points on this board yet.</p>'}
      <details><summary>How points work</summary><ul><li>Each lesson is worth the score you get. Practicing again only adds what you gain over your best.</li><li>Each review card is worth 1 point, up to 60 a day. A sparring round is worth half its score, up to three a day.</li><li>Reporting on a real-life task is worth 20 points. A new drill is worth 10, up to three a day.</li><li>Consistency ranks by days studied in the last 30, then by current streak.</li></ul></details></section>`;
    $$('[data-g]', app).forEach(a => (a.onclick = e => { e.preventDefault(); bang = a.dataset.g; ve(); }));
  };
  ve();
}
