// ===== ルールと進行（画面には触らない。自動対戦のテストにも使う） =====
// カード定義: f=ひとこと n=名前 t=種類 x=説明 s=伏せる条件 st=星つき pt=点数 vs=追い払える脅威 c=枚数
const D = {
  tako:   {n:'大ダコ', t:'脅威', x:'誰か1人の前に、大ダコを連れてくる。次にその人の番が終わるまでに追い払えないと、足にからまれて負け。', f:['8本のうち7本は、とても礼儀正しい。'], die:'大ダコに連れて行かれた', a:'fall'},
  hachi:  {n:'ハチの巣', t:'脅威', x:'誰か1人の前に、ハチの巣をそっと置いて逃げる。その人は自分の番の終わりまでに片づけないと、刺されて負け。', f:['はちみつが取れるかも、と言った人から走り出した。'], die:'ハチに追われて帰ってこない', a:'fly'},
  kumo:   {n:'真っ黒な雲', t:'脅威', x:'誰か1人の頭上にだけ、真っ黒な雲を浮かべる。その人の番の終わりまで居座ると、土砂降りで流されて負け。', f:['降水確率は、あなただけ100%です。'], die:'自分だけ土砂降りで流された', a:'fall'},
  gomu:   {n:'巨大消しゴム', t:'脅威', x:'誰か1人の前に、人より大きい消しゴムを立てる。その人の番の終わりまでにどかせないと、きれいに消されて負け。', f:['カバーには「よく消えます」と書いてある。本当によく消える。'], die:'きれいに消された', a:'erase'},
  ami:    {n:'虫とり網', t:'対策', vs:['tako','hachi'], x:'自分の前の「大ダコ」か「ハチの巣」をすくって、誰かの前へ放り投げる。どちらもいなければ、素振りをして2枚引く。', f:['夏休みに買ってもらって、2日で飽きたやつ。']},
  kasa:   {n:'折れた傘', t:'対策', vs:['hachi','kumo'], x:'自分の前の「ハチの巣」か「真っ黒な雲」を、骨の折れた傘で誰かの前へ押し返す。なければ、傘を回して2枚引く。', f:['まだ使える。そう言い続けて3年目。']},
  dash:   {n:'全力で帰る', t:'対策', vs:['kumo','gomu'], x:'自分の前の「真っ黒な雲」か「巨大消しゴム」を誰かになすりつけ、全力で帰る。なければ、忘れ物を取りに戻って2枚引く。', f:['家までは速い。学校までは遅い。']},
  yusei:  {n:'油性ペン', t:'対策', vs:['gomu','tako'], x:'自分の前の「巨大消しゴム」か「大ダコ」に落書きし、怒らせて誰かの前へ行かせる。いなければ、手に書いて2枚引く。', f:['水性だと思って机に書いた人の話をしよう。']},
  hanabi: {n:'しけった花火', t:'花火', c:5, fire:1, x:'自分の前に置く。湿っているので安全。ただし場に花火が3つそろうと、なぜか火がついて全員負け。', f:['去年の夏の残り。おととしの夏の残りかもしれない。','「たぶん大丈夫」は、大丈夫だったためしがない。','乾かそうとした人がいた。もういない。','バケツの水は用意した。飲んでしまった。','しけっているのは花火か、それともこの空気か。']},
  taikai: {n:'花火大会', t:'花火', x:'会場はここ。全員、手札の花火を白状して自分の前に出す。場に3つ以上そろえば、出した人だけが特等席で勝ち。', f:['場所取りは朝の5時から。ひとりで。']},
  yubiE:  {n:'せーので指', t:'後出し', x:'「せーの」で全員が指を1〜5本出す。出してから、ひどいことを発表する。', f:['割り切れる人生なんて、つまらない。'], s:'偶数を出した人は負け。'},
  yubiO:  {n:'せーので指', t:'後出し', x:'「せーの」で全員が指を1〜5本出す。出してから、ひどいことを発表する。', f:['1本余った指の気持ちを考えたことはあるか。'], s:'奇数を出した人は負け。'},
  janG:   {n:'じゃんけん？', t:'後出し', x:'全員でじゃんけんをする。誰に勝ったかは関係ない。関係あるのは、このあとの一文だけ。', f:['最初はグー。最後もグー。'], s:'グーを出した人は負け。'},
  janC:   {n:'じゃんけん？', t:'後出し', x:'全員でじゃんけんをする。誰に勝ったかは関係ない。関係あるのは、このあとの一文だけ。', f:['写真を撮るつもりだった人も含む。'], s:'チョキを出した人は負け。'},
  janP:   {n:'じゃんけん？', t:'後出し', x:'全員でじゃんけんをする。誰に勝ったかは関係ない。関係あるのは、このあとの一文だけ。', f:['手のひらを見せるのは、降参の合図でもある。'], s:'パーを出した人は負け。'},
  boxH:   {n:'動く箱', t:'後出し', x:'ごそごそ動く箱が届いた。全員、「いる」か「いらない」か答える。開けるのはそのあと。', f:['差出人の欄には「ヘビではない」と書いてあった。'], s:'中身はヘビ。「いる」の人は負け。'},
  boxN:   {n:'動く箱', t:'後出し', x:'ごそごそ動く箱が届いた。全員、「いる」か「いらない」か答える。開けるのはそのあと。', f:['断った人の顔を、子猫は一生忘れない。'], s:'中身は子猫。「いらない」の人は負け。'},
  boxE:   {n:'動く箱', t:'後出し', x:'ごそごそ動く箱が届いた。全員、「いる」か「いらない」か答える。開けるのはそのあと。', f:['動いていたのは、あなたの心だった。'], s:'中身は請求書。「いる」の人は手札を1枚失う。'},
  p8:     {n:'おこづかい', t:'点数', c:3, pt:8, x:'自分の前に置いて8点。15点たまれば勝ち。何の点かは、誰も説明できない。', f:['おばあちゃんは、いつも多めにくれる。','使い道を聞かれたら「文房具」と答えること。','あと7点あれば人生が変わる。たぶん。']},
  cHand:  {n:'身軽な人', t:'点数', pt:5, x:'荷物は少ないほどいい。出したあと、手札が自分だけ一番少なければ勝ち。違ったら、自分の前に置いて5点で我慢する。', f:['教科書は全部、学校に置いてある。']},
  cClean: {n:'高みの見物', t:'点数', pt:5, x:'ほかの全員の前に何か置いてあれば、散らかった机を眺めながら勝ち。違ったら、自分の前に置いて5点。', f:['片づけない人を見ると、少し安心する。']},
  cFire:  {n:'火薬のにおい', t:'点数', pt:5, x:'場に花火がちょうど2つあれば、深呼吸して勝ち。多くても少なくてもだめ。だめなら自分の前に置いて5点。', f:['いいにおいだと思った時点で、もう手遅れ。']},
  purin:  {n:'プリンか反省文か', t:'読み合い', x:'自分以外が「プリン」か「反省文」を選ぶ。反省文が過半数なら自分が負け。プリンが過半数なら反省文の人が負け。同数なら自分の勝ち。', f:['「反省文を選ぶ人なんていない」と先生は言った。']},
  yubisa: {n:'犯人はこいつ', t:'読み合い', x:'全員同時に、犯人だと思う人を1人指名する。一番多く指名された人が負け。同数なら、事件はなかったことになる。', f:['何の犯人かは、まだ決まっていない。']},
  nuke:   {n:'抜けがけ', t:'読み合い', x:'全員、「走る」か「止まる」を選ぶ。1人だけ走れば、まんまと勝ち。2人以上走ったら、走った全員が廊下で怒られて負け。', f:['給食がカレーの日の廊下は、戦場になる。']},
  saiban: {n:'左隣裁判', t:'読み合い', x:'左隣は有罪か。左隣以外で投票し、賛成が1票でもあれば左隣が負け。ただし全員賛成だと怪しいので、出した人が負け。', f:['弁護人は休みです。']},
  matta:  {n:'ちょっと待った', t:'割り込み', x:'ほかの人がカードを出した瞬間に叫ぶ。そのカードはなかったことになり、1枚引く。自分の番に出すと、間が持たずに3枚引く。', f:['待ったは1回まで。みんな2回目を言う。']},
  mizu:   {n:'水を差す', t:'割り込み', x:'誰かが勝った瞬間に、バケツの水をかける。その人も自分も負け。自分の番に出すと、床がぬれるだけ。', f:['うれしそうな顔を見ていたら、手がすべった。']},
  omae:   {n:'お前のせい', t:'割り込み', x:'自分を含む2人以上が同時に負けるとき、1人を指さす。その人だけが負け、ほかは助かる。自分の番に出しても、誰も聞いていない。', f:['友情は、だいたいこの辺で終わる。']},
  haisha: {n:'こっそり拝借', t:'その他', x:'誰かの手札を1枚抜き取り、その場ですぐ出す。中身は出すまでわからない。返す予定もない。', f:['「借りるだけ」と言った。いつまでとは言っていない。']},
  tsuma:  {n:'つまみ食い', t:'その他', x:'自分の前に置く。自分の番が来るたびに、ほかの人の点数カードを1枚つまんで自分のものにする。', f:['味見です。これも味見。最後のも味見。']},
  warai:  {n:'高笑い', t:'その他', x:'自分の前に置く。ほかの人が負けるたびに高らかに笑い、1枚引く。性格が悪いほど手札が増える。', f:['笑いすぎて、何がおかしかったのか忘れた。']},
  daidan: {n:'大団円', t:'その他', x:'残り2人なら、手を取り合って2人とも勝ち。3人以上いるときは、拍手だけして何も起きない。', f:['負けた人にも拍手を。聞こえていればだけど。']},
  chime:  {n:'終業のチャイム', t:'時限', x:'自分の前に置く。次の自分の番が終わるとチャイムが鳴り、全員負け。自分も負け。なぜ出した。', f:['先生の話は、鳴ってからが長い。'], a:'fall'},
  inseki: {n:'隕石', t:'即死', x:'残っている誰か1人に隕石が落ちて、その人は負け。狙いは一切つけられない。自分かもしれない。', f:['確率は低いと、昨日のニュースで言っていた。'], die:'隕石が落ちてきた', a:'squash'},
  kusham: {n:'くしゃみ', t:'即死', x:'出した人が負け。本当に。書き間違いではない。', f:['「誰かがうわさしてるね」が最後の言葉だった。'], die:'自分のくしゃみで飛んでいった', a:'fly'},
  clock:  {n:'目覚まし時計', t:'時限', x:'3ターン後に鳴る。そのとき番だった人は、布団から出られずに負け。', f:['あと5分。そう言って、もう1時間たった。'], die:'目覚ましが鳴ったのに起きなかった', a:'squash'},
  abeko:  {n:'あべこべ', t:'時限', x:'世界がひっくり返る。次に負けるはずだった人は助かり、関係ない誰か1人が代わりに負ける。', f:['く書に逆、はとこな事大。']},
  michi:  {n:'道連れ', t:'時限', x:'自分の前に置き、左隣とそっと手をつなぐ。自分が負けるとき、左隣も一緒に負ける。', f:['トイレにも一緒に行く仲だった。今日までは。'], a:'fall'},
  // 星つき
  tachi:  {n:'立入禁止', t:'星', st:1, x:'自分の前に置く。もう誰も、自分の前にカードを置けない。タコも雲も、柵の前で帰っていく。', f:['この先、関係者以外立入禁止。関係者もいない。']},
  manten: {n:'満点の答案', t:'星', st:1, pt:90, x:'自分の前に置いて90点。ただし先生が合格点を上げたので、これがある間は100点ないと勝てない。', f:['名前を書き忘れていなければ、の話。']},
  hanabS: {n:'業務用の花火', t:'花火', st:1, fire:1, x:'自分の前に置く。でかい。場に花火が3つそろうと、なぜか火がついて全員負け。', f:['取扱説明書は、最初のページで燃えた。']},
  sosuu:  {n:'素数の日', t:'星', st:1, x:'全員が指を1〜5本出す。数学の先生がうなずけば、出した人の勝ち。', f:['1は素数ではない。1はそれをまだ気にしている。'], s:'合計が素数なら、出した人の勝ち。'},
  mane:   {n:'まねっこじゃんけん', t:'星', st:1, x:'全員でじゃんけんをする。勝ち負けの話はしていない。空気の話をしている。', f:['「まねしないで」と同時に言った。'], s:'出した人と違う手の人は負け。'},
  ichi:   {n:'一番星', t:'星', st:1, pt:5, x:'ほかの誰も星つきを持っていなければ、夜空をひとり占めして勝ち。誰か持っていたら、自分の前に置いて5点。', f:['あれは星じゃなくて飛行機だよ、と言う人がいる。']},
  fusen:  {n:'ふくらむ風船', t:'星', st:1, x:'誰か1人の前に置く。1ターンごとに左へ回り、回るたびにふくらむ。いつか破裂し、そのとき前にあった人が負け。', f:['ふくらませているのは誰なのか。誰も知らない。'], die:'風船が目の前で破裂した', a:'fly'},
  kakina: {n:'書き直し', t:'星', st:1, x:'手札に持っていると、負けるときに勝手に使われる。負けをなかったことにして2枚引く。自分の番に出しても2枚引く。', f:['提出したあとで間違いに気づく、いつもの夢。']},
  sekiga: {n:'席替え', t:'星', st:1, x:'1人選び、席ごと入れ替わる。手札も、前に置いたカードも、面倒ごとも、全部相手のものになる。', f:['窓ぎわの一番後ろは、いつも誰かのもの。']},
  mouik:  {n:'もう一回', t:'星', st:1, x:'何食わぬ顔で2枚引き、もう一度カードを出す。もし打ち消されたら、ずるがばれて負け。', f:['「今のは練習」は、1日1回まで。'], die:'ずるが見つかった', a:'erase'},
  nebuso: {n:'寝不足', t:'星', st:1, pt:2, x:'誰か1人の前に置く。その人はもう頭が働かず、出すカードが勝手に決まる。おわびに2点あげる。', f:['昨日は早く寝た。今日の朝5時に。']},
  urikir: {n:'売り切れ', t:'星', st:1, x:'もう誰もカードを引けない。何があっても引けない。出すカードがなくなった人から負け。', f:['残っているのは、誰も買わないあのパンだけ。']},
  suberi: {n:'すべり込み', t:'星', st:1, x:'残り2人で自分が負けるとき、勝手に使われる。ぎりぎり間に合って自分の勝ち。自分の番に出すと、早く着きすぎて何も起きない。', f:['出席を取り終わる前なら、遅刻ではない。']},
};
const THREAT = ['tako','hachi','kumo','gomu'];
const HAND = {G:'グー', C:'チョキ', P:'パー'};
const PRIME = new Set([2,3,5,7,11,13,17,19,23]);
const PERSONA = {
  seka: {n:'セカ', d:'せっかち'}, shin: {n:'シン', d:'慎重'},
  nechi:{n:'ネチ', d:'根に持つ'}, fura: {n:'フラ', d:'気まぐれ'},
};

class Game {
  // players: [{name, human, ai, face}]。省略するとCPU戦（human=false なら全員CPU）
  constructor({human = true, players = null, ui = null, rnd = Math.random} = {}) {
    this.ui = ui; this.rnd = rnd; this.uid = 0;
    players ??= [...(human ? [{name: 'あなた', human: true, face: 'me'}] : []), ...Game.cpus(human ? 3 : 4, rnd)];
    this.P = players.map((q, i) => ({i, human: !!q.human, ai: q.human ? null : q.ai, face: q.face || q.ai, name: q.name, hand: [], front: [], alive: true, grudge: null}));
    this.deck = this.shuffle(Object.keys(D).flatMap(k => Array.from({length: D[k].c || 1}, () => ({id: ++this.uid, k}))));
    this.trash = []; this.clocks = []; this.abe = null; this.sold = null;
    this.over = false; this.winners = []; this.turns = 0; this.cur = null;
    // 星つきは最初の8枚（手札）と、次の4枚（1周目に引く分）には入れない
    const star = c => D[c.k].st, plain = this.deck.filter(c => !star(c)), head = plain.slice(0, this.P.length * 3), rest = this.deck.filter(c => !head.includes(c));
    for (const p of this.P) p.hand = head.splice(0, 2);
    this.deck = [...rest, ...head]; // 後ろから引く
  }
  static cpus(n, rnd = Math.random) { const k = Object.keys(PERSONA); while (k.length > n) k.splice(Math.floor(rnd() * k.length), 1); return k.map(a => ({ai: a, name: PERSONA[a].n})); }
  shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(this.rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  pick(a) { return a[Math.floor(this.rnd() * a.length)]; }
  emit(ev, d = {}) { return this.ui ? this.ui.on(ev, d, this) : undefined; }
  get live() { return this.P.filter(p => p.alive); }
  others(p) { return this.live.filter(q => q !== p); }
  left(p) { for (let j = 1; j < this.P.length; j++) { const q = this.P[(p.i + j) % this.P.length]; if (q.alive) return q; } return p; }
  legal(p) { return this.others(p).filter(q => !q.front.some(c => c.k === 'tachi')); }
  pts(p) { return p.front.reduce((s, c) => s + (D[c.k].pt || 0), 0); }
  get goal() { return this.P.some(p => p.front.some(c => c.k === 'manten')) ? 100 : 15; }
  fires() { return this.live.reduce((s, p) => s + p.front.filter(c => D[c.k].fire).length, 0); }
  take(p, k) { const j = p.hand.findIndex(c => c.k === k); if (j < 0) return null; const c = p.hand.splice(j, 1)[0]; this.trash.push(c); return c; }
  draw(p, n) { let got = 0; if (!this.sold) while (got < n && this.deck.length) { p.hand.push(this.deck.pop()); got++; } return got; }

  // ---- 選ばせる ----
  async ask(p, q) { return p.human ? await this.ui.ask(p, q, this) : this.think(p, q); }
  async askAll(ps, make) {
    return Promise.all(ps.map(async p => ({p, v: await this.ask(p, make(p))}))); // 全員同時に選ぶ
  }
  async target(p, list, title) {
    if (!list.length) return null;
    return this.P[await this.ask(p, {kind: 'target', title, opts: list.map(q => ({v: q.i, l: q.name}))})];
  }

  // ---- 勝ち負け ----
  async lose(ps, why, a) { if (this.over) return; await this.elim(ps, why, a); await this.checkEnd(); }
  async elim(ps, why, a = 'erase') {
    ps = [...new Set(ps)].filter(p => p.alive);
    if (!ps.length || this.over) return;
    if (ps.length > 1) for (const p of ps) if (p.hand.some(c => c.k === 'omae')) {
      const yes = await this.ask(p, {kind: 'cut', k: 'omae', title: '「お前のせい」を使う？', note: `${ps.map(q => q.name).join('、')}が負けそう`, opts: [{v: 1, l: '使う'}, {v: 0, l: '使わない'}]});
      if (!yes) continue;
      this.take(p, 'omae'); await this.emit('cut', {p, k: 'omae'});
      const t = await this.target(p, ps.filter(q => q !== p), '誰のせい？');
      if (t.ai) t.grudge = p.i;
      ps = [t]; why = `${p.name}に「お前のせい」と言われた`; break;
    }
    if (this.abe) {
      this.trash.push(this.abe); this.abe = null;
      const rest = this.live.filter(q => !ps.includes(q)); // 全員が負けるときは代わりがいないので、そのまま全員負け
      if (rest.length) {
        const t = this.pick(rest), who = ps.map(q => q.name).join('と');
        await this.emit('note', {t: `世界があべこべに。${who}の代わりに${t.name}が負ける`});
        ps = [t]; why = `あべこべで、${who}の代わりに負けた`; a = 'fall';
      }
    }
    const out = [];
    for (const p of ps) {
      if (this.take(p, 'kakina')) { this.draw(p, 2); await this.emit('saved', {p, why}); }
      else if (this.live.length === 2 && this.take(p, 'suberi')) return this.win([p], '負けたと思ったら、すべり込んだ');
      else out.push(p);
    }
    if (!out.length) return;
    const drag = out.filter(p => p.front.some(c => c.k === 'michi')).map(p => [p, this.left(p)]);
    for (const p of out) { p.alive = false; this.trash.push(...p.hand.splice(0), ...p.front.splice(0)); }
    await this.emit('out', {ps: out, why, a});
    for (const q of this.live) if (q.front.some(c => c.k === 'warai')) { const n = this.draw(q, out.length); if (n) await this.emit('note', {t: `${q.name}が高笑いして${n}枚引いた`}); }
    for (const [p, q] of drag) if (q.alive) await this.elim([q], `${p.name}の道連れにされた`, 'fall');
  }
  async win(ps, why) {
    if (this.over) return;
    for (const p of this.live.filter(q => !ps.includes(q))) if (p.hand.some(c => c.k === 'mizu')) {
      const yes = await this.ask(p, {kind: 'cut', k: 'mizu', title: '「水を差す」を使う？', note: `${ps.map(q => q.name).join('、')}が勝ちそう。使えば自分も負ける`, opts: [{v: 1, l: '使う'}, {v: 0, l: '使わない'}]});
      if (!yes) continue;
      this.take(p, 'mizu'); await this.emit('cut', {p, k: 'mizu'});
      return this.elim([...ps, p], `${p.name}が水を差した`, 'fall');
    }
    this.over = true; this.winners = ps; this.why = why;
  }
  async checkEnd() {
    if (this.over) return;
    if (!this.live.length) { this.over = true; this.winners = []; this.why = '誰も残らなかった'; }
    else if (this.live.length === 1) await this.win(this.live, '最後まで残っていた');
  }
  async checkPts() {
    const w = this.live.filter(p => this.pts(p) >= this.goal);
    if (w.length) { await this.win(w, `${this.pts(w[0])}点たまった`); await this.checkEnd(); }
  }
  async doWin(ps, why) { await this.win(ps, why); await this.checkEnd(); }

  // ---- 1戦 ----
  async run() {
    await this.emit('start');
    let p = this.pick(this.P);
    while (!this.over) { await this.turn(p); if (!this.over) p = this.left(p); }
    await this.emit('end');
    return this;
  }
  async turn(p) {
    this.cur = p; this.turns++;
    await this.emit('turn', {p});
    if (p.front.some(c => c.k === 'tsuma')) {
      const [q, c] = this.others(p).flatMap(q => q.front.filter(c => D[c.k].pt).map(c => [q, c])).sort((a, b) => D[b[1].k].pt - D[a[1].k].pt)[0] || [];
      if (c) { q.front.splice(q.front.indexOf(c), 1); p.front.push(c); if (q.ai) q.grudge = p.i; await this.emit('note', {t: `${p.name}が${q.name}の「${D[c.k].n}」をつまみ食い`}); await this.checkPts(); if (this.over || !p.alive) return; }
    }
    if (!this.sold) {
      if (!this.deck.length) return this.lose(this.live, '山札がなくなって、授業も終わった', 'fall');
      this.draw(p, 1); await this.emit('draw', {p});
    }
    do {
      this.again = false;
      if (!p.hand.length) { await this.lose([p], '出すカードがなかった', 'erase'); break; }
      let c;
      if (p.front.some(c => c.k === 'nebuso')) { c = this.pick(p.hand); await this.emit('note', {t: `${p.name}は寝不足。カードが勝手に決まる`}); }
      else c = p.human ? await this.ui.choose(p, this) : this.choose(p);
      await this.play(p, c);
    } while (this.again && p.alive && !this.over);
    if (!this.over) await this.endTurn(p);
  }
  async endTurn(p) {
    if (p.alive) {
      const th = p.front.find(c => THREAT.includes(c.k));
      if (th) { await this.lose([p], D[th.k].die, D[th.k].a); if (this.over) return; if (p.alive) this.drop(p, th); }
    }
    if (p.alive) {
      const ch = p.front.find(c => c.k === 'chime');
      if (ch) { if (ch.on) { this.drop(p, ch); await this.lose(this.live, 'チャイムが鳴って、全員おしまい', 'fall'); if (this.over) return; } else ch.on = 1; }
    }
    for (const k of [...this.clocks]) {
      if (k.fresh) { k.fresh = 0; continue; }
      if (--k.left <= 0) {
        this.clocks.splice(this.clocks.indexOf(k), 1); this.trash.push(k.c);
        if (p.alive) { await this.lose([p], D.clock.die, 'squash'); if (this.over) return; }
        else await this.emit('note', {t: '目覚ましが鳴ったが、もう誰もいなかった'});
      }
    }
    const h = this.live.find(q => q.front.some(c => c.k === 'fusen'));
    if (h) {
      const c = h.front.find(c => c.k === 'fusen');
      c.n = (c.n || 0) + 1;
      if (c.n > 1 && this.rnd() < .12 + c.n * .06) { this.drop(h, c); await this.lose([h], D.fusen.die, 'fly'); }
      else { const q = this.left(h); h.front.splice(h.front.indexOf(c), 1); q.front.push(c); await this.emit('note', {t: `風船が${q.name}の前へ。${'少し,だいぶ,かなり,限界まで'.split(',')[Math.min(3, c.n - 1)]}ふくらんでいる`}); }
    }
  }
  drop(p, c) { const j = p.front.indexOf(c); if (j >= 0) { p.front.splice(j, 1); this.trash.push(c); } }

  // ---- カードを出す ----
  async play(p, c) {
    p.hand.splice(p.hand.indexOf(c), 1);
    await this.emit('play', {p, c});
    for (const q of this.others(p)) if (q.hand.some(x => x.k === 'matta')) {
      const yes = await this.ask(q, {kind: 'cut', k: 'matta', card: c, by: p, title: '「ちょっと待った」を使う？', note: `${p.name}の「${D[c.k].n}」を打ち消せる`, opts: [{v: 1, l: '使う'}, {v: 0, l: '使わない'}]});
      if (!yes) continue;
      this.take(q, 'matta'); this.trash.push(c); this.draw(q, 1);
      if (p.ai) p.grudge = q.i;
      await this.emit('cut', {p: q, k: 'matta'});
      if (c.k === 'mouik') await this.lose([p], D.mouik.die, D.mouik.a);
      return;
    }
    await this.effect(p, c, D[c.k]);
    if (!this.over) await this.checkPts();
  }
  mine(p, c) { p.front.push(c); return this.emit('put', {p, c}); }
  async effect(p, c, d) {
    const k = c.k, all = this.live, bin = () => this.trash.push(c);
    const throwTo = async (card, title) => {
      const t = await this.target(p, this.legal(p), title);
      if (!t) { this.trash.push(card); return this.emit('note', {t: '置ける相手がいない。どこかへ消えた'}); }
      t.front.push(card); if (t.ai) t.grudge = p.i;
      await this.emit('put', {p: t, c: card});
    };
    const reveal = (r, show, bad, verdict) => this.emit('reveal', {p, c, r: r.map(({p, v}) => ({p, l: show(v), bad: bad.includes(p)})), verdict});
    if (THREAT.includes(k)) return throwTo(c, `「${d.n}」を誰の前に置く？`);
    if (d.vs) {
      bin();
      const th = p.front.find(x => d.vs.includes(x.k));
      if (!th) return this.emit('note', {t: `${p.name}が${this.draw(p, 2)}枚引いた`});
      p.front.splice(p.front.indexOf(th), 1);
      return throwTo(th, `「${D[th.k].n}」を誰に押しつける？`);
    }
    if (d.fire) {
      await this.mine(p, c);
      if (this.fires() >= 3) { this.clearFire(); await this.lose(this.live, '花火が3つそろって、全部に火がついた', 'fly'); }
      return;
    }
    switch (k) {
      case 'taikai': {
        bin(); let n = 0;
        for (const q of all) for (const x of q.hand.filter(x => D[x.k].fire)) { q.hand.splice(q.hand.indexOf(x), 1); q.front.push(x); n++; }
        const f = this.fires();
        await this.emit('note', {t: `手札から${n}つ出て、場の花火は${f}つ`});
        if (f >= 3) { this.clearFire(); await this.doWin([p], '花火大会が大成功した'); }
        return;
      }
      case 'yubiE': case 'yubiO': case 'sosuu': {
        bin();
        const r = await this.askAll(all, q => ({kind: 'yubi', k, own: q === p, card: c, by: p, title: '指を何本出す？', opts: [1,2,3,4,5].map(v => ({v, l: v + '本'}))}));
        if (k === 'sosuu') {
          const s = r.reduce((a, x) => a + x.v, 0), ok = PRIME.has(s);
          await reveal(r, v => v + '本', [], `${d.s}合計は${s}で、素数${ok ? '！' : 'ではない'}`);
          if (ok) await this.doWin([p], `指の合計が${s}で、素数だった`);
          return;
        }
        const bad = r.filter(x => x.v % 2 === (k === 'yubiE' ? 0 : 1)).map(x => x.p);
        await reveal(r, v => v + '本', bad, d.s);
        return this.lose(bad, k === 'yubiE' ? '指が偶数だった' : '指が奇数だった');
      }
      case 'janG': case 'janC': case 'janP': case 'mane': {
        bin();
        const r = await this.askAll(all, q => ({kind: 'jan', k, own: q === p, card: c, by: p, title: 'じゃんけん、何を出す？', opts: Object.entries(HAND).map(([v, l]) => ({v, l}))}));
        const key = k === 'mane' ? r.find(x => x.p === p).v : k[3];
        const bad = r.filter(x => k === 'mane' ? x.v !== key : x.v === key).map(x => x.p);
        await reveal(r, v => HAND[v], bad, d.s);
        return this.lose(bad, k === 'mane' ? `${p.name}と違う手を出した` : `${HAND[key]}を出してしまった`);
      }
      case 'boxH': case 'boxN': case 'boxE': {
        bin();
        const r = await this.askAll(all, q => ({kind: 'box', k, own: q === p, card: c, by: p, title: 'この箱、いる？', opts: [{v: 1, l: 'いる'}, {v: 0, l: 'いらない'}]}));
        const bad = r.filter(x => k === 'boxN' ? !x.v : x.v).map(x => x.p);
        await reveal(r, v => v ? 'いる' : 'いらない', bad, d.s);
        if (k !== 'boxE') return this.lose(bad, k === 'boxH' ? '箱からヘビが出てきた' : '子猫を見捨てた');
        for (const q of bad) if (q.hand.length) this.trash.push(q.hand.splice(Math.floor(this.rnd() * q.hand.length), 1)[0]);
        return;
      }
      case 'cHand': case 'cClean': case 'cFire': case 'ichi': {
        const ok = this.cond(p, k, 0);
        if (!ok) return this.mine(p, c);
        bin();
        return this.doWin([p], {cHand: '一番身軽だった', cClean: '高みの見物が成功した', cFire: '花火が2つ、いい匂いだった', ichi: '一番星を見つけた'}[k]);
      }
      case 'p8': case 'manten': case 'tsuma': case 'warai': case 'chime': case 'michi': case 'tachi': return this.mine(p, c);
      case 'purin': {
        bin();
        const r = await this.askAll(this.others(p), q => ({kind: 'purin', card: c, by: p, title: 'どっちにする？', opts: [{v: 'p', l: 'プリン'}, {v: 'h', l: '反省文'}]}));
        const h = r.filter(x => x.v === 'h'), n = r.length - h.length;
        const bad = h.length > n ? [p] : n > h.length ? h.map(x => x.p) : [];
        await reveal(r, v => v === 'p' ? 'プリン' : '反省文', bad, h.length > n ? `反省文が多い。${p.name}の負け` : n > h.length ? 'プリンが多い。反省文の人は負け' : `同数。${p.name}の勝ち`);
        if (h.length === n) return this.doWin([p], 'プリンと反省文が同数だった');
        return this.lose(bad, h.length > n ? 'みんなが反省文を選んだ' : '1人で反省文を書きに行った');
      }
      case 'yubisa': {
        bin();
        const r = await this.askAll(all, q => ({kind: 'target', card: c, by: p, title: '犯人は誰？', opts: this.others(q).map(x => ({v: x.i, l: x.name}))}));
        const cnt = all.map(q => r.filter(x => x.v === q.i).length), m = Math.max(...cnt), top = all.filter((q, j) => cnt[j] === m);
        for (const x of r) if (this.P[x.v].ai) this.P[x.v].grudge = x.p.i;
        const bad = top.length === 1 ? top : [];
        await reveal(r, v => '→' + this.P[v].name, bad, bad.length ? `${m}票で${bad[0].name}が犯人` : '同数なので、全員無罪');
        return this.lose(bad, '犯人にされた');
      }
      case 'nuke': {
        bin();
        const r = await this.askAll(all, q => ({kind: 'nuke', card: c, by: p, title: 'どうする？', opts: [{v: 1, l: '走る'}, {v: 0, l: '止まる'}]}));
        const g = r.filter(x => x.v).map(x => x.p);
        await reveal(r, v => v ? '走る' : '止まる', g.length > 1 ? g : [], g.length === 1 ? `${g[0].name}だけ走った。勝ち` : g.length ? '走った人が多すぎた。全員負け' : '誰も走らなかった');
        return g.length === 1 ? this.doWin(g, '1人だけ抜けがけした') : this.lose(g, '廊下を走った', 'fly');
      }
      case 'saiban': {
        bin();
        const t = this.left(p);
        const r = await this.askAll(all.filter(q => q !== t), q => ({kind: 'vote', card: c, by: p, own: q === p, sole: all.length === 2, title: `${t.name}は負けるべき？`, opts: [{v: 1, l: '賛成'}, {v: 0, l: '反対'}]}));
        const y = r.filter(x => x.v).length, bad = y === r.length ? [p] : y ? [t] : [];
        await reveal(r, v => v ? '賛成' : '反対', [], y === r.length ? `全員賛成。怪しいので${p.name}の負け` : y ? `賛成あり。${t.name}の負け` : '全員反対。何も起きない');
        return this.lose(bad, bad[0] === p ? '全員賛成で、逆に怪しまれた' : '裁判で負けた');
      }
      case 'matta': bin(); return this.emit('note', {t: `${p.name}が${this.draw(p, 3)}枚引いた`});
      case 'kakina': bin(); return this.emit('note', {t: `${p.name}が${this.draw(p, 2)}枚引いた`});
      case 'mizu': case 'omae': case 'suberi': bin(); return this.emit('note', {t: '何も起きなかった'});
      case 'haisha': {
        bin();
        const t = await this.target(p, this.others(p).filter(q => q.hand.length), '誰の手札を拝借する？');
        if (!t) return this.emit('note', {t: '盗める手札がなかった'});
        const x = this.pick(t.hand); t.hand.splice(t.hand.indexOf(x), 1); p.hand.push(x); if (t.ai) t.grudge = p.i;
        await this.emit('note', {t: `${p.name}が${t.name}から1枚抜いて、すぐ出す`});
        return this.play(p, x);
      }
      case 'daidan': bin(); return this.live.length === 2 ? this.doWin(this.live, '大団円。2人で手を取り合った') : this.emit('note', {t: '拍手だけが響いた'});
      case 'inseki': bin(); return this.lose([this.pick(all)], d.die, d.a);
      case 'kusham': bin(); return this.lose([p], d.die, d.a);
      case 'clock': this.clocks.push({c, left: 3, fresh: 1}); return this.emit('put', {c});
      case 'abeko': this.abe = c; return this.emit('put', {c});
      case 'urikir': this.sold = c; return this.emit('put', {c});
      case 'fusen': return throwTo(c, '風船を誰の前に置く？');
      case 'nebuso': return throwTo(c, '誰を寝不足にする？');
      case 'sekiga': {
        bin();
        const t = await this.target(p, this.others(p), '誰と入れ替わる？');
        [p.hand, t.hand] = [t.hand, p.hand]; [p.front, t.front] = [t.front, p.front];
        if (t.ai) t.grudge = p.i;
        return this.emit('note', {t: `${p.name}と${t.name}が、手札ごと入れ替わった`});
      }
      case 'mouik': bin(); this.draw(p, 2); this.again = true; return this.emit('note', {t: `${p.name}が2枚引いて、もう一回`});
    }
    throw new Error('効果がない: ' + k);
  }
  clearFire() { for (const q of this.live) for (const x of q.front.filter(x => D[x.k].fire)) this.drop(q, x); }
  // held=1: まだ手札にある / 0: もう出した
  cond(p, k, held) {
    const o = this.others(p);
    if (k === 'cHand') return o.every(q => q.hand.length > p.hand.length - held);
    if (k === 'cClean') return o.every(q => q.front.length);
    if (k === 'cFire') return this.fires() === 2;
    if (k === 'ichi') return o.every(q => !q.hand.some(c => D[c.k].st));
  }

  // ---- CPUの考え方（他人の手札は見ない） ----
  choose(p) {
    if (p.ai === 'fura' && this.rnd() < .55) return this.pick(p.hand);
    const noise = p.ai === 'shin' ? 5 : 14;
    return p.hand.map(c => [this.score(p, c) + this.rnd() * noise, c]).sort((a, b) => b[0] - a[0])[0][1];
  }
  score(p, c) {
    const k = c.k, d = D[k], o = this.others(p), two = o.length === 1, th = p.front.filter(x => THREAT.includes(x.k));
    if (d.pt && k !== 'nebuso') {
      if (k !== 'ichi' && this.cond(p, k, 1)) return 200;
      if (this.pts(p) + d.pt >= (k === 'manten' ? 100 : this.goal)) return 190;
    }
    if (k === 'taikai') { const n = this.fires() + p.hand.filter(x => D[x.k].fire).length; return n >= 3 ? 200 : n === 2 ? 30 : 2; }
    if (th.length) {
      if (d.vs) return th.some(x => d.vs.includes(x.k)) ? 150 : 5;
      const s = {abeko: 140, daidan: two ? 180 : -20, sekiga: 120, mouik: 90, nuke: 70, haisha: 60, sosuu: 60, ichi: 60, kakina: -40, suberi: -40, kusham: -10};
      return s[k] ?? (d.s ? 50 : 10);
    }
    if (d.fire) return this.fires() === 2 ? -80 : this.fires() === 1 ? 6 : 16;
    if (d.vs) return 15;
    if (THREAT.includes(k)) return this.legal(p).length ? 36 : -5;
    if (k === 'purin') return two ? -20 : 24;
    if (k === 'saiban') return two ? -5 : 20;
    if (k === 'yubisa') return two ? 6 : 22;
    if (k === 'tsuma') return o.some(q => this.pts(q)) ? 32 : 12;
    if (k === 'boxE') return 16;
    if (d.s) return this.turns <= this.P.length ? 14 : 26;
    return {p8: 40, cHand: 26, cClean: 26, cFire: 26, ichi: 14, manten: 12, nuke: 16, matta: 3, mizu: -10, omae: -10, suberi: -12, kakina: -15, haisha: 20, warai: 14,
      daidan: two ? 180 : 0, chime: -12, inseki: p.ai === 'seka' ? 26 : 8, kusham: -90, clock: 18, abeko: 14, michi: 20, tachi: 34, fusen: 30, sekiga: this.pts(p) ? 0 : 14, mouik: 34, nebuso: 24, urikir: 8}[k] ?? 10;
  }
  think(p, q) {
    const R = this.rnd(), vs = q.opts.map(o => o.v);
    switch (q.kind) {
      case 'target': {
        if (p.ai === 'nechi' && p.grudge !== null && vs.includes(p.grudge) && R < .85) return p.grudge;
        if (p.ai !== 'fura' && R < .45) return [...vs].sort((a, b) => this.pts(this.P[b]) - this.pts(this.P[a]))[0];
        return this.pick(vs);
      }
      case 'yubi': return q.own && q.k !== 'sosuu' ? this.pick(q.k === 'yubiE' ? [1,3,5] : [2,4]) : this.pick(vs);
      case 'jan': return q.own && q.k !== 'mane' ? this.pick(vs.filter(v => v !== q.k[3])) : this.pick(vs);
      case 'box': return q.own ? (q.k === 'boxN' ? 1 : 0) : +(R < (p.ai === 'shin' ? .35 : .55));
      case 'purin': return this.live.length === 2 ? (R < .8 ? 'h' : 'p') : R < ({shin: .2, nechi: .6}[p.ai] ?? .4) ? 'h' : 'p';
      case 'nuke': return +(R < ({shin: .12, seka: .5}[p.ai] ?? .3));
      case 'vote': return q.sole ? 0 : +(R < ({shin: .3, seka: .7}[p.ai] ?? .5));
      case 'cut':
        if (q.k === 'matta') {
          const d = D[q.card.k], k = q.card.k;
          if (k === 'mouik') return +(R < .9);
          if (d.pt && this.pts(q.by) + d.pt >= this.goal) return 1;
          return +(R < (d.s || ['yubisa','inseki','nuke','taikai'].includes(k) ? .6 : THREAT.includes(k) || d.st ? .3 : .06));
        }
        return +(R < (q.k === 'mizu' ? .75 : .97));
    }
  }
}
