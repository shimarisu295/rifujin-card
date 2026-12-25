// ===== 画面 =====
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[<>&"'`]/g, '');
const ic = k => `<div class="ic">${sk(ART[k])}</div>`;
// sec: 1=条件は塗りつぶし / 2=条件も見せる
const SCRIB = 'l 0 8 40 3 80 9 120 3 160 9 200 4 236 9;l 2 14 50 9 100 15 150 9 236 14';
const big = (k, sec = 2, slap, id = 0) => { const d = D[k], hid = d.s && sec !== 2;
  return `<div class="big pen ${d.st ? 'st' : ''} ${THREAT.includes(k) ? 'thr' : ''} ${slap ? 'slap' : ''}"><h2>${d.n}</h2>${ic(k)}<p>${d.x}${d.s ? hid ? `<span class="hid" role="img" aria-label="条件は塗りつぶされている">${sk(SCRIB, '0 0 236 18')}</span>` : `<br><span class="sec">${d.s}</span>` : ''}</p>${hid ? '' : `<p class="fl">${d.f[id % d.f.length]}</p>`}<div class="ty">${d.t}${d.st && d.t !== '星' ? '・星' : ''}</div></div>`; };
const tape = (t, w) => `<p class="tape ${w ? 'warn' : ''}">${t}</p>`;
const msg = (t, w) => `<p id="msg" class="${w ? 'warn' : ''}">${t}</p>`;
const stage = h => { $('stage').innerHTML = h; };
const held = () => $('stage').querySelector('.big')?.outerHTML.replace('slap', '');
const mini = p => p.front.map(c => `<button class="pen ${THREAT.includes(c.k) ? 'th' : D[c.k].st ? 'st' : ''}" data-k="${c.k}" data-i="${c.id}" aria-label="${D[c.k].n}">${sk(ART[c.k])}</button>`).join('');

// ----- 1人ぶんの画面。V（その人から見える盤面）だけを見て描く -----
const S = {
  V: null, sel: null, asking: null, choosing: null, status: '', solo: true, tally: {n: 0, w: 0}, reply: () => {}, tap: () => {},
  reset(solo, reply, tap = () => {}) { Object.assign(this, {V: null, sel: null, asking: null, choosing: null, status: '', solo, reply, tap}); $('ctl').innerHTML = ''; stage(''); $('out').hidden = $('end').hidden = true; },
  get me() { return this.V.P[this.V.me]; },
  nm(i) { return i === this.V.me ? 'あなた' : this.V.P[i].name; },
  draw() {
    const V = this.V; if (!V) return;
    const foes = V.P.map((_, j) => V.P[(V.me + j) % V.P.length]).slice(1);
    $('foes').style.gridTemplateColumns = `repeat(${foes.length},minmax(0,1fr))`;
    $('foes').className = foes.length > 3 ? 'many' : '';
    $('foes').innerHTML = foes.map(p => `<div class="foe ${p.alive ? '' : 'dead'} ${V.cur === p.i && p.alive ? 'now' : ''}">${p.pts ? `<div class="pt">${p.pts}点</div>` : ''}${p.alive ? `<div class="bk pen" aria-label="手札${p.n}枚">${p.n}</div>` : ''}<div class="face">${face(p)}</div><div class="nm"><b>${p.name}</b>${p.off ? '<i>切断中</i>' : p.ai ? `<i>${PERSONA[p.ai].d}</i>` : ''}</div><div class="fr">${mini(p)}</div></div>`).join('');
    $('bar').innerHTML = [...V.clocks.map(n => ['clock', `目覚まし あと${n}`]), V.abe && ['abeko', 'あべこべ中'], V.sold && ['urikir', '売り切れ'], V.goal === 100 && ['manten', '100点必要']].filter(Boolean).map(([k, t]) => `<button class="tag" data-k="${k}">${t}</button>`).join('') + `<span id="deck">山札 ${V.deck}枚</span>`;
    const m = this.me;
    $('me').className = V.cur === m.i && m.alive ? 'now' : '';
    $('me').innerHTML = `<div class="nm"><b>${this.solo ? 'あなた' : m.name}</b></div>${m.pts ? `<div class="pt">${m.pts}点</div>` : ''}<div class="fr">${mini(m)}</div>`;
    if (!this.asking) this.hand();
  },
  hand() {
    const V = this.V, m = this.me, can = this.choosing;
    if (!m.alive) { $('ctl').innerHTML = `<div id="ask"><p>あなたは負けました<small>${this.solo ? '残りは早送りで見られます' : this.status || '最後まで見届けましょう'}</small></p>${this.solo ? '<div class="act"><button class="btn pen main" data-next>次の1戦へ</button></div>' : ''}</div>`; return; }
    const x = $('hand')?.scrollLeft || 0;
    if (!V.hand.some(c => c.id === this.sel?.id)) this.sel = null;
    const sel = this.sel, idle = this.status || (V.cur !== null && V.cur !== V.me ? `${V.P[V.cur].name}の番` : '…');
    $('ctl').innerHTML = `<div id="hand" class="${V.hand.length > 3 ? 'many' : ''}">${V.hand.map(c => `<button class="cd pen ${D[c.k].st ? 'st' : ''} ${c.id === sel?.id ? 'on' : ''}" data-id="${c.id}"><span>${D[c.k].n}</span>${ic(c.k)}<i class="ln"></i></button>`).join('')}</div>${can?.ms ? this.bar(can) : ''}<div class="act"><button class="btn pen ${can && sel ? 'main' : ''}" data-play ${can && sel ? '' : 'disabled'}>${can ? sel ? `「${D[sel.k].n}」を出す` : '出すカードを選ぶ' : idle}</button></div>`;
    $('hand').scrollLeft = x;
  },
  bar(a) { return `<div class="time"><i style="animation-duration:${a.ms}ms;animation-delay:-${Date.now() - a.at}ms"></i></div>`; },
  help() { const t = this.me.front.find(c => THREAT.includes(c.k)); return t && D[t.k].n; },
  recv(m) {
    if (m.v) this.V = m.v;
    if (['ev', 'ask', 'choose'].includes(m.t)) $('end').hidden = true;
    if (m.t === 'ev') { if (m.ev !== 'draw') { this.asking = this.choosing = null; } this.status = ''; this.show(m.ev, m.d); }
    if (m.t === 'ask') { this.asking = {...m, at: Date.now()}; this.choosing = null; this.ask(m.q); }
    if (m.t === 'choose') { this.choosing = {...m, at: Date.now()}; this.asking = null; this.sel = null; const h = this.help(); $('out').hidden = true; stage(h ? msg(`「${h}」を今すぐ何とかしないと負け`, 1) : msg('あなたの番。1枚選んで出す')); this.draw(); }
    if (m.t === 'stop') { this.asking = this.choosing = null; this.draw(); }
    if (m.t === 'wait') { this.status = m.names.length > 2 ? `あと${m.names.length}人が考え中` : m.names.length ? `${m.names.join('と')}が考え中` : ''; if (!this.asking && !this.choosing && this.V) this.hand(); }
  },
  ask(q) {
    $('out').hidden = true;
    if (q.card) stage(tape(q.by === this.V.me ? 'あなたのカード' : `${this.nm(q.by)}のカード`) + big(q.card.k, q.by === this.V.me ? 2 : 1, 0, q.card.id));
    this.draw();
    const cut = q.kind === 'cut', a = this.asking;
    const pic = o => q.kind === 'target' ? `<div class="face">${face(this.V.P[o.v])}</div>` : q.kind === 'jan' ? `<div class="ic">${sk(HANDS[o.v])}</div>` : '';
    $('ctl').innerHTML = `<div id="ask"><p>${q.title}${q.note ? `<small>${q.note}</small>` : ''}</p>${a.ms ? this.bar(a) : ''}<div class="ops ${q.opts.length > 4 && q.kind === 'target' ? 'five' : ''}">${q.opts.map((o, i) => `<button class="btn pen ${cut && o.v ? 'main' : ''}" data-o="${i}">${pic(o)}${o.l}</button>`).join('')}</div></div>`;
  },
  answer(i) { const a = this.asking; if (!a) return; this.asking = null; $('ctl').innerHTML = ''; this.status = 'ほかの人を待っています'; this.draw(); this.reply({t: 'ans', id: a.id, v: i}); },
  playSel() { const a = this.choosing; if (!a || !this.sel) return; this.choosing = null; const id = this.sel.id; this.hand(); this.reply({t: 'ans', id: a.id, v: id}); },
  show(ev, d) {
    const V = this.V, mine = d.p === V.me; $('out').hidden = true;
    this.draw();
    if (ev === 'start') stage(msg(`手札は2枚。さあ、始まった`));
    if (ev === 'turn') stage(msg(`${this.nm(d.p)}の番`));
    if (ev === 'draw' && mine) $('hand')?.scrollTo({left: 999, behavior: 'smooth'});
    if (ev === 'play') { this.sel = null; stage(tape(`${this.nm(d.p)}が出した`) + big(d.c.k, mine ? 2 : 1, 1, d.c.id)); }
    if (ev === 'put') {
      if (mine && V.cur !== V.me && (THREAT.includes(d.c.k) || ['fusen', 'nebuso'].includes(d.c.k))) stage(tape('あなたの前に来た！', 1) + big(d.c.k, 2, 0, d.c.id));
      else if (d.p !== undefined && d.p !== V.me) { const t = `${this.nm(d.p)}の前に「${D[d.c.k].n}」`; stage(held() ? tape(t) + held() : msg(t)); }
    }
    if (ev === 'note') stage(held() ? tape(d.t) + held() : msg(d.t));
    if (ev === 'reveal') {
      const row = b => `<div class="rev">${d.r.map(x => `<div class="pen ${b && x.bad ? 'bad' : ''}"><small>${this.nm(x.i)}</small>${x.l}</div>`).join('')}</div>`;
      stage(d.phase ? row(1) + msg(d.verdict, 1) + (D[d.c.k].s ? `<p class="after">${D[d.c.k].f[0]}</p>` : '') : msg(`「${D[d.c.k].n}」`) + row(0));
    }
    if (ev === 'cut') stage(tape(`${this.nm(d.p)}が割り込んだ！`, 1) + big(d.k, 2, 1));
    if (ev === 'saved') stage(tape(`${this.nm(d.p)}は助かった`) + big('kakina', 2, 1));
    if (ev === 'out') {
      const o = $('out'); o.className = 'over x-' + d.a; o.hidden = false;
      o.innerHTML = `<div class="row">${d.ps.map(i => `<div class="who"><div class="body">${body(V.P[i])}</div>${this.nm(i)}</div>`).join('')}</div><h2>${d.why}</h2>`;
    }
    if (ev === 'end') {
      const w = d.winners, good = w.includes(V.me); this.tally.n++; this.tally.w += good;
      const e = $('end'); e.className = 'over ' + (good ? 'good' : ''); e.hidden = false;
      e.innerHTML = `<h2>${good ? (w.length > 1 ? '一緒に勝ち！' : 'あなたの勝ち！') : w.length ? `${w.map(i => V.P[i].name).join('と')}の勝ち` : '全員負け'}</h2><div class="pic">${(w.length ? w : V.P.map(p => p.i)).map(i => `<div>${body(V.P[i])}</div>`).join('')}</div><p class="why">${d.why}<br>${this.tally.n}戦して${this.tally.w}勝</p>`
        + (this.solo ? '<button class="btn pen main" data-next>もう1戦</button><button class="how" data-title>タイトルへ</button>' : d.host ? '<button class="btn pen main" data-again>もう1戦</button><button class="how" data-room>部屋に戻る</button>' : '<p class="why">部屋の主が、次を始めるのを待っています</p>');
    }
  },
};

// ===== 進行役（ルールを動かすスマホだけで動く。CPU戦でも同じものを使う） =====
const MASK = {yubiO: 'yubiE', janC: 'janG', janP: 'janG', boxN: 'boxH', boxE: 'boxH'}; // 伏せカードの正体は、公開まで送らない
const WAIT = {start: 900, turn: 550, draw: 0, play: 3000, put: 900, note: 1400, cut: 1700, saved: 1700, out: 2500};
class Host {
  // seats: [{name, human, ai, face, send(msg), off()}]
  constructor(seats, multi) { this.seats = seats; this.multi = multi; this.dead = false; this.pend = new Map(); this.n = 0; this.G = new Game({players: seats, ui: this}); }
  run() { return this.G.run().catch(e => { if (e !== 'stop') { console.error(e); throw e; } }); }
  view(p) {
    const G = this.G;
    return {me: p.i, cur: G.cur ? G.cur.i : null, deck: G.deck.length, clocks: G.clocks.map(c => c.left), abe: !!G.abe, sold: !!G.sold, goal: G.goal,
      P: G.P.map(q => ({i: q.i, name: q.name, ai: q.ai, face: q.face, alive: q.alive, n: q.hand.length, pts: G.pts(q), front: q.front.map(({id, k}) => ({id, k})), off: !!this.seats[q.i].off?.()})), hand: p.hand.map(({id, k}) => ({id, k}))};
  }
  card(c, own) { return c && {id: c.id, k: own ? c.k : MASK[c.k] || c.k}; }
  post(p, m) { m.v = this.view(p); const s = this.seats[p.i]; s.send(m); }
  cast(ev, d) {
    for (const p of this.G.P) if (p.human) {
      const o = {}; for (const [k, v] of Object.entries(d)) o[k] = k === 'p' ? v?.i : k === 'c' ? this.card(v, v && (d.p === p && ev === 'play' || ev !== 'play')) : k === 'ps' ? v.map(q => q.i) : k === 'r' ? v.map(x => ({i: x.p.i, l: x.l, bad: ev === 'reveal' && d.phase ? x.bad : false})) : v;
      if (ev === 'reveal' && !d.phase) { delete o.verdict; o.c = this.card(d.c, false); }
      if (ev === 'end') o.host = !!this.seats[p.i].host;
      const m = {t: 'ev', ev, d: o}; this.seats[p.i].last = m; this.post(p, m);
    }
  }
  wait(ms) {
    if (!this.G.P.some(p => p.human && p.alive)) ms *= this.multi ? .7 : .4;
    return new Promise((ok, no) => { const end = () => { clearTimeout(t); this.skip = null; this.dead ? no('stop') : ok(); }; const t = setTimeout(end, ms); this.skip = end; });
  }
  tap() { if (!this.multi) this.skip?.(); }
  stop() { this.dead = true; this.skip?.(); for (const r of [...this.pend.values()]) r.stop(); }
  async on(ev, d) {
    if (this.dead) throw 'stop';
    if (ev === 'end') return this.cast('end', {winners: this.G.winners.map(p => p.i), why: this.G.why});
    if (ev === 'put' && d.p?.human && d.p !== this.G.cur) { this.cast(ev, d); return this.wait(1500); }
    if (ev === 'reveal') { this.cast(ev, {...d, phase: 0}); await this.wait(1100); this.cast(ev, {...d, phase: 1}); return this.wait(2600); }
    this.cast(ev, d);
    const ms = ev === 'play' && d.p.human && !this.multi ? 900 : WAIT[ev] ?? 900;
    if (ms) await this.wait(ms);
  }
  // 返事を待つ。時間切れ・切断のときは代わりに決める
  request(p, m, ms, parse, auto) {
    return new Promise((ok, no) => {
      const id = ++this.n, end = v => { clearTimeout(t); clearInterval(w); this.pend.delete(id); this.status(); this.dead ? no('stop') : ok(v); };
      const late = () => { this.seats[p.i].send({t: 'stop'}); end(auto()); };
      const t = ms ? setTimeout(late, ms + 600) : 0, from = Date.now();
      const w = setInterval(() => { if (this.seats[p.i].off?.() && Date.now() - from > 2500) late(); }, 1000);
      const rec = {p, msg: {...m, id, ms}, from, ms, stop: () => end(), got: v => { const r = parse(v); if (r !== undefined) end(r); }};
      this.pend.set(id, rec); this.post(p, {...rec.msg}); this.status();
    });
  }
  status() {
    if (!this.multi || this.dead) return;
    const names = [...new Set([...this.pend.values()].filter(r => r.msg.q?.kind !== 'cut').map(r => r.p.name))];
    for (const s of this.seats) if (s.human) s.send({t: 'wait', names});
  }
  ask(p, q) {
    const {kind, title, note, opts, by, card} = q;
    const sq = {kind, title, note, opts, by: by?.i, card: this.card(card, by === p)};
    const ms = kind === 'cut' ? 7000 : this.multi ? 25000 : 0;
    return this.request(p, {t: 'ask', q: sq}, ms, i => opts[i]?.v, () => kind === 'cut' ? 0 : this.G.pick(opts).v);
  }
  choose(p) { return this.request(p, {t: 'choose'}, this.multi ? 45000 : 0, id => p.hand.find(c => c.id === id), () => this.G.pick(p.hand)); }
  answer(i, m) { const r = this.pend.get(m.id); if (r && r.p.i === i) r.got(m.v); }
  // つなぎ直した人に、今の画面を送り直す
  resync(i) {
    const p = this.G.P[i], s = this.seats[i]; if (s.last) this.post(p, s.last);
    for (const r of this.pend.values()) if (r.p === p) this.post(p, {...r.msg, ms: r.ms ? Math.max(500, r.ms - (Date.now() - r.from)) : 0});
  }
}

// ===== CPU戦 =====
let host = null;
function open() { $('title').hidden = $('room').hidden = true; $('end').hidden = $('out').hidden = true; $('game').inert = false; }
function crash() { stage(msg('カードが絡まって動かなくなった。次の1戦へ進んでください', 1)); $('ctl').innerHTML = `<div id="ask"><div class="act"><button class="btn pen main" ${S.solo ? 'data-next' : 'data-room'}>${S.solo ? '次の1戦へ' : '部屋に戻る'}</button></div></div>`; }
function solo() {
  host?.stop(); open();
  const h = host = new Host([{name: 'あなた', human: true, face: 'me', send: m => { if (host === h) S.recv(m); }}, ...Game.cpus(3)], false);
  S.reset(true, m => h.answer(0, m), () => h.tap());
  h.run().catch(crash);
}
function home() { host?.stop(); host = null; $('title').hidden = false; $('room').hidden = $('end').hidden = $('out').hidden = true; $('game').inert = true; }

const pop = h => { $('pop').innerHTML = h + '<button class="btn pen main">閉じる</button>'; $('pop').hidden = false; };
const HOW = `<div class="txt pen"><p>自分の番に<b>1枚引いて、1枚出す</b>。カードに書いてあることが、そのまま起きます。</p><p>最後の1人になるか、カードの効果で勝てば勝ち。<b>15点</b>ためても勝ちです。</p><p>赤い枠のカードが前に来たら、<b>自分の番の終わりまでに</b>対策カードで追い払わないと負けます。</p><p>黄色い名前のカードは星つき。だいたいひどいことが起きます。</p><p>前に置いてあるカードは、タップで説明が見られます。1人で遊ぶときは、演出もタップで先に進みます。</p></div>`;

$('start').onclick = () => { S.tally = {n: 0, w: 0}; solo(); };
$('how').onclick = () => pop(HOW);
$('app').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!$('pop').hidden) { if (b || e.target.id === 'pop') $('pop').hidden = true; return; }
  if (!b) { if (e.target.closest('#stage,#out,#foes,#me')) S.tap(); return; }
  const s = b.dataset;
  if (s.next !== undefined) return solo();
  if (s.title !== undefined) return home();
  if (s.k) return pop(big(s.k, 2, 0, +s.i || 0));
  if (s.o !== undefined) return S.answer(+s.o);
  if (s.id) { const c = S.V.hand.find(c => c.id === +s.id); if (!c) return; if (!S.choosing) return pop(big(c.k, 2, 0, c.id)); S.sel = c; S.hand(); const h = S.help(); return stage((h ? tape(`「${h}」が来ている！`, 1) : '') + big(c.k, 2, 0, c.id)); }
  if (s.play !== undefined) return S.playSel();
  Room?.click?.(s);
});
$('hero').innerHTML = sk(FACE.nechi + TRUNK + ';fc 92 24 15 14;rl 102 12 128 -14;rl 94 8 108 -18;rl 108 22 134 6;l -38 60 -14 54 -8 92 -32 98 -38 60;l -30 70 -18 68;rs -28 82 -22 76 -16 84;s -14 72 4 70 26 98;l -44 146 134 146;fs 112 146 118 140 130 140 136 146 112 146', '-48 -20 186 172');
