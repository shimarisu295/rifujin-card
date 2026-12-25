// ===== 友達と遊ぶ部屋 =====
// 部屋を作ったスマホが進行役。やりとりは公開の中継サーバーを通るので、部屋のリンクに入っている鍵で暗号化する。
const RELAY = window.__RELAY || ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt', 'wss://mqtt.eclipseprojects.io:443/mqtt'];
const AZ = 'abcdefghijkmnpqrstuvwxyz23456789';
const rid = n => [...crypto.getRandomValues(new Uint8Array(n))].map(x => AZ[x % 32]).join('');
const store = {get: k => { try { return localStorage.getItem('rifujin-' + k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem('rifujin-' + k, v); } catch {} }};
const tidy = x => typeof x === 'string' ? esc(x).slice(0, 300) : Array.isArray(x) ? x.map(tidy) : x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, tidy(v)])) : x;
const nick = s => esc(String(s || '')).replace(/\s+/g, ' ').trim().slice(0, 6);

class Net {
  constructor(code, me, onmsg, onlink) { Object.assign(this, {code, me, onmsg, onlink}); this.inq = Promise.resolve(); this.outq = Promise.resolve(); }
  async open(ix) {
    const h = async s => new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s + this.code)));
    this.key = await crypto.subtle.importKey('raw', await h('key:'), 'AES-GCM', false, ['encrypt', 'decrypt']);
    this.base = 'rifujin/' + [...(await h('topic:')).slice(0, 12)].map(b => b.toString(16).padStart(2, '0')).join('') + '/';
    // 部屋を作るときは全部に同時に声をかけ、最初につながった所を使う。参加者はリンクに書いてある所へ行く
    const cs = [], tries = (ix === undefined ? [...RELAY.keys()] : [ix]).map(i => this.dial(i, cs));
    let t; const late = new Promise((_, no) => t = setTimeout(() => no(new Error('中継サーバーにつながりません')), 15000));
    try { const [i, c] = await Promise.race([...tries, late]); this.c = c; for (const x of cs) if (x !== c) x.end(true); this.onlink(true); return i; }
    catch (e) { for (const x of cs) x.end(true); throw e; }
    finally { clearTimeout(t); }
  }
  dial(i, cs) {
    return new Promise(ok => {
      const c = mqtt.connect(RELAY[i], {clientId: 'rfj' + rid(12), keepalive: 20, reconnectPeriod: 1500, connectTimeout: 12000, clean: true}); cs.push(c);
      c.on('connect', () => c.subscribe(this.base + this.me, {qos: 1}, e => { if (e) return; ok([i, c]); if (this.c === c) this.onlink(true); }));
      c.on('close', () => { if (this.c === c) this.onlink(false); }); c.on('error', () => {});
      c.on('message', (_, buf) => { this.inq = this.inq.then(async () => {
        const b = new Uint8Array(buf); let m;
        try { m = JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name: 'AES-GCM', iv: b.slice(0, 12)}, this.key, b.slice(12)))); } catch { return; }
        try { this.onmsg(tidy(m)); } catch (e) { console.error(e); }
      }); });
    });
  }
  send(to, m) {
    const s = new TextEncoder().encode(JSON.stringify(m));
    this.outq = this.outq.then(async () => {
      if (!this.c?.connected) return;
      const iv = crypto.getRandomValues(new Uint8Array(12)), x = new Uint8Array(await crypto.subtle.encrypt({name: 'AES-GCM', iv}, this.key, s)), o = new Uint8Array(12 + x.length);
      o.set(iv); o.set(x, 12); this.c.publish(this.base + to, o, {qos: 1});
    }).catch(() => {});
  }
  wake() { if (this.c && !this.c.connected) this.c.reconnect(); }
  close() { const c = this.c; this.c = null; c?.end(true); }
}

const Room = {
  net: null, role: null, code: '', ix: 0, list: [], cpu: 0, seen: 0, linked: false, playing: false, timers: [],
  pid: store.get('pid') || (() => { const p = rid(16); store.set('pid', p); return p; })(),
  get link() { return `${location.origin}${location.pathname}#${this.code}${this.ix}`; },
  click(s) {
    if (s.make !== undefined) return this.name('make');
    if (s.go !== undefined) return this.enter(s.go);
    if (s.copy !== undefined) return navigator.clipboard?.writeText(this.link).then(() => { this.say = 'リンクをコピーしました'; this.draw(); }, () => { this.say = 'コピーできませんでした。下のQRコードを使ってください'; this.draw(); });
    if (s.share !== undefined) return navigator.share?.({title: '理不尽カードゲーム', text: '理不尽カードゲームに参加して', url: this.link}).catch(() => {});
    if (s.cpu !== undefined) { this.cpu = Math.max(0, Math.min(4, 6 - this.on.length, this.cpu + +s.cpu)); return this.tell(); }
    if (s.begin !== undefined || s.again !== undefined) return this.begin();
    if (s.room !== undefined) return this.lobby();
    if (s.leave !== undefined) return this.leave();
  },
  screen(h) { $('title').hidden = true; $('room').hidden = false; $('room').innerHTML = h; },
  name(mode) {
    this.screen(`<h2>${mode === 'make' ? '友達と遊ぶ' : '部屋に入る'}</h2><p>1人1台のスマホで、2〜6人まで遊べます。</p><label for="nick">名前（6文字まで）</label><input id="nick" class="pen" maxlength="6" autocomplete="off" value="${nick(store.get('name'))}"><p class="err" id="err"></p><button class="btn pen main" data-go="${mode}">${mode === 'make' ? '部屋を作る' : '入る'}</button><button class="how" data-leave>やめる</button>`);
  },
  async enter(mode) {
    const n = nick($('nick').value); if (!n) { $('err').textContent = '名前を入れてください'; return $('nick').focus(); }
    store.set('name', n); this.me = n; S.tally = {n: 0, w: 0};
    this.screen('<h2>つないでいます</h2><p>数秒かかることがあります。</p><button class="how" data-leave>やめる</button>');
    try { mode === 'make' ? await this.make() : await this.join(); }
    catch (e) { console.warn(e); if (!this.role) return; this.end(); this.screen(`<h2>つながりませんでした</h2><p>学校や会社のWi-Fiでは、通信が止められていることがあります。Wi-Fiを切って、スマホの回線で試してください。</p><button class="btn pen main" data-go-retry>やり直す</button><button class="how" data-leave>やめる</button>`); $('room').querySelector('[data-go-retry]').onclick = () => this.name(mode); return; }
    navigator.wakeLock?.request('screen').then(l => this.lock = l, () => {});
  },
  every(ms, f) { this.timers.push(setInterval(f, ms)); },

  // --- 部屋の主 ---
  get on() { return this.list.filter(m => m.host || Date.now() - m.seen < 14000); },
  async make() {
    this.role = 'host'; this.code = rid(14); this.playing = false; this.cpu = 1;
    this.list = [{pid: 'host', name: this.me, face: 'me', host: true, seen: Infinity}];
    this.net = new Net(this.code, 'host', m => this.fromGuest(m), ok => { this.linked = ok; this.draw(); });
    const ix = await this.net.open(); if (!this.role) return; this.ix = ix;
    history.replaceState(null, '', location.pathname + location.search);
    let was = ''; this.every(4000, () => { for (const m of this.list) if (!m.host) this.net.send(m.pid, {t: 'hb'}); const s = this.on.map(m => m.pid).join(); if (s !== was) { was = s; this.tell(); if (this.playing) S.draw(); } });
    this.lobby();
  },
  fromGuest(m) {
    if (typeof m.pid !== 'string' || !/^[a-z2-9]{16}$/.test(m.pid)) return;
    let g = this.list.find(x => x.pid === m.pid);
    if (m.t === 'join') {
      const fresh = !g;
      if (!g) {
        if (this.on.length >= 6) return this.net.send(m.pid, {t: 'full'});
        const used = this.on.map(x => x.face); g = {pid: m.pid, face: HUMAN.find(f => !used.includes(f)) || 'me'}; this.list.push(g);
      }
      let n = nick(m.name) || '名無し'; if (this.list.some(x => x !== g && x.name === n)) n = n.slice(0, 5) + (this.list.indexOf(g) + 1);
      if (fresh || !this.playing) g.name = n;
      g.seen = Date.now(); this.cpu = Math.min(this.cpu, 6 - this.on.length); this.tell();
      const i = host?.seats.findIndex(s => s.pid === m.pid); if (this.playing && i >= 0) host.resync(i);
    }
    if (!g) return m.t !== 'bye' && this.net.send(m.pid, {t: 'who'});
    if (m.t === 'bye') { g.seen = 0; if (!this.playing) this.list = this.list.filter(x => x !== g); return this.tell(); }
    g.seen = Date.now();
    if (m.t === 'ans' && this.playing) { const i = host.seats.findIndex(s => s.pid === m.pid); if (i >= 0) host.answer(i, m); }
  },
  tell() {
    const list = this.on.map(m => ({name: m.name, face: m.face, host: !!m.host}));
    for (const m of this.on) if (!m.host) this.net.send(m.pid, {t: 'lobby', list, cpu: this.cpu, playing: this.playing, inGame: this.playing && host.seats.some(s => s.pid === m.pid)});
    this.shown = list; this.draw();
  },
  lobby() { host?.stop(); host = null; this.playing = false; this.say = ''; this.list = this.on; $('end').hidden = $('out').hidden = true; $('game').inert = true; $('room').hidden = false; this.tell(); },
  begin() {
    if (this.role !== 'host' || this.on.length + this.cpu < 2) return;
    host?.stop(); this.list = this.on; this.playing = true;
    let h; const seats = this.list.map(m => m.host ? {pid: m.pid, name: m.name, face: m.face, human: true, host: true, send: x => { if (host === h) S.recv(structuredClone(x)); }} : {pid: m.pid, name: m.name, face: m.face, human: true, send: x => { if (host === h) this.net.send(m.pid, x); }, off: () => Date.now() - m.seen > 14000});
    h = host = new Host([...seats, ...Game.cpus(this.cpu)], true);
    open(); S.reset(false, m => h.answer(0, m)); this.tell();
    h.run().catch(crash);
  },

  // --- 参加者 ---
  async join() {
    this.role = 'guest'; const hash = location.hash.slice(1); this.code = hash.slice(0, 14); this.ix = +hash.slice(14) || 0; this.playing = false; this.shown = null;
    const hello = () => this.net.send('host', {t: 'join', pid: this.pid, name: this.me});
    this.net = new Net(this.code, this.pid, m => this.fromHost(m, hello), ok => { this.linked = ok; if (ok) hello(); this.note(); });
    await this.net.open(this.ix);
    if (!this.role) return; this.seen = Date.now();
    this.every(4000, () => { this.net.send('host', {t: this.shown ? 'hb' : 'join', pid: this.pid, name: this.me}); this.note(); });
    if (!this.shown) this.screen('<h2>部屋を探しています</h2><p>部屋の主のスマホで、部屋の画面が開いているか確かめてください。</p><button class="how" data-leave>やめる</button>');
  },
  fromHost(m, hello) {
    this.seen = Date.now(); this.note();
    if (m.t === 'who') return hello();
    if (m.t === 'full') { this.end(); return this.screen('<h2>満員でした</h2><p>この部屋は6人でいっぱいです。</p><button class="btn pen main" data-leave>タイトルへ</button>'); }
    if (m.t === 'gone') { this.end(); return this.screen('<h2>部屋が閉じました</h2><p>部屋の主が解散しました。</p><button class="btn pen main" data-leave>タイトルへ</button>'); }
    if (m.t === 'lobby') {
      this.shown = m.list; this.cpu = m.cpu; this.busy = m.playing && !m.inGame;
      if (!m.inGame) { this.playing = false; $('end').hidden = $('out').hidden = true; $('game').inert = true; $('room').hidden = false; this.draw(); }
      return;
    }
    if (m.t === 'hb') return;
    if (m.v && !this.playing) { this.playing = true; open(); S.reset(false, a => this.net.send('host', {...a, pid: this.pid})); }
    if (m.v || S.V) S.recv(m);
  },
  note() { const bad = this.role === 'host' ? this.timers.length && !this.linked : this.role === 'guest' && this.shown && (!this.linked || Date.now() - this.seen > 14000); $('lost').hidden = !bad; $('lost').textContent = this.role === 'guest' && this.linked ? '部屋の主と通信できません。待っています' : 'つなぎ直しています'; },
  draw() {
    this.note(); if (this.playing || !this.shown || !this.role) return;
    const h = this.role === 'host', l = this.shown, tot = l.length + this.cpu;
    this.screen(`<h2>${h ? '部屋ができました' : '部屋に入りました'}</h2>
      ${h ? `<p>友達に、このQRコードを読んでもらうか、リンクを送ってください。</p><div class="qr">${this.qr()}</div><div class="act"><button class="btn pen" data-copy>リンクをコピー</button>${navigator.share ? '<button class="btn pen" data-share>送る</button>' : ''}</div><p class="say">${this.say || ''}</p>` : `<p>${this.busy ? 'いま対戦中です。次の1戦から参加できます。' : '部屋の主が始めるのを待っています。'}</p>`}
      <div class="mem">${l.map(p => `<div><div class="face">${sk(FACE[p.face] || FACE.me, '10 -4 80 86')}</div>${p.name}${p.host ? '<small>部屋の主</small>' : ''}</div>`).join('')}${this.cpu ? `<div><div class="face">${sk(FACE.fura, '10 -4 80 86')}</div>CPU<small>${this.cpu}人</small></div>` : ''}</div>
      ${h ? `<div class="cpu"><button class="btn pen" data-cpu="-1" aria-label="CPUを減らす">−</button><span>CPU ${this.cpu}人</span><button class="btn pen" data-cpu="1" aria-label="CPUを増やす">＋</button></div><button class="btn pen main" data-begin ${tot < 2 ? 'disabled' : ''}>${tot}人で始める</button>` : ''}
      <button class="how" data-leave>${h ? '部屋を閉じる' : '部屋を出る'}</button>`);
  },
  qr() { const q = qrcode(0, 'M'); q.addData(this.link); q.make(); const n = q.getModuleCount(); let d = ''; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) d += `M${x} ${y}h1v1h-1z`; return `<svg viewBox="-3 -3 ${n + 6} ${n + 6}" role="img" aria-label="部屋のQRコード"><path fill="#fff" d="M-3-3h${n + 6}v${n + 6}h-${n + 6}z"/><path d="${d}"/></svg>`; },
  end() { this.timers.forEach(clearInterval); this.timers = []; const n = this.net; this.net = null; if (n) setTimeout(() => n.close(), 400); this.lock?.release?.(); this.role = null; this.playing = false; this.shown = null; $('lost').hidden = true; },
  leave() {
    if (this.role === 'host') for (const m of this.list) { if (!m.host) this.net?.send(m.pid, {t: 'gone'}); }
    if (this.role === 'guest') this.net?.send('host', {t: 'bye', pid: this.pid});
    this.end(); history.replaceState(null, '', location.pathname + location.search); home();
  },
  boot() { if (/^[a-z2-9]{14}\d$/.test(location.hash.slice(1))) this.name('join'); },
};
$('online').hidden = false; $('online').onclick = () => Room.name('make');
addEventListener('hashchange', () => { if (!Room.role) Room.boot(); });
document.addEventListener('visibilitychange', () => { if (document.hidden || !Room.role) return; Room.net?.wake(); if (Room.role === 'guest') Room.net?.send('host', {t: 'join', pid: Room.pid, name: Room.me}); navigator.wakeLock?.request('screen').then(l => Room.lock = l, () => {}); });
Room.boot();
