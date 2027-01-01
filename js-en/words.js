// Lời dùng chung cho cả năm giao diện. Khác nhau ở bố cục và cách dùng, không khác ở tên gọi, nên đổi giao diện không phải học lại.
const T = {
  rev: 'Start review', dau: 'Start sparring', boss: 'Quản Thành', home: 'Back to home', path: 'Path', go: 'Next lesson', withP: n => `Spar with ${n}`,
  start: 'Start', nx: 'Next', see: ['Look first, guess first', 'You haven\'t read anything yet. What is this picture about? Answer in your head, then move on.'], seen: 'I\'ve guessed, move on', idea: 'What\'s going on', core: 'Core idea', use: 'Put it to use', drill: 'On to the drills',
  cold: 'Step into the scene before the lesson. This one isn\'t scored, so go with your gut.', close: 'Before you go', end: 'Finish the lesson', pts: 'points', giua: 'You\'re halfway there.',
  full: ['That\'s five for today.', 'Lesson six opens tomorrow. The five things you just learned need time out in the real world, and that\'s where the value is.'],
  ask: 'Keep going, or stop?', askFull: 'Five done. Time to rest.', more: 'Keep learning', rest: 'Stop here', other: 'Pick another subject', bye: 'See you tomorrow.',
  say: ['You understand it. Understanding isn\'t remembering yet: in a few days a card will ask.', 'You have the frame, with a few gaps. Review cards will check back soon.', 'This one hasn\'t sunk in. You\'ll see it again tomorrow, and remembering it then is when the learning happens.'],
  on: { none: 'Nothing is about to fade.', full: 'You\'ve reviewed enough for today.', done: (a, b) => `${a} of ${b} remembered right away.`, dunno: 'Don\'t remember', flip: 'Show answer' },
  sp: { h: 'Sparring', p: 'The AI plays a real person with hidden motives and other options. There\'s no answer key. When the round ends, a professor goes over it line by line.', stop: 'Stop and score', win: 'You win when', turn: 'Lines that shifted the edge', hid: 'What they were hiding', re: 'Play again, different personality' },
  di: { h: 'Journal', t: ['Day by day', 'Memory', 'Feedback', 'Corrections', 'Backup'] }, ms: 'Real-life tasks waiting for your report', tell: 'Report back',
};
export const W = () => T;
