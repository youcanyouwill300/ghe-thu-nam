// Khung app: điều hướng, trang chính, bài học, ôn, đấu tập, thành phố, nhật ký.
import { $, $$, esc, md, paras, dayKey, addDays, viDate, ngayGiua, fmt, clamp, uid, words, getJSON, toast, dialog, daysBetween, web } from './util.js';
import * as store from './store.js';
import * as mem from './memory.js';
import * as live from './live.js';
import { visual, mask, fig, edgeChart } from './visuals.js';
import * as ui from './ui.js';
import { mount, TYPE, keyBox } from './exercises.js';
import { tools } from './tools.js';
import { guide } from './guide.js';
import { W } from './words.js';
import * as terms from './terms.js';
import * as king from './kingdom.js';
import * as city from './cityui.js';
import { canh, face } from './scenes.js';
import { icon } from './icons.js';
import * as hoi from './hoi.js';
import { prep, drop, compare, pastRuns, retest } from './coach.js';
import * as may from './dongbo.js';
import * as tk from './taikhoan.js';
import * as qt from './quantri.js';
import { chep } from './tay.js';
import * as tn from './tn.js';

const LIMIT = 5, SUBJ = ['sales', 'marketing', 'taxes', 'social'];
const app = $('#app');
let P, INDEX, NUG = [], view = '', cleanup = null;
const cache = {}, spars = {};
const cap = t => { t = t.replace(/^Sau bài này,?\s*bạn (làm được|sẽ)?:?\s*/i, ''); return t[0].toUpperCase() + t.slice(1); };
const meta = id => INDEX.find(l => l.id === id), title = id => meta(id)?.title || id;
const lesson = async id => (cache[id] ||= await getJSON(`content/${id.split('-')[0]}/${id}.json`));
const sparList = async s => (spars[s] ||= await getJSON(`content/${s}/_spar.json`).catch(() => []));

/* ---------- số liệu người học ---------- */
const results = () => { const o = {}; for (const d of store.days()) for (const [id, l] of Object.entries(d.lessons || {})) (o[id] ||= []).push({ ...l, day: d.day }); return o; };   // mới nhất trước
const newToday = () => Object.values(store.day().lessons || {}).filter(l => !l.redo).length;
const nextOf = (s, done) => INDEX.filter(l => l.subject === s).find(l => !done[l.id]);
const active = king.active;
function streak() { const on = new Set(store.days().filter(active).map(d => d.day)); let k = dayKey(), n = 0; if (!on.has(k)) k = addDays(k, -1); while (on.has(k)) { n++; k = addDays(k, -1); } return n; }
const openMissions = () => store.days().filter(d => d.day > addDays(dayKey(), -6)).flatMap(d => Object.entries(d.missions || {}).filter(([, m]) => !m.done).map(([id, m]) => ({ id, day: d.day, ...m })));   // quá năm ngày thì thôi, không nhắc nữa
const save = p => p.catch(e => toast(e.code === 'quota_exceeded' ? `Storage is full. Go to ${W().di.h}, then ${W().di.t[4]}.` : store.state.held ? 'The server hasn\'t accepted it yet. It\'s saved on this device and will send itself again.' : 'Not saved yet. Keep this page open and press Save again at the top.'));
const nhoTB = l => (l.length ? Math.round(100 * l.reduce((q, c) => q + (c.p ?? 0), 0) / l.length) : null);   // còn nhớ trung bình, phần trăm
const kingdom = () => { const K = king.build(INDEX); K.cho.forEach(e => { e.ten = king.SU[e.k][0]; e.ke = king.SU[e.k][1](king.QUAN[e.khu]); }); return K; };
const metTerms = () => new Set(store.days().flatMap(d => Object.values(d.lessons || {}).flatMap(l => l.tn || [])));
const seenVer = id => store.get('cfg')?.xem?.[id] || 0;

/* ---------- trang chính ---------- */
function nugget() {
  if (!NUG.length) return null;
  const day = daysBetween('2026-01-01', dayKey()), s = SUBJ[day % 4], own = NUG.filter(n => n.id.startsWith(s)), pool = own.length ? own : NUG;
  return { ...pool[Math.floor(day / 4) % pool.length], s };
}
function loiChao(done, n, K, st) {
  const h = new Date().getHours(), chao = h < 11 ? 'Good morning.' : h < 18 ? 'Good afternoon.' : 'Good evening.';
  if (n >= LIMIT) return ['You\'ve done enough for today.', 'Five new ideas is plenty for one day. The rest is putting them to use.'];
  const last = Object.entries(done).sort((a, b) => b[1][0].end - a[1][0].end)[0]; if (!last) return [chao, 'Finish a lesson, put up a building. Your city starts here.'];
  const t = `"${title(last[0]).split(':')[0]}"`, y = last[1][0].day === addDays(dayKey(), -1);
  if (K.cho.length) return [`${K.cho[0].ten} while you were away.`, 'One lesson settles one problem. The city is waiting.'];
  if (K.nghi > 2) return ['You\'re back.', `Last time you stopped at ${t}. Ease back in.`];
  if (n) return [chao, `${(n => (+n === 1 ? "# lesson" : "# lessons").replace('#', n))(n)} done today. ${LIMIT - n} more if you want.`];
  if (y) return [chao, last[1][0].score >= 85 ? `You did well on ${t} yesterday. Try using it once today.` : `${t} still had a few gaps yesterday. A card will ask you about it today.`];
  return [chao, st > 2 ? `${st} days in a row. Keep this pace.` : `Last time you studied ${t}.`];
}
function recap() {
  const wd = new Date().getDay(); if (wd > 1) return '';
  const ls = store.days().filter(d => d.day > addDays(dayKey(), -7)).flatMap(d => Object.values(d.lessons || {})); if (ls.length < 2) return '';
  const old = store.days().filter(d => d.day <= addDays(dayKey(), -7) && d.day > addDays(dayKey(), -14)).flatMap(d => Object.values(d.lessons || {})), av = a => Math.round(a.reduce((x, l) => x + l.score, 0) / a.length), nt = ls.map(l => l.notes).filter(Boolean)[0];
  return `${(n => (+n === 1 ? "# lesson" : "# lessons").replace('#', n))(ls.length)}, average score ${av(ls)}${old.length ? ` (week before: ${(n => (+n === 1 ? "# lesson" : "# lessons").replace('#', n))(old.length)}, average ${av(old)})` : ''}.${nt ? ` You wrote: "${esc(nt.slice(0, 160))}"` : ''}`;
}
function data() {
  const done = results(), n = newToday(), due = mem.dueCards().length, loading = store.state.mode === 'loading', K = kingdom();
  const next = SUBJ.map(s => ({ s, l: nextOf(s, done), count: INDEX.filter(l => l.subject === s && done[l.id]).length, all: INDEX.filter(l => l.subject === s).length }));
  const half = halfDone(done), hl = half && meta(half[0]), pick = (hl && { s: hl.subject, l: hl }) || next.filter(x => x.l).sort((a, b) => a.count - b.count)[0], nu = nugget(), nw = store.day().news, ms = openMissions();
  const st = streak(), fresh = !loading && !Object.keys(done).length, reviewed = store.day().review?.n || 0, weak = Object.entries(done).sort((a, b) => a[1][0].score - b[1][0].score)[0], again = retest();
  const plan = loading ? [] : [
    (due || reviewed) && { i: 'on', on: !due, href: '#on', t: due ? `Recall ${(n => (+n === 1 ? "# card" : "# cards").replace('#', n))(due)} before they fade` : `Recalled ${(n => (+n === 1 ? "# card" : "# cards").replace('#', n))(reviewed)}`, m: due ? Math.max(1, Math.round(due * .6)) : 0 },
    !due && !reviewed && !fresh && { i: 'on', on: !!store.day().warm, href: '#khoi-dong', t: 'Warm up with one question from an old lesson', m: 1 },
    n < LIMIT && pick ? { i: pick.s, href: '#hoc-' + pick.l.id, t: `${hl ? 'Finish the lesson in progress' : n ? 'One more lesson' : 'New lesson'}: ${pick.l.title}`, m: hl ? Math.max(3, Math.round(pick.l.minutes * .6)) : pick.l.minutes } : n ? { i: 'nk', on: true, href: '#nhat-ky', t: `Finished ${(n => (+n === 1 ? "# new lesson" : "# new lessons").replace('#', n))(n)}`, m: 0 } : null,
    !pick && weak && { i: 'sao', on: !!Object.keys(store.day().remix || {}).length, href: '#hoc-' + weak[0], t: `A fresh drill for your weakest lesson: ${title(weak[0])}`, m: 6 },
    again && { i: 'dau', href: '#dau-' + again.id, t: `Replay "${again.title}" to measure your progress, last score ${again.score}`, m: 10 },
    ms.length ? { i: 'viec', href: '#viec', t: `Report back on ${(n => (+n === 1 ? "# real-life task" : "# real-life tasks").replace('#', n))(ms.length)}`, m: ms.length } : null,
    n >= LIMIT && !Object.keys(store.day().spar || {}).length ? { i: 'dau', href: '#dau', t: 'A sparring round, if you have the energy', m: 10 } : null].filter(Boolean);
  const todo = plan.find(x => !x.on && x.href.startsWith('#hoc')) && due < 4 ? plan.find(x => !x.on && x.href.startsWith('#hoc')) : plan.find(x => !x.on), mins = plan.reduce((x, y) => x + (y.on ? 0 : y.m), 0);
  const mean = a => (a.length ? Math.round(a.reduce((x, y) => x + y, 0) / a.length) : null), ac = mem.allCards(), keep = nhoTB, [hello, sub] = loading ? ['Opening', 'Getting your progress.'] : loiChao(done, n, K, st);
  return {
    P, n, due, streak: st, plan, todo, fresh, K, hello, sub, mins, search: live.status.search, date: viDate(dayKey()), recap: recap(), pick: pick && n < LIMIT ? '#hoc-' + pick.l.id : null,
    next: next.map(x => (hl?.subject === x.s ? { ...x, l: hl } : x)).map(x => ({ s: x.s, khu: king.QUAN[x.s], keep: keep(ac.filter(c => c.subject === x.s)), subject: P[x.s].subject, prof: P[x.s].name, line: P[x.s].line, count: x.count, all: x.all, href: x.l ? '#hoc-' + x.l.id : '#' + x.s, id: x.l?.id, title: x.l ? x.l.title : 'You\'ve finished every lesson available', out: x.l ? cap(x.l.outcome) : '', hook: x.l?.hook, min: x.l?.minutes || 0, canh: x.l?.canh, moi: x.l?.moi > addDays(dayKey(), -4), nha: x.l?.city?.[1], lead: pick?.s === x.s, avg: mean(Object.entries(done).filter(([id]) => id.startsWith(x.s)).map(([, r]) => r[0].score)) })),
    go: todo ? { '#on': W().rev, '#dau': W().dau, '#viec': W().tell, '#khoi-dong': 'Warm up' }[todo.href] || (hl ? 'Continue' : 'Start this lesson') : '',
    nu: nw ? { ...nw, src: 'Source', live: true } : nu && { ...nu, url: nu.source?.url, src: nu.source?.title || 'Source' },
    quick: !loading && !fresh && mins > 8 && n < LIMIT, low: loading ? [] : next.filter(x => x.all - x.count < 3).map(x => ({ s: x.s, subject: P[x.s].subject, left: x.all - x.count })),
    fixed: Object.entries(done).filter(([id, r]) => (meta(id)?.fix || 0) > Math.max(r[0].v || 1, seenVer(id))).map(([id]) => ({ id, title: title(id) })),
    ms: ms.map(m => ({ ...m, title: title(m.lesson), when: ngayGiua(m.day) })), fc: mem.forecast(14), keep: keep(ac), cards: ac.length, avgAll: mean(Object.values(done).map(r => r[0].score)), total: Object.keys(done).length, lessons: INDEX.length,
    days: Array.from({ length: 14 }, (_, i) => { const d = store.days().find(x => x.day === addDays(dayKey(), i - 13)); return d ? Object.keys(d.lessons || {}).length + ((d.review?.n || 0) > 0) + Object.keys(d.spar || {}).length : 0; }), index: INDEX, done, terms: metTerms().size,
  };
}
function home() {
  if (store.state.mode === 'loading') return waiting();
  const D = data(); app.innerHTML = ui.cur().home(D); ui.cur().onHome?.(app, D);
  $$('[data-m]', app).forEach(b => (b.onclick = () => missionDialog(D.ms.find(m => m.id === b.dataset.m && m.day === b.dataset.d))));
  $$('[data-bo]', app).forEach(b => (b.onclick = () => { save(store.patch('day_' + b.dataset.d, { missions: { [b.dataset.bo]: { done: true, skip: true } } })); toast('Skipped.'); }));
  const f = $('#fresh'), nu = nugget();
  if (f) f.onclick = async () => {
    f.disabled = true; f.textContent = 'Finding and reading sources';
    const topic = { sales: 'new research or rules on negotiation, sales and consumer financial products in the US', marketing: 'recent changes to Meta Ads, Google Ads, TikTok, YouTube or US advertising rules', taxes: 'new IRS or California FTB tax news that affects individuals', social: 'new research on conversation, social relationships and making friends as an adult' }[nu.s];
    try { const r = await live.news(topic, dayKey()); if (!r.title || !/^https:\/\//.test(r.url || '')) { toast('Nothing reliable enough today. Keeping the old item.'); f.remove(); } else save(store.patchDay({ news: { title: String(r.title), body: String(r.body), use: String(r.use || ''), url: r.url } })); }
    catch (e) { toast(live.explain(e)); f.disabled = false; f.textContent = 'Look for something new online'; }
  };
  city.mount(app, D.K);
}
function ghiViec(m, t) { save(Promise.all([store.patch('day_' + m.day, { missions: { [m.id]: { done: true, note: t.slice(0, 1200), doneDay: dayKey() } } }), store.patchDay({ told: { [m.id]: 1 } })])); toast('Saved. Your harbor has one more boat.'); }
function missionDialog(m) {
  dialog(`<h2>How did it go in real life?</h2><p>${esc(m.do)}</p><label for="mn"><b>${esc(m.report)}</b></label><textarea id="mn" rows="4"></textarea><p class="row"><button class="main luu">Save to journal</button><button class="ghost no">Later</button></p>`, (d, close) => {
    $('.no', d).onclick = close;
    $('.luu', d).onclick = () => { const t = $('#mn', d).value.trim(); if (words(t) < 3) return $('#mn', d).focus(); ghiViec(m, t); close(); };
  });
}

/* ---------- trang môn ---------- */
async function subject(s) {
  waiting(); await store.ready; if (view !== s) return;
  const p = P[s], done = results(), nx = nextOf(s, done), today = dayKey(), K = kingdom();
  const list = INDEX.filter(l => l.subject === s).map((l, i) => { const r = done[l.id]; return { ...l, stt: i + 1, href: '#hoc-' + l.id, r: r ? Math.max(...r.map(x => x.best ?? x.score)) : null, ke: l === nx, nha: l.city?.[1] || '', exp: l.expires && l.expires < today, moi: !r && l.moi > addDays(today, -4) }; }), left = list.filter(l => l.r == null).length;
  app.innerHTML = ui.cur().mon({ s, khu: king.QUAN[s], K, name: p.name, subject: p.subject, line: p.line, how: p.how, list, mods: [...new Set(list.map(l => l.module))].map(m => ({ m, l: list.filter(x => x.module === m) })), n: list.length - left, next: list.find(l => l.ke), nho: nhoTB(mem.allCards().filter(c => c.subject === s)), lim: left < 3 ? `<p class="lim">${(n => (+n === 1 ? "# lesson" : "# lessons").replace('#', n))(left)} left for you in this subject. The professors will add more; new ones are marked "New".</p>` : '', dau: W().withP(esc(p.name)) });
  ui.cur().onMon?.(app); city.mount(app, K);
  Promise.resolve(tools[s]($('#tool'), p)).catch(() => ($('#tool').innerHTML = '<p>This tool didn\'t load.</p>'));
  const sp = await sparList(s), box = $('#sps'); if (!box) return;
  box.innerHTML = ui.cur().cas(cas(s, sp));
  const up = await getJSON(`content/${s}/_next.json`).catch(() => []);
  if ($('#nextup')) $('#nextup').innerHTML = up.length ? `<details><summary>${(n => (+n === 1 ? "# lesson" : "# lessons").replace('#', n))(up.length)} the professors are preparing</summary><ul>${up.map(u => `<li><b>${esc(u.title)}</b> ${esc(u.why)}</li>`).join('')}</ul></details>` : '';
}
const sparBest = id => Math.max(-1, ...store.days().flatMap(d => Object.values(d.spar || {}).filter(x => x.id === id).map(x => x.score)));
const cas = (s, l) => l.map(x => ({ ...x, s, mon: P[s].subject, href: '#dau-' + x.id, lv: ['', 'Basic', 'Advanced', 'Expert'][x.level] || '', best: Math.max(0, sparBest(x.id)) || null }));

/* ---------- bài học ---------- */
const STR = { strong: 'Strong evidence', moderate: 'Moderate evidence, still debated', practice: 'Industry practice, no good experiments yet' };
const draftKey = id => 'ghe5:draft:' + id;
// Bài đang làm dở: ghi ngay trên máy, vài giây sau chép lên kho để máy khác học tiếp được. Xoá thì để lại dấu x, bản mới hơn thắng.
const readDraft = id => {
  let a = null; try { a = JSON.parse(localStorage.getItem(draftKey(id))); } catch { /* bỏ qua */ }
  const b = store.get('nhap')?.d?.[id], x = !a ? b : !b ? a : (b.t || 0) > (a.t || 0) ? b : a;
  return x && !x.x ? structuredClone(x) : null;
};
const lateDraft = {}; let draftTm;
const pushDrafts = () => { clearTimeout(draftTm); const d = { ...lateDraft }; for (const k in lateDraft) delete lateDraft[k]; if (Object.keys(d).length) store.patch('nhap', { k: 'nhap', d }).catch(() => {}); };
const writeDraft = (id, d) => {
  const v = d ? { ...d, x: 0, t: Date.now() } : { x: 1, t: Date.now(), w: null, notes: '', parts: [] };
  try { localStorage.setItem(draftKey(id), JSON.stringify(v)); } catch { /* tiện lợi thôi */ }
  lateDraft[id] = structuredClone(v); clearTimeout(draftTm); d ? (draftTm = setTimeout(pushDrafts, 4000)) : pushDrafts();
};
const halfDone = done => Object.entries(store.get('nhap')?.d || {}).filter(([id, x]) => x && !x.x && x.at > 0 && !done[id] && INDEX.some(l => l.id === id && l.version === x.v)).sort((a, b) => b[1].t - a[1].t)[0];
function limitScreen() {
  app.innerHTML = `<section class="gate">${mask('boss', 'xl')}<div><h1>${W().full[0]}</h1><p>${W().full[1]}</p><p>If you have energy left, you can still review old cards or practice with the AI, no limit.</p><p class="row"><a class="btn" href="#on">${icon('on')}${W().rev}</a><a class="btn alt" href="#dau">${icon('dau')}${W().dau}</a><a class="btn alt" href="#thanh-pho">${icon('city')}See the city</a></p></div></section>`;
}
const waiting = () => { if (store.state.mode === 'loading') app.innerHTML = '<p class="boot">Getting your progress</p>'; };
async function learn(id) {
  waiting(); await store.ready;
  const done = results(), redo = !!done[id];
  if (!meta(id)) return go('ban');
  if (!redo && newToday() >= LIMIT) return limitScreen();
  const L = await lesson(id), p = P[L.subject];
  if (view !== 'hoc-' + id) return;
  if ((meta(id).fix || 0) > seenVer(id) && redo) store.patch('cfg', { k: 'cfg', xem: { [id]: L.version } }).catch(() => {});
  if (redo && !readDraft(id)) return doneScreen(L, done[id]);
  play(L, p, redo);
}
const script = x => `<div class="chat kich">${x.map(l => { const me = /^(bạn|you)$/i.test(l.who); return `<div class="b ${me ? 'me' : 'them'}"><small>${esc(l.who)}</small>${md(l.say)}</div>`; }).join('')}</div>`;
const scene = L => canh(meta(L.id)?.canh, L.id, 'Illustration for this lesson ' + esc(L.title));
const allKeys = L => `<div class="keys">${L.exercises.map(e => keyBox(e)).join('')}</div>`;
function doneScreen(L, r) {
  const p = P[L.subject], ch = (L.changelog || []).slice(r[0].v || 1).filter(c => c.fix);
  app.innerHTML = `<section class="shead ${L.subject}"><div><p>You've taken this lesson ${(n => (+n === 1 ? "# time" : "# times").replace('#', n))(r.length)}, most recently ${ngayGiua(r[0].day)}</p><h1>${esc(L.title)}</h1><p class="line">${r[0].score} points</p></div>${fig(L.subject)}</section>
    <section class="wrap ${L.subject}">${ch.length ? `<div class="lim"><b>Figures in this lesson have been corrected since you took it.</b> ${esc(ch.map(c => c.note).join(' '))}</div>` : ''}<p class="row"><button class="main" id="again">${icon('xoay')}Practice again from the start</button>${live.co() ? `<button class="ghost" id="mix">${icon('sao')}New drill, different scene</button>` : ''}</p>${hoi.nut(L.subject, 'this lesson')}<div id="mixbox"></div>
    ${(L.media || []).map((m, i) => `<div class="trai" data-tn="${i}"></div>`).join('')}<details open><summary>Key ideas</summary>${scene(L)}${paras(L.idea)}${visual(L.visual)}</details><details><summary>Steps and variations</summary><ol>${L.steps.map(s => `<li>${md(s)}</li>`).join('')}</ol>${twist(L)}</details><details open><summary>Every exercise, every answer and why</summary>${allKeys(L)}</details><details><summary>Evidence</summary>${evidence(L)}</details>
    ${L.changelog?.length > 1 ? `<details><summary>This lesson has been revised ${(n => (+n === 1 ? "# time" : "# times").replace('#', n))(L.changelog.length - 1)}</summary><ul>${L.changelog.slice().reverse().map(c => `<li>${esc(c.date)}: ${esc(c.note)}</li>`).join('')}</ul></details>` : ''}</section>`;
  const tnb = $$('[data-tn]', app); tnb.forEach(b => tn.ve(b, L.media[b.dataset.tn], L, meta(L.id)?.canh)); cleanup?.(); cleanup = () => tnb.forEach(b => b.tn?.dong?.());
  $('#again').onclick = () => { hoi.dong(true); play(L, p, true); };
  $('[data-hoi]', app).onclick = e => hoi.mo({ id: L.id, s: L.subject, L, ten: L.title, goi: hoi.GOI1.hoc, tu: `Reviewing the whole finished lesson, last score ${r[0].score}.` }, e.currentTarget);
  const mx = $('#mix');
  if (mx) mx.onclick = async () => {
    mx.disabled = true; const box = $('#mixbox'); $$('details', app).forEach(x => (x.open = false)); box.innerHTML = `<p class="wait">${esc(p.name)} is thinking up another scene</p>`;
    try { const ex = await live.remix(p, L); if (!box.isConnected) return; box.innerHTML = `<div class="exb"></div>${hoi.nut(L.subject, 'this drill')}`; $('[data-hoi]', box).onclick = e => hoi.mo({ id: L.id, s: L.subject, L, ...hoi.canhBaiTap(ex, box) }, e.currentTarget); mount($('.exb', box), ex, { prof: p, lesson: L, last: true, i: 1 }, r => { save(store.patchDay({ remix: { [uid()]: { lesson: L.id, subject: L.subject, q: ex.q.slice(0, 600), score: r.score, answer: String(r.answer || '').slice(0, 1200) } } })); box.innerHTML = `<p>Saved to <a href="#nhat-ky">${W().di.h}</a>: ${r.score} points.</p>`; mx.disabled = false; }); }
    catch (e) { box.innerHTML = `<p>${esc(live.explain(e))}</p>`; mx.disabled = false; }
  };
}
const twist = L => `<h3>When the situation changes</h3><dl class="tw">${L.twist.map(t => `<div><dt>${md(t.when)}</dt><dd>${md(t.do)}</dd></div>`).join('')}</dl>`;
const evidence = L => `<div class="ev ${L.evidence.strength}"><p><b>${STR[L.evidence.strength]}.</b> ${md(L.evidence.finding)}</p><p>Limits: ${md(L.evidence.limits)}</p><p class="src">${L.evidence.sources.map(s => `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.title)}${s.year ? ` (${s.year})` : ''}</a>`).join('')}<span>Sources checked ${esc(L.verified)}</span></p></div>`;
const TEN = { hook: 'Opening', visual: 'Read the picture', idea: 'Core idea', 'idea+': 'Core idea', example: 'A real case', steps: 'How to do it', nghi: 'Break', close: 'Wrap-up' };
const score = parts => { const c = parts.filter(x => !x.cold); return c.length ? Math.round(c.reduce((a, x) => a + x.score, 0) / c.length) : 0; };

function play(L, p, redo) {
  const U = ui.cur(), exs = [...L.exercises], st = [{ k: 'hook' }];
  for (const o of p.order) {
    if (o === 'scene') { const i = exs.findIndex(e => e.type === 'choice'); if (i >= 0 && exs.length > 3) st.push({ k: 'ex', ex: exs.splice(i, 1)[0], cold: true }); }
    else st.push({ k: o });
  }
  exs.forEach(ex => st.push({ k: 'ex', ex })); st.push({ k: 'close' });
  for (const m of L.media || []) { const i = m.truoc === 'practice' ? st.findIndex(x => x.k === 'ex' && !x.cold) : st.findIndex(x => x.k.replace('+', '') === m.truoc); st.splice(i > 0 ? i : 1, 0, { k: 'tn', m }); }
  if (L.minutes >= 18) { const e = st.map((x, i) => (x.k === 'ex' && !x.cold ? i : 0)).filter(Boolean); if (e.length > 2) st.splice(e[Math.floor(e.length / 2)], 0, { k: 'nghi' }); }
  st.forEach(x => (x.ten = x.ex ? (x.cold ? 'Try it cold' : TYPE[x.ex.type]) : x.m ? tn.TEN[x.m.type] : TEN[x.k]));
  const d = readDraft(L.id), cu = d && d.v !== L.version && d.at > 0; if (cu) toast('This lesson was just updated, so it starts over.');
  const S = d && d.v === L.version ? d : { v: L.version, at: 0, parts: [], t0: Date.now(), day: dayKey(), notes: '' };
  S.at = clamp(S.at, 0, st.length - 1);
  const keep = () => writeDraft(L.id, S);
  // Chỉ cộng lúc trang đang mở và có người ở đó. Đóng máy đi họp thì đồng hồ dừng.
  let last = Date.now(), seen = last; const alive = () => { seen = Date.now(); }, EV = ['pointerdown', 'keydown', 'scroll', 'touchstart'];
  const tick = () => { const t = Date.now(); if (!document.hidden && t - seen < 18e4) S.ms = (S.ms || 0) + Math.min(t - last, 2e4); last = t; };
  EV.forEach(e => addEventListener(e, alive, { passive: true })); const clock = setInterval(tick, 1e4);
  const thoat = h => $$('.trai', app).forEach(b => b.tn?.[h]?.());
  cleanup?.(); cleanup = () => { thoat('dong'); clearInterval(clock); EV.forEach(e => removeEventListener(e, alive)); U.offPlay?.(); };
  app.innerHTML = `<div class="player ${L.subject}">${U.player({ L, p, st, mask: mask(L.subject) })}</div>`;
  const stage = $('#stage'), back = $('#back'); if (back) back.onclick = () => { if (S.at) { hoi.dong(true); S.at--; draw(); } };
  const nextBtn = t => `<p class="nav"><button class="main nx">${t}${icon('di')}</button></p>`;

  // Nội dung một chặng. old: chặng đã qua, chỉ để đọc lại (giao diện cuộn dài)
  const render = (i, old) => {
    const s = st[i], box = document.createElement('section'); box.className = `step k-${s.k.replace('+', '')}`; box.dataset.z = ''; box.dataset.i = i;
    const nx = t => (old ? '' : nextBtn(t));
    const H = {
      hook: () => `<div class="hook">${scene(L)}<div><p class="mt">${esc(L.module)}<span>${icon('gio')}${L.minutes} min</span><span>${icon('nha')}Builds ${esc(meta(L.id)?.city?.[1] || 'building')}</span></p><h1>${esc(L.title)}</h1><p class="hk">${md(L.hook)}</p><p class="out1">${icon('viec')}<span>${md(cap(L.outcome))}</span></p>${nx(W().start)}</div></div>`,
      visual: () => `<h2>${W().see[0]}</h2><p>${W().see[1]}</p>${visual(L.visual)}${nx(W().seen)}`,
      idea: () => `<h2>${W().idea}</h2><div class="read">${paras(L.idea)}</div>${nx(W().nx)}`,
      'idea+': () => `<h2>${W().core}</h2><div class="read">${paras(L.idea)}</div>${visual(L.visual)}${nx(W().nx)}`,
      example: () => `<h2>${esc(L.example.title)}</h2>${canh(L.example.script?.length ? 'ban:im' : 'dam:mic', L.id + 'vd')}<div class="read">${paras(L.example.body)}</div>${L.example.script?.length ? script(L.example.script) : ''}${nx(W().nx)}`,
      steps: () => `<h2>${W().use}</h2><ol class="steps">${L.steps.map(x => `<li>${md(x)}</li>`).join('')}</ol>${twist(L)}<p class="lim"><b>Where the line is.</b> ${md(L.line)}</p>${evidence(L)}${nx(W().drill)}`,
      nghi: () => `<div class="giua">${mask('boss', 'xl')}<div><h2>${W().giua}</h2><p>About ${Math.max(5, Math.round(L.minutes * (1 - i / st.length)))} minutes left. You can stop here: any device you open will pick up at this exact spot.</p>${old ? '' : `<p class="nav"><a class="btn alt" href="#ban">Later</a><button class="main nx">${W().nx}${icon('di')}</button></p>`}</div></div>`,
    };
    if (H[s.k]) box.innerHTML = H[s.k]();
    if (s.k === 'tn') { box.innerHTML = `<h2>${esc(s.m.title)}</h2>${s.m.dan ? `<p>${md(s.m.dan)}</p>` : ''}<div class="trai"></div>${nx(W().nx)}`; tn.ve($('.trai', box), s.m, L, meta(L.id)?.canh, () => $('.nx', box) && alive()); }
    if (s.k === 'ex') {
      const done = S.parts.find(x => x.id === s.ex.id);
      if (done) box.innerHTML = `<h2>${esc(s.ex.title)}</h2><p>You've done this exercise: <b>${done.score} points</b>. Answers and reasons are right below.</p>${keyBox(s.ex, !old)}${nx(W().nx)}`;
      else {
        const lastEx = !st.slice(i + 1).some(x => x.k === 'ex'); box.innerHTML = `${s.cold ? `<p class="cold">${W().cold}</p>` : ''}<div class="exb"></div>`;
        mount($('.exb', box), s.ex, { prof: p, lesson: L, i: st.slice(0, i).filter(x => x.k === 'ex').length, last: lastEx, draft: { get: () => S.w?.[s.ex.id], set: v => { (S.w ||= {})[s.ex.id] = v; keep(); } } }, r => { S.parts.push({ id: s.ex.id, type: s.ex.type, title: s.ex.title, score: r.score, hint: !!r.hinted, ...(s.cold && { cold: true }), ...(r.self && { self: true }), ...(r.pasted && { pasted: true }), ...(r.answer && { answer: r.answer }) }); fwd(lastEx ? 'Finish the drills' : 'Next'); });
      }
    }
    if (s.k === 'close') {
      const met = metTerms(), tn = terms.inLesson(L), moi = tn.filter(t => !met.has(t)).map(terms.get).filter(Boolean);
      box.innerHTML = `<h2>${W().close}</h2><label for="rec">Without scrolling back: write down <b>what you remember most</b> and when you'll use it.</label><textarea id="rec" rows="4">${esc(S.notes)}</textarea>
        <div class="mis">${icon('viec')}<div><h3>Today's real-life task</h3><p>${md(L.mission.do)}</p><small>Tomorrow, report back: ${md(L.mission.report)}</small></div></div>
        ${moi.length ? `<div class="tumoi" data-kotn><h3>${icon('tn')}${(n => (+n === 1 ? "# new term" : "# new terms").replace('#', n))(moi.length)} you just learned</h3>${terms.dl(moi)}</div>` : ''}
        <h3>Score for each exercise</h3><ul class="parts">${S.parts.map(x => `<li><b>${x.cold ? 'trial' : x.score}</b><span>${esc(x.title)}<small>${TYPE[x.type]}${x.hint ? ', used a hint' : ''}${x.self ? ', self-scored' : ''}</small></span></li>`).join('')}</ul>
        <details class="tatca"><summary>Review every right and wrong answer in this lesson, with reasons</summary>${allKeys(L)}</details>
        <p class="nav"><button class="main" id="end">${icon('nha')}${W().end}</button></p>`;
      $('#rec', box).oninput = e => { S.notes = e.target.value; keep(); };
      $('#end', box).onclick = () => finish(L, p, S, score(S.parts), redo);
    }
    if (s.k !== 'nghi') {
      const dx = s.k === 'ex' && S.parts.find(x => x.id === s.ex.id);
      const h = document.createElement('div'); h.innerHTML = hoi.nut(L.subject, s.k === 'ex' ? 'this exercise' : s.k === 'close' ? 'the whole lesson' : 'this part'); const nv = $('.nav', box); nv ? nv.before(h.firstChild) : box.append(h.firstChild);
      $('[data-hoi]', box).onclick = e => hoi.mo({ id: L.id, s: L.subject, L, ...(s.k === 'ex' ? hoi.canhBaiTap(s.ex, box, dx ? dx.score : undefined) : { ten: s.ten, goi: hoi.GOI1.hoc, tu: s.m ? `${s.ten} "${s.m.title}". ${s.m.thay}` : s.k === 'close' ? 'Wrap-up. The learner has just finished the whole lesson.' : s.k === 'hook' ? 'Opening: ' + L.hook : s.ten }) }, e.currentTarget);
    }
    const b = $('.nx', box); if (b) b.onclick = () => fwd(b.textContent);
    $$('.vis', box).forEach(v => { const io = new IntersectionObserver(e => { if (e[0].isIntersecting) { v.classList.add('xem'); io.disconnect(); } }, { threshold: .3 }); io.observe(v); });
    return box;
  };
  const mark = () => { tick(); keep(); $$('[data-buoc]', app).forEach((x, i) => { const a = +(x.dataset.buoc || i); x.className = `${x.dataset.c || ''} ${a < S.at ? 'past' : a === S.at ? 'now' : ''}`; a === S.at ? x.setAttribute('aria-current', 'step') : x.removeAttribute('aria-current'); }); const c = $('#pos'); if (c) c.textContent = `${S.at + 1}/${st.length}`; if (back) back.hidden = !S.at || !!U.feed; app.firstElementChild.dataset.k = st[S.at].k; app.firstElementChild.style.setProperty('--at', S.at); app.firstElementChild.style.setProperty('--n', st.length - 1); U.onStep?.(app, S.at, st); };
  const draw = () => { thoat('dong'); stage.replaceChildren(render(S.at)); mark(); scrollTo(0, 0); app.focus({ preventScroll: true }); };
  const fwd = said => {
    hoi.dong(true); thoat('dung'); S.at++; if (!U.feed) return draw();
    $$('.nav', stage).at(-1)?.remove(); if (U.reply && said) stage.insertAdjacentHTML('beforeend', U.reply(said));
    const b = render(S.at); stage.append(b); mark(); requestAnimationFrame(() => { const y = b.getBoundingClientRect().top + scrollY - (U.feedTop || 90); scrollTo({ top: y, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); }); b.tabIndex = -1; b.focus({ preventScroll: true });
  };
  if (U.feed && S.at) { for (let i = 0; i < S.at; i++) stage.append(render(i, true)); const b = render(S.at); stage.append(b); mark(); requestAnimationFrame(() => b.scrollIntoView({ block: 'start' })); } else draw();
}

function finish(L, p, S, sc, redo) {
  if (S.notes && words(S.notes) < 3) S.notes = '';
  dialog(`<h2>${sc} points. Leave ${esc(p.name)} a comment.</h2><fieldset class="rate"><legend>Was this lesson worth your time?</legend>${[['1', 'Not worth it'], ['2', 'So-so'], ['3', 'Decent'], ['4', 'Worth it'], ['5', 'Very worth it']].map(([v, t]) => `<label><input type="radio" name="use" value="${v}"><span>${t}</span></label>`).join('')}</fieldset>
    <fieldset class="rate"><legend>Difficulty</legend>${['Too easy', 'About right', 'Too hard'].map(t => `<label><input type="radio" name="lvl" value="${t}"><span>${t}</span></label>`).join('')}</fieldset>
    <label for="ft">What was dull or confusing, and what should we add?</label><textarea id="ft" rows="3"></textarea><label for="fx">Anything wrong? (goes to ${W().di.t[3]})</label><input id="fx" type="text">
    <p class="row"><button class="main luu" disabled>Save and build</button></p>`, (d, close) => {
    d.dataset.hard = 1;
    d.onchange = () => ($('.luu', d).disabled = !($('[name=use]:checked', d) && $('[name=lvl]:checked', d)));
    $('.luu', d).onclick = () => {
      const id = uid(), t = $('#ft', d).value.trim().slice(0, 1500), fx = $('#fx', d).value.trim().slice(0, 800), base = { lesson: L.id, subject: L.subject, v: L.version, at: Date.now() };
      const prev = store.day().lessons?.[L.id], truoc = kingdom();
      const part = {
        lessons: { [L.id]: { subject: L.subject, score: sc, best: Math.max(sc, prev?.best ?? prev?.score ?? 0), parts: S.parts, notes: S.notes.slice(0, 1500), mins: clamp(Math.round((S.ms || 0) / 6e4), 1, 180), end: Date.now(), v: L.version, tn: terms.inLesson(L), redo: prev ? !!prev.redo : redo } },
        fb: { [id]: { ...base, use: +$('[name=use]:checked', d).value, level: $('[name=lvl]:checked', d).value, text: t } },
      };
      if (!redo) part.missions = { [L.id]: { lesson: L.id, subject: L.subject, do: L.mission.do, report: L.mission.report, done: false } };
      if (fx) part.fixes = { [id]: { ...base, text: fx, status: 'new' } };
      const p1 = store.patchDay(part), p2 = redo ? null : mem.plant(L, sc); save(Promise.all([p1, p2]));
      ['local', 'web'].includes(store.state.mode) || store.state.held ? writeDraft(L.id, null) : p1.then(() => writeDraft(L.id, null), () => {});   // chỉ bỏ nháp khi kết quả đã nằm chắc ở đâu đó
      close(); after(L, p, sc, truoc);
    };
  });
}
function after(L, p, sc, truoc) {
  cleanup?.(); cleanup = null; view = 'xong';
  const n = newToday(), full = n >= LIMIT, today = Object.values(store.day().lessons || {}).sort((a, b) => a.end - b.end), tired = today.length > 1 && today.at(-1).score < today[0].score - 20;
  const done = results(), others = SUBJ.map(s => nextOf(s, done)).filter(Boolean).sort((a, b) => (a.subject === L.subject) - (b.subject === L.subject)), due = mem.dueCards().length;
  const K = kingdom(), nha = K.nha.find(b => b.id === L.id), cu = truoc.nha.find(b => b.id === L.id), c = king.cap(nha.best), dep = truoc.cho.length > K.cho.length ? truoc.cho[0] : null;
  const qua = { ten: nha.ten, khu: king.QUAN[nha.s], cap: city.CAP[c], c, moi: !cu, len: cu && c > king.cap(cu.best), id: L.id, dan: K.dan - truoc.dan, bac: K.bac.i > truoc.bac.i ? K.bac : null, dep: dep && king.SU[dep.k][2], con: K.bac.sau };
  app.innerHTML = ui.cur().closing({ s: L.subject, P, n, K, qua, score: sc, title: L.title, prof: p.name, cards: L.cards.length, due, mission: L.mission.do, h: full ? W().askFull : W().ask, say: W().say[sc >= 85 ? 0 : sc >= 60 ? 1 : 2], list: [[L.title, sc]],
    warn: tired && !full ? 'Your score is slipping compared with earlier. You may be tired. Stopping now costs you nothing.' : '',
    btns: `${due ? `<a class="btn" href="#on">${icon('on')}${W().rev}: ${(n => (+n === 1 ? "# card" : "# cards").replace('#', n))(due)}</a>` : ''}${full ? '' : others.slice(0, 1).map(o => `<a class="btn ${due ? 'alt' : ''}" href="#hoc-${o.id}">${icon(o.subject)}${W().more}: ${esc(o.title.split(':')[0])}</a>`).join('')}<a class="btn alt" href="#nghi">${W().rest}</a>${full ? '' : `<a class="lnk" href="#ban">${W().other}</a>`}` });
  scrollTo(0, 0); city.mount(app, K);
}
async function rest() {
  waiting(); await store.ready; if (view !== 'nghi') return;
  const d = store.day(), ls = Object.entries(d.lessons || {}), t = addDays(dayKey(), 1), tmr = mem.allCards().filter(c => c.due <= t).length, ms = Object.values(d.missions || {}).filter(m => !m.done), done = results(), K = kingdom();
  const mai = SUBJ.map(s => ({ l: nextOf(s, done), c: INDEX.filter(l => l.subject === s && done[l.id]).length })).filter(x => x.l).sort((a, b) => a.c - b.c)[0]?.l;
  app.innerHTML = ui.cur().closing({ end: true, P, n: newToday(), K, h: W().bye, prof: W().boss, list: ls.map(([id, l]) => [title(id), l.score]), due: mem.dueCards().length, mission: ms[0]?.do,
    say: `${ls.length ? `${(n => (+n === 1 ? "# lesson" : "# lessons").replace('#', n))(ls.length)} today.` : 'No lessons yet today.'} ${tmr ? `${(n => (+n === 1 ? "# card" : "# cards").replace('#', n))(Math.min(tmr, mem.DAILY_CARDS))} will be waiting tomorrow.` : ''}`,
    mai: mai && { s: mai.subject, title: mai.title, hook: mai.hook, nha: mai.city?.[1] }, btns: `<a class="btn" href="#thanh-pho">${icon('city')}See the city</a><a class="btn alt" href="#ban">${W().home}</a>` });
  city.mount(app, K);
}

/* ---------- ôn ---------- */
async function review(max = 99, warm = false) {
  waiting(); await store.ready;
  const vw = view, nu = max < 99 && !warm && nugget(); let q = warm ? mem.allCards().sort((a, b) => (a.p ?? 1) - (b.p ?? 1)).slice(0, 1) : mem.dueCards().slice(0, max); const total = q.length; let ok = 0, n = 0;
  if (nu) store.patchDay({ read: 1 }).catch(() => {});
  const five = nu ? `<div class="nam"><h2>${esc(nu.title)}</h2><p>${md(nu.body)}</p><p class="use">${md(nu.use)}</p></div>` : '', gate = h => { app.innerHTML = `<section class="gate">${mask('boss', 'xl')}<div>${h}</div></section>`; }, ve = `<p class="row"><a class="btn" href="#ban">${W().home}</a></p>`;
  if (!total && nu) return gate(`<h1>One thing for today.</h1>${five}${ve}`);
  if (!total) {
    const all = mem.allCards(), nx = all.map(c => c.due).sort()[0], over = mem.overdueTotal();
    return gate(`<h1>${over ? W().on.full : W().on.none}</h1><p>${over ? `${(n => (+n === 1 ? "# card" : "# cards").replace('#', n))(over)} left, saved for tomorrow. At most ${mem.DAILY_CARDS} cards a day.` : all.length ? `Your next card is due ${ngayGiua(nx)}. Reviewing right before you forget is what makes it last.` : 'Take your first lesson. A few days later, cards will ask you about it right as you start to forget.'}</p>${ve}`);
  }
  const next = async () => {
    const c = q[0];
    if (!c) return gate(warm ? `<h1>Your brain is warmed up.</h1><p>This one doesn't affect your review schedule. Now for a new lesson.</p><p class="row"><a class="btn" href="${data().pick || '#ban'}">On to a new lesson</a></p>` : `<h1>${W().on.done(ok, total)}</h1><p>${ok === total ? 'The gap before the next question just got longer.' : 'Forgotten cards come back tomorrow. Forgetting and then remembering is how memory gets stronger.'} You just planted ${(n => (+n === 1 ? "# more tree" : "# more trees").replace('#', n))(total)} in the city.</p>${five}<p class="row"><a class="btn" href="#ban">${W().home}</a><a class="btn alt" href="#thanh-pho">${icon('city')}See the city</a></p>`);
    const L = await lesson(c.lesson).catch(() => null), k = L?.cards.find(x => x.id === c.id);
    if (view !== vw) return;
    if (!k) { q.shift(); return next(); }
    app.innerHTML = `<div class="onp ${c.subject}">${ui.cur().recall({ s: c.subject, subject: P[c.subject].subject, q: md(k.q), note: esc(L.title) + (c.again ? ', asked again' : ''), i: Math.min(n + 1, total), total, canh: canh(meta(L.id)?.canh, L.id) }, `<label class="an" for="ra">What you remember</label><textarea id="ra" rows="3" placeholder="Type what you remember, even a few words"></textarea><p class="nav"><button class="ghost" id="dunno">${W().on.dunno}</button><button class="main" id="flip">${W().on.flip}</button></p><div id="ans" tabindex="-1" role="region" aria-label="Answer"></div>`)}</div>`;
    const flip = known => {
      $('#flip').parentElement.remove(); $('#ra').readOnly = true; app.firstElementChild.classList.add('mo1');
      const rs = warm ? [[8, 'Got it'], [8, 'Forgot']] : c.again ? [[0, 'Still forgot'], [9, 'Got it now']] : known ? [[1, 'Wrong'], [2, 'Got it, barely'], [3, 'Got it'], [4, 'Too easy']] : [[1, 'Forgot']];
      $('#ans').innerHTML = `<div class="ans">${md(k.a)}</div><p class="note">${c.again || warm ? '' : 'Score yourself honestly. Your review schedule depends on it.'} <a href="#hoc-${L.id}">Reread the lesson</a></p><div class="rates">${rs.map(([r, t]) => `<button data-r="${r}">${t}${r && r < 8 ? `<small>ask again in ${(n => (+n === 1 ? "# day" : "# days").replace('#', n))(mem.preview(c.card, r))}</small>` : ''}</button>`).join('')}</div>${hoi.nut(c.subject, 'this card')}`;
      $('[data-hoi]').onclick = e => hoi.mo({ id: L.id, s: c.subject, L, ten: L.title, goi: hoi.GOI1.the, tu: `Review card, already flipped.
Question: ${k.q}
Answer: ${k.a}
The learner recalled: ${$('#ra').value || '(didn\'t remember)'}` }, e.currentTarget);
      $$('[data-r]').forEach(b => (b.onclick = () => {
        hoi.dong(true); const r = +b.dataset.r; q.shift(); if (warm) { save(store.patchDay({ warm: true })); return next(); }
        if (!c.again) { n++; if (r > 1) ok++; const rv = store.day().review || {}; save(mem.rate(c.lesson, c.id, r)); save(store.patchDay({ review: { n: (rv.n || 0) + 1, ok: (rv.ok || 0) + (r > 1) } })); }
        if (r <= 1) q.push({ ...c, again: true });
        next();
      }));
      $('#ans').focus();   // không đặt vào nút chấm: Enter hai lần sẽ tự chấm sai
    };
    $('#dunno').onclick = () => flip(false);
    $('#flip').onclick = () => { if (words($('#ra').value) < 1) { $('#ra').focus(); return toast('Type something first. Pulling it from memory is the part that helps.'); } flip(true); };
    $('#ra').focus({ preventScroll: true }); scrollTo(0, 0);
  };
  next();
}

/* ---------- đấu tập ---------- */
async function sparHome() {
  waiting(); await store.ready; const all = await Promise.all(SUBJ.map(async s => ({ s, khu: king.QUAN[s], subject: P[s].subject, name: P[s].name, l: cas(s, await sparList(s)) }))); if (view !== 'dau') return;
  const tat = live.status.ai === 'off';
  app.innerHTML = ui.cur().dau({ h: W().sp.h, p: W().sp.p, all, win: kingdom().tuong, btn: tat ? '' : `<a class="btn" href="#dau-that">${icon('dau')}Prepare for a real conversation</a>`, lim: tat ? '<p class="lim"><b>This part needs Claude.</b> It can\'t be reached right now. Try reloading the page.</p>' : live.status.ai === 'tay' ? '<p class="lim"><b>Sparring happens in your own Claude.</b> The app copies the role and the rules, you paste them into Claude, then bring the result back here when the round is over.</p>' : '' });
  ui.cur().onMon?.(app);
}
const KINDS = ['never negotiated before', 'skeptical', 'a skilled negotiator', 'refuses to negotiate', 'holds the power', 'a difficult customer', 'a stranger', 'a close friend', 'always thinks they\'re better than others'];
async function spar(id, own) {
  const s = own ? own.subject : id.split('-')[0], sc = own || (await sparList(s)).find(x => x.id === id), p = P[s];
  if (!sc) return go('dau'); sc.subject = s; await store.ready;
  if (view !== 'dau-' + id) return;
  const past = own ? [] : pastRuns(id);
  app.innerHTML = `<div class="sparpg ${s}"><aside><a href="#dau">${mask(s)}</a><h1>${esc(sc.title)}</h1><p>${md(sc.scene)}</p><h3>Your role</h3><p>${md(sc.you)}</p><h3>${W().sp.win}</h3><p>${md(sc.win)}</p><label for="kd">Change the opponent<select id="kd"><option value="">Default: ${esc(sc.type)}</option>${KINDS.map(k => `<option>${k}</option>`).join('')}</select></label>${past.length ? `<h3>You've passed this one</h3><p>${past.map(x => `${viDate(x.day).split(', ')[1]}: <b>${x.score}</b>`).join(', ')}</p>` : ''}</aside>
    <section><div class="chat" id="ch"></div><div id="ctl"></div></section></div>`;
  const ch = $('#ch'), ctl = $('#ctl'), turns = []; let hints = 0, busy = false; const ac = new AbortController(); let quietVoice = () => {}; cleanup = () => { ac.abort(); quietVoice(); live.hush(); };
  const bub = (t, me) => { const e = document.createElement('div'); e.className = 'b ' + (me ? 'me' : 'them'); e.textContent = t; ch.append(e); e.scrollIntoView({ block: 'nearest' }); if (turns.length) ctl.scrollIntoView({ block: 'nearest' }); return e; };
  bub(sc.open);
  if (live.status.ai === 'off') { ctl.innerHTML = '<p class="lim">Claude can\'t be reached right now. Try reloading the page.</p>'; return; }
  if (live.status.ai === 'tay') {
    ctl.innerHTML = `<p>You'll talk with the other side in Claude, up to ${sc.turns} turns. Think about your first line before you go in.</p><p class="row"><button class="main" id="vao">${icon('dau')}Start the round with Claude</button></p>`;
    $('#vao').onclick = async () => { $('#kd').disabled = true; try { const j = await live.sparTron(p, sc, $('#kd').value, ac.signal); if (!ctl.isConnected) return; turns.push(...j.thoai); if (turns[0] && !turns[0].me) turns.shift(); turns.forEach(t => bub(t.text, t.me)); hien(j); } catch (e) { if (ctl.isConnected) { $('#kd').disabled = false; toast(live.explain(e)); } } };
    return;
  }
  ctl.innerHTML = `<textarea id="say" rows="3" placeholder="What do you say?"></textarea><p class="gui"><button class="main" id="send">Send${icon('di')}</button><span id="left"></span></p><p class="phu1"><button class="ghost mic" hidden></button><button class="ghost" id="loa" aria-pressed="false" ${live.status.tts ? '' : 'hidden'}>Hear them speak</button><button class="ghost" id="hint">Ask for a cue (−5)</button><button class="ghost" id="stop" disabled>${W().sp.stop}</button></p><div id="sig"></div>`;
  const say = $('#say'), left = () => sc.turns - turns.filter(t => t.me).length, upd = () => ($('#left').textContent = `${(n => (+n === 1 ? "# turn" : "# turns").replace('#', n))(left())} left`); upd();
  live.bindMic($('.mic', ctl), say);
  let loud = false; quietVoice = live.onVoice(({ state }) => { const b = $('#loa'); if (b && loud) b.textContent = state === 'speaking' ? 'Speaking, tap to mute' : 'Mute'; });
  $('#loa').onclick = e => { loud = !loud; e.target.setAttribute('aria-pressed', loud); e.target.textContent = loud ? 'Mute' : 'Hear them speak'; loud ? live.speak($$('.b.them', ch).at(-1)?.textContent) : live.hush(); };
  const lock = b => { busy = b; $('#send').disabled = b; $('#hint').disabled = b; $('#stop').disabled = b || turns.length < 4; };
  $('#send').onclick = async () => {
    const t = say.value.trim(); if (!t || busy || left() <= 0) return;
    if (live.status.ai !== 'on') return toast('Bringing Claude to the table. Try again in a few seconds.');
    $('#kd').disabled = true; turns.push({ me: true, text: t.slice(0, 1500) }); const mine = bub(t, true); say.value = ''; upd(); lock(true);
    const b = bub('...'); b.classList.add('wait');
    try {
      const r = await live.sparReply(sc, $('#kd').value, turns, left(), x => { b.classList.remove('wait'); b.textContent = x; }, ac.signal);
      b.classList.remove('wait'); b.textContent = r; turns.push({ me: false, text: r }); if (loud) live.speak(r); lock(false); left() <= 0 ? judge() : say.focus({ preventScroll: true });
    } catch (e) { if (!ch.isConnected) return; b.remove(); mine.remove(); turns.pop(); say.value = t; upd(); lock(false); toast(live.explain(e)); }
  };
  say.onkeydown = e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) $('#send').click(); };
  $('#hint').onclick = async () => { if (live.status.ai !== 'on') return; lock(true); try { const h = await live.sparHint(p, sc, turns, ac.signal); hints++; $('#sig').innerHTML = `<p class="hinted">${esc(p.name)}: ${esc(h)}</p>`; } catch (e) { toast(live.explain(e)); } if (ctl.isConnected && $('#send')) lock(false); };
  $('#stop').onclick = () => judge();
  async function judge() {
    ctl.innerHTML = `<p class="wait">${esc(p.name)} is going over this round</p>`;
    try {
      const j = await live.sparJudge(p, sc, turns, ac.signal); if (ctl.isConnected) hien(j);
    } catch (e) { if (!ctl.isConnected) return; ctl.innerHTML = `<p>${esc(live.explain(e))}</p><p><button class="main" id="rj">Score again</button></p>`; $('#rj').onclick = judge; }
  }
  function hien(j) {
      const final = Math.max(0, j.score - 5 * hints);
      ctl.innerHTML = `<div class="sol"><p class="score ${final >= 85 ? 'hi' : final >= 60 ? 'mid' : 'lo'}" style="--s:${final}"><b>${final}</b> points, ${j.win ? 'goal reached' : 'goal not reached'}${hints ? `, minus ${5 * hints} for asking for cues` : ''}</p>${edgeChart(j.edge)}<ul class="rub">${j.items.map(r => `<li><b>${r.got}/${r.max}</b><span>${esc(r.c)}<small>${esc(r.note)}</small></span></li>`).join('')}</ul>
        <h3>${W().sp.turn}</h3>${j.moments.map(m => `<div class="mo"><p>You said: <q>${esc(m.said)}</q></p><p>${esc(m.effect)}</p><p><b>Try:</b> ${esc(m.better)}</p></div>`).join('')}<h3>${W().sp.hid}</h3><p>${md(sc.secret)}</p><p class="big2">${esc(j.lesson)}</p>${past.length ? compare(past[0], { score: final, turns }) : ''}</div><p class="row"><button class="main" id="re">${W().sp.re}</button><a class="btn alt" href="#dau">Pick another situation</a></p>${hoi.nut(s, 'this round')}`;
      $('[data-hoi]', ctl).onclick = e => hoi.mo({ id: 'dau-' + id, s, ten: sc.title, goi: hoi.GOI1.dau, giu: own ? false : undefined, tu: `A finished sparring round, ${final} points, ${j.win ? 'reached' : 'did not reach'} the goal.
Setting: ${sc.scene}
Learner's role: ${sc.you}
You win when: ${sc.win}
What the other side hid: ${sc.secret}
Conversation: ${JSON.stringify([{ kia: sc.open }, ...turns.map(t => (t.me ? { toi: t.text } : { kia: t.text }))])}
Feedback: ${j.items.map(r => `${r.c}: ${r.got}/${r.max}, ${r.note}`).join('; ')}. ${j.lesson}` }, e.currentTarget);
      $('#re').onclick = () => { hoi.dong(true); spar(id, own); };
      save(store.patchDay({ spar: { [uid()]: { id, subject: s, title: sc.title, kind: $('#kd').value || sc.type, score: final, win: j.win, lesson: j.lesson.slice(0, 400), turns: own?.quiet ? [] : turns.map(t => ({ me: t.me, text: t.text.slice(0, 600) })) } } })); if (own) drop();
  }
}

/* ---------- nhật ký ---------- */
const TABS = [['nhat-ky', 'Day by day'], ['tri-nho', 'Memory'], ['gop-y', 'Feedback'], ['dinh-chinh', 'Corrections'], ['sao-luu', 'Backup']];
const khoChung = () => (store.state.chu ? `<h2>Add another Claude account of yours</h2><ol class="steps"><li>Open this page on a computer, click the three dots next to the page title at the top, and choose <b>Share</b>.</li><li>Type the other account's email under <b>Add names or emails</b>, choose <b>Editor</b>, then click Invite.</li><li>Open the invitation with that same account. The app asks one question; choose <b>Mine, share progress</b>.</li></ol><p class="lim">Only invite accounts that belong to you. Anyone with Editor access can read and change all of your progress, including your notes and AI questions. Don't click your company name and don't change Only you, because that opens the page to other people.</p>` : store.state.sua ? `<p class="row"><button class="ghost" id="dkho">${store.state.chung ? 'Split off and study separately' : 'Share progress with the page owner'}</button></p>` : '');
function diary(tab) {
  const ds = store.days(), T = {
    'nhat-ky': () => {
      const t = dayKey(), cells = Array.from({ length: 84 }, (_, i) => { const k = addDays(t, i - 83), d = ds.find(x => x.day === k), n = d ? Object.keys(d.lessons || {}).length + (d.review?.n ? 1 : 0) + Object.keys(d.spar || {}).length + Object.keys(d.remix || {}).length : 0; return `<i class="l${Math.min(4, n)}" title="${viDate(k)}: ${(n => (+n === 1 ? "# activity" : "# activities").replace('#', n))(n)}"></i>`; }).join('');
      const list = ds.filter(d => active(d) || Object.keys(d.missions || {}).length || Object.keys(d.hoi || {}).length);
      return `<div class="heat" role="img" aria-label="Last 12 weeks">${cells}</div>${list.length ? list.map(d => `<article class="dayc"><h3>${viDate(d.day)}</h3>
        ${Object.entries(d.lessons || {}).map(([id, l]) => `<details class="${l.subject}"><summary><b class="sc">${l.score}</b><span>${esc(title(id))}${l.redo ? ' (repeat)' : ''}</span><small>${l.mins} min</small></summary>${l.notes ? `<p><b>Your note:</b> ${esc(l.notes)}</p>` : ''}<ul class="parts">${(l.parts || []).map(x => `<li><b>${x.cold ? 'trial' : x.score}</b><span>${esc(x.title)}<small>${TYPE[x.type]}${x.hint ? ', used a hint' : ''}${x.self ? ', self-scored' : ''}${x.pasted ? ', includes pasted text' : ''}</small>${x.answer ? `<small>${esc(x.answer)}</small>` : ''}</span></li>`).join('')}</ul><p><a href="#hoc-${id}">Reopen the lesson and see every answer</a></p></details>`).join('')}
        ${Object.values(d.spar || {}).map(x => `<details class="${x.subject}"><summary><b class="sc">${x.score}</b><span>Sparring: ${esc(x.title)}</span><small>${esc(x.kind)}</small></summary><p>${esc(x.lesson)}</p><div class="chat">${(x.turns || []).map(u => `<div class="b ${u.me ? 'me' : 'them'}">${esc(u.text)}</div>`).join('')}</div></details>`).join('')}
        ${Object.values(d.remix || {}).map(x => `<details class="${x.subject}"><summary><b class="sc">${x.score}</b><span>New drill: ${esc(title(x.lesson))}</span><small>your own case</small></summary><p>${esc(x.q)}</p>${x.answer ? `<p><b>You wrote:</b> ${esc(x.answer)}</p>` : ''}</details>`).join('')}
        ${Object.entries(Object.values(d.hoi || {}).sort((a, b) => a.at - b.at).reduce((o, h) => ((o[h.lesson] ||= []).push(h), o), {})).map(([id, l]) => `<details class="${l[0].subject}"><summary><b class="sc">${icon('sao')}</b><span>Asked ${esc(P[l[0].subject].name)}: ${esc(id.startsWith('dau-') ? l[0].ten : title(id))}</span><small>${(n => (+n === 1 ? "# question" : "# questions").replace('#', n))(l.length)}</small></summary><dl class="hnk">${l.map(h => `<div><dt>${esc(h.q)}</dt><dd>${md(h.a)}</dd></div>`).join('')}</dl></details>`).join('')}
        ${d.review?.n ? `<p class="ln">Reviewed ${(n => (+n === 1 ? "# card" : "# cards").replace('#', n))(d.review.n)}, ${d.review.ok} remembered right away</p>` : ''}${Object.values(d.missions || {}).filter(m => m.done && !m.skip).map(m => `<p class="ln"><b>In real life:</b> ${esc(m.do)}<br>${esc(m.note)}</p>`).join('')}</article>`).join('') : '<p>No study days yet. Your first one will show up here, with a score for each exercise and your own notes.</p>'}`;
    },
    'tri-nho': () => {
      const c = mem.allCards(), f = mem.forecast(14), mx = Math.max(1, ...f), r = results();
      if (!c.length) return '<p>Finish your first lesson and its memory cards will appear here.</p>';
      const by = SUBJ.map(s => { const cs = c.filter(x => x.subject === s), ls = Object.entries(r).filter(([id]) => id.startsWith(s)); return { s, hieu: ls.length ? ls.reduce((a, [, x]) => a + x[0].score, 0) / ls.length : null, nho: cs.length ? 100 * cs.reduce((a, x) => a + (x.p ?? 0), 0) / cs.length : null, n: cs.length }; }).filter(x => x.n);
      return `<p>Understanding and remembering are two different things. The top bar is your lesson score. The bottom bar is the chance you still remember it today, as estimated by the review schedule.</p>${by.map(x => `<div class="two-b ${x.s}"><h3>${esc(P[x.s].subject)}, ${(n => (+n === 1 ? "# card" : "# cards").replace('#', n))(x.n)}</h3><div class="v-bars"><div><span>Understand</span><i><b style="width:${x.hieu}%"></b></i><em>${fmt(x.hieu)}</em></div><div class="hot"><span>Remember</span><i><b style="width:${x.nho}%"></b></i><em>${fmt(x.nho)}%</em></div></div></div>`).join('')}
        <h2>Cards due over the next 14 days</h2><div class="fc">${f.map((n, i) => `<div><em>${n || ''}</em><i style="height:${Math.round(90 * n / mx)}px"></i><small>${i ? '+' + i : 'today'}</small></div>`).join('')}</div><h2>Weakest cards</h2><ul class="parts">${c.sort((a, b) => a.p - b.p).slice(0, 8).map(x => `<li><b>${fmt(100 * (x.p ?? 0))}%</b><span>${esc(title(x.lesson))}<small>next asked ${ngayGiua(x.due)}</small></span></li>`).join('')}</ul>`;
    },
    'gop-y': () => {
      const fb = ds.flatMap(d => Object.values(d.fb || {}).map(f => ({ ...f, day: d.day })));
      return `<p>${may.gui() ? 'The professors read this before writing new lessons.' : 'Your feedback is on this device and hasn\'t reached the professors yet.'} Lessons rated "Worth it" or higher are left alone. Lessons rated "Not worth it" or "So-so", or with a documented error, must be fixed.</p>${fb.length ? `<ul class="parts">${fb.map(f => `<li><b>${f.use}/5</b><span>${esc(title(f.lesson))}<small>${viDate(f.day)}, ${esc(f.level)}</small>${f.text ? `<p>${esc(f.text)}</p>` : ''}${f.reply ? `<p class="rep"><b>${esc(P[f.subject].name)}:</b> ${esc(f.reply)}</p>` : ''}</span></li>`).join('')}</ul>` : '<p>No feedback yet. After each lesson there\'s a place to speak plainly.</p>'}`;
    },
    'dinh-chinh': () => {
      const fx = ds.flatMap(d => Object.values(d.fixes || {}).map(f => ({ ...f, day: d.day }))), ch = INDEX.filter(l => l.version > 1);
      return `<p>If you spot a mistake, write it here. ${may.gui() ? '' : '<b>For now this note stays on your device and hasn\'t reached the professors.</b> '}The professors go back to the source, then either fix the lesson or explain why it stays. You might be the one who's wrong, and this page will say so plainly.</p><div class="form"><label for="fl">Which lesson<select id="fl">${INDEX.map(l => `<option value="${l.id}">${esc(l.title)}</option>`).join('')}</select></label><label for="ftx">What's wrong, and why you think so<textarea id="ftx" rows="3"></textarea></label><p><button class="main" id="fsend">Send correction</button></p></div>
        ${fx.length ? `<ul class="parts">${fx.map(f => `<li><b>${esc(f.status)}</b><span>${esc(title(f.lesson))}<small>${viDate(f.day)}</small><p>${esc(f.text)}</p>${f.reply ? `<p class="rep"><b>${esc(P[f.subject].name)}:</b> ${esc(f.reply)}</p>` : ''}</span></li>`).join('')}</ul>` : ''}${ch.length ? `<h2>Lessons that have been revised</h2><ul>${ch.map(l => `<li><a href="#hoc-${l.id}">${esc(l.title)}</a>, version ${l.version}${l.fix ? ', figures corrected' : ''}, sources checked ${esc(l.verified)}</li>`).join('')}</ul>` : ''}`;
    },
    'sao-luu': () => `<p>${store.state.mode === 'cloud' ? (store.state.chung ? 'Your progress lives in the app\'s shared storage: every device and every Claude account you\'ve invited as Editor continues from the same place. Only the page owner and those accounts can read it.' : 'Your progress is saved privately to this Claude account and syncs across your devices.') + '</p>' + khoChung() + '<h2>Backup</h2><p>' : store.state.khongKho || store.state.chiXem ? 'Right now your progress exists only in this browser.' : web() ? may.phien() ? 'Your progress is saved to your account. Sign in on any device to continue.' : 'Your progress is saved in this browser. To continue on another device, copy a backup here and restore it there.' : ''} Keep a copy just in case, or to move to another page.</p><div class="form"><textarea id="bk" rows="6" placeholder="Press Get a backup, or paste a backup here"></textarea><p class="row"><button class="main" id="bget">Get a backup</button><button class="ghost" id="bcp">Copy</button><button class="ghost" id="bput">Restore from the box above</button></p></div>`,
  };
  app.innerHTML = `<section class="wrap top nky"><header><h1>${W().di.h}</h1><div class="tabs">${TABS.map(([k], i, _, t = W().di.t[i]) => `<a href="#${k}" ${k === tab ? 'aria-current="page"' : ''}>${t}</a>`).join('')}</div></header><div class="nkb ${tab}">${T[tab]()}</div></section>`;
  if (tab === 'dinh-chinh') $('#fsend').onclick = () => { const t = $('#ftx').value.trim(), l = $('#fl').value; if (words(t) < 3) return $('#ftx').focus(); const L = INDEX.find(x => x.id === l); save(store.patchDay({ fixes: { [uid()]: { lesson: l, subject: L.subject, v: L.version, text: t.slice(0, 800), status: 'new', at: Date.now() } } })); $('#ftx').value = ''; toast(may.gui() ? 'Sent. The professors will reply here.' : 'Saved on this device.'); route(); };
  if (tab === 'sao-luu') {
    const dk = $('#dkho'); if (dk) dk.onclick = () => { dk.disabled = true; store.doiKho(!store.state.chung).then(() => toast('Changed. Reload the page to apply it.'), () => { dk.disabled = false; toast('Couldn\'t change that. Try again later.'); }); };
    $('#bget').onclick = () => { $('#bk').value = store.dump(); };
    $('#bcp').onclick = () => navigator.clipboard.writeText($('#bk').value).then(() => toast('Copied.'), () => { $('#bk').select(); toast('Press Ctrl+C to copy.'); });
    $('#bput').onclick = async () => { try { toast(`${(n => (+n === 1 ? "# item" : "# items").replace('#', n))(await store.restore($('#bk').value))} restored.`); } catch (e) { toast(e instanceof SyntaxError ? 'Part of the backup is missing. Copy the whole thing and try again.' : e.message || 'Couldn\'t restore that.'); } };
  }
}

/* ---------- điều hướng ---------- */
const go = h => { location.hash = h; };
const HOC = h => h.startsWith('hoc-') || SUBJ.includes(h) || ['ban', '', 'viec', 'nghi', 'xong'].includes(h);
function marks(h = view) {
  const n = mem.dueCards().length; $$('[data-due]').forEach(b => { b.hidden = !n; b.textContent = n; });
  $$('[data-nav]').forEach(a => { const k = a.dataset.nav, on = k === h || (k === 'on' && ['nam-phut', 'khoi-dong'].includes(h)) || (k === 'dau' && h.startsWith('dau-')) || (k === 'nhat-ky' && TABS.some(t => t[0] === h)) || (k === 'quan-tri' && h.startsWith('quan-tri-')) || (k === 'ban' && HOC(h)); on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); });
  document.body.dataset.v = h.startsWith('hoc-') || h === 'xong' ? 'hoc' : h.startsWith('dau-') ? 'van' : h === '' ? 'ban' : SUBJ.includes(h) ? 'mon' : h;
  ui.cur().onRoute?.(h, { index: INDEX, P });
}
async function route() {
  const h = decodeURIComponent(location.hash.slice(1)) || 'ban'; view = h; hoi.dong(true); cleanup?.(); cleanup = null; city.kill(); qt.dung();
  if (may.co()) {
    const p = may.phien(); if (!p || p.doi) { document.body.dataset.v = 'vao'; view = 'vao'; $$('[data-nav]').forEach(a => a.removeAttribute('aria-current')); scrollTo(0, 0); return p ? tk.batDoi(app, () => { ui.khung(); location.hash === '#ban' ? route() : go('ban'); }) : tk.cua(app, INDEX); }
  }
  const con = () => view === h, P1 = may.phien();
  if ((/^quan-tri/.test(h) && !may.laAdmin()) || (['xep-hang', 'tai-khoan'].includes(h) && !P1)) return go('ban');
  const v = P1 && h === 'xep-hang' ? () => tk.xepHang(app, con) : P1 && h === 'tai-khoan' ? () => tk.taiKhoan(app) : may.laAdmin() && h === 'quan-tri' ? () => qt.danhSach(app, con, INDEX) : may.laAdmin() && h.startsWith('quan-tri-') ? () => qt.hoSo(app, h.slice(9), INDEX, con) : h.startsWith('hoc-') ? () => learn(h.slice(4)) : h.startsWith('dau-') ? () => (h === 'dau-that' ? prep(app, P, sc => { view = 'dau-that'; spar('that', sc); scrollTo(0, 0); }) : spar(h.slice(4))) : SUBJ.includes(h) ? () => subject(h) : TABS.some(t => t[0] === h) ? () => diary(h) : {
    on: () => review(), 'nam-phut': () => review(5), 'khoi-dong': () => review(1, true), dau: sparHome, nghi: rest, 'thuat-ngu': () => terms.page(app, P, metTerms(), INDEX.length), 'thanh-pho': async () => { waiting(); await store.ready; if (view !== h) return; const D = data(); city.page(app, D.K, { ...D, ke: ghiViec }); },
    'huong-dan': async () => { guide(app, P, live.status.ai, store.state.mode, Math.round(INDEX.reduce((x, l) => x + l.minutes, 0) / INDEX.length)); await store.ready; if (view === h) city.mount(app, kingdom()); }, 'giao-dien': () => ui.picker(app, p => { save(p); p.then(() => { marks('giao-dien'); $$('.gd', app).forEach(b => { b.removeAttribute('aria-busy'); b.setAttribute('aria-pressed', b.dataset.ui === ui.current()); }); toast('Theme changed.'); }, () => {}); }) }[h] || home;
  marks(h); scrollTo(0, 0);
  if (h === 'viec') { view = 'ban'; await v(); return $('#viec')?.scrollIntoView(); }
  try { await v(); } catch (e) { console.error(e); app.innerHTML = '<section class="wrap top"><h1>This page couldn\'t open</h1><p>Check your connection and reload. Saved progress isn\'t lost.</p></section>'; }
}
// Dữ liệu đổi: chỉ vẽ lại trang chỉ-đọc, không đụng vào bài đang làm hay ô đang gõ.
async function refresh() {
  if (may.co() && !may.phien() && view !== 'vao') return route();   // phiên hết hạn
  if (view === 'vao') { if (may.phien()?.doi === false) route(); return; }
  if (may.phien() && (may.phien().doi || !!$('[data-nav=quan-tri]') !== may.laAdmin())) { if (may.phien().doi) return route(); ui.khung(); }
  if (!['hoc', 'van', 'on'].includes(document.body.dataset.v) && ui.nguKhac()) return location.reload();
  const khac = ui.stale(); if (khac && !['hoc', 'van', 'on'].includes(document.body.dataset.v)) { await ui.apply(khac); marks(); if (view === 'giao-dien') route(); }
  marks();
  const bar = $('#bar'), m = store.state, bad = store.rejected();
  bar.hidden = !(m.khongGiu || m.failed || m.stale || m.mode === 'local' || m.mode === 'dead' || bad.length);
  bar.textContent = m.khongGiu ? 'This browser is blocking storage, so closing the page loses your progress. Try a normal window instead of a private one.' : m.chiXem ? 'This account can only view, so your progress stays on this device. Ask the page owner to change you to Editor under Share.' : m.khongKho ? 'Storage can\'t open here, so your progress stays on this device. On a phone, open the link in Safari or Chrome and sign in to claude.ai.' : m.mode === 'local' ? 'Local copy: progress is saved only in this browser, and there are no AI professors.' : m.mode === 'dead' ? 'Lost the connection to storage. Reload the page before you continue.' : 'Couldn\'t get your latest progress. Still trying.';
  if (bad.length) { bar.innerHTML = `${(n => (+n === 1 ? "# item" : "# items").replace('#', n))(bad.length)} not accepted by the server, kept on this device. <button class="lnk" id="bthu">Try again</button><button class="lnk" id="bchep">Copy it out</button><button class="lnk" id="bbo">Discard</button>`; $('#bthu').onclick = () => store.retry().then(() => toast('Saved to the server.'), () => toast('Still not accepted. Please copy it out and paste it under Feedback.')); $('#bchep').onclick = () => navigator.clipboard.writeText(JSON.stringify(bad)).then(() => toast('Copied.'), () => toast('This browser blocks copying.')); $('#bbo').onclick = () => { store.discard(); refresh(); }; }
  else if (m.failed) { bar.innerHTML = `${(n => (+n === 1 ? "# item" : "# items").replace('#', n))(store.waiting())} not on the server yet${m.held ? ', kept on this device and will send again' : '. Keep this page open'}. <button class="lnk" id="luulai">Save again</button>`; $('#luulai').onclick = () => store.flush().then(() => toast('Saved to the server.'), () => toast('Still not through. Your work isn\'t lost, and the app will keep trying.')); }
  const typing = /^(TEXTAREA|INPUT|SELECT)$/.test(document.activeElement?.tagName);
  if (!typing && (view === 'ban' || view === '' || ['nhat-ky', 'tri-nho', 'gop-y'].includes(view)) && !$('details[open]', app)) { const y = scrollY; view === 'ban' || view === '' ? home() : diary(view); scrollTo(0, y); }
}

const start = async () => {
  await ui.apply(ui.saved()); ui.cur().boot?.(app);
  [P, INDEX] = await Promise.all([getJSON('content/professors.json'), getJSON('content/index.json').then(i => i.lessons), terms.load()]); hoi.init(P);
  NUG = (await Promise.all(SUBJ.map(s => getJSON(`content/${s}/_nuggets.json`).catch(() => [])))).flat(); terms.watch(app);
  let tm, sig = ''; const later = () => { clearTimeout(tm); tm = setTimeout(refresh, 60); }; store.subscribe(later);
  addEventListener('hashchange', route);
  const mm = may.co() && location.hash.match(/^#nhan-admin=([0-9a-f]{32})$/);   // link nhận quyền quản trị, dùng một lần
  if (mm) { try { sessionStorage.setItem('ghe5:ma-qt', mm[1]); } catch { /* bỏ qua */ } history.replaceState(null, '', location.pathname + '#ban'); }
  document.addEventListener('click', e => { const b = e.target.closest?.('[data-ngu]'); if (b) { b.disabled = true; pushDrafts(); ui.doiNgu(b.dataset.ngu); } });
  document.addEventListener('click', e => $$('.mth[open]').forEach(d => { if (!d.contains(e.target) || e.target.closest('nav a')) d.open = false; }));
  store.open(() => new Promise(xong => dialog(`<h2>Whose Claude account is this?</h2><p>You've been invited to this app as an Editor. If this is another account of your own, share your progress: scores, review cards, city and journal will be the same in every account.</p><p class="row"><button class="main" data-c="1">Mine, share progress</button><button class="ghost" data-c="">Someone else's, study separately</button></p>`, (d, close) => { d.dataset.hard = 1; $$('[data-c]', d).forEach(b => (b.onclick = () => { close(); xong(!!b.dataset.c); })); }))); route();   // không chờ route: trang bài học tự đợi store.ready
  live.open(later);
  const mq = (() => { try { return sessionStorage.getItem('ghe5:ma-qt'); } catch { return null; } })();
  if (mq && may.phien()) may.goi('nhanadmin', { ma: mq }).then(r => { may.capNhat(r.toi); toast('This account is now an administrator.'); ui.khung(); location.hash = 'quan-tri'; marks(); }, e => toast(e.code === 'khong_duoc' ? 'This link has already been used: the app has an administrator.' : tk.loi(e))).finally(() => sessionStorage.removeItem('ghe5:ma-qt'));
  store.ready.then(() => { if (view === 'sao-luu' && !$('#bk')?.value) diary(view); });   // trang này không tự vẽ lại, để khỏi mất chữ đang dán
  addEventListener('visibilitychange', () => { if (document.hidden) pushDrafts(); });
  let day = dayKey(); setInterval(() => { if (dayKey() !== day) { day = dayKey(); refresh(); } }, 60000);
};
start().catch(e => { console.error(e); app.innerHTML = '<p class="boot">The lessons didn\'t load. Please reload the page.</p>'; });
