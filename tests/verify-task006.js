// TASK 006 검증: 🎨 도트 세부화(24×28 캐릭터·32×32 타일·무궁화 인형) + 🧩 꾸미기(프리셋 23·파츠 112) + 🏷️ 버전 배지 v2-9 + 🧟 좀비 스폰 밸런스 + SW v2-9
// 사용: node tests/verify-task006.js <스크린샷 폴더(저장소 밖 권장)>
let chromium;
try { ({ chromium } = require('playwright')); } catch (e) { ({ chromium } = require(require('path').resolve(__dirname, '../../_qa/node_modules/playwright'))); }
const http = require('http'), fs = require('fs'), path = require('path'), { execSync } = require('child_process');
const ROOT = path.resolve(__dirname, '..');
const OUT = path.resolve(process.argv[2] || path.join(ROOT, '..', '_qa', 'shots', 'pte-task006'));
const BASE = '/Police-Thief-Escape/', PORT = 8772, CACHE = 'police-thief-v2-9', OLD_CACHE = 'police-thief-v2-8', BASE_COMMIT = '6299d6c';
fs.mkdirSync(OUT, { recursive: true });
/* 변경 전(v2-8) 비교용: 기준 커밋 파일을 저장소 밖 폴더에 풀어 /v28/ 아래로 서빙 */
const V28 = path.join(OUT, '_v28');
fs.mkdirSync(V28, { recursive: true });
for (const f of ['index.html', 'manifest.webmanifest', 'lobby-hero.jpg', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'])
  fs.writeFileSync(path.join(V28, f), execSync(`git show ${BASE_COMMIT}:${f}`, { cwd: ROOT, maxBuffer: 1 << 27 }));
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.png': 'image/png', '.jpg': 'image/jpeg', '.webmanifest': 'application/manifest+json' };
let serverUp = true;
const srv = http.createServer((req, res) => {
  if (!serverUp) { req.socket.destroy(); return; }
  let u = decodeURIComponent(req.url.split('?')[0]), dir = ROOT;
  if (u.startsWith('/v28' + BASE)) { dir = V28; u = u.slice(4); }
  if (!u.startsWith(BASE)) { res.writeHead(404); return res.end(); }
  u = u.slice(BASE.length) || 'index.html';
  if (dir === V28 && u === 'sw.js') { res.writeHead(404); return res.end(); }
  fs.readFile(path.join(dir, u), (e, d) => {
    if (e) { res.writeHead(404, { 'Content-Type': 'text/plain' }); return res.end('nf'); }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(u)] || 'application/octet-stream', 'Cache-Control': 'no-cache' }); res.end(d);
  });
}).listen(PORT);
const URL0 = `http://localhost:${PORT}${BASE}`, URL28 = `http://localhost:${PORT}/v28${BASE}`;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const report = { pass: [], fail: [], data: {} };
const ok = (name, cond, info) => { (cond ? report.pass : report.fail).push(name + (info !== undefined ? ' :: ' + JSON.stringify(info) : '')); console.log((cond ? '  ✅ ' : '  ❌ ') + name + (info !== undefined ? '  ' + JSON.stringify(info).slice(0, 700) : '')); };
const VPS = [{ name: 'phone', w: 390, h: 844, mobile: true }, { name: 'tab1024', w: 1024, h: 768, mobile: false }];
const errTotals = {}, extReq = [];
const FIELDS = ['unlocked', 'stars', 'snd', 'cur', 'coins', 'inv', 'skins', 'skin', 'hunt', 'maze', 'fc', 'hint'];
const base12 = { unlocked: 4, stars: [3, 2, 1, 0], snd: true, cur: null, coins: 900, inv: { cloak: 1, donut: 2, shoes: 0, box: 1, banana: 1 }, skins: { thief: ['classic', 'ninja'], police: ['classic', 'cyber'] }, skin: { thief: 'ninja', police: 'cyber' }, hunt: [1], maze: [], fc: { lv: { 0: true }, maze: {}, hunt: { 0: true } }, hint: true };
const OLD = {
  t003: Object.assign({}, base12, { ext: { v: 1, stk: { p_first: 1 }, cnt: { gems: 3 }, mg: { best: 2, plays: 4 }, opt: { bgm: true } } }),
  t004: Object.assign({}, base12, { ext: { v: 1, stk: { p_first: 1 }, cnt: { gems: 3 }, mg: { best: 2, plays: 4 }, opt: { bgm: true, pad: 'dpad' } } }),
  stick: Object.assign({}, base12, { ext: { v: 1, stk: { p_first: 1 }, cnt: { gems: 3 }, mg: { best: 2, plays: 4, diff: 'hard' }, opt: { bgm: false, pad: 'stick', joySens: 'high' }, zombie: { best: [1, 0, 2], plays: 3 } } }),
};
async function newPage(browser, vp, opts = {}) {
  const ctx = await browser.newContext({ viewport: { width: vp.w, height: vp.h }, isMobile: vp.mobile, hasTouch: vp.mobile, deviceScaleFactor: 1, serviceWorkers: opts.sw ? 'allow' : 'block' });
  const page = await ctx.newPage();
  const errs = { console: [], page: [] };
  page.on('console', m => { if (m.type() === 'error') errs.console.push(m.text()); });
  page.on('pageerror', e => errs.page.push(String(e)));
  page.on('request', r => { const h = new URL(r.url()).hostname; if (!/^(localhost|127\.0\.0\.1)$/.test(h) && !/^data:|^blob:/.test(r.url())) extReq.push(r.url()); });
  return { ctx, page, errs };
}
async function boot(page, save, url) {
  await page.goto(url || URL0, { waitUntil: 'load' });
  await page.evaluate(s => { localStorage.clear(); if (s) localStorage.setItem('policeThiefEscape_v2', JSON.stringify(s)); }, save || null);
  await page.reload({ waitUntil: 'load' });
  await page.waitForFunction(() => window.__game);
  await page.evaluate(HELP_SRC);
  await sleep(150);
}
const shot = (page, name) => page.screenshot({ path: path.join(OUT, name + '.png') });
const noHScroll = page => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
const pushErr = (name, P) => { errTotals[name] = { console: P.errs.console.length, page: P.errs.page.length, list: P.errs.console.concat(P.errs.page).slice(0, 5) }; };
const GAME_IDS = ['dU', 'dL', 'dR', 'dD', 'items', 'act', 'mis', 'tb', 'lvname', 'coinHud', 'hp', 'mugLook', 'bBright', 'pad', 'right'];
const HELP_SRC = `window.__fr=n=>new Promise(res=>{let k=0;const f=()=>++k>=n?res():requestAnimationFrame(f);requestAnimationFrame(f);});
window.__vis=e=>{if(!e)return null;const cs=getComputedStyle(e);if(cs.display==='none'||cs.visibility==='hidden')return null;let p=e;while(p&&p!==document.body){if(getComputedStyle(p).display==='none')return null;p=p.parentElement;}const b=e.getBoundingClientRect();return b.width&&b.height?b:null;};
window.__inter=(a,b)=>a&&b&&a.left<b.right-.5&&b.left<a.right-.5&&a.top<b.bottom-.5&&b.top<a.bottom-.5;
window.__hist=c=>{const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data,set=new Set();let light=0,dark=0,ol=0;for(let i=0;i<d.length;i+=4){if(d[i+3]<128)continue;const k=(d[i]<<16)|(d[i+1]<<8)|d[i+2];set.add(k);const L=(.3*d[i]+.59*d[i+1]+.11*d[i+2])/255;if(L>.8)light++;if(L<.25)dark++;if(d[i]===0x1d&&d[i+1]===0x2a&&d[i+2]===0x44)ol++;}return{n:set.size,light,dark,ol,cols:[...set]};};
window.__hasCol=(c,hex)=>{const v=parseInt(hex.slice(1),16),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;for(let i=0;i<d.length;i+=4)if(d[i+3]>=128&&((d[i]<<16)|(d[i+1]<<8)|d[i+2])===v)return true;return false;};`;
/* 소스에서 이름으로 블록(함수/상수) 꺼내기 — 같은 규칙으로 기준·현재를 비교 */
function block(src, head) {
  const i = src.indexOf(head); if (i < 0) return null;
  let j = src.indexOf('{', i), d = 0, k = j;
  for (; k < src.length; k++) { const c = src[k]; if (c === '{') d++; else if (c === '}') { d--; if (!d) break; } }
  return src.slice(i, k + 1);
}

(async () => {
  const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const src = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const baseSrc = execSync(`git show ${BASE_COMMIT}:index.html`, { cwd: ROOT, maxBuffer: 1 << 26 }).toString();

  // ── 0. 정적 검사 ──
  console.log('\n=== 0. 정적 검사 ===');
  {
    const scripts = [...src.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
    let synErr = null; scripts.forEach((s, i) => { try { new Function(s); } catch (e) { synErr = i + ':' + e.message; } });
    ok('정적: 인라인 스크립트 구문 오류 0', !synErr && scripts.length === 3, { synErr, n: scripts.length });
    const blk = s => { const a = s.indexOf('/*LEVELS*/'), b = s.indexOf('/*END*/'); return a >= 0 && b > a ? s.slice(a, b) : null; };
    ok(`정적: /*LEVELS*/~/*END*/ 18단계 데이터가 ${BASE_COMMIT}과 한 글자도 같음`, blk(baseSrc) && blk(baseSrc) === blk(src), { len: (blk(src) || '').length });
    ok('정적: SKIN_DEFS 객체 원문(id·이름·가격·설명·aura·fxName) 동일', block(src, 'const SKIN_DEFS={') === block(baseSrc, 'const SKIN_DEFS={'));
    const fnSame = ['function pickStep(', 'function stepPlayer(', 'function whistle(', 'function actPress(', 'function setDir(', 'function setActFace(', 'function clearPad(', 'function canWalk(', 'function copPass(', 'function opaque(', 'function bfs(', 'function mugBlock(', 'function mugSpeedMul(', 'function mugCatch(', 'function mugTick(', 'function mugGimTick(', 'function zombieInfect(', 'function zombieBite(', 'function updZombieCop(', 'function zombieTick(', 'function zombieWin(', 'function zMove(', 'function drawMini(', 'function useItem(', 'function hit(',
      'const DPAD=', 'const PAD=', 'const JOY_SENS=', 'const MUG=', 'const MUG_PATTERNS=', 'const MUG_GIMMICK=', 'const MAZES=', 'const ZOMBIE=', 'const KEYMAP=', 'const ITEMS=', 'const TASKS=', 'const MUGUNGHWA='];
    const diff = fnSame.filter(h => { const a = block(src, h), b = block(baseSrc, h); return !a || !b || a !== b; });
    ok(`정적: 이동·판정·규칙 원문 ${fnSame.length}개(pickStep·stepPlayer·whistle·actPress·setDir·DPAD·PAD·JOY_SENS·MUG*·ZOMBIE·MAZES…) ${BASE_COMMIT}과 동일`, diff.length === 0, { diff });
    const sw = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8'), baseSw = execSync(`git show ${BASE_COMMIT}:sw.js`, { cwd: ROOT }).toString();
    const swLines = sw.split('\n'), bLines = baseSw.split('\n'), changed = swLines.map((l, i) => l !== bLines[i] ? i + 1 : 0).filter(Boolean);
    const code = sw.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
    ok(`정적: sw.js CACHE_NAME ${CACHE} · cache.addAll 미사용 · 바뀐 줄은 CACHE_NAME 한 줄`, new RegExp(`CACHE_NAME = '${CACHE}'`).test(sw) && !/\.addAll\s*\(/.test(code) && changed.length === 1 && /CACHE_NAME/.test(swLines[changed[0] - 1]) && swLines.length === bLines.length, { changed });
    ok('정적: index.html APP_VER=\'v2-9\'가 CACHE_NAME 꼬리와 일치', /const APP_VER='v2-9'/.test(src) && CACHE.endsWith('v2-9'));
    ok('정적: tests/verify-task001~005.js · check-maps.js 수정 없음', execSync(`git diff --name-only ${BASE_COMMIT} -- tests/verify-task001.js tests/verify-task002.js tests/verify-task003.js tests/verify-task004.js tests/verify-task005.js tests/check-maps.js`, { cwd: ROOT }).toString().trim() === '');
    const changedFiles = execSync(`git diff --name-only ${BASE_COMMIT}`, { cwd: ROOT }).toString() + execSync('git status --porcelain', { cwd: ROOT }).toString();
    ok('정적: 새 이미지 파일 0 (png/jpg/gif/webp/svg 추가·변경 없음)', !/\.(png|jpe?g|gif|webp|svg)\b/i.test(changedFiles), { changedFiles: changedFiles.split('\n').filter(Boolean) });
    const extUrls = (src.match(/(?:src|href)\s*=\s*["']https?:\/\/[^"']+/g) || []).concat(src.match(/fetch\(\s*['"]https?:/g) || []).concat(src.match(/@import|fonts\.googleapis|cdn\./g) || []);
    ok('정적: 외부 CDN·폰트·스크립트 참조 0', extUrls.length === 0, extUrls);
    const maps = execSync('node tests/check-maps.js', { cwd: ROOT }).toString();
    ok('정적: node tests/check-maps.js → ALL MAPS OK (18)', /ALL MAPS OK \(18\)/.test(maps), maps.trim().split('\n').slice(-1));
  }

  // ── 1. 화면별(폰·태블릿) 기본·도트·꾸미기·배지 ──
  for (const vp of VPS) {
    console.log(`\n=== 1. [${vp.name}] ${vp.w}×${vp.h} ===`);
    const P = await newPage(browser, vp); const { page } = P;
    await boot(page, null);
    const T = vp.name;
    // 1-1 기준선·공개 이름
    const names = await page.evaluate(() => {
      const g = window.__game;
      const OLDN = ['G', 'SAVE', 'startHunt', 'startMaze', 'startLevel', 'genMaze', 'MAZES', 'copPass', 'pathTo', 'canWalk', 'cam', 'TS', 'update', 'LEVELS', 'SKIN_DEFS', 'SPR', 'framesFor', 'openShop', 'renderShop', 'buyTool', 'buySkin', 'updateLobby', 'awardCoins', 'useItem', 'whistle', 'win', 'huntWin', 'show', 'showHuntMenu', 'showMazeMenu', 'openModal', 'closeModal', 'screen', 'ITEMS', 'TASKS', 'input', 'STAT', 'skinOf', 'checkAll', 'arrive', 'loadSave', 'writeSave', 'draw', 'COIN_BY_STAR', 'FIRST_BONUS', 'finaleFX', 'STICKERS', 'grantSticker', 'openStickerBook', 'MUGUNGHWA', 'startMugunghwa', 'BGM', 'exportSave', 'importSave', 'actPress', 'setActFace', 'clearPad', 'PAD', 'openPlayground', 'openBackup', 'showHelp', 'mugPress', 'MUG', 'DEAD_MSG', 'SLIP_TIME', 'stkCount', 'toggleSnd', 'updCop', 'bubTick', 'cBub', 'mugTick', 'retroN', 'DPAD', 'setPadMode', 'getPadMode', 'applyPadMode', 'JOY_SENS', 'getJoySens', 'setJoySens', 'startZombie', 'showZombieMenu', 'ZOMBIE', 'zombieWin', 'zombieInfect', 'updZombieCop', 'MUG_PATTERNS', 'MUG_GIMMICK', 'MUG_W', 'mugSpeedMul', 'mugBlock', 'mugGateOpen', 'mugGo', 'mugCatch', 'mugLayout', 'dpadRelease', 'stepPlayer', 'pickStep', 'setDir', 'keyDir', 'hit', 'die'];
      const NEWN = ['APP_VER', 'PART_SLOTS', 'PARTS', 'LOOK_CATS', 'LOOK_CAT_LABEL', 'LOOK_PRESETS', 'LOOK_LEGACY', 'getLook', 'setLookPreset', 'setLookPart', 'randomLook', 'clearLook', 'lookFrames', 'activeFrames', 'openLook', 'closeLook'];
      return { missOld: OLDN.filter(n => !(n in g)), missNew: NEWN.filter(n => !(n in g)), ver: g.APP_VER, items: Object.keys(g.ITEMS).length, skins: Object.keys(g.SKIN_DEFS.thief).join() + '/' + Object.keys(g.SKIN_DEFS.police).join(), tasks: Object.keys(g.TASKS).length, stk: g.STICKERS.length, mazes: g.MAZES.length, lv: g.LEVELS.length,
        zombie: JSON.stringify([g.ZOMBIE.speed, g.ZOMBIE.init, g.ZOMBIE.normal, g.ZOMBIE.need, g.ZOMBIE.minDist, g.ZOMBIE.infectR, g.ZOMBIE.biteR, g.ZOMBIE.safe, g.ZOMBIE.freeze]), znew: [g.ZOMBIE.minPath, g.ZOMBIE.minEuc, g.ZOMBIE.copMinPath, g.ZOMBIE.copMinEuc, g.ZOMBIE.copMinMan, g.ZOMBIE.copZombieMin] };
    });
    ok(`[${T}] __game 기존 이름 전부 + 새 이름(B6·APP_VER)`, !names.missOld.length && !names.missNew.length && names.ver === 'v2-9', names);
    ok(`[${T}] ITEMS 5 · SKIN_DEFS 6키 · TASKS 9 · STICKERS 24 · MAZES 3 · LEVELS 18`, names.items === 5 && names.skins === 'classic,ninja,golden/classic,cyber,detective' && names.tasks === 9 && names.stk === 24 && names.mazes === 3 && names.lv === 18, names);
    ok(`[${T}] ZOMBIE 기존 수치 그대로(속도 .9·5/6/8·2/3/4·45/60/75·minDist 6·감염 .6·물림 .55·무적 2·freeze 2) + 새 키 12/6/12/6/6/6`, names.zombie === JSON.stringify([.9, [5, 6, 8], [2, 3, 4], [45, 60, 75], 6, .6, .55, 2, 2]) && names.znew.join() === '12,6,12,6,6,6', names);

    // 1-2 저장
    const sv = await page.evaluate(() => { const e = window.__game.SAVE.ext; return { look: JSON.stringify(e.look), opt: JSON.stringify(e.opt), zombie: JSON.stringify(e.zombie), mg: JSON.stringify(e.mg) }; });
    ok(`[${T}] 새 저장: ext.look={thief:null,police:null} · ext.opt/zombie/mg JSON v2-8 기본값과 동일`, sv.look === '{"thief":null,"police":null}' && sv.opt === '{"bgm":true,"pad":"dpad","joySens":"normal"}' && sv.zombie === '{"best":[0,0,0],"plays":0}' && sv.mg === '{"best":0,"plays":0,"diff":"normal"}', sv);

    // 1-3 도트 크기·색
    const dots = await page.evaluate(() => {
      const g = window.__game, bad = [], sz = (c, w, h, n) => { if (!c || c.width < w || c.height < h) bad.push(n + ':' + (c ? c.width + 'x' + c.height : 'none')); };
      for (const w of ['thief', 'cop']) for (const id in g.SPR[w]) { if (g.SPR[w][id].length !== 2) bad.push(w + id + ' frames'); g.SPR[w][id].forEach((c, i) => sz(c, 20, 24, w + '.' + id + i)); }
      g.SPR.zombie.forEach((c, i) => sz(c, 20, 24, 'zombie' + i)); sz(g.SPR.box, 24, 20, 'box');
      for (const k in g.THEME) { g.THEME[k].f.forEach((c, i) => sz(c, 32, 32, k + '.f' + i)); sz(g.THEME[k].w, 32, 32, k + '.w'); }
      for (const k in g.TILE) { const v = g.TILE[k]; if (v instanceof HTMLCanvasElement) sz(v, 32, 32, k); else for (const j in v) sz(v[j], 32, 32, k + j); }
      for (const k in g.GIM) { const v = g.GIM[k]; (Array.isArray(v) ? v : [v]).forEach((c, i) => sz(c, k === 'bell' ? 12 : 32, k === 'bell' ? 12 : 32, 'gim.' + k + i)); }
      for (const k in g.SPR.mug) sz(g.SPR.mug[k], 24, 32, 'mug.' + k);
      const hs = {}; for (const w of ['thief', 'cop']) for (const id in g.SPR[w]) hs[w + '.' + id] = __hist(g.SPR[w][id][0]); hs.zombie = __hist(g.SPR.zombie[0]); for (const k in g.SPR.mug) hs['mug.' + k] = __hist(g.SPR.mug[k]);
      const sizes = { char: g.SPR.thief.classic[0].width + 'x' + g.SPR.thief.classic[0].height, tile: g.THEME.out.f[0].width + 'x' + g.THEME.out.f[0].height, box: g.SPR.box.width + 'x' + g.SPR.box.height, mug: g.SPR.mug.back.width + 'x' + g.SPR.mug.back.height };
      const walkDiff = ['thief', 'cop'].every(w => Object.values(g.SPR[w]).every(f => f[0].toDataURL() !== f[1].toDataURL()));
      return { bad, sizes, hs: Object.fromEntries(Object.entries(hs).map(([k, v]) => [k, { n: v.n, light: v.light, dark: v.dark, ol: v.ol }])), walkDiff };
    });
    ok(`[${T}] A3 크기: 캐릭터 ${dots.sizes.char}(≥20×24) · 타일 ${dots.sizes.tile}(≥32) · 상자 ${dots.sizes.box}(≥24×20) · 인형 ${dots.sizes.mug} — 미달 0`, dots.bad.length === 0, dots.bad);
    const hsBad = Object.entries(dots.hs).filter(([k, v]) => !(v.n > 6 && v.light > 0 && v.dark > 0 && v.ol > 0));
    ok(`[${T}] A3 색 히스토그램: 모든 캐릭터·인형 고유색 >6(v2-8 ≤6) · 밝은/어두운 대비 · 외곽선 #1d2a44 존재`, hsBad.length === 0, { hsBad, sample: { thief: dots.hs['thief.classic'], cop: dots.hs['cop.classic'], zombie: dots.hs.zombie } });
    ok(`[${T}] A1 걷기 프레임 [1]이 정지 [0]과 다름(6스킨 전부)`, dots.walkDiff);
    report.data['hist-' + T] = dots.hs;

    // 1-4 꾸미기 레지스트리
    const reg = await page.evaluate(() => {
      const g = window.__game, cnt = {}, cov = {}, badPreset = [];
      for (const s of g.PART_SLOTS) { const ids = Object.keys(g.PARTS[s]).filter(i => i !== 'none'); cnt[s] = ids.length + (g.PARTS[s].none ? '+none' : ''); cov[s] = g.LOOK_CATS.filter(c => !ids.some(i => g.PARTS[s][i].cat === c)); }
      const byCat = g.LOOK_CATS.map(c => Object.values(g.LOOK_PRESETS).filter(p => p.cat === c).length);
      for (const id in g.LOOK_PRESETS) for (const s of g.PART_SLOTS) if (!g.PARTS[s][g.LOOK_PRESETS[id].parts[s]]) badPreset.push(id + '.' + s);
      const total = g.PART_SLOTS.reduce((a, s) => a + Object.keys(g.PARTS[s]).filter(i => i !== 'none').length, 0);
      const noName = []; for (const s of g.PART_SLOTS) for (const i in g.PARTS[s]) if (!g.PARTS[s][i].name) noName.push(s + i);
      const empty = []; for (const s of g.PART_SLOTS) for (const i in g.PARTS[s]) { if (i === 'none') continue; const h = __hist(g.partThumb(s, i)); if (h.n < 4) empty.push(s + '.' + i); }
      const presetDistinct = new Set(Object.values(g.LOOK_PRESETS).map(p => g.lookFrames(p.parts)[0].toDataURL())).size;
      return { cats: g.LOOK_CATS.join(), labels: g.LOOK_CATS.map(c => g.LOOK_CAT_LABEL[c]).join(), n: Object.keys(g.LOOK_PRESETS).length, byCat, cnt, cov, badPreset, total, noName, empty, presetDistinct };
    });
    ok(`[${T}] B7 LOOK_CATS 7(기본·마블·DC·마리오·포켓몬·건담·토이스토리) · 프리셋 23 = 2/4/3/3/4/3/4 · 23종 모두 다른 그림`, reg.cats === 'basic,marvel,dc,mario,pokemon,gundam,toystory' && reg.labels === '기본,마블,DC,마리오,포켓몬,건담,토이스토리' && reg.n === 23 && reg.byCat.join() === '2,4,3,3,4,3,4' && reg.presetDistinct === 23, reg);
    ok(`[${T}] B7 PARTS head 25·top 24·bottom 20·shoes 17·back 13+none·hand 13+none = 112 · 슬롯마다 7카테고리 ≥1 · 프리셋 파츠 전부 유효 · 이름·도트 비지 않음`, +reg.cnt.head === 25 && +reg.cnt.top === 24 && +reg.cnt.bottom === 20 && +reg.cnt.shoes === 17 && reg.cnt.back === '13+none' && reg.cnt.hand === '13+none' && reg.total === 112 && Object.values(reg.cov).every(a => !a.length) && !reg.badPreset.length && !reg.noName.length && !reg.empty.length, reg);

    // 1-5 크로스오버 합성 픽셀 검사
    const cross = await page.evaluate(() => {
      const g = window.__game, parts = { head: 'helmIron', top: 'overallsRed', bottom: 'overallsPants', shoes: 'bootsBat', back: 'tailPika', hand: 'beamSaber' };
      const f = g.lookFrames(parts), c = f[0];
      const need = { head: '#d12f2f', headGold: '#ffc93a', top: '#e03a3a', bib: '#2f5fd0', shoes: '#2c2f3d', back: '#ffd93b', hand: '#ff5fa2' };
      const got = {}; for (const k in need) got[k] = __hasCol(c, need[k]);
      return { got, size: c.width + 'x' + c.height, n: __hist(c).n, walk: f[1] !== f[0] && __hist(f[1]).n > 6 };
    });
    ok(`[${T}] B7 크로스오버(강철 헬멧+빨간 멜빵+파랑 멜빵바지+박쥐 부츠+번개 꼬리+빔 사버) → 6부위 색 모두 존재 · 빈 캔버스 아님`, Object.values(cross.got).every(Boolean) && cross.n > 10 && cross.walk, cross);

    // 1-6 로비 · 버전 배지 · #tLook
    await page.evaluate(() => window.__game.show('title')); await sleep(200);
    const lob = await page.evaluate(() => {
      const b = document.getElementById('verBadge'), r = __vis(b), cs = getComputedStyle(b);
      const others = [...document.querySelectorAll('#title .topbar > *, #title .lbtn, #title .skinchip, .hero-title .t1, .hero-title .t2')].map(e => [e.id || e.className, __vis(e)]).filter(x => x[1]);
      const ov = others.filter(([n, rr]) => __inter(r, rr)).map(x => x[0]);
      const look = __vis(document.getElementById('tLook')), ovBtn = [];
      const btns = [...document.querySelectorAll('#title .lbtn')].map(e => [e.id, __vis(e)]).filter(x => x[1]);
      for (let i = 0; i < btns.length; i++) for (let j = i + 1; j < btns.length; j++) if (__inter(btns[i][1], btns[j][1])) ovBtn.push(btns[i][0] + '×' + btns[j][0]);
      const hit = r ? document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2) : null;
      return { text: b.textContent, aria: b.getAttribute('aria-label'), vis: !!r, pe: cs.pointerEvents, ov, look: !!look && look.height >= 44, lookTxt: document.getElementById('tLook').textContent, ovBtn, hitIsBadge: hit === b, hitTag: hit && (hit.id || hit.tagName), hsc: document.documentElement.scrollWidth <= innerWidth };
    });
    ok(`[${T}] C 로비 #verBadge 'v2-9' 보임 · pointer-events:none · 코인·별·📲·소리·버튼과 겹침 0 · 터치 통과`, lob.text === 'v2-9' && lob.aria === '버전 v2-9' && lob.vis && lob.pe === 'none' && !lob.ov.length && !lob.hitIsBadge && lob.hsc, lob);
    ok(`[${T}] B4 로비 #tLook(🎨 캐릭터 꾸미기) · 로비 버튼 겹침 0 · 가로 넘침 0`, lob.look && /캐릭터 꾸미기/.test(lob.lookTxt) && !lob.ovBtn.length && lob.hsc, { ovBtn: lob.ovBtn });
    await shot(page, `01-lobby-v2-9-${T}`);

    // 1-7 꾸미기 화면 UI
    await page.click('#tLook'); await sleep(300);
    const ui0 = await page.evaluate(() => {
      const pv = document.getElementById('lookPrev'), r = pv && pv.getBoundingClientRect(), mb = document.getElementById('mbox');
      const btns = [...document.querySelectorAll('#mbody button')].map(b => { const x = b.getBoundingClientRect(); return [b.className, Math.round(x.width), Math.round(x.height)]; });
      const small = btns.filter(b => b[1] < 44 || b[2] < 44);
      return { open: document.getElementById('modal').classList.contains('on'), pv: r ? [Math.round(r.width), Math.round(r.height)] : null, who: [...document.querySelectorAll('.lookwho')].map(b => b.getAttribute('aria-pressed')).join(), cats: document.querySelectorAll('.lookcat[data-cat]').length, slots: document.querySelectorAll('.lookslot[data-slot]').length, small, mbW: mb.scrollWidth <= mb.clientWidth + 1, hsc: document.documentElement.scrollWidth <= innerWidth, rand: !!document.getElementById('lookRandom'), close: !!document.getElementById('lookClose') };
    });
    const pvMin = vp.name === 'phone' ? [84, 98] : [96, 112];
    ok(`[${T}] B4 꾸미기 열림 · 미리보기 ${ui0.pv}(≥${pvMin}) · 대상 2버튼 aria-pressed · 탭 7 · 슬롯 6 · 🎲·닫기 · 모든 버튼 ≥44px · 가로 넘침 0`, ui0.open && ui0.pv && ui0.pv[0] >= pvMin[0] && ui0.pv[1] >= pvMin[1] && ui0.who === 'true,false' && ui0.cats === 7 && ui0.slots === 6 && !ui0.small.length && ui0.mbW && ui0.hsc && ui0.rand && ui0.close, ui0);
    await shot(page, `11-customizer-${T}`);
    // 카테고리별 프리셋 그리드
    const catRes = [];
    for (const c of ['basic', 'marvel', 'dc', 'mario', 'pokemon', 'gundam', 'toystory']) {
      await page.click(`.lookcat[data-cat="${c}"]`); await sleep(120);
      const r = await page.evaluate(c => { const ps = [...document.querySelectorAll('#lookPresets .lookpre')], gs = [...document.querySelectorAll('#lookGrid .lookpart')];
        const rs = gs.map(e => e.getBoundingClientRect()), ov = []; for (let i = 0; i < rs.length; i++) for (let j = i + 1; j < rs.length; j++) if (__inter(rs[i], rs[j])) ov.push(i + 'x' + j);
        return { c, pressed: document.querySelector(`.lookcat[data-cat="${c}"]`).getAttribute('aria-pressed'), presets: ps.length, imgs: ps.filter(p => p.querySelector('img') && p.querySelector('img').naturalWidth > 0 || p.querySelector('img')).length, grid: gs.length, ov: ov.length, minCard: Math.min(...gs.map(e => Math.min(e.getBoundingClientRect().width, e.getBoundingClientRect().height))) }; }, c);
      catRes.push(r); await page.evaluate(() => { const p = document.getElementById('lookPresets'); p.scrollIntoView({ block: 'start' }); }); await shot(page, `09-presets-${c}-${T}`);
    }
    const expP = [2, 4, 3, 3, 4, 3, 4];
    ok(`[${T}] B4 7개 탭 → 카테고리별 프리셋 카드(썸네일+이름) 2/4/3/3/4/3/4 · 파츠 카드 ≥64px·겹침 0 · aria-pressed`, catRes.every((r, i) => r.presets === expP[i] && r.imgs === expP[i] && r.pressed === 'true' && r.grid >= 1 && r.ov === 0 && r.minCard >= 64), catRes);
    // 대상 전환 → 경찰에 건담 프리셋 / 도둑에 마블 프리셋
    await page.click('#lookWhoP'); await sleep(100);
    await page.click('.lookcat[data-cat="marvel"]'); await sleep(100);
    const prevBefore = await page.evaluate(() => document.getElementById('lookPrev').toDataURL());
    await page.click('.lookpre[data-preset="marvel.iron"]'); await sleep(150);
    const afterP = await page.evaluate(() => ({ look: window.__game.SAVE.ext.look.police, thief: window.__game.SAVE.ext.look.thief, who: [...document.querySelectorAll('.lookwho')].map(b => b.getAttribute('aria-pressed')).join(), prev: document.getElementById('lookPrev').toDataURL(), pressed: document.querySelector('.lookpre[data-preset="marvel.iron"]').getAttribute('aria-pressed'), name: document.getElementById('lookName').textContent, ls: JSON.parse(localStorage.getItem('policeThiefEscape_v2')).ext.look.police }));
    ok(`[${T}] B4 대상 전환(👮) → 프리셋 '레드·골드 아머' 탭 → 6부위 장착·저장·미리보기 바뀜·강조 · 도둑은 그대로`, afterP.look && afterP.look.preset === 'marvel.iron' && afterP.look.head === 'helmIron' && afterP.look.back === 'packIron' && afterP.ls && afterP.ls.preset === 'marvel.iron' && afterP.thief === null && afterP.who === 'false,true' && afterP.prev !== prevBefore && afterP.pressed === 'true' && /레드·골드 아머/.test(afterP.name), { look: afterP.look, who: afterP.who, name: afterP.name });
    await page.click('#lookWhoT'); await sleep(100);
    await page.click('.lookcat[data-cat="gundam"]'); await sleep(100);
    await page.click('.lookpre[data-preset="gundam.v"]'); await sleep(120);
    // 슬롯 → 파츠 그리드 → 탭 (커스텀)
    await page.click('.lookslot[data-slot="hand"]'); await sleep(100);
    const handGrid = await page.evaluate(() => ({ ids: [...document.querySelectorAll('#lookGrid .lookpart')].map(b => b.dataset.part), pressed: document.querySelector('.lookslot[data-slot="hand"]').getAttribute('aria-pressed') }));
    await page.click('#lookGrid .lookpart[data-part="beamRifle"]'); await sleep(120);
    const cust = await page.evaluate(() => ({ look: window.__game.SAVE.ext.look.thief, name: document.getElementById('lookName').textContent, pressed: document.querySelector('#lookGrid .lookpart[data-part="beamRifle"]').getAttribute('aria-pressed') }));
    await page.click('#lookGrid .lookpart[data-part="none"]'); await sleep(120);
    const noneR = await page.evaluate(() => window.__game.SAVE.ext.look.thief.hand);
    await page.click('.lookslot[data-slot="back"]'); await sleep(100);
    await page.click('.lookcat[data-cat="pokemon"]'); await sleep(100);
    const backHasNone = await page.evaluate(() => !!document.querySelector('#lookGrid .lookpart[data-part="none"]'));
    await page.click('#lookGrid .lookpart[data-part="tailPika"]'); await sleep(100);
    ok(`[${T}] B4 슬롯 '손' → 그리드(건담 + 없음) → 빔 라이플 탭: preset=null·✨ 나만의 히어로 · '없음'으로 지우기 · 등/손에 '없음' 카드 항상`, handGrid.pressed === 'true' && handGrid.ids.includes('none') && handGrid.ids.includes('beamSaber') && cust.look.hand === 'beamRifle' && cust.look.preset === null && /나만의 히어로/.test(cust.name) && cust.pressed === 'true' && noneR === 'none' && backHasNone, { handGrid, cust, noneR });
    await shot(page, `11b-customizer-custom-${T}`);
    // 🎲 랜덤
    const rands = [];
    for (let i = 0; i < 6; i++) { await page.click('#lookRandom'); await sleep(60); rands.push(await page.evaluate(() => { const g = window.__game, L = g.SAVE.ext.look.thief; return { k: g.PART_SLOTS.map(s => L[s]).join('|'), valid: g.PART_SLOTS.every(s => g.PARTS[s][L[s]]) && ['head', 'top', 'bottom', 'shoes'].every(s => L[s] !== 'none') && L.preset === null }; })); }
    ok(`[${T}] B4 🎲 랜덤 6번 → 매번 유효 조합(머리·상의·하의·신발은 none 아님) · 연속 같은 조합 0`, rands.every(r => r.valid) && rands.every((r, i) => !i || r.k !== rands[i - 1].k), rands.map(r => r.k));
    await shot(page, `13-random-${T}`);
    // 크로스오버로 설정 → 닫기 → 새로고침 유지 · 로비 칩
    await page.evaluate(() => { const g = window.__game; g.setLookPreset('thief', 'gundam.v'); ['helmIron:head', 'overallsRed:top', 'overallsPants:bottom', 'bootsBat:shoes', 'tailPika:back', 'beamSaber:hand'].forEach(x => { const [id, s] = x.split(':'); g.setLookPart('thief', s, id); }); window.__game.renderLook(document.getElementById('mbody')); });
    await sleep(150); await page.evaluate(() => document.getElementById('lookPrev').scrollIntoView({ block: 'center' })); await shot(page, `12-crossover-preview-${T}`);
    const rej = await page.evaluate(() => { const g = window.__game, before = JSON.stringify(g.SAVE.ext.look.thief); const r = [g.setLookPart('thief', 'head', '???'), g.setLookPart('thief', 'wing', 'tailPika'), g.setLookPart('thief', 'head', 'none'), g.setLookPreset('thief', 'nope')]; return { r, same: JSON.stringify(g.SAVE.ext.look.thief) === before }; });
    ok(`[${T}] B7 setLookPart('thief','head','???')·없는 슬롯·head none·없는 프리셋 → 모두 무시(false)·저장 무변경`, rej.r.every(v => v === false) && rej.same, rej);
    await page.click('#lookClose'); await sleep(200);
    await page.reload({ waitUntil: 'load' }); await page.waitForFunction(() => window.__game); await page.evaluate(HELP_SRC); await sleep(200);
    const keep = await page.evaluate(() => { const g = window.__game, L = g.SAVE.ext.look; const chips = [...document.querySelectorAll('#skinBar .skinchip')].map(c => c.textContent); const img = document.querySelector('#skinBar .skinchip img').src; return { thief: g.PART_SLOTS.map(s => L.thief[s]).join(','), police: L.police && L.police.preset, chips, imgOk: img === g.activeFrames('thief')[0].toDataURL() }; });
    ok(`[${T}] B7 새로고침 뒤 유지(도둑 크로스오버·경찰 아머) · 로비 #skinBar 이름·썸네일 반영`, keep.thief === 'helmIron,overallsRed,overallsPants,bootsBat,tailPika,beamSaber' && keep.police === 'marvel.iron' && /도둑 · ✨ 나만의 히어로/.test(keep.chips[0]) && /경찰 · 레드·골드 아머/.test(keep.chips[1]) && keep.imgOk, keep);
    await shot(page, `01b-lobby-looks-${T}`);

    // 1-8 게임 반영 (drawImage 기록으로 실제 그린 캔버스 확인) + 배지 각 모드
    await page.evaluate(() => { const o = CanvasRenderingContext2D.prototype.drawImage; window.__drawn = new Set(); CanvasRenderingContext2D.prototype.drawImage = function (im, ...a) { if (window.__rec) window.__drawn.add(im); return o.call(this, im, ...a); }; });
    const modes = [['level', 'g.startLevel(0)'], ['maze', 'g.startMaze(0)'], ['hunt', 'g.startHunt(0)'], ['zombie', 'g.startZombie(0,{seed:7})'], ['mug', 'g.startMugunghwa(false)'], ['mugdad', 'g.startMugunghwa(true)']];
    const refl = {}, badge = {};
    for (const [m, code] of modes) {
      await page.evaluate(code => { const g = window.__game; eval(code); }, code); await sleep(500);
      refl[m] = await page.evaluate(m => {
        const g = window.__game; window.__drawn = new Set(); window.__rec = true; g.draw(performance.now() / 1000); window.__rec = false;
        const has = f => window.__drawn.has(f[0]) || window.__drawn.has(f[1]);
        const thief = has(g.activeFrames('thief')), police = has(g.activeFrames('police')), doll = Object.values(g.SPR.mug).some(c => window.__drawn.has(c));
        return { thief, police, doll, cops: g.G.cops.length };
      }, m);
      badge[m] = await page.evaluate(ids => {
        const b = document.getElementById('verBadgeGame'), r = __vis(b), ov = ids.filter(i => __inter(r, __vis(document.getElementById(i))));
        const hit = r ? document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2) : null;
        return { text: b.textContent, vis: !!r, pe: getComputedStyle(b).pointerEvents, ov, through: hit !== b, inView: r && r.bottom <= innerHeight + .5 && r.left >= 0 && r.right <= innerWidth };
      }, GAME_IDS);
      if (m === 'level' || m === 'zombie' || m === 'mug' || m === 'hunt') await shot(page, `10-play-${m}-${T}`);
    }
    ok(`[${T}] B 게임 반영: 단계·미로=도둑 룩 플레이어+경찰 룩 · 도둑 잡기=경찰 룩 플레이어+도둑 룩 도망자 · 좀비=도둑 룩+일반 경찰 룩 · 무궁화=도둑 룩+인형`, refl.level.thief && refl.level.police && refl.maze.thief && refl.maze.police && refl.hunt.thief && refl.hunt.police && refl.zombie.thief && refl.zombie.police && refl.mug.thief && refl.mug.doll && !refl.mug.police && refl.mugdad.doll, refl);
    ok(`[${T}] C 게임 전 모드(단계·미로·도둑 잡기·좀비·무궁화·아빠 술래) #verBadgeGame 'v2-9' 보임 · pointer-events:none · HUD·방향키·하기·도구·돌아보기와 겹침 0 · 터치 통과`, Object.values(badge).every(b => b.text === 'v2-9' && b.vis && b.pe === 'none' && !b.ov.length && b.through && b.inView), badge);
    // 좀비 틴트: 감염 순간 룩 유지 + 민트/라벤더
    const zt = await page.evaluate(() => {
      const g = window.__game; g.startZombie(1, { seed: 11 }); const n = g.G.cops.find(c => !c.zombie); g.zombieInfect(n);
      window.__drawn = new Set(); window.__rec = true; g.draw(performance.now() / 1000); window.__rec = false;
      const zf = g.zombieFrames(), drew = window.__drawn.has(zf[0]) || window.__drawn.has(zf[1]);
      const want = g.lookFrames(g.SAVE.ext.look.police, { zombie: true });
      const h = __hist(zf[0]); const mint = h.cols.filter(k => { const r = k >> 16, gg = (k >> 8) & 255, b = k & 255; return gg > 200 && gg > r + 20 && gg >= b; }).length, lav = h.cols.filter(k => { const r = k >> 16, gg = (k >> 8) & 255, b = k & 255; return b > 180 && b > r && r > gg - 10 && b > gg + 20; }).length;
      const hd = __hist(g.SPR.zombie[0]); const mint2 = hd.cols.filter(k => ((k >> 8) & 255) > 200 && ((k >> 8) & 255) > (k >> 16) + 20).length;
      return { drew, same: zf === want, mint, lav, n: h.n, defMint: mint2, infected: n.zombie };
    });
    ok(`[${T}] B5 좀비: 감염된 경찰 = 경찰 룩(레드·골드 아머)을 민트·라벤더로 다시 합성한 프레임 · 기본 좀비도 민트`, zt.drew && zt.same && zt.mint > 0 && zt.lav > 0 && zt.defMint > 0 && zt.infected, zt);
    await page.evaluate(() => { const g = window.__game; const z = g.G.cops.find(c => c.zombie); g.G.p.fx = g.G.p.tx = Math.round(z.x); g.G.p.fy = g.G.p.ty = Math.round(z.y) - 0; }); await sleep(120); await shot(page, `10b-play-zombie-tint-${T}`);

    // 1-9 무궁화 인형 표정 5종 (경찰 술래 · 아빠 술래)
    const faces = {};
    for (const dad of [false, true]) {
      await page.evaluate(d => window.__game.startMugunghwa(d), dad); await sleep(300);
      for (const [ph, want] of [['chant', 'back'], ['warn', 'warn'], ['look', 'look'], ['fake', 'fake'], ['pause', 'pause']]) {
        const r = await page.evaluate(ph => { const g = window.__game; g.G.state = 'paused'; g.G.mug.phase = ph; window.__drawn = new Set(); window.__rec = true; g.draw(performance.now() / 1000); window.__rec = false; return { face: g.G.mugFace, drew: window.__drawn.has(g.SPR.mug[g.G.mugFace]) }; }, ph);
        faces[(dad ? 'dad-' : 'cop-') + ph] = r.face === want && r.drew;
        if (!dad) await shot(page, `08-mug-face-${ph}-${T}`);
      }
    }
    const dollDistinct = await page.evaluate(() => new Set(Object.values(window.__game.SPR.mug).map(c => c.toDataURL())).size);
    ok(`[${T}] A3 무궁화 인형: chant=등 돌림·warn=놀람·look=노려보기·fake=윙크·pause=갸웃 (경찰/아빠 술래 모두) · 5장 모두 다른 그림`, Object.values(faces).every(Boolean) && dollDistinct === 5, { faces, dollDistinct });
    // 기믹 전체 보기(바리케이드 열림/닫힘)
    await page.evaluate(() => { const g = window.__game; g.startMugunghwa(false); g.G.state = 'paused'; }); await sleep(250); await shot(page, `07-mug-gimmicks-${T}`);

    // 1-10 클로즈업(1칸 확대 캡처) — 도둑·경찰·좀비
    await page.evaluate(() => { const g = window.__game; g.clearLook('thief'); g.clearLook('police'); g.SAVE.skin.thief = 'classic'; g.SAVE.skin.police = 'classic'; g.show('title'); });
    const close = await page.evaluate(() => {
      const g = window.__game, c = document.createElement('canvas'); c.id = '__close'; c.width = innerWidth; c.height = innerHeight; c.style.cssText = 'position:fixed;inset:0;z-index:999;background:#9fd8ff;image-rendering:pixelated'; document.body.appendChild(c);
      const x = c.getContext('2d'); x.imageSmoothingEnabled = false; const s = Math.floor(Math.min(innerWidth / 3.4, innerHeight / 1.4) / 24);
      [g.SPR.thief.classic, g.SPR.cop.classic, g.SPR.zombie].forEach((f, i) => f.forEach((fr, k) => x.drawImage(fr, 8 + i * 24 * s * 1.1, 8 + k * 28 * s * 1.05, 24 * s, 28 * s))); return s;
    });
    await shot(page, `02-03-closeup-thief-cop-zombie-v2-9-${T}`);
    await page.evaluate(() => document.getElementById('__close').remove());
    // 1-11 단계 화면(타일·소품) · 상점 회귀
    await page.evaluate(() => window.__game.startLevel(6)); await sleep(400); await shot(page, `06-level7-tiles-${T}`);
    await page.evaluate(() => window.__game.startLevel(0)); await sleep(400); await shot(page, `06b-level1-tiles-${T}`);
    pushErr('main-' + T, P); await P.ctx.close();
  }

  // ── 2. 저장 호환 · normExt · 상점 ↔ 꾸미기 ──
  console.log('\n=== 2. 저장 호환 ===');
  {
    const P = await newPage(browser, VPS[0]); const { page } = P;
    for (const k of Object.keys(OLD)) {
      await boot(page, OLD[k]);
      const r = await page.evaluate(({ old, FIELDS }) => {
        const g = window.__game, S = g.SAVE, diff = FIELDS.filter(f => JSON.stringify(S[f]) !== JSON.stringify(old[f]));
        const e = S.ext, oe = old.ext;
        const extKeep = e.stk.p_first === 1 && e.cnt.gems === 3 && e.mg.best === 2 && e.mg.plays === 4 && e.opt.bgm === oe.opt.bgm && e.opt.pad === (oe.opt.pad || 'dpad') && (!oe.opt.joySens || e.opt.joySens === oe.opt.joySens) && (!oe.zombie || JSON.stringify(e.zombie) === JSON.stringify(oe.zombie));
        return { diff, extKeep, look: JSON.stringify(e.look), thiefShop: g.activeFrames('thief') === g.SPR.thief.ninja, copShop: g.activeFrames('police') === g.SPR.cop.cyber, aura: g.activeAura('thief'), chip: [...document.querySelectorAll('#skinBar .skinchip')].map(c => c.textContent).join('|') };
      }, { old: OLD[k], FIELDS });
      ok(`저장 ${k}: 12필드 diff 0 · 기존 ext 유지 · look null → 상점 스킨(닌자/사이버) 그대로 표시·aura 유지`, !r.diff.length && r.extKeep && r.look === '{"thief":null,"police":null}' && r.thiefShop && r.copShop && r.aura === 'scarf' && /닌자 도둑/.test(r.chip) && /사이버 경찰/.test(r.chip), r);
    }
    // 깨진 ext.look
    const broken = Object.assign({}, base12, { ext: { v: 1, stk: {}, cnt: {}, mg: { best: 0, plays: 0 }, opt: { bgm: true }, look: { thief: { preset: 'zzz', head: 'bad', top: 'suitBat', shoes: 42 }, police: 'oops' } } });
    await boot(page, broken);
    const nb = await page.evaluate(() => { const L = window.__game.SAVE.ext.look; return L; });
    ok('저장: 깨진 ext.look(모르는 preset·파츠·슬롯 누락·문자열) → normExt가 preset null·기본 파츠로 정리·잘못된 who는 null', nb.police === null && nb.thief && nb.thief.preset === null && nb.thief.head === 'hatThief' && nb.thief.top === 'suitBat' && nb.thief.shoes === 'sneakersWhite' && nb.thief.hand === 'bundle' && nb.thief.back === 'none', nb);
    const nb2 = await page.evaluate(() => { const g = window.__game; g.SAVE.ext.look = 7; g.normExt(); const a = JSON.stringify(g.SAVE.ext.look); g.SAVE.ext.look = { thief: { preset: 'poke.pika', head: 'earsPika', top: 'bodyPika', bottom: 'legsPika', shoes: 'feetPika', back: 'tailPika', hand: 'none' } }; g.normExt(); return { a, b: g.SAVE.ext.look }; });
    ok('저장: ext.look 숫자 → {null,null} · 유효 룩은 그대로 · police 누락 → null', nb2.a === '{"thief":null,"police":null}' && nb2.b.thief.preset === 'poke.pika' && nb2.b.police === null, nb2);
    // 상점 입기 ↔ 꾸미기
    await boot(page, OLD.stick);
    await page.evaluate(() => { const g = window.__game; g.setLookPreset('thief', 'toy.cowboy'); g.setLookPreset('police', 'dc.bat'); });
    const before = await page.evaluate(() => ({ skin: JSON.stringify(window.__game.SAVE.skin), skins: JSON.stringify(window.__game.SAVE.skins), coins: window.__game.SAVE.coins }));
    await page.evaluate(() => window.__game.openShop('thief')); await sleep(200);
    const shopUI = await page.evaluate(() => ({ cards: document.querySelectorAll('.shopcard').length, wear: [...document.querySelectorAll('.shopcard')].map(c => c.textContent).join('|') }));
    await page.evaluate(() => { const card = [...document.querySelectorAll('.shopcard')].find(c => /닌자 도둑/.test(c.textContent)); card.querySelector('button').click(); }); await sleep(150);
    const afterWear = await page.evaluate(() => ({ look: window.__game.SAVE.ext.look.thief, police: window.__game.SAVE.ext.look.police && window.__game.SAVE.ext.look.police.preset, skin: window.__game.SAVE.skin.thief, frames: window.__game.activeFrames('thief') === window.__game.SPR.thief.ninja }));
    await page.evaluate(() => { window.__game.SAVE.coins = 1000; window.__game.openShop('thief'); }); await sleep(150);
    await page.evaluate(() => { window.__game.setLookPreset('thief', 'mario.red'); window.__game.buySkin('thief', 'golden'); });
    const afterBuy = await page.evaluate(() => ({ look: window.__game.SAVE.ext.look.thief, skin: window.__game.SAVE.skin.thief, coins: window.__game.SAVE.coins }));
    ok(`상점: 꾸미기 프리셋은 SAVE.skin/skins 안 건드림(${before.skin}) · 상점 '입기' → ext.look.thief=null·닌자 표시 · 경찰 룩은 그대로 · 사기(buySkin) → look null·황금 착용·코인 -400`, before.skin === JSON.stringify({ thief: 'ninja', police: 'cyber' }) && shopUI.cards === 3 && afterWear.look === null && afterWear.skin === 'ninja' && afterWear.frames && afterWear.police === 'dc.bat' && afterBuy.look === null && afterBuy.skin === 'golden' && afterBuy.coins === 600, { before, shopUI: shopUI.cards, afterWear, afterBuy });
    pushErr('save', P); await P.ctx.close();
  }

  // ── 3. 성능: 룩 합성 캐시 · 좀비 12 + 일반 4 + 총알 ──
  console.log('\n=== 3. 성능 ===');
  {
    const P = await newPage(browser, VPS[0]); const { page } = P;
    await boot(page, null);
    const perf = await page.evaluate(async () => {
      const g = window.__game; g.setLookPreset('thief', 'gundam.wing'); g.setLookPreset('police', 'toy.ranger'); g.startZombie(2, { seed: 5 });
      const G = g.G, zs = G.cops.filter(c => c.zombie), base = zs[0];
      for (let i = zs.length; i < 12; i++) { const z = Object.assign({}, base, { id: 'zx' + i, path: [], pts: base.pts.slice() }); G.cops.push(z); }
      g.zombieInfect(G.cops.find(c => !c.zombie)); for (let i = 0; i < 8; i++) G.bullets.push({ x: G.p.fx + 3, y: G.p.fy, vx: 0, vy: 0, life: 99 });
      G.safe = 999; await new Promise(r => setTimeout(r, 50));
      const b0 = g.LOOK_STAT.builds; const t0 = performance.now(); const N = 240;
      for (let i = 0; i < N; i++) { G.hp = 3; g.update(1 / 60); g.draw(performance.now() / 1000); if (G.state !== 'play') G.state = 'play'; }
      const avg = (performance.now() - t0) / N, b1 = g.LOOK_STAT.builds;
      const iv = []; let last = 0; await new Promise(res => { let n = 0; const f = t => { if (last) iv.push(t - last); last = t; if (++n < 90) requestAnimationFrame(f); else res(); }; requestAnimationFrame(f); });
      iv.sort((a, b) => a - b);
      return { avg: +avg.toFixed(2), builds: b1 - b0, rafMed: +iv[iv.length >> 1].toFixed(1), zombies: G.cops.filter(c => c.zombie).length, normal: G.cops.filter(c => !c.zombie).length, b2: g.LOOK_STAT.builds - b1 };
    });
    ok(`성능: 좀비 ${perf.zombies}+일반 ${perf.normal}+총알 8 · update+draw 평균 ${perf.avg}ms(≤4) · rAF 중앙값 ${perf.rafMed}ms(≤20) · 프레임 중 룩 합성 ${perf.builds + perf.b2}회(0)`, perf.zombies >= 12 && perf.avg <= 4 && perf.rafMed <= 20 && perf.builds === 0 && perf.b2 === 0, perf);
    report.data.perf = perf;
    pushErr('perf', P); await P.ctx.close();
  }

  // ── 4. 🧟 좀비 스폰 120판 프로토콜 (v2-9 vs v2-8) ──
  console.log('\n=== 4. 좀비 스폰 120판 ===');
  const ZPROTO = async (page) => page.evaluate(async () => {
    const g = window.__game, zp = (G) => (x, y) => { const c = G.t[y] && G.t[y][x]; return c === '.' || c === 'o' || c === 'L'; };
    const runs = [];
    const dist = (G, sx, sy) => { const w = G.w, h = G.h, d = new Int16Array(w * h).fill(-1), q = [sx + sy * w], pass = zp(G); d[q[0]] = 0; for (let i = 0; i < q.length; i++) { const c = q[i], x = c % w, y = (c - x) / w; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue; const n = nx + ny * w; if (d[n] >= 0 || !pass(nx, ny)) continue; d[n] = d[c] + 1; q.push(n); } } return d; };
    for (let k = 0; k < 3; k++) for (let n = 0; n < 40; n++) for (const mode of ['still', 'rand']) {
      g.startZombie(k); const G = g.G, S = G.start, d = dist(G, S[0], S[1]);
      const Z = G.cops.filter(c => c.zombie), N = G.cops.filter(c => !c.zombie);
      const m = { k, mode, nz: Z.length, nn: N.length,
        zPath: Math.min(...Z.map(c => d[c.x + c.y * G.w])), zEuc: Math.min(...Z.map(c => Math.hypot(c.x - S[0], c.y - S[1]))),
        nPath: Math.min(...N.map(c => d[c.x + c.y * G.w])), nEuc: Math.min(...N.map(c => Math.hypot(c.x - S[0], c.y - S[1]))), nMan: Math.min(...N.map(c => Math.abs(c.x - S[0]) + Math.abs(c.y - S[1]))) };
      let zn = 1e9, zne = 1e9; for (const c of N) { const dc = dist(G, c.x, c.y); for (const z of Z) { zn = Math.min(zn, dc[z.x + z.y * G.w] < 0 ? 1e9 : dc[z.x + z.y * G.w]); zne = Math.min(zne, Math.hypot(c.x - z.x, c.y - z.y)); } }
      m.znPath = zn; m.znEuc = zne;
      const hp0 = G.hp; let sees15 = false, inf5 = 0, bite5 = 0, dead5 = false, approach = null, firstBite = null, hpLoss5 = 0;
      const frames = mode === 'still' ? 60 * 20 : 300;
      for (let i = 0; i < frames; i++) {
        if (mode === 'rand' && i % 24 === 0) { const p = G.p, opts = [['u', 0, -1], ['d', 0, 1], ['l', -1, 0], ['r', 1, 0]].filter(([_, dx, dy]) => g.canWalk(p.tx + dx, p.ty + dy)); const o = opts[Math.random() * opts.length | 0]; g.setDir(o ? o[0] : null, null); }
        g.update(1 / 60);
        const t = (i + 1) / 60;
        if (t <= 1.5 && G.cops.some(c => !c.zombie && c.sees)) sees15 = true;
        if (t <= 5) { inf5 = G.zombie.infected; bite5 = G.zombie.hits; dead5 = G.state === 'dead'; hpLoss5 = hp0 - G.hp; }
        if (approach == null && G.cops.some(c => c.zombie && Math.hypot(c.x - G.p.fx, c.y - G.p.fy) < 3)) approach = +t.toFixed(2);
        if (firstBite == null && G.zombie.hits > 0) firstBite = +t.toFixed(2);
        if (G.state !== 'play') break;
      }
      g.setDir(null, null); m.sees15 = sees15; m.inf5 = inf5; m.bite5 = bite5; m.dead5 = dead5; m.hpLoss5 = hpLoss5; m.approach = approach; m.firstBite = firstBite; runs.push(m);
    }
    g.show('title'); return { runs, relax: g.ZSPAWN ? g.ZSPAWN.relax : null };
  });
  const summarize = (runs) => {
    const S = (mode) => runs.filter(r => r.mode === mode), still = S('still'), rand = S('rand'), all = runs;
    const byK = (arr, f) => [0, 1, 2].map(k => f(arr.filter(r => r.k === k)));
    const min = (a, key) => +Math.min(...a.map(r => r[key])).toFixed(2), med = (a, key) => { const v = a.map(r => r[key]).filter(x => x != null).sort((x, y) => x - y); return v.length ? v[v.length >> 1] : null; };
    return { n: still.length, infStill: still.filter(r => r.inf5 > 0).length, infStillByK: byK(still, a => a.filter(r => r.inf5 > 0).length), infRand: rand.filter(r => r.inf5 > 0).length,
      deadStill: still.filter(r => r.dead5).length, hpStill: still.filter(r => r.hpLoss5 > 0).length, deadRand: rand.filter(r => r.dead5).length, hpRand: rand.filter(r => r.hpLoss5 > 0).length, bite5: all.filter(r => r.bite5 > 0).length, sees15: all.filter(r => r.sees15).length,
      zPathMin: byK(all, a => min(a, 'zPath')), zEucMin: byK(all, a => min(a, 'zEuc')), nPathMin: byK(all, a => min(a, 'nPath')), nEucMin: byK(all, a => min(a, 'nEuc')), nManMin: byK(all, a => min(a, 'nMan')), znPathMin: byK(all, a => min(a, 'znPath')), znEucMin: byK(all, a => min(a, 'znEuc')),
      zPathMed: byK(all, a => med(a, 'zPath')), approachMin: min(still.filter(r => r.approach != null), 'approach'), approachMed: med(still, 'approach'), firstBiteMin: (() => { const v = still.filter(r => r.firstBite != null); return v.length ? min(v, 'firstBite') : null; })(),
      counts: [...new Set(all.map(r => r.k + ':' + r.nz + '/' + r.nn))].join(' ') };
  };
  {
    const P = await newPage(browser, VPS[0]); const { page } = P;
    await boot(page, null);
    const z9 = await ZPROTO(page), s9 = summarize(z9.runs);
    report.data.zombie_v29 = s9; report.data.zombie_v29_relax = z9.relax;
    ok(`D 120판(×정지/무작위): 좀비 경로 최소 ${s9.zPathMin}(≥12)·직선 ${s9.zEucMin}(≥6) · 일반 경로 ${s9.nPathMin}(≥12)·직선 ${s9.nEucMin}(≥6)·맨해튼 ${s9.nManMin}(≥6) · 좀비↔일반 경로 ${s9.znPathMin}(≥6)·직선 ${s9.znEucMin}(≥4)`, s9.zPathMin.every(v => v >= 12) && s9.zEucMin.every(v => v >= 6) && s9.nPathMin.every(v => v >= 12) && s9.nEucMin.every(v => v >= 6) && s9.nManMin.every(v => v >= 6) && s9.znPathMin.every(v => v >= 6) && s9.znEucMin.every(v => v >= 4), s9);
    ok(`D 0~5초 자동 감염 ${s9.infStill}/120(≤10, 소/중/대 ${s9.infStillByK}) · 1.5초 내 sees ${s9.sees15} · 정지 사망 ${s9.deadStill}·하트 ${s9.hpStill} · 무작위 사망 ${s9.deadRand}·하트 ${s9.hpRand} · 5초 내 물림 ${s9.bite5} · 스폰 완화 ${z9.relax}회`, s9.infStill <= 10 && s9.sees15 === 0 && s9.deadStill === 0 && s9.hpStill === 0 && s9.deadRand === 0 && s9.hpRand === 0 && s9.bite5 === 0, { relax: z9.relax });
    ok(`D 수 회귀 0: 좀비/일반 = ${s9.counts} (0:5/2 1:6/3 2:8/4) · 정지 플레이어에게 좀비가 3칸 안으로 처음 오는 시간 최소 ${s9.approachMin}s·중앙 ${s9.approachMed}s · 첫 물림 최소 ${s9.firstBiteMin}s`, s9.counts === '0:5/2 1:6/3 2:8/4', { approachMin: s9.approachMin, approachMed: s9.approachMed, firstBiteMin: s9.firstBiteMin });
    await page.evaluate(() => window.__game.startZombie(1, { seed: 21 })); await sleep(400); await shot(page, '15-zombie-spawn-v2-9-phone');
    pushErr('zombie-v29', P); await P.ctx.close();
  }
  {
    const P = await newPage(browser, VPS[0]); const { page } = P;
    await boot(page, null, URL28);
    const z8 = await ZPROTO(page), s8 = summarize(z8.runs);
    report.data.zombie_v28 = s8;
    console.log('  ℹ️ v2-8 기준선', JSON.stringify(s8).slice(0, 600));
    await page.evaluate(() => window.__game.startZombie(1, { seed: 21 })); await sleep(400); await shot(page, '15-zombie-spawn-v2-8-phone');
    P.errs.console.length = 0; P.errs.page.length = 0; await P.ctx.close();
  }

  // ── 5. 변경 전(v2-8) vs 후(v2-9) 비교 스크린샷 ──
  console.log('\n=== 5. 전/후 비교 스크린샷 ===');
  for (const vp of VPS) for (const [ver, url] of [['v2-8', URL28], ['v2-9', URL0]]) {
    const P = await newPage(browser, vp); const { page } = P;
    await boot(page, null, url); await sleep(200);
    await shot(page, `cmp-01-lobby-${ver}-${vp.name}`);
    await page.evaluate(() => { const g = window.__game, c = document.createElement('canvas'); c.width = innerWidth; c.height = innerHeight; c.style.cssText = 'position:fixed;inset:0;z-index:999;background:#9fd8ff'; document.body.appendChild(c); const x = c.getContext('2d'); x.imageSmoothingEnabled = false; const s = Math.floor(Math.min(innerWidth / 2.4, innerHeight / 1.2) / 24) || 4;
      [g.SPR.thief.classic, g.SPR.cop.classic].forEach((f, i) => { const fr = f[0]; const W = 24 * s, H = W * fr.height / fr.width; x.drawImage(fr, 10 + i * (W + 16), 10, W, H); }); });
    await shot(page, `cmp-02-03-closeup-thief-cop-${ver}-${vp.name}`);
    await page.reload({ waitUntil: 'load' }); await page.waitForFunction(() => window.__game);
    await page.evaluate(() => window.__game.startMugunghwa(false)); await sleep(700); await shot(page, `cmp-04-mug-${ver}-${vp.name}`);
    await page.evaluate(() => window.__game.startZombie(1, { seed: 21 })); await sleep(500); await shot(page, `cmp-05-zombie-${ver}-${vp.name}`);
    await P.ctx.close();
  }

  // ── 6. 서비스워커 오프라인 v2-9 ──
  console.log('\n=== 6. 서비스워커 v2-9 ===');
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
    const st = await P.page.evaluate(async () => { const g = window.__game; if (!g) return { game: false }; g.setLookPreset('thief', 'poke.pika'); g.startZombie(0); await __fr(3); const b = document.getElementById('verBadgeGame'); return { game: true, levels: g.LEVELS.length, z: g.G.cops.filter(c => c.zombie).length, badge: b.textContent, ver: g.APP_VER, look: g.SAVE.ext.look.thief.preset }; });
    await shot(P.page, `16-offline-v2-9-${vp.name}`);
    ok(`SW S1 [${vp.name}]: 오프라인 루트 → 200 text/html · 앱 화면 · 꾸미기+좀비 피하기 동작 · 배지 v2-9 · 에러 0`, nav.status === 200 && /text\/html/.test(nav.ctype) && st.game && st.levels === 18 && st.z === 5 && st.badge === 'v2-9' && st.look === 'poke.pika' && P.errs.page.length === 0, { nav, st });
    pushErr('sw-S1-' + vp.name, P); await P.ctx.close();
  }
  {
    const P = await swBoot(VPS[0]);
    const nav = await offNav(P, URL0 + '?test=1'); await sleep(300);
    const st = await P.page.evaluate(() => ({ game: !!window.__game, ver: window.__game && window.__game.APP_VER }));
    ok('SW S2: 오프라인 ?test=1 → 앱 화면(v2-9)', nav.status === 200 && /text\/html/.test(nav.ctype) && st.game && st.ver === 'v2-9', { nav, st });
    pushErr('sw-S2', P); await P.ctx.close();
  }
  {
    const P = await swBoot(VPS[0]);
    await P.page.evaluate(async () => { for (const k of await caches.keys()) { const c = await caches.open(k); for (const r of await c.keys()) await c.delete(r); } });
    const nav = await offNav(P, URL0); await sleep(300);
    const card = await P.page.evaluate(() => { const b = document.getElementById('retry'); return { h1: (document.querySelector('h1') || {}).textContent, btn: b && b.textContent }; });
    await shot(P.page, '16b-sw-S3b-offline-card');
    ok('SW S3b: 캐시 전부 비움 → 오프라인 루트 text/html 밝은 카드 + 🔄 다시 시도', /text\/html/.test(nav.ctype || '') && card.h1 === '오프라인 상태예요' && card.btn && card.btn.includes('다시 시도'), { nav, card });
    pushErr('sw-S3b', P); await P.ctx.close();
  }

  ok('외부 요청 0 (localhost 외 도메인 없음)', extReq.length === 0, extReq.slice(0, 5));
  const errSum = Object.values(errTotals).reduce((a, e) => ({ console: a.console + e.console, page: a.page + e.page }), { console: 0, page: 0 });
  ok('전체: console.error 0 · pageerror 0 (v2-9 모든 컨텍스트 합계)', errSum.console === 0 && errSum.page === 0, { errSum, detail: Object.fromEntries(Object.entries(errTotals).filter(([k, v]) => v.console || v.page)) });
  report.errTotals = errTotals;
  fs.writeFileSync(path.join(OUT, 'report.json'), JSON.stringify(report, null, 2));
  console.log(`\nPASS ${report.pass.length} / FAIL ${report.fail.length}   (스크린샷·report.json: ${OUT})`);
  await browser.close(); srv.close();
  process.exit(report.fail.length ? 1 : 0);
})().catch(e => { console.error(e); srv.close(); process.exit(2); });
