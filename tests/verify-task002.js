// TASK 002 검증: 감옥 탈출 13~18단계 · 기존 1~12단계 불변 · 회귀(도둑 잡기·미로·상점·저장·앱 설치) · 서비스워커 오프라인(S1/S2/S3a/S3b/타임아웃/업데이트)
// 사용: node tests/verify-task002.js <스크린샷 폴더(저장소 밖 권장)>
let chromium;
try { ({ chromium } = require('playwright')); } catch (e) { ({ chromium } = require(require('path').resolve(__dirname, '../../_qa/node_modules/playwright'))); }
const http = require('http'), fs = require('fs'), path = require('path'), { execSync } = require('child_process');
const ROOT = path.resolve(__dirname, '..');
const OUT = path.resolve(process.argv[2] || path.join(ROOT, '..', '_qa', 'shots', 'pte-task002'));
const BASE = '/Police-Thief-Escape/';
const PORT = 8768;
fs.mkdirSync(OUT, { recursive: true });
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.png': 'image/png', '.jpg': 'image/jpeg', '.webmanifest': 'application/manifest+json' };
let serverUp = true, marker = '', htmlDelay = 0;
const srv = http.createServer((req, res) => {
  if (!serverUp) { req.socket.destroy(); return; }
  let u = decodeURIComponent(req.url.split('?')[0]);
  if (!u.startsWith(BASE)) { res.writeHead(404); return res.end(); }
  u = u.slice(BASE.length) || 'index.html';
  const f = path.join(ROOT, u);
  const send = () => fs.readFile(f, (e, d) => {
    if (e) { res.writeHead(404); return res.end(); }
    if (u === 'index.html' && marker) d = Buffer.from(d.toString().replace('</body>', `<div id="__marker">${marker}</div></body>`));
    res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-cache' }); res.end(d);
  });
  if (u === 'index.html' && htmlDelay) setTimeout(send, htmlDelay); else send();
}).listen(PORT);
const URL0 = `http://localhost:${PORT}${BASE}`;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const report = { pass: [], fail: [] };
const ok = (name, cond, info) => { (cond ? report.pass : report.fail).push(name + (info !== undefined ? ' :: ' + JSON.stringify(info) : '')); console.log((cond ? '  ✅ ' : '  ❌ ') + name + (info !== undefined ? '  ' + JSON.stringify(info) : '')); };

const OLD_SAVE = { unlocked: 12, stars: [3, 2, 3, 1, 2, 3, 3, 2, 1, 3, 2, 1], snd: false, cur: null, coins: 777, inv: { cloak: 2, donut: 1, shoes: 3, box: 1 },
  skins: { thief: ['classic', 'ninja'], police: ['classic', 'cyber'] }, skin: { thief: 'ninja', police: 'cyber' }, hunt: [2], maze: [3, 1], fc: { lv: { 0: true, 1: true }, maze: { 0: true }, hunt: { 0: true } }, hint: false };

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
const noHScroll = page => page.evaluate(() => ({ sw: document.documentElement.scrollWidth, iw: innerWidth, ok: document.documentElement.scrollWidth <= innerWidth }));
async function layoutCheck(page) {
  return page.evaluate(() => {
    const r = id => { const e = document.getElementById(id); if (!e || !e.offsetParent && getComputedStyle(e).position !== 'fixed') return null; const b = e.getBoundingClientRect(); return b.width ? b : null; };
    const ids = ['pad', 'right', 'mis', 'tb', 'lvname', 'coinHud', 'hp'], B = {}; ids.forEach(i => B[i] = r(i));
    const W = innerWidth, H = innerHeight, out = [], ov = [];
    for (const i of ids) { const b = B[i]; if (!b) continue; if (b.left < 0 || b.top < 0 || b.right > W + .5 || b.bottom > H + .5) out.push(i); }
    const inter = (a, b) => a && b && a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
    for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) if (inter(B[ids[i]], B[ids[j]])) ov.push(ids[i] + '×' + ids[j]);
    return { out, ov };
  });
}
// 스크립트로 단계 클리어: 열쇠·보석·아이템·미션을 가까운 순으로 찾아가고(미션은 완료 처리) 탈출구로
async function scriptClear(page, i, keepIntro) {
  return page.evaluate(([i, keepIntro]) => {
    const g = window.__game; if (!keepIntro) { g.startLevel(i); } g.closeModal(true); const G = g.G; G.safe = 1e9; let steps = 0;
    const run = () => { let n = 0; while (G.state === 'play' && (G.p.path.length || G.p.fx !== G.p.tx || G.p.fy !== G.p.ty) && n++ < 6000) { g.update(0.05); steps++; } };
    for (let guard = 0; guard < 60; guard++) {
      const goals = [].concat(G.keys.filter(k => !k.got).map(o => ({ o, k: 'key' })), G.gems.filter(o => !o.got).map(o => ({ o, k: 'gem' })), G.items.filter(o => !o.got).map(o => ({ o, k: 'item' })), G.st.filter(o => !o.done).map(o => ({ o, k: 'task' })));
      let best = null; for (const t of goals) { const pa = g.pathTo(G.p.tx, G.p.ty, t.o.x, t.o.y, g.canWalk); if (pa && (!best || pa.length < best.pa.length)) best = { ...t, pa }; }
      if (!best) break;
      G.p.path = best.pa; run();
      if (best.k === 'task') { best.o.done = true; g.checkAll(); }
    }
    const left = { keys: G.keys.filter(k => !k.got).length, tasks: G.st.filter(s => !s.done).length, gems: G.gems.filter(s => !s.got).length, items: G.items.filter(s => !s.got).length };
    const exitOpen = G.exitOpen;
    const pe = g.pathTo(G.p.tx, G.p.ty, G.L.ex, G.L.ey, g.canWalk); if (pe) { G.p.path = pe; run(); }
    const btns = [...document.querySelectorAll('#mbody button')].map(b => b.textContent.trim());
    return { left, exitOpen, state: G.state, steps, stars: g.SAVE.stars[i], unlocked: g.SAVE.unlocked, title: document.getElementById('mtitle').textContent, hint: document.getElementById('mhint').textContent, btns, finale: !!document.getElementById('finale') };
  }, [i, !!keepIntro]);
}

(async () => {
  const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const errTotals = {};

  // ── 0. 정적: 1~12단계 한 글자도 안 바뀜(TASK 발주 커밋 fad58f4 기준), sw.js에 cache.addAll 없음 ──
  {
    const grab = src => src.slice(src.indexOf('/*LEVELS*/') + 10, src.indexOf('/*END*/')).replace('const LEVELS=', '(').trim().replace(/;$/, '') + ')';
    const oldL = eval(grab(execSync('git show fad58f4:index.html', { cwd: ROOT }).toString('utf8')));
    const newL = eval(grab(fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8')));
    ok('정적: 기존 1~12단계 데이터 불변(이름·맵·tasks·items·intro·수치)', oldL.length === 12 && newL.length === 18 && JSON.stringify(oldL) === JSON.stringify(newL.slice(0, 12)), { old: oldL.length, now: newL.length });
    const lim = newL.slice(12).map((L, n) => { const cops = new Set(L.map.join('').replace(/[^uvwxyzmnqr]/g, '')).size, keys = new Set(L.map.join('').replace(/[^abc]/g, '')).size;
      return { lv: n + 13, name: L.name, theme: L.theme, ok: L.speed <= 3.1 && L.range <= 6 && L.detect >= .4 && cops >= 3 && cops <= 4 && L.tasks.length >= 3 && L.tasks.length <= 5 && keys >= 2 && keys <= 3 && L.map[0].length >= 23 && L.map[0].length <= 31 && L.map.length >= 13 && L.map.length <= 15 && !!L.intro && ['in', 'out', 'sewer', 'night', 'port'].includes(L.theme),
        speed: L.speed, range: L.range, detect: L.detect, cops, tasks: L.tasks.length, keys, size: L.map[0].length + 'x' + L.map.length }; });
    ok('정적: 13~18단계 난이도·크기 상한(speed≤3.1·range≤6·detect≥.40·경찰 3~4·미션 3~5·열쇠 2~3·23~31×13~15)', lim.every(x => x.ok), lim);
    const sw = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
    const code = sw.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
    const matches = (code.match(/caches\.match\([^)]*\)/g) || []);
    ok('정적: sw.js CACHE_NAME v2-5 · cache.addAll 미사용 · 모든 caches.match에 ignoreSearch', /CACHE_NAME = 'police-thief-v2-5'/.test(sw) && !/\.addAll\s*\(/.test(code) && matches.length > 0 && matches.every(m => /MATCH_OPTS|ignoreSearch/.test(m)) && /AbortController/.test(code) && /clearTimeout/.test(code), { matches });
  }

  // ── 1. 화면·배치: 폰 390×844, 태블릿 1024×768, 1280×800 ──
  const VPS = [{ name: 'phone', w: 390, h: 844, mobile: true }, { name: 'tab1024', w: 1024, h: 768, mobile: true }, { name: 'tab1280', w: 1280, h: 800, mobile: false }];
  for (const vp of VPS) {
    console.log(`\n=== ${vp.name} ${vp.w}x${vp.h} ===`);
    const { ctx, page, errs } = await newPage(browser, vp);
    await boot(page, null);
    const data = await page.evaluate(() => { const g = window.__game; return { levels: g.LEVELS.length, names: g.LEVELS.map(l => l.name), skins: Object.keys(g.SKIN_DEFS.thief).concat(Object.keys(g.SKIN_DEFS.police)), items: Object.keys(g.ITEMS), tasks: Object.keys(g.TASKS).length, save: Object.keys(g.SAVE).sort(), lobby: document.getElementById('tStart').textContent.replace(/\s+/g, ' ').trim(), starMax: document.getElementById('starMax').textContent }; });
    ok(`[${vp.name}] LEVELS 18 · SKIN_DEFS 6 · ITEMS 4 · __game 로드`, data.levels === 18 && data.names[11] === '비밀 숲길 대탈출' && data.names[17] === '별빛 다리 대탈출' && data.skins.length === 6 && data.items.join() === 'cloak,donut,shoes,box', data.names.slice(12));
    ok(`[${vp.name}] 로비 "감옥 탈출 18단계" · 별 최대 54`, data.lobby.includes('감옥 탈출 18단계') && data.starMax === '54', { lobby: data.lobby, starMax: data.starMax });
    const hs0 = await noHScroll(page);
    ok(`[${vp.name}] 로비 가로 스크롤 0`, hs0.ok, hs0);
    await page.screenshot({ path: path.join(OUT, `${vp.name}-01-lobby.png`) });

    // 옛 저장 JSON 보존 + 12단계 깬 아이 → 13단계 자동 해금
    await boot(page, OLD_SAVE);
    const kept = await page.evaluate(() => { const S = window.__game.SAVE; return { coins: S.coins, stars: S.stars, inv: S.inv, skins: S.skins, skin: S.skin, unlocked: S.unlocked, hunt: S.hunt, maze: S.maze, hint: S.hint, lobbyCoins: document.getElementById('coinTop').textContent, lobbyStars: document.getElementById('starTop').textContent }; });
    ok(`[${vp.name}] 옛 저장 JSON 보존(코인·별·스킨·도구·해금)`, kept.coins === 777 && kept.stars.join() === OLD_SAVE.stars.join() && kept.inv.cloak === 2 && kept.inv.shoes === 3 && kept.inv.donut === 1 && kept.inv.box === 1 && kept.skin.thief === 'ninja' && kept.skin.police === 'cyber' && kept.skins.police.includes('cyber') && kept.unlocked === 12 && kept.hunt.join() === '2' && kept.maze.join() === '3,1' && kept.lobbyCoins === '777' && kept.lobbyStars === '26', kept);
    await page.click('#tStart'); await sleep(250);
    const lv = await page.evaluate(() => { const bs = [...document.querySelectorAll('#lvgrid .lv')]; return { n: bs.length, unlocked: window.__game.SAVE.unlocked, locks: bs.map(b => b.classList.contains('lock') ? 1 : 0).join(''), t13: bs[12] && bs[12].textContent.trim() }; });
    ok(`[${vp.name}] 단계 선택 그리드 18개 · 12단계 깬 아이 → 13 해금, 14~18 잠김`, lv.n === 18 && lv.unlocked === 13 && lv.locks === '000000000000011111', lv);
    const hs1 = await noHScroll(page);
    ok(`[${vp.name}] 단계 선택 가로 스크롤 0`, hs1.ok, hs1);
    await page.screenshot({ path: path.join(OUT, `${vp.name}-02-levels-top.png`) });
    const lastVis = await page.evaluate(() => { const b = [...document.querySelectorAll('#lvgrid .lv')].pop(); b.scrollIntoView({ block: 'end' }); const r = b.getBoundingClientRect(); return { top: Math.round(r.top), bottom: Math.round(r.bottom), H: innerHeight, ok: r.bottom <= innerHeight + 1 && r.top >= 0 }; });
    await sleep(150);
    ok(`[${vp.name}] 단계 그리드 스크롤 → 18단계 버튼 화면 안`, lastVis.ok, lastVis);
    await page.screenshot({ path: path.join(OUT, `${vp.name}-03-levels-bottom.png`) });

    // 새 단계 6개: 안내 모달 + 플레이 화면 스크린샷 + 배치
    await page.evaluate(() => { const S = window.__game.SAVE; S.unlocked = 18; });
    for (let i = 12; i < 18; i++) {
      await page.evaluate(i => { window.__game.startLevel(i); }, i); await sleep(250);
      const intro = await page.evaluate(() => ({ on: document.getElementById('modal').classList.contains('on'), t: document.getElementById('mtitle').textContent, big: (document.querySelector('#mbody .introbig') || {}).textContent, btn: [...document.querySelectorAll('#mbody button')].map(b => b.textContent).join() }));
      await page.screenshot({ path: path.join(OUT, `${vp.name}-10-stage${i + 1}-intro.png`) });
      await page.evaluate(() => window.__game.closeModal(true)); await sleep(250);
      const lay = await layoutCheck(page), hs = await noHScroll(page);
      const st = await page.evaluate(() => { const G = window.__game.G; const dmin = Math.min(...G.cops.map(c => Math.hypot(c.x - G.start[0], c.y - G.start[1]))); return { cops: G.cops.length, dmin: +dmin.toFixed(1), name: document.getElementById('lvname').textContent }; });
      await page.screenshot({ path: path.join(OUT, `${vp.name}-11-stage${i + 1}-play.png`) });
      ok(`[${vp.name}] ${i + 1}단계 안내(intro) 모달 + 플레이 화면 배치(겹침·잘림·가로스크롤 0) + 경찰 ≥4칸`, intro.on && intro.t === `${i + 1}단계 · ${window_name(i)}` && intro.btn.includes('출발') && lay.out.length === 0 && lay.ov.length === 0 && hs.ok && st.dmin >= 4 && st.cops >= 3 && st.cops <= 4, { intro: intro.t, big: intro.big, ...st, lay, hs: hs.sw });
    }
    errTotals[vp.name] = { console: errs.console.length, page: errs.page.length, list: errs.console.concat(errs.page).slice(0, 5) };
    await ctx.close();
  }
  function window_name(i) { return ['장난감 공장', '지하 수로', '별빛 놀이공원', '야간 부두', '비밀 과수원', '별빛 다리 대탈출'][i - 12]; }

  // ── 2. 신규 13~18단계 순서대로 클리어 → 별·해금 저장 → 새로고침 후 유지 · 18단계 완주 연출 (폰 + 1280) ──
  for (const vp of [VPS[0], VPS[2]]) {
    console.log(`\n=== 13~18 클리어 (${vp.name}) ===`);
    const { ctx, page, errs } = await newPage(browser, vp);
    await boot(page, { ...OLD_SAVE, unlocked: 13 });
    for (let i = 12; i < 18; i++) {
      const pre = await page.evaluate(i => { const g = window.__game; const can = i < g.SAVE.unlocked; g.startLevel(i); return { can, intro: document.getElementById('modal').classList.contains('on') && document.getElementById('mtitle').textContent }; }, i);
      const r = await scriptClear(page, i, true);
      const last = i === 17;
      if (last) { await sleep(500); await page.screenshot({ path: path.join(OUT, `${vp.name}-20-stage18-finale.png`) }); }
      const ls = await page.evaluate(i => { const s = JSON.parse(localStorage.getItem('policeThiefEscape_v2')); return { star: s.stars[i], unlocked: s.unlocked }; }, i);
      const expectUnlocked = Math.min(18, i + 2);
      ok(`[${vp.name}] ${i + 1}단계: 해금 상태에서 진입(intro) → 열쇠·보석·아이템·미션 → 탈출 클리어 → 별·해금 저장`, pre.can && !!pre.intro && r.exitOpen && r.state === 'win' && Object.values(r.left).every(v => v === 0) && r.stars === 3 && ls.star === 3 && r.unlocked === expectUnlocked && ls.unlocked === expectUnlocked
        && (last ? (r.title === '🎉 완전 탈출 성공!' && r.hint === '감옥 밖으로 나왔어! 정말 대단해!' && !r.btns.some(b => b.includes('다음 단계')) && r.finale) : (r.title === '🎉 탈출 성공!' && r.btns.some(b => b.includes('다음 단계')) && !r.finale)),
        { intro: pre.intro, steps: r.steps, stars: r.stars, unlocked: r.unlocked, title: r.title, btns: r.btns, finale: r.finale });
      if (!last) await page.evaluate(() => window.__game.closeModal(true));
    }
    await sleep(2600);
    const gone = await page.evaluate(() => !document.getElementById('finale'));
    ok(`[${vp.name}] 완주 축하 연출(🏆🎆)은 약 2.6초 뒤 스스로 사라짐`, gone);
    await page.screenshot({ path: path.join(OUT, `${vp.name}-21-stage18-clear-modal.png`) });
    await page.reload({ waitUntil: 'load' }); await page.waitForFunction(() => window.__game); await sleep(200);
    const after = await page.evaluate(() => { const S = window.__game.SAVE; return { stars: S.stars.slice(12), unlocked: S.unlocked, coins: S.coins, old: S.stars.slice(0, 12).join() }; });
    ok(`[${vp.name}] 새로고침 후 stars[12..17]·unlocked 18 유지, 1~12 별 그대로`, after.stars.join() === '3,3,3,3,3,3' && after.unlocked === 18 && after.old === OLD_SAVE.stars.join(), after);
    errTotals['clear-' + vp.name] = { console: errs.console.length, page: errs.page.length, list: errs.console.concat(errs.page).slice(0, 5) };
    await ctx.close();
  }

  // ── 3. 회귀: 1·12단계 클리어, 도둑 잡기 3종, 물음표 미로 3종, 상점 구매·장착, 📲 앱 설치·삼성 인터넷 모달 ──
  console.log('\n=== 회귀 ===');
  {
    const vp = VPS[0];
    const { ctx, page, errs } = await newPage(browser, vp);
    await boot(page, { ...OLD_SAVE, coins: 2000, inv: { cloak: 0, donut: 0, shoes: 0, box: 1 } });
    const r1 = await scriptClear(page, 0);
    ok('회귀: 1단계 시작·클리어', r1.state === 'win' && r1.title === '🎉 탈출 성공!' && r1.btns.some(b => b.includes('다음 단계')), { title: r1.title, steps: r1.steps });
    await page.evaluate(() => window.__game.closeModal(true));
    const r12 = await scriptClear(page, 11);
    ok('회귀: 12단계 시작·클리어 (이제 마지막이 아니므로 "다음 단계" 버튼 표시, 완주 연출 없음)', r12.state === 'win' && r12.title === '🎉 탈출 성공!' && r12.btns.some(b => b.includes('다음 단계')) && !r12.finale, { title: r12.title, btns: r12.btns });
    await page.screenshot({ path: path.join(OUT, 'reg-01-stage12-clear.png') });
    await page.evaluate(() => window.__game.closeModal(true));
    for (let k = 0; k < 3; k++) {
      const h = await page.evaluate(k => {
        const g = window.__game; g.startHunt(k); const G = g.G; const N = G.cops.length, start = { screen: g.screen, hunt: G.hunt, N };
        for (let it = 0; it < 50 && G.state === 'play'; it++) { const c = G.cops.find(c => !c.caught); if (!c) break; G.p.fx = G.p.tx = c.x; G.p.fy = G.p.ty = c.y; G.p.path = []; g.update(0.016); }
        return { ...start, got: G.got, state: G.state, saved: g.SAVE.hunt[k], title: document.getElementById('mtitle').textContent };
      }, k);
      ok(`회귀: 도둑 잡기 ${k + 1}번 시작·클리어(스크립트)`, h.screen === 'game' && h.hunt === true && h.got === h.N && h.state === 'win' && h.saved >= 1, h);
      if (k === 0) await page.screenshot({ path: path.join(OUT, 'reg-02-hunt-clear.png') });
      await page.evaluate(() => window.__game.closeModal(true));
    }
    for (let k = 0; k < 3; k++) {
      const m = await page.evaluate(k => { const g = window.__game; g.startMaze(k); for (let i = 0; i < 10; i++) g.update(.05); return { screen: g.screen, maze: g.G.maze, hunt: g.G.hunt, w: g.G.w, h: g.G.h, cops: g.G.cops.length, state: g.G.state }; }, k);
      ok(`회귀: 물음표 미로 ${k + 1}번 시작`, m.screen === 'game' && m.maze && !m.hunt && m.state === 'play', m);
    }
    await page.screenshot({ path: path.join(OUT, 'reg-03-maze.png') });
    await page.evaluate(() => window.__game.show('title')); await sleep(150);
    const inv0 = await page.evaluate(() => Object.assign({}, window.__game.SAVE.inv));
    await page.click('#tShop'); await sleep(200);
    for (let k = 0; k < 3; k++) { const rows = await page.$$('.toolrow .buybtn'); await rows[k].click(); await sleep(60); }
    const afterBuy = await page.evaluate(() => ({ inv: window.__game.SAVE.inv, coins: window.__game.SAVE.coins }));
    await page.click('.shop-tab >> nth=1'); await sleep(100);
    await page.click('.shopcard >> nth=2 >> .buybtn'); await sleep(150);
    await page.screenshot({ path: path.join(OUT, 'reg-04-shop.png') });
    const sk = await page.evaluate(() => ({ skin: window.__game.SAVE.skin, owned: window.__game.SAVE.skins.thief, coins: window.__game.SAVE.coins }));
    const coinsBefore = 2000 + 0; // 회귀 1·12단계 클리어 코인이 더해진 뒤 구매
    ok('회귀: 상점 도구 3종 구매(UI) → SAVE 반영', afterBuy.inv.cloak === inv0.cloak + 1 && afterBuy.inv.shoes === inv0.shoes + 1 && afterBuy.inv.donut === inv0.donut + 1, { inv0, ...afterBuy });
    ok('회귀: 황금 도둑 스킨 구매·장착(UI)', sk.skin.thief === 'golden' && sk.owned.includes('golden') && sk.coins === afterBuy.coins - 400, { ...sk, coinsBefore });
    await page.click('#mclose'); await sleep(100);
    // 📲 앱 설치 버튼: 처음엔 "설치 방법" → beforeinstallprompt 오면 "앱 설치" → 누르면 prompt() → 다시 누르면 안내 모달(삼성 인터넷)
    const pwa0 = await page.evaluate(() => ({ hidden: document.getElementById('pwaInstallBtn').hidden, lbl: document.getElementById('pwaInstallLbl').textContent }));
    await page.evaluate(() => { const e = new Event('beforeinstallprompt', { cancelable: true }); window.__prompted = 0; e.prompt = () => { window.__prompted++; return Promise.resolve(); }; e.userChoice = Promise.resolve({ outcome: 'dismissed' }); window.dispatchEvent(e); });
    await sleep(100);
    const pwa1 = await page.evaluate(() => ({ hidden: document.getElementById('pwaInstallBtn').hidden, lbl: document.getElementById('pwaInstallLbl').textContent }));
    await page.screenshot({ path: path.join(OUT, 'reg-05-install-btn.png') });
    await page.click('#pwaInstallBtn'); await sleep(150);
    const pwa2 = await page.evaluate(() => ({ prompted: window.__prompted, guide: !document.getElementById('pwaInstallGuide').hidden }));
    await page.click('#pwaInstallBtn'); await sleep(150);
    const pwa3 = await page.evaluate(() => ({ guide: !document.getElementById('pwaInstallGuide').hidden, txt: document.querySelector('#pwaInstallGuide h2').textContent }));
    await page.screenshot({ path: path.join(OUT, 'reg-06-install-guide.png') });
    await page.click('[data-pwa-close]'); await sleep(100);
    const pwa4 = await page.evaluate(() => document.getElementById('pwaInstallGuide').hidden);
    ok('회귀: 📲 앱 설치 버튼 · beforeinstallprompt → prompt() · 삼성 인터넷 안내 모달 열기/닫기', !pwa0.hidden && pwa0.lbl.includes('설치 방법') && pwa1.lbl.includes('앱 설치') && pwa2.prompted === 1 && !pwa2.guide && pwa3.guide && pwa4, { pwa0, pwa1, pwa2, pwa3: pwa3.guide, pwa4 });
    const icons = await page.evaluate(() => ({ fav: document.querySelector('link[rel=icon]').getAttribute('href'), apple: document.querySelector('link[rel=apple-touch-icon]').getAttribute('href'), mani: document.querySelector('link[rel=manifest]').getAttribute('href') }));
    ok('회귀: 파비콘·애플 아이콘·매니페스트 링크 그대로', icons.fav === './icon-192.png' && icons.apple === 'apple-touch-icon.png' && icons.mani === 'manifest.webmanifest', icons);
    errTotals.regression = { console: errs.console.length, page: errs.page.length, list: errs.console.concat(errs.page).slice(0, 5) };
    await ctx.close();
  }

  // ── 4. 서비스워커 오프라인 실측 (시나리오마다 새 컨텍스트) ──
  console.log('\n=== 서비스워커 ===');
  const swBoot = async (vp) => {
    const P = await newPage(browser, vp, { sw: true });
    serverUp = true; htmlDelay = 0; marker = '';
    await P.page.goto(URL0, { waitUntil: 'load' });
    await P.page.evaluate(() => navigator.serviceWorker.ready);
    for (let n = 0; n < 10; n++) { if (await P.page.evaluate(() => !!navigator.serviceWorker.controller)) break; await sleep(300); }
    await sleep(600);
    const info = await P.page.evaluate(async () => { const reg = await navigator.serviceWorker.getRegistration(); const keys = await caches.keys(); const c = await caches.open('police-thief-v2-5'); const entries = (await c.keys()).map(r => new URL(r.url).pathname); return { active: !!(reg && reg.active), ctrl: !!navigator.serviceWorker.controller, keys, entries }; });
    return { ...P, info };
  };
  const offNav = async (P, url) => {
    serverUp = false; await P.ctx.setOffline(true);
    const t0 = Date.now(); const resp = await P.page.goto(url, { waitUntil: 'load' }).catch(e => ({ err: String(e) }));
    const ms = Date.now() - t0;
    if (resp && resp.err) return { err: resp.err, ms };
    return { status: resp.status(), ctype: resp.headers()['content-type'], ms };
  };
  const appState = P => P.page.evaluate(() => { const imgs = [...document.images]; return { game: !!window.__game, levels: window.__game && window.__game.LEVELS.length, title: document.title, broken: imgs.filter(i => !(i.complete && i.naturalWidth > 0)).map(i => i.src), imgs: imgs.length, hero: !!document.getElementById('heroImg') && document.getElementById('heroImg').naturalWidth > 0 }; });
  const pushErr = (name, P) => { errTotals[name] = { console: P.errs.console.length, page: P.errs.page.length, list: P.errs.console.concat(P.errs.page).slice(0, 5) }; };
  const PRE = ['/Police-Thief-Escape/', '/Police-Thief-Escape/index.html', '/Police-Thief-Escape/manifest.webmanifest', '/Police-Thief-Escape/lobby-hero.jpg', '/Police-Thief-Escape/icon-192.png', '/Police-Thief-Escape/icon-512.png', '/Police-Thief-Escape/apple-touch-icon.png'];

  // S1
  {
    const P = await swBoot(VPS[0]);
    ok('SW S1: 온라인 1회 → ready·active·controller + police-thief-v2-5 캐시 + 프리캐시 7개 저장', P.info.active && P.info.ctrl && P.info.keys.includes('police-thief-v2-5') && PRE.every(u => P.info.entries.includes(u)), P.info);
    const nav = await offNav(P, URL0); await sleep(300);
    const st = await appState(P);
    await P.page.screenshot({ path: path.join(OUT, 'sw-S1-offline-root.png') });
    ok('SW S1: 오프라인 루트 → 200 text/html · 앱 화면 · 이미지 깨짐 0', nav.status === 200 && /text\/html/.test(nav.ctype) && st.game && st.levels === 18 && st.broken.length === 0 && st.hero, { nav, st });
    const play = await P.page.evaluate(() => { const g = window.__game; g.startLevel(12); g.closeModal(true); for (let i = 0; i < 20; i++) g.update(.05); return { screen: g.screen, lv: g.G.lv }; });
    ok('SW S1: 오프라인에서 13단계 시작·동작', play.screen === 'game' && play.lv === 12, play);
    pushErr('sw-S1', P); await P.ctx.close();
  }
  // S2
  {
    const P = await swBoot(VPS[0]);
    const nav = await offNav(P, URL0 + '?test=1'); await sleep(300);
    const st = await appState(P);
    await P.page.screenshot({ path: path.join(OUT, 'sw-S2-offline-query.png') });
    ok('SW S2: 오프라인 ?test=1 → 앱 화면(ignoreSearch)', nav.status === 200 && /text\/html/.test(nav.ctype) && st.game && st.broken.length === 0, { nav, st });
    pushErr('sw-S2', P); await P.ctx.close();
  }
  // S3a
  {
    const P = await swBoot(VPS[0]);
    const del = await P.page.evaluate(async () => { const c = await caches.open('police-thief-v2-5'); const d = await c.delete('./index.html', { ignoreSearch: true }); return { d, left: (await c.keys()).map(r => new URL(r.url).pathname) }; });
    const nav = await offNav(P, URL0); await sleep(300);
    const st = await appState(P);
    const nav2 = await offNav(P, URL0 + 'index.html?from=s3a'); await sleep(300);
    const st2 = await appState(P);
    await P.page.screenshot({ path: path.join(OUT, 'sw-S3a-index-deleted.png') });
    ok('SW S3a: 캐시에서 index.html만 삭제 → 오프라인 루트·index.html?… 모두 ./ 폴백으로 앱 화면', del.d && !del.left.includes('/Police-Thief-Escape/index.html') && nav.status === 200 && st.game && nav2.status === 200 && st2.game, { del, nav, nav2 });
    pushErr('sw-S3a', P); await P.ctx.close();
  }
  // S3b (폰 + 태블릿 1024×768)
  for (const vp of [VPS[0], VPS[1]]) {
    const P = await swBoot(vp);
    await P.page.evaluate(async () => { for (const k of await caches.keys()) { const c = await caches.open(k); for (const r of await c.keys()) await c.delete(r); } });
    const empty = await P.page.evaluate(async () => { let n = 0; for (const k of await caches.keys()) n += (await (await caches.open(k)).keys()).length; return n; });
    const nav = await offNav(P, URL0); await sleep(300);
    const card = await P.page.evaluate(() => { const b = document.getElementById('retry'), h = document.querySelector('h1'), cardEl = document.querySelector('.card'); const r = b && b.getBoundingClientRect(), c = cardEl && cardEl.getBoundingClientRect(); return { h1: h && h.textContent, p: (document.querySelector('p') || {}).textContent, em: (document.querySelector('.em') || {}).textContent, btn: b && b.textContent, btnH: r && Math.round(r.height), btnFont: b && getComputedStyle(b).fontSize, bg: getComputedStyle(document.body).backgroundColor, centered: c && Math.abs((c.left + c.right) / 2 - innerWidth / 2) < 2 && Math.abs((c.top + c.bottom) / 2 - innerHeight / 2) < 2, hs: document.documentElement.scrollWidth <= innerWidth, ext: performance.getEntriesByType('resource').length }; });
    await P.page.screenshot({ path: path.join(OUT, `sw-S3b-offline-card-${vp.name}.png`) });
    // 다시 시도 버튼 클릭 → 새로고침(여전히 오프라인이라 카드가 다시 뜸)
    await P.page.evaluate(() => { window.__before = 1; });
    await Promise.all([P.page.waitForNavigation({ waitUntil: 'load' }), P.page.click('#retry')]);
    const reloaded = await P.page.evaluate(() => ({ fresh: window.__before === undefined, h1: (document.querySelector('h1') || {}).textContent }));
    ok(`SW S3b [${vp.name}]: 캐시 완전 비움 → 오프라인 루트 = 밝은 HTML 카드(text/html, 🚓·제목·안내·🔄 다시 시도 ≥44px, 가운데) + 버튼 클릭 시 새로고침`, empty === 0 && /text\/html/.test(nav.ctype) && !/text\/plain/.test(nav.ctype) && card.h1 === '오프라인 상태예요' && card.p === '인터넷에 연결한 뒤 다시 시도해 주세요' && card.em === '🚓' && card.btn.includes('다시 시도') && card.btnH >= 44 && card.centered && card.hs && card.ext === 0 && reloaded.fresh && reloaded.h1 === '오프라인 상태예요', { nav, card, reloaded });
    // S3b 카드 응답 헤더(Cache-Control) — SW 안에서 같은 경로로 만든 응답을 직접 확인
    pushErr('sw-S3b-' + vp.name, P); // 아래 504 확인용 fetch가 남기는 'Failed to load resource' 로그는 집계에서 뺀다
    if (vp === VPS[0]) {
      const hdr = await P.page.evaluate(async () => { const r = await fetch(location.href, { mode: 'same-origin' }).catch(e => null); return r && { status: r.status, ctype: r.headers.get('content-type') }; });
      ok('SW S3b: 자산(fetch, 비내비게이션) 요청에는 카드 대신 504 빈 응답', hdr && hdr.status === 504, hdr);
    }
    await P.ctx.close();
  }
  // 타임아웃 + 온라인 복귀 network-first
  {
    const P = await swBoot(VPS[0]);
    // 서버는 살아 있지만 HTML 응답을 8초 동안 붙잡는다 → SW가 3초에 끊고 캐시로
    serverUp = true; htmlDelay = 8000; marker = 'SLOW-' + Date.now();
    const t0 = Date.now(); const resp = await P.page.goto(URL0, { waitUntil: 'load' }); const ms = Date.now() - t0;
    const st = await appState(P); const mk = await P.page.evaluate(() => (document.getElementById('__marker') || {}).textContent || '');
    await P.page.screenshot({ path: path.join(OUT, 'sw-timeout-fallback.png') });
    ok('SW 타임아웃: HTML 응답 8초 지연 → 약 3초 뒤 캐시 화면으로 폴백', resp.status() === 200 && ms >= 2800 && ms < 6000 && st.game && mk === '', { ms, status: resp.status(), marker: mk });
    htmlDelay = 0; marker = 'FRESH-' + Date.now();
    const t1 = Date.now(); await P.page.reload({ waitUntil: 'load' }); const ms2 = Date.now() - t1; await sleep(200);
    const mk2 = await P.page.evaluate(() => (document.getElementById('__marker') || {}).textContent || '');
    ok('SW 업데이트: 온라인 복귀 → network-first로 최신 index.html 반영', mk2 === marker, { ms: ms2, marker: mk2 });
    // 최신 응답이 캐시에도 저장됐는지 → 오프라인에서 최신 마커가 보임
    await sleep(300);
    const nav = await offNav(P, URL0); await sleep(200);
    const mk3 = await P.page.evaluate(() => (document.getElementById('__marker') || {}).textContent || '');
    ok('SW 업데이트: 받은 최신 HTML이 캐시에 저장 → 오프라인에서도 최신', nav.status === 200 && mk3 === marker, { nav, mk3 });
    marker = ''; serverUp = true;
    pushErr('sw-timeout', P); await P.ctx.close();
  }

  for (const k in errTotals) ok(`[${k}] console.error 0 · pageerror 0`, errTotals[k].console === 0 && errTotals[k].page === 0, errTotals[k]);
  console.log(`\nPASS ${report.pass.length} / FAIL ${report.fail.length}`);
  fs.writeFileSync(path.join(OUT, 'report.json'), JSON.stringify({ report, errTotals }, null, 1));
  await browser.close(); srv.close();
  process.exit(report.fail.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
