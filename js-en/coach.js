// Chuẩn bị cuộc nói chuyện có thật, và so tay nghề giữa hai lần đấu cùng một ca.
import { $, esc, md, viDate, addDays, dayKey, words, toast } from './util.js';
import * as store from './store.js';
import * as live from './live.js';

export const pastRuns = id => store.days().flatMap(d => Object.values(d.spar || {}).filter(x => x.id === id).map(x => ({ ...x, day: d.day })));   // mới nhất trước
// Ca đã đấu cách đây ít nhất 28 ngày và chưa đấu lại: rủ đấu lại để thấy mình khác đi chỗ nào
export function retest() {
  const last = {};
  for (const d of store.days()) for (const x of Object.values(d.spar || {})) if (x.id !== 'that' && !last[x.id]) last[x.id] = { ...x, day: d.day };
  return Object.values(last).filter(x => x.day <= addDays(dayKey(), -28)).sort((a, b) => (a.day < b.day ? -1 : 1))[0];
}
export function compare(old, now) {
  const mine = t => (t || []).filter(x => x.me).map(x => `<p>${esc(x.text)}</p>`).join('');
  const d = now.score - old.score;
  return `<h3>Compared with last time</h3><p>${viDate(old.day)}: ${old.score} points. Today: ${now.score} points${d ? `, ${d > 0 ? 'up' : 'down'} ${Math.abs(d)}` : ''}. One round doesn't tell the whole story, so look at how you open and what you ask.</p><div class="so2"><div><b>You last time</b>${mine(old.turns)}</div><div><b>You today</b>${mine(now.turns)}</div></div>`;
}
const F = [['who', 'Who are they, and what are they like?', 'For example: my direct manager, quiet, nervous about going over budget'], ['what', 'What do you need to talk about?', 'For example: asking to move to a four-day week'], ['want', 'What result do you want?', 'For example: a two-month trial'], ['fear', 'What worries you most?', 'For example: they say "let\'s revisit this later" and nothing happens']];
const TK = 'ghe5:that';   // ca vừa dựng, giữ trên máy này tới khi chấm xong, để tải lại trang không mất
export const drop = () => { try { localStorage.removeItem(TK); } catch { /* bỏ qua */ } };
const show = (app, sc, play) => {
  app.innerHTML = `<section class="wrap top ${sc.subject}"><h1>${esc(sc.title)}</h1><p>${md(sc.scene)}</p>${sc.prep.length ? `<h2>Have these ready</h2><ol class="steps">${sc.prep.map(x => `<li>${esc(x)}</li>`).join('')}</ol>` : ''}<p class="row"><button class="main" id="p-in">Start practicing</button><button class="ghost" id="p-new">Build another case</button></p></section>`;
  $('#p-in').onclick = () => play(sc); scrollTo(0, 0);
};
export function prep(app, P, play) {
  let old = null; try { old = JSON.parse(localStorage.getItem(TK)); } catch { /* bỏ qua */ }
  if (old?.title && Array.isArray(old.prep)) { show(app, old, play); $('#p-new').onclick = () => { drop(); prep(app, P, play); }; return; }
  app.innerHTML = `<section class="wrap top"><h1>Prepare for a real conversation</h1><p>Keep it short. A professor turns that person into a sparring case, with something to hide, so you can practice before the real meeting.</p><p class="lim"><b>Don't type real names, phone numbers, account numbers or client files.</b> A role and a personality are enough. The app can catch phone numbers, but it can't recognize names.</p>
    <div class="form">${F.map(([k, l, h]) => `<label for="p-${k}">${l}<textarea id="p-${k}" rows="2" placeholder="${esc(h)}"></textarea></label>`).join('')}<label for="p-s">Who should coach you<select id="p-s"><option value="sales">${esc(P.sales.name)}: money, prices, terms</option><option value="social">${esc(P.social.name)}: relationships, hard conversations</option></select></label><label class="ck"><input type="checkbox" id="p-q"> Don't keep the conversation. The journal will only record the score and one comment.</label><p class="note">If you leave this unchecked, the conversation is kept in your journal, where only you can read it.</p><p><button class="main" id="p-go">Build this case</button></p></div></section>`;
  $('#p-go').onclick = async () => {
    const f = Object.fromEntries(F.map(([k]) => [k, $('#p-' + k).value.trim().slice(0, 500)])), miss = F.find(([k]) => words(f[k]) < 2);
    if (miss) { $('#p-' + miss[0]).focus(); return toast('Add a few words to this box first.'); }
    if (Object.values(f).some(t => /\d{3}[-. ]?\d{2,3}[-. ]?\d{4}/.test(t))) return toast('This looks like a phone or file number. Take it out and try again.');
    if (!live.co()) return toast('Calling Claude. Try again in a few seconds.');
    const s = $('#p-s').value, b = $('#p-go'); b.disabled = true; b.textContent = `${P[s].name} is building the case`;
    try {
      const sc = { ...(await live.prepare(P[s], f)), subject: s, quiet: $('#p-q')?.checked || false }; if (!b.isConnected) return;
      try { localStorage.setItem(TK, JSON.stringify(sc)); } catch { /* bỏ qua */ }
      show(app, sc, play); $('#p-new').onclick = () => { drop(); prep(app, P, play); };
    } catch (e) { if (b.isConnected) { b.disabled = false; b.textContent = 'Build this case'; } toast(live.explain(e)); }
  };
}
