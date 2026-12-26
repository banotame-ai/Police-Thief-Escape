// TASK 005 검증: ✥ D-pad 톡=한 칸·길게=연속 + 🕹️ 조이스틱 감도(JOY_SENS) + 🌺 무궁화 패턴·난이도 + 🚩 깃발길 기믹 + 🧟 좀비 피하기 + SW v2-8
// 사용: node tests/verify-task005.js <스크린샷 폴더(저장소 밖 권장)>
let chromium;
try { ({ chromium } = require('playwright')); } catch (e) { ({ chromium } = require(require('path').resolve(__dirname, '../../_qa/node_modules/playwright'))); }
const http = require('http'), fs = require('fs'), path = require('path'), { execSync } = require('child_process');
const ROOT = path.resolve(__dirname, '..');
const OUT = path.resolve(process.argv[2] || path.join(ROOT, '..', '_qa', 'shots', 'pte-task005'));
const BASE = '/Police-Thief-Escape/', PORT = 8771, CACHE = 'police-thief-v2-8', OLD_CACHE = 'police-thief-v2-7', BASE_COMMIT = 'f988a48';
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
const ok = (name, cond, info) => { (cond ? report.pass : report.fail).push(name + (info !== undefined ? ' :: ' + JSON.stringify(info) : '')); console.log((cond ? '  ✅ ' : '  ❌ ') + name + (info !== undefined ? '  ' + JSON.stringify(info).slice(0, 600) : '')); };
const VPS = [{ name: 'phone', w: 390, h: 844, mobile: true }, { name: 'tab1024', w: 1024, h: 768, mobile: false }];
const errTotals = {};
const FIELDS = ['unlocked', 'stars', 'snd', 'cur', 'coins', 'inv', 'skins', 'skin', 'hunt', 'maze', 'fc', 'hint'];
const base12 = { unlocked: 4, stars: [3, 2, 1, 0], snd: true, cur: null, coins: 120, inv: { cloak: 1, donut: 2, shoes: 0, box: 1, banana: 1 }, skins: { thief: ['classic', 'ninja'], police: ['classic'] }, skin: { thief: 'ninja', police: 'classic' }, hunt: [1], maze: [], fc: { lv: { 0: true }, maze: {}, hunt: { 0: true } }, hint: true };
const OLD = {
  t003: Object.assign({}, base12, { ext: { v: 1, stk: { p_first: 1 }, cnt: { gems: 3 }, mg: { best: 2, plays: 4 }, opt: { bgm: true } } }),
  t004: Object.assign({}, base12, { ext: { v: 1, stk: { p_first: 1 }, cnt: { gems: 3 }, mg: { best: 2, plays: 4 }, opt: { bgm: true, pad: 'dpad' } } }),
  stick: Object.assign({}, base12, { ext: { v: 1, stk: { p_first: 1 }, cnt: { gems: 3 }, mg: { best: 2, plays: 4, diff: 'zzz' }, opt: { bgm: false, pad: 'stick', joySens: '???' }, zombie: 'bad' } }),
};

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
  await sleep(150);
}
const shot = (page, name) => page.screenshot({ path: path.join(OUT, name + '.png') });
const noHScroll = page => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
const pushErr = (name, P) => { errTotals[name] = { console: P.errs.console.length, page: P.errs.page.length, list: P.errs.console.concat(P.errs.page).slice(0, 5) }; };
async function layoutCheck(page, ids) {
  return page.evaluate(ids => {
    const vis = e => { if (!e) return null; const cs = getComputedStyle(e); if (cs.display === 'none' || cs.visibility === 'hidden' || (!e.offsetParent && cs.position !== 'fixed')) return null; const b = e.getBoundingClientRect(); return b.width ? b : null; };
    const B = {}; ids.forEach(i => B[i] = vis(document.getElementById(i)));
    const W = innerWidth, H = innerHeight, out = [], ov = [];
    for (const i of ids) { const b = B[i]; if (!b) continue; if (b.left < -.5 || b.top < -.5 || b.right > W + .5 || b.bottom > H + .5) out.push(i); }
    const inter = (a, b) => a && b && a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
    for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) if (inter(B[ids[i]], B[ids[j]])) ov.push(ids[i] + '×' + ids[j]);
    return { out, ov };
  }, ids);
}
const GAME_IDS = ['dU', 'dL', 'dR', 'dD', 'items', 'act', 'mis', 'tb', 'lvname', 'coinHud', 'hp', 'mugLook', 'bBright'];
/* 페이지 안 도우미 */
const HELP_SRC = `window.__pe=(el,type,x,y,id)=>el.dispatchEvent(new PointerEvent(type,{bubbles:true,cancelable:true,pointerId:id,pointerType:'touch',isPrimary:id===1,clientX:x,clientY:y,button:0,buttons:type==='pointerup'||type==='pointercancel'?0:1}));
window.__bc=id=>{const r=document.getElementById(id).getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height/2,r};};
window.__fr=n=>new Promise(res=>{let k=0;const f=()=>++k>=n?res():requestAnimationFrame(f);requestAnimationFrame(f);});
window.__ms=n=>new Promise(r=>setTimeout(r,n));
window.__V={u:[0,-1],d:[0,1],l:[-1,0],r:[1,0]};
window.__put=(x,y)=>{const g=window.__game,p=g.G.p;p.fx=p.tx=p.ox=x;p.fy=p.ty=p.oy=y;p.path=[];p.moving=false;p.last=null;g.input.dir=null;g.input.dir2=null;g.input.buf=null;};
window.__tpb=(open,blocked)=>{const g=window.__game,G=g.G;for(let y=1;y<G.h-1;y++)for(let x=1;x<G.w-1;x++){if(!g.canWalk(x,y))continue;if(open.every(d=>{const v=__V[d];return g.canWalk(x+v[0],y+v[1])&&g.canWalk(x+2*v[0],y+2*v[1]);})&&blocked.every(d=>{const v=__V[d];return !g.canWalk(x+v[0],y+v[1]);})){__put(x,y);return[x,y];}}return null;};
window.__tp=need=>__tpb(need,[]);
window.__press=()=>[...document.querySelectorAll('#dpad button.press')].map(b=>b.dataset.dir).sort().join('');
window.__pos=()=>{const p=window.__game.G.p;return{fx:+p.fx.toFixed(3),fy:+p.fy.toFixed(3),tx:p.tx,ty:p.ty};};`;

(async () => {
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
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
    ok('정적: sw.js CACHE_NAME police-thief-v2-8 · cache.addAll 미사용 · 바뀐 줄은 CACHE_NAME 하나뿐', /CACHE_NAME = 'police-thief-v2-8'/.test(sw) && !/\.addAll\s*\(/.test(code) && baseSw.replace(OLD_CACHE, CACHE).replace(/\r\n/g, '\n') === sw.replace(/\r\n/g, '\n'));
    const fnLine = (s, re) => { const m = s.match(re); return m ? m[0] : null; };
    const keep = {
      whistle: /function whistle\(\)\{[^\n]*\n[^\n]*\n[^\n]*\n[^\n]*/, setDir: /function setDir\(d,d2\)\{[^\n]*/, OPP: /const OPP=[^\n]*/, DIRS: /const DIRS=[^\n]*/, STAT: /const STAT=[^\n]*/,
      pickStep: /function pickStep\([\s\S]*?\n(?=function stepPlayer)/, actPress: /function actPress\(\)\{[^\n]*/, actDown: /\$\('act'\)\.addEventListener\('pointerdown'[^\n]*/, setActFace: /function setActFace\(\)\{[^\n]*\n[^\n]*\n[^\n]*/,
      KEYMAP: /const KEYMAP=[^\n]*/, keyDir: /function keyDir\(\)\{[^\n]*/, keydown: /addEventListener\('keydown'[^\n]*/, keyup: /addEventListener\('keyup'[^\n]*/, blur: /addEventListener\('blur'[^\n]*/,
      stickTo: /function stickTo\([^\n]*/, COIN: /const COIN_BY_STAR=[^\n]*/, SHOP: /const SHOP_TOOL_PRICES=[^\n]*/, DEAD: /const DEAD_MSG=[^\n]*/, SLIP: /const SLIP_TIME=[^\n]*/, MUG: /const MUG=\{[^\n]*/, MUG_TXT: /const MUG_TXT=[^\n]*/,
      ITEMS: /const ITEMS=\{[\s\S]*?\}\};/, SKIN_DEFS: /const SKIN_DEFS=\{[\s\S]*?\n\};/, STICKERS: /const STICKERS=\[[\s\S]*?\];/, BGM: /const BGM=\(\(\)=>\{[\s\S]*?\}\)\(\);/, MAZES: /const MAZES=[^\n]*/,
      grantSticker: /function grantSticker\([^\n]*\n[^\n]*\n[^\n]*\n[^\n]*\n[^\n]*\n[^\n]*\n[^\n]*/, mugWin: /function mugWin\(\)\{[^\n]*\n[^\n]*\n[^\n]*/,
    };
    const BGMdiff = (() => { const a = fnLine(baseSrc, keep.BGM), b = fnLine(src, keep.BGM); return a && b && a.replace(/\n    if\(G\.zombie\)[^\n]*/, '') !== b.replace(/\n    if\(G\.zombie\)[^\n]*/, ''); })();
    const diff = Object.entries(keep).filter(([k, re]) => { if (k === 'BGM') return BGMdiff; const a = fnLine(baseSrc, re), b = fnLine(src, re); return !a || a !== b; }).map(([k]) => k);
    ok('정적: whistle·setDir·OPP·DIRS·STAT·pickStep·actPress·#act pointerdown·setActFace·KEYMAP·keyDir·keydown/up·blur·stickTo·COIN_BY_STAR·SHOP_TOOL_PRICES·DEAD_MSG·SLIP_TIME·MUG·MUG_TXT·ITEMS·SKIN_DEFS·STICKERS·grantSticker·MAZES·mugWin 기준 커밋과 동일 (BGM은 좀비 한 줄만 추가)', diff.length === 0, { diff });
    const sp = s => fnLine(s, /function stepPlayer\([\s\S]*?\n(?=function |const |let )/);
    const spNew = sp(src), spBase = sp(baseSrc);
    ok('정적: stepPlayer = 기준 커밋 + 허용된 한 줄(if(G.speedMul&&G.speedMul!==1)sp*=G.speedMul;)만 추가', spNew && spNew.includes('if(G.speedMul&&G.speedMul!==1)sp*=G.speedMul;') && spNew.replace('if(G.speedMul&&G.speedMul!==1)sp*=G.speedMul;', '') === spBase);
    ok('정적: 외부 CDN/웹폰트 0', !/<script[^>]+src=["']https?:|<link[^>]+href=["']https?:/i.test(src));
    ok('정적: tests/verify-task001~004.js 수정 없음', execSync(`git diff --name-only ${BASE_COMMIT} -- tests/verify-task001.js tests/verify-task002.js tests/verify-task003.js tests/verify-task004.js`, { cwd: ROOT }).toString().trim() === '');
  }

  // ── 1. 저장 ──
  console.log('\n=== 1. 저장 ===');
  {
    const P = await newPage(browser, VPS[0]); const { page } = P;
    await boot(page, null);
    const n = await page.evaluate(() => { const g = window.__game; const NEW = ['JOY_SENS', 'getJoySens', 'setJoySens', 'startZombie', 'showZombieMenu', 'ZOMBIE', 'zombieWin'];
      const OLDN = ['G', 'SAVE', 'startHunt', 'startMaze', 'startLevel', 'genMaze', 'MAZES', 'copPass', 'pathTo', 'canWalk', 'cam', 'TS', 'update', 'LEVELS', 'SKIN_DEFS', 'SPR', 'framesFor', 'openShop', 'renderShop', 'buyTool', 'buySkin', 'updateLobby', 'awardCoins', 'useItem', 'whistle', 'win', 'huntWin', 'show', 'showHuntMenu', 'showMazeMenu', 'openModal', 'closeModal', 'screen', 'ITEMS', 'TASKS', 'input', 'STAT', 'skinOf', 'checkAll', 'arrive', 'loadSave', 'writeSave', 'draw', 'COIN_BY_STAR', 'FIRST_BONUS', 'finaleFX', 'STICKERS', 'grantSticker', 'openStickerBook', 'MUGUNGHWA', 'startMugunghwa', 'BGM', 'exportSave', 'importSave', 'actPress', 'setActFace', 'clearPad', 'PAD', 'openPlayground', 'openBackup', 'showHelp', 'mugPress', 'MUG', 'DEAD_MSG', 'SLIP_TIME', 'stkCount', 'toggleSnd', 'updCop', 'bubTick', 'cBub', 'mugTick', 'retroN', 'DPAD', 'setPadMode', 'getPadMode', 'applyPadMode'];
      return { opt: JSON.stringify(g.SAVE.ext.opt), z: JSON.stringify(g.SAVE.ext.zombie), mg: JSON.stringify(g.SAVE.ext.mg), miss: NEW.concat(OLDN).filter(k => !(k in g)), cls: document.getElementById('pad').className,
        L: g.LEVELS.length, I: Object.keys(g.ITEMS).length, S: Object.keys(g.SKIN_DEFS.thief).length + Object.keys(g.SKIN_DEFS.police).length, T: Object.keys(g.TASKS).length, K: g.STICKERS.length, mz: g.MAZES.length, mugMap: !!g.MUGUNGHWA.map, MUGk: Object.keys(g.MUG).slice(0, 11).join() }; });
    ok('저장: 새 저장 opt={bgm:true,pad:"dpad",joySens:"normal"} · ext.zombie={best:[0,0,0],plays:0} · ext.mg.diff="normal" · #pad.dpad', n.opt === '{"bgm":true,"pad":"dpad","joySens":"normal"}' && n.z === '{"best":[0,0,0],"plays":0}' && n.mg === '{"best":0,"plays":0,"diff":"normal"}' && n.cls === 'dpad', n);
    ok('기준선: __game 기존 이름 전부 + 새 이름(JOY_SENS·getJoySens·setJoySens·startZombie·showZombieMenu·ZOMBIE·zombieWin) · LEVELS 18 · ITEMS 5 · SKIN_DEFS 6 · TASKS 9 · STICKERS 24 · MAZES 3 · MUG 기존 키 유지', n.miss.length === 0 && n.L === 18 && n.I === 5 && n.S === 6 && n.T === 9 && n.K === 24 && n.mz === 3 && n.mugMap && n.MUGk === 'chantMin,chantMax,warn,look,grace,dadLook,dadCool,back,safe,coin,gateOpen', n);
    for (const [nm, sv] of Object.entries(OLD)) {
      await boot(page, sv);
      const o = await page.evaluate(() => JSON.parse(JSON.stringify(window.__game.SAVE)));
      const diffs = FIELDS.filter(k => JSON.stringify(o[k]) !== JSON.stringify(sv[k]));
      const wantPad = sv.ext.opt.pad === 'stick' ? 'stick' : 'dpad';
      ok(`저장: 옛 저장(${nm}) → 12필드 diff 0 · pad "${wantPad}" 유지 · joySens "normal" · mg.diff "normal" · zombie 기본 · ext(stk·cnt·mg) 유지`, diffs.length === 0 && o.ext.opt.pad === wantPad && o.ext.opt.joySens === 'normal' && o.ext.opt.bgm === sv.ext.opt.bgm && o.ext.mg.diff === 'normal' && JSON.stringify(o.ext.zombie) === '{"best":[0,0,0],"plays":0}' && o.ext.stk.p_first === 1 && o.ext.cnt.gems === 3 && o.ext.mg.best === 2 && o.ext.mg.plays === 4, { diffs, opt: o.ext.opt, mg: o.ext.mg });
    }
    const api = await page.evaluate(() => { const g = window.__game; return [g.setJoySens('???'), g.getJoySens(), g.SAVE.ext.opt.joySens, g.setPadMode('zzz'), g.getPadMode()]; });
    ok('저장: setJoySens("???") 무시 · setPadMode("zzz") 무시', api.join() === 'normal,normal,normal,stick,stick', api);
    pushErr('save', P); await P.ctx.close();
  }

  // ── 2. D-pad A (폰·태블릿) ──
  for (const vp of VPS) {
    console.log(`\n=== A. D-pad [${vp.name}] ===`);
    const P = await newPage(browser, vp); const { page } = P;
    await boot(page, OLD.t004);
    // 놀이터 아빠가 술래 코스 = 열린 운동장 · 술래가 저절로 돌아보지 않음 → 이동 실측 샌드박스 (행 1 x1~8, 열 x=2 y1~7 기믹 없음)
    await page.evaluate(() => window.__game.startMugunghwa(true)); await sleep(200);
    const TAP = await page.evaluate(async () => {
      const g = window.__game, out = {};
      const cases = { r: [3, 1, 'dR'], l: [6, 1, 'dL'], u: [2, 5, 'dU'], d: [2, 3, 'dD'] };
      for (const [d, [x, y, id]] of Object.entries(cases)) {
        __put(x, y); await __fr(2); const b = document.getElementById(id), c = __bc(id);
        __pe(b, 'pointerdown', c.x, c.y, 11); const dn = { dir: g.input.dir, dir2: g.input.dir2, press: __press() };
        await __ms(90); __pe(b, 'pointerup', c.x, c.y, 11); const up = { dir: g.input.dir, buf: g.input.buf, press: __press(), ptrs: g.DPAD.ptrs.size, rec: g.DPAD.press.size };
        await __ms(800); const p = __pos();
        out[d] = { dn, up, dx: p.tx - x, dy: p.ty - y, still: p.fx === p.tx && p.fy === p.ty, after: { dir: g.input.dir, buf: g.input.buf } };
      }
      return out;
    });
    const V = { u: [0, -1], d: [0, 1], l: [-1, 0], r: [1, 0] };
    ok(`[${vp.name}] A 톡(90ms) ↑↓←→ → 각각 정확히 1칸 · dir/buf null · 0.8초 뒤 추가 이동 0`, Object.entries(TAP).every(([d, o]) => o.dn.dir === d && o.dn.dir2 === null && o.dn.press === d && o.up.dir === null && o.up.buf === null && o.up.ptrs === 0 && o.up.rec === 0 && o.dx === V[d][0] && o.dy === V[d][1] && o.still && o.after.dir === null && o.after.buf === null), Object.fromEntries(Object.entries(TAP).map(([d, o]) => [d, [o.dx, o.dy, o.up.buf, o.still]])));
    // 톡 눌림 스크린샷
    await page.evaluate(async () => { __put(2, 5); const c = __bc('dU'); __pe(document.getElementById('dU'), 'pointerdown', c.x, c.y, 12); await __fr(2); });
    await shot(page, `02-dpad-tap-pressed-${vp.name}`);
    await page.evaluate(() => { const c = __bc('dU'); __pe(document.getElementById('dU'), 'pointerup', c.x, c.y, 12); });
    await sleep(500);
    const HOLD = await page.evaluate(async () => {
      const g = window.__game; __put(1, 1); await __fr(2); const b = document.getElementById('dR'), c = __bc('dR');
      __pe(b, 'pointerdown', c.x, c.y, 13); await __ms(600); const at = __pos(); const atRel = at.fx - 1;
      __pe(b, 'pointerup', c.x, c.y, 13); const up = { dir: g.input.dir, buf: g.input.buf };
      await __ms(800); const p = __pos(); return { atRel: +atRel.toFixed(2), final: p.tx - 1, still: p.fx === p.tx, up, buf: g.input.buf, last: g.DPAD.last };
    });
    ok(`[${vp.name}] A 길게(0.6초) → 연속 ${HOLD.atRel}칸 · 떼면 그 칸 완주 후 정지(최종 ${HOLD.final}칸 = ceil) · 추가 1칸 없음 · buf null`, HOLD.atRel >= 2 && HOLD.final === Math.ceil(HOLD.atRel - 1e-6) && HOLD.still && HOLD.up.dir === null && HOLD.up.buf === null && HOLD.buf === null, HOLD);
    // 길게 눌러 연속 이동 스크린샷
    await page.evaluate(async () => { __put(1, 2); const c = __bc('dR'); __pe(document.getElementById('dR'), 'pointerdown', c.x, c.y, 14); await __ms(400); });
    await shot(page, `03-dpad-hold-move-${vp.name}`);
    await page.evaluate(() => { const c = __bc('dR'); __pe(document.getElementById('dR'), 'pointerup', c.x, c.y, 14); });
    await sleep(500);
    const MID = await page.evaluate(async () => {
      const g = window.__game; __put(2, 3); await __fr(2); const R = document.getElementById('dR'), cr = __bc('dR'), U = document.getElementById('dU'), cu = __bc('dU');
      __pe(R, 'pointerdown', cr.x, cr.y, 15); let n = 0; while (n++ < 60) { await __fr(1); const f = g.G.p.fx - 2; if (f > .25 && f < .6) break; }
      const mid = __pos(); __pe(R, 'pointerup', cr.x, cr.y, 15);
      __pe(U, 'pointerdown', cu.x, cu.y, 16); await __ms(25); __pe(U, 'pointerup', cu.x, cu.y, 16); const buf = g.input.buf ? g.input.buf.d : null;
      await __ms(900); const p = __pos(); return { mid, buf, end: [p.tx, p.ty], still: p.fx === p.tx && p.fy === p.ty, bufAfter: g.input.buf };
    });
    ok(`[${vp.name}] A 칸 사이 이동 중(→ ${(MID.mid.fx - 2).toFixed(2)}칸) 톡 ↑ → 1회성 버퍼(${MID.buf}) → 도착 후 정확히 1칸 위(3,2)`, MID.buf === 'u' && MID.end[0] === 3 && MID.end[1] === 2 && MID.still && MID.bufAfter === null, MID);
    const EDGE = await page.evaluate(async () => {
      const g = window.__game; __put(2, 5); await __fr(2); const U = document.getElementById('dU'), ru = U.getBoundingClientRect(), rr = document.getElementById('dR').getBoundingClientRect(), e = g.DPAD.ext;
      const x = ru.right - 1, y = ru.bottom - 1, inR = x >= rr.left - e && y >= rr.top - e, oldHit = [...document.querySelectorAll('#dpad button')].filter(b => { const r = b.getBoundingClientRect(); return x >= r.left - e && x <= r.right + e && y >= r.top - e && y <= r.bottom + e; }).map(b => b.dataset.dir).sort().join('');
      __pe(U, 'pointerdown', x, y, 17); const dn = { dir: g.input.dir, dir2: g.input.dir2, press: __press() };
      __pe(U, 'pointermove', x + 1, y + 1, 17); const jitter = { dir: g.input.dir, dir2: g.input.dir2 };
      await __ms(80); __pe(U, 'pointerup', x + 1, y + 1, 17); await __ms(800); const p = __pos(); return { inR, oldHit, dn, jitter, d: [p.tx - 2, p.ty - 5] };
    });
    ok(`[${vp.name}] A 버튼 가장자리 톡(↑ 오른쪽 아래 모서리, 6px 확장이 → 와 겹침: 예전 판정 "${EDGE.oldHit}") → 대각선 아님(↑만) · 1px 손떨림도 무시 · 정확히 1칸 위`, EDGE.inR && EDGE.oldHit === 'ru' && EDGE.dn.dir === 'u' && EDGE.dn.dir2 === null && EDGE.dn.press === 'u' && EDGE.jitter.dir2 === null && EDGE.d[0] === 0 && EDGE.d[1] === -1, EDGE);
    const TAP2 = await page.evaluate(async () => {
      const g = window.__game; __put(2, 6); await __fr(2); const U = document.getElementById('dU'), c = __bc('dU');
      __pe(U, 'pointerdown', c.x, c.y, 18); await __ms(70); __pe(U, 'pointerup', c.x, c.y, 18); await __ms(60); __pe(U, 'pointerdown', c.x, c.y, 19); await __ms(70); __pe(U, 'pointerup', c.x, c.y, 19);
      await __ms(900); const p = __pos(); return [p.tx - 2, p.ty - 6];
    });
    ok(`[${vp.name}] A 톡 두 번 = 2칸`, TAP2[0] === 0 && TAP2[1] === -2, TAP2);
    // 대각선·모서리 슬라이드·호루라기 멀티터치·안전 해제 (도둑 잡기)
    await page.evaluate(() => window.__game.startHunt(1)); await sleep(250);
    await shot(page, `01-hunt-default-dpad-${vp.name}`);
    const lay = await layoutCheck(page, GAME_IDS), hs = await noHScroll(page);
    ok(`[${vp.name}] 도둑 잡기 기본 D-pad: 방향키·호루라기·HUD 겹침 0·잘림 0·가로 스크롤 0`, lay.ov.length === 0 && lay.out.length === 0 && hs, lay);
    const DG = await page.evaluate(async () => {
      const g = window.__game, G = g.G, r = {}, U = document.getElementById('dU'), Rb = document.getElementById('dR'), cu = __bc('dU'), cr = __bc('dR');
      const t = __tpb(['u'], ['r']); const d0 = g.STAT.diag, y0 = G.p.fy;
      __pe(U, 'pointerdown', cu.x, cu.y, 1); __pe(Rb, 'pointerdown', cr.x, cr.y, 2); r.two = { dir: g.input.dir, dir2: g.input.dir2, press: __press(), t };
      await __ms(600); r.two.dy = +(G.p.fy - y0).toFixed(2); r.two.diag = g.STAT.diag - d0;
      __pe(Rb, 'pointerup', cr.x, cr.y, 2); r.left = { dir: g.input.dir, buf: g.input.buf }; __pe(U, 'pointerup', cu.x, cu.y, 1); r.none = { dir: g.input.dir, press: __press(), buf: g.input.buf };
      __tp(['u', 'r']); const corner = { x: (cu.r.right + cr.r.left) / 2, y: (cu.r.bottom + cr.r.top) / 2 };
      __pe(U, 'pointerdown', cu.x, cu.y, 3); __pe(U, 'pointermove', corner.x, corner.y, 3); r.corner = { dir: g.input.dir, dir2: g.input.dir2, press: __press() };
      __pe(U, 'pointermove', cu.x, cr.y, 3); r.center = { dir: g.input.dir, press: __press() };
      __pe(U, 'pointermove', cr.x, cr.y, 3); r.right = { dir: g.input.dir, press: __press() };
      __pe(U, 'pointerup', cr.x, cr.y, 3); r.end = { dir: g.input.dir, ptrs: g.DPAD.ptrs.size, rec: g.DPAD.press.size };
      return r;
    });
    ok(`[${vp.name}] A 두 손가락 ↑+→ = 대각선(dir r·dir2 u, →막힘 → 보조 ↑로 ${DG.two.dy}칸) · 모서리 슬라이드(↑·→) · 가운데 정지 · 이웃 버튼 끌기(→) — TASK 004와 동일`, DG.two.dir === 'r' && DG.two.dir2 === 'u' && DG.two.press === 'ru' && DG.two.diag >= 1 && DG.two.dy < -.5 && DG.left.dir === 'u' && DG.none.dir === null && DG.none.press === '' && DG.corner.press === 'ru' && DG.corner.dir === 'r' && DG.corner.dir2 === 'u' && DG.center.dir === null && DG.right.dir === 'r' && DG.end.dir === null && DG.end.ptrs === 0 && DG.end.rec === 0, DG);
    const WH = await page.evaluate(async () => {
      const g = window.__game; g.startHunt(0); await __fr(3); const G = g.G; G.wcd = 0; const R = __tp(['r']) ? 'r' : null, d = R || 'd'; if (!R) __tp(['d']);
      const id = d === 'r' ? 'dR' : 'dD', B = document.getElementById(id), c = __bc(id), act = document.getElementById('act'), ar = act.getBoundingClientRect();
      __pe(B, 'pointerdown', c.x, c.y, 1); await __ms(150); const x0 = G.p.fx, y0 = G.p.fy;
      __pe(act, 'pointerdown', ar.left + ar.width / 2, ar.top + ar.height / 2, 2); const w = { wcd: G.wcd, dir: g.input.dir, press: __press() }; __pe(act, 'pointerup', ar.left + 20, ar.top + 20, 2);
      await __ms(350); const moved = +Math.hypot(G.p.fx - x0, G.p.fy - y0).toFixed(2); __pe(B, 'pointerup', c.x, c.y, 1);
      return { d, w, moved, end: { dir: g.input.dir, press: __press() } };
    });
    ok(`[${vp.name}] A 방향키 누른 채 #act(다른 pointerId) → 호루라기 wcd 8 · 방향 유지·계속 이동(${WH.moved}칸)`, WH.w.wcd === 8 && WH.w.dir === WH.d && WH.w.press === WH.d && WH.moved > .5 && WH.end.dir === null && WH.end.press === '', WH);
    const SR = await page.evaluate(async () => {
      const g = window.__game, U = document.getElementById('dU'), cu = __bc('dU'), r = {};
      const st = () => ({ dir: g.input.dir, dir2: g.input.dir2, press: __press(), ptrs: g.DPAD.ptrs.size, rec: g.DPAD.press.size, buf: g.input.buf });
      __pe(U, 'pointerdown', cu.x, cu.y, 31); __pe(U, 'pointercancel', cu.x, cu.y, 31); r.cancel = st();
      __pe(U, 'pointerdown', cu.x, cu.y, 32); window.dispatchEvent(new Event('blur')); r.blur = st();
      __pe(U, 'pointerdown', cu.x, cu.y, 33); Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); document.dispatchEvent(new Event('visibilitychange')); r.vis = st(); delete document.hidden; document.dispatchEvent(new Event('visibilitychange'));
      __pe(U, 'pointerdown', cu.x, cu.y, 34); g.input.buf = { d: 'u', t: g.G.time }; g.clearPad(); g.input.dir = null; r.clear = st();
      __pe(U, 'pointerdown', cu.x, cu.y, 35); g.input.buf = { d: 'u', t: g.G.time }; g.setPadMode('dpad'); r.apply = st();
      __pe(U, 'pointerdown', cu.x, cu.y, 36); g.startHunt(0); r.restart = st();
      return r;
    });
    const clean = s => s.dir === null && s.dir2 === null && s.press === '' && s.ptrs === 0 && s.rec === 0 && s.buf === null;
    const cOk = SR.cancel.dir === null && SR.cancel.press === '' && SR.cancel.ptrs === 0 && SR.cancel.rec === 0 && (SR.cancel.buf === null || SR.cancel.buf.d === 'u'); delete SR.cancel;
    ok(`[${vp.name}] A 안전 해제: pointercancel(떼기와 같은 판정 — 출발 전이면 1칸 버퍼만)·blur·visibilitychange(hidden)·clearPad()·applyPadMode()·새 판 → 포인터·.press·누름 기록·1회성 버퍼 0`, cOk && Object.values(SR).every(clean), SR);
    // 키보드 회귀: 톡(같은 프레임 안에서 누르고 뗌)도 0.35초 버퍼로 1칸
    const KB = await page.evaluate(async () => {
      const g = window.__game; g.startMugunghwa(true); await __fr(2); __put(2, 5); await __fr(2); const b0 = g.STAT.buffered;
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp' })); const dn = { dir: g.input.dir, buf: g.input.buf && g.input.buf.d };
      window.dispatchEvent(new KeyboardEvent('keyup', { key: 'ArrowUp' })); const up = { dir: g.input.dir, buf: g.input.buf && g.input.buf.d };
      await __ms(700); const p = __pos(); return { dn, up, d: [p.tx - 2, p.ty - 5], buffered: g.STAT.buffered - b0 };
    });
    ok(`[${vp.name}] A 키보드 회귀: ArrowUp 톡 → setDir 버퍼(${KB.up.buf}) 유지 → STAT.buffered +${KB.buffered} · 1칸 이동`, KB.dn.dir === 'u' && KB.dn.buf === 'u' && KB.up.dir === null && KB.up.buf === 'u' && KB.buffered >= 1 && KB.d[0] === 0 && KB.d[1] === -1, KB);
    const KB2 = {};
    await page.evaluate(() => window.__game.startHunt(0)); await sleep(150);
    for (const k of ['ArrowUp', 'ArrowLeft', 'w', 'd']) { await page.keyboard.down(k); KB2[k] = await page.evaluate(() => window.__game.input.dir); await page.keyboard.up(k); }
    await page.evaluate(() => { window.__game.G.wcd = 0; }); await page.keyboard.press('Space'); KB2.space = await page.evaluate(() => window.__game.G.wcd);
    await page.keyboard.press('Escape'); await sleep(100); KB2.esc = await page.evaluate(() => document.getElementById('modal').classList.contains('on'));
    ok(`[${vp.name}] 키보드: 방향키·WASD → u/l/u/r · Space 호루라기 · Esc`, KB2.ArrowUp === 'u' && KB2.ArrowLeft === 'l' && KB2.w === 'u' && KB2.d === 'r' && KB2.space > 7.9 && KB2.esc, KB2);
    await page.evaluate(() => window.__game.closeModal(true));
    pushErr('dpad-' + vp.name, P); await P.ctx.close();
  }

  // ── 2b. 실제 터치(CDP) 톡 = 한 칸 (폰) ──
  {
    const P = await newPage(browser, VPS[0]); const { page } = P;
    await boot(page, null); await page.evaluate(() => window.__game.startMugunghwa(true)); await sleep(200);
    const cdp = await P.ctx.newCDPSession(page);
    const T = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts });
    const q = await page.evaluate(() => { __put(3, 1); const r = __bc('dR'); return [r.x, r.y]; });
    await sleep(100);
    await T('touchStart', [{ x: q[0], y: q[1], id: 1 }]); await sleep(90); await T('touchEnd', []); await sleep(800);
    const a = await page.evaluate(() => __pos());
    await T('touchStart', [{ x: q[0], y: q[1], id: 1 }]); await sleep(600); await T('touchEnd', []); await sleep(900);
    const b = await page.evaluate(() => __pos());
    ok('실제 터치(CDP): → 톡(90ms) = 정확히 1칸(3→4) · → 길게(0.6초) = 연속 후 정지(추가 칸 없음)', a.tx === 4 && a.fx === 4 && b.tx >= 6 && b.tx <= 7 && b.fx === b.tx, { a, b });
    pushErr('cdp', P); await P.ctx.close();
  }

  // ── 3. 조이스틱 B ──
  for (const vp of VPS) {
    console.log(`\n=== B. 조이스틱 [${vp.name}] ===`);
    const P = await newPage(browser, vp); const { page } = P;
    await boot(page, OLD.stick); // pad:'stick', joySens:'???' → normal
    await page.evaluate(() => window.__game.startHunt(0)); await sleep(200);
    const SENS = await page.evaluate(async () => {
      const g = window.__game, pad = document.getElementById('pad'), r = pad.getBoundingClientRect(), R = r.width / 2, cx = r.left + R, cy = r.top + R, out = {};
      for (const s of ['low', 'normal', 'high']) {
        g.setJoySens(s); const o = { PAD: { dead: g.PAD.dead, gamma: g.PAD.gamma, diag: g.PAD.diag } };
        __pe(pad, 'pointerdown', cx + .11 * R, cy, 1); o.small = { dir: g.input.dir, mag: pad.style.getPropertyValue('--joy-mag'), dd: pad.dataset.dir };
        const D = .8 * R, at = q => { const a = Math.atan(q); __pe(pad, 'pointermove', cx + Math.cos(a) * D, cy - Math.sin(a) * D, 1); return { dir: g.input.dir, dir2: g.input.dir2 }; }; o.r38 = at(.38); o.r48 = at(.48);
        __pe(pad, 'pointerup', cx, cy, 1); out[s] = o;
      }
      g.setJoySens('normal');
      const ang = deg => { const a = deg * Math.PI / 180; __pe(pad, 'pointerdown', cx + Math.cos(a) * .8 * R, cy - Math.sin(a) * .8 * R, 2); const v = { dir: g.input.dir, dir2: g.input.dir2 }; __pe(pad, 'pointerup', cx, cy, 2); return v; };
      out.deg20 = ang(20); out.deg45 = ang(45); out.deg70 = ang(70); out.deg80 = ang(80);
      const knob = () => { const m = /translate\((-?[\d.]+)px, *(-?[\d.]+)px\)/.exec(document.getElementById('stick').style.transform); return m ? Math.hypot(+m[1], +m[2]) : 0; };
      __pe(pad, 'pointerdown', cx + 150, cy + 20, 3); out.clamp = +knob().toFixed(1);
      __pe(pad, 'pointermove', cx + .2 * R, cy, 3); out.magLow = +pad.style.getPropertyValue('--joy-mag'); out.ddLow = pad.dataset.dir;
      __pe(pad, 'pointermove', cx, cy - .95 * R, 3); out.magHigh = +pad.style.getPropertyValue('--joy-mag'); out.ddHigh = pad.dataset.dir;
      await __ms(160); out.arrow = getComputedStyle(pad.querySelector('.ja.u')).color + '|' + getComputedStyle(pad.querySelector('.ja.d')).color;
      __pe(pad, 'pointermove', cx + 3, cy + 2, 3); out.neutral = { dir: g.input.dir, mag: pad.style.getPropertyValue('--joy-mag'), dd: pad.dataset.dir };
      __pe(pad, 'pointerup', cx, cy, 3); out.up = { tf: document.getElementById('stick').style.transform, dir: g.input.dir, buf: g.input.buf, pid: g.PAD.pid };
      return out;
    });
    ok(`[${vp.name}] B 감도 표: PAD.dead/gamma/diag = low(.14/1.5/.56) · normal(.12/1/.44) · high(.10/.65/.34)`, JSON.stringify(SENS.low.PAD) === '{"dead":0.14,"gamma":1.5,"diag":0.56}' && JSON.stringify(SENS.normal.PAD) === '{"dead":0.12,"gamma":1,"diag":0.44}' && JSON.stringify(SENS.high.PAD) === '{"dead":0.1,"gamma":0.65,"diag":0.34}', { l: SENS.low.PAD, n: SENS.normal.PAD, h: SENS.high.PAD });
    ok(`[${vp.name}] B (a) 작은 기울기 0.11R(발주서 예시 .09R은 high 데드존 .10보다 작아 표와 모순 → .11R로 판정): low·normal 정지 · high 반응(r) / (b) 표 그대로 대각 보조: ratio .38 → high만 dir2(normal .44·low .56은 주 방향만) · ratio .48 → normal·high dir2, low 주 방향만`, SENS.low.small.dir === null && SENS.normal.small.dir === null && SENS.high.small.dir === 'r' && SENS.high.r38.dir2 === 'u' && SENS.normal.r38.dir2 === null && SENS.low.r38.dir === 'r' && SENS.low.r38.dir2 === null && SENS.normal.r48.dir2 === 'u' && SENS.high.r48.dir2 === 'u' && SENS.low.r48.dir2 === null && SENS.low.r48.dir === 'r', { low: SENS.low, normal: SENS.normal, high: SENS.high });
    report.data['joy_ratio_' + vp.name] = { low: [SENS.low.r38, SENS.low.r48], normal: [SENS.normal.r38, SENS.normal.r48], high: [SENS.high.r38, SENS.high.r48] };
    ok(`[${vp.name}] B 8방향 스냅 없음(normal, diag .44≈23.7°): 오른쪽에서 20° 위 → r·보조 없음 · 45° → 주+보조(대각) · 70°·80° → u·보조 없음(위쪽 20°/10° 안)`, SENS.deg20.dir === 'r' && SENS.deg20.dir2 === null && ['r', 'u'].includes(SENS.deg45.dir) && ['r', 'u'].includes(SENS.deg45.dir2) && SENS.deg70.dir === 'u' && SENS.deg70.dir2 === null && SENS.deg80.dir === 'u' && SENS.deg80.dir2 === null, { d20: SENS.deg20, d45: SENS.deg45, d70: SENS.deg70, d80: SENS.deg80 });
    report.data['knob_' + vp.name] = { clamp: SENS.clamp, magLow: SENS.magLow, magHigh: SENS.magHigh, ddLow: SENS.ddLow, ddHigh: SENS.ddHigh, arrow: SENS.arrow, neutral: SENS.neutral, up: SENS.up };
    ok(`[${vp.name}] B 노브 클램프 ${SENS.clamp}px(=52.1) · --joy-mag ${SENS.magLow}→${SENS.magHigh} · data-dir ${SENS.ddLow}→${SENS.ddHigh} · 활성 화살표 강조 · 데드존 중립 · 손 떼면 노브 초기·dir/buf null`, Math.abs(SENS.clamp - 52.1) < .15 && SENS.magLow > 0 && SENS.magLow < .2 && SENS.magHigh > .9 && SENS.ddLow === 'r' && SENS.ddHigh === 'u' && SENS.arrow.split('|')[0] !== SENS.arrow.split('|')[1] && SENS.neutral.dir === null && SENS.neutral.dd === '' && +SENS.neutral.mag === 0 && SENS.up.tf === '' && SENS.up.dir === null && SENS.up.buf === null && SENS.up.pid === null, report.data['knob_' + vp.name]);
    await page.evaluate(async () => { const pad = document.getElementById('pad'), r = pad.getBoundingClientRect(); __pe(pad, 'pointerdown', r.left + r.width / 2 + 40, r.top + r.height / 2 - 55, 9); await __fr(3); });
    await shot(page, `04-stick-mode-sens-${vp.name}`);
    await page.evaluate(() => { const pad = document.getElementById('pad'), r = pad.getBoundingClientRect(); __pe(pad, 'pointerup', r.left + 93, r.top + 30, 9); });
    // 손 떼기 = 그 칸 완주 후 정지 (운동장 샌드박스)
    const STOP = await page.evaluate(async () => {
      const g = window.__game; g.startMugunghwa(true); await __fr(2); __put(1, 1); await __fr(2); const pad = document.getElementById('pad'), r = pad.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      __pe(pad, 'pointerdown', cx + 70, cy, 1); await __ms(450); const at = g.G.p.fx - 1; __pe(pad, 'pointerup', cx + 70, cy, 1); const buf = g.input.buf;
      await __ms(800); const p = __pos(); return { at: +at.toFixed(2), final: p.tx - 1, still: p.fx === p.tx, buf };
    });
    ok(`[${vp.name}] B 손 떼기 = 즉시 정지: ${STOP.at}칸에서 떼면 그 칸(${STOP.final})까지만 · 추가 이동 0 · buf null`, STOP.final === Math.ceil(STOP.at - 1e-6) && STOP.still && STOP.buf === null, STOP);
    // 넓은 히트존 · 버튼 우선
    const HZ = await page.evaluate(async () => {
      const g = window.__game; g.startHunt(0); await __fr(2); const pad = document.getElementById('pad'), r = pad.getBoundingClientRect(), R = r.width / 2, cx = r.left + R, cy = r.top + R, o = {};
      const fire = (x, y, id) => { const t = document.elementFromPoint(x, y); __pe(t, 'pointerdown', x, y, id); const v = { tgt: t.id || t.className, pid: g.PAD.pid, dir: g.input.dir }; __pe(t, 'pointerup', x, y, id); g.clearPad(); g.input.dir = null; return v; };
      o.above = fire(cx, r.top - 18, 5);            // 베이스 위 18px 바깥
      o.corner = fire(r.left + 4, Math.min(innerHeight - 3, r.bottom + 10), 6); // 왼쪽 아래 코너 바깥(베이스 원 밖 + 아래 14px)
      const a = document.getElementById('act').getBoundingClientRect(); o.act = fire(a.left + 10, a.top + 10, 7);
      g.startMaze(0); await __fr(2); const it = document.getElementById('items').getBoundingClientRect(); const ix = it.left + 5, iy = it.top + 20;
      o.items = fire(ix, iy, 8); o.itemsInPadZone = ix < r.right + 24;
      return o;
    });
    ok(`[${vp.name}] B 넓은 히트존: 베이스 위 18px·왼쪽 아래 코너 바깥 터치도 PAD.pid 잡힘 · #act·#items 위 터치는 조이스틱 안 잡음`, HZ.above.tgt === 'pad' && HZ.above.pid === 5 && HZ.above.dir === 'u' && HZ.corner.tgt === 'pad' && HZ.corner.pid === 6 && HZ.act.pid === null && HZ.items.pid === null && /it/.test(HZ.items.tgt), HZ);
    const MT = await page.evaluate(async () => {
      const g = window.__game; g.startHunt(0); await __fr(2); g.G.wcd = 0; const pad = document.getElementById('pad'), r = pad.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, act = document.getElementById('act'), a = act.getBoundingClientRect();
      __pe(pad, 'pointerdown', cx, cy - 70, 1); __pe(act, 'pointerdown', a.left + 20, a.top + 20, 2); const v = { wcd: g.G.wcd, dir: g.input.dir, pid: g.PAD.pid }; __pe(act, 'pointerup', a.left + 20, a.top + 20, 2); __pe(pad, 'pointerup', cx, cy - 70, 1); return v;
    });
    ok(`[${vp.name}] B #act 동시 멀티터치: 호루라기 wcd 8 + 조이스틱 방향 유지(u) · PAD.pid 1`, MT.wcd === 8 && MT.dir === 'u' && MT.pid === 1, MT);
    // 감도 UI
    await page.evaluate(() => { const g = window.__game; g.show('title'); g.showHelp(); }); await sleep(150);
    const UI0 = await page.evaluate(() => { const ids = ['jsLow', 'jsNormal', 'jsHigh']; return { h: ids.map(i => Math.round(document.getElementById(i).getBoundingClientRect().height)), lbl: ids.map(i => document.getElementById(i).textContent), ap: ids.map(i => document.getElementById(i).getAttribute('aria-pressed')), cap: document.querySelector('#joySens .cap').textContent, pad: document.getElementById('padTgl').textContent, first: document.querySelector('.help li').textContent, zl: [...document.querySelectorAll('.help li')].some(l => l.textContent.startsWith('🧟 좀비 피하기: 느린 좀비 경찰을 피하고')) }; });
    await page.click('#jsHigh'); await sleep(100);
    const UI1 = await page.evaluate(() => ({ ls: JSON.parse(localStorage.getItem('policeThiefEscape_v2')).ext.opt.joySens, ap: ['jsLow', 'jsNormal', 'jsHigh'].map(i => document.getElementById(i).getAttribute('aria-pressed')), dead: window.__game.PAD.dead }));
    await shot(page, `05-help-pad-sens-${vp.name}`);
    await page.reload({ waitUntil: 'load' }); await page.waitForFunction(() => window.__game);
    const UI2 = await page.evaluate(() => { const g = window.__game; g.showHelp(); return { s: g.getJoySens(), dead: g.PAD.dead, ap: document.getElementById('jsHigh').getAttribute('aria-pressed'), mode: g.getPadMode() }; });
    ok(`[${vp.name}] B #joySens 3버튼(높이 ${UI0.h.join('/')}px, ${UI0.lbl.join('·')}) · 캡션 · 클릭 → localStorage high · aria-pressed 갱신 · 새로고침 유지 · #padTgl 라벨·안내 첫 줄·좀비 안내 줄`, UI0.h.every(h => h >= 44) && UI0.lbl.join() === '🐢 낮음,🙂 보통,🐇 높음' && UI0.ap.join() === 'false,true,false' && UI0.cap === '🕹️ 조이스틱 감도(조이스틱에서 사용)' && UI0.pad === '🎮 조작: 🕹️ 조이스틱' && UI0.first.startsWith('🕹️ 화살표 방향키로 움직여요') && UI0.zl && UI1.ls === 'high' && UI1.ap.join() === 'false,false,true' && UI1.dead === .1 && UI2.s === 'high' && UI2.dead === .1 && UI2.ap === 'true' && UI2.mode === 'stick', { UI0, UI1, UI2 });
    pushErr('stick-' + vp.name, P); await P.ctx.close();
  }

  // ── 4. 무궁화 C ──
  console.log('\n=== C. 무궁화 패턴 ===');
  {
    const P = await newPage(browser, VPS[0]); const { page } = P;
    await boot(page, null);
    /* 패턴 강제 + 일시정지 상태에서 mugTick(1/60)만 돌려 phase 전이 실측 */
    const RUN = await page.evaluate(() => {
      const g = window.__game, res = {};
      const sim = (pat, sec, moveIn) => { g.startMugunghwa(false, { pattern: pat, seed: 7 }); const G = g.G, m = G.mug; G.state = 'paused'; const seq = []; let caughtIn = {};
        for (let i = 0; i < sec * 60; i++) { const ph = m.phase; G.p.moving = !!(moveIn && moveIn.includes(ph)); const c0 = m.caught; g.mugTick(1 / 60); if (m.caught > c0) caughtIn[ph] = (caughtIn[ph] || 0) + 1; if (G.safe > 0) G.safe = 0;
          if (!seq.length || seq[seq.length - 1].ph !== ph) seq.push({ ph, t: 0 }); seq[seq.length - 1].t += 1 / 60; }
        return { seq: seq.map(s => ({ ph: s.ph, t: +s.t.toFixed(2) })), len: +m.len.toFixed(2), caught: m.caught, caughtIn, log: m.log.slice(0, 3), pattern: m.pattern, cycle: m.cycle, looks: m.looks, hasLogPat: m.log.every(l => 'pattern' in l) }; };
      for (const p of ['steady', 'slow', 'fast', 'double', 'pause']) res[p] = sim(p, 9);
      res.fake = sim('fake', 9, ['fake']);
      res.fakeLook = sim('fake', 9, ['look']);
      return res;
    });
    const cyc = r => { const s = r.seq, out = []; let cur = null; for (const x of s) { if (x.ph === 'chant' && (!cur || cur.after)) { cur = { chant: 0, parts: [] }; out.push(cur); } if (!cur) continue; cur.parts.push(x.ph); if (x.ph === 'chant') cur.chant += x.t; if (x.ph === 'warn') cur.warn = x.t; if (x.ph === 'look') { cur.look = x.t; cur.after = true; } if (x.ph === 'fake') cur.fake = x.t; if (x.ph === 'pause') cur.pause = x.t; } return out; };
    const near = (a, b, e = .15) => Math.abs(a - b) <= e;
    const st = cyc(RUN.steady)[0], sl = cyc(RUN.slow)[0], fa = cyc(RUN.fast)[0], pa = cyc(RUN.pause)[0], fk = cyc(RUN.fake)[0];
    ok(`C steady: chant ${st.chant.toFixed(2)}초(1.8~3.0) → warn ${st.warn} → look ${st.look}`, st.chant >= 1.8 - .15 && st.chant <= 3.0 + .15 && near(st.warn, .4) && near(st.look, 1.2), st);
    ok(`C slow: chant ${sl.chant.toFixed(2)}초(≥3.6) → warn ${sl.warn}(.6) → look ${sl.look}(1.3)`, sl.chant >= 3.6 - .02 && sl.chant <= 5.15 && near(sl.warn, .6) && near(sl.look, 1.3), sl);
    ok(`C fast: chant ${fa.chant.toFixed(2)}초(≤1.5) → warn ${fa.warn}(.22) → look ${fa.look}(1.0)`, fa.chant <= 1.5 + .02 && fa.chant >= 1.0 - .02 && near(fa.warn, .22) && near(fa.look, 1.0), fa);
    const dbl = RUN.double.seq.slice(0, 6).map(s => s.ph).join('>'), d2 = RUN.double.seq[3];
    ok(`C double: ${dbl} — look 2회 · 2차 chant ${d2 && d2.t}초(.7~1.0) · 2차 warn ${RUN.double.seq[4] && RUN.double.seq[4].t}(.3)`, dbl === 'chant>warn>look>chant>warn>look' && d2.t >= .7 - .02 && d2.t <= 1.0 + .02 && near(RUN.double.seq[4].t, .3) && near(RUN.double.seq[2].t, 1.1) && near(RUN.double.seq[5].t, 1.1), RUN.double.seq.slice(0, 7));
    ok(`C fake: ${fk.parts.join('>')} — fake ${fk.fake}초(.35) 동안 움직여도 caught 0 · 이어지는 진짜 look에서 움직이면 걸림(${RUN.fakeLook.caught})`, fk.parts.join('>') === 'chant>fake>chant>warn>look' && near(fk.fake, .35) && RUN.fake.caught === 0 && !RUN.fake.caughtIn.fake && RUN.fakeLook.caught >= 1 && RUN.fakeLook.caughtIn.look >= 1, { fk, fake: RUN.fake.caughtIn, look: RUN.fakeLook.caughtIn });
    ok(`C pause(선택): ${pa.parts.join('>')} — 멈칫 ${pa.pause}초(.5)`, pa.parts.join('>') === 'chant>pause>chant>warn>look' && near(pa.pause, .5), pa);
    ok('C G.mug.pattern·cycle·diff·log[].pattern·nextPattern 존재', RUN.steady.hasLogPat && RUN.steady.pattern === 'steady' && RUN.steady.cycle >= 2, RUN.steady.log);
    // 난이도 규칙 시뮬레이션 (시드 20개 × 12 cycle)
    const DIFF = await page.evaluate(() => {
      const g = window.__game, out = {};
      for (const diff of ['easy', 'normal', 'hard']) { const r = { first: [], triple: 0, seen: {}, fastBefore2: 0, doubleBefore3: 0, allFive: 0, seeds: 0, hist: [] };
        for (let seed = 1; seed <= 20; seed++) { g.startMugunghwa(false, { diff, seed }); const G = g.G, m = G.mug; G.state = 'paused'; let n = 0; while (m.cycle < 12 && n++ < 60 * 200) g.mugTick(1 / 30);
          const h = m.hist.slice(0, 12); r.first.push(h[0]); h.forEach((p, i) => { r.seen[p] = (r.seen[p] || 0) + 1; if (p === 'fast' && i < 1) r.fastBefore2++; if (p === 'double' && i < 2) r.doubleBefore3++; if (i >= 2 && h[i - 1] === p && h[i - 2] === p) r.triple++; });
          if (['steady', 'slow', 'fast', 'fake', 'double'].every(p => h.includes(p))) r.allFive++; r.seeds++; if (seed <= 2) r.hist.push(h.join(',')); }
        out[diff] = r; }
      return out;
    });
    const D = DIFF;
    ok(`C 난이도 규칙(시드 20 × 12 cycle): 첫 cycle 항상 steady · 같은 패턴 3연속 0`, ['easy', 'normal', 'hard'].every(d => D[d].first.every(p => p === 'steady') && D[d].triple === 0), { easy: D.easy.hist, normal: D.normal.hist, hard: D.hard.hist });
    ok(`C easy: fast/double 0 (등장 ${JSON.stringify(D.easy.seen)})`, !D.easy.seen.fast && !D.easy.seen.double && D.easy.seen.fake > 0, D.easy.seen);
    ok(`C normal: cycle 2~ fast·cycle 3~ double 등장(앞당김 0) (등장 ${JSON.stringify(D.normal.seen)})`, D.normal.seen.fast > 0 && D.normal.seen.double > 0 && D.normal.fastBefore2 === 0 && D.normal.doubleBefore3 === 0, D.normal.seen);
    ok(`C hard: 5종(steady·slow·fast·fake·double) 모두 등장 — 시드 ${D.hard.allFive}/20개에서 12 cycle 안에 5종 전부 (등장 ${JSON.stringify(D.hard.seen)})`, D.hard.allFive >= 16 && ['steady', 'slow', 'fast', 'fake', 'double'].every(p => D.hard.seen[p] > 0), D.hard);
    report.data.mugDiff = { easy: D.easy.seen, normal: D.normal.seen, hard: D.hard.seen, hardAllFive: D.hard.allFive };
    const NEAR = await page.evaluate(() => {
      const g = window.__game; g.startMugunghwa(false, { diff: 'normal', seed: 5 }); const G = g.G, m = G.mug; G.state = 'paused';
      // mugPick은 공개하지 않으므로 mugGo('chant')로 새 cycle을 만들어 고른 패턴을 센다
      const count = x => { let fd = 0, N = 1500; for (let i = 0; i < N; i++) { __put(x, 4); m.hist = ['steady', 'slow', 'fake', 'fast', 'double', 'pause']; m.nextPattern = null; m.cycle = 5; m.phase = 'look'; g.mugGo('chant'); if (m.nextPattern === 'fast' || m.nextPattern === 'double') fd++; } return +(fd / N).toFixed(3); };
      return { far: count(2), near: count(13) };
    });
    ok(`C 깃발 근처(남은 거리 ≤40%) fast·double 비율 ↑: 먼 곳 ${NEAR.far} → 근처 ${NEAR.near}`, NEAR.near > NEAR.far + .1, NEAR);
    // 패턴 배지 스크린샷 (fast / fake / double) — 폰·태블릿
    for (const vp of VPS) {
      await page.setViewportSize({ width: vp.w, height: vp.h }); await sleep(100);
      for (const pat of ['fast', 'fake', 'double']) {
        await page.evaluate(async pat => { const g = window.__game; g.startMugunghwa(false, { pattern: pat, seed: 11 }); const m = g.G.mug; await __fr(2);
          if (pat === 'fake') { while (m.phase !== 'fake') { g.mugTick(1 / 60); } } else if (pat === 'double') { let n = 0; while (!(m.sub === 1 && m.phase === 'chant') && n++ < 2000) g.mugTick(1 / 60); g.mugTick(.3); } else { g.mugTick(.4); }
          g.G.state = 'paused'; await __fr(2); }, pat);
        await shot(page, `07-mug-badge-${pat}-${vp.name}`);
        await page.evaluate(() => { window.__game.G.state = 'play'; });
      }
    }
    await page.setViewportSize({ width: 390, height: 844 });
    // 난이도 버튼
    await page.evaluate(() => { const g = window.__game; g.show('title'); g.openPlayground(); }); await sleep(150);
    const DB0 = await page.evaluate(() => ['mgEasy', 'mgNormal', 'mgHard'].map(i => { const b = document.getElementById(i); return [Math.round(b.getBoundingClientRect().height), b.textContent, b.getAttribute('aria-pressed')]; }));
    await page.click('#mgHard'); await sleep(100);
    const DB1 = await page.evaluate(() => ({ ls: JSON.parse(localStorage.getItem('policeThiefEscape_v2')).ext.mg.diff, ap: document.getElementById('mgHard').getAttribute('aria-pressed') }));
    await shot(page, '06-playground-diff-phone');
    await page.reload({ waitUntil: 'load' }); await page.waitForFunction(() => window.__game); await page.evaluate(HELP_SRC);
    const DB2 = await page.evaluate(() => { const g = window.__game; g.openPlayground(); const r = { diff: g.SAVE.ext.mg.diff, ap: document.getElementById('mgHard').getAttribute('aria-pressed') }; document.getElementById('mgCop').click(); r.gdiff = g.G.mug.diff; return r; });
    ok(`C 놀이터 난이도 3버튼(${DB0.map(b => b[1] + ' ' + b[0] + 'px').join(' · ')}) · 클릭 → ext.mg.diff 저장 · 새로고침 유지 · 경찰 술래 시작 시 diff 적용`, DB0.every(b => b[0] >= 44) && DB0.map(b => b[1]).join() === '🐣 쉬움,🙂 보통,🔥 도전' && DB0[1][2] === 'true' && DB1.ls === 'hard' && DB1.ap === 'true' && DB2.diff === 'hard' && DB2.ap === 'true' && DB2.gdiff === 'hard', { DB0, DB1, DB2 });
    // 경찰 술래·아빠 술래 클리어(깃발)·별·코인·ext.mg
    const CLR = await page.evaluate(async () => {
      const g = window.__game, r = {};
      for (const dad of [false, true]) { const c0 = g.SAVE.coins, p0 = g.SAVE.ext.mg.plays; g.startMugunghwa(dad); await __fr(2); const G = g.G;
        if (dad) { g.mugPress(); r.dadWarn = G.mug.phase; g.mugTick(.45); r.dadLook = G.mug.phase; g.mugPress(); r.dadCool = G.mug.phase; g.mugTick(1.05); r.dadChant = G.mug.phase; }
        __put(14, 4); G.mug.phase = 'chant'; G.mug.ct = 0; G.mug.len = 9; G.mug.t = 0; g.input.dir = 'r'; for (let i = 0; i < 40 && G.state === 'play'; i++) g.update(1 / 30); g.input.dir = null;
        r[dad ? 'dad' : 'cop'] = { state: G.state, coins: g.SAVE.coins - c0, plays: g.SAVE.ext.mg.plays - p0, best: g.SAVE.ext.mg.best }; await __ms(1300); r[(dad ? 'dad' : 'cop') + 'Modal'] = document.getElementById('mtitle').textContent; g.closeModal(true); }
      return r;
    });
    ok(`C 경찰 술래·아빠 술래(#mugLook warn→look→cool→chant) 모두 깃발 클리어 · 별3 코인 +20 · ext.mg.plays +1 · 결과 모달`, CLR.cop.state === 'win' && CLR.cop.coins === 20 && CLR.cop.plays === 1 && CLR.dad.state === 'win' && CLR.dad.coins === 20 && CLR.dad.plays === 1 && CLR.dad.best === 3 && CLR.dadWarn === 'warn' && CLR.dadLook === 'look' && CLR.dadCool === 'cool' && CLR.dadChant === 'chant' && CLR.copModal === '🌺 깃발을 잡았어요!' && CLR.dadModal === '🌺 깃발을 잡았어요!', CLR);
    pushErr('mug', P); await P.ctx.close();
  }

  // ── 5. 깃발길 D ──
  console.log('\n=== D. 깃발길 기믹 ===');
  for (const vp of VPS) {
    const P = await newPage(browser, vp); const { page } = P;
    await boot(page, null);
    for (const dad of [false, true]) {
      await page.evaluate(d => window.__game.startMugunghwa(d), dad); await sleep(250);
      const L = await page.evaluate(() => { const g = window.__game, Lo = g.G.mlay, pad = document.getElementById('pad').getBoundingClientRect(), ml = document.getElementById('mugLook'), mlr = getComputedStyle(ml).display !== 'none' ? ml.getBoundingClientRect() : null;
        const course = { l: Lo.ox, t: Lo.oy, r: Lo.ox + Lo.mw, b: Lo.oy + Lo.mh + Lo.info }, inter = (a, b) => a && b && a.l < b.right && b.left < a.r && a.t < b.bottom && b.top < a.b;
        const textB = Lo.textB; return { mts: Lo.mts, course, inScreen: course.l >= 0 && course.r <= innerWidth && course.t >= 0 && course.b <= innerHeight, padOv: inter(course, pad), lookOv: inter(course, mlr), textOv: !(textB < Lo.oy), textB, size: [g.G.w, g.G.h] }; });
      const lay = await layoutCheck(page, GAME_IDS), hs = await noHScroll(page);
      ok(`[${vp.name}] D 레이아웃(${dad ? '아빠' : '경찰'} 술래): 코스 ${L.size.join('×')} · 타일 ${L.mts}px(≥20) · 코스 전체 화면 안 · #pad/#mugLook/구호 글씨와 겹침 0 · 가로 스크롤 0`, L.mts >= 20 && L.inScreen && !L.padOv && !L.lookOv && !L.textOv && hs && lay.ov.length === 0 && lay.out.length === 0, { L, lay });
      if (!dad) { await shot(page, `06-mug-gimmick-full-${vp.name}`); report.data['mugTile_' + vp.name] = L.mts; }
    }
    if (vp.name === 'phone') {
      const G0 = await page.evaluate(() => {
        const g = window.__game, G = g.G, gm = g.MUG_GIMMICK, M = g.MUGUNGHWA, r = {};
        let sx, sy, ex = M.ex, ey = M.ey; M.map.forEach((row, y) => { const x = row.indexOf('P'); if (x >= 0) { sx = x; sy = y; } });
        const cells = []; gm.forEach((row, y) => [...row].forEach((ch, x) => { if (ch !== '.') cells.push([x, y, ch]); }));
        r.safe = cells.filter(([x, y]) => Math.max(Math.abs(x - sx), Math.abs(y - sy)) <= 2 || Math.max(Math.abs(x - ex), Math.abs(y - ey)) <= 2);
        r.sizeOk = gm.length === M.map.length && gm.every(row => row.length === M.map[0].length); r.mapChars = M.map.join('').replace(/[#.PEL]/g, '') === '';
        r.kinds = [...new Set(cells.map(c => c[2]))].sort().join('');
        // 도달 가능: 바리케이드 닫힘 + 콘 모든 위치에서도 시작→깃발 경로 존재
        g.startMugunghwa(true); const m = g.G.mug; m.gt = 3.0; const ok = []; const cone = m.cones[0];
        for (let s = 0; s <= cone.cells.length - 1; s += .5) { cone.s = s; const pa = g.pathTo(sx, sy, ex, ey, (x, y) => g.canWalk(x, y)); ok.push(!!pa); }
        m.gt = 0; r.pathOpen = (g.pathTo(sx, sy, ex, ey, (x, y) => g.canWalk(x, y)) || []).length;
        r.reach = ok; return r;
      });
      ok(`D 기믹 배열: 맵과 같은 크기 · 맵 문자는 # . P E L만 · 기믹 종류 ${G0.kinds} · 시작 둘레 2칸·깃발 앞 2칸 기믹 0 · 바리케이드 닫힘+콘 모든 위치에서도 시작→깃발 경로 있음(열림 ${G0.pathOpen}칸)`, G0.sizeOk && G0.mapChars && G0.kinds === 'BCGMRSX' && G0.safe.length === 0 && G0.reach.every(Boolean) && G0.pathOpen > 0, G0);
      const SP = await page.evaluate(() => {
        const g = window.__game; g.startMugunghwa(true); const G = g.G, m = G.mug, r = {};
        const disp = (x, y, d, dt) => { __put(x, y); m.boost = 0; g.input.dir = d; g.update(dt); g.input.dir = null; const p = G.p; return Math.hypot(p.fx - x, p.fy - y); };
        r.normal = disp(2, 1, 'r', .1); r.mud = disp(5, 4, 'r', .1); r.sm = G.speedMul;
        r.ratio = +(r.mud / r.normal).toFixed(3);
        __put(4, 7); g.input.dir = 'u'; let n = 0; while (!(m.boost > 0) && n++ < 60) g.update(1 / 60); g.input.dir = null; r.boostGot = +m.boost.toFixed(2); r.toast = document.getElementById('toast').textContent;
        const b0 = m.boost; __put(2, 1); g.input.dir = 'r'; g.update(.05); g.input.dir = null; r.boostRatio = +(Math.hypot(G.p.fx - 2, G.p.fy - 1) / (3.8 * .05)).toFixed(3);
        for (let i = 0; i < 40; i++) g.mugTick(.05); r.boostAfter = m.boost; r.normalAfter = +(disp(2, 1, 'r', .05) / (3.8 * .05)).toFixed(3);
        // 다른 모드에선 speedMul 미설정
        g.startHunt(0); g.update(.016); r.huntSM = G === g.G ? 'same' : String(g.G.speedMul);
        return r;
      });
      ok(`D 진흙 배율 ${SP.ratio}(0.55±0.05) · 부스터 ${SP.boostGot}초·배율 ${SP.boostRatio}(≈1.55)·토스트 "${SP.toast}" · 끝나면 ${SP.normalAfter} · 다른 모드 G.speedMul 미설정(${SP.huntSM})`, Math.abs(SP.ratio - .55) <= .05 && SP.boostGot > 1.3 && Math.abs(SP.boostRatio - 1.55) <= .06 && SP.toast === '⏩ 슝!' && SP.boostAfter === 0 && Math.abs(SP.normalAfter - 1) < .02 && SP.huntSM === 'undefined', SP);
      const LV = await page.evaluate(() => {
        const g = window.__game; g.startMugunghwa(false, { pattern: 'slow', seed: 2 }); const G = g.G, m = G.mug; G.state = 'paused'; m.len = 99; const r = { steps: [] };
        const step = (x, y) => { __put(x, y); g.mugTick(1 / 60); r.steps.push(+m.noise.toFixed(2)); };
        step(9, 1); step(8, 1); step(9, 2); step(8, 2); step(9, 1);
        r.phaseAt75 = m.phase; const before = m.noise; for (let i = 0; i < 60; i++) g.mugTick(1 / 60); r.decay = +(before - m.noise).toFixed(2);
        step(8, 1); step(9, 1); step(8, 1); step(9, 2); r.full = { phase: m.phase, noise: m.noise };
        const t0 = []; let n = 0, lookT = 0; while (m.phase === 'peek' && n++ < 100) { g.mugTick(1 / 60); } r.peekWarn = +(n / 60).toFixed(2); r.after = m.phase; n = 0; while (m.phase === 'look' && n++ < 200) { g.mugTick(1 / 60); } r.lookLen = +(n / 60).toFixed(2);
        r.end = { phase: m.phase, noise: m.noise, cd: +m.peekCd.toFixed(2) };
        step(8, 1); step(9, 1); r.cdBlock = { noise: m.noise, phase: m.phase };
        // look 중에는 게이지 변화 없음
        m.phase = 'look'; m.t = 0; m.lookLen = 9; m.noise = 30; step(8, 1); step(9, 1); r.inLook = m.noise;
        return r;
      });
      ok(`D 낙엽: 밟을 때마다 +25(${LV.steps.slice(0, 5).join('→')}) · −8/초 감소(1초 ${LV.decay}) · 100 → 깜짝 훔쳐보기(예고 ${LV.peekWarn}초 → look ${LV.lookLen}초) → 게이지 0·쿨다운 ${LV.end.cd}초 · look 중엔 변동 없음`, LV.steps[0] === 25 && LV.steps[2] >= 49.5 && LV.steps[4] >= 74.2 && Math.abs(LV.steps[2] - LV.steps[1] - 25) < .2 && LV.phaseAt75 === 'chant' && Math.abs(LV.decay - 8) < .3 && LV.full.phase === 'peek' && Math.abs(LV.peekWarn - .3) < .05 && LV.after === 'look' && Math.abs(LV.lookLen - .8) < .05 && LV.end.phase === 'chant' && LV.end.noise === 0 && LV.end.cd > 2.9 && LV.cdBlock.phase === 'chant' && LV.inLook === 30, LV);
      const GT = await page.evaluate(() => {
        const g = window.__game; g.startMugunghwa(true); const G = g.G, m = G.mug, r = { seg: [] }; m.gt = 0; let last = g.mugGateOpen(), t = 0, warnAt = null;
        for (let i = 0; i < 60 * 9; i++) { g.mugTick(1 / 60); t += 1 / 60; const o = g.mugGateOpen(); if (o !== last) { r.seg.push([last ? 'open' : 'closed', +t.toFixed(2)]); t = 0; last = o; } }
        m.gt = 2.1; r.warn = { open: g.mugGateOpen(), left: +(2.6 - 2.1).toFixed(2) };
        m.gt = 3.0; r.closedWalk = g.canWalk(9, 3); __put(8, 3); g.input.dir = 'r'; for (let i = 0; i < 20; i++) { m.gt = 3.0; g.update(1 / 60); } r.closedPos = __pos();
        m.gt = 0; r.openWalk = g.canWalk(9, 3); __put(8, 3); g.input.dir = 'r'; for (let i = 0; i < 20; i++) { m.gt = .5; g.update(1 / 60); } g.input.dir = null; r.openPos = __pos();
        // 콘
        const c = m.cones[0]; c.s = 0; c.dir = 1; c.wait = 0; __put(2, 1); const pos = []; for (let i = 0; i < 60 * 4; i++) { g.mugTick(1 / 60); if (i % 30 === 29) pos.push(+c.s.toFixed(2)); }
        r.cone = pos; r.coneCells = c.cells.map(q => q.join(','));
        c.s = 1; c.dir = 1; const q = c.cells[1]; r.coneBlock = g.canWalk(q[0], q[1]);
        __put(c.cells[2][0], c.cells[2][1]); c.s = 1; c.dir = 1; for (let i = 0; i < 60; i++) g.mugTick(1 / 60); r.coneWait = { s: +c.s.toFixed(2), wait: +c.wait.toFixed(2) };
        return r;
      });
      ok(`D 바리케이드 주기 실측 ${JSON.stringify(GT.seg.slice(0, 4))}(열림 2.6 ↔ 닫힘 1.8) · 닫히기 .6초 전 경고 · 닫힘 중 바리케이드 칸 진입 불가(코너 슬립으로 옆길 ${GT.closedPos.tx},${GT.closedPos.ty}) · 열림 중 통과(${GT.openPos.fx})`, GT.seg.length >= 3 && GT.seg.filter(s => s[0] === 'open').slice(1).every(s => Math.abs(s[1] - 2.6) < .05) && GT.seg.filter(s => s[0] === 'closed').every(s => Math.abs(s[1] - 1.8) < .05) && GT.warn.open && GT.warn.left <= .6 && GT.closedWalk === false && !(GT.closedPos.ty === 3 && GT.closedPos.fx > 8.01) && GT.openWalk === true && GT.openPos.ty === 3 && GT.openPos.fx > 9, GT);
      ok(`D 콘: 구간 ${GT.coneCells.join(' ')} 왕복 위치(0.5초마다) ${GT.cone.join(',')} ≈1.2칸/초 · 콘 칸 통과 불가 · 사람이 있는 칸 앞에서는 기다림(밀기 0)`, GT.cone.length === 8 && Math.abs(GT.cone[0] - .6) < .05 && Math.abs(GT.cone[1] - 1.2) < .05 && GT.cone[3] < GT.cone[2] && GT.cone[7] > GT.cone[6] && GT.cone.every(v => v >= 0 && v <= 2) && GT.coneBlock === false && GT.coneWait.s <= 1.5 && GT.coneWait.wait > .5, GT);
      const SH = await page.evaluate(() => {
        const g = window.__game; g.startMugunghwa(false, { pattern: 'slow', seed: 4 }); const G = g.G, m = G.mug, r = {}; G.state = 'paused'; G.safe = 0;
        __put(6, 2); g.mugTick(1 / 60); r.got = +m.shield.toFixed(2); r.toast1 = document.getElementById('toast').textContent;
        __put(6, 3); m.phase = 'look'; m.t = .5; m.lookLen = 9; G.p.moving = true; g.mugTick(1 / 60); r.after = { shield: m.shield, caught: m.caught, pos: __pos(), toast: document.getElementById('toast').textContent, safe: +G.safe.toFixed(2) };
        G.safe = 0; g.mugTick(1 / 60); r.second = { caught: m.caught, pos: __pos() };
        g.startMugunghwa(false, { pattern: 'slow', seed: 4 }); const m2 = g.G.mug; g.G.state = 'paused'; __put(6, 2); g.mugTick(1 / 60); for (let i = 0; i < 52; i++) g.mugTick(.1); r.expire = { shield: m2.shield, toast: document.getElementById('toast').textContent };
        // 박스 엄폐 X · 덤불 L
        for (const [nm, x, y] of [['box', 6, 7], ['bush', 7, 1]]) { g.startMugunghwa(false, { pattern: 'slow' }); const G3 = g.G, m3 = G3.mug; G3.state = 'paused'; G3.safe = 0; __put(x, y); m3.cell = x + ',' + y; m3.phase = 'look'; m3.t = .5; m3.lookLen = 9; G3.p.moving = true; for (let i = 0; i < 10; i++) g.mugTick(1 / 60); r[nm] = m3.caught; }
        g.startMugunghwa(false, { pattern: 'slow' }); const G4 = g.G, m4 = G4.mug; G4.state = 'paused'; G4.safe = 0; __put(5, 1); m4.cell = '5,1'; m4.phase = 'look'; m4.t = .5; m4.lookLen = 9; G4.p.moving = true; g.mugTick(1 / 60); r.open = { caught: m4.caught, pos: __pos() };
        return r;
      });
      ok(`D 방패: 획득 ${SH.got}초 · look 중 이동 걸림 → 후퇴 0·caught 0·방패 소모·"${SH.after.toast}" · 5초 뒤 소멸("${SH.expire.toast}") · 박스(X)·덤불(L) 안 look 이동 안 걸림 · 맨땅은 걸림(3칸 후퇴)`, SH.got === 5 && SH.after.shield === 0 && SH.after.caught === 0 && SH.after.pos.tx === 6 && SH.after.toast === '🛡️ 방패가 막아 줬어!' && SH.second.caught === 1 && SH.expire.shield === 0 && SH.expire.toast === '🛡️ 방패가 사라졌어요' && SH.box === 0 && SH.bush === 0 && SH.open.caught === 1 && SH.open.pos.tx === 2, SH);
      // 기믹 순간 스크린샷: 진흙·낙엽 게이지·바리케이드 닫힘·부스터·방패
      await page.evaluate(async () => { const g = window.__game; g.startMugunghwa(false, { pattern: 'slow' }); await __fr(2); const G = g.G, m = G.mug; G.state = 'paused'; __put(6, 2); g.mugTick(1 / 60); __put(5, 4); m.noise = 70; m.gt = 3.2; m.boost = 0; await __fr(3); });
      await shot(page, '08-mug-mud-noise-gateclosed-shield-phone');
      await page.evaluate(async () => { const g = window.__game, G = g.G, m = G.mug; __put(10, 4); m.boost = 1.2; m.gt = 2.2; m.shield = 0; m.noise = 30; G.p.fx = 10.4; G.p.tx = 11; G.p.moving = true; await __fr(3); });
      await shot(page, '08b-mug-boost-gatewarn-phone');
      await page.evaluate(async () => { const g = window.__game, m = g.G.mug; m.gt = .5; await __fr(3); });
      await shot(page, '08c-mug-gate-open-phone');
      await page.evaluate(() => { window.__game.G.state = 'play'; });
    }
    pushErr('gim-' + vp.name, P); await P.ctx.close();
  }

  // ── 6. 좀비 피하기 E ──
  console.log('\n=== E. 좀비 피하기 ===');
  for (const vp of VPS) {
    const P = await newPage(browser, vp); const { page } = P;
    await boot(page, OLD.t004);
    const LB = await page.evaluate(() => { const b = document.getElementById('tZombie'), r = b.getBoundingClientRect(), others = [...document.querySelectorAll('.lobby-btns .lbtn')].filter(x => x !== b && getComputedStyle(x).display !== 'none').map(x => x.getBoundingClientRect());
      const ov = others.filter(o => o.left < r.right && r.left < o.right && o.top < r.bottom && r.top < o.bottom).length;
      return { vis: getComputedStyle(b).display !== 'none' && r.width > 0, txt: b.textContent.replace(/\s+/g, ''), ov, inX: r.left >= 0 && r.right <= innerWidth, h: Math.round(r.height), sw: document.documentElement.scrollWidth <= innerWidth, scrollable: document.getElementById('title').scrollHeight }; });
    await shot(page, `09-lobby-zombie-${vp.name}`);
    ok(`[${vp.name}] E 로비 #tZombie "${LB.txt}" 보임·높이 ${LB.h}px·겹침 0·가로 넘침 0`, LB.vis && LB.txt === '🧟좀비피하기좀비경찰을피해!' && LB.ov === 0 && LB.inX && LB.sw && LB.h >= 44, LB);
    await page.click('#tZombie'); await sleep(150);
    const ZM = await page.evaluate(() => ({ title: document.getElementById('mtitle').textContent, rule: (document.querySelector('.zrule') || {}).textContent, btn: ['zb0', 'zb1', 'zb2'].map(i => { const b = document.getElementById(i); return b ? Math.round(b.getBoundingClientRect().height) : 0; }) }));
    await shot(page, `09b-zombie-menu-${vp.name}`);
    ok(`[${vp.name}] E showZombieMenu: 3버튼(${ZM.btn.join('/')}px ≥44) · 해요체 규칙 안내`, ZM.title === '🧟 좀비 피하기' && ZM.btn.every(h => h >= 44) && ZM.rule === '🧟 느린 좀비 경찰이 계속 쫓아와요! 👮 일반 경찰은 좀비를 보면 물려서 좀비가 돼요 — 경찰을 좀비 쪽으로 유인해요! ⏱ 목표 시간 동안 살아남으면 이겨요!', ZM);
    const ST = [];
    for (let k = 0; k < 3; k++) {
      if (k > 0) { await page.evaluate(() => { const g = window.__game; g.show('title'); g.showZombieMenu(); }); await sleep(100); }
      await page.click('#zb' + k); await sleep(120);
      ST.push(await page.evaluate(() => { const g = window.__game, G = g.G, d = g.pathTo ? null : null; const s = G.start, Z = G.zombie;
        const zd = G.cops.filter(c => c.zombie).map(c => Math.abs(c.x - s[0]) + Math.abs(c.y - s[1])), nd = G.cops.filter(c => !c.zombie).map(c => Math.abs(c.x - s[0]) + Math.abs(c.y - s[1]));
        return { z: G.cops.filter(c => c.zombie).length, n: G.cops.filter(c => !c.zombie).length, need: Z.need, minZ: Math.min(...zd), minN: Math.min(...nd), name: document.getElementById('lvname').textContent, hud: document.getElementById('hud').className, t: +Z.t.toFixed(2), inf: Z.infected, hp: G.hp, theme: G.L.theme, maze: G.maze, zf: G.L.zombie, hunt: G.hunt, ex: G.L.ex }; }));
    }
    ok(`[${vp.name}] E 각 미로 시작: 좀비 ${ST.map(s => s.z).join('/')}(5/6/8) · 일반 ${ST.map(s => s.n).join('/')}(2/3/4) · 목표 ${ST.map(s => s.need).join('/')}초 · 시작점에서 좀비 ≥${Math.min(...ST.map(s => s.minZ))}칸·경찰 ≥${Math.min(...ST.map(s => s.minN))}칸 · #lvname "${ST[1].name}"`, ST.map(s => s.z).join() === '5,6,8' && ST.map(s => s.n).join() === '2,3,4' && ST.map(s => s.need).join() === '45,60,75' && ST.every(s => s.minZ >= 4 && s.minN >= 4 && s.theme === 'maze' && s.maze && s.zf && !s.hunt && s.ex === -1 && s.hp === 3 && s.inf === 0) && ST[1].name === '🧟 좀비 피하기 · 보통 미로' && /maze/.test(ST[1].hud) && /zombie/.test(ST[1].hud), ST);
    // HUD
    await page.evaluate(() => window.__game.startZombie(1)); await sleep(700);
    const HUD = await page.evaluate(() => { const g = window.__game, d = id => getComputedStyle(document.getElementById(id)).display; g.updateHUD && 0; const r = { list: document.getElementById('mlist').textContent, mcount: document.getElementById('mcount').textContent, bar: document.getElementById('mbar').style.width, bright: d('bBright'), act: d('act'), items: d('items'), track: d('mtrack') };
      document.getElementById('bSave').click(); r.save = document.getElementById('toast').textContent; r.cur = g.SAVE.cur; return r; });
    await shot(page, `09c-zombie-start-hud-${vp.name}`);
    ok(`[${vp.name}] E HUD: "${HUD.list}" · 진행 바 · #bBright·#act 숨김 · #items 보임 · 💾 → "${HUD.save}" · SAVE.cur 안 건드림`, /⏱ 생존 00:0\d \/ 01:00/.test(HUD.list) && /🧟 좀비 6 · 👮 일반 3/.test(HUD.list) && /⭐ 점수 \d+/.test(HUD.list) && /❤️❤️❤️/.test(HUD.list) && HUD.bright === 'none' && HUD.act === 'none' && HUD.items !== 'none' && HUD.track !== 'none' && parseFloat(HUD.bar) > 0 && HUD.save === '좀비 피하기는 저장 없이 한 판씩 해요' && HUD.cur === null, HUD);
    const lay = await layoutCheck(page, GAME_IDS), hs = await noHScroll(page);
    ok(`[${vp.name}] E 좀비 화면 겹침·잘림·가로 스크롤 0`, lay.ov.length === 0 && lay.out.length === 0 && hs, lay);
    if (vp.name === 'phone') {
      const SPD = await page.evaluate(async () => {
        const g = window.__game; g.startZombie(2); await __fr(2); const G = g.G; G.safe = 99; const z = G.cops.find(c => c.zombie), s = G.start;
        // 속도: 같은 좀비를 updZombieCop(1/60) 120번 → 이동 거리
        G.state = 'paused'; let dist = 0, px = z.x, py = z.y; z.freeze = 0; z.rt = 0; for (let i = 0; i < 120; i++) { g.updZombieCop(z, 1 / 60); dist += Math.hypot(z.x - px, z.y - py); px = z.x; py = z.y; }
        const zs = +(dist / 2).toFixed(3);
        // 플레이어 속도
        __tp(['r']) || __tp(['d']); const p = G.p, x0 = p.fx, y0 = p.fy; G.state = 'play'; g.input.dir = __tp(['r']) ? 'r' : 'd'; const x1 = G.p.fx, y1 = G.p.fy; g.update(.1); const ps = +(Math.hypot(G.p.fx - x1, G.p.fy - y1) / .1).toFixed(2); g.input.dir = null;
        // 추격: 3초 동안 평균 거리 감소
        __put(s[0], s[1]); const avg = () => { const zz = G.cops.filter(c => c.zombie); return zz.reduce((a, c) => a + (g.pathTo(Math.round(c.x), Math.round(c.y), s[0], s[1], (x, y) => g.canWalk(x, y) || 1) || []).length, 0) / zz.length; };
        const bfsd = c => { const pa = g.pathTo(c.tx, c.ty, G.p.tx, G.p.ty, (x, y) => { const t = G.t[y][x]; return t !== '#'; }); return pa ? pa.length : 999; };
        const zs0 = G.cops.filter(c => c.zombie), d0 = zs0.map(bfsd); await __ms(3000); G.safe = 99; const d1 = zs0.map(bfsd);
        return { zs, ps, d0, d1, closer: d1.filter((v, i) => v < d0[i]).length, Z: zs0.length, conf: g.ZOMBIE.speed };
      });
      ok(`E 속도 실측: 좀비 ${SPD.zs}칸/초(≈0.9) · 플레이어 ${SPD.ps}칸/초(3.8) · 3초 동안 좀비 ${SPD.closer}/${SPD.Z}마리가 플레이어 쪽으로 거리 감소`, Math.abs(SPD.zs - .9) < .03 && Math.abs(SPD.ps - 3.8) < .05 && SPD.closer >= Math.ceil(SPD.Z * .7), SPD);
      const INF = await page.evaluate(async () => {
        const g = window.__game; g.startZombie(1); await __fr(2); const G = g.G, Z = G.zombie, r = {}; G.state = 'paused'; G.safe = 99;
        const n = G.cops.find(c => !c.zombie), z = G.cops.find(c => c.zombie), z0 = G.cops.filter(c => c.zombie).length, max = G.cops.length;
        z.x = n.x + .5; z.y = n.y; z.tx = Math.round(z.x); g.update && 0; g.G.state = 'play';
        const zt = window.__game; // zombieTick은 update 안에서
        G.state = 'play'; g.update(1 / 60); G.state = 'paused';
        r.n = { zombie: n.zombie, kind: n.kind, bub: n.bub && n.bub.txt, freeze: n.freeze }; r.toast = document.getElementById('toast').textContent; r.parts = G.parts.filter(q => ['💚', '✨', '🧟'].includes(q.txt)).length;
        r.infected = Z.infected; r.count = [z0, G.cops.filter(c => c.zombie).length]; G.state = 'play'; g.update(1 / 60); g.update(1 / 60); G.state = 'paused'; r.infected2 = Z.infected; r.total = [max, G.cops.length];
        // 이후 속도 0.9
        n.path = []; n.rt = 0; let dist = 0, px = n.x, py = n.y; for (let i = 0; i < 60; i++) { g.updZombieCop(n, 1 / 60); dist += Math.hypot(n.x - px, n.y - py); px = n.x; py = n.y; } r.nSpeed = +dist.toFixed(3);
        r.hud = document.getElementById('mlist').textContent;
        return r;
      });
      ok(`E 감염: 일반 경찰+좀비 충돌 → zombie=true·말풍선 ${INF.n.bub}·파티클 ${INF.parts}·토스트 "${INF.toast}"·infected ${INF.infected}·좀비 수 ${INF.count.join('→')} · 중복 감염 0(${INF.infected2}) · 상한 ${INF.total.join('=')} · 이후 속도 ${INF.nSpeed}`, INF.n.zombie && INF.n.kind === 'zombie' && INF.n.bub === '😱' && INF.n.freeze === 0 && INF.parts >= 3 && INF.toast === '앗! 좀비가 됐다! 🧟' && INF.infected === 1 && INF.count[1] === INF.count[0] + 1 && INF.infected2 === 1 && INF.total[0] === INF.total[1] && Math.abs(INF.nSpeed - .9) < .03, INF);
      // 실제 프레임 유인 감염: 일직선 4칸 복도 [경찰 · · 좀비(멈춤) · 나]
      const LURE = await page.evaluate(async () => {
        const g = window.__game; let tries = 0, r = null;
        while (tries++ < 8 && !r) { g.startZombie(1); await __fr(2); const G = g.G; let spot = null;
          for (let y = 1; y < G.h - 1 && !spot; y++) for (let x = 1; x < G.w - 5 && !spot; x++) { let okk = true; for (let k = 0; k < 5; k++) if (G.t[y][x + k] !== '.') okk = false; if (okk) spot = [x, y]; }
          if (!spot) continue; const [x, y] = spot, cop = G.cops.find(c => !c.zombie), zs = G.cops.filter(c => c.zombie);
          for (const c of G.cops) if (c !== cop) { c.freeze = 99; } /* 다른 경찰·좀비는 잠깐 멈춤 */
          for (const c of G.cops.filter(c => !c.zombie && c !== cop)) { c.x = c.tx = 1; c.y = c.ty = 1; c.path = []; c.state = 'search'; c.wait = 99; }
          const z = zs[0]; z.x = z.tx = x + 3; z.y = z.ty = y; z.path = []; z.freeze = 99;
          for (const o of zs.slice(1)) { o.x = o.tx = G.w - 2; o.y = o.ty = G.h - 2; }
          cop.x = cop.tx = x; cop.y = cop.ty = y; cop.path = []; cop.state = 'roam'; cop.ang = cop.tang = 0; cop.freeze = 0; cop.slip = 0;
          __put(x + 4, y); G.safe = 0; G.hurt = 99; const inf0 = G.zombie.infected; let n = 0;
          while (!cop.zombie && n++ < 240) { await __fr(1); G.hurt = 99; }
          await __fr(2);
          r = { spot, infected: G.zombie.infected - inf0, copZombie: cop.zombie, frames: n, sawPlayer: cop.was || cop.zombie };
        }
        return r;
      });
      await shot(page, '10-zombie-infect-moment-phone');
      ok(`E 유인 감염(실제 프레임): 경찰이 나를 보고 쫓아오다 복도의 좀비와 부딪혀 좀비가 됨(${LURE && LURE.frames}프레임)`, LURE && LURE.copZombie && LURE.infected >= 1, LURE);
      const BITE = await page.evaluate(async () => {
        const g = window.__game; g.startZombie(0); await __fr(2); const G = g.G, Z = G.zombie, r = {}; G.state = 'paused'; G.safe = 0; G.hurt = 0;
        const zs = G.cops.filter(c => c.zombie), z = zs[0], z2 = zs[1]; z.x = G.p.fx + .3; z.y = G.p.fy; z.freeze = 0; z.tx = Math.round(z.x); z.ty = Math.round(z.y);
        g.updZombieCop(z, 1 / 60); r.b1 = { hp: G.hp, safe: +G.safe.toFixed(2), freeze: +z.freeze.toFixed(2), hits: Z.hits, toast: document.getElementById('toast').textContent };
        z2.x = G.p.fx; z2.y = G.p.fy + .2; z2.freeze = 0; g.updZombieCop(z2, 1 / 60); r.b2 = { hp: G.hp, hits: Z.hits };
        G.safe = 0; g.updZombieCop(z2, 1 / 60); r.b3 = { hp: G.hp, hits: Z.hits };
        G.safe = 0; G.hurt = 0; g.hit(); r.bullet = { hp: G.hp, state: G.state };
        await __ms(200); r.modal = { title: document.getElementById('mtitle').textContent, hint: document.getElementById('mhint').textContent, btns: [...document.querySelectorAll('#mbody .row button')].map(b => b.textContent) };
        return r;
      });
      await shot(page, '10b-zombie-dead-modal-phone');
      ok(`E 좀비 접촉 → 하트 ${BITE.b1.hp}·G.safe ${BITE.b1.safe}·좀비 freeze ${BITE.b1.freeze}·"${BITE.b1.toast}" · 무적 중 접촉 무시 · 무적 끝나면 재접촉 −1 · 일반 경찰 총알 hit() −1 → 하트 0 → 실패 모달 [${BITE.modal.btns.join(', ')}]`, BITE.b1.hp === 2 && BITE.b1.safe === 2 && BITE.b1.freeze === 2 && BITE.b1.hits === 1 && BITE.b1.toast === '😱 물렸다! 빨리 도망가!' && BITE.b2.hp === 2 && BITE.b2.hits === 1 && BITE.b3.hp === 1 && BITE.b3.hits === 2 && BITE.bullet.hp === 0 && BITE.bullet.state === 'dead' && BITE.modal.title === '💥 쓰러졌다!' && BITE.modal.btns.join() === '🔁 한 번 더,🏠 홈', BITE);
      await page.evaluate(() => { [...document.querySelectorAll('#mbody .row button')].find(b => b.textContent === '🔁 한 번 더').click(); });
      const RE1 = await page.evaluate(() => { const G = window.__game.G; return { hp: G.hp, t: G.zombie.t, inf: G.zombie.infected, z: G.cops.filter(c => c.zombie).length, k: G.zombie.diff, state: G.state, buf: window.__game.input.buf, dir: window.__game.input.dir }; });
      ok('E 실패 → 🔁 한 번 더 → 같은 미로 새 판(하트 3·타이머 0·감염 0·좀비 5)', RE1.hp === 3 && RE1.t < .5 && RE1.inf === 0 && RE1.z === 5 && RE1.k === 0 && RE1.state === 'play', RE1);
      const WIN = await page.evaluate(async () => {
        const g = window.__game, c0 = g.SAVE.coins; g.startZombie(0, { need: 1.5 }); await __fr(2); const G = g.G; G.cops.forEach(c => c.freeze = 99); G.safe = 99;
        G.zombie.infected = 2; let n = 0; while (G.state === 'play' && n++ < 200) await __fr(1);
        const r = { state: G.state, coins: g.SAVE.coins - c0, best: g.SAVE.ext.zombie.best.slice(), plays: g.SAVE.ext.zombie.plays, fc: g.SAVE.fc.zombie, ls: JSON.parse(localStorage.getItem('policeThiefEscape_v2')).ext.zombie };
        await __ms(1400); r.modal = { title: document.getElementById('mtitle').textContent, hint: document.getElementById('mhint').textContent, stars: (document.querySelector('#mbody .stars') || {}).textContent, coin: (document.querySelector('#mbody .coinwin') || {}).textContent, btns: [...document.querySelectorAll('#mbody .row button')].map(b => b.textContent) };
        return r;
      });
      await shot(page, '10c-zombie-win-modal-phone');
      ok(`E need 도달 → zombieWin · 별 3 · 코인 +${WIN.coins}(80+첫 50) · ext.zombie ${JSON.stringify(WIN.ls)} · fc.zombie · 모달 "${WIN.modal.title}" / "${WIN.modal.hint}"`, WIN.state === 'win' && WIN.coins === 130 && WIN.best[0] === 3 && WIN.plays === 1 && WIN.fc && WIN.fc[0] === true && WIN.ls.plays === 1 && WIN.modal.title === '🧟 좀비를 따돌렸다!' && /걸린 시간 \d+초 · 감염된 경찰 \d+명 · 점수 \d+/.test(WIN.modal.hint) && /🪙 \+130/.test(WIN.modal.coin) && WIN.modal.btns.join() === '🔁 한 번 더,🏠 홈', WIN);
      await page.evaluate(() => { [...document.querySelectorAll('#mbody .row button')].find(b => b.textContent === '🔁 한 번 더').click(); });
      const RE2 = await page.evaluate(() => { const G = window.__game.G; return { hp: G.hp, t: G.zombie.t, inf: G.zombie.infected, z: G.cops.filter(c => c.zombie).length, n: G.cops.filter(c => !c.zombie).length, parts: G.parts.length, safe: G.safe, hurt: G.hurt, need: G.zombie.need }; });
      ok('E 승리 → 🔁 한 번 더 → 초기화(좀비 5·일반 2·감염 0·타이머 0·하트 3·목표 45초)', RE2.hp === 3 && RE2.t < .5 && RE2.inf === 0 && RE2.z === 5 && RE2.n === 2 && RE2.need === 45 && RE2.hurt <= 0, RE2);
      // 도구 사용(바나나·도넛 허용), 미니맵 색
      const TOOL = await page.evaluate(async () => {
        const g = window.__game; g.SAVE.inv.banana = 2; g.SAVE.inv.donut = 1; g.startZombie(1); await __fr(2); const G = g.G; const r = { banana: g.useItem('banana'), b: !!G.banana };
        const z = G.cops.find(c => c.zombie); z.x = z.tx = G.banana.x + 1; z.y = z.ty = G.banana.y; z.path = [[G.banana.x, G.banana.y]]; z.freeze = 0; z.rt = 9; const dd = g.canWalk(G.banana.x + 1, G.banana.y);
        G.state = 'paused'; for (let i = 0; i < 90; i++) { z.rt = 9; g.updZombieCop(z, 1 / 60); } r.slip = z.slip > 0; r.walk = dd;
        return r;
      });
      ok(`E 도구: 바나나 설치 가능(${TOOL.banana}) · 좀비가 밟으면 꽈당(slip ${TOOL.slip})`, TOOL.banana === true && TOOL.b && (TOOL.slip || !TOOL.walk), TOOL);
      // 성능: 좀비 12 + 일반 4 + 총알
      const PERF = await page.evaluate(async () => {
        const g = window.__game; g.startZombie(2); await __fr(2); const G = g.G, z0 = G.cops.find(c => c.zombie);
        while (G.cops.filter(c => c.zombie).length < 12) { const c = Object.assign({}, z0, { path: [], id: 'zx' + G.cops.length, bub: null }); let x, y; do { x = 1 + (Math.random() * (G.w - 2) | 0); y = 1 + (Math.random() * (G.h - 2) | 0); } while (G.t[y][x] !== '.'); c.x = c.tx = x; c.y = c.ty = y; G.cops.push(c); }
        G.safe = 1e9; for (let i = 0; i < 6; i++) G.bullets.push({ x: 3, y: 3, vx: 0, vy: 0, life: 1e9 });
        const counts = { z: G.cops.filter(c => c.zombie).length, n: G.cops.filter(c => !c.zombie).length, b: G.bullets.length };
        G.state = 'paused'; let t0 = performance.now(); const N = 300; for (let i = 0; i < N; i++) { G.state = 'play'; g.update(1 / 60); G.state = 'paused'; g.draw(performance.now() / 1000); } const js = (performance.now() - t0) / N;
        G.state = 'play'; const iv = []; let last = performance.now(); await new Promise(res => { let k = 0; const f = () => { const now = performance.now(); iv.push(now - last); last = now; if (++k < 150) requestAnimationFrame(f); else res(); }; requestAnimationFrame(f); });
        iv.sort((a, b) => a - b); return { counts, js: +js.toFixed(2), med: +iv[iv.length >> 1].toFixed(2), p95: +iv[Math.floor(iv.length * .95)].toFixed(2) };
      });
      report.data.perf = PERF;
      ok(`E 성능: 좀비 ${PERF.counts.z} + 일반 ${PERF.counts.n} + 총알 ${PERF.counts.b} · update+draw 평균 ${PERF.js}ms(≤4) · rAF 간격 중앙값 ${PERF.med}ms(≤20)`, PERF.counts.z === 12 && PERF.counts.n === 4 && PERF.js <= 4 && PERF.med <= 20, PERF);
    }
    pushErr('zombie-' + vp.name, P); await P.ctx.close();
  }

  // ── 7. 회귀 ──
  console.log('\n=== 회귀 ===');
  for (const vp of VPS) {
    const P = await newPage(browser, vp); const { page } = P;
    await boot(page, OLD.t003);
    const R = await page.evaluate(async () => {
      const g = window.__game, r = {};
      // 1·18단계 클리어
      const c0 = g.SAVE.coins; g.startLevel(0); g.closeModal(true); await __fr(2); g.win(); r.l1 = { state: g.G.state, star: g.SAVE.stars[0] }; await __ms(1300); g.closeModal(true);
      g.startLevel(17); g.closeModal(true); await __fr(2); g.win(); r.l18 = { state: g.G.state, star: g.SAVE.stars[17], finale: !!document.getElementById('finale') }; await __ms(1300); r.l18.finale2 = !!document.getElementById('finale'); g.closeModal(true);
      // 바나나 미끄러짐
      g.SAVE.inv.banana = 1; g.startLevel(2); g.closeModal(true); await __fr(2); const G = g.G, c = G.cops[0]; __put(c.tx, c.ty); r.ban = g.useItem('banana'); c.x = c.tx; c.y = c.ty; c.path = []; G.banana = { x: c.tx + 0, y: c.ty, t0: 0 };
      c.tx = c.tx; const n = [[1, 0], [-1, 0], [0, 1], [0, -1]].find(([dx, dy]) => g.copPass(c.tx + dx, c.ty + dy)); c.x = c.tx = c.tx + n[0]; c.y = c.ty = c.ty + n[1]; c.path = [[G.banana.x, G.banana.y]]; c.state = 'walk'; G.safe = 99;
      for (let i = 0; i < 60 && !(c.slip > 0); i++) g.update(1 / 60); r.slip = c.slip > 0;
      // 표정·BGM·스티커북·상점·스킨·이어하기
      r.bgm = g.BGM.enabled; g.cBub(c, '😠'); r.bub = !!c.bub;
      g.show('title'); g.openStickerBook(); r.stk = document.querySelectorAll('.sk').length; g.closeModal(true);
      g.SAVE.coins = 1000; g.buyTool('cloak'); r.cloak = g.SAVE.inv.cloak; g.buySkin('police', 'cyber'); r.skin = g.SAVE.skin.police;
      g.startLevel(1); g.closeModal(true); await __fr(2); document.getElementById('bSave').click(); r.cur = !!g.SAVE.cur; g.show('title'); r.cont = getComputedStyle(document.getElementById('tCont')).display !== 'none';
      document.getElementById('tCont').click(); r.contLv = g.G && g.G.lv;
      r.install = !!document.getElementById('pwaInstallBtn');
      r.tools = Object.keys(g.ITEMS).join(); r.mugMapRows = g.MUGUNGHWA.map.length;
      return r;
    });
    ok(`[${vp.name}] 회귀: 1·18단계 클리어(별 ${R.l1.star}/${R.l18.star}, 🏆 연출) · 바나나 미끄러짐 · 표정·BGM · 스티커북 24 · 상점 도구·스킨 · 💾 저장·⏩ 이어하기 · 📲 앱 설치 버튼 · 도구 5종`, R.l1.state === 'win' && R.l1.star === 3 && R.l18.state === 'win' && R.l18.finale2 && R.slip && R.bgm && R.bub && R.stk === 24 && R.cloak === 2 && R.skin === 'cyber' && R.cur && R.cont && R.contLv === 1 && R.install && R.tools === 'cloak,donut,shoes,box,banana', R);
    // 일반 단계(도구 줄 + 하기) 스크린샷
    await page.evaluate(() => { const g = window.__game; g.SAVE.inv.banana = 1; g.SAVE.inv.donut = 1; g.startLevel(2); g.closeModal(true); }); await sleep(300);
    await shot(page, `11-level-items-act-${vp.name}`);
    const lay = await layoutCheck(page, GAME_IDS);
    ok(`[${vp.name}] 회귀: 일반 단계 방향키·도구 줄·하기 겹침/잘림 0`, lay.ov.length === 0 && lay.out.length === 0, lay);
    pushErr('reg-' + vp.name, P); await P.ctx.close();
  }

  // ── 8. 서비스워커 오프라인 v2-8 ──
  console.log('\n=== 서비스워커 v2-8 ===');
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
  for (const vp of VPS) {
    const P = await swBoot(vp, true);
    ok(`SW [${vp.name}]: 옛 ${OLD_CACHE} 캐시 → 설치·activate 뒤 [${P.info.keys}] · 프리캐시 7항목`, P.info.active && P.info.ctrl && P.info.keys.length === 1 && P.info.keys[0] === CACHE && PRE.every(u => P.info.entries.includes(u)), P.info);
    const nav = await offNav(P, URL0); await sleep(400); await P.page.evaluate(HELP_SRC);
    const st = await P.page.evaluate(async () => { const g = window.__game; if (!g) return { game: false }; g.startZombie(0); await __fr(3); const c = __bc('dU'), b = document.getElementById('dU'); __pe(b, 'pointerdown', c.x, c.y, 1); const d = g.input.dir; __pe(b, 'pointerup', c.x, c.y, 1); return { game: true, levels: g.LEVELS.length, d, z: g.G.cops.filter(c => c.zombie).length }; });
    await shot(P.page, `12-offline-v2-8-${vp.name}`);
    ok(`SW S1 [${vp.name}]: 오프라인 루트 → 200 text/html · 앱 화면 · 좀비 피하기+방향키 동작 · 에러 0`, nav.status === 200 && /text\/html/.test(nav.ctype) && st.game && st.levels === 18 && st.d === 'u' && st.z === 5 && P.errs.page.length === 0, { nav, st });
    pushErr('sw-S1-' + vp.name, P); await P.ctx.close();
  }
  {
    const P = await swBoot(VPS[0]);
    const nav = await offNav(P, URL0 + '?test=1'); await sleep(300);
    const st = await P.page.evaluate(() => ({ game: !!window.__game }));
    ok('SW S2: 오프라인 ?test=1 → 앱 화면', nav.status === 200 && /text\/html/.test(nav.ctype) && st.game, { nav, st });
    pushErr('sw-S2', P); await P.ctx.close();
  }
  {
    const P = await swBoot(VPS[0]);
    await P.page.evaluate(async () => { for (const k of await caches.keys()) { const c = await caches.open(k); for (const r of await c.keys()) await c.delete(r); } });
    const nav = await offNav(P, URL0); await sleep(300);
    const card = await P.page.evaluate(() => { const b = document.getElementById('retry'); return { h1: (document.querySelector('h1') || {}).textContent, btn: b && b.textContent }; });
    await shot(P.page, '12b-sw-S3b-offline-card');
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
