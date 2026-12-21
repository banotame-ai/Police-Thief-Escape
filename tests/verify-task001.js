// TASK 001 검증: 스킨/도구 즉시 반영 · 새 스테이지 3개 · 조작감/판정 · 저장 보존 · PWA 오프라인
// 사용: node tests/verify-task001.js <스크린샷 폴더> [옛 index.html 경로(비교용)]
let chromium;
try { ({ chromium } = require('playwright')); } catch (e) { ({ chromium } = require(require('path').resolve(__dirname, '../../_qa/node_modules/playwright'))); }
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const OUT = path.resolve(process.argv[2] || path.join(ROOT, '..', '_qa', 'shots', 'pte-task001'));
const OLD_HTML = process.argv[3] || null;
const BASE = '/Police-Thief-Escape/';
fs.mkdirSync(OUT, { recursive: true });
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.png': 'image/png', '.jpg': 'image/jpeg', '.webmanifest': 'application/manifest+json' };
let serverUp = true, marker = '';
const srv = http.createServer((req, res) => {
  if (!serverUp) { req.socket.destroy(); return; }
  let u = decodeURIComponent(req.url.split('?')[0]);
  if (u.startsWith('/old/')) { // 비교용 옛 버전
    if (!OLD_HTML) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'Content-Type': MIME['.html'] }); return res.end(fs.readFileSync(OLD_HTML));
  }
  if (!u.startsWith(BASE)) { res.writeHead(404); return res.end(); }
  u = u.slice(BASE.length) || 'index.html';
  const f = path.join(ROOT, u);
  fs.readFile(f, (e, d) => {
    if (e) { res.writeHead(404); return res.end(); }
    if (u === 'index.html' && marker) d = Buffer.from(d.toString().replace('</body>', `<div id="__marker">${marker}</div></body>`));
    res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-cache' }); res.end(d);
  });
}).listen(8767);
const URL0 = 'http://localhost:8767' + BASE;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const report = { pass: [], fail: [] };
const ok = (name, cond, info) => { (cond ? report.pass : report.fail).push(name + (info !== undefined ? ' :: ' + JSON.stringify(info) : '')); console.log((cond ? '  ✅ ' : '  ❌ ') + name + (info !== undefined ? '  ' + JSON.stringify(info) : '')); };

const OLD_SAVE = { unlocked: 9, stars: [3, 2, 3, 1, 2, 3, 3, 2, 1], snd: false, cur: null, coins: 777, inv: { cloak: 2, donut: 1, shoes: 3, box: 1 },
  skins: { thief: ['classic', 'ninja'], police: ['classic', 'cyber'] }, skin: { thief: 'ninja', police: 'cyber' }, hunt: [2], maze: [3, 1], fc: { lv: { 0: true, 1: true }, maze: { 0: true }, hunt: { 0: true } }, hint: false };

// 고정 시험용 맵 (조작감 비교): 오른쪽으로 가다 아래 통로로 꺾기, 좁은 통로
const CTRL_MAP = ['#########', '#P......#', '####.####', '#.......#', '#########'];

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
  await sleep(300);
}
// 캔버스에서 플레이어 주변 픽셀 색 세기
async function playerPixels(page, rgb) {
  return page.evaluate(([r0, g0, b0]) => {
    const g = window.__game, G = g.G, TS = g.TS, cam = g.cam, cv = document.getElementById('cv'), cx = cv.getContext('2d'); G.safe = 0; G.hurt = 0; G.fx.cloak = 0;
    g.draw(performance.now() / 1000);
    const sx = (G.p.fx + .5) * TS - cam.x, sy = (G.p.fy + .5) * TS - cam.y, d = cx.getImageData(Math.round(sx - TS / 2), Math.round(sy - TS / 2), TS, TS).data;
    let n = 0; for (let i = 0; i < d.length; i += 4) if (Math.abs(d[i] - r0) < 18 && Math.abs(d[i + 1] - g0) < 18 && Math.abs(d[i + 2] - b0) < 18) n++; return n;
  }, rgb);
}
async function layoutCheck(page) {
  return page.evaluate(() => {
    const r = id => { const e = document.getElementById(id); if (!e || !e.offsetParent && getComputedStyle(e).position !== 'fixed') return null; const b = e.getBoundingClientRect(); return b.width ? b : null; };
    const ids = ['pad', 'right', 'mis', 'tb', 'lvname', 'coinHud', 'hp'], B = {}; ids.forEach(i => B[i] = r(i));
    const W = innerWidth, H = innerHeight, out = [], ov = [];
    for (const i of ids) { const b = B[i]; if (!b) continue; if (b.left < 0 || b.top < 0 || b.right > W + .5 || b.bottom > H + .5) out.push(i); }
    const inter = (a, b) => a && b && a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
    for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) if (inter(B[ids[i]], B[ids[j]])) ov.push(ids[i] + '×' + ids[j]);
    const pb = document.getElementById('pU').getBoundingClientRect();
    return { out, ov, padBtn: Math.round(pb.width), padArea: B.pad ? Math.round(B.pad.width) : 0, gap: B.pad && B.right ? Math.round(B.right.left - B.pad.right) : null };
  });
}
// 스크립트로 단계 클리어: 열쇠·보석·아이템·미션을 차례로 찾아가고(미션은 완료 처리) 탈출구로
async function scriptClear(page, i) {
  return page.evaluate(i => {
    const g = window.__game; g.startLevel(i); g.closeModal(true); const G = g.G; G.safe = 1e9; let steps = 0, visited = [];
    const run = () => { let n = 0; while (G.state === 'play' && (G.p.path.length || G.p.fx !== G.p.tx || G.p.fy !== G.p.ty) && n++ < 4000) { g.update(0.05); steps++; } };
    for (let guard = 0; guard < 40; guard++) {
      const goals = [].concat(G.keys.filter(k => !k.got).map(o => ({ o, k: 'key' })), G.gems.filter(o => !o.got).map(o => ({ o, k: 'gem' })), G.items.filter(o => !o.got).map(o => ({ o, k: 'item' })), G.st.filter(o => !o.done).map(o => ({ o, k: 'task' })));
      let best = null; for (const t of goals) { const pa = g.pathTo(G.p.tx, G.p.ty, t.o.x, t.o.y, g.canWalk); if (pa && (!best || pa.length < best.pa.length)) best = { ...t, pa }; }
      if (!best) break;
      G.p.path = best.pa; run(); visited.push(best.k + '@' + best.o.x + ',' + best.o.y);
      if (best.k === 'task') { best.o.done = true; g.checkAll(); }
    }
    const left = { keys: G.keys.filter(k => !k.got).length, tasks: G.st.filter(s => !s.done).length, gems: G.gems.filter(s => !s.got).length, items: G.items.filter(s => !s.got).length };
    const pe = g.pathTo(G.p.tx, G.p.ty, G.L.ex, G.L.ey, g.canWalk); if (pe) { G.p.path = pe; run(); }
    return { left, exitOpen: G.exitOpen, state: G.state, steps, visited: visited.length, stars: g.SAVE.stars[i], coins: g.SAVE.coins, unlocked: g.SAVE.unlocked };
  }, i);
}

(async () => {
  const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const VPS = [{ name: 'phone', w: 390, h: 844, mobile: true }, { name: 'tablet', w: 1280, h: 800, mobile: false }];
  const errTotals = {};

  for (const vp of VPS) {
    console.log(`\n=== ${vp.name} ${vp.w}x${vp.h} ===`);
    const { ctx, page, errs } = await newPage(browser, vp);
    await boot(page, null);
    const data = await page.evaluate(() => { const g = window.__game; return { levels: g.LEVELS.length, names: g.LEVELS.map(l => l.name), skins: Object.keys(g.SKIN_DEFS.thief).concat(Object.keys(g.SKIN_DEFS.police)), items: Object.keys(g.ITEMS), save: Object.keys(g.SAVE).sort() }; });
    ok(`[${vp.name}] LEVELS 12단계 로드`, data.levels === 12 && data.names[0] === '감방 탈출' && data.names[8] === '항구 대탈출', data.names.slice(8));
    ok(`[${vp.name}] SKIN_DEFS·ITEMS 로드`, data.skins.length === 6 && data.items.join() === 'cloak,donut,shoes,box');
    ok(`[${vp.name}] 저장 구조 필드`, ['coins', 'cur', 'fc', 'hint', 'hunt', 'inv', 'maze', 'skin', 'skins', 'snd', 'stars', 'unlocked'].every(k => data.save.includes(k)), data.save);
    await page.screenshot({ path: path.join(OUT, `${vp.name}-01-lobby.png`) });

    // ── 예전 저장 JSON 보존 ──
    await boot(page, OLD_SAVE);
    const kept = await page.evaluate(() => { const S = window.__game.SAVE; return { coins: S.coins, stars: S.stars, inv: S.inv, skins: S.skins, skin: S.skin, unlocked: S.unlocked, hunt: S.hunt, maze: S.maze, snd: S.snd, hint: S.hint, lobbyCoins: document.getElementById('coinTop').textContent, lobbyStars: document.getElementById('starTop').textContent }; });
    ok(`[${vp.name}] 옛 저장 보존(코인·별·스킨·도구·해금)`, kept.coins === 777 && kept.stars.join() === OLD_SAVE.stars.join() && kept.inv.cloak === 2 && kept.inv.shoes === 3 && kept.inv.box === 1 && kept.skin.thief === 'ninja' && kept.skin.police === 'cyber' && kept.skins.thief.includes('ninja') && kept.unlocked === 9 && kept.lobbyCoins === '777' && kept.lobbyStars === '20', kept);
    await page.click('#tStart'); await sleep(200);
    const lv = await page.evaluate(() => ({ unlocked: window.__game.SAVE.unlocked, btns: [...document.querySelectorAll('#lvgrid .lv')].map(b => b.className + '|' + b.textContent.trim()).slice(8) }));
    ok(`[${vp.name}] 9단계 깬 아이 → 10단계 자동 해금, 11·12 잠김`, lv.unlocked === 10 && !lv.btns[1].includes('lock') && lv.btns[2].includes('lock') && lv.btns[3].includes('lock'), lv.btns);
    await page.screenshot({ path: path.join(OUT, `${vp.name}-02-levels.png`), fullPage: false });
    // 옛 v1 키 폴백
    const v1 = await page.evaluate(() => { localStorage.clear(); localStorage.setItem('policeThiefEscape_v1', JSON.stringify({ unlocked: 4, stars: [3, 3, 2], coins: 120, inv: { cloak: 1 } })); window.__game.loadSave(); const S = window.__game.SAVE; return { unlocked: S.unlocked, coins: S.coins, stars: S.stars.join(), cloak: S.inv.cloak, box: S.inv.box }; });
    ok(`[${vp.name}] 구버전 v1 키 폴백 읽기`, v1.unlocked >= 4 && v1.coins === 120 && v1.stars === '3,3,2' && v1.cloak === 1 && v1.box === 0, v1);

    // ── 상점: 도구 구매(UI 클릭) → 게임 HUD·G.inv 반영 → 사용 이펙트 ──
    await boot(page, { ...OLD_SAVE, coins: 2000, inv: { cloak: 0, donut: 0, shoes: 0, box: 1 }, skin: { thief: 'classic', police: 'classic' } });
    await page.click('#tShop'); await sleep(150);
    for (let k = 0; k < 3; k++) { const rows = await page.$$('.toolrow .buybtn'); await rows[k].click(); await sleep(60); }
    await page.screenshot({ path: path.join(OUT, `${vp.name}-03-shop-tools.png`) });
    const afterBuy = await page.evaluate(() => ({ inv: window.__game.SAVE.inv, coins: window.__game.SAVE.coins, ls: JSON.parse(localStorage.getItem('policeThiefEscape_v2')).inv }));
    ok(`[${vp.name}] 도구 3종 구매 → SAVE·localStorage 반영`, afterBuy.inv.cloak === 1 && afterBuy.inv.shoes === 1 && afterBuy.inv.donut === 1 && afterBuy.coins === 2000 - 105 && afterBuy.ls.cloak === 1, afterBuy);
    // 스킨 구매(UI): 황금 도둑, 사이버 경찰
    await page.click('.shop-tab >> nth=1'); await sleep(100);
    await page.click('.shopcard >> nth=2 >> .buybtn'); await sleep(100);
    await page.screenshot({ path: path.join(OUT, `${vp.name}-04-shop-thief-golden.png`) });
    await page.click('.shop-tab >> nth=2'); await sleep(100);
    const policeBtns = await page.$$('.shopcard .buybtn'); // cyber는 이미 보유 → '입기'
    await policeBtns[0].click(); await sleep(100);
    await page.screenshot({ path: path.join(OUT, `${vp.name}-05-shop-police.png`) });
    const sk = await page.evaluate(() => ({ skin: window.__game.SAVE.skin, chips: [...document.querySelectorAll('#skinBar .skinchip')].map(c => c.textContent) }));
    ok(`[${vp.name}] 스킨 구매·장착 → SAVE.skin·로비 칩 반영`, sk.skin.thief === 'golden' && sk.skin.police === 'cyber' && sk.chips.join().includes('황금 도둑') && sk.chips.join().includes('사이버 경찰'), sk);
    await page.click('#mclose'); await sleep(100);

    // 게임 시작 직후 캐릭터 = 바뀐 스킨 (픽셀로 확인)
    await page.evaluate(() => { window.__game.startLevel(0); }); await sleep(250);
    const goldPx = await playerPixels(page, [255, 201, 40]);
    const copSkin = await page.evaluate(() => window.__game.skinOf('police'));
    ok(`[${vp.name}] 단계 탈출: 내 도둑이 황금 스킨으로 그려짐(금색 픽셀)`, goldPx > 40, { goldPx });
    const hudInv = await page.evaluate(() => ['cloak', 'shoes', 'donut', 'box'].map(k => document.querySelector('#it_' + k + ' i').textContent + (document.getElementById('it_' + k).classList.contains('zero') ? 'z' : '')).join(','));
    ok(`[${vp.name}] 상점에서 산 도구 → 게임 HUD 개수 즉시 반영`, hudInv === '1,1,1,1', hudInv);
    await page.screenshot({ path: path.join(OUT, `${vp.name}-06-game-golden-start.png`) });
    ok(`[${vp.name}] 화면 배치(겹침·잘림 없음, 패드 버튼≥44px)`, ...(l => [l.out.length === 0 && l.ov.length === 0 && l.padBtn >= 44, l])(await layoutCheck(page)));

    // 도구 사용 (HUD 버튼 실제 클릭)
    const useRes = {};
    for (const k of ['cloak', 'shoes', 'box', 'donut']) {
      await page.evaluate(() => { const G = window.__game.G; G.fx.cloak = G.fx.shoes = G.fx.box = 0; G.parts.length = 0; });
      if (k === 'shoes') await page.keyboard.down('ArrowDown');
      await page.click('#it_' + k); await sleep(k === 'shoes' ? 350 : 220);
      useRes[k] = await page.evaluate(k => { const G = window.__game.G, S = window.__game.SAVE; return { fx: k === 'donut' ? !!G.donut : G.fx[k] > 0, inv: G.inv[k], save: S.inv[k], ls: JSON.parse(localStorage.getItem('policeThiefEscape_v2')).inv[k], parts: G.parts.length, trail: G.trail.length, hud: document.querySelector('#it_' + k + ' i').textContent }; }, k);
      await page.screenshot({ path: path.join(OUT, `${vp.name}-07-use-${k}.png`) });
      if (k === 'shoes') await page.keyboard.up('ArrowDown');
    }
    ok(`[${vp.name}] 도구 사용 → 효과 + 이펙트(입자) + 개수 0 + 저장`, Object.values(useRes).every(r => r.fx && r.inv === 0 && r.save === 0 && r.ls === 0 && r.hud === '0') && useRes.cloak.parts > 0 && useRes.shoes.trail > 0, useRes);
    // 새로고침해도 스킨 유지 + 미로/도둑 잡기에서도 스킨
    await page.reload({ waitUntil: 'load' }); await page.waitForFunction(() => window.__game);
    const persist = await page.evaluate(() => window.__game.SAVE.skin);
    ok(`[${vp.name}] 새로고침 후 장착 스킨 유지`, persist.thief === 'golden' && persist.police === 'cyber', persist);
    await page.evaluate(() => window.__game.startMaze(0)); await sleep(300);
    const mazeGold = await playerPixels(page, [255, 201, 40]);
    ok(`[${vp.name}] 물음표 미로: 내 도둑 황금 스킨`, mazeGold > 40, { mazeGold });
    await page.screenshot({ path: path.join(OUT, `${vp.name}-08-maze-golden.png`) });
    await page.evaluate(() => window.__game.startHunt(0)); await sleep(300);
    const huntCyber = await playerPixels(page, [63, 224, 255]);
    const huntThief = await page.evaluate(() => { const g = window.__game, G = g.G, c = G.cops[0], cx = document.getElementById('cv').getContext('2d'); G.cops.forEach(k => k.freeze = 99); g.draw(performance.now() / 1000); const sx = (c.x + .5) * g.TS - g.cam.x, sy = (c.y + .5) * g.TS - g.cam.y; const inView = sx > 0 && sy > 0 && sx < innerWidth && sy < innerHeight; if (!inView) return { inView }; const d = cx.getImageData(Math.round(sx - g.TS / 2), Math.round(sy - g.TS / 2), g.TS, g.TS).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (Math.abs(d[i] - 255) < 18 && Math.abs(d[i + 1] - 201) < 18 && Math.abs(d[i + 2] - 40) < 18) n++; return { inView, n }; });
    ok(`[${vp.name}] 도둑 잡기: 내 경찰 = 사이버 스킨(네온 픽셀)`, huntCyber > 10, { huntCyber, huntThief });
    await page.screenshot({ path: path.join(OUT, `${vp.name}-09-hunt-cyber.png`) });
    // 단계 속 경찰도 경찰 스킨: 탐정 경찰로 바꿔 1단계 경찰 픽셀 확인
    const detCop = await page.evaluate(() => { const g = window.__game; g.SAVE.skins.police.push('detective'); g.SAVE.skin.police = 'detective'; g.startLevel(0); const G = g.G, c = G.cops[0]; G.p.fx = G.p.tx = c.x - 2; G.p.fy = G.p.ty = c.y; G.safe = 99; g.draw(1); const cx = document.getElementById('cv').getContext('2d'), sx = (c.x + .5) * g.TS - g.cam.x, sy = (c.y + .5) * g.TS - g.cam.y, d = cx.getImageData(Math.round(sx - g.TS / 2), Math.round(sy - g.TS / 2), g.TS, g.TS).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (Math.abs(d[i] - 0xb5) < 14 && Math.abs(d[i + 1] - 0x8a) < 14 && Math.abs(d[i + 2] - 0x57) < 14) n++; return n; });
    ok(`[${vp.name}] 단계 속 경찰도 장착한 경찰 스킨(탐정 코트 픽셀)`, detCop > 20, { detCop });
    await page.screenshot({ path: path.join(OUT, `${vp.name}-10-level-detective-cop.png`) });

    // ── 새 스테이지 3개: 안내 문구 스크린샷 + 스크립트 클리어 ──
    for (const i of [9, 10, 11]) {
      await page.evaluate(i => { const g = window.__game; g.SAVE.stars[i] = 0; g.SAVE.stars.length = Math.max(g.SAVE.stars.length, i); g.startLevel(i); }, i); await sleep(250);
      const intro = await page.evaluate(() => ({ on: document.getElementById('modal').classList.contains('on'), t: document.getElementById('mtitle').textContent }));
      await page.screenshot({ path: path.join(OUT, `${vp.name}-11-stage${i + 1}-intro.png`) });
      await page.evaluate(() => window.__game.closeModal(true)); await sleep(200);
      await page.screenshot({ path: path.join(OUT, `${vp.name}-12-stage${i + 1}-play.png`) });
      const r = await scriptClear(page, i);
      ok(`[${vp.name}] ${i + 1}단계 안내 문구 + 열쇠·미션·보석·아이템 → 탈출 클리어`, intro.on && intro.t.includes(`${i + 1}단계`) && r.state === 'win' && Object.values(r.left).every(v => v === 0) && r.stars >= 1, { intro: intro.t, ...r });
      await sleep(150);
      await page.screenshot({ path: path.join(OUT, `${vp.name}-13-stage${i + 1}-clear.png`) });
      await page.evaluate(() => window.__game.closeModal(true));
    }
    // 실제 입력으로 1단계 일부 진행(패드/키) — 열쇠 줍기
    await page.evaluate(() => { window.__game.startLevel(0); window.__game.G.safe = 99; }); await sleep(100);
    const pad = await page.$('#pad'), pb = await pad.boundingBox();
    const press = async (dx, dy, ms) => { await page.mouse.move(pb.x + pb.width / 2 + dx, pb.y + pb.height / 2 + dy); await page.mouse.down(); await sleep(ms); await page.mouse.up(); };
    await press(0, 60, 900); // 아래로 (1,1)->(1,4) 열쇠 a
    const gotKey = await page.evaluate(() => ({ key: window.__game.G.keys[0].got, p: [window.__game.G.p.tx, window.__game.G.p.ty] }));
    ok(`[${vp.name}] 실제 패드 입력으로 이동 → 열쇠 줍기`, gotKey.key, gotKey);
    await page.screenshot({ path: path.join(OUT, `${vp.name}-14-pad-key.png`) });
    errTotals[vp.name] = { console: errs.console.length, page: errs.page.length, list: errs.console.concat(errs.page).slice(0, 5) };
    await ctx.close();
  }

  // ── 조작감 · 판정 수치 (태블릿, 키보드 + 패드 실제 입력) : 새 버전 vs 옛 버전 ──
  console.log('\n=== 조작감 측정 ===');
  const ctrl = {};
  for (const ver of ['new', 'old']) {
    if (ver === 'old' && !OLD_HTML) continue;
    const { ctx, page, errs } = await newPage(browser, VPS[1]);
    await page.goto(ver === 'new' ? URL0 : 'http://localhost:8767/old/', { waitUntil: 'load' }); await page.waitForFunction(() => window.__game); await sleep(200);
    const setup = (pos) => page.evaluate(([m, pos]) => { const g = window.__game, L = { name: 'TEST', theme: 'in', speed: 0, range: .1, detect: 99, tasks: [], items: [], map: m }; L.ex = -1; L.ey = -1; g.startLevel(-1, null, L); g.closeModal(true); const G = g.G; G.safe = 999; if (pos) { G.p.fx = G.p.tx = pos[0]; G.p.fy = G.p.ty = pos[1]; } }, [CTRL_MAP, pos || null]);
    const pos = () => page.evaluate(() => { const p = window.__game.G.p; return [+p.fx.toFixed(2), +p.fy.toFixed(2)]; });
    const R = {};
    // ① 입력 응답: 패드 누름 → 움직이기 시작까지(ms)
    await setup();
    const pb = await (await page.$('#pad')).boundingBox();
    await page.evaluate(() => { window.__t0 = 0; window.__mv = 0; const G = window.__game.G; const loop = () => { if (window.__t0 && !window.__mv && G.p.moving) window.__mv = performance.now() - window.__t0; if (!window.__mv) requestAnimationFrame(loop); }; requestAnimationFrame(loop); document.getElementById('pad').addEventListener('pointerdown', () => { window.__t0 = performance.now(); }, { capture: true, once: true }); });
    await page.mouse.move(pb.x + pb.width - 20, pb.y + pb.height / 2); await page.mouse.down(); await sleep(300); await page.mouse.up();
    R.responseMs = await page.evaluate(() => Math.round(window.__mv));
    // ② 버튼 사이 밀기: 오른쪽 누른 채 아래 버튼으로 손가락 이동 → 끊김 없이 방향 전환?
    await setup([4, 1]);
    // (2,1)에서 → 버튼을 누른 채 손가락을 ↓ 버튼까지 밀고 0.7초 유지 → 아래 통로로 내려갔는지(위치로 판단, 옛/새 공통)
    await page.evaluate(() => { const G = window.__game.G; G.p.fx = G.p.tx = 4; G.p.fy = G.p.ty = 1; });
    await page.mouse.move(pb.x + pb.width - 22, pb.y + pb.height / 2); await page.mouse.down(); await sleep(30);
    await page.evaluate(() => { const G = window.__game.G; G.p.fx = G.p.tx = 2; G.p.fy = G.p.ty = 1; G.p.path = []; });
    for (let k = 1; k <= 4; k++) { await page.mouse.move(pb.x + pb.width - 22 - k * (pb.width / 2 - 22) / 4, pb.y + pb.height / 2 + k * (pb.height / 2 - 22) / 4); }
    R.slideMidDir = await page.evaluate(() => window.__game.input ? window.__game.input.dir : 'n/a');
    await sleep(700); await page.mouse.up();
    R.slideEnd = await pos(); R.slideTurned = R.slideEnd[1] > 1.5;
    // ③ 코너 꺾기: →를 잠깐 누르고, 통로 앞에 오기 전에 ↓로 바꿔 계속 누름 (2초)
    await setup([1, 1]);
    await page.keyboard.down('ArrowRight'); await sleep(120); await page.keyboard.up('ArrowRight'); await page.keyboard.down('ArrowDown'); await sleep(2000); await page.keyboard.up('ArrowDown');
    R.cornerEnd = await pos(); R.cornerPassed = R.cornerEnd[1] >= 3; // (4,3) 이상이면 통과
    // ④ 톡 누르기(40ms) 버퍼: → 이동 중 ↓ 짧게 톡
    await setup([1, 1]);
    await page.keyboard.down('ArrowRight'); await page.waitForFunction(() => window.__game.G.p.fx > 3.1); await page.keyboard.up('ArrowRight'); await page.keyboard.down('ArrowDown'); await sleep(40); await page.keyboard.up('ArrowDown'); await sleep(700);
    R.tapEnd = await pos(); R.tapTurned = R.tapEnd[1] > 1;
    // ⑤ 칸 사이 반대 방향: → 누르다 칸 중간에서 ← → 돌아서기까지(ms)
    await setup([2, 1]);
    await page.keyboard.down('ArrowRight'); await page.waitForFunction(() => window.__game.G.p.fx > 2.3); await page.keyboard.up('ArrowRight');
    const t0 = Date.now(); const fx0 = (await pos())[0]; await page.keyboard.down('ArrowLeft');
    await page.waitForFunction(fx0 => window.__game.G.p.fx < fx0 - .02, fx0, { timeout: 2000 }).catch(() => { }); R.reverseMs = Date.now() - t0; await page.keyboard.up('ArrowLeft');
    R.errors = errs.console.length + errs.page.length;
    ctrl[ver] = R; await ctx.close();
  }
  console.log(JSON.stringify(ctrl, null, 1));
  if (ctrl.new) {
    ok('조작: 패드 입력 응답 ≤ 120ms', ctrl.new.responseMs <= 120, ctrl.new.responseMs + 'ms' + (ctrl.old ? ` (옛 ${ctrl.old.responseMs}ms)` : ''));
    ok('조작: 손가락 밀기 → 끊김 없이 방향 전환(→ 에서 ↓)', ctrl.new.slideTurned && ctrl.new.slideMidDir === 'd', { new: ctrl.new.slideEnd, old: ctrl.old && ctrl.old.slideEnd });
    ok('조작: 코너 꺾기(미리 ↓ 누름) 통과', ctrl.new.cornerPassed, { new: ctrl.new.cornerEnd, old: ctrl.old && ctrl.old.cornerEnd });
    ok('조작: 40ms 톡 누르기 입력 버퍼', ctrl.new.tapTurned, { new: ctrl.new.tapEnd, old: ctrl.old && ctrl.old.tapEnd });
    ok('조작: 칸 사이 반대 방향 즉시 돌아서기', ctrl.new.reverseMs < (ctrl.old ? ctrl.old.reverseMs : 200), { newMs: ctrl.new.reverseMs, oldMs: ctrl.old && ctrl.old.reverseMs });
  }

  // ── 판정 수치: 시야 벽 모서리 / 히트박스 ──
  {
    const { ctx, page } = await newPage(browser, VPS[1]);
    await boot(page, null);
    const fair = await page.evaluate(() => {
      const g = window.__game; let losN = 0, fairN = 0;
      const tile = (G, x, y) => (x < 0 || y < 0 || x >= G.w || y >= G.h) ? '#' : G.t[y][x];
      const op = (G, x, y) => { const c = tile(G, x, y); return c === '#' || c === 'A' || c === 'B' || c === 'C' || c === 'E'; };
      const los = (G, x0, y0, x1, y1) => { const d = Math.hypot(x1 - x0, y1 - y0), n = Math.ceil(d / .15); for (let i = 1; i < n; i++) if (op(G, Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n))) return false; return true; };
      const fairF = (G, x0, y0, x1, y1) => { if (!los(G, x0, y0, x1, y1)) return false; const d = Math.hypot(x1 - x0, y1 - y0); if (d < 1.1) return true; const ox = -(y1 - y0) / d * .3, oy = (x1 - x0) / d * .3; return los(G, x0 + ox, y0 + oy, x1 + ox, y1 + oy) || los(G, x0 - ox, y0 - oy, x1 - ox, y1 - oy); };
      for (let i = 0; i < g.LEVELS.length; i++) { g.startLevel(i); g.closeModal(true); const G = g.G; for (const c of G.cops) for (let y = 0; y < G.h; y++) for (let x = 0; x < G.w; x++) { if (op(G, x, y)) continue; const d = Math.hypot(x - c.x, y - c.y); if (d < .5 || d > G.L.range) continue; if (los(G, c.x, c.y, x, y)) { losN++; if (fairF(G, c.x, c.y, x, y)) fairN++; } } }
      return { losN, fairN, cut: losN - fairN, pct: +((losN - fairN) / losN * 100).toFixed(1) };
    });
    ok('판정: 벽 모서리 틈 시야 줄임(옛 los 대비 보이는 칸 감소)', fair.cut > 0, fair);
    const hb = await page.evaluate(() => { const g = window.__game; g.startLevel(0); g.closeModal(true); const G = g.G; G.safe = 0; G.hurt = 0; const hp0 = G.hp; G.bullets.push({ x: G.p.fx + .36, y: G.p.fy, vx: 0, vy: 0, life: .2 }); g.update(.016); const near = G.hp; G.hurt = 0; G.bullets.length = 0; G.bullets.push({ x: G.p.fx + .2, y: G.p.fy, vx: 0, vy: 0, life: .2 }); g.update(.016); return { hp0, after036: near, after020: G.hp, hurtT: +G.hurt.toFixed(2) }; });
    ok('판정: 총알 히트박스 0.42→0.32 (0.36 거리 빗나감, 0.2 맞음, 무적 1.6초)', hb.after036 === hb.hp0 && hb.after020 === hb.hp0 - 1 && hb.hurtT > 1.5, hb);
    await ctx.close();
  }

  // ── PWA 오프라인 (폰) ──
  console.log('\n=== PWA ===');
  {
    const { ctx, page, errs } = await newPage(browser, VPS[0], { sw: true });
    await page.goto(URL0, { waitUntil: 'load' });
    await page.evaluate(() => navigator.serviceWorker.ready); await sleep(1200);
    const sw = await page.evaluate(async () => ({ ctrl: !!navigator.serviceWorker.controller, keys: await caches.keys(), n: (await (await caches.open((await caches.keys()).find(k => k.includes('v2-2')) || 'x')).keys()).length }));
    if (!sw.ctrl) { await page.reload({ waitUntil: 'load' }); await sleep(500); sw.ctrl = await page.evaluate(() => !!navigator.serviceWorker.controller); }
    ok('PWA: 서비스워커 등록 + police-thief-v2-2 캐시 저장', sw.ctrl && sw.keys.includes('police-thief-v2-2') && sw.n >= 5, sw);
    serverUp = false; await ctx.setOffline(true);
    await page.reload({ waitUntil: 'load' }); await page.waitForFunction(() => window.__game, null, { timeout: 8000 });
    const off = await page.evaluate(() => { const g = window.__game; g.startLevel(9); g.closeModal(true); for (let i = 0; i < 20; i++) g.update(.05); return { levels: g.LEVELS.length, screen: g.screen, hero: document.getElementById('heroImg').complete && document.getElementById('heroImg').naturalWidth > 0 }; });
    ok('PWA: 오프라인 재접속 → 게임 동작(10단계 시작) + 이미지 캐시', off.levels === 12 && off.screen === 'game' && off.hero, off);
    await page.screenshot({ path: path.join(OUT, 'phone-15-offline-stage10.png') });
    serverUp = true; await ctx.setOffline(false); marker = 'NET-FIRST-' + Date.now();
    await page.reload({ waitUntil: 'load' }); await sleep(400);
    const upd = await page.evaluate(() => (document.getElementById('__marker') || {}).textContent || '');
    ok('PWA: 온라인 복귀 시 HTML network-first 최신 반영', upd === marker, { upd });
    marker = '';
    errTotals.pwa = { console: errs.console.length, page: errs.page.length, list: errs.console.concat(errs.page).slice(0, 5) };
    await ctx.close();
  }

  for (const k in errTotals) ok(`[${k}] console.error 0 · pageerror 0`, errTotals[k].console === 0 && errTotals[k].page === 0, errTotals[k]);
  console.log(`\nPASS ${report.pass.length} / FAIL ${report.fail.length}`);
  fs.writeFileSync(path.join(OUT, 'report.json'), JSON.stringify({ report, ctrl, errTotals }, null, 1));
  await browser.close(); srv.close();
  process.exit(report.fail.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
