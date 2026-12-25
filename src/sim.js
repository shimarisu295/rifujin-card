const fs = require('fs'), vm = require('vm');
vm.runInThisContext(fs.readFileSync(__dirname + '/engine.js', 'utf8') + ';globalThis.Game=Game;globalThis.D=D;');
(async () => {
  const deck = Object.values(D).reduce((s, d) => s + (d.c || 1), 0), star = Object.values(D).filter(d => d.st).length;
  console.log('枚数', deck, '星', star);
  const N = 20000; let turns = [], why = {}, played = {}, none = 0, multi = 0, lap1 = 0, wins = {}, errs = 0;
  for (let i = 0; i < N; i++) {
    const g = new Game({human: false, ui: null});
    const op = g.play.bind(g); g.play = (p, c) => { played[c.k] = (played[c.k] || 0) + 1; return op(p, c); };
    await g.run();
    turns.push(g.turns); if (g.turns <= 4) lap1++;
    const w = g.winners.length ? g.why.replace(/\d+/g, 'N') : '全滅'; why[w] = (why[w] || 0) + 1;
    if (!g.winners.length) none++; if (g.winners.length > 1) multi++;
    for (const p of g.winners) wins[p.ai] = (wins[p.ai] || 0) + 1;
    const n = g.deck.length + g.trash.length + g.clocks.length + (g.abe ? 1 : 0) + (g.sold ? 1 : 0) + g.P.reduce((s, p) => s + p.hand.length + p.front.length, 0);
    if (n !== deck) { errs++; if (errs < 4) console.log('枚数ずれ', n, g.why); }
  }
  turns.sort((a, b) => a - b);
  console.log('平均ターン', turns.reduce((a, b) => a + b) / N, '中央', turns[N / 2], '90%', turns[N * .9 | 0], '最大', turns[N - 1], '1周目終了', lap1 / N, '全滅', none / N, '複数勝者', multi / N, 'ずれ', errs);
  console.log(wins); console.log(Object.entries(why).sort((a, b) => b[1] - a[1]).map(([k, v]) => (v / N * 100).toFixed(1) + '% ' + k).join('\n'));
  console.log('未使用', Object.keys(D).filter(k => !played[k]));
})();
