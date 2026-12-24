// TASK 003 검증: ext 저장·옛 저장 3종·백업 / 🍌 바나나 / 😜 표정·🎵 BGM·🎉 춤 / 📒 스티커 24장 / 🎡 놀이터·🌺 무궁화 / 회귀 / 서비스워커 오프라인
// 사용: node tests/verify-task003.js <스크린샷 폴더(저장소 밖 권장)>   (BGM 연속 재생 시간: 환경 변수 BGM_SECS, 기본 60)
let chromium;
try { ({ chromium } = require('playwright')); } catch (e) { ({ chromium } = require(require('path').resolve(__dirname, '../../_qa/node_modules/playwright'))); }
const http = require('http'), fs = require('fs'), path = require('path'), { execSync } = require('child_process');
const ROOT = path.resolve(__dirname, '..');
const OUT = path.resolve(process.argv[2] || path.join(ROOT, '..', '_qa', 'shots', 'pte-task003'));
const BASE = '/Police-Thief-Escape/', PORT = 8769, CACHE = 'police-thief-v2-6', BASE_COMMIT = 'd5b6122';
const BGM_SECS = +(process.env.BGM_SECS || 60);
fs.mkdirSync(OUT, { recursive: true });
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.png': 'image/png', '.jpg': 'image/jpeg', '.webmanifest': 'application/manifest+json' };
let serverUp = true, marker = '';
const srv = http.createServer((req, res) => {
  if (!serverUp) { req.socket.destroy(); return; }
  let u = decodeURIComponent(req.url.split('?')[0]);
  if (!u.startsWith(BASE)) { res.writeHead(404); return res.end(); }
  u = u.slice(BASE.length) || 'index.html';
  fs.readFile(path.join(ROOT, u), (e, d) => {
    if (e) { res.writeHead(404); return res.end(); }
    if (u === 'index.html' && marker) d = Buffer.from(d.toString().replace('</body>', `<div id="__marker">${marker}</div></body>`));
    res.writeHead(200, { 'Content-Type': MIME[path.extname(u)] || 'application/octet-stream', 'Cache-Control': 'no-cache' }); res.end(d);
  });
}).listen(PORT);
const URL0 = `http://localhost:${PORT}${BASE}`;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const report = { pass: [], fail: [] }, metrics = {};
const ok = (name, cond, info) => { (cond ? report.pass : report.fail).push(name + (info !== undefined ? ' :: ' + JSON.stringify(info) : '')); console.log((cond ? '  ✅ ' : '  ❌ ') + name + (info !== undefined ? '  ' + JSON.stringify(info).slice(0, 600) : '')); };
const VPS = [{ name: 'phone', w: 390, h: 844, mobile: true }, { name: 'tab1024', w: 1024, h: 768, mobile: true }, { name: 'tab1280', w: 1280, h: 800, mobile: false }];
const OLD12 = ['unlocked', 'stars', 'snd', 'cur', 'coins', 'inv', 'skins', 'skin', 'hunt', 'maze', 'fc', 'hint'];

// ── 옛 저장 fixture 3종 ──
const FX1 = { key: 'policeThiefEscape_v1', save: { unlocked: 6, stars: [3, 2, 3, 1, 2], snd: true, cur: null } }; // 구 9단계 시절(v1 키만)
const FX2 = { key: 'policeThiefEscape_v2', save: { unlocked: 4, stars: [3, 2, 1, 0], snd: true, cur: null, coins: 120, inv: { cloak: 1, donut: 2, shoes: 0, box: 1 },
  skins: { thief: ['classic', 'ninja'], police: ['classic'] }, skin: { thief: 'ninja', police: 'classic' }, hunt: [1], maze: [2], fc: { lv: { 0: true, 1: true, 2: true }, maze: { 0: true }, hunt: { 0: true } }, hint: true } };
const FX3 = { key: 'policeThiefEscape_v2', save: { unlocked: 18, stars: Array(18).fill(3), snd: false, cur: { lv: 4, keys: [true], st: [false, false, false], items: [false, false, false], gems: [], inv: { cloak: 3, donut: 4, shoes: 5, box: 2 }, hp: 3, doors: [] },
  coins: 2345, inv: { cloak: 3, donut: 4, shoes: 5, box: 2 }, skins: { thief: ['classic', 'ninja', 'golden'], police: ['classic', 'cyber', 'detective'] }, skin: { thief: 'golden', police: 'detective' },
  hunt: [3, 3, 3], maze: [3, 3, 3], fc: { lv: Object.fromEntries([...Array(18).keys()].map(i => [i, true])), maze: { 0: true, 1: true, 2: true }, hunt: { 0: true, 1: true, 2: true } }, hint: false } };
const EXPECT = { 1: { ids: ['p_first', 's_heart3'], coin: 0 }, 2: { ids: ['p_first', 's_heart3', 'p_maze', 'p_hunt'], coin: 0 },
  3: { ids: ['p_first', 'p_lv6', 'p_lv9', 'p_lv12', 'p_lv18', 'p_maze', 'p_bigmaze', 'p_hunt', 's_heart3', 's_maze0', 's_hunt3', 's_stars20', 's_all3_12'], coin: 100 } };

async function newPage(browser, vp, opts = {}) {
  const ctx = await browser.newContext({ viewport: { width: vp.w, height: vp.h }, isMobile: vp.mobile, hasTouch: vp.mobile, deviceScaleFactor: 1, serviceWorkers: opts.sw ? 'allow' : 'block' });
  const page = await ctx.newPage();
  const errs = { console: [], page: [] };
  page.on('console', m => { if (m.type() === 'error') errs.console.push(m.text()); });
  page.on('pageerror', e => errs.page.push(String(e)));
  return { ctx, page, errs };
}
async function boot(page, fx) {
  await page.goto(URL0, { waitUntil: 'load' });
  await page.evaluate(f => { localStorage.clear(); if (f) localStorage.setItem(f.key, JSON.stringify(f.save)); }, fx || null);
  await page.reload({ waitUntil: 'load' });
  await page.waitForFunction(() => window.__game);
  await sleep(250);
}
const noHScroll = page => page.evaluate(() => ({ sw: document.documentElement.scrollWidth, iw: innerWidth, ok: document.documentElement.scrollWidth <= innerWidth }));
const shot = (page, name) => page.screenshot({ path: path.join(OUT, name + '.png') });
async function hudOverlap(page, ids) {
  return page.evaluate(ids => {
    const B = {}; for (const i of ids) { const e = document.getElementById(i); if (!e) continue; const cs = getComputedStyle(e); if (cs.display === 'none' || cs.visibility === 'hidden') continue; const b = e.getBoundingClientRect(); if (b.width && b.height) B[i] = b; }
    const W = innerWidth, H = innerHeight, out = [], ov = [];
    for (const i in B) { const b = B[i]; if (b.left < -.5 || b.top < -.5 || b.right > W + .5 || b.bottom > H + .5) out.push(i); }
    const k = Object.keys(B), inter = (a, b) => a.left < b.right - .5 && b.left < a.right - .5 && a.top < b.bottom - .5 && b.top < a.bottom - .5;
    for (let i = 0; i < k.length; i++) for (let j = i + 1; j < k.length; j++) if (inter(B[k[i]], B[k[j]])) ov.push(k[i] + '×' + k[j]);
    return { out, ov, seen: k };
  }, ids);
}
// 스크립트로 단계 클리어(열쇠·보석·아이템·미션 → 탈출구)
async function scriptClear(page, i, opts = {}) {
  return page.evaluate(([i, opts]) => {
    const g = window.__game; g.startLevel(i); g.closeModal(true); const G = g.G; G.safe = 1e9; let steps = 0;
    const run = () => { let n = 0; while (G.state === 'play' && (G.p.path.length || G.p.fx !== G.p.tx || G.p.fy !== G.p.ty) && n++ < 6000) { g.update(0.05); steps++; } };
    for (let guard = 0; guard < 60; guard++) {
      const goals = [].concat(G.keys.filter(k => !k.got).map(o => ({ o, k: 'key' })), G.gems.filter(o => !o.got).map(o => ({ o, k: 'gem' })), G.items.filter(o => !o.got).map(o => ({ o, k: 'item' })), G.st.filter(o => !o.done).map(o => ({ o, k: 'task' })));
      let best = null; for (const t of goals) { const pa = g.pathTo(G.p.tx, G.p.ty, t.o.x, t.o.y, g.canWalk); if (pa && (!best || pa.length < best.pa.length)) best = { ...t, pa }; }
      if (!best) break; G.p.path = best.pa; run(); if (best.k === 'task') { best.o.done = true; g.checkAll(); }
    }
    if (opts.noSafe) G.safe = 0;
    const pe = g.pathTo(G.p.tx, G.p.ty, G.L.ex, G.L.ey, g.canWalk); if (pe) { G.p.path = pe; run(); }
    return { state: G.state, steps, stars: g.SAVE.stars[i], title: document.getElementById('mtitle').textContent, btns: [...document.querySelectorAll('#mbody button')].map(b => b.textContent.trim()), finale: !!document.getElementById('finale') };
  }, [i, opts]);
}

(async () => {
  const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
  const errTotals = {};
  const pushErr = (name, P) => { errTotals[name] = { console: P.errs.console.length, page: P.errs.page.length, list: P.errs.console.concat(P.errs.page).slice(0, 5) }; };

  // ── 0. 정적 기준선 ──
  console.log('\n=== 0. 정적 기준선 ===');
  {
    const grab = src => src.slice(src.indexOf('/*LEVELS*/') + 10, src.indexOf('/*END*/')).replace('const LEVELS=', '(').trim().replace(/;$/, '') + ')';
    const oldSrc = execSync(`git show ${BASE_COMMIT}:index.html`, { cwd: ROOT }).toString('utf8'), newSrc = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
    const oldL = eval(grab(oldSrc)), newL = eval(grab(newSrc));
    const rawSame = oldSrc.slice(oldSrc.indexOf('/*LEVELS*/'), oldSrc.indexOf('/*END*/')) === newSrc.slice(newSrc.indexOf('/*LEVELS*/'), newSrc.indexOf('/*END*/'));
    ok(`정적: LEVELS 1~18 JSON == TASK 002 머지 커밋(${BASE_COMMIT}) · /*LEVELS*/~/*END*/ 원문도 한 글자 같음`, oldL.length === 18 && newL.length === 18 && JSON.stringify(oldL) === JSON.stringify(newL) && rawSame, { old: oldL.length, now: newL.length, rawSame });
    const cm = execSync('node tests/check-maps.js', { cwd: ROOT }).toString();
    ok('정적: node tests/check-maps.js → ALL MAPS OK (18)', /ALL MAPS OK \(18\)/.test(cm));
    const sw = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8'), code = sw.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
    ok(`정적: sw.js CACHE_NAME='${CACHE}' · cache.addAll 미사용 · AbortController 유지`, sw.includes(`CACHE_NAME = '${CACHE}'`) && !/\.addAll\s*\(/.test(code) && /AbortController/.test(code));
    const scripts = [...newSrc.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]); let synErr = 0; scripts.forEach(s => { try { new Function(s); } catch (e) { synErr++; } });
    ok('정적: 인라인 <script> 구문 오류 0', synErr === 0 && scripts.length === 3, { scripts: scripts.length, synErr });
    ok('정적: 실패 문구 기존 그대로(DEAD_MSG 상수)', newSrc.includes("const DEAD_MSG='총에 3번 맞았어요. 처음부터 다시 해 볼까?'") && newSrc.includes("openModal('💥 쓰러졌다!',DEAD_MSG"));
    ok('정적: 외부 URL(CDN) 없음', !/(src|href)\s*=\s*["']https?:/i.test(newSrc));
  }

  // ── 1. 화면 크기별 기본 · 화면 회귀 · 가로 스크롤 · 새 버튼 ──
  console.log('\n=== 1. 화면 크기별 ===');
  const OLD_NAMES = ['G', 'SAVE', 'startHunt', 'startMaze', 'startLevel', 'genMaze', 'MAZES', 'copPass', 'pathTo', 'canWalk', 'cam', 'TS', 'update', 'LEVELS', 'SKIN_DEFS', 'SPR', 'framesFor', 'openShop', 'renderShop', 'buyTool', 'buySkin', 'updateLobby', 'awardCoins', 'useItem', 'whistle', 'win', 'huntWin', 'show', 'showHuntMenu', 'showMazeMenu', 'openModal', 'closeModal', 'screen', 'ITEMS', 'TASKS', 'input', 'STAT', 'skinOf', 'checkAll', 'arrive', 'loadSave', 'writeSave', 'draw', 'COIN_BY_STAR', 'FIRST_BONUS', 'finaleFX'];
  const NEW_NAMES = ['STICKERS', 'grantSticker', 'openStickerBook', 'MUGUNGHWA', 'startMugunghwa', 'BGM', 'exportSave', 'importSave'];
  for (const vp of VPS) {
    const P = await newPage(browser, vp); const { page } = P;
    await boot(page, { key: 'policeThiefEscape_v2', save: Object.assign({}, FX2.save, { ext: { v: 1, stk: { p_first: 1, s_heart3: 1, f_banana: 1, p_maze: 1, s_gems10: 1 }, cnt: {}, mg: { best: 2, plays: 3 }, opt: { bgm: true } } }) });
    const base = await page.evaluate(([o, n]) => { const g = window.__game; return { missOld: o.filter(k => !(k in g)), missNew: n.filter(k => !(k in g)), lv: g.LEVELS.length, items: Object.keys(g.ITEMS), skins: Object.keys(g.SKIN_DEFS.thief).length + Object.keys(g.SKIN_DEFS.police).length, stk: g.STICKERS.length, ids: new Set(g.STICKERS.map(s => s.id)).size, mugW: g.MUGUNGHWA.map[0].length, mugH: g.MUGUNGHWA.map.length, inLevels: g.LEVELS.includes(g.MUGUNGHWA) }; }, [OLD_NAMES, NEW_NAMES]);
    ok(`[${vp.name}] __game 기존 이름 전부 + 새 이름 8개 · LEVELS 18 · ITEMS 5종 · SKIN 6 · STICKERS 24(고유 id) · 무궁화 22×7(LEVELS 밖)`, !base.missOld.length && !base.missNew.length && base.lv === 18 && base.items.join() === 'cloak,donut,shoes,box,banana' && base.skins === 6 && base.stk === 24 && base.ids === 24 && base.mugW === 22 && base.mugH === 7 && !base.inLevels, base);
    const lob = await page.evaluate(() => { const r = id => { const b = document.getElementById(id).getBoundingClientRect(); return { h: Math.round(b.height), w: Math.round(b.width), top: Math.round(b.top), bottom: Math.round(b.bottom) }; }; return { stk: r('tStk'), play: r('tPlay'), cnt: document.getElementById('stkCount').textContent, sub: document.querySelector('#tPlay small').textContent, sameRow: Math.abs(document.getElementById('tStk').getBoundingClientRect().top - document.getElementById('tPlay').getBoundingClientRect().top) < 1, H: innerHeight }; });
    const hs0 = await noHScroll(page); await shot(page, `01-lobby-${vp.name}`);
    ok(`[${vp.name}] 로비 📒 스티커북·🎡 놀이터 버튼(높이 ≥56, 같은 줄, N/24·새 놀이!) · 가로 스크롤 0`, lob.stk.h >= 56 && lob.play.h >= 56 && lob.sameRow && lob.cnt === '5/24' && lob.sub === '새 놀이!' && hs0.ok, { lob, hs0 });
    // 화면 회귀: 단계 선택·상점·놀이 방법·백업·스티커북·놀이터·단계·미로·도둑 잡기·무궁화(경찰/아빠)
    const screens = [];
    const check = async (name, fn, extra) => { await page.evaluate(fn); await sleep(250); const hs = await noHScroll(page); await shot(page, `02-${name}-${vp.name}`); const ex = extra ? await page.evaluate(extra) : null; screens.push({ name, hs: hs.ok, ex }); return ex; };
    await check('levels', () => { window.__game.show('levels'); }, () => document.querySelectorAll('#lvgrid .lv').length);
    await check('shop-tools', () => { const g = window.__game; g.show('title'); g.openShop('tools'); }, () => [...document.querySelectorAll('#mbody .toolrow')].map(r => r.querySelector('.ic').textContent + r.querySelector('.buybtn').textContent));
    await check('help', () => { const g = window.__game; g.closeModal(true); g.showHelp(); }, () => { const a = document.getElementById('bgmBtn').getBoundingClientRect(), b = document.getElementById('backupBtn').getBoundingClientRect(); return { bgm: document.getElementById('bgmBtn').textContent, bh: Math.round(a.height), kh: Math.round(b.height) }; });
    await check('backup', () => { document.getElementById('backupBtn').click(); }, () => ({ ta: !!document.getElementById('bkText'), note: document.querySelector('.bk-note').textContent }));
    await check('stickerbook', () => { const g = window.__game; g.closeModal(true); g.openStickerBook(); document.querySelectorAll('#stkGrid .stkc')[0].click(); }, () => { const gr = document.getElementById('stkGrid'), cols = getComputedStyle(gr).gridTemplateColumns.split(' ').length, cells = [...gr.children], off = cells.filter(c => c.classList.contains('off')), on = cells.filter(c => !c.classList.contains('off')); const f = off[0] && getComputedStyle(off[0].firstChild); return { cols, n: cells.length, on: on.length, minH: Math.min(...cells.map(c => c.getBoundingClientRect().height)), offFilter: f && f.filter, offOp: f && f.opacity, top: document.getElementById('stkTop').textContent, mbOverflowX: document.getElementById('mbox').scrollWidth <= document.getElementById('mbox').clientWidth }; });
    await check('playground', () => { const g = window.__game; g.closeModal(true); g.showPlayground(); }, () => ({ rec: document.getElementById('mugRec').textContent, bot: Math.round(document.getElementById('mugBot').getBoundingClientRect().height), dad: Math.round(document.getElementById('mugDad').getBoundingClientRect().height) }));
    const sb = screens.find(s => s.name === 'stickerbook').ex, pg = screens.find(s => s.name === 'playground').ex, hp = screens.find(s => s.name === 'help').ex, shop = screens.find(s => s.name === 'shop-tools').ex;
    ok(`[${vp.name}] 상점 도구 4번째 🍌 🪙 30`, shop.length === 4 && shop[3] === '🍌🪙 30', shop);
    ok(`[${vp.name}] 놀이 방법: 🎵 음악·💾 저장 백업 버튼(≥44px)`, hp.bgm === '🎵 음악 켜짐' && hp.bh >= 44 && hp.kh >= 44, hp);
    ok(`[${vp.name}] 스티커북: ${vp.w >= 760 ? 6 : 4}열 · 24칸 · 획득 5 컬러/미획득 회색(grayscale·.35) · 칸 ≥56px · 탭 → 크게+이름 · 모달 가로 넘침 0`, sb.cols === (vp.w >= 760 ? 6 : 4) && sb.n === 24 && sb.on === 5 && sb.minH >= 56 && /grayscale\(1\)/.test(sb.offFilter) && Math.abs(+sb.offOp - .35) < .01 && sb.top.includes('첫 탈출') && sb.mbOverflowX, sb);
    ok(`[${vp.name}] 놀이터 메뉴: 최고 기록 · 시작 버튼 2개 ≥56px`, pg.rec === '최고 ⭐2 · 3번 놀이' && pg.bot >= 56 && pg.dad >= 56, pg);
    // 게임 화면들
    const gameShot = async (name, fn) => { await page.evaluate(fn); await sleep(450); const hs = await noHScroll(page); const lay = await hudOverlap(page, ['pad', 'right', 'mis', 'tb', 'lvname', 'coinHud', 'hp', 'mugLook']); await shot(page, `03-${name}-${vp.name}`); screens.push({ name, hs: hs.ok, lay }); return lay; };
    await gameShot('stage1', () => { const g = window.__game; g.closeModal(true); g.startLevel(0); g.closeModal(true); });
    await gameShot('stage18', () => { const g = window.__game; g.startLevel(17); g.closeModal(true); });
    const mzLay = await gameShot('maze', () => { const g = window.__game; g.startMaze(1); });
    const mzItems = await page.evaluate(() => { const b = document.getElementById('it_banana'), r = b.getBoundingClientRect(); return { vis: getComputedStyle(document.getElementById('items')).display !== 'none' && r.width > 0, w: Math.round(r.width) }; });
    const huLay = await gameShot('hunt', () => { const g = window.__game; g.startHunt(0); });
    const huItems = await page.evaluate(() => getComputedStyle(document.getElementById('items')).display);
    ok(`[${vp.name}] 미로: 🍌 포함 도구 줄 보임(겹침 0) / 도둑 잡기: 도구 줄 숨김`, mzItems.vis && !mzLay.ov.length && !mzLay.out.length && huItems === 'none', { mzItems, mzLay, huItems });
    const mgLay = await gameShot('mug-bot', () => { const g = window.__game; g.startMugunghwa(false); });
    const dadLay = await gameShot('mug-dad', () => { const g = window.__game; g.startMugunghwa(true); });
    const mugFit = await page.evaluate(() => { const g = window.__game, L = g.mugLayout(), pad = document.getElementById('pad').getBoundingClientRect(), btn = document.getElementById('mugLook').getBoundingClientRect(); return { ...L, W: innerWidth, H: innerHeight, padTop: Math.round(pad.top), btnBottom: Math.round(btn.bottom), btnH: Math.round(btn.height), fits: L.ox >= 0 && L.ox + L.mw <= innerWidth && L.oy + L.mh <= pad.top && L.oy > btn.bottom }; });
    ok(`[${vp.name}] 무궁화 22×7 맵 전체 한 화면(카메라 이동 없음) · 👀 버튼 ≥56 · 맵↔패드·버튼 겹침 0 · HUD 겹침 0`, mugFit.fits && mugFit.btnH >= 56 && !mgLay.ov.length && !dadLay.ov.length && !dadLay.out.length, { mugFit, mgLay, dadLay });
    metrics['mugTile_' + vp.name] = mugFit.mts;
    const stageLays = screens.filter(s => s.lay).map(s => ({ n: s.name, ov: s.lay.ov, out: s.lay.out }));
    ok(`[${vp.name}] 모든 화면 가로 스크롤 0 (${screens.length}개) · 게임 HUD 겹침/잘림 0`, screens.every(s => s.hs) && stageLays.every(s => !s.ov.length && !s.out.length), { bad: screens.filter(s => !s.hs).map(s => s.name), stageLays: stageLays.filter(s => s.ov.length || s.out.length) });
    await page.evaluate(() => window.__game.show('title'));
    pushErr('screens-' + vp.name, P); await P.ctx.close();
  }

  // ── 2. T0 옛 저장 3종 호환 ──
  console.log('\n=== 2. 옛 저장 3종 ===');
  for (const [n, fx] of [[1, FX1], [2, FX2], [3, FX3]]) {
    const P = await newPage(browser, VPS[0]); const { page } = P;
    await boot(page, fx); await sleep(700);
    const r = await page.evaluate(() => { const g = window.__game; return { save: JSON.parse(JSON.stringify(g.SAVE)), toast: document.getElementById('toast').textContent, stkCount: document.getElementById('stkCount').textContent, v1: localStorage.getItem('policeThiefEscape_v1'), v2: !!localStorage.getItem('policeThiefEscape_v2') }; });
    const S = r.save, src = fx.save, E = EXPECT[n];
    const fieldDiff = OLD12.filter(k => k in src).filter(k => { if (k === 'inv') { const a = Object.assign({}, S.inv); delete a.banana; return JSON.stringify(a) !== JSON.stringify(Object.assign({ cloak: 0, donut: 0, shoes: 0, box: 0 }, src.inv)); } if (k === 'coins') return S.coins !== src.coins + E.coin; return JSON.stringify(S[k]) !== JSON.stringify(src[k]); });
    const ids = Object.keys(S.ext.stk).filter(k => k[0] !== '_').sort();
    ok(`옛 저장 ${'①②③'[n - 1]}: 기존 필드 값 불변(코인은 소급 마일스톤 +${E.coin}만) · ext{v:1,stk,cnt,mg,opt} 생성 · 무료 바나나 1 · 소급 스티커 ${E.ids.length}장`,
      !fieldDiff.length && S.ext.v === 1 && Object.keys(S.ext).sort().join() === 'cnt,mg,opt,stk,v' && S.inv.banana === 1 && JSON.stringify(ids) === JSON.stringify(E.ids.slice().sort()) && S.ext.opt.bgm === true && S.ext.mg.best === 0 && r.stkCount === `${E.ids.length}/24`,
      { fieldDiff, ids, banana: S.inv.banana, coins: S.coins, r6: S.ext.stk._r6, r12: S.ext.stk._r12 });
    ok(`옛 저장 ${'①②③'[n - 1]}: 로비 토스트 "📒 새 스티커 ${E.ids.length}장이 붙었어요!" 1회${n === 1 ? ' · v1 키 폴백 읽기 + v1 원본 그대로' : ''}`, r.toast.startsWith(`📒 새 스티커 ${E.ids.length}장이 붙었어요!`) && (n !== 1 || (r.v1 === JSON.stringify(src) && r.v2)), { toast: r.toast });
    if (n === 3) ok('옛 저장 ③: 13장 → _r6·_r12 마일스톤 +100코인 (2345 → 2445)', S.coins === 2445 && S.ext.stk._r6 === 1 && S.ext.stk._r12 === 1 && !S.ext.stk._r18, { coins: S.coins });
    // 새로고침 2회 → 중복 지급 0, 토스트 없음
    await page.reload({ waitUntil: 'load' }); await sleep(300); await page.reload({ waitUntil: 'load' }); await sleep(700);
    const r2 = await page.evaluate(() => ({ save: JSON.parse(JSON.stringify(window.__game.SAVE)), toast: document.getElementById('toast').classList.contains('on') ? document.getElementById('toast').textContent : '' }));
    ok(`옛 저장 ${'①②③'[n - 1]}: 새로고침 2회째 중복 지급 0 (코인·바나나·스티커 같음, 토스트 없음)`, JSON.stringify(r2.save) === JSON.stringify(S) && !r2.toast.includes('새 스티커'), { coins: r2.save.coins, banana: r2.save.inv.banana });
    // loadSave()를 테스트에서 다시 불러도 멱등
    const r3 = await page.evaluate(() => { const g = window.__game; g.loadSave(); g.loadSave(); return JSON.stringify(g.SAVE); });
    ok(`옛 저장 ${'①②③'[n - 1]}: loadSave() 재호출 멱등`, r3 === JSON.stringify(S));
    pushErr('oldsave-' + n, P); await P.ctx.close();
  }
  // 새 플레이어 + ext 형이 틀린 저장
  {
    const P = await newPage(browser, VPS[0]); const { page } = P;
    await boot(page, null);
    const a = await page.evaluate(() => { const S = window.__game.SAVE; return { banana: S.inv.banana, v: S.ext.v, stk: Object.keys(S.ext.stk).length, coins: S.coins }; });
    ok('새 플레이어: ext v:0→1 경로로 무료 바나나 1개 · 스티커 0 · 코인 0', a.banana === 1 && a.v === 1 && a.stk === 0 && a.coins === 0, a);
    await boot(page, { key: 'policeThiefEscape_v2', save: Object.assign({}, FX2.save, { inv: Object.assign({ banana: 4 }, FX2.save.inv), ext: { v: 1, stk: 'bad', cnt: { gems: 'x', used: 5 }, mg: { best: 9, plays: 2.4 }, opt: { bgm: 'no' } } }) });
    const b = await page.evaluate(() => JSON.parse(JSON.stringify(window.__game.SAVE)));
    ok('형이 틀린 ext → 기본값으로 교정(stk {}, cnt 숫자 0, used/plays {}, mg.best 0~3, opt.bgm true) · v≥1이라 재지급 없음 · banana 4 유지', JSON.stringify(b.ext.stk) === '{}' && b.ext.cnt.gems === 0 && b.ext.cnt.banana === 0 && JSON.stringify(b.ext.cnt.used) === '{}' && b.ext.mg.best === 3 && b.ext.mg.plays === 2 && b.ext.opt.bgm === true && b.inv.banana === 4, b.ext);
    await boot(page, { key: 'policeThiefEscape_v2', save: Object.assign({}, FX2.save, { ext: 7 }) });
    const c = await page.evaluate(() => ({ v: window.__game.SAVE.ext.v, banana: window.__game.SAVE.inv.banana }));
    ok('ext가 객체가 아님(7) → v:0 기본값으로 만들어 마이그레이션 1회(무료 바나나 1)', c.v === 1 && c.banana === 1, c);
    pushErr('newplayer', P); await P.ctx.close();
  }

  // ── 3. T0 저장 백업 ──
  console.log('\n=== 3. 저장 백업 ===');
  {
    const P = await newPage(browser, VPS[0]); const { page } = P;
    await boot(page, FX3);
    const a = await page.evaluate(() => { const g = window.__game; const ex = g.exportSave(); return { same: ex === localStorage.getItem('policeThiefEscape_v2'), ex }; });
    ok('내보내기 JSON == localStorage 값', a.same);
    const b = await page.evaluate(ex => { const g = window.__game; g.SAVE.coins = 1; g.SAVE.stars = [1]; g.SAVE.inv.banana = 0; g.SAVE.ext.stk = {}; g.SAVE.skin.thief = 'classic'; g.writeSave(); const r = g.importSave(ex); return { r, same: JSON.stringify(g.SAVE) === ex, coins: g.SAVE.coins, stk: Object.keys(g.SAVE.ext.stk).length, skin: g.SAVE.skin.thief, ls: localStorage.getItem('policeThiefEscape_v2') === ex }; }, a.ex);
    ok('불러오기 왕복 → 코인·별·스킨·도구·ext 완전히 같음', b.r.ok && b.same && b.coins === 2445 && b.skin === 'golden' && b.ls, b);
    const bad = await page.evaluate(() => { const g = window.__game, before = localStorage.getItem('policeThiefEscape_v2'); const rs = ['{oops', '', '[]', '123', '"str"', '{"coins":5}', '{"unlocked":"3","stars":[]}', 'null'].map(s => g.importSave(s)); return { all: rs.every(r => !r.ok), same: localStorage.getItem('policeThiefEscape_v2') === before && JSON.stringify(g.SAVE) === before }; });
    ok('잘못된 JSON 8종 불러오기 → 모두 거부, 저장 무변경', bad.all && bad.same, bad);
    // UI 흐름: 놀이 방법 → 💾 저장 백업 → 잘못된 글 → 토스트·무변경 / 올바른 글 → ⭕ 응 → 적용
    await page.click('#tHelp'); await sleep(150); await page.click('#backupBtn'); await sleep(200);
    await shot(page, '04-backup-modal-phone');
    const before = await page.evaluate(() => localStorage.getItem('policeThiefEscape_v2'));
    await page.fill('#bkText', '{"이건":"저장이 아니에요"'); await page.click('text=📥 붙여넣은 저장 불러오기'); await sleep(200);
    const u1 = await page.evaluate(b => ({ toast: document.getElementById('toast').textContent, same: localStorage.getItem('policeThiefEscape_v2') === b, still: document.getElementById('mtitle').textContent }), before);
    ok('백업 UI: 잘못 붙여넣기 → 토스트 안내 · 저장 무변경 · 모달 유지', u1.same && u1.toast.includes('올바르지 않아요') && u1.still.includes('저장 백업'), u1);
    const alt = JSON.parse(before); alt.coins = 999; alt.ext.stk.f_skin = 1;
    await page.fill('#bkText', JSON.stringify(alt)); await page.click('text=📥 붙여넣은 저장 불러오기'); await sleep(200);
    const askT = await page.evaluate(() => document.getElementById('mtitle').textContent);
    await page.click('text=⭕ 응'); await sleep(300);
    const u2 = await page.evaluate(() => ({ coins: window.__game.SAVE.coins, f: window.__game.SAVE.ext.stk.f_skin, screen: window.__game.screen, top: document.getElementById('coinTop').textContent }));
    ok('백업 UI: 올바른 저장 → 확인(⭕ 응/❌ 아니) → 적용(코인 999·스티커 반영, 로비 갱신)', askT.includes('이 저장으로 바꿀까') && u2.coins === 999 && u2.f === 1 && u2.top === '999', { askT, u2 });
    pushErr('backup', P); await P.ctx.close();
  }

  // ── 4. T1 🍌 바나나 ──
  console.log('\n=== 4. 바나나 ===');
  {
    const P = await newPage(browser, VPS[0]); const { page } = P;
    await boot(page, { key: 'policeThiefEscape_v2', save: Object.assign({}, FX2.save, { coins: 100, inv: { cloak: 1, donut: 1, shoes: 1, box: 1, banana: 0 }, ext: { v: 1, stk: {}, cnt: {}, mg: {}, opt: {} } }) });
    await page.click('#tShop'); await sleep(150);
    await page.locator('.toolrow').nth(3).locator('.buybtn').click(); await sleep(150);
    const buy = await page.evaluate(() => ({ coins: window.__game.SAVE.coins, banana: window.__game.SAVE.inv.banana }));
    ok('상점 UI: 🍌 30코인 구매 → SAVE.inv.banana +1, 코인 100→70', buy.coins === 70 && buy.banana === 1, buy);
    await page.evaluate(() => window.__game.closeModal(true));
    // 단계: 경찰 경로 위에 바나나 → 도착 순간 미끄러짐
    const s1 = await page.evaluate(() => {
      const g = window.__game; g.startLevel(0); g.closeModal(true); const G = g.G; G.hurt = 1e9;
      const c = G.cops.find(c => c.state === 'walk' && c.path.length >= 3); const tgt = c.path[2];
      G.p.fx = G.p.tx = G.p.ox = tgt[0]; G.p.fy = G.p.ty = G.p.oy = tgt[1]; G.p.path = [];
      const glow = document.getElementById('it_banana').classList.contains('glow');
      const used = g.useItem('banana'); const again = g.useItem('banana');
      const r = { used, again, banana: G.banana, inv: G.inv.banana, save: g.SAVE.inv.banana, fx: JSON.stringify(G.fx), glow, toast: document.getElementById('toast').textContent };
      // 이어하기 저장에 바나나 없음
      G.inv.banana = 0; window.__doSave = 1; document.getElementById('bSave').click(); r.snap = JSON.stringify(g.SAVE.cur);
      // 플레이어를 시작점으로 돌려놓기 (경찰이 플레이어를 보고 멈추지 않게 안전시간)
      G.p.fx = G.p.tx = G.p.ox = G.start[0]; G.p.fy = G.p.ty = G.p.oy = G.start[1]; G.safe = 1e9;
      return r;
    });
    ok('단계: useItem(banana) → G.banana 설치 · 개수 −1(SAVE도) · G.fx 오염 없음 · 첫 만남 반짝임 · 두 번째는 "이미 놓여 있어요"(차감 0)', s1.used === true && s1.again === false && s1.banana && s1.save === 0 && s1.fx === '{"cloak":0,"shoes":0,"box":0}' && s1.glow, s1);
    ok('이어하기 snapshot()에 놓인 바나나 없음', !/"banana":\{/.test(s1.snap) && !/"x":/.test(s1.snap.replace(/"doors":\[.*?\]/, '')), { snap: s1.snap.slice(0, 200) });
    await sleep(100); await shot(page, '05-banana-placed-phone');
    const s2 = await page.evaluate(() => {
      const g = window.__game, G = g.G, c = G.cops.find(c => c.path.length || c.state === 'walk'); let t = 0, slipAt = -1, cop = null;
      for (let i = 0; i < 400 && slipAt < 0; i++) { g.update(.02); t += .02; cop = G.cops.find(c => c.slip > 0); if (cop) slipAt = t; }
      return { slipAt: +slipAt.toFixed(2), state: cop && cop.state, slip: cop && +cop.slip.toFixed(2), banana: G.banana, bub: cop && cop.bub && cop.bub.txt, cnt: g.SAVE.ext.cnt.banana, stk: !!g.SAVE.ext.stk.f_banana, pos: cop && [cop.x, cop.y], toast: document.getElementById('toast').textContent };
    });
    ok('경찰이 바나나 칸에 도착하는 순간 미끄러짐: slip=3 · 바나나 사라짐 · 😵 · ext.cnt.banana 1 · f_banana 스티커 · 토스트', s2.slipAt > 0 && s2.slip > 2.9 && !s2.banana && s2.bub === '😵' && s2.cnt === 1 && s2.stk && s2.toast.includes('경찰이 넘어졌다'), s2);
    await page.evaluate(() => { const G = window.__game.G, c = G.cops.find(c => c.slip > 0); G.state = 'paused'; G.p.fx = G.p.tx = G.p.ox = c.tx; G.p.fy = G.p.ty = G.p.oy = c.ty + (window.__game.canWalk(c.tx, c.ty + 1) ? 1 : -1); }); await sleep(150); await shot(page, '05-banana-slip-phone');
    // 미끄러지는 동안: 플레이어를 경찰 바로 앞에 세워도 시야·사격·미터·발소리 0, 이동 0
    const s3 = await page.evaluate(() => {
      const g = window.__game, G = g.G; G.state = 'play'; const c = G.cops.find(c => c.slip > 0), pos = [c.x, c.y];
      // 경찰 바로 옆 걸을 수 있는 칸에 플레이어 (안전시간 0)
      const nb = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => [c.x + dx, c.y + dy]).find(([x, y]) => g.canWalk(x, y));
      G.p.fx = G.p.tx = G.p.ox = nb[0]; G.p.fy = G.p.ty = G.p.oy = nb[1]; G.safe = 0; G.fx = { cloak: 0, shoes: 0, box: 0 };
      let seen = 0, meter = 0, hear = 0, moved = 0, rot = new Set(), t = 0; const b0 = G.bullets.length;
      while (c.slip > 0 && t < 3.5) { G.p.moving = true; g.update(.05); t += .05; if (c.sees) seen++; if (c.meter > 0) meter++; if (c.hear) hear++; if (c.x !== pos[0] || c.y !== pos[1]) moved++; rot.add(Math.floor((3 - Math.max(0, c.slip)) / .75) % 4); }
      const after = { state: c.state, slip: c.slip, path: c.path.length };
      return { seen, meter, hear, moved, newBullets: G.bullets.length - b0, t: +t.toFixed(2), rot: [...rot].sort(), after, alarm: G.alarm };
    });
    ok('미끄러지는 3초 동안: 시야 0 · 사격 0 · meter 0 · 발소리 0 · 이동 0 · 90도×4 회전 단계 · 끝나면 순찰 복귀(walk/home)', s3.seen === 0 && s3.meter === 0 && s3.hear === 0 && s3.moved === 0 && s3.newBullets === 0 && s3.t >= 2.85 && s3.t <= 3.1 && s3.rot.join() === '0,1,2,3' && ['walk', 'home'].includes(s3.after.state) && s3.after.slip === 0, s3);
    await page.evaluate(() => { const G = window.__game.G; G.safe = 1e9; G.p.fx = G.p.tx = G.p.ox = G.start[0]; G.p.fy = G.p.ty = G.p.oy = G.start[1]; for (let i = 0; i < 10; i++) window.__game.update(.05); G.state = 'paused'; }); await sleep(150); await shot(page, '05-banana-recovered-phone');
    // 미로
    const m1 = await page.evaluate(() => {
      const g = window.__game; g.startMaze(0); const G = g.G; G.inv.banana = 1; G.safe = 1e9;
      let c = null, tile = null; for (let tries = 0; tries < 30 && !tile; tries++) { c = G.cops.find(x => x.path.length >= 4); if (c) tile = c.path[3]; else for (let i = 0; i < 5; i++) g.update(.05); }
      G.p.fx = G.p.tx = G.p.ox = tile[0]; G.p.fy = G.p.ty = G.p.oy = tile[1]; G.p.path = [];
      const used = g.useItem('banana'); G.p.fx = G.p.tx = G.p.ox = G.start[0]; G.p.fy = G.p.ty = G.p.oy = G.start[1];
      let slipped = null; for (let i = 0; i < 600 && !slipped; i++) { g.update(.02); slipped = G.cops.find(x => x.slip > 0); }
      if (!slipped) return { used, slipped: false };
      // 넘어진 경찰에 닿아도 안 잡힘
      G.cops = [slipped]; G.safe = 0; let caught = 0, seen = 0; const cnt0 = G.catches;
      while (slipped.slip > 0) { G.p.fx = G.p.tx = G.p.ox = slipped.x; G.p.fy = G.p.ty = G.p.oy = slipped.y; g.update(.05); if (G.state !== 'play') { caught++; break; } if (slipped.sees) seen++; }
      return { used, slipped: true, caught, seen, catches: G.catches - cnt0, after: slipped.state, pathAfter: slipped.path.length };
    });
    ok('미로: 바나나 설치 → 경찰 미끄러짐 → 넘어진 경찰에 닿아도 안 잡힘(무적) · 시야 0 · 3초 뒤 roam 복귀', m1.used && m1.slipped && m1.caught === 0 && m1.catches === 0 && m1.seen === 0 && m1.after === 'roam', m1);
    // 도둑 잡기: 차감·설치 0
    const h1 = await page.evaluate(() => { const g = window.__game; g.startHunt(0); const G = g.G; G.inv.banana = 2; const s0 = g.SAVE.inv.banana; const r = g.useItem('banana'); return { r, inv: G.inv.banana, save: g.SAVE.inv.banana === s0, banana: G.banana, toast: document.getElementById('toast').textContent, hidden: getComputedStyle(document.getElementById('items')).display }; });
    ok('도둑 잡기: useItem(banana) → false · 개수·저장 불변 · 설치 0 · 토스트 · 도구 줄 숨김', h1.r === false && h1.inv === 2 && h1.save && !h1.banana && h1.toast === '도둑 잡기에서는 바나나를 쓸 수 없어요' && h1.hidden === 'none', h1);
    // 놓을 수 없는 칸(덤불)
    const n1 = await page.evaluate(() => { const g = window.__game; g.startLevel(0); g.closeModal(true); const G = g.G; G.inv.banana = 1; let L = null; G.t.forEach((r, y) => r.forEach((c, x) => { if (c === 'L' && !L) L = [x, y]; })); G.p.fx = G.p.tx = L[0]; G.p.fy = G.p.ty = L[1]; const r = g.useItem('banana'); return { r, inv: G.inv.banana, toast: document.getElementById('toast').textContent }; });
    ok('경찰이 못 지나가는 칸(덤불) → "여기에는 놓을 수 없어요" · 차감 0', n1.r === false && n1.inv === 1 && n1.toast === '여기에는 놓을 수 없어요', n1);
    pushErr('banana', P); await P.ctx.close();
  }

  // ── 5. T2 표정 말풍선 · BGM · 춤 ──
  console.log('\n=== 5. 표정 · BGM · 춤 ===');
  {
    const P = await newPage(browser, VPS[1]); const { page } = P;
    await boot(page, { key: 'policeThiefEscape_v2', save: Object.assign({}, FX2.save, { snd: true, ext: { v: 1, stk: {}, cnt: {}, mg: {}, opt: { bgm: true } } }) });
    const bub = await page.evaluate(() => {
      const g = window.__game, out = {};
      const freshLv = i => { g.startLevel(i); g.closeModal(true); const G = g.G; G.hurt = 1e9; return G; };
      const put = (G, x, y) => { G.p.fx = G.p.tx = G.p.ox = x; G.p.fy = G.p.ty = G.p.oy = y; G.p.path = []; G.p.moving = false; };
      // 💤 guard 진입
      let G = freshLv(0); G.safe = 1e9; let c = G.cops[0]; c.state = 'home'; c.path = []; c.x = c.tx; c.y = c.ty; g.update(.02); out.zz = c.state + ':' + (c.bub && c.bub.txt);
      // 1.2초 또렷 + 0.4초 흐려짐 → 1.6초 뒤 소멸
      let t = 0; while (c.bub && t < 3) { g.update(.02); t += .02; } out.zzLife = +t.toFixed(2);
      // 😠 발견 + 😱 들킴 (경찰 바로 앞 2칸)
      G = freshLv(0); c = G.cops[0]; c.state = 'guard'; c.path = []; c.x = c.tx; c.y = c.ty;
      const dirs = [[1, 0], [0, 1], [-1, 0], [0, -1]]; let spot = null;
      for (const [dx, dy] of dirs) { if (g.canWalk(c.x + dx, c.y + dy) && g.canWalk(c.x + 2 * dx, c.y + 2 * dy)) { spot = [c.x + 2 * dx, c.y + 2 * dy, Math.atan2(dy, dx)]; break; } }
      c.ang = c.tang = spot[2]; c.gt = 99; put(G, spot[0], spot[1]); G.safe = 0; g.update(.02);
      out.angry = c.bub && c.bub.txt; out.scream = G.pbub && G.pbub.txt; out.alarm = G.alarm;
      // ❓ 발소리 (등 뒤에서 움직임)
      G = freshLv(0); c = G.cops[0]; c.state = 'guard'; c.path = []; c.x = c.tx; c.y = c.ty; c.gt = 99; G.safe = 0;
      let back = null; for (const [dx, dy] of dirs) { if (g.canWalk(c.x + dx, c.y + dy)) { back = [c.x + dx, c.y + dy, Math.atan2(-dy, -dx)]; break; } }
      c.ang = c.tang = back[2]; put(G, back[0], back[1]);
      const nx = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => [back[0] + dx, back[1] + dy]).find(([x, y]) => g.canWalk(x, y) && Math.hypot(x - c.x, y - c.y) < 1.9 && !(x === c.x && y === c.y));
      G.p.path = [nx]; g.update(.02); out.hear = c.hear + ':' + (c.bub && c.bub.txt);
      // 😋 도넛
      G = freshLv(2); G.safe = 1e9; G.inv.donut = 1; const cop = G.cops[0]; put(G, cop.tx, cop.ty); g.useItem('donut'); g.update(.02);
      const dn = G.cops.find(x => x.state === 'donut' || x.state === 'eat'); out.donut = dn && dn.bub && dn.bub.txt;
      // 캐릭터당 1개: 새 표정이 오면 교체
      if (dn) { dn.bub = { txt: '❓', t: 1.6 }; g.update(.02); out.replace = dn.bub.txt; }
      // 🤫 덤불 진입
      G = freshLv(0); G.safe = 1e9; let L = null; G.t.forEach((r, y) => r.forEach((ch, x) => { if (ch === 'L' && !L) L = [x, y]; }));
      const nb = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => [L[0] + dx, L[1] + dy]).find(([x, y]) => g.canWalk(x, y) && G.t[y][x] !== 'L'); put(G, nb[0], nb[1]); G.p.path = [L];
      for (let i = 0; i < 20; i++) g.update(.02); out.bush = G.pbub && G.pbub.txt;
      // 😆 열쇠
      G = freshLv(0); G.safe = 1e9; const k = G.keys[0]; const pa = g.pathTo(G.p.tx, G.p.ty, k.x, k.y, g.canWalk); G.p.path = pa; let n = 0; while (!k.got && n++ < 2000) g.update(.02); out.key = G.pbub && G.pbub.txt;
      return out;
    });
    ok('표정: 경찰 💤(guard 진입) · 1.2초 또렷+0.4초 흐려짐 후 소멸(≈1.6초)', bub.zz === 'guard:💤' && bub.zzLife >= 1.58 && bub.zzLife <= 1.64, bub);
    ok('표정: 경찰 😠(발견 순간) · 도둑 😱(G.alarm false→true)', bub.angry === '😠' && bub.scream === '😱' && bub.alarm, bub);
    ok('표정: 경찰 ❓(발소리 hear 0→1)', bub.hear === '1:❓', bub);
    ok('표정: 경찰 😋(도넛) · 캐릭터당 1개(새 표정이 오면 교체)', bub.donut === '😋' && bub.replace === '😋', bub);
    ok('표정: 도둑 🤫(덤불 진입) · 😆(열쇠 획득) · 경찰 😵은 바나나 테스트에서 확인', bub.bush === '🤫' && bub.key === '😆', bub);
    // 말풍선 스크린샷: 8종을 한 화면에 (그리기 확인용으로 상태만 세팅 후 일시정지)
    await page.evaluate(() => { const g = window.__game; g.startLevel(3); g.closeModal(true); const G = g.G; G.safe = 1e9; const em = ['💤', '❓', '😠', '😋', '😵']; G.cops.forEach((c, i) => c.bub = { txt: em[i % 5], t: 1.6 }); G.pbub = { txt: '😱', t: 1.6 }; G.state = 'paused'; });
    await sleep(200); await shot(page, '06-bubbles-cops-player-tab1024');
    for (const e of ['🤫', '😆']) { await page.evaluate(e => { window.__game.G.pbub = { txt: e, t: 1.6 }; }, e); await sleep(120); await shot(page, `06-bubble-${e === '🤫' ? 'bush' : 'key'}-tab1024`); }
    await page.evaluate(() => { window.__game.G.state = 'play'; });

    // BGM 전환 (실제 rAF 프레임으로 측정)
    const waitPat = async (want, max = 1500) => { const t0 = Date.now(); while (Date.now() - t0 < max) { const p = await page.evaluate(() => window.__game.BGM.pattern); if (p === want) return Date.now() - t0; await sleep(20); } return -1; };
    const bg = {};
    await page.evaluate(() => { const g = window.__game; g.startLevel(0); g.closeModal(true); const G = g.G; G.safe = 1e9; G.hurt = 1e9; });
    bg.sneak = await waitPat('sneak'); await sleep(500); bg.notes0 = await page.evaluate(() => window.__game.BGM.notes); bg.bpmS = await page.evaluate(() => window.__game.BGM.bpm);
    // 쫓김: 경찰 시야 안으로
    await page.evaluate(() => { const g = window.__game, G = g.G, c = G.cops[0]; c.state = 'guard'; c.path = []; c.x = c.tx; c.y = c.ty; c.gt = 99; c.pause = 0;
      for (const [dx, dy] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) if (g.canWalk(c.x + dx, c.y + dy) && g.canWalk(c.x + 2 * dx, c.y + 2 * dy)) { c.ang = c.tang = Math.atan2(dy, dx); G.p.fx = G.p.tx = G.p.ox = c.x + 2 * dx; G.p.fy = G.p.ty = G.p.oy = c.y + 2 * dy; break; }
      G.safe = 0; window.__t0 = performance.now(); });
    bg.chase = await waitPat('chase'); bg.bpmC = await page.evaluate(() => window.__game.BGM.bpm);
    await page.evaluate(() => { const G = window.__game.G; G.safe = 1e9; G.exitOpen = true; });
    bg.exit = await waitPat('exit'); bg.bpmE = await page.evaluate(() => window.__game.BGM.bpm);
    await page.evaluate(() => { window.__game.G.exitOpen = false; });
    bg.back = await waitPat('sneak');
    // 모달 열림 → 음량 40%
    await page.evaluate(() => window.__game.openModal('테스트', '', () => {})); await sleep(200); bg.duck = await page.evaluate(() => window.__game.BGM.duck);
    await page.evaluate(() => window.__game.closeModal(true)); await sleep(200); bg.duck2 = await page.evaluate(() => window.__game.BGM.duck);
    // 🔊 끄면 BGM 완전 정지 + 효과음도 무음 / 다시 켜면 재개
    await page.click('#bSnd'); bg.sndOff = await waitPat('off'); bg.sndOffEnabled = await page.evaluate(() => window.__game.BGM.enabled);
    const n1 = await page.evaluate(() => window.__game.BGM.notes); await sleep(600); bg.notesWhileOff = (await page.evaluate(() => window.__game.BGM.notes)) - n1;
    await page.click('#bSnd'); bg.sndOn = await waitPat('sneak');
    // 음악만 끄기(ext.opt.bgm=false) → BGM off, 효과음 설정(SAVE.snd)은 유지
    await page.evaluate(() => { window.__game.SAVE.ext.opt.bgm = false; }); bg.bgmOff = await waitPat('off'); bg.sndKept = await page.evaluate(() => window.__game.SAVE.snd);
    await page.evaluate(() => { window.__game.SAVE.ext.opt.bgm = true; }); bg.bgmOn = await waitPat('sneak');
    // 화면 숨김 → 정지, 돌아오면 재개
    await page.evaluate(() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); document.dispatchEvent(new Event('visibilitychange')); });
    bg.hidden = await page.evaluate(() => window.__game.BGM.pattern);
    await page.evaluate(() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => false }); document.dispatchEvent(new Event('visibilitychange')); });
    bg.visible = await page.evaluate(() => window.__game.BGM.pattern);
    // 로비 → 무음
    await page.evaluate(() => window.__game.show('title')); bg.lobby = await waitPat('off');
    ok(`BGM 단계: 살금 90bpm → 쫓김 150bpm → 출구 120bpm → 살금, 각 전환 ≤300ms · notes 증가`, bg.sneak >= 0 && bg.bpmS === 90 && bg.chase >= 0 && bg.chase <= 300 && bg.bpmC === 150 && bg.exit >= 0 && bg.exit <= 300 && bg.bpmE === 120 && bg.back >= 0 && bg.back <= 300 && bg.notes0 > 0, bg);
    ok('BGM: 모달 열림 40% → 닫으면 100%', bg.duck === .4 && bg.duck2 === 1, { duck: bg.duck, duck2: bg.duck2 });
    ok('BGM: 🔊 끄면 off·예약 음 0(효과음도 SAVE.snd=false로 무음) → 켜면 재개 · 음악만 끄기 → off(효과음 유지) → 켜면 재개', bg.sndOff >= 0 && !bg.sndOffEnabled && bg.notesWhileOff === 0 && bg.sndOn >= 0 && bg.bgmOff >= 0 && bg.sndKept === true && bg.bgmOn >= 0, bg);
    ok('BGM: 화면 숨김(visibilitychange) → 즉시 off · 돌아오면 재개 · 로비 → off', bg.hidden === 'off' && bg.visible === 'sneak' && bg.lobby >= 0, bg);
    metrics.bgm = bg;
    // 미로 규칙
    const mz = {};
    await page.evaluate(() => { const g = window.__game; g.startMaze(0); g.G.safe = 1e9; }); mz.sneak = await waitPat('sneak');
    await page.evaluate(() => { const G = window.__game.G; let best = null; for (let y = 0; y < G.h; y++) for (let x = 0; x < G.w; x++) if (G.t[y][x] === '.') { const d = Math.hypot(x - G.L.ex, y - G.L.ey); if (d > 2 && d < 6 && (!best || d < best[2])) best = [x, y, d]; } G.p.fx = G.p.tx = G.p.ox = best[0]; G.p.fy = G.p.ty = G.p.oy = best[1]; });
    mz.exit = await waitPat('exit');
    mz.chaseNote = await page.evaluate(() => { const G = window.__game.G; G.p.fx = G.p.tx = G.p.ox = G.start[0]; G.p.fy = G.p.ty = G.p.oy = G.start[1]; G.cops.forEach(c => { c.sees = true; }); const w = window.__game.BGM.want; G.cops.forEach(c => { c.sees = false; }); return w; }); // 경찰이 보는 상태의 규칙
    // 도둑 잡기 규칙: flee 중이면 쫓김
    await page.evaluate(() => { window.__game.startHunt(0); }); mz.hSneak = await waitPat('sneak');
    await page.evaluate(() => { const G = window.__game.G, c = G.cops[0]; c.freeze = 99; c.state = 'flee'; });
    mz.hChase = await waitPat('chase');
    ok('BGM 미로: 살금 → 출구 가까이(ed<8) 출구 열림 · 경찰이 보면 쫓김 / 도둑 잡기: flee 중 쫓김 · 평소 살금', mz.sneak >= 0 && mz.exit >= 0 && mz.exit <= 300 && mz.chaseNote === 'chase' && mz.hSneak >= 0 && mz.hChase >= 0 && mz.hChase <= 300, mz);
    // 연속 재생 안정성
    await page.evaluate(() => { const g = window.__game; g.startLevel(0); g.closeModal(true); const G = g.G; G.safe = 1e9; G.hurt = 1e9; G.exitOpen = true; });
    await waitPat('exit');
    const st0 = await page.evaluate(() => ({ n: window.__game.BGM.notes, mem: performance.memory ? performance.memory.usedJSHeapSize : 0, t: performance.now() }));
    const samples = []; for (let s = 0; s < BGM_SECS; s += 10) { await sleep(10000); samples.push(await page.evaluate(() => window.__game.BGM.notes)); }
    const st1 = await page.evaluate(() => ({ n: window.__game.BGM.notes, mem: performance.memory ? performance.memory.usedJSHeapSize : 0, t: performance.now(), pat: window.__game.BGM.pattern }));
    const secs = (st1.t - st0.t) / 1000, rate = (st1.n - st0.n) / secs, expect = 120 / 60 * (8 + 4) / 8; // 출구 패턴: 박당 1음 + 박 절반에 베이스 → 1.5음/박
    const diffs = samples.map((v, i) => v - (i ? samples[i - 1] : st0.n));
    ok(`BGM ${Math.round(secs)}초 연속 재생: 끊김 없음(10초마다 음 수 고르게) · 초당 음 수 = 설계값(${expect.toFixed(1)}) · 힙 증가 < 5MB`, st1.pat === 'exit' && Math.abs(rate - expect) < .3 && diffs.every(d => Math.abs(d - expect * 10) <= 3) && (st1.mem - st0.mem) < 5e6, { secs: +secs.toFixed(1), rate: +rate.toFixed(2), diffs, memMB: +((st1.mem - st0.mem) / 1e6).toFixed(2) });
    metrics.bgmLong = { secs, rate, diffs, memMB: (st1.mem - st0.mem) / 1e6 };
    // 🎉 승리 춤 (단계 + 미로)
    const w1 = await scriptClear(page, 0);
    const d1 = await page.evaluate(() => { const G = window.__game.G; return { span: G.danceUntil - G.dance0, conf: document.querySelectorAll('#confetti span').length, cv: !!document.querySelector('#mbody .dancecv'), bub: G.pbub && G.pbub.txt }; });
    await sleep(250); await shot(page, '07-dance-a-tab1024'); await sleep(330); await shot(page, '07-dance-b-tab1024');
    await page.setViewportSize({ width: 390, height: 844 }); await sleep(200); await shot(page, '07-dance-c-phone');
    await sleep(3300); const d2 = await page.evaluate(() => ({ conf: !!document.getElementById('confetti') }));
    await page.setViewportSize({ width: 1024, height: 768 });
    ok('승리 춤: win() → 3초(danceUntil−dance0=3000ms) · 색종이 22개(모달 위 z) · 모달 안 춤 캔버스 · 😆 · 끝나면 색종이 정리', w1.state === 'win' && d1.span === 3000 && d1.conf === 22 && d1.cv && d1.bub === '😆' && !d2.conf, { w1: w1.state, d1, d2 });
    const mzw = await page.evaluate(() => { const g = window.__game; g.closeModal(true); g.startMaze(0); g.G.safe = 1e9; g.win(); const G = g.G; return { span: G.danceUntil - G.dance0, cv: !!document.querySelector('#mbody .dancecv') }; });
    ok('승리 춤: 미로 win()에도 3초 춤', mzw.span === 3000 && mzw.cv, mzw);
    // 실패 문구 그대로
    const die = await page.evaluate(() => { const g = window.__game; g.closeModal(true); g.startLevel(0); g.closeModal(true); const G = g.G; G.safe = 0; G.hurt = 0; G.hp = 1; const c = G.cops[0]; G.bullets.push({ x: G.p.fx, y: G.p.fy, vx: 0, vy: 0, life: 1 }); g.update(.02); return { title: document.getElementById('mtitle').textContent, hint: document.getElementById('mhint').textContent, state: G.state }; });
    ok('실패 문구: "총에 3번 맞았어요. 처음부터 다시 해 볼까?" 그대로', die.state === 'dead' && die.hint === '총에 3번 맞았어요. 처음부터 다시 해 볼까?', die);
    pushErr('expr-bgm', P); await P.ctx.close();
  }

  // ── 6. T3 스티커 24장 ──
  console.log('\n=== 6. 스티커 ===');
  {
    const P = await newPage(browser, VPS[0]); const { page } = P;
    await boot(page, { key: 'policeThiefEscape_v2', save: { unlocked: 18, stars: [], snd: true, cur: null, coins: 1000, inv: { cloak: 0, donut: 0, shoes: 0, box: 0, banana: 0 }, skins: { thief: ['classic'], police: ['classic'] }, skin: { thief: 'classic', police: 'classic' }, hunt: [], maze: [], fc: { lv: {}, maze: {}, hunt: {} }, hint: true, ext: { v: 1, stk: {}, cnt: {}, mg: {}, opt: { bgm: false } } } });
    const steps = [];
    const step = async (name, expectIds, fn, arg) => {
      const before = await page.evaluate(() => Object.keys(window.__game.SAVE.ext.stk).filter(k => k[0] !== '_'));
      const info = await page.evaluate(fn, arg);
      const after = await page.evaluate(() => Object.keys(window.__game.SAVE.ext.stk).filter(k => k[0] !== '_'));
      const added = after.filter(k => !before.includes(k)).sort();
      const pass = JSON.stringify(added) === JSON.stringify(expectIds.slice().sort());
      steps.push({ name, added, pass }); ok(`스티커 [${name}] → ${expectIds.join(', ')}`, pass, { added, info });
    };
    // 첫 탈출 · 하트3 · 안 들킴 — 실제 1단계 클리어(들키지 않게 안전시간 유지)
    {
      const before = await page.evaluate(() => Object.keys(window.__game.SAVE.ext.stk));
      const r = await scriptClear(page, 0);
      await sleep(200); const fly = await page.evaluate(() => { const f = document.getElementById('stkFly'), cs = getComputedStyle(f); return { on: f.classList.contains('on'), txt: f.textContent, pe: cs.pointerEvents, z: +cs.zIndex, modalZ: +getComputedStyle(document.getElementById('modal')).zIndex, first: f.classList.contains('first'), state: window.__game.G.state }; });
      await shot(page, '08-sticker-fly-first-phone');
      const added = (await page.evaluate(() => Object.keys(window.__game.SAVE.ext.stk))).filter(k => !before.includes(k)).sort();
      ok('스티커 [1단계 실제 클리어: 하트 3·안 들킴] → p_first, s_heart3, s_stealth · "짠! 새 스티커 · 첫 탈출" 알림(크게, pointer-events:none, 모달보다 위) · G.state 그대로', r.state === 'win' && added.join() === 'p_first,s_heart3,s_stealth' && fly.on && fly.txt.includes('짠! 새 스티커 · 첫 탈출') && fly.pe === 'none' && fly.z > fly.modalZ && fly.first && fly.state === 'win', { added, fly });
      await sleep(2000); const q = await page.evaluate(() => document.getElementById('stkFly').textContent); ok('스티커 알림 큐: 1.5초 뒤 다음 장(0.5초 간격)', q.includes('하트 3개로 탈출') || q.includes('안 들키고 탈출'), q);
      await sleep(4000);
    }
    const winLv = i => { const g = window.__game; g.closeModal(true); g.startLevel(i); g.closeModal(true); const G = g.G; G.alarm = false; G.everSeen = true; G.hp = 2; g.win(); return { state: G.state }; };
    await step('6단계 클리어', ['p_lv6'], winLv, 5);
    await step('9단계 클리어', ['p_lv9'], winLv, 8);
    await step('12단계 클리어', ['p_lv12'], winLv, 11);
    await step('18단계 클리어(완주)', ['p_lv18'], winLv, 17);
    await step('별 누적 20 (클리어 후 판정)', ['s_stars20'], () => { const g = window.__game; [1, 2, 3, 4, 6].forEach(i => g.SAVE.stars[i] = 3); g.closeModal(true); g.startLevel(7); g.closeModal(true); g.G.everSeen = true; g.G.hp = 1; g.win(); return g.SAVE.stars.reduce((a, b) => a + (b || 0), 0); });
    await step('12단계까지 모두 별 3', ['s_all3_12'], () => { const g = window.__game; for (let i = 0; i < 12; i++) if (i !== 9) g.SAVE.stars[i] = 3; g.closeModal(true); g.startLevel(9); g.closeModal(true); g.G.everSeen = true; g.G.hp = 3; g.win(); return g.SAVE.stars.slice(0, 12).join(''); });
    await step('미로 첫 탈출(작은, 1번 잡힘)', ['p_maze'], () => { const g = window.__game; g.closeModal(true); g.startMaze(0); g.G.catches = 1; g.win(); return g.SAVE.maze; });
    await step('큰 미로 · 0번 잡힘', ['p_bigmaze', 's_maze0'], () => { const g = window.__game; g.closeModal(true); g.startMaze(2); g.win(); return g.SAVE.maze; });
    await step('도둑 첫 검거(별 2)', ['p_hunt'], () => { const g = window.__game; g.closeModal(true); g.startHunt(0); g.G.time = 100; g.huntWin(); return g.SAVE.hunt; });
    await step('도둑 잡기 별 3', ['s_hunt3'], () => { const g = window.__game; g.closeModal(true); g.startHunt(0); g.G.time = 5; g.huntWin(); return g.SAVE.hunt; });
    await step('보석 누적 10개(실제 보석 줍기)', ['s_gems10'], () => {
      const g = window.__game; let picked = 0, log = [];
      for (let i = 0; i < 18 && g.SAVE.ext.cnt.gems < 10; i++) { g.closeModal(true); g.startLevel(i); g.closeModal(true); const G = g.G; G.safe = 1e9;
        for (let guard = 0; guard < 40 && g.SAVE.ext.cnt.gems < 10; guard++) { let best = null;
          for (const o of G.keys.filter(k => !k.got).concat(G.gems.filter(x => !x.got))) { const pa = g.pathTo(G.p.tx, G.p.ty, o.x, o.y, g.canWalk); if (pa && (!best || pa.length < best.pa.length)) best = { o, pa }; }
          if (!best) break; G.p.path = best.pa; let n = 0; while ((G.p.path.length || G.p.fx !== G.p.tx || G.p.fy !== G.p.ty) && n++ < 3000 && G.state === 'play') g.update(.05); if (best.o.got && !best.o.c) picked++; }
        log.push(i); if (g.SAVE.ext.cnt.gems < 10) g.SAVE.ext.cnt.bush = 0; } // 보석 찾으러 걷다 밟은 덤불 수는 덤불 단계 검증과 섞이지 않게 비움
      return { picked, cnt: g.SAVE.ext.cnt.gems, levels: log };
    });
    await step('미니게임 20번 성공(실제 땅굴 파기 20번)', ['s_tasks20'], async () => {
      const g = window.__game; g.closeModal(true); g.startLevel(1); g.closeModal(true); const G = g.G; let n = 0;
      G.safe = 1e9; G.hurt = 1e9;
      for (let k = 0; k < 20; k++) {
        // 실제 openTask 흐름: 미션 기계 위에 서서 하기 버튼
        const st = G.st.find(s => s.type === 'dig'); st.done = false; G.p.fx = G.p.tx = st.x; G.p.fy = G.p.ty = st.y; G.p.moving = false; document.getElementById('act').click();
        const dig = document.getElementById('dig'); for (let i = 0; i < 26; i++) dig.click(); await new Promise(r => setTimeout(r, 700)); if (st.done) n++; }
      return { n, cnt: g.SAVE.ext.cnt.tasks };
    });
    await step('바나나 첫 미끌', ['f_banana'], () => { const g = window.__game; g.closeModal(true); g.startLevel(1); g.closeModal(true); const G = g.G; G.safe = 1e9; G.inv.banana = 1; const c = G.cops.find(c => c.path.length >= 2); const t = c.path[1]; G.p.fx = G.p.tx = t[0]; G.p.fy = G.p.ty = t[1]; g.useItem('banana'); G.p.fx = G.p.tx = G.start[0]; G.p.fy = G.p.ty = G.start[1]; for (let i = 0; i < 300 && !G.cops.some(c => c.slip > 0); i++) g.update(.02); return g.SAVE.ext.cnt.banana; });
    await step('도넛에 경찰 2명', ['f_donut2'], () => {
      const g = window.__game; for (const lv of [2, 3, 4, 5, 6, 7]) { g.closeModal(true); g.startLevel(lv); g.closeModal(true); const G = g.G; G.safe = 1e9;
        for (let y = 0; y < G.h; y++) for (let x = 0; x < G.w; x++) { if (!g.copPass(x, y)) continue; const n = G.cops.filter(c => { const pa = g.pathTo(c.tx, c.ty, x, y, g.copPass); return pa && pa.length <= 14; }).length; if (n >= 2) { G.inv.donut = 1; G.p.fx = G.p.tx = x; G.p.fy = G.p.ty = y; g.useItem('donut'); return { lv, x, y, n, cnt: g.SAVE.ext.cnt.donut2 }; } } }
      return null; });
    await step('덤불 누적 10번(실제 들어가기 10번)', ['f_bush10'], () => {
      const g = window.__game; g.closeModal(true); g.startLevel(2); g.closeModal(true); const G = g.G; G.safe = 1e9; let L = null; G.t.forEach((r, y) => r.forEach((c, x) => { if (c === 'L' && !L) L = [x, y]; }));
      const nb = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => [L[0] + dx, L[1] + dy]).find(([x, y]) => g.canWalk(x, y) && G.t[y][x] !== 'L');
      for (let k = 0; k < 10; k++) { G.p.fx = G.p.tx = G.p.ox = nb[0]; G.p.fy = G.p.ty = G.p.oy = nb[1]; G.p.moving = false; G.p.path = [L]; for (let i = 0; i < 30; i++) g.update(.02); }
      return g.SAVE.ext.cnt.bush; });
    await step('상자 쓰고 경찰 2칸 안에서 버티기', ['f_box2'], () => {
      const g = window.__game; g.closeModal(true); g.startLevel(3); g.closeModal(true); const G = g.G; G.safe = 0; G.hurt = 1e9; G.inv.box = 1; const c = G.cops[0];
      const nb = [[1, 0], [-1, 0], [0, 1], [0, -1], [2, 0], [0, 2], [-2, 0], [0, -2]].map(([dx, dy]) => [c.tx + dx, c.ty + dy]).find(([x, y]) => g.canWalk(x, y));
      G.p.fx = G.p.tx = G.p.ox = nb[0]; G.p.fy = G.p.ty = G.p.oy = nb[1]; G.p.path = []; G.p.moving = false; g.useItem('box'); g.update(.02); return { box: G.fx.box, cnt: g.SAVE.ext.cnt.boxnear }; });
    await step('호루라기 누적 20번(실제 whistle 20번)', ['f_whistle20'], () => { const g = window.__game; g.closeModal(true); g.startHunt(0); const G = g.G; for (let k = 0; k < 20; k++) { G.wcd = 0; g.whistle(); } G.wcd = 5; g.whistle(); return g.SAVE.ext.cnt.whistle; });
    await step('스킨 갈아입기(상점 구매·자동 착용)', ['f_skin'], () => { const g = window.__game; g.closeModal(true); g.show('title'); g.buySkin('thief', 'ninja'); return g.SAVE.skin.thief; });
    await step('같은 단계 5번 놀기(새로 시작 5번)', ['f_same5'], () => { const g = window.__game; for (let k = 0; k < 5; k++) { g.startLevel(14); g.closeModal(true); } return g.SAVE.ext.cnt.plays; });
    await step('도구 5종 모두 써 보기', ['f_alltools'], () => {
      const g = window.__game; g.closeModal(true); g.startLevel(2); g.closeModal(true); const G = g.G; G.safe = 1e9; Object.assign(G.inv, { cloak: 1, donut: 1, shoes: 1, box: 1, banana: 1 });
      const r = ['cloak', 'shoes', 'box'].map(k => g.useItem(k)); const c = G.cops[0]; G.p.fx = G.p.tx = c.tx; G.p.fy = G.p.ty = c.ty; r.push(g.useItem('donut')); r.push(g.useItem('banana')); return { r, used: g.SAVE.ext.cnt.used }; });
    const fin = await page.evaluate(() => { const g = window.__game, S = g.SAVE; return { n: g.stkCount(), r: ['_r6', '_r12', '_r18', '_r24'].map(k => S.ext.stk[k]), cnt: document.getElementById('stkCount').textContent }; });
    ok('스티커 24장 모두 재현 · 마일스톤 _r6/_r12/_r18/_r24 각 1회 기록', fin.n === 24 && fin.r.every(v => v === 1) && steps.every(s => s.pass), fin);
    // 중복 0 · 마일스톤 코인 정확히 +50씩 (순수 grantSticker로 따로 확인)
    const mil = await page.evaluate(() => {
      const g = window.__game; g.SAVE.ext.stk = {}; g.SAVE.coins = 0; const deltas = [];
      for (const s of g.STICKERS) { const c0 = g.SAVE.coins; g.grantSticker(s.id, { silent: true }); deltas.push(g.SAVE.coins - c0); }
      const again = g.STICKERS.map(s => g.grantSticker(s.id)).filter(Boolean).length; return { deltas, total: g.SAVE.coins, again, n: g.stkCount() };
    });
    const expectD = Array(24).fill(0); [5, 11, 17, 23].forEach(i => expectD[i] = 50);
    ok('마일스톤: 6·12·18·24장째에만 +50 (총 +200) · 다시 지급 시도 24번 → 0장(중복 0)', JSON.stringify(mil.deltas) === JSON.stringify(expectD) && mil.total === 200 && mil.again === 0 && mil.n === 24, mil);
    await page.evaluate(() => { const g = window.__game; g.closeModal(true); g.show('title'); }); await sleep(3500);
    await page.evaluate(() => window.__game.openStickerBook()); await sleep(200); await page.click('#stkGrid .stkc:nth-child(17)'); await sleep(100);
    const full = await page.evaluate(() => ({ off: document.querySelectorAll('#stkGrid .stkc.off').length, top: document.getElementById('stkTop').textContent }));
    await shot(page, '09-stickerbook-full-phone');
    ok('스티커북: 전부 획득 → 회색 0 · 🍌 탭 → 크게 "바나나로 첫 미끌"', full.off === 0 && full.top.includes('바나나로 첫 미끌'), full);
    await page.setViewportSize({ width: 1280, height: 800 }); await sleep(250); await shot(page, '09-stickerbook-full-tab1280');
    const cols = await page.evaluate(() => getComputedStyle(document.getElementById('stkGrid')).gridTemplateColumns.split(' ').length);
    ok('스티커북 태블릿 가로 6열', cols === 6, cols);
    // 새로고침 후 같은 장수·코인
    const keep = await page.evaluate(() => JSON.stringify({ s: window.__game.SAVE.ext.stk, c: window.__game.SAVE.coins }));
    await page.reload({ waitUntil: 'load' }); await sleep(400);
    const keep2 = await page.evaluate(() => JSON.stringify({ s: window.__game.SAVE.ext.stk, c: window.__game.SAVE.coins }));
    ok('새로고침 후 스티커·코인 그대로', keep === keep2);
    pushErr('stickers', P); await P.ctx.close();
  }

  // ── 7. T4 🌺 무궁화 ──
  console.log('\n=== 7. 무궁화 ===');
  for (const vp of [VPS[0], VPS[1]]) {
    const P = await newPage(browser, vp); const { page } = P;
    await boot(page, { key: 'policeThiefEscape_v2', save: Object.assign({}, FX2.save, { snd: true, ext: { v: 1, stk: {}, cnt: {}, mg: { best: 0, plays: 0 }, opt: { bgm: true } } }) });
    await page.click('#tPlay'); await sleep(200);
    const menu = await page.evaluate(() => ({ title: document.getElementById('mtitle').textContent, first: document.getElementById('mbody').textContent.includes('술래가 돌아볼 때 멈춰요') }));
    await shot(page, `10-playground-menu-${vp.name}`);
    await page.click('#mugBot'); await sleep(150);
    const st = await page.evaluate(() => { const g = window.__game, G = g.G; return { mug: !!G.L.mug, lv: G.lv, hud: document.getElementById('hud').className, name: document.getElementById('lvname').textContent, hp: G.hp, cops: G.cops.length, exitOpen: G.exitOpen, levels: g.LEVELS.length, btn: getComputedStyle(document.getElementById('mugLook')).display }; });
    ok(`[${vp.name}] 놀이터 → 🤖 경찰이 술래 진입: mug 모드 · lv −1 · hud.mug · 이름 · 경찰 엔티티 0 · 깃발 통과 가능 · 👀 버튼 숨김`, menu.title === '🎡 놀이터' && menu.first && st.mug && st.lv === -1 && /mug/.test(st.hud) && st.name === '🌺 무궁화 꽃이 피었습니다' && st.cops === 0 && st.exitOpen && st.levels === 18 && st.btn === 'none', { menu, st });
    if (vp === VPS[0]) {
      // 실제 프레임 시간으로 단계 기록 (약 14초)
      await sleep(14000);
      const log = await page.evaluate(() => window.__game.G.mug.log);
      const seg = []; for (let i = 0; i + 1 < log.length; i++) seg.push({ ph: log[i].ph, d: +(log[i + 1].t - log[i].t).toFixed(3) });
      const ch = seg.filter(s => s.ph === 'chant').slice(1).map(s => s.d), wa = seg.filter(s => s.ph === 'warn').map(s => s.d), lo = seg.filter(s => s.ph === 'look').map(s => s.d);
      const firstChant = seg[0] && seg[0].d;
      ok('무궁화 실측(프레임 시간): 구호 1.5~4초 · 예고 0.4초 · 돌아봄 1.2초 (프레임 오차 ≤0.05초)', ch.concat([firstChant]).every(d => d >= 1.5 - .001 && d <= 4.05) && wa.length >= 2 && wa.every(d => Math.abs(d - .4) <= .05) && lo.length >= 2 && lo.every(d => Math.abs(d - 1.2) <= .05), { chant: [firstChant].concat(ch), warn: wa, look: lo });
      metrics.mugTiming = { chant: [firstChant].concat(ch), warn: wa, look: lo };
      // 구호 중 글자·소리, 예고 중 소리 끊김
      const ph = await page.evaluate(async () => { const g = window.__game, G = g.G; const res = {};
        g.mugPhase('chant'); G.mug.len = 3; res.c0 = G.mug.ci; for (let i = 0; i < 31; i++) g.mugTick(.05); res.c1 = G.mug.ci; return res; });
      ok('구호: 글자가 한 자씩 늘어남(1.55초 → 10자 중 6자)', ph.c0 === 0 && ph.c1 === 6, ph);
    }
    // 스크린샷: 구호·예고·돌아봄
    for (const [ph, name] of [['chant', 'chant'], ['warn', 'warn'], ['look', 'look']]) {
      await page.evaluate(ph => { const g = window.__game, G = g.G; G.state = 'play'; g.mugPhase(ph); if (ph === 'chant') { G.mug.ci = 6; G.mug.len = 99; } G.flash = null; G.state = 'paused'; }, ph);
      await sleep(180); await shot(page, `11-mug-${name}-${vp.name}`);
    }
    // 판정: 돌아봄 시작 후 0.26초에 움직임 → 걸림 · 3칸 후퇴 · 1초 무적 · 하트 불변
    const j = await page.evaluate(() => {
      const g = window.__game, G = g.G; G.state = 'play'; const p = G.p, m = G.mug;
      p.fx = p.tx = p.ox = 8; p.fy = p.ty = p.oy = 3; p.path = []; p.moving = false; G.safe = 0; m.caught = 0;
      g.mugPhase('look'); let t = 0, caughtAt = -1;
      while (t < 1.2 && caughtAt < 0) { if (!p.path.length && p.fx === p.tx) p.path = [[p.tx + 1, p.ty]]; g.update(.01); t += .01; if (m.caught > 0) caughtAt = +m.t.toFixed(3); }
      return { caughtAt, x: p.tx, y: p.ty, safe: +G.safe.toFixed(2), hp: G.hp, state: G.state, toast: document.getElementById('toast').textContent, caught: m.caught };
    });
    await page.evaluate(() => { window.__game.G.state = 'paused'; }); await sleep(150); await shot(page, `11-mug-caught-back-${vp.name}`); await page.evaluate(() => { window.__game.G.state = 'play'; });
    // 출발 x=8 → 0.25초 동안 오른쪽으로 걸어 9~10에 있다가 3칸 뒤로
    ok(`[${vp.name}] 판정: 돌아봄 0.25초 유예 뒤 움직임 → 걸림 · 3칸 후퇴 · 1초 무적 · 하트 3 그대로 · 토스트`, j.caughtAt >= .25 && j.caughtAt <= .27 && j.x >= 6 && j.x <= 7 && j.safe >= .95 && j.hp === 3 && j.state === 'play' && j.toast === '🙈 걸렸다! 3칸 뒤로!', j);
    const j2 = await page.evaluate(() => {
      const g = window.__game, G = g.G, p = G.p, m = G.mug; const res = {};
      // 유예 안(0.2초) 움직임만 → 안 걸림
      p.fx = p.tx = p.ox = 5; p.fy = p.ty = p.oy = 3; p.path = []; G.safe = 0; m.caught = 0; g.mugPhase('look');
      for (let i = 0; i < 20; i++) { p.moving = true; g.mugTick(.01); } for (let i = 0; i < 100; i++) { p.moving = false; g.mugTick(.01); } res.grace = m.caught;
      // 가만히 → 안 걸림
      m.caught = 0; g.mugPhase('look'); for (let i = 0; i < 130; i++) { p.moving = false; g.mugTick(.01); } res.still = m.caught;
      // 덤불 위에서 움직여도 → 안 걸림
      m.caught = 0; p.fx = p.tx = 10; p.fy = p.ty = 3; g.mugPhase('look'); for (let i = 0; i < 130; i++) { p.moving = true; g.mugTick(.01); } res.bush = m.caught;
      // 무적(G.safe>0) 중 → 안 걸림
      m.caught = 0; p.fx = p.tx = 5; G.safe = 5; g.mugPhase('look'); for (let i = 0; i < 100; i++) { p.moving = true; g.mugTick(.01); } res.safe = m.caught; G.safe = 0;
      // 시작 2초 무적
      return res;
    });
    ok(`[${vp.name}] 판정: 유예 안 움직임·정지·덤불·무적 → 모두 안 걸림`, j2.grace === 0 && j2.still === 0 && j2.bush === 0 && j2.safe === 0, j2);
    // streak 3 → 다음 구호 길게
    const sk = await page.evaluate(() => { const g = window.__game, G = g.G, m = G.mug; m.streak = 3; const ls = []; for (let i = 0; i < 30; i++) { g.mugPhase('chant'); ls.push(m.len); } m.streak = 0; return { min: Math.min(...ls), max: Math.max(...ls) }; });
    ok(`[${vp.name}] 연속 3번 걸림 → 다음 구호 길게(3~4초)`, sk.min >= 3 && sk.max <= 4, sk);
    // 별·코인 3종 + ext.mg
    const res = [];
    for (const [caught, stars, coin] of [[0, 3, 20], [2, 2, 15], [3, 1, 10]]) {
      const r = await page.evaluate(([caught]) => {
        const g = window.__game; g.closeModal(true); g.startMugunghwa(false); const G = g.G, m = G.mug; m.len = 999; m.caught = caught; const c0 = g.SAVE.coins, st0 = JSON.stringify(g.SAVE.stars), un0 = g.SAVE.unlocked, fc0 = JSON.stringify(g.SAVE.fc);
        G.p.path = g.pathTo(G.p.tx, G.p.ty, 20, 3, g.canWalk); let n = 0; while (G.state === 'play' && n++ < 3000) g.update(.02);
        return { state: G.state, coin: g.SAVE.coins - c0, stars: document.querySelectorAll('#mbody .stars')[0].textContent.replace(/[^⭐]/g, '').length, title: document.getElementById('mtitle').textContent, btns: [...document.querySelectorAll('#mbody .row button')].map(b => b.textContent), mg: Object.assign({}, g.SAVE.ext.mg), same: JSON.stringify(g.SAVE.stars) === st0 && g.SAVE.unlocked === un0 && JSON.stringify(g.SAVE.fc) === fc0, dance: G.danceUntil - G.dance0, neg: g.SAVE.stars[-1] };
      }, [caught]);
      r.lit = await page.evaluate(() => document.querySelector('#mbody .stars').innerHTML.split('<span')[0].replace(/[^⭐]/g, '').length);
      res.push({ caught, r });
      ok(`[${vp.name}] 깃발 승리: 걸림 ${caught}번 → ⭐${stars} · +${coin}코인 · "🌺 깃발을 잡았어요!" · 버튼 3개 · stars/unlocked/fc 불변 · 춤 3초`, r.state === 'win' && r.coin === coin && r.lit === stars && r.title === '🌺 깃발을 잡았어요!' && r.btns.join('|') === '🔁 한 판 더|🎡 놀이터|🏠 홈' && r.same && r.dance === 3000 && r.neg === undefined, r);
      if (caught === 0) { await sleep(300); await shot(page, `11-mug-win-${vp.name}`); }
    }
    const mg = await page.evaluate(() => window.__game.SAVE.ext.mg);
    await page.reload({ waitUntil: 'load' }); await sleep(300);
    const mg2 = await page.evaluate(() => window.__game.SAVE.ext.mg);
    ok(`[${vp.name}] ext.mg 저장(best 3 · plays 3) · 새로고침 유지`, mg.best === 3 && mg.plays === 3 && JSON.stringify(mg) === JSON.stringify(mg2), { mg, mg2 });
    // 🎡 놀이터 버튼 → 메뉴로
    // 아빠가 술래 (실제 프레임)
    await page.click('#tPlay'); await sleep(150); await page.click('#mugDad'); await sleep(2500);
    const d0 = await page.evaluate(() => { const b = document.getElementById('mugLook'), r = b.getBoundingClientRect(); return { phase: window.__game.G.mug.phase, txt: b.textContent, h: Math.round(r.height), w: Math.round(r.width), z: +getComputedStyle(b).zIndex, log: window.__game.G.mug.log.length }; });
    await shot(page, `12-mug-dad-button-${vp.name}`);
    await page.click('#mugLook'); const tClick = await page.evaluate(() => window.__game.G.time);
    await sleep(150); const d1 = await page.evaluate(() => ({ phase: window.__game.G.mug.phase, txt: document.getElementById('mugLook').textContent, wait: document.getElementById('mugLook').classList.contains('wait') }));
    await shot(page, `12-mug-dad-warn-${vp.name}`);
    await sleep(3500);
    const dl = await page.evaluate(() => ({ log: window.__game.G.mug.log, phase: window.__game.G.mug.phase, txt: document.getElementById('mugLook').textContent }));
    const L = dl.log.slice(1), dt = L.map((e, i) => i + 1 < L.length ? { ph: e.ph, d: +(L[i + 1].t - e.t).toFixed(3) } : null).filter(Boolean);
    // 다시 누르면 돌아봄 일찍 끝
    await page.click('#mugLook'); await sleep(900); await page.click('#mugLook'); const early = await page.evaluate(() => { const m = window.__game.G.mug; return { phase: m.phase, last: m.log.slice(-3) }; });
    const lookEarly = early.last.length >= 2 ? +(early.last[early.last.length - 1].t - early.last[early.last.length - 2].t).toFixed(3) : -1;
    ok(`[${vp.name}] 아빠가 술래: 자동 구호 없음(2.5초 대기 동안 chant 유지) · 👀 버튼 ≥56px · 누르면 예고 0.4초 → 돌아봄 최대 1.5초 → 1초 대기(비활성) → 다시 👀 · 돌아봄 중 다시 누르면 일찍 끝`,
      d0.phase === 'chant' && d0.log === 1 && d0.txt === '👀 돌아보기!' && d0.h >= 56 && d1.phase === 'warn' && d1.wait && dt[0] && dt[0].ph === 'warn' && Math.abs(dt[0].d - .4) <= .05 && dt[1].ph === 'look' && Math.abs(dt[1].d - 1.5) <= .05 && dt[2].ph === 'rest' && Math.abs(dt[2].d - 1) <= .05 && dl.phase === 'chant' && dl.txt === '👀 돌아보기!' && early.phase === 'rest' && lookEarly > .3 && lookEarly < .9,
      { d0, d1, dt, end: dl.phase, early, lookEarly });
    metrics['mugDad_' + vp.name] = { dt, lookEarly };
    await page.evaluate(() => window.__game.show('title')); const hid = await page.evaluate(() => getComputedStyle(document.getElementById('mugLook')).display);
    ok(`[${vp.name}] 홈으로 나가면 👀 버튼 정리(숨김)`, hid === 'none');
    // 저장 버튼은 무궁화에서 저장 안 함
    pushErr('mug-' + vp.name, P); await P.ctx.close();
  }

  // ── 8. 회귀 ──
  console.log('\n=== 8. 회귀 ===');
  {
    const P = await newPage(browser, VPS[2]); const { page } = P;
    await boot(page, { key: 'policeThiefEscape_v2', save: Object.assign({}, FX3.save, { snd: false }) });
    const c1 = await scriptClear(page, 0); ok('회귀: 1단계 시작·클리어(다음 단계 버튼)', c1.state === 'win' && c1.btns.includes('▶ 다음 단계') && !c1.finale, c1);
    const c18 = await scriptClear(page, 17); ok('회귀: 18단계 클리어 → 🎉 완전 탈출 + finaleFX 유지', c18.state === 'win' && c18.title === '🎉 완전 탈출 성공!' && c18.finale && !c18.btns.includes('▶ 다음 단계'), c18);
    await sleep(300); await shot(page, '13-reg-lv18-finale-tab1280');
    const hm = await page.evaluate(() => { const g = window.__game, o = []; for (let k = 0; k < 3; k++) { g.closeModal(true); g.startHunt(k); o.push(g.G.cops.length); for (let i = 0; i < 20; i++) g.update(.05); } for (let k = 0; k < 3; k++) { g.startMaze(k); o.push(g.G.w + 'x' + g.G.h); for (let i = 0; i < 20; i++) g.update(.05); } return o; });
    ok('회귀: 도둑 잡기 3종(도둑 3/4/5) · 미로 3종(21×15/29×21/37×27) 시작', hm.join() === '3,4,5,21x15,29x21,37x27', hm);
    const tools = await page.evaluate(() => { const g = window.__game; g.startLevel(2); g.closeModal(true); const G = g.G; G.safe = 1e9; Object.assign(G.inv, { cloak: 1, shoes: 1, box: 1, donut: 1 }); const r = {}; r.cloak = g.useItem('cloak') && G.fx.cloak === 6; r.shoes = g.useItem('shoes') && G.fx.shoes === 8; r.box = g.useItem('box') && G.fx.box === 10; r.donut = g.useItem('donut') && !!G.donut && G.donut.t === 9; return r; });
    ok('회귀: 기존 도구 4종 동작·시간 그대로(망토 6·신발 8·상자 10·도넛 9)', Object.values(tools).every(Boolean), tools);
    const shop = await page.evaluate(() => { const g = window.__game; g.SAVE.coins = 500; const c0 = g.SAVE.coins; ['cloak', 'shoes', 'donut', 'banana'].forEach(k => g.buyTool(k)); return { spent: c0 - g.SAVE.coins, prices: g.SHOP_TOOL_PRICES, cs: g.COIN_BY_STAR, fb: g.FIRST_BONUS }; });
    ok('회귀: 상점 가격 망토 40·신발 40·도넛 25·바나나 30 · COIN_BY_STAR·FIRST_BONUS 그대로', shop.spent === 135 && JSON.stringify(shop.cs) === '{"1":30,"2":50,"3":80}' && shop.fb === 50, shop);
    await page.evaluate(() => window.__game.show('title'));
    const pwa = await page.evaluate(() => { const b = document.getElementById('pwaInstallBtn'); return { exists: !!b, hidden: b.hidden, lbl: document.getElementById('pwaInstallLbl').textContent, guide: !!document.getElementById('pwaInstallGuide') }; });
    ok('회귀: 📲 앱 설치 버튼·안내 모달 유지(localhost에서 "설치 방법")', pwa.exists && !pwa.hidden && pwa.lbl.includes('설치 방법') && pwa.guide, pwa);
    const save = await page.evaluate(() => { const g = window.__game; g.startLevel(1); g.closeModal(true); document.getElementById('bSave').click(); const cur = g.SAVE.cur; g.startMugunghwa(false); const before = JSON.stringify(g.SAVE.cur); document.getElementById('bSave').click(); return { cur: Object.keys(cur).sort().join(), mugSave: JSON.stringify(g.SAVE.cur) === before, toast: document.getElementById('toast').textContent }; });
    ok('회귀: 이어하기 snapshot 구조 그대로(doors,gems,hp,inv,items,keys,lv,st) · 무궁화에서는 저장 안 함', save.cur === 'doors,gems,hp,inv,items,keys,lv,st' && save.mugSave && save.toast.includes('무궁화는 저장 없이'), save);
    pushErr('regression', P); await P.ctx.close();
  }

  // ── 9. 서비스워커 오프라인 ──
  console.log('\n=== 9. 서비스워커 ===');
  const swBoot = async vp => {
    const P = await newPage(browser, vp, { sw: true }); serverUp = true; marker = '';
    await P.page.goto(URL0, { waitUntil: 'load' }); await P.page.evaluate(() => navigator.serviceWorker.ready);
    for (let n = 0; n < 10; n++) { if (await P.page.evaluate(() => !!navigator.serviceWorker.controller)) break; await sleep(300); }
    await sleep(600);
    const info = await P.page.evaluate(async C => { const reg = await navigator.serviceWorker.getRegistration(); const keys = await caches.keys(); const c = await caches.open(C); return { active: !!(reg && reg.active), ctrl: !!navigator.serviceWorker.controller, keys, entries: (await c.keys()).map(r => new URL(r.url).pathname) }; }, CACHE);
    return { ...P, info };
  };
  const offNav = async (P, url) => { serverUp = false; await P.ctx.setOffline(true); const resp = await P.page.goto(url, { waitUntil: 'load' }).catch(e => ({ err: String(e) })); if (resp && resp.err) return { err: resp.err }; return { status: resp.status(), ctype: resp.headers()['content-type'] }; };
  const appState = P => P.page.evaluate(() => { const imgs = [...document.images]; return { game: !!window.__game, levels: window.__game && window.__game.LEVELS.length, stk: window.__game && window.__game.STICKERS.length, broken: imgs.filter(i => !(i.complete && i.naturalWidth > 0)).length }; });
  const PRE = ['', 'index.html', 'manifest.webmanifest', 'lobby-hero.jpg', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'].map(s => BASE + s);
  {
    const P = await swBoot(VPS[0]);
    ok(`SW S1: 온라인 1회 → active·controller · 캐시 ${CACHE} 하나 · 프리캐시 7항목`, P.info.active && P.info.ctrl && P.info.keys.join() === CACHE && PRE.every(u => P.info.entries.includes(u)), P.info);
    const nav = await offNav(P, URL0); await sleep(300); const st = await appState(P);
    const play = await P.page.evaluate(() => { const g = window.__game; g.startMugunghwa(false); for (let i = 0; i < 20; i++) g.update(.05); const a = g.G.L.mug; g.show('title'); g.openStickerBook(); return { mug: a, stk: document.querySelectorAll('#stkGrid .stkc').length }; });
    await P.page.screenshot({ path: path.join(OUT, 'sw-S1-offline-root.png') });
    ok('SW S1: 오프라인 루트 → 200 text/html · 앱 화면(18단계·스티커 24) · 이미지 깨짐 0 · 무궁화·스티커북 동작', nav.status === 200 && /text\/html/.test(nav.ctype) && st.game && st.levels === 18 && st.stk === 24 && st.broken === 0 && play.mug && play.stk === 24, { nav, st, play });
    pushErr('sw-S1', P); await P.ctx.close();
  }
  {
    const P = await swBoot(VPS[0]); const nav = await offNav(P, URL0 + '?test=1'); await sleep(300); const st = await appState(P);
    await P.page.screenshot({ path: path.join(OUT, 'sw-S2-offline-query.png') });
    ok('SW S2: 오프라인 ?test=1 → 앱 화면', nav.status === 200 && st.game && st.levels === 18, { nav, st }); pushErr('sw-S2', P); await P.ctx.close();
  }
  {
    const P = await swBoot(VPS[0]); await P.page.evaluate(async C => { const c = await caches.open(C); await c.delete('./index.html', { ignoreSearch: true }); }, CACHE);
    const nav = await offNav(P, URL0); await sleep(300); const st = await appState(P);
    ok('SW S3a: index.html 항목 삭제 → ./ 폴백으로 앱 화면 (유지 확인)', nav.status === 200 && st.game, { nav, st }); pushErr('sw-S3a', P); await P.ctx.close();
  }
  for (const vp of [VPS[0], VPS[1]]) {
    const P = await swBoot(vp);
    await P.page.evaluate(async () => { for (const k of await caches.keys()) { const c = await caches.open(k); for (const r of await c.keys()) await c.delete(r); } });
    const nav = await offNav(P, URL0); await sleep(300);
    const card = await P.page.evaluate(() => { const b = document.getElementById('retry'); return { h1: (document.querySelector('h1') || {}).textContent, btn: b && b.textContent, h: b && Math.round(b.getBoundingClientRect().height) }; });
    await P.page.screenshot({ path: path.join(OUT, `sw-S3b-offline-card-${vp.name}.png`) });
    ok(`SW S3b [${vp.name}]: 캐시 전부 비움 → text/html 밝은 카드 · 🔄 다시 시도`, /text\/html/.test(nav.ctype) && card.h1 === '오프라인 상태예요' && card.btn.includes('다시 시도') && card.h >= 44, { nav, card });
    pushErr('sw-S3b-' + vp.name, P); await P.ctx.close();
  }
  {
    const P = await swBoot(VPS[0]); marker = 'FRESH-' + Date.now(); await P.page.reload({ waitUntil: 'load' }); await sleep(300);
    const mk = await P.page.evaluate(() => (document.getElementById('__marker') || {}).textContent || '');
    const nav = await offNav(P, URL0); await sleep(200); const mk2 = await P.page.evaluate(() => (document.getElementById('__marker') || {}).textContent || '');
    ok('SW 업데이트: 온라인 → network-first로 최신 HTML 반영 · 그 응답이 캐시에 저장돼 오프라인에서도 최신', mk === marker && nav.status === 200 && mk2 === marker, { mk, mk2 });
    marker = ''; serverUp = true; pushErr('sw-update', P); await P.ctx.close();
  }

  for (const k in errTotals) ok(`[${k}] console.error 0 · pageerror 0`, errTotals[k].console === 0 && errTotals[k].page === 0, errTotals[k]);
  console.log(`\nPASS ${report.pass.length} / FAIL ${report.fail.length}`);
  fs.writeFileSync(path.join(OUT, 'report.json'), JSON.stringify({ report, errTotals, metrics }, null, 1));
  await browser.close(); srv.close();
  process.exit(report.fail.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
