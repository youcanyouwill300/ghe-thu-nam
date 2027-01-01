// Lịch ôn: FSRS (thư viện ts-fsrs, mục tiêu nhớ 90%). Căn cứ: knowledge/tri-nho.md
import * as store from './store.js';
import { dayKey, dayDate, daysBetween } from './util.js';

const F = window.FSRS;
const sched = F.fsrs({ request_retention: 0.9, enable_fuzz: false, enable_short_term: false, maximum_interval: 730 });
export const DAILY_CARDS = 12;

const revive = c => ({ ...c, due: new Date(c.due), last_review: c.last_review ? new Date(c.last_review) : undefined });
const freeze = c => JSON.parse(JSON.stringify(c));
const noon = () => dayDate(dayKey());

export const fromScore = s => (s >= 85 ? 3 : s >= 60 ? 2 : 1);
const step = (card, rating) => sched.next(card ? revive(card) : F.createEmptyCard(noon()), noon(), rating).card;

export function plant(lesson, score) {
  const old = store.get('mem_' + lesson.id)?.cards || {};
  const cards = {};
  for (const c of lesson.cards) if (!old[c.id]) cards[c.id] = freeze(step(null, fromScore(score)));
  if (Object.keys(cards).length) return store.patch('mem_' + lesson.id, { k: 'mem', lesson: lesson.id, subject: lesson.subject, cards });
}
export const rate = (lessonId, cardId, rating) => {
  const m = store.get('mem_' + lessonId);
  return store.patch('mem_' + lessonId, { cards: { [cardId]: freeze(step(m.cards[cardId], rating)) } });
};
export const preview = (card, rating) => Math.max(1, step(card, rating).scheduled_days);
export function recall(card) {   // xác suất còn nhớ hôm nay
  try { return sched.retrievability(revive(card), noon()); } catch { return null; }
}
export function allCards() {
  const out = [];
  for (const m of store.all('mem')) for (const [id, c] of Object.entries(m.cards || {})) out.push({ lesson: m.lesson, subject: m.subject, id, card: c, due: dayKey(new Date(c.due)), p: recall(c) });
  return out;
}
export function dueCards() {
  const today = dayKey(), done = store.day().review?.n || 0;
  return allCards().filter(c => c.due <= today).sort((a, b) => (a.p ?? 0) - (b.p ?? 0)).slice(0, Math.max(0, DAILY_CARDS - done));
}
export const overdueTotal = () => allCards().filter(c => c.due <= dayKey()).length;
export function forecast(n = 14) {
  const t = dayKey(), out = Array(n).fill(0);
  for (const c of allCards()) { const i = Math.max(0, daysBetween(t, c.due)); if (i < n) out[i]++; }
  return out;
}
// Đường nhớ minh hoạ cho trang Hướng dẫn, tính bằng đúng công thức đang dùng
export function demoCurve(n) {
  const at = d => new Date(2026, 0, 1 + d, 12), R = (c, d) => sched.retrievability(c, at(d));
  const first = sched.next(F.createEmptyCard(at(0)), at(0), 3).card, no = [], ye = [], hit = [];
  let c = first;
  for (let d = 0; d <= n; d++) {
    no.push([d, R(first, d)]); ye.push([d, R(c, d)]);
    if (d && at(d) >= c.due && d < n) { c = sched.next(c, at(d), 3).card; hit.push(d); ye.push([d, 1]); }
  }
  return { no, ye, at: hit };
}
