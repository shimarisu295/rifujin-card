import sys
p=open('page.html').read()
def r(a,b):
    global p
    assert a in p,a; p=p.replace(a,b,1)
a=p.index("// ===== 画面 ====="); b=p.index("}\n</script>\n</body>")
p=p[:a]+"/*SCREEN*/\n"+p[b:]
r("const fk = p => p.me ? 'me' : p.ai;","""Object.assign(FACE, {
  h1: 'wc 50 46 32;c 50 46 32;fs 18 44 20 22 40 12 62 12 82 24 82 44 74 30 50 26 28 32 18 44;fc 39 46 2.6 4;fc 61 46 2.6 4;s 42 62 50 66 58 62',
  h2: 'wc 50 46 32;c 50 46 32;c 14 34 9;c 86 34 9;s 24 28 50 20 76 28;s 34 44 39 39 44 44;s 56 44 61 39 66 44;s 40 56 50 66 60 56',
  h3: 'wc 50 46 32;c 50 46 32;fl 20 26 50 10 84 26 20 26;l 80 26 98 28;fc 40 44 2.6 4;fc 60 44 2.6 4;l 42 61 58 58',
  h4: 'wc 50 46 32;c 50 46 32;s 20 32 28 16 36 26 42 10 50 24 58 10 64 26 74 16 80 32;c 39 44 5;c 61 44 5;fc 39 44 1.6;fc 61 44 1.6;c 50 61 5 6',
  h5: 'wc 50 46 32;c 50 46 32;s 18 48 10 66 14 80;s 82 48 90 66 86 80;s 18 44 30 22 50 18 70 22 82 44;fc 40 45 2.6 4;fc 60 45 2.6 4;rc 31 55 4 2;rc 69 55 4 2;s 43 60 50 64 57 60',
});
const HUMAN = ['me', 'h1', 'h2', 'h3', 'h4', 'h5'];
const fk = p => FACE[p.face] ? p.face : p.ai || 'me';""")
r("#hero{flex:1","#title .btn+.btn{margin-top:9px}\n#hero{flex:1")
r('<button class="btn pen main" id="start">はじめる</button>','<button class="btn pen main" id="start">CPUと遊ぶ</button>\n  <button class="btn pen" id="online" hidden>友達と遊ぶ</button>')
r(".how{margin-top:10px",".how{margin-top:10px") if ".how{margin-top:10px" in p else None
r("#title .how{",".how{")
r("</style>\n<section class=\"over\" id=\"out\" hidden>","""#room{position:absolute;inset:0;z-index:28;overflow:auto;padding:max(20px,env(safe-area-inset-top)) 20px calc(20px + env(safe-area-inset-bottom)) 32px;background:inherit;display:flex;flex-direction:column;gap:10px}
#room h2{font-weight:400;font-size:32px;line-height:1.2;margin:0;-webkit-text-stroke:.6px}
#room input{font:inherit;font-size:22px;height:54px;padding:0 14px;width:100%;color:inherit;user-select:text;-webkit-user-select:text}
#room .main{min-height:58px;font-size:23px}#room .err{color:var(--red);min-height:24px}#room .say{font-size:15px;color:var(--pale);min-height:22px;text-align:center}
.qr{width:min(210px,56vw);margin:0 auto}.qr svg{display:block;width:100%}
.mem{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;text-align:center;font-size:16px;line-height:1.25}.mem .face{width:52px;height:52px;margin:0 auto}.mem small{display:block;font-size:13px;color:var(--pale)}
.cpu{display:flex;align-items:center;justify-content:center;gap:16px;font-size:19px}.cpu .btn{width:52px;min-height:46px;padding:0}
#lost{position:absolute;top:env(safe-area-inset-top);left:0;right:0;z-index:40;background:var(--red);color:#fff;text-align:center;font-size:15px;padding:4px}
.many .nm i{display:none}.many .nm b{font-size:15px;padding:0 1px}.many .face{width:50px;height:50px}.many .bk{right:0;width:21px;height:29px;line-height:25px;font-size:15px}.many .pt{font-size:14px}.many .fr button{flex:0 0 34px;width:34px}.many .fr button+button{margin-left:-20px}
.rev:has(:nth-child(5)){flex-wrap:wrap}.rev:has(:nth-child(5)) div{flex:0 1 31%}
.ops.five .btn{font-size:14px}.ops.five .face{width:40px;height:40px}
#hand+.time{flex:none}#hand:has(+.time){padding-bottom:0}
</style>
<section class="over" id="out" hidden>""")
r('<section class="over" id="pop" hidden></section>','<section class="over" id="pop" hidden></section>\n<section id="room" hidden></section>\n<div id="lost" role="status" hidden></div>')
r("/*ENGINE*/",open('engine.js').read())
scr=open('screen.js').read()
online=p.replace("<script>\n// =====",'<script src="mqtt.min.js"></script>\n<script src="qrcode.js"></script>\n<script>\n// =====',1).replace("/*SCREEN*/",scr+open('net.js').read())
assert 'mqtt.min.js' in online
solo=p.replace("/*SCREEN*/",scr.replace("  Room?.click?.(s);\n",""))
PWA='''<meta name="robots" content="noindex">
<link rel="manifest" href="manifest.json">
<meta name="theme-color" content="#ffffff">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="理不尽カード">
<link rel="apple-touch-icon" href="icon-192.png">
<link rel="icon" href="icon-192.png">
'''
online=online.replace('<link rel="preconnect"',PWA+'<link rel="preconnect"',1).replace('</body>',"<script>if('serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));</script>\n</body>",1)
open('../index.html','w').write(online); open('solo.html','w').write(solo)
