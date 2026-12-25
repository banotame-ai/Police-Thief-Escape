// TASK 004 검증: 기본 조작 ✥ 십자 방향키(D-pad) + 🕹️ 원형 조이스틱 옵션(SAVE.ext.opt.pad) + SW v2-7
// 사용: node tests/verify-task004.js <스크린샷 폴더(저장소 밖 권장)>
let chromium;
try { ({ chromium } = require('playwright')); } catch (e) { ({ chromium } = require(require('path').resolve(__dirname, '../../_qa/node_modules/playwright'))); }
const http = require('http'), fs = require('fs'), path = require('path'), { execSync } = require('child_process');
const ROOT = path.resolve(__dirname, '..');
const OUT = path.resolve(process.argv[2] || path.join(ROOT, '..', '_qa', 'shots', 'pte-task004'));
const BASE = '/Police-Thief-Escape/', PORT = 8770, CACHE = 'police-thief-v2-7', OLD_CACHE = 'police-thief-v2-6', BASE_COMMIT = '6b84c85';
fs.mkdirSync(OUT, { recursive: true });
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.png': 'image/png', '.jpg': 'image/jpeg', '.webmanifest': 'application/manifest+json' };
let serverUp = true;
const srv = http.createServer((req, res) => {
  if (!serverUp) { req.socket.destroy(); return; }
  let u = decodeURIComponent(req.url.split('?')[0]);
  if (!u.startsWith(BASE)) { res.writeHead(404); return res.end(); }
  u = u.slice(BASE.length) || 'index.html';
  fs.readFile(path.join(ROOT, u), (e, d) => {
    if (e) { res.writeHead(404, { 'Content-Type': 'text/plain' }); return res.end('nf'); }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(u)] || 'application/octet-stream', 'Cache-Control': 'no-cache' }); res.end(d);
  });
}).listen(PORT);
const URL0 = `http://localhost:${PORT}${BASE}`;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const report = { pass: [], fail: [], data: {} };
const ok = (name, cond, info) => { (cond ? report.pass : report.fail).push(name + (info !== undefined ? ' :: ' + JSON.stringify(info) : '')); console.log((cond ? '  ✅ ' : '  ❌ ') + name + (info !== undefined ? '  ' + JSON.stringify(info).slice(0, 700) : '')); };
const VPS = [{ name: 'phone', w: 390, h: 844, mobile: true }, { name: 'tab1024', w: 1024, h: 768, mobile: false }];
const errTotals = {};
const F2 = { unlocked: 4, stars: [3, 2, 1, 0], snd: true, cur: null, coins: 120, inv: { cloak: 1, donut: 2, shoes: 0, box: 1, banana: 1 }, skins: { thief: ['classic', 'ninja'], police: ['classic'] }, skin: { thief: 'ninja', police: 'classic' }, hunt: [1], maze: [], fc: { lv: { 0: true }, maze: {}, hunt: { 0: true } }, hint: true,
  ext: { v: 1, stk: { p_first: 1 }, cnt: { gems: 3 }, mg: { best: 2, plays: 4 }, opt: { bgm: true } } };
const FIELDS = ['unlocked', 'stars', 'snd', 'cur', 'coins', 'inv', 'skins', 'skin', 'hunt', 'maze', 'fc', 'hint'];

async function newPage(browser, vp, opts = {}) {
  const ctx = await browser.newContext({ viewport: { width: vp.w, height: vp.h }, isMobile: vp.mobile, hasTouch: vp.mobile, deviceScaleFactor: 1, serviceWorkers: opts.sw ? 'allow' : 'block' });
  const page = await ctx.newPage();
  const errs = { console: [], page: [] };
  page.on('console', m => { if (m.type() === 'error') errs.console.push(m.text()); });
  page.on('pageerror', e => errs.page.push(String(e)));
  return { ctx, page, errs };
}
async function boot(page, save) {
  await page.goto(URL0, { waitUntil: 'load' });
  await page.evaluate(s => { localStorage.clear(); if (s) localStorage.setItem('policeThiefEscape_v2', JSON.stringify(s)); }, save || null);
  await page.reload({ waitUntil: 'load' });
  await page.waitForFunction(() => window.__game);
  await page.evaluate(HELP_SRC);
  await sleep(200);
}
const shot = (page, name) => page.screenshot({ path: path.join(OUT, name + '.png') });
const noHScroll = page => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
/* 레이아웃: 4개 방향 버튼을 따로 넣어 #items/#act/#mugLook/HUD와 겹침·잘림 검사 */
async function layoutCheck(page) {
  return page.evaluate(() => {
    const vis = e => { if (!e) return null; const cs = getComputedStyle(e); if (cs.display === 'none' || cs.visibility === 'hidden' || (!e.offsetParent && cs.position !== 'fixed')) return null; const b = e.getBoundingClientRect(); return b.width ? b : null; };
    const ids = ['dU', 'dL', 'dR', 'dD', 'items', 'act', 'mis', 'tb', 'lvname', 'coinHud', 'hp', 'mugLook'], B = {}; ids.forEach(i => B[i] = vis(document.getElementById(i)));
    const W = innerWidth, H = innerHeight, out = [], ov = [];
    for (const i of ids) { const b = B[i]; if (!b) continue; if (b.left < -.5 || b.top < -.5 || b.right > W + .5 || b.bottom > H + .5) out.push(i); }
    const inter = (a, b) => a && b && a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
    for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) if (inter(B[ids[i]], B[ids[j]])) ov.push(ids[i] + '×' + ids[j]);
    const it = B.items, du = B.dR;
    return { out, ov, gapItems: it && du ? Math.round((it.left - du.right) * 10) / 10 : null };
  });
}
/* 페이지 안 도우미: 합성 PointerEvent(pointerId로 손가락 구분), 버튼 중심, 프레임 대기, 열린 방향으로 순간이동 */
const HELP_SRC = `window.__pe=(el,type,x,y,id)=>el.dispatchEvent(new PointerEvent(type,{bubbles:true,cancelable:true,pointerId:id,pointerType:'touch',isPrimary:id===1,clientX:x,clientY:y,button:0,buttons:type==='pointerup'||type==='pointercancel'?0:1}));
window.__bc=id=>{const r=document.getElementById(id).getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height/2,r};};
window.__fr=n=>new Promise(res=>{let k=0;const f=()=>++k>=n?res():requestAnimationFrame(f);requestAnimationFrame(f);});
window.__V={u:[0,-1],d:[0,1],l:[-1,0],r:[1,0]};
window.__tp=(need)=>{const g=window.__game,G=g.G;for(let y=1;y<G.h-1;y++)for(let x=1;x<G.w-1;x++){if(!g.canWalk(x,y))continue;if(need.every(d=>{const v=__V[d];return g.canWalk(x+v[0],y+v[1])&&g.canWalk(x+2*v[0],y+2*v[1]);})){const p=G.p;p.fx=p.tx=p.ox=x;p.fy=p.ty=p.oy=y;p.path=[];p.moving=false;g.input.buf=null;return[x,y];}}return null;};
window.__tpb=(open,blocked)=>{const g=window.__game,G=g.G;for(let y=1;y<G.h-1;y++)for(let x=1;x<G.w-1;x++){if(!g.canWalk(x,y))continue;if(open.every(d=>{const v=__V[d];return g.canWalk(x+v[0],y+v[1])&&g.canWalk(x+2*v[0],y+2*v[1]);})&&blocked.every(d=>{const v=__V[d];return !g.canWalk(x+v[0],y+v[1]);})){const p=G.p;p.fx=p.tx=p.ox=x;p.fy=p.ty=p.oy=y;p.path=[];p.moving=false;p.last=null;g.input.buf=null;return[x,y];}}return null;};
window.__press=()=>[...document.querySelectorAll('#dpad button.press')].map(b=>b.dataset.dir).sort().join('');`;

(async () => {
  const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
  const src = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const baseSrc = execSync(`git show ${BASE_COMMIT}:index.html`, { cwd: ROOT, maxBuffer: 1 << 26 }).toString();

  // ── 0. 정적·기준선 ──
  console.log('\n=== 0. 문법·기준선(정적) ===');
  {
    const scripts = [...src.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
    let synErr = 0; for (const s of scripts) { try { new Function(s); } catch (e) { synErr++; } }
    ok('정적: 인라인 스크립트 구문 오류 0', synErr === 0, { scripts: scripts.length, synErr });
    const blk = s => (s.match(/\/\*LEVELS\*\/[\s\S]*?\/\*END\*\//) || [''])[0];
    ok(`정적: /*LEVELS*/~/*END*/ 18단계 데이터가 기준 커밋 ${BASE_COMMIT}과 한 글자도 같음`, blk(baseSrc) && blk(baseSrc) === blk(src), { len: blk(src).length });
    const cm = execSync('node tests/check-maps.js', { cwd: ROOT }).toString().trim().split('\n').pop();
    ok('정적: node tests/check-maps.js → ALL MAPS OK (18)', cm === 'ALL MAPS OK (18)', cm);
    const sw = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8'), baseSw = execSync(`git show ${BASE_COMMIT}:sw.js`, { cwd: ROOT }).toString();
    const code = sw.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
    ok('정적: sw.js CACHE_NAME police-thief-v2-7 · cache.addAll 미사용 · 바뀐 줄은 CACHE_NAME 하나뿐', /CACHE_NAME = 'police-thief-v2-7'/.test(sw) && !/\.addAll\s*\(/.test(code) && baseSw.replace(OLD_CACHE, CACHE).replace(/\r\n/g, '\n') === sw.replace(/\r\n/g, '\n'));
    // 손대면 안 되는 함수 본문: 기준 커밋과 같은지
    const fnLine = (s, re) => { const m = s.match(re); return m ? m[0] : null; };
    const keep = {
      whistle: /function whistle\(\)\{[^\n]*\n[^\n]*\n[^\n]*\n[^\n]*/,
      setDir: /function setDir\(d,d2\)\{[^\n]*/, OPP: /const OPP=[^\n]*/, pickStep: /function pickStep\([\s\S]*?\n(?=function stepPlayer)/, stepPlayer: /function stepPlayer\([\s\S]*?\n(?=function |const |let )/,
      actPress: /function actPress\(\)\{[^\n]*/, actDown: /\$\('act'\)\.addEventListener\('pointerdown'[^\n]*/, setActFace: /function setActFace\(\)\{[^\n]*\n[^\n]*\n[^\n]*/,
      KEYMAP: /const KEYMAP=[^\n]*/, keyDir: /function keyDir\(\)\{[^\n]*/, keydown: /addEventListener\('keydown'[^\n]*/, keyup: /addEventListener\('keyup'[^\n]*/,
      PAD: /const PAD=\{[^\n]*/, stickTo: /function stickTo\([^\n]*/, COIN: /const COIN_BY_STAR=[^\n]*/, SHOP: /const SHOP_TOOL_PRICES=[^\n]*/, DEAD: /const DEAD_MSG=[^\n]*/,
    };
    const diff = Object.entries(keep).filter(([k, re]) => { const a = fnLine(baseSrc, re), b = fnLine(src, re); return !a || a !== b; }).map(([k]) => k);
    ok('정적: whistle·setDir·OPP·pickStep·stepPlayer·actPress·#act pointerdown·setActFace·KEYMAP·keyDir·keydown/keyup·PAD·stickTo·COIN_BY_STAR·SHOP_TOOL_PRICES·DEAD_MSG 기준 커밋과 동일', diff.length === 0, { diff });
    const callers = ['function mazeCaught', 'function die', 'function startDance', 'function openTask'].map(n => (src.split(n)[1] || '').split('\n')[0].includes('clearPad()'));
    const mug = /p\.path=\[\];p\.moving=false;input\.dir=null;input\.buf=null;clearPad\(\);/.test(src);
    ok('정적: clearPad() 호출처(mazeCaught·die·startDance·openTask·mugCatch·blur) 그대로', callers.every(Boolean) && mug && /addEventListener\('blur',\(\)=>\{held\.length=0;input\.dir=null;input\.dir2=null;clearPad\(\);\}\)/.test(src), { callers, mug });
    ok('정적: 외부 CDN/웹폰트 0 (http(s):// 스크립트·링크 없음)', !/<script[^>]+src=["']https?:|<link[^>]+href=["']https?:/i.test(src));
  }

  // ── 1. 저장 ──
  console.log('\n=== 1. 저장(SAVE.ext.opt.pad) ===');
  {
    const P = await newPage(browser, VPS[0]); const { page } = P;
    await boot(page, null);
    const n = await page.evaluate(() => { const g = window.__game; return { opt: JSON.stringify(g.SAVE.ext.opt), mode: g.getPadMode(), cls: document.getElementById('pad').className, api: ['DPAD', 'setPadMode', 'getPadMode', 'applyPadMode', 'PAD', 'clearPad', 'actPress', 'setActFace', 'input', 'STAT'].filter(k => !(k in g)), pad: JSON.stringify(Object.keys(g.PAD)) }; });
    ok('저장: 새 저장 → ext.opt = {bgm:true,pad:"dpad"} · #pad.dpad · __game 새 이름(DPAD·setPadMode·getPadMode·applyPadMode)+기존 이름 · PAD {pid,dead,knob}', n.opt === '{"bgm":true,"pad":"dpad"}' && n.mode === 'dpad' && n.cls === 'dpad' && n.api.length === 0 && n.pad === '["pid","dead","knob"]', n);
    await boot(page, F2);
    const o = await page.evaluate(() => JSON.parse(JSON.stringify(window.__game.SAVE)));
    const diffs = FIELDS.filter(k => JSON.stringify(o[k]) !== JSON.stringify(F2[k]));
    ok('저장: 옛 저장(opt:{bgm:true}만) → pad:"dpad" 추가 · 기존 12필드 불변 · ext(stk·cnt·mg) 유지', o.ext.opt.pad === 'dpad' && o.ext.opt.bgm === true && diffs.length === 0 && o.ext.stk.p_first === 1 && o.ext.cnt.gems === 3 && o.ext.mg.best === 2 && o.ext.mg.plays === 4, { diffs, opt: o.ext.opt });
    await boot(page, Object.assign({}, F2, { ext: Object.assign({}, F2.ext, { opt: { bgm: false, pad: 'joystick?' } }) }));
    const bad = await page.evaluate(() => JSON.stringify(window.__game.SAVE.ext.opt));
    ok('저장: 잘못된 pad 값 → "dpad"로 정리 · bgm:false 유지', bad === '{"bgm":false,"pad":"dpad"}', bad);
    const api = await page.evaluate(() => { const g = window.__game, r = [g.setPadMode('zzz'), g.getPadMode(), g.SAVE.ext.opt.pad]; return r; });
    ok('저장: setPadMode("zzz") 무시(그대로 dpad)', api.join() === 'dpad,dpad,dpad', api);
    const base = await page.evaluate(() => { const g = window.__game; return { L: g.LEVELS.length, I: Object.keys(g.ITEMS).length, S: Object.keys(g.SKIN_DEFS.thief).length + Object.keys(g.SKIN_DEFS.police).length, T: Object.keys(g.TASKS).length, K: g.STICKERS.length }; });
    ok('기준선: LEVELS 18 · ITEMS 5 · SKIN_DEFS 6 · TASKS 9 · STICKERS 24', base.L === 18 && base.I === 5 && base.S === 6 && base.T === 9 && base.K === 24, base);
    errTotals.save = { console: P.errs.console.length, page: P.errs.page.length, list: P.errs.console.concat(P.errs.page).slice(0, 5) };
    await P.ctx.close();
  }

  // ── 2~6. 화면별 D-pad ──
  for (const vp of VPS) {
    console.log(`\n=== D-pad [${vp.name} ${vp.w}×${vp.h}] ===`);
    const P = await newPage(browser, vp); const { page } = P;
    await boot(page, F2);
    // 2. 기본 표시 (도둑 잡기)
    await page.evaluate(() => { window.__game.startHunt(0); });
    await sleep(250);
    const D = await page.evaluate(() => {
      const pad = document.getElementById('pad'), cs = getComputedStyle(pad), bf = getComputedStyle(pad, '::before');
      const R = id => { const r = document.getElementById(id).getBoundingClientRect(); return { l: Math.round(r.left * 10) / 10, t: Math.round(r.top * 10) / 10, w: Math.round(r.width * 10) / 10, h: Math.round(r.height * 10) / 10, r: Math.round(r.right * 10) / 10, b: Math.round(r.bottom * 10) / 10 }; };
      const b = { u: R('dU'), l: R('dL'), r: R('dR'), d: R('dD') };
      const btn = document.getElementById('dU'), bcs = getComputedStyle(btn);
      return { dpad: getComputedStyle(document.getElementById('dpad')).display, stick: getComputedStyle(document.getElementById('stick')).display, radius: cs.borderTopLeftRadius, bg: cs.backgroundImage, before: bf.content, ta: cs.touchAction, b,
        gapX: Math.round((b.r.l - b.u.r) * 10) / 10, gapY: Math.round((b.d.t - b.l.b) * 10) / 10,
        labels: ['dU', 'dL', 'dR', 'dD'].map(i => document.getElementById(i).getAttribute('aria-label') + ':' + document.getElementById(i).textContent.trim()), dirs: ['dU', 'dL', 'dR', 'dD'].map(i => document.getElementById(i).dataset.dir).join(''),
        font: parseFloat(bcs.fontSize), color: bcs.color, border: bcs.borderTopWidth, btnTA: bcs.touchAction, us: bcs.userSelect || bcs.webkitUserSelect, role: document.getElementById('dpad').getAttribute('role'), group: document.getElementById('dpad').getAttribute('aria-label') };
    });
    const cross = Math.abs((D.b.u.l + D.b.u.w / 2) - (D.b.d.l + D.b.d.w / 2)) < 1 && Math.abs(D.b.l.t - D.b.r.t) < 1 && D.b.u.b < D.b.l.t && D.b.d.t > D.b.l.b && D.b.l.r < D.b.u.l && D.b.r.l > D.b.u.r;
    const sizes = Object.values(D.b).map(x => Math.min(x.w, x.h));
    ok(`[${vp.name}] D-pad 기본 표시: #dpad 보임·#stick 숨김·원형 베이스(radius·radial 배경)·점선 링 없음 · touch-action:none`, D.dpad !== 'none' && D.stick === 'none' && D.radius === '0px' && D.bg === 'none' && (D.before === 'none' || D.before === 'normal') && D.ta === 'none' && D.btnTA === 'none', { dpad: D.dpad, stick: D.stick, radius: D.radius, bg: D.bg, before: D.before });
    ok(`[${vp.name}] 버튼 4개 ≥56×56(실측 ${sizes.join('/')}px) · 간격 4~6px(가로 ${D.gapX}·세로 ${D.gapY}) · 십자 배치 · 글리프/aria-label · 글자 ${D.font}px`, sizes.every(s => s >= 56) && D.gapX >= 4 && D.gapX <= 6 && D.gapY >= 4 && D.gapY <= 6 && cross && D.dirs === 'ulrd' && D.labels.every(l => /:[▲▼◀▶]/.test(l)) && D.font >= 28 && D.font <= 34 && D.role === 'group' && D.group === '방향키', { b: D.b, labels: D.labels, color: D.color, border: D.border });
    let lay = await layoutCheck(page), hs = await noHScroll(page);
    await shot(page, `01-hunt-default-${vp.name}`);
    ok(`[${vp.name}] 도둑 잡기: 방향키·호루라기·HUD 겹침 0·잘림 0·가로 스크롤 0`, lay.ov.length === 0 && lay.out.length === 0 && hs, lay);

    // 3. 4방향 이동 (합성 포인터 — 포인터 캡처는 실제 포인터에서만, 실제 터치는 아래 CDP에서)
    const M = await page.evaluate(async () => {
      const g = window.__game, G = g.G, out = {};
      for (const [d, id] of [['u', 'dU'], ['d', 'dD'], ['l', 'dL'], ['r', 'dR']]) {
        const t = __tp([d]); await __fr(2); const b = document.getElementById(id), c = __bc(id), x0 = G.p.fx, y0 = G.p.fy;
        __pe(b, 'pointerdown', c.x, c.y, 11); const dn = { dir: g.input.dir, dir2: g.input.dir2, press: __press(), scale: getComputedStyle(b).transform };
        await new Promise(r => setTimeout(r, 500));
        const dx = G.p.fx - x0, dy = G.p.fy - y0, held = g.input.dir;
        __pe(b, 'pointerup', c.x, c.y, 11); await __fr(1);
        out[d] = { t, dn, dx: Math.round(dx * 100) / 100, dy: Math.round(dy * 100) / 100, held, up: { dir: g.input.dir, dir2: g.input.dir2, press: __press(), ptrs: g.DPAD.ptrs.size } };
      }
      return out;
    });
    const V = { u: [0, -1], d: [0, 1], l: [-1, 0], r: [1, 0] };
    const mOk = Object.entries(M).every(([d, o]) => o.dn.dir === d && o.dn.press === d && o.dn.scale !== 'none' && o.held === d && (o.dx * V[d][0] + o.dy * V[d][1]) >= .9 && o.up.dir === null && o.up.press === '' && o.up.ptrs === 0);
    ok(`[${vp.name}] 4방향: pointerdown → input.dir u/d/l/r·.press(scale) · 0.5초 누르면 계속 이동(≥0.9칸) · pointerup → dir null·.press 0`, mOk, Object.fromEntries(Object.entries(M).map(([d, o]) => [d, { dir: o.dn.dir, press: o.dn.press, dx: o.dx, dy: o.dy, up: o.up.dir }])));
    // 눌림 상태 스크린샷(②): 누른 채로 찍기
    await page.evaluate(async () => { __tp(['u']); const c = __bc('dU'); __pe(document.getElementById('dU'), 'pointerdown', c.x, c.y, 12); await __fr(3); });
    await shot(page, `02-dpad-pressed-up-${vp.name}`);
    await page.evaluate(() => { const c = __bc('dU'); __pe(document.getElementById('dU'), 'pointerup', c.x, c.y, 12); });

    // 4. 대각선
    const DG = await page.evaluate(async () => {
      const g = window.__game, G = g.G, r = {}, U = document.getElementById('dU'), Rb = document.getElementById('dR'), Db = document.getElementById('dD');
      const cu = __bc('dU'), cr = __bc('dR'), cd = __bc('dD');
      // ① 두 손가락 ↑(1) + →(2)
      const t = __tpb(['u'], ['r']); const d0 = g.STAT.diag; const x0 = G.p.fx, y0 = G.p.fy;
      __pe(U, 'pointerdown', cu.x, cu.y, 1); __pe(Rb, 'pointerdown', cr.x, cr.y, 2);
      r.two = { dir: g.input.dir, dir2: g.input.dir2, press: __press() };
      await new Promise(res => setTimeout(res, 700));
      r.two.dx = Math.round((G.p.fx - x0) * 100) / 100; r.two.dy = Math.round((G.p.fy - y0) * 100) / 100; r.two.diag = g.STAT.diag - d0; r.two.t = t;
      __pe(Rb, 'pointerup', cr.x, cr.y, 2); r.oneLeft = { dir: g.input.dir, dir2: g.input.dir2, press: __press() };
      __pe(U, 'pointerup', cu.x, cu.y, 1); r.none = { dir: g.input.dir, press: __press() };
      // ② 한 손가락 끌기: ↑ → (↑·→ 안쪽 모서리) → 가운데 빈 칸 → → 버튼 → 십자 바깥
      __tp(['u', 'r']);
      const ur = cu.r, rr = cr.r, corner = { x: (ur.right + rr.left) / 2, y: (ur.bottom + rr.top) / 2 }, center = { x: cu.x, y: cr.y };
      __pe(U, 'pointerdown', cu.x, cu.y, 3); r.drag0 = { dir: g.input.dir, dir2: g.input.dir2 };
      __pe(U, 'pointermove', corner.x, corner.y, 3); r.dragCorner = { dir: g.input.dir, dir2: g.input.dir2, press: __press() };
      __pe(U, 'pointermove', center.x, center.y, 3); r.dragCenter = { dir: g.input.dir, dir2: g.input.dir2, press: __press() };
      __pe(U, 'pointermove', cr.x, cr.y, 3); r.dragRight = { dir: g.input.dir, dir2: g.input.dir2, press: __press() };
      __pe(U, 'pointermove', cr.r.right + 60, cr.y, 3); r.dragOut = { dir: g.input.dir, press: __press() };
      __pe(U, 'pointerup', cr.r.right + 60, cr.y, 3); r.dragUp = { dir: g.input.dir, ptrs: g.DPAD.ptrs.size };
      // 반대 방향 ↑(4) 다음 ↓(5) → 나중 것 하나만
      __pe(U, 'pointerdown', cu.x, cu.y, 4); __pe(Db, 'pointerdown', cd.x, cd.y, 5); r.opp = { dir: g.input.dir, dir2: g.input.dir2, press: __press() };
      __pe(Db, 'pointerup', cd.x, cd.y, 5); r.oppLeft = g.input.dir; __pe(U, 'pointerup', cu.x, cu.y, 4);
      // 3개(↑ → ↓) → 마지막 두 개(직각): ↓ 주, → 보조
      __pe(U, 'pointerdown', cu.x, cu.y, 6); __pe(Rb, 'pointerdown', cr.x, cr.y, 7); __pe(Db, 'pointerdown', cd.x, cd.y, 8); r.three = { dir: g.input.dir, dir2: g.input.dir2 };
      [[U, 6, cu], [Rb, 7, cr], [Db, 8, cd]].forEach(([b, id, c]) => __pe(b, 'pointerup', c.x, c.y, id));
      r.end = { dir: g.input.dir, ptrs: g.DPAD.ptrs.size, press: __press() };
      return r;
    });
    ok(`[${vp.name}] 대각선 ① 두 손가락 ↑+→ → dir r / dir2 u (마지막 누른 → 가 주) · →가 막힌 칸에서 보조 ↑로 진행(dy ${DG.two.dy}, STAT.diag +${DG.two.diag}) · → 떼면 ↑ 계속`, DG.two.dir === 'r' && DG.two.dir2 === 'u' && DG.two.press === 'ru' && DG.two.diag >= 1 && DG.two.dy < -.5 && DG.oneLeft.dir === 'u' && DG.oneLeft.dir2 === null && DG.oneLeft.press === 'u' && DG.none.dir === null && DG.none.press === '', DG.two);
    ok(`[${vp.name}] 대각선 ② 한 손가락 끌기: ↑ → 안쪽 모서리(↑·→ 둘 다) → 가운데 빈 칸(정지) → → 버튼(→) → 십자 바깥(정지) → 떼면 null`, DG.drag0.dir === 'u' && DG.dragCorner.press === 'ru' && DG.dragCorner.dir === 'r' && DG.dragCorner.dir2 === 'u' && DG.dragCenter.dir === null && DG.dragCenter.press === '' && DG.dragRight.dir === 'r' && DG.dragRight.dir2 === null && DG.dragOut.dir === null && DG.dragUp.dir === null && DG.dragUp.ptrs === 0, { c: DG.dragCorner, ce: DG.dragCenter, r: DG.dragRight, o: DG.dragOut });
    ok(`[${vp.name}] 반대 두 방향 ↑+↓ → 나중 것(↓) 하나만 · 3개(↑→↓) → 마지막 두 개(↓ 주·→ 보조) · 전부 떼면 잔상 0`, DG.opp.dir === 'd' && DG.opp.dir2 === null && DG.oppLeft === 'u' && DG.three.dir === 'd' && DG.three.dir2 === 'r' && DG.end.dir === null && DG.end.ptrs === 0 && DG.end.press === '', { opp: DG.opp, three: DG.three, end: DG.end });
    // 대각선 스크린샷(④): 두 손가락 누른 상태
    await page.evaluate(async () => { __tp(['u', 'r']); const cu = __bc('dU'), cr = __bc('dR'); __pe(document.getElementById('dU'), 'pointerdown', cu.x, cu.y, 21); __pe(document.getElementById('dR'), 'pointerdown', cr.x, cr.y, 22); await new Promise(r => setTimeout(r, 300)); });
    await shot(page, `04-dpad-diagonal-${vp.name}`);
    await page.evaluate(() => { const cu = __bc('dU'), cr = __bc('dR'); __pe(document.getElementById('dU'), 'pointerup', cu.x, cu.y, 21); __pe(document.getElementById('dR'), 'pointerup', cr.x, cr.y, 22); });

    // 5. 안전 해제
    const SR = await page.evaluate(async () => {
      const g = window.__game, U = document.getElementById('dU'), cu = __bc('dU'), r = {};
      const down = id => { __pe(U, 'pointerdown', cu.x, cu.y, id); return g.input.dir; };
      const st = () => ({ dir: g.input.dir, dir2: g.input.dir2, press: __press(), ptrs: g.DPAD.ptrs.size });
      down(31); __pe(U, 'pointercancel', cu.x, cu.y, 31); r.cancel = st();
      down(32); U.dispatchEvent(new PointerEvent('lostpointercapture', { bubbles: true, pointerId: 32, pointerType: 'touch' })); r.lost = st();
      down(33); window.dispatchEvent(new Event('blur')); r.blur = st();
      down(34); Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); document.dispatchEvent(new Event('visibilitychange')); r.vis = st(); delete document.hidden; document.dispatchEvent(new Event('visibilitychange'));
      // 캡처 안 된 포인터의 pointerleave → 안전 해제 / 다른 손가락이 남아 있으면 그 방향 유지
      const Rb = document.getElementById('dR'), cr = __bc('dR');
      down(35); __pe(Rb, 'pointerdown', cr.x, cr.y, 36); __pe(U, 'pointerleave', cu.x, cu.y - 80, 35); r.leave = st();
      __pe(Rb, 'pointerup', cr.x, cr.y, 36); r.leave2 = st();
      return r;
    });
    const clean = s => s.dir === null && s.dir2 === null && s.press === '' && s.ptrs === 0;
    ok(`[${vp.name}] 안전 해제: pointercancel·lostpointercapture·blur·visibilitychange(hidden) → dir null·.press 0 · 캡처 없는 pointerleave → 그 손가락만 해제(남은 → 유지)`, clean(SR.cancel) && clean(SR.lost) && clean(SR.blur) && clean(SR.vis) && SR.leave.dir === 'r' && SR.leave.press === 'r' && clean(SR.leave2), SR);

    // 6. 멀티터치 + 호루라기 (합성 포인터)
    const W = await page.evaluate(async () => {
      const g = window.__game; g.startHunt(0); await __fr(3); const G = g.G; G.wcd = 0;
      const R = __tp(['r']) ? 'r' : null; const d = R || 'd'; if (!R) __tp(['d']); const id = d === 'r' ? 'dR' : 'dD', B = document.getElementById(id), c = __bc(id);
      const act = document.getElementById('act'), ar = act.getBoundingClientRect(), ax = ar.left + ar.width / 2, ay = ar.top + ar.height / 2;
      __pe(B, 'pointerdown', c.x, c.y, 1); await new Promise(r => setTimeout(r, 200));
      const x0 = G.p.fx, y0 = G.p.fy;
      __pe(act, 'pointerdown', ax, ay, 2);
      const w = { wcd: G.wcd, boost: G.boost, toast: document.getElementById('toast').textContent, dir: g.input.dir, press: __press(), actPress: act.classList.contains('press'), ptrs: g.DPAD.ptrs.size };
      __pe(act, 'pointerup', ax, ay, 2);
      await new Promise(r => setTimeout(r, 400));
      const moved = Math.round(Math.hypot(G.p.fx - x0, G.p.fy - y0) * 100) / 100, after = { dir: g.input.dir, press: __press(), lbl: act.querySelector('.act-lbl').textContent };
      const wb = G.wcd; __pe(act, 'pointerdown', ax, ay, 3); const again = { same: G.wcd === wb, toast: document.getElementById('toast').textContent, dir: g.input.dir };
      G.wcd = 0; act.click(); const clk = G.wcd;
      __pe(B, 'pointerup', c.x, c.y, 1);
      G.wcd = 0; document.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true })); window.dispatchEvent(new KeyboardEvent('keydown', { key: ' ' })); const sp = G.wcd;
      return { want: d, w, moved, after, again, clk, sp, size: [Math.round(ar.width), Math.round(ar.height)], end: { dir: g.input.dir, press: __press() } };
    });
    ok(`[${vp.name}] 멀티터치: 방향키(pointerId 1) 누른 채 #act(pointerId 2) → 즉시 호루라기(wcd 8·boost 1.4·토스트) · 방향·.press 유지 · 계속 이동(${W.moved}칸) · 쿨타임 숫자(${W.after.lbl})`, W.w.wcd === 8 && W.w.boost === 1.4 && W.w.toast.startsWith('📣') && W.w.dir === W.want && W.w.press === W.want && W.w.actPress && W.w.ptrs === 1 && W.moved > .5 && W.after.dir === W.want && /^\d초$/.test(W.after.lbl), { w: W.w, after: W.after });
    ok(`[${vp.name}] 쿨타임 중 #act 재입력 → wcd 불변·안내 토스트 · click 발동 0 · #act ${W.size.join('×')}(≥76) · Space → wcd 8 · 떼면 잔상 0`, W.again.same && /초 뒤에 다시/.test(W.again.toast) && W.again.dir === W.want && W.clk === 0 && W.size.every(s => s >= 76) && W.sp === 8 && W.end.dir === null && W.end.press === '', { again: W.again, clk: W.clk, sp: W.sp });

    // 6b. 실제 멀티터치(CDP) — 폰
    if (vp.mobile) {
      const cdp = await P.ctx.newCDPSession(page);
      const T = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts });
      const pos = await page.evaluate(() => { const g = window.__game; g.startHunt(0); return null; });
      await sleep(200);
      const q = await page.evaluate(() => { __tp(['u', 'r']); window.__game.G.wcd = 0; const u = __bc('dU'), r = __bc('dR'), a = document.getElementById('act').getBoundingClientRect(); return { u: [u.x, u.y], corner: [(u.r.right + r.r.left) / 2, (u.r.bottom + r.r.top) / 2], center: [u.x, r.y], r: [r.x, r.y], a: [a.left + a.width / 2, a.top + a.height / 2] }; });
      const S = () => page.evaluate(() => ({ dir: window.__game.input.dir, dir2: window.__game.input.dir2, press: __press(), wcd: window.__game.G.wcd, x: window.__game.G.p.fx, y: window.__game.G.p.fy, lbl: document.querySelector('#act .act-lbl').textContent }));
      await T('touchStart', [{ x: q.u[0], y: q.u[1], id: 1 }]); await sleep(150); const c1 = await S();
      await T('touchMove', [{ x: q.corner[0], y: q.corner[1], id: 1 }]); await sleep(80); const c2 = await S();
      await T('touchMove', [{ x: q.center[0], y: q.center[1], id: 1 }]); await sleep(80); const c3 = await S();
      await T('touchMove', [{ x: q.r[0], y: q.r[1], id: 1 }]); await sleep(80); const c4 = await S();
      await T('touchMove', [{ x: q.u[0], y: q.u[1], id: 1 }]); await sleep(120); await page.evaluate(() => __tp(['u'])); await sleep(30); const c5 = await S();
      await T('touchStart', [{ x: q.u[0], y: q.u[1], id: 1 }, { x: q.a[0], y: q.a[1], id: 2 }]); const c6 = await S();
      await T('touchEnd', [{ x: q.a[0], y: q.a[1], id: 2 }]); await sleep(1100); const c7 = await S();
      await shot(page, `03-dpad-plus-whistle-cooldown-${vp.name}`);
      await T('touchEnd', []); await sleep(150); const c8 = await S();
      ok('실제 멀티터치(CDP 터치): ↑ 누름 → 안쪽 모서리로 끌기(↑·→) → 가운데(정지) → →(→) → ↑ · 왼손 유지한 채 오른손 #act 터치 순간 호루라기 · 방향 유지·계속 이동 · 쿨타임 숫자 · 다 떼면 정지', c1.dir === 'u' && c2.press === 'ru' && c3.dir === null && c4.dir === 'r' && c5.dir === 'u' && c6.wcd > 7.9 && c6.dir === 'u' && c7.dir === 'u' && c7.y < c6.y - .5 && /^\d초$/.test(c7.lbl) && c8.dir === null && c8.press === '', { c1, c2, c3, c4, c5, c6, c7, c8 });
    } else {
      // 태블릿: 실제 마우스(포인터 캡처가 실제로 걸리는 경로)로 누름·경계 넘어 끌기·뗌
      const q = await page.evaluate(() => { window.__game.startHunt(0); return null; });
      await sleep(200);
      const pt = await page.evaluate(() => { __tp(['u', 'r']); window.__game.G.wcd = 0; const u = __bc('dU'), r = __bc('dR'); return { u: [u.x, u.y], r: [r.x, r.y], corner: [(u.r.right + r.r.left) / 2, (u.r.bottom + r.r.top) / 2] }; });
      const S = () => page.evaluate(() => ({ dir: window.__game.input.dir, dir2: window.__game.input.dir2, press: __press(), cap: document.getElementById('dU').hasPointerCapture(1) }));
      await page.mouse.move(pt.u[0], pt.u[1]); await page.mouse.down(); await sleep(60); const m1 = await S();
      await page.mouse.move(pt.corner[0], pt.corner[1], { steps: 4 }); await sleep(40); const m2 = await S();
      await page.mouse.move(pt.r[0], pt.r[1], { steps: 4 }); await sleep(40); const m3 = await S();
      await page.mouse.up(); await sleep(40); const m4 = await S();
      await shot(page, `03-dpad-plus-whistle-cooldown-${vp.name}`);
      ok(`[${vp.name}] 실제 마우스 포인터(캡처): ↑ 누름 → 모서리(↑·→) → → 버튼으로 끌기(캡처 중 pointerleave로 끊기지 않음) → 떼면 null`, m1.dir === 'u' && m2.press === 'ru' && m3.dir === 'r' && m3.press === 'r' && m4.dir === null && m4.press === '', { m1, m2, m3, m4 });
      // 쿨타임 화면(③): 방향키 누른 채 #act
      await page.evaluate(async () => { const g = window.__game; __tp(['u']); g.G.wcd = 0; const u = __bc('dU'), a = document.getElementById('act').getBoundingClientRect(); __pe(document.getElementById('dU'), 'pointerdown', u.x, u.y, 41); __pe(document.getElementById('act'), 'pointerdown', a.left + 20, a.top + 20, 42); await new Promise(r => setTimeout(r, 1100)); });
      await shot(page, `03-dpad-plus-whistle-cooldown-${vp.name}`);
      await page.evaluate(() => { const u = __bc('dU'); __pe(document.getElementById('dU'), 'pointerup', u.x, u.y, 41); });
    }

    // 5b. 게임 이벤트 뒤 잔상 0 (win→startDance, openTask, mazeCaught, mugCatch, clearPad 직접)
    const EV = await page.evaluate(async () => {
      const g = window.__game, r = {}, st = () => ({ dir: g.input.dir, press: __press(), ptrs: g.DPAD.ptrs.size });
      const hold = () => { const c = __bc('dL'); __pe(document.getElementById('dL'), 'pointerdown', c.x, c.y, 51); return g.input.dir === 'l'; };
      // win → startDance
      g.startLevel(0); g.closeModal(true); await __fr(2); r.h1 = hold(); g.win(); r.dance = st(); await new Promise(x => setTimeout(x, 1300)); g.closeModal(true);
      // openTask (미션 기계 위에서 ✋)
      g.startLevel(0); g.closeModal(true); await __fr(2); const G = g.G, s = G.st[0]; const p = G.p; p.fx = p.tx = p.ox = s.x; p.fy = p.ty = p.oy = s.y; p.path = []; p.moving = false; r.h2 = hold(); g.actPress(); r.task = st(); r.taskModal = document.getElementById('modal').classList.contains('on'); g.closeModal(true);
      // mazeCaught (미로에서 경찰이 플레이어 위로)
      g.startMaze(0); await __fr(2); const M = g.G; M.safe = 0; r.h3 = hold(); const c = M.cops[0]; c.x = M.p.fx; c.y = M.p.fy; for (let i = 0; i < 5 && M.state === 'play'; i++) g.update(.016); r.maze = Object.assign(st(), { state: M.state });
      // clearPad 직접
      g.startHunt(0); await __fr(2); r.h4 = hold(); g.clearPad(); r.clear = Object.assign(st(), { dir2: g.input.dir2 }); g.input.dir = null; /* clearPad는 기존대로 dir2·패드만 비우고 dir은 호출처가 null로 */
      return r;
    });
    ok(`[${vp.name}] 게임 이벤트 뒤 잔상 0: 승리 춤(startDance)·미션(openTask)·미로 잡힘(mazeCaught)·clearPad() → dir null·.press 0·포인터 0`, EV.h1 && EV.h2 && EV.h3 && EV.h4 && [EV.dance, EV.task, EV.maze].every(s => s.dir === null && s.press === '' && s.ptrs === 0) && EV.clear.press === '' && EV.clear.ptrs === 0 && EV.taskModal && EV.maze.state === 'caught', EV);

    // 7. 모드별 화면: 일반 단계(⑤) · 미로 · 무궁화(⑥ 아빠가 술래 포함)
    const modeRes = {};
    for (const [nm, fn] of [['level', () => { const g = window.__game; g.show('title'); g.startLevel(2); g.closeModal(true); }], ['maze', () => window.__game.startMaze(1)], ['hunt', () => window.__game.startHunt(1)], ['mug', () => window.__game.startMugunghwa(false)], ['mugdad', () => window.__game.startMugunghwa(true)]]) {
      await page.evaluate(fn); await sleep(300);
      const r = await page.evaluate(async () => { const g = window.__game, vis = getComputedStyle(document.getElementById('dpad')).display !== 'none' && getComputedStyle(document.getElementById('stick')).display === 'none';
        const c = __bc('dU'), b = document.getElementById('dU'); __pe(b, 'pointerdown', c.x, c.y, 61); const d = g.input.dir; __pe(b, 'pointerup', c.x, c.y, 61);
        return { vis, d, after: g.input.dir, items: getComputedStyle(document.getElementById('items')).display, act: getComputedStyle(document.getElementById('act')).display, right: getComputedStyle(document.getElementById('right')).display }; });
      const l = await layoutCheck(page), h = await noHScroll(page);
      if (nm === 'level') await shot(page, `05-level-items-${vp.name}`);
      if (nm === 'mug') await shot(page, `06-mugunghwa-${vp.name}`);
      if (nm === 'mugdad') await shot(page, `06b-mugunghwa-dad-${vp.name}`);
      modeRes[nm] = { ...r, ov: l.ov, out: l.out, hs: h, gapItems: l.gapItems };
    }
    const mOk2 = Object.values(modeRes).every(r => r.vis && r.d === 'u' && r.after === null && r.ov.length === 0 && r.out.length === 0 && r.hs);
    ok(`[${vp.name}] 모드별: 일반 단계(도구 줄+하기)·물음표 미로·도둑 잡기·무궁화·아빠가 술래 — 방향키 보임·동작·겹침/잘림/가로 스크롤 0 (방향키↔도구 줄 여유 ${modeRes.level.gapItems}px)`, mOk2 && modeRes.level.items !== 'none' && modeRes.maze.act === 'none' && modeRes.hunt.items === 'none' && modeRes.mug.right === 'none', modeRes);
    report.data['gapItems_' + vp.name] = modeRes.level.gapItems;

    // 8. 토글 (놀이 방법 #padTgl) → 스틱 모드
    await page.evaluate(() => { const g = window.__game; g.show('title'); g.showHelp(); });
    await sleep(200);
    const tg0 = await page.evaluate(() => { const b = document.getElementById('padTgl'); return { t: b.textContent, h: Math.round(b.getBoundingClientRect().height), first: document.querySelector('.help li').textContent }; });
    await page.click('#padTgl'); await sleep(150);
    const tg1 = await page.evaluate(() => ({ t: document.getElementById('padTgl').textContent, mode: window.__game.getPadMode(), ls: JSON.parse(localStorage.getItem('policeThiefEscape_v2')).ext.opt.pad, cls: document.getElementById('pad').className }));
    await shot(page, `07-help-pad-toggle-${vp.name}`);
    ok(`[${vp.name}] 토글: 놀이 방법 #padTgl(높이 ${tg0.h}px) "${tg0.t}" → 누르면 "${tg1.t}" · ext.opt.pad=stick 저장 · 안내 첫 줄 갱신`, tg0.h >= 44 && tg0.t === '🎮 조작: ✥ 방향키' && tg1.t === '🎮 조작: 🕹️ 조이스틱' && tg1.mode === 'stick' && tg1.ls === 'stick' && tg1.cls === 'stick' && tg0.first.startsWith('🕹️ 화살표 방향키로 움직여요'), { tg0, tg1 });
    await page.evaluate(() => { const g = window.__game; g.closeModal(true); g.startHunt(0); });
    await sleep(250);
    const SK = await page.evaluate(async () => {
      const g = window.__game, pad = document.getElementById('pad'), cs = getComputedStyle(pad), r0 = pad.getBoundingClientRect(), cx = r0.left + r0.width / 2, cy = r0.top + r0.height / 2;
      const knob = () => { const m = /translate\((-?[\d.]+)px, *(-?[\d.]+)px\)/.exec(document.getElementById('stick').style.transform); return m ? [+m[1], +m[2]] : [0, 0]; };
      const vis = { dpad: getComputedStyle(document.getElementById('dpad')).display, stick: getComputedStyle(document.getElementById('stick')).display, radius: cs.borderTopLeftRadius, w: Math.round(r0.width), before: getComputedStyle(pad, '::before').content };
      __pe(pad, 'pointerdown', cx + 60, cy, 1); const a = { dir: g.input.dir, pid: g.PAD.pid, knob: knob(), on: pad.classList.contains('on') };
      __pe(pad, 'pointermove', cx + 50, cy - 50, 1); const b = { dir: g.input.dir, dir2: g.input.dir2 };
      __pe(pad, 'pointermove', cx + 5, cy + 3, 1); const dz = g.input.dir;
      const act = document.getElementById('act').getBoundingClientRect(); __pe(pad, 'pointermove', cx, cy - 70, 1); g.G.wcd = 0; __pe(document.getElementById('act'), 'pointerdown', act.left + 20, act.top + 20, 2); const mt = { wcd: g.G.wcd, dir: g.input.dir, pid: g.PAD.pid };
      __pe(pad, 'pointerup', cx, cy - 70, 1); const up = { dir: g.input.dir, pid: g.PAD.pid, knob: knob(), on: pad.classList.contains('on') };
      return { vis, a, b, dz, mt, up };
    });
    ok(`[${vp.name}] 스틱 모드: #stick 보임·#dpad 숨김·원형 베이스(${SK.vis.w}px) · 노브 이동·→ · 대각선(↗) · 데드존 정지 · #act 멀티터치 독립 · 떼면 중앙·null`, SK.vis.dpad === 'none' && SK.vis.stick !== 'none' && SK.vis.radius === '50%' && SK.vis.w === 186 && SK.a.dir === 'r' && SK.a.pid === 1 && SK.a.knob[0] > 40 && SK.a.on && SK.b.dir && ['r', 'u'].includes(SK.b.dir) && ['r', 'u'].includes(SK.b.dir2) && SK.dz === null && SK.mt.wcd === 8 && SK.mt.dir === 'u' && SK.mt.pid === 1 && SK.up.dir === null && SK.up.pid === null && SK.up.knob.join() === '0,0' && !SK.up.on, SK);
    await page.evaluate(async () => { const pad = document.getElementById('pad'), r = pad.getBoundingClientRect(); __pe(pad, 'pointerdown', r.left + r.width / 2 + 10, r.top + r.height / 2 - 60, 71); await __fr(3); });
    await shot(page, `08-stick-mode-hunt-${vp.name}`);
    await page.evaluate(() => { const pad = document.getElementById('pad'), r = pad.getBoundingClientRect(); __pe(pad, 'pointerup', r.left + 93, r.top + 30, 71); });
    // 새로고침 후 유지 → 게임 중 전환(입력 잔상 0) → dpad 복귀
    await page.reload({ waitUntil: 'load' }); await page.waitForFunction(() => window.__game); await page.evaluate(HELP_SRC);
    const RL = await page.evaluate(async () => {
      const g = window.__game, r = { mode: g.getPadMode(), cls: document.getElementById('pad').className };
      g.startHunt(0); await __fr(2); const pad = document.getElementById('pad'), pr = pad.getBoundingClientRect();
      __pe(pad, 'pointerdown', pr.left + pr.width / 2 + 60, pr.top + pr.height / 2, 1); r.held = g.input.dir;
      g.showHelp(); document.getElementById('padTgl').click(); r.sw = { mode: g.getPadMode(), dir: g.input.dir, dir2: g.input.dir2, pid: g.PAD.pid, t: document.getElementById('padTgl').textContent, cls: pad.className };
      __pe(pad, 'pointermove', pr.left + 10, pr.top + 10, 1); r.ghost = g.input.dir; __pe(pad, 'pointerup', pr.left + 10, pr.top + 10, 1);
      g.closeModal(true);
      // dpad 모드에서 #pad 빈 모서리(버튼 아님)를 눌러도 조이스틱이 잡히지 않음
      const pr2 = pad.getBoundingClientRect(); __pe(pad, 'pointerdown', pr2.left + 5, pr2.top + 5, 9); r.guard = { pid: g.PAD.pid, dir: g.input.dir }; __pe(pad, 'pointerup', pr2.left + 5, pr2.top + 5, 9);
      r.ls = JSON.parse(localStorage.getItem('policeThiefEscape_v2')).ext.opt.pad;
      return r;
    });
    ok(`[${vp.name}] 새로고침 후 stick 유지 · 게임 중(조이스틱 잡은 채) 모달에서 dpad로 전환 → dir null·PAD.pid null·잔상 0 · dpad 모드에선 #pad 빈 칸 눌러도 PAD.pid 안 잡힘`, RL.mode === 'stick' && RL.cls === 'stick' && RL.held === 'r' && RL.sw.mode === 'dpad' && RL.sw.dir === null && RL.sw.pid === null && RL.sw.t === '🎮 조작: ✥ 방향키' && RL.sw.cls === 'dpad' && RL.ghost === null && RL.guard.pid === null && RL.guard.dir === null && RL.ls === 'dpad', RL);

    // 9. 키보드
    await page.evaluate(() => window.__game.startHunt(0)); await sleep(150);
    const KB = {};
    for (const k of ['ArrowUp', 'ArrowLeft', 'w', 'd']) { await page.keyboard.down(k); KB[k] = await page.evaluate(() => window.__game.input.dir); await page.keyboard.up(k); }
    KB.after = await page.evaluate(() => window.__game.input.dir);
    await page.evaluate(() => { window.__game.G.wcd = 0; }); await page.keyboard.press('Space'); KB.space = await page.evaluate(() => window.__game.G.wcd);
    await page.keyboard.press('Escape'); await sleep(150); KB.esc = await page.evaluate(() => document.getElementById('modal').classList.contains('on') || window.__game.screen !== 'game');
    ok(`[${vp.name}] 키보드: 방향키·WASD → u/l/u/r · 떼면 null · Space → 호루라기 8 · Esc 동작`, KB.ArrowUp === 'u' && KB.ArrowLeft === 'l' && KB.w === 'u' && KB.d === 'r' && KB.after === null && KB.space > 7.9 && KB.esc, KB);

    errTotals['dpad-' + vp.name] = { console: P.errs.console.length, page: P.errs.page.length, list: P.errs.console.concat(P.errs.page).slice(0, 5) };
    await P.ctx.close();
  }

  // ── 10. 좁은 가로(scale .8) ──
  {
    const P = await newPage(browser, { name: 'land', w: 844, h: 390, mobile: true }); const { page } = P;
    await boot(page, F2); await page.evaluate(() => { const g = window.__game; g.startLevel(2); g.closeModal(true); }); await sleep(250);
    const s = await page.evaluate(() => Math.round(document.getElementById('dU').getBoundingClientRect().width * 10) / 10);
    const l = await layoutCheck(page), h = await noHScroll(page);
    await shot(page, '10-landscape-844x390');
    ok(`좁은 가로 844×390: scale(.8) 유지 → 버튼 ${s}px · 겹침/잘림 0`, Math.abs(s - 49.6) < .6 && l.ov.length === 0 && l.out.length === 0 && h, { s, l });
    report.data.landscapeBtn = s;
    errTotals.land = { console: P.errs.console.length, page: P.errs.page.length, list: P.errs.console.concat(P.errs.page).slice(0, 5) };
    await P.ctx.close();
  }

  // ── 11. 서비스워커 오프라인 v2-7 ──
  console.log('\n=== 서비스워커 v2-7 ===');
  const PRE = ['/Police-Thief-Escape/', '/Police-Thief-Escape/index.html', '/Police-Thief-Escape/manifest.webmanifest', '/Police-Thief-Escape/lobby-hero.jpg', '/Police-Thief-Escape/icon-192.png', '/Police-Thief-Escape/icon-512.png', '/Police-Thief-Escape/apple-touch-icon.png'];
  const swBoot = async (vp, seedOld) => {
    const P = await newPage(browser, vp, { sw: true }); serverUp = true;
    if (seedOld) { await P.page.goto(URL0 + 'manifest.webmanifest', { waitUntil: 'load' }); await P.page.evaluate(async C => { const c = await caches.open(C); await c.put('/Police-Thief-Escape/old', new Response('old')); }, OLD_CACHE); }
    await P.page.goto(URL0, { waitUntil: 'load' });
    await P.page.evaluate(() => navigator.serviceWorker.ready);
    for (let n = 0; n < 10; n++) { if (await P.page.evaluate(() => !!navigator.serviceWorker.controller)) break; await sleep(300); }
    await sleep(700);
    const info = await P.page.evaluate(async C => { const reg = await navigator.serviceWorker.getRegistration(); const keys = await caches.keys(); const c = await caches.open(C); return { active: !!(reg && reg.active), ctrl: !!navigator.serviceWorker.controller, keys, entries: (await c.keys()).map(r => new URL(r.url).pathname) }; }, CACHE);
    return { ...P, info };
  };
  const offNav = async (P, url) => { serverUp = false; await P.ctx.setOffline(true); const resp = await P.page.goto(url, { waitUntil: 'load' }).catch(e => ({ err: String(e) })); if (resp && resp.err) return { err: resp.err }; return { status: resp.status(), ctype: resp.headers()['content-type'] }; };
  const pushErr = (name, P) => { errTotals[name] = { console: P.errs.console.length, page: P.errs.page.length, list: P.errs.console.concat(P.errs.page).slice(0, 5) }; };
  for (const vp of VPS) {
    const P = await swBoot(vp, true);
    ok(`SW [${vp.name}]: 옛 ${OLD_CACHE} 캐시가 있던 상태에서 설치 → activate 뒤 캐시 목록 [${P.info.keys}] · 프리캐시 7항목`, P.info.active && P.info.ctrl && P.info.keys.length === 1 && P.info.keys[0] === CACHE && PRE.every(u => P.info.entries.includes(u)), P.info);
    const nav = await offNav(P, URL0); await sleep(400); await P.page.evaluate(HELP_SRC);
    const st = await P.page.evaluate(async () => { const g = window.__game; if (!g) return { game: false }; g.startHunt(0); await __fr(3); const c = __bc('dU'), b = document.getElementById('dU'); __pe(b, 'pointerdown', c.x, c.y, 1); const d = g.input.dir; return { game: true, levels: g.LEVELS.length, d, dpad: getComputedStyle(document.getElementById('dpad')).display }; });
    await shot(P.page, `09-offline-v2-7-${vp.name}`);
    await P.page.evaluate(() => { const c = __bc('dU'); __pe(document.getElementById('dU'), 'pointerup', c.x, c.y, 1); });
    ok(`SW S1 [${vp.name}]: 오프라인 루트 → 200 text/html · 앱 화면 · 도둑 잡기+방향키 동작 · 에러 0`, nav.status === 200 && /text\/html/.test(nav.ctype) && st.game && st.levels === 18 && st.d === 'u' && st.dpad !== 'none' && P.errs.page.length === 0, { nav, st });
    pushErr('sw-S1-' + vp.name, P); await P.ctx.close();
  }
  {
    const P = await swBoot(VPS[0]);
    const nav = await offNav(P, URL0 + '?test=1'); await sleep(300);
    const st = await P.page.evaluate(() => ({ game: !!window.__game, title: document.getElementById('title') && document.getElementById('title').classList.contains('on') }));
    ok('SW S2: 오프라인 ?test=1 → 앱 화면(ignoreSearch)', nav.status === 200 && /text\/html/.test(nav.ctype) && st.game, { nav, st });
    pushErr('sw-S2', P); await P.ctx.close();
  }
  {
    const P = await swBoot(VPS[0]);
    await P.page.evaluate(async () => { for (const k of await caches.keys()) { const c = await caches.open(k); for (const r of await c.keys()) await c.delete(r); } });
    const nav = await offNav(P, URL0); await sleep(300);
    const card = await P.page.evaluate(() => { const b = document.getElementById('retry'); return { h1: (document.querySelector('h1') || {}).textContent, btn: b && b.textContent }; });
    await shot(P.page, 'sw-S3b-offline-card');
    ok('SW S3b: 캐시 전부 비움 → 오프라인 루트 text/html 밝은 카드 + 🔄 다시 시도', /text\/html/.test(nav.ctype || '') && card.h1 === '오프라인 상태예요' && card.btn && card.btn.includes('다시 시도'), { nav, card });
    pushErr('sw-S3b', P); await P.ctx.close();
  }

  const errSum = Object.values(errTotals).reduce((a, e) => ({ console: a.console + e.console, page: a.page + e.page }), { console: 0, page: 0 });
  ok('전체: console.error 0 · pageerror 0 (모든 컨텍스트 합계)', errSum.console === 0 && errSum.page === 0, { errSum, detail: Object.fromEntries(Object.entries(errTotals).filter(([k, v]) => v.console || v.page)) });
  report.errTotals = errTotals;
  fs.writeFileSync(path.join(OUT, 'report.json'), JSON.stringify(report, null, 2));
  console.log(`\nPASS ${report.pass.length} / FAIL ${report.fail.length}   (스크린샷·report.json: ${OUT})`);
  await browser.close(); srv.close();
  process.exit(report.fail.length ? 1 : 0);
})().catch(e => { console.error(e); srv.close(); process.exit(2); });
