// TASK 003 검증: T0 ext 저장·옛 저장 3종·백업 / T1 바나나 / T2 표정·BGM·춤 / T3 스티커북 24장 / T4 놀이터·무궁화 / T5 호루라기 멀티터치·원형 조이스틱
//              + 화면 회귀(폰·태블릿·1280) + 서비스워커 오프라인(S1/S2/S3a/S3b/업데이트)
// 사용: node tests/verify-task003.js <스크린샷 폴더(저장소 밖 권장)>
let chromium;
try { ({ chromium } = require('playwright')); } catch (e) { ({ chromium } = require(require('path').resolve(__dirname, '../../_qa/node_modules/playwright'))); }
const http = require('http'), fs = require('fs'), path = require('path'), { execSync } = require('child_process');
const ROOT = path.resolve(__dirname, '..');
const OUT = path.resolve(process.argv[2] || path.join(ROOT, '..', '_qa', 'shots', 'pte-task003'));
const BASE = '/Police-Thief-Escape/', PORT = 8769, CACHE = 'police-thief-v2-6', BASE_COMMIT = 'd5b6122';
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
const report = { pass: [], fail: [], data: {} };
const ok = (name, cond, info) => { (cond ? report.pass : report.fail).push(name + (info !== undefined ? ' :: ' + JSON.stringify(info) : '')); console.log((cond ? '  ✅ ' : '  ❌ ') + name + (info !== undefined ? '  ' + JSON.stringify(info).slice(0, 600) : '')); };
const VPS = [{ name: 'phone', w: 390, h: 844, mobile: true }, { name: 'tab1024', w: 1024, h: 768, mobile: false }, { name: 'tab1280', w: 1280, h: 800, mobile: false }];
const errTotals = {};

/* ── 옛 저장 fixture 3종 ── */
const F1_V1 = { unlocked: 5, stars: [3, 3, 2, 1], snd: true, cur: null, coins: 90, inv: { cloak: 1, donut: 0, shoes: 1, box: 0 }, hint: true };
const F2 = { unlocked: 4, stars: [3, 2, 1, 0], snd: true, cur: null, coins: 120, inv: { cloak: 1, donut: 2, shoes: 0, box: 1 }, skins: { thief: ['classic', 'ninja'], police: ['classic'] }, skin: { thief: 'ninja', police: 'classic' }, hunt: [1], maze: [], fc: { lv: { 0: true, 1: true, 2: true }, maze: {}, hunt: { 0: true } }, hint: true };
const F3 = { unlocked: 18, stars: Array(18).fill(3), snd: false, cur: null, coins: 5000, inv: { cloak: 5, donut: 4, shoes: 3, box: 2 }, skins: { thief: ['classic', 'ninja', 'golden'], police: ['classic', 'cyber', 'detective'] }, skin: { thief: 'golden', police: 'detective' }, hunt: [3, 3, 3], maze: [3, 3, 3],
  fc: { lv: Object.fromEntries([...Array(18).keys()].map(i => [i, true])), maze: { 0: true, 1: true, 2: true }, hunt: { 0: true, 1: true, 2: true } }, hint: false };
const FIELDS = ['unlocked', 'stars', 'snd', 'cur', 'coins', 'inv', 'skins', 'skin', 'hunt', 'maze', 'fc', 'hint'];

async function newPage(browser, vp, opts = {}) {
  const ctx = await browser.newContext({ viewport: { width: vp.w, height: vp.h }, isMobile: vp.mobile, hasTouch: vp.mobile, deviceScaleFactor: 1, serviceWorkers: opts.sw ? 'allow' : 'block' });
  const page = await ctx.newPage();
  const errs = { console: [], page: [] };
  page.on('console', m => { if (m.type() === 'error') errs.console.push(m.text()); });
  page.on('pageerror', e => errs.page.push(String(e)));
  return { ctx, page, errs };
}
async function boot(page, save, key) {
  await page.goto(URL0, { waitUntil: 'load' });
  await page.evaluate(([s, k]) => { localStorage.clear(); if (s) localStorage.setItem(k || 'policeThiefEscape_v2', JSON.stringify(s)); }, [save || null, key || null]);
  await page.reload({ waitUntil: 'load' });
  await page.waitForFunction(() => window.__game);
  await sleep(250);
}
const shot = (page, name) => page.screenshot({ path: path.join(OUT, name + '.png') });
const noHScroll = page => page.evaluate(() => ({ sw: document.documentElement.scrollWidth, iw: innerWidth, ok: document.documentElement.scrollWidth <= innerWidth }));
async function layoutCheck(page) {
  return page.evaluate(() => {
    const r = id => { const e = document.getElementById(id); if (!e) return null; const cs = getComputedStyle(e); if (cs.display === 'none' || (!e.offsetParent && cs.position !== 'fixed')) return null; const b = e.getBoundingClientRect(); return b.width ? b : null; };
    const ids = ['pad', 'right', 'mis', 'tb', 'lvname', 'coinHud', 'hp', 'mugLook'], B = {}; ids.forEach(i => B[i] = r(i));
    const W = innerWidth, H = innerHeight, out = [], ov = [];
    for (const i of ids) { const b = B[i]; if (!b) continue; if (b.left < -.5 || b.top < -.5 || b.right > W + .5 || b.bottom > H + .5) out.push(i); }
    const inter = (a, b) => a && b && a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
    for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) if (inter(B[ids[i]], B[ids[j]])) ov.push(ids[i] + '×' + ids[j]);
    return { out, ov };
  });
}
/* 합성 포인터 이벤트 (pointerId로 손가락 구분) */
const PE_SRC = `window.__pe=(el,type,x,y,id)=>el.dispatchEvent(new PointerEvent(type,{bubbles:true,cancelable:true,pointerId:id,pointerType:'touch',isPrimary:id===1,clientX:x,clientY:y,button:0,buttons:type==='pointerup'?0:1}));
window.__padC=()=>{const r=document.getElementById('pad').getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height/2,r:r.width/2};};
window.__stick=()=>{const t=document.getElementById('stick').style.transform;const m=/translate\\((-?[\\d.]+)px, *(-?[\\d.]+)px\\)/.exec(t);return m?{x:+m[1],y:+m[2]}:{x:0,y:0};};`;

(async () => {
  const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });

  // ── 0. 정적·기준선 ──
  console.log('\n=== 0. 문법·기준선 ===');
  {
    const src = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
    const scripts = [...src.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
    let synErr = 0; for (const s of scripts) { try { new Function(s); } catch (e) { synErr++; } }
    ok('정적: 인라인 스크립트 구문 오류 0', synErr === 0, { scripts: scripts.length, synErr });
    const blk = s => s.slice(s.indexOf('/*LEVELS*/'), s.indexOf('/*END*/') + 7);
    let baseSrc = ''; try { baseSrc = execSync(`git show ${BASE_COMMIT}:index.html`, { cwd: ROOT, maxBuffer: 1 << 26 }).toString('utf8'); } catch (e) { }
    ok(`정적: /*LEVELS*/~/*END*/ 18단계 데이터가 TASK 002 머지 커밋(${BASE_COMMIT})과 한 글자도 같음`, baseSrc && blk(baseSrc) === blk(src), { baseLen: blk(baseSrc).length, curLen: blk(src).length });
    const cm = execSync('node tests/check-maps.js', { cwd: ROOT }).toString().trim().split('\n').pop();
    ok('정적: node tests/check-maps.js → ALL MAPS OK (18)', cm === 'ALL MAPS OK (18)', cm);
    const sw = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8'), code = sw.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
    ok('정적: sw.js CACHE_NAME police-thief-v2-6 · cache.addAll 미사용 · AbortController 3초', /CACHE_NAME = 'police-thief-v2-6'/.test(sw) && !/\.addAll\s*\(/.test(code) && /AbortController/.test(code) && /HTML_TIMEOUT_MS = 3000/.test(code));
    let baseSw = ''; try { baseSw = execSync(`git show ${BASE_COMMIT}:sw.js`, { cwd: ROOT }).toString('utf8'); } catch (e) { }
    ok('정적: sw.js는 CACHE_NAME 한 줄만 바뀜(TASK 002 로직 유지)', baseSw.replace("police-thief-v2-5", "police-thief-v2-6") === sw);
    const ac = (src.match(/\$\('act'\)\.(onclick|textContent)\s*=/g) || []).length;
    ok('정적(T5): #act의 onclick·textContent 통째 교체 0 · pointerdown 핸들러 · Space→actPress()', ac === 0 && /\$\('act'\)\.addEventListener\('pointerdown'/.test(src) && /e\.key===' '\)\{actPress\(\)/.test(src) && !/\$\('act'\)\.click\(\)/.test(src), { ac });
    const wBase = (baseSrc.match(/function whistle\(\)\{[^\n]*\n[^\n]*\n[^\n]*\n[^\n]*/) || [''])[0], wCur = (src.match(/function whistle\(\)\{[^\n]*\n[^\n]*\n[^\n]*\n[^\n]*/) || ['x'])[0];
    ok('정적(T5): whistle() 본문 4줄이 기준 커밋과 동일 (8초 쿨타임·부스터 1.4·freeze 2.5 불변)', wBase && wBase === wCur);
  }

  // ── 1. T0 옛 저장 3종 + 백업 ──
  console.log('\n=== 1. T0 ext 저장 · 옛 저장 3종 · 백업 ===');
  {
    const P = await newPage(browser, VPS[0]); const { page } = P;
    const cases = [['①v1', F1_V1, 'policeThiefEscape_v1', ['p_first', 's_heart3'], 0], ['②v2초반', F2, null, ['p_first', 's_heart3', 'p_hunt'], 0],
      ['③v2전부', F3, null, ['p_first', 'p_lv6', 'p_lv9', 'p_lv12', 'p_lv18', 'p_maze', 'p_bigmaze', 'p_hunt', 's_heart3', 's_maze0', 's_hunt3', 's_stars20', 's_all3_12'], 100]];
    report.data.fixtures = {};
    for (const [nm, fx, key, expStk, bonus] of cases) {
      await boot(page, fx, key);
      await sleep(500);
      const r = await page.evaluate(() => { const g = window.__game; return { S: JSON.parse(JSON.stringify(g.SAVE)), toast: document.getElementById('toast').textContent, v2: !!localStorage.getItem('policeThiefEscape_v2') }; });
      const diffs = [];
      for (const k of FIELDS) {
        if (!(k in fx)) continue;
        let exp = fx[k];
        if (k === 'coins') exp = fx.coins + bonus;
        if (k === 'inv') exp = Object.assign({}, fx.inv, { banana: 1 });
        if (JSON.stringify(r.S[k]) !== JSON.stringify(exp)) diffs.push(k);
      }
      const stk = Object.keys(r.S.ext.stk).filter(k => k[0] !== '_').sort(), ms = Object.keys(r.S.ext.stk).filter(k => k[0] === '_').sort();
      const extOk = r.S.ext.v === 1 && r.S.ext.opt.bgm === true && r.S.ext.mg.best === 0 && ['gems', 'tasks', 'bush', 'whistle', 'banana', 'donut2', 'boxnear', 'skin'].every(k => r.S.ext.cnt[k] === 0) && Object.keys(r.S.ext).sort().join() === 'cnt,mg,opt,stk,v';
      ok(`T0 ${nm}: 기존 12필드 불변(코인은 소급 마일스톤 +${bonus}만) · ext 생성(v:1) · 무료 바나나 1 · 소급 스티커 ${expStk.length}장`, diffs.length === 0 && extOk && r.S.inv.banana === 1 && JSON.stringify(stk) === JSON.stringify(expStk.slice().sort()) && r.v2, { diffs, stk: stk.length, ms, coins: r.S.coins, banana: r.S.inv.banana });
      ok(`T0 ${nm}: 로비 진입 토스트 '📒 새 스티커 ${expStk.length}장이 붙었어요!' 한 번`, r.toast === `📒 새 스티커 ${expStk.length}장이 붙었어요!`, r.toast);
      // 새로고침 2회 → 중복 지급 0
      await page.reload({ waitUntil: 'load' }); await sleep(300); await page.reload({ waitUntil: 'load' }); await sleep(600);
      const r2 = await page.evaluate(() => { const g = window.__game; g.loadSave(); g.loadSave(); return { S: JSON.parse(JSON.stringify(g.SAVE)), toast: document.getElementById('toast').classList.contains('on') ? document.getElementById('toast').textContent : '' }; });
      ok(`T0 ${nm}: 새로고침 2회 + loadSave() 재호출 → 바나나·스티커·코인 중복 0, 토스트 없음`, r2.S.inv.banana === 1 && r2.S.coins === r.S.coins && Object.keys(r2.S.ext.stk).length === Object.keys(r.S.ext.stk).length && !r2.toast.includes('스티커'), { banana: r2.S.inv.banana, coins: r2.S.coins, toast: r2.toast });
      report.data.fixtures[nm] = { stickers: stk.length, milestones: ms, coins: r.S.coins };
      if (nm === '③v2전부') {
        await page.evaluate(() => window.__game.show('title')); await sleep(200);
        await shot(page, 't0-lobby-fixture3-phone');
        // 백업 왕복
        const json = await page.evaluate(() => window.__game.exportSave());
        const same = await page.evaluate(j => j === localStorage.getItem('policeThiefEscape_v2'), json);
        ok('T0 백업: exportSave() == localStorage policeThiefEscape_v2 전체 JSON', same && JSON.parse(json).ext.v === 1);
        await boot(page, null);
        const imp = await page.evaluate(j => { const g = window.__game, res = g.importSave(j), S = g.SAVE, o = JSON.parse(j), K = ['coins', 'stars', 'skins', 'skin', 'inv', 'ext', 'unlocked', 'maze', 'hunt', 'fc']; return { res, bad: K.filter(k => JSON.stringify(S[k]) !== JSON.stringify(o[k])), lobbyCoins: document.getElementById('coinTop').textContent }; }, json);
        ok('T0 백업: 새 저장에서 importSave(내보낸 JSON) → 코인·별·스킨·도구·ext 동일 복원', imp.res.ok && imp.bad.length === 0 && imp.lobbyCoins === '5100', imp);
        const bad = await page.evaluate(() => { const g = window.__game, before = localStorage.getItem('policeThiefEscape_v2'), sb = JSON.stringify(g.SAVE); const rs = ['{bad json', '[1,2,3]', '{"coins":5}', 'null', '"text"', '{"stars":"x","unlocked":1}'].map(t => g.importSave(t).ok); return { rs, same: before === localStorage.getItem('policeThiefEscape_v2') && sb === JSON.stringify(g.SAVE) }; });
        ok('T0 백업: 잘못된 JSON 6종 importSave → 모두 거부 · 저장 무변경', bad.rs.every(x => x === false) && bad.same, bad);
        // UI: 놀이 방법 → 💾 저장 백업 → 모달
        await page.click('#tHelp'); await sleep(150);
        const hb = await page.evaluate(() => { const b = document.getElementById('bkBtn'), m = document.getElementById('bgmTgl'); return { bk: b && b.getBoundingClientRect().height, bgm: m && m.textContent, bgmH: m && m.getBoundingClientRect().height }; });
        await shot(page, 't0-help-modal-phone');
        await page.click('#bkBtn'); await sleep(150);
        const bm = await page.evaluate(() => ({ title: document.getElementById('mtitle').textContent, hint: document.getElementById('mhint').textContent, ta: document.getElementById('bkTxt').value === localStorage.getItem('policeThiefEscape_v2'), btns: [...document.querySelectorAll('#mbody .row button')].map(b => b.textContent) }));
        await shot(page, 't0-backup-modal-phone');
        await page.fill('#bkTxt', '{이상한 글자'); await page.click('text=📥 붙여넣은 저장 불러오기'); await sleep(150);
        const bt = await page.evaluate(() => ({ toast: document.getElementById('toast').textContent, coins: window.__game.SAVE.coins }));
        ok('T0 백업 UI: 놀이 방법 맨 아래 💾 저장 백업(≥44px)·🎵 음악 버튼 → 백업 모달(안내·전체 JSON·📋 복사·📥 불러오기) · 잘못된 붙여넣기는 토스트·무변경', hb.bk >= 44 && hb.bgmH >= 44 && hb.bgm === '🎵 음악 켜짐' && bm.title === '💾 저장 백업' && bm.hint === '업데이트·새로 설치 전에 꼭 복사해 둬요.' && bm.ta && bm.btns.length === 2 && bt.toast.includes('올바르지') && bt.coins === 5100, { hb, bm, bt });
        // 올바른 붙여넣기 → 확인(ask) → 적용
        const j2 = JSON.stringify(Object.assign(JSON.parse(json), { coins: 4321 }));
        await page.fill('#bkTxt', j2); await page.click('text=📥 붙여넣은 저장 불러오기'); await sleep(150);
        const askT = await page.evaluate(() => document.getElementById('mtitle').textContent);
        await page.click('text=⭕ 응'); await sleep(150);
        const after = await page.evaluate(() => ({ coins: window.__game.SAVE.coins, ls: JSON.parse(localStorage.getItem('policeThiefEscape_v2')).coins }));
        ok('T0 백업 UI: 올바른 JSON 붙여넣기 → ⭕ 응/❌ 아니 확인 → 적용(코인 4321)', askT.includes('이 저장으로 바꿀까요') && after.coins === 4321 && after.ls === 4321, { askT, after });
      }
    }
    // 새 플레이어: ext v:0 경로로 무료 바나나 1
    await boot(page, null);
    const np = await page.evaluate(() => ({ b: window.__game.SAVE.inv.banana, v: window.__game.SAVE.ext.v, stk: Object.keys(window.__game.SAVE.ext.stk).length }));
    ok('T0 새 플레이어(빈 localStorage): ext 생성·v:1·무료 바나나 1·스티커 0', np.b === 1 && np.v === 1 && np.stk === 0, np);
    // 원본에 inv.banana가 있던 v2(ext 없음) → 무료 지급 안 함
    await boot(page, Object.assign({}, F2, { inv: Object.assign({}, F2.inv, { banana: 3 }) }));
    const hb3 = await page.evaluate(() => window.__game.SAVE.inv.banana);
    ok('T0 순서: 원본에 inv.banana:3이 이미 있으면 무료 지급 없이 3 유지', hb3 === 3, hb3);
    // 형이 틀린 ext → 기본값으로 정리 (v:0이면 마이그레이션 1회)
    await boot(page, Object.assign({}, F2, { ext: { v: 'x', stk: 5, cnt: { gems: 'a', used: 3 }, mg: { best: 9, plays: -2 }, opt: { bgm: 'yes' } } }));
    const fe = await page.evaluate(() => window.__game.SAVE.ext);
    ok('T0: 형이 틀린 ext → 기본값 정리(stk 객체·cnt 숫자 0·mg.best 0~3·opt.bgm true) 후 v:1', fe.v === 1 && typeof fe.stk === 'object' && fe.cnt.gems === 0 && typeof fe.cnt.used === 'object' && fe.mg.best === 3 && fe.mg.plays === 0 && fe.opt.bgm === true, fe);
    errTotals.t0 = { console: P.errs.console.length, page: P.errs.page.length, list: P.errs.console.concat(P.errs.page).slice(0, 5) };
    await P.ctx.close();
  }

  // ── 2. T1 바나나 ──
  console.log('\n=== 2. T1 바나나 ===');
  {
    const P = await newPage(browser, VPS[0]); const { page } = P;
    await boot(page, Object.assign({}, F2, { coins: 100 }));
    await page.click('#tShop'); await sleep(150);
    const rows = await page.evaluate(() => [...document.querySelectorAll('.toolrow')].map(r => r.querySelector('.ic').textContent + '|' + r.querySelector('.buybtn').textContent));
    await shot(page, 't1-shop-banana-phone');
    await page.locator('.toolrow').nth(3).locator('.buybtn').click(); await sleep(100);
    const buy = await page.evaluate(() => ({ b: window.__game.SAVE.inv.banana, c: window.__game.SAVE.coins }));
    ok('T1 상점: 도구 탭 4번째 🍌 🪙 30 → 구매 시 SAVE.inv.banana +1 · 코인 −30', rows.length === 4 && rows[3] === '🍌|🪙 30' && buy.b === 2 && buy.c === 70, { rows, buy });
    await page.evaluate(() => window.__game.closeModal(true));
    // 단계 1: 순찰 경찰 경로 위에 바나나
    const s1 = await page.evaluate(() => {
      const g = window.__game; g.startLevel(0); g.closeModal(true); const G = g.G; G.safe = 999;
      const hud = { btn: !!document.getElementById('it_banana'), glow: document.getElementById('it_banana').classList.contains('glow'), grid: getComputedStyle(document.getElementById('items')).gridTemplateColumns.split(' ').length, n: document.querySelectorAll('#items .it').length };
      const c = G.cops.find(c => c.state === 'walk' && c.path.length > 2); const t = c.path[2];
      Object.assign(G.p, { fx: t[0], fy: t[1], tx: t[0], ty: t[1], ox: t[0], oy: t[1], path: [], moving: false });
      const r1 = g.useItem('banana'), r2 = g.useItem('banana');
      return { hud, cop: c.id, tile: t, r1, r2, banana: G.banana, inv: G.inv.banana, sinv: g.SAVE.inv.banana };
    });
    const t2 = await page.evaluate(() => document.getElementById('toast').textContent);
    await sleep(80); await shot(page, 't1-banana-placed-phone');
    ok('T1 HUD: it_banana 버튼(2행 3열 = 도구 5 + 🎒) · 첫 만남 반짝임', s1.hud.btn && s1.hud.glow && s1.hud.grid === 3 && s1.hud.n === 6, s1.hud);
    ok('T1 놓기: copPass 칸에 G.banana · 개수 −1 · 이미 놓여 있으면 차감 없이 "이미 바나나가 놓여 있어요"', s1.r1 === true && s1.r2 === false && s1.banana && s1.banana.x === s1.tile[0] && s1.inv === 1 && s1.sinv === 1 && t2 === '이미 바나나가 놓여 있어요', s1);
    const wall = await page.evaluate(() => { const g = window.__game, G = g.G; G.inv.banana = 1; const b = G.banana; G.banana = null; let t = null; for (let y = 0; y < G.h && !t; y++)for (let x = 0; x < G.w; x++)if (g.canWalk(x, y) && !g.copPass(x, y)) { t = [x, y]; break; } Object.assign(G.p, { fx: t[0], fy: t[1], tx: t[0], ty: t[1] }); const r = g.useItem('banana'); const res = { t, r, inv: G.inv.banana, toast: document.getElementById('toast').textContent }; G.banana = b; G.inv.banana = 0; return res; });
    ok('T1 놓기: 경찰이 못 다니는 칸(덤불·문 등)에서는 "여기에는 놓을 수 없어요"·차감 0', wall.r === false && wall.inv === 1 && wall.toast === '여기에는 놓을 수 없어요', wall);
    // 저장(이어하기)에 바나나 없음
    await page.evaluate(() => document.getElementById('bSave').click());
    const snap = await page.evaluate(() => JSON.stringify(window.__game.SAVE.cur));
    const sk = Object.keys(JSON.parse(snap)).sort().join();
    ok('T1 이어하기: 💾 저장한 snapshot()은 기존 구조 그대로(lv·keys·st·items·gems·inv·hp·doors) — 놓인 바나나 위치 없음', sk === 'doors,gems,hp,inv,items,keys,lv,st', sk);
    // 플레이어를 출발점으로, 경찰이 바나나 칸에 올 때까지 시뮬레이션
    const sim = await page.evaluate(() => {
      const g = window.__game, G = g.G; G.state = 'paused';
      Object.assign(G.p, { fx: G.start[0], fy: G.start[1], tx: G.start[0], ty: G.start[1], ox: G.start[0], oy: G.start[1] });
      const c = G.cops[0]; let t = 0; G.state = 'play';
      while (!(c.slip > 0) && t < 30) { g.update(.02); t += .02; }
      const at = { t: +t.toFixed(2), x: c.x, y: c.y, slip: c.slip, banana: G.banana, state: c.state, bub: c.bub && c.bub.txt, toast: document.getElementById('toast').textContent, cnt: g.SAVE.ext.cnt.banana, stk: !!g.SAVE.ext.stk.f_banana };
      // 미끄러진 동안: 플레이어를 경찰 바로 앞(무적 해제)에 두고 시야·사격·미터 0 확인
      G.safe = 0; G.fx.cloak = 0; const fx = c.x + Math.round(Math.cos(c.ang)), fy = c.y + Math.round(Math.sin(c.ang));
      const spot = g.canWalk(fx, fy) ? [fx, fy] : [c.x, c.y];
      Object.assign(G.p, { fx: spot[0], fy: spot[1], tx: spot[0], ty: spot[1], ox: spot[0], oy: spot[1] });
      let sees = 0, bullets = 0, meter = 0, moved = 0, hp = G.hp, dur = t; const x0 = c.x, y0 = c.y, frames = [];
      while (c.slip > 0 && t < 40) { g.update(.02); t += .02; if (c.sees) sees++; bullets = Math.max(bullets, G.bullets.length); meter = Math.max(meter, c.meter); if (c.x !== x0 || c.y !== y0) moved++; if (c.slip > 0) frames.push(Math.floor((3 - c.slip) / .75) % 4); }
      const after = { slipDur: +(t - dur).toFixed(2), state: c.state, slip: c.slip, path: c.path.length };
      G.safe = 999; Object.assign(G.p, { fx: G.start[0], fy: G.start[1], tx: G.start[0], ty: G.start[1] });
      G.state = 'paused';
      return { at, sees, bullets, meter, moved, hp0: hp, hp: G.hp, after, rot: [...new Set(frames)] };
    });
    ok('T1 미끄러짐: 순찰 경찰이 바나나 칸에 도착하는 순간 c.slip=3 · 바나나 사라짐 · 😵 · "🍌 꽝! 경찰이 넘어졌다!" · cnt.banana=1 · f_banana 스티커', sim.at.slip > 2.9 && sim.at.banana === null && sim.at.bub === '😵' && sim.at.toast === '🍌 꽝! 경찰이 넘어졌다!' && sim.at.cnt === 1 && sim.at.stk && sim.at.x === s1.tile[0] && sim.at.y === s1.tile[1], sim.at);
    ok('T1 미끄러짐 3초 동안: 바로 앞 도둑을 봐도 sees=0·총알 0·meter 0·이동 0·하트 불변, 90°×4 회전 프레임', sim.sees === 0 && sim.bullets === 0 && sim.meter === 0 && sim.moved === 0 && sim.hp === sim.hp0 && sim.rot.length === 4, { sees: sim.sees, bullets: sim.bullets, meter: sim.meter, moved: sim.moved, rot: sim.rot });
    ok('T1 3초 뒤 원래 순찰 복귀(copResume → walk/home)', Math.abs(sim.after.slipDur - 3) < .05 && (sim.after.state === 'walk' || sim.after.state === 'home') && sim.after.slip === 0, sim.after);
    report.data.banana = { arriveT: sim.at.t, slipDur: sim.after.slipDur };
    // 미끄러지는 장면 스크린샷 (회전 1.5초 지점)
    await page.evaluate(() => { const g = window.__game, G = g.G, c = G.cops[0]; c.slip = 1.4; c.state = 'slip'; c.bub = null; G.state = 'paused'; });
    await sleep(80); await shot(page, 't1-cop-slipping-phone');
    await page.evaluate(() => { const g = window.__game, G = g.G, c = G.cops[0]; c.slip = 0; G.state = 'play'; g.update(.016); G.state = 'paused'; });
    await sleep(80); await shot(page, 't1-cop-recovered-phone');
    // 미로
    const mz = await page.evaluate(() => {
      const g = window.__game; g.startMaze(0); const G = g.G; G.safe = 999; G.inv.banana = 1; G.state = 'paused';
      const vis = id => { const e = document.getElementById(id); return !!e && getComputedStyle(e).display !== 'none' && !!e.offsetParent; };
      const shown = { items: vis('items'), banana: vis('it_banana'), act: vis('act') };
      const c = G.cops[0]; let t = null;
      for (let i = 0; i < 20 && !t; i++) { if (c.path.length > 2) t = c.path[2]; else { G.state = 'play'; g.update(.05); G.state = 'paused'; } }
      if (!t) return { err: 'no path', shown };
      Object.assign(G.p, { fx: t[0], fy: t[1], tx: t[0], ty: t[1], ox: t[0], oy: t[1] });
      const r = g.useItem('banana'); Object.assign(G.p, { fx: G.start[0], fy: G.start[1], tx: G.start[0], ty: G.start[1], ox: G.start[0], oy: G.start[1] });
      for (const o of G.cops) if (o !== c) { o.path = []; o.state = 'search'; o.wait = 99; }
      let k = 0; G.state = 'play'; while (!(c.slip > 0) && k < 2000) { g.update(.02); k++; }
      const slipped = c.slip > 0;
      // 넘어진 경찰에 닿아도 안 잡힘
      G.safe = 0; G.fx.cloak = 0; const cat0 = G.catches;
      Object.assign(G.p, { fx: c.x, fy: c.y, tx: c.x, ty: c.y, ox: c.x, oy: c.y });
      let caughtDuring = 0; for (let i = 0; i < 60 && c.slip > 0; i++) { g.update(.02); if (G.state === 'caught' || G.catches !== cat0) caughtDuring++; }
      G.safe = 999; Object.assign(G.p, { fx: G.start[0], fy: G.start[1], tx: G.start[0], ty: G.start[1] });
      let n = 0; while (c.slip > 0 && n < 400) { g.update(.02); n++; }
      return { shown, r, slipped, caughtDuring, state: c.state, path: c.path.length, cat: G.catches };
    });
    ok('T1 미로: 도구 줄(🍌 포함) 보임 · 바나나 설치 → 추격/배회 경찰 미끄러짐 · 넘어진 경찰에 닿아도 안 잡힘 · 끝나면 roam 복귀', mz.shown && mz.shown.items && mz.shown.banana && !mz.shown.act && mz.r && mz.slipped && mz.caughtDuring === 0 && mz.state === 'roam', mz);
    await sleep(60); await shot(page, 't1-maze-items-phone');
    const lay = await layoutCheck(page);
    ok('T1 미로: 도구 줄·미니맵·HUD 겹침/잘림 0', lay.out.length === 0 && lay.ov.length === 0, lay);
    // 도둑 잡기: 차감·설치 0
    const hu = await page.evaluate(() => { const g = window.__game; g.startHunt(0); const G = g.G; G.inv.banana = 2; const sb = g.SAVE.inv.banana; const r = g.useItem('banana'); return { r, inv: G.inv.banana, sb0: sb, sb: g.SAVE.inv.banana, banana: G.banana, toast: document.getElementById('toast').textContent, items: getComputedStyle(document.getElementById('items')).display }; });
    ok('T1 도둑 잡기: useItem("banana") → false · 차감 0 · 설치 0 · 안내 토스트 · 도구 줄 숨김', hu.r === false && hu.inv === 2 && hu.sb === hu.sb0 && hu.banana === null && hu.toast === '도둑 잡기에서는 바나나를 쓸 수 없어요' && hu.items === 'none', hu);
    errTotals.t1 = { console: P.errs.console.length, page: P.errs.page.length, list: P.errs.console.concat(P.errs.page).slice(0, 5) };
    await P.ctx.close();
  }

  // ── 3. T2 표정 · BGM · 춤 ──
  console.log('\n=== 3. T2 표정 말풍선 · BGM · 승리 춤 ===');
  {
    const P = await newPage(browser, VPS[1]); const { page } = P;
    await boot(page, F2);
    const bub = await page.evaluate(() => {
      const g = window.__game; g.startLevel(1); g.closeModal(true); const G = g.G; G.state = 'paused'; G.safe = 999;
      const R = {}, put = (x, y, ox, oy) => Object.assign(G.p, { fx: x, fy: y, tx: x, ty: y, ox: ox ?? x, oy: oy ?? y, path: [], moving: false });
      const c = G.cops[0];
      // 💤 : 복귀(home) 끝 → guard
      c.state = 'home'; c.path = []; c.tx = Math.round(c.x); c.ty = Math.round(c.y); c.x = c.tx; c.y = c.ty; g.updCop(c, .016); R.zz = c.bub && c.bub.txt;
      // 수명: 1.2초 뒤 소멸
      let life = 0; while (c.bub && life < 3) { g.bubTick(.02); life += .02; } R.life = +life.toFixed(2);
      // ❓ : 발소리 0→1, 1→2
      c.state = 'guard'; c.zz = 99; G.safe = 0; let spot = null; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = c.x + dx, y = c.y + dy; if (g.canWalk(x, y)) { spot = [x, y]; c.ang = Math.atan2(-dy, -dx); c.tang = c.ang; break; } }
      put(spot[0], spot[1]); G.p.fx = spot[0] + (spot[0] - c.x) * .4; G.p.fy = spot[1] + (spot[1] - c.y) * .4; G.p.moving = true; G.fx.cloak = 6; c.hear = 0; g.updCop(c, .016); R.q1 = c.bub && c.bub.txt; R.h1 = c.hear;
      c.grace = 0; c.bub = null; g.updCop(c, .016); R.q2 = c.bub && c.bub.txt; R.h2 = c.hear;
      // 😠 : 시야에 들어온 순간
      c.hear = 0; c.bub = null; G.fx.cloak = 0; G.p.moving = false; c.ang = c.tang = Math.atan2(spot[1] - c.y, spot[0] - c.x); put(spot[0], spot[1]); c.was = false; g.updCop(c, .016); R.an = c.bub && c.bub.txt; R.sees = c.sees;
      // 도둑 😱 : G.alarm false→true (update 경로)
      G.alarm = false; G.pbub = null; c.was = false; c.sees = false; G.state = 'play'; G.safe = 0; g.update(.016); G.state = 'paused'; R.scream = G.pbub && G.pbub.txt; R.alarm = G.alarm; R.everSeen = G.everSeen;
      // 캐릭터당 1개: 새 표정이 오면 교체
      R.single = typeof c.bub === 'object' && !Array.isArray(c.bub); g.cBub(c, '💤'); g.cBub(c, '😠'); R.replaced = c.bub.txt;
      // 😋 : 도넛
      G.safe = 999; G.inv.donut = 1; c.bub = null; put(spot[0], spot[1]); G.state = 'play'; const used = g.useItem('donut'); G.state = 'paused'; R.yum = c.bub && c.bub.txt; R.dstate = c.state; R.used = used;
      // 🤫 덤불 진입 / 😆 열쇠
      let bush = null; for (let y = 0; y < G.h && !bush; y++)for (let x = 0; x < G.w; x++)if (G.t[y][x] === 'L') { for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (G.t[y + dy] && G.t[y + dy][x + dx] === '.') { bush = [x, y, x + dx, y + dy]; break; } if (bush) break; }
      G.pbub = null; put(bush[0], bush[1], bush[2], bush[3]); g.arrive(); R.hush = G.pbub && G.pbub.txt;
      G.pbub = null; put(bush[0], bush[1], bush[0], bush[1]); g.arrive(); R.hushAgain = G.pbub && G.pbub.txt; // 덤불→덤불은 다시 안 뜸
      const k = G.keys.find(k => !k.got); G.pbub = null; put(k.x, k.y); g.arrive(); R.key = G.pbub && G.pbub.txt;
      put(G.start[0], G.start[1]);
      return R;
    });
    ok('T2 경찰 💤(guard 진입)·❓(발소리 0→1, 1→2)·😠(발견 순간)·😋(도넛)', bub.zz === '💤' && bub.q1 === '❓' && bub.h1 === 1 && bub.q2 === '❓' && bub.h2 === 2 && bub.an === '😠' && bub.sees && bub.yum === '😋' && bub.dstate === 'donut', bub);
    ok('T2 도둑 😱(G.alarm false→true)·🤫(덤불 진입 순간만, 덤불→덤불 반복 없음)·😆(열쇠)', bub.scream === '😱' && bub.alarm && bub.everSeen && bub.hush === '🤫' && !bub.hushAgain && bub.key === '😆', bub);
    ok('T2 말풍선 1.2초 뒤 소멸 · 캐릭터당 1개(새 표정이 오면 교체)', Math.abs(bub.life - 1.2) < .03 && bub.single && bub.replaced === '😠', { life: bub.life, replaced: bub.replaced });
    // 표정 스크린샷 (8종을 한 화면에 연출)
    await page.evaluate(() => { const g = window.__game; g.startLevel(3); g.closeModal(true); const G = g.G; G.state = 'paused'; const em = ['💤', '❓', '😠', '😋', '😵']; G.cops.forEach((c, i) => { c.bub = { txt: em[i % 5], t: 1.2 }; }); G.pbub = { txt: '😱', t: 1.2 }; });
    await sleep(80); await shot(page, 't2-bubbles-cops-tab');
    for (const [e, n] of [['🤫', 'hush'], ['😆', 'key']]) { await page.evaluate(e => { window.__game.G.pbub = { txt: e, t: 1.2 }; }, e); await sleep(60); await shot(page, 't2-bubble-thief-' + n + '-tab'); }
    // BGM: 단계 sneak → chase → exit → sneak (일시정지 상태에서 값만 바꿔 전환 시간 측정)
    const sw = async (fn, want) => page.evaluate(async ([fs, want]) => { const g = window.__game; (new Function('g', fs))(g); const t0 = performance.now(); while (g.BGM.pattern !== want && performance.now() - t0 < 1500) await new Promise(r => requestAnimationFrame(r)); return { pat: g.BGM.pattern, bpm: g.BGM.bpm, ms: Math.round(performance.now() - t0) }; }, [fn, want]);
    await page.evaluate(() => { const g = window.__game; g.startLevel(1); g.closeModal(true); g.G.state = 'paused'; g.G.alarm = false; g.G.exitOpen = false; });
    const b0 = await sw('', 'sneak');
    const n0 = await page.evaluate(() => window.__game.BGM.notes); await sleep(1500); const n1 = await page.evaluate(() => window.__game.BGM.notes);
    const b1 = await sw('g.G.alarm=true', 'chase');
    const b2 = await sw('g.G.alarm=false;g.G.exitOpen=true', 'exit');
    const b3 = await sw('g.G.exitOpen=false', 'sneak');
    report.data.bgmLevel = { b0, b1, b2, b3, notes: [n0, n1] };
    ok('T2 BGM 단계: 살금살금 90bpm → 쫓김 150bpm → 출구 열림 120bpm → 살금살금, 각 전환 0.3초 안 · notes 증가', b0.pat === 'sneak' && b0.bpm === 90 && b1.pat === 'chase' && b1.bpm === 150 && b2.pat === 'exit' && b2.bpm === 120 && b3.pat === 'sneak' && [b1, b2, b3].every(b => b.ms <= 300) && n1 > n0, report.data.bgmLevel);
    // 미로
    await page.evaluate(() => { const g = window.__game; g.startMaze(0); const G = g.G; G.state = 'paused'; G.cops.forEach(c => c.sees = false); Object.assign(G.p, { fx: G.start[0], fy: G.start[1] }); });
    const m0 = await sw('', 'sneak'), m1 = await sw('g.G.cops[0].sees=true', 'chase'), m2 = await sw('g.G.cops[0].sees=false;g.G.p.fx=g.G.L.ex-3;g.G.p.fy=g.G.L.ey', 'exit'), m3 = await sw('const G=g.G;let b=null,bd=0;for(let y=0;y<G.h;y++)for(let x=0;x<G.w;x++){if(!g.canWalk(x,y))continue;const d=Math.hypot(x-G.L.ex,y-G.L.ey);if(d>bd){bd=d;b=[x,y];}}G.p.fx=b[0];G.p.fy=b[1];', 'sneak');
    ok('T2 BGM 미로: 시작부터 exitOpen이어도 살금살금 → 경찰 발견 쫓김 → 출구 8칸 안 출구 열림 → 멀어지면 살금살금', m0.pat === 'sneak' && m1.pat === 'chase' && m2.pat === 'exit' && m3.pat === 'sneak' && [m1, m2, m3].every(b => b.ms <= 300), { m0, m1, m2, m3 });
    // 도둑 잡기
    await page.evaluate(() => { const g = window.__game; g.startHunt(0); const G = g.G; G.state = 'paused'; G.cops.forEach(c => c.state = 'roam'); });
    const h0 = await sw('', 'sneak'), h1 = await sw('g.G.cops[0].state="flee"', 'chase'), h2 = await sw('g.G.cops.forEach(c=>c.state="roam")', 'sneak');
    ok('T2 BGM 도둑 잡기: 출구 규칙 미사용 · 도둑 도망(flee) 중 쫓김 · 아니면 살금살금', h0.pat === 'sneak' && h1.pat === 'chase' && h2.pat === 'sneak', { h0, h1, h2 });
    // 음소거·음악만 끄기·로비·숨김·모달 덕킹
    const mute = await page.evaluate(async () => { const g = window.__game, fr = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); const R = {};
      g.toggleSnd(); await fr(); R.sndOff = g.BGM.pattern; R.sndFlag = g.SAVE.snd; g.toggleSnd(); await fr(); R.sndOn = g.BGM.pattern;
      g.SAVE.ext.opt.bgm = false; await fr(); R.bgmOff = g.BGM.pattern; R.sfxStill = g.SAVE.snd; g.SAVE.ext.opt.bgm = true; await fr(); R.bgmOn = g.BGM.pattern;
      g.openModal('테스트', '', b => { }); await fr(); R.duck = g.BGM.state; g.closeModal(true); g.G.state = 'paused'; await fr(); R.unduck = g.BGM.state;
      Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); document.dispatchEvent(new Event('visibilitychange')); R.hidden = g.BGM.pattern;
      delete document.hidden; document.dispatchEvent(new Event('visibilitychange')); await fr(); R.visible = g.BGM.pattern;
      g.show('title'); await fr(); R.lobby = g.BGM.pattern; return R; });
    ok('T2 BGM: 🔊 끄면 off(효과음도 무음)·다시 켜면 재개 · ext.opt.bgm=false면 BGM만 off · 모달 덕킹 · visibilitychange 숨김 정지/복귀 · 로비 무음', mute.sndOff === 'off' && mute.sndFlag === false && mute.sndOn === 'sneak' && mute.bgmOff === 'off' && mute.sfxStill === true && mute.bgmOn === 'sneak' && mute.duck === 'ducked' && mute.unduck === 'playing' && mute.hidden === 'off' && mute.visible === 'sneak' && mute.lobby === 'off', mute);
    // 🎵 음악 버튼
    await page.click('#tHelp'); await sleep(100); await page.click('#bgmTgl'); await sleep(50);
    const tg = await page.evaluate(() => ({ t: document.getElementById('bgmTgl').textContent, v: window.__game.SAVE.ext.opt.bgm, ls: JSON.parse(localStorage.getItem('policeThiefEscape_v2')).ext.opt.bgm }));
    await page.click('#bgmTgl'); await page.evaluate(() => window.__game.closeModal(true));
    ok('T2 놀이 방법 🎵 음악 버튼: 🔇 음악 꺼짐 ↔ 🎵 음악 켜짐, ext.opt.bgm 저장', tg.t === '🔇 음악 꺼짐' && tg.v === false && tg.ls === false, tg);
    // 승리 춤 3초 + 색종이 (모달은 1.1초 뒤)
    await page.evaluate(() => { const g = window.__game; g.startLevel(0); g.closeModal(true); g.G.safe = 99; g.win(); });
    const d0 = await page.evaluate(() => ({ left: Math.round(window.__game.G.danceUntil - performance.now()), modal: document.getElementById('modal').classList.contains('on'), parts: window.__game.G.parts.length, bub: window.__game.G.pbub && window.__game.G.pbub.txt }));
    await sleep(250); await shot(page, 't2-dance-frame1-tab'); await sleep(230); await shot(page, 't2-dance-frame2-tab');
    await sleep(900); const d1 = await page.evaluate(() => ({ modal: document.getElementById('modal').classList.contains('on'), title: document.getElementById('mtitle').textContent, parts: window.__game.G.parts.length }));
    await shot(page, 't2-dance-with-modal-tab');
    ok('T2 승리 춤: win() 순간 3초 춤(danceUntil) + 😆 + 🎉✨ 색종이 · 모달은 1.1초 뒤 열림(춤이 보이게)', d0.left > 2900 && d0.left <= 3000 && !d0.modal && d0.parts > 5 && d0.bub === '😆' && d1.modal && d1.title.includes('탈출 성공') && d1.parts > 0, { d0, d1 });
    // 실패 문구 그대로
    const dm = await page.evaluate(() => { const g = window.__game; g.closeModal(true); g.startLevel(0); g.closeModal(true); g.G.hp = 1; g.G.hurt = 0; g.G.safe = 0; const G = g.G; G.state = 'play'; G.hp = 0; g.DEAD_MSG; /* die() 경로 */ const before = document.getElementById('mhint').textContent; return g.DEAD_MSG; });
    await page.evaluate(() => { const g = window.__game; const G = g.G; G.hp = 1; G.hurt = 0; G.safe = 0; G.bullets.push({ x: G.p.fx, y: G.p.fy, vx: 0, vy: 0, life: 1 }); g.update(.016); });
    const dmh = await page.evaluate(() => document.getElementById('mhint').textContent);
    ok('T2 실패 문구 기존 유지("총에 3번 맞았어요. 처음부터 다시 해 볼까?", DEAD_MSG 상수)', dm === '총에 3번 맞았어요. 처음부터 다시 해 볼까?' && dmh === dm, dmh);
    errTotals.t2 = { console: P.errs.console.length, page: P.errs.page.length, list: P.errs.console.concat(P.errs.page).slice(0, 5) };
    await P.ctx.close();
  }

  // ── 3b. BGM 60초 연속 재생 + 무궁화 실시간 타이밍 (병렬) ──
  console.log('\n=== 3b. BGM 60초 연속 · 무궁화 실시간 판정 시각 ===');
  {
    const A = await newPage(browser, VPS[1]), B = await newPage(browser, VPS[0]);
    await boot(A.page, F2); await boot(B.page, F2);
    const long = (async () => {
      await A.page.evaluate(() => { const g = window.__game; g.startLevel(1); g.closeModal(true); g.G.state = 'paused'; g.G.alarm = false; g.G.exitOpen = false; });
      await sleep(400); const pts = [];
      for (let i = 0; i <= 6; i++) { pts.push(await A.page.evaluate(() => ({ n: window.__game.BGM.notes, pend: window.__game.BGM.pending, pat: window.__game.BGM.pattern, mem: performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1e6) : null }))); if (i < 6) await sleep(10000); }
      return pts;
    })();
    const mug = (async () => {
      await B.page.evaluate(() => { const g = window.__game; g.startMugunghwa(false); });
      await sleep(22000);
      return B.page.evaluate(() => ({ log: window.__game.G.mug.log, caught: window.__game.G.mug.caught, hp: window.__game.G.hp }));
    })();
    const [pts, ml] = await Promise.all([long, mug]);
    const rates = pts.slice(1).map((p, i) => p.n - pts[i].n);
    report.data.bgm60 = pts;
    ok('T2 BGM 60초 연속(살금살금): 10초마다 notes 꾸준히 증가(끊김 없음) · 예약 대기 노드 ≤ 50 · 패턴 유지', rates.every(r => r >= 11) && Math.max(...rates) - Math.min(...rates) <= 3 && pts.every(p => p.pend <= 50 && p.pat === 'sneak'), { rates, pend: pts.map(p => p.pend), mem: pts.map(p => p.mem) });
    const ch = ml.log.filter(l => l.ph === 'chant').map(l => l.d), wa = ml.log.filter(l => l.ph === 'warn').map(l => l.d), lo = ml.log.filter(l => l.ph === 'look').map(l => l.d);
    report.data.mugTiming = { chant: ch, warn: wa, look: lo };
    ok('T4 무궁화 실측(가만히 서 있기 22초): 구호 1.5~4초 · 예고 0.4초 · 돌아봄 1.2초(프레임 오차 ≤ 0.05) · 걸림 0 · 하트 3', ch.length >= 3 && ch.every(d => d >= 1.5 && d <= 4.05) && wa.length >= 3 && wa.every(d => Math.abs(d - .4) <= .05) && lo.length >= 3 && lo.every(d => Math.abs(d - 1.2) <= .05) && ml.caught === 0 && ml.hp === 3, report.data.mugTiming);
    errTotals.long = { console: A.errs.console.length + B.errs.console.length, page: A.errs.page.length + B.errs.page.length, list: A.errs.console.concat(A.errs.page, B.errs.console, B.errs.page).slice(0, 5) };
    await A.ctx.close(); await B.ctx.close();
  }

  // ── 4. T3 스티커북 ──
  console.log('\n=== 4. T3 스티커북 24장 ===');
  {
    const P = await newPage(browser, VPS[0]); const { page } = P;
    // 마일스톤: 하나씩 붙이며 코인 기록
    await boot(page, null);
    const mil = await page.evaluate(() => { const g = window.__game, S = g.SAVE; S.coins = 0; const coins = []; for (const s of g.STICKERS) { g.grantSticker(s.id); coins.push(S.coins); } const again = g.STICKERS.map(s => g.grantSticker(s.id)).filter(Boolean).length; return { coins, again, total: S.coins, flags: Object.keys(S.ext.stk).filter(k => k[0] === '_').sort(), n: g.stkCount() }; });
    const steps = mil.coins.map((c, i) => c - (mil.coins[i - 1] || 0)).map((d, i) => d ? i + 1 : 0).filter(Boolean);
    ok('T3 마일스톤: 6·12·18·24장째에 각각 +50 (총 +200), 다시 붙여도 중복 0', JSON.stringify(steps) === '[6,12,18,24]' && mil.total === 200 && mil.again === 0 && mil.flags.join() === '_r12,_r18,_r24,_r6' && mil.n === 24, { steps, total: mil.total, flags: mil.flags });
    // 24개 조건을 실제 훅으로 하나씩 재현 (새 저장)
    await boot(page, null);
    const R = await page.evaluate(async () => {
      const g = window.__game, S = g.SAVE, has = id => !!S.ext.stk[id], log = {}, mark = (k) => { log[k] = Object.keys(S.ext.stk).filter(x => x[0] !== '_').length; };
      const put = (x, y, ox, oy) => Object.assign(g.G.p, { fx: x, fy: y, tx: x, ty: y, ox: ox ?? x, oy: oy ?? y, path: [], moving: false });
      const lvWin = (i, hp, seen) => { g.startLevel(i); g.closeModal(true); g.G.hp = hp; g.G.everSeen = seen; g.win(); g.closeModal(true); };
      // 음성(조건 미충족) 먼저: 하트 2·들킴 → p_first만
      lvWin(1, 2, true); const neg = { first: has('p_first'), heart: has('s_heart3'), stealth: has('s_stealth') };
      lvWin(5, 3, false); mark('lv6');
      lvWin(8, 2, true); lvWin(11, 2, true); lvWin(17, 1, true);
      for (let i = 0; i < 12; i++) S.stars[i] = 3; lvWin(0, 3, true);
      const lv = { p_lv6: has('p_lv6'), p_lv9: has('p_lv9'), p_lv12: has('p_lv12'), p_lv18: has('p_lv18'), s_heart3: has('s_heart3'), s_stealth: has('s_stealth'), s_stars20: has('s_stars20'), s_all3_12: has('s_all3_12') };
      // 미로: 큰 미로 0번 잡힘
      g.startMaze(1); g.G.catches = 1; g.win(); g.closeModal(true); const mz1 = { p_maze: has('p_maze'), big: has('p_bigmaze'), zero: has('s_maze0') };
      g.startMaze(2); g.G.catches = 0; g.win(); g.closeModal(true);
      // 도둑 잡기 별 3
      g.startHunt(0); g.G.time = 5; g.huntWin(); g.closeModal(true);
      // 보석 10 (arrive 훅)
      g.startLevel(2); g.closeModal(true); let G = g.G; G.safe = 999; G.state = 'paused';
      for (let i = 0; i < 10; i++) { G.gems.push({ x: G.p.tx, y: G.p.ty, got: false }); g.arrive(); }
      // 덤불 10 (arrive 훅, 진입 순간마다)
      let bush = null; for (let y = 0; y < G.h && !bush; y++)for (let x = 0; x < G.w; x++)if (G.t[y][x] === 'L') { for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (G.t[y + dy] && G.t[y + dy][x + dx] === '.') { bush = [x, y, x + dx, y + dy]; break; } if (bush) break; }
      for (let i = 0; i < 10; i++) { put(bush[0], bush[1], bush[2], bush[3]); g.arrive(); }
      const cnt1 = { gems: S.ext.cnt.gems, bush: S.ext.cnt.bush };
      // 미니게임 20번: 실제 '비밀번호 누르기' 성공 콜백 (19번까지는 카운터로, 마지막 1번은 화면에서 눌러 성공)
      put(G.start[0], G.start[1]);
      S.ext.cnt.tasks = 19; G.state = 'play';
      const st = { type: 'num', done: false, x: G.p.tx, y: G.p.ty }; G.st.push(st);
      const act = document.getElementById('act'); act.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, pointerId: 5, pointerType: 'touch', button: 0 }));
      await new Promise(r => setTimeout(r, 120));
      const nbs = [...document.querySelectorAll('#mbody .nb')].sort((a, b) => +a.textContent - +b.textContent); nbs.forEach(b => b.click());
      await new Promise(r => setTimeout(r, 800)); const task = { done: st.done, cnt: S.ext.cnt.tasks, stk: has('s_tasks20') };
      // 도구 5종 사용 + 도넛 2명 + 바나나 미끌
      g.startLevel(1); g.closeModal(true); G = g.G; G.safe = 999; G.state = 'play';
      let spot = null; for (let y = 0; y < G.h && !spot; y++)for (let x = 0; x < G.w; x++) { if (!g.copPass(x, y)) continue; const n = G.cops.filter(c => { const pa = g.pathTo(c.tx, c.ty, x, y, g.copPass); return pa && pa.length <= 14 && pa.length > 1; }).length; if (n >= 2) { spot = [x, y]; break; } }
      put(spot[0], spot[1]); Object.assign(G.inv, { cloak: 1, donut: 1, shoes: 1, box: 1, banana: 1 });
      const used = ['cloak', 'shoes', 'box'].map(k => g.useItem(k)); const ud = g.useItem('donut'); const donut2 = has('f_donut2');
      G.donut = null; G.cops.forEach(c => { c.state = 'walk'; }); G.fx.box = 0;
      const c0 = G.cops.find(c => c.path.length > 2) || G.cops[0]; if (!c0.path.length) { c0.path = g.pathTo(c0.tx, c0.ty, G.cops[1].tx, G.cops[1].ty, g.copPass) || []; c0.state = 'walk'; }
      const bt = c0.path[Math.min(1, c0.path.length - 1)]; put(bt[0], bt[1]); const ub = g.useItem('banana'); put(G.start[0], G.start[1]);
      let k = 0; while (!(c0.slip > 0) && k < 1500) { g.update(.02); k++; }
      const tools = { used, ud, ub, all: has('f_alltools'), banana: has('f_banana'), donut2 };
      // 상자 쓴 채 경찰 2칸 안에서 가만히
      G.fx.box = 5; G.fx.cloak = 0; const cn = G.cops.find(c => !(c.slip > 0)); put(Math.round(cn.x), Math.round(cn.y)); G.p.moving = false; g.update(.016);
      const box = has('f_box2');
      // 호루라기 20번 (실제 #act pointerdown)
      g.startHunt(0); G = g.G; G.state = 'play';
      for (let i = 0; i < 20; i++) { G.wcd = 0; act.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, pointerId: 7, pointerType: 'touch', button: 0 })); }
      const wh = { cnt: S.ext.cnt.whistle, stk: has('f_whistle20') };
      // 스킨 갈아입기 (상점 '입기')
      g.show('title'); S.skins.thief.push('ninja'); g.openShop('thief'); await new Promise(r => setTimeout(r, 50)); const wear = [...document.querySelectorAll('.shopcard .buybtn.use')][0]; if (wear) wear.click(); g.closeModal(true);
      const skin = has('f_skin');
      // 같은 단계 5번
      for (let i = 0; i < 5; i++) { g.startLevel(3); g.closeModal(true); } const same = { plays: S.ext.cnt.plays.lv4, stk: has('f_same5') };
      g.show('title');
      return { neg, lv, mz1, maze: { p_maze: has('p_maze'), big: has('p_bigmaze'), zero: has('s_maze0') }, hunt: { p: has('p_hunt'), s3: has('s_hunt3') }, cnt1, gems: has('s_gems10'), bush10: has('f_bush10'), task, tools, box, wh, skin, same, n: g.stkCount(), all: g.STICKERS.filter(s => !has(s.id)).map(s => s.id), milestones: Object.keys(S.ext.stk).filter(x => x[0] === '_').sort() };
    });
    ok('T3 진행 8장: 첫 탈출·6/9/12/18단계·미로 첫 탈출·큰 미로·도둑 첫 검거 (하트2·들킴 판에서는 하트/스텔스 미지급)', R.neg.first && !R.neg.heart && !R.neg.stealth && R.lv.p_lv6 && R.lv.p_lv9 && R.lv.p_lv12 && R.lv.p_lv18 && R.mz1.p_maze && !R.mz1.big && !R.mz1.zero && R.maze.big && R.hunt.p, { neg: R.neg, lv: R.lv, mz1: R.mz1, maze: R.maze });
    ok('T3 솜씨 8장: 하트3·안 들키고·보석10(arrive)·미니게임20(실제 성공 콜백)·미로 0번·도둑 별3·별20·12단계 모두 3별', R.lv.s_heart3 && R.lv.s_stealth && R.gems && R.cnt1.gems === 10 && R.task.done && R.task.cnt === 20 && R.task.stk && R.maze.zero && R.hunt.s3 && R.lv.s_stars20 && R.lv.s_all3_12, { cnt1: R.cnt1, task: R.task });
    ok('T3 웃음 8장: 바나나 미끌·도넛 2명·덤불10·상자 버티기·호루라기20(#act)·스킨 입기·같은 단계 5번·도구 5종', R.tools.banana && R.tools.donut2 && R.bush10 && R.box && R.wh.cnt === 20 && R.wh.stk && R.skin && R.same.plays === 5 && R.same.stk && R.tools.all, { tools: R.tools, wh: R.wh, same: R.same, box: R.box });
    ok('T3 총 24장 · 빠진 것 0 · 마일스톤 플래그 4개', R.n === 24 && R.all.length === 0 && R.milestones.length === 4, { n: R.n, missing: R.all, ms: R.milestones });
    // 알림 레이어
    await boot(page, null);
    const fly = await page.evaluate(async () => { const g = window.__game; g.startLevel(0); g.closeModal(true); const st0 = g.G.state; g.grantSticker('p_first'); await new Promise(r => setTimeout(r, 300)); const box = document.getElementById('stkfly'), c = box.querySelector('.card'); const cs = getComputedStyle(box); const r = { text: c && c.textContent, first: c && c.classList.contains('first'), pe: cs.pointerEvents, z: +cs.zIndex, modal: document.getElementById('modal').classList.contains('on'), state: g.G.state, st0 };
      await new Promise(r => setTimeout(r, 1500)); r.gone = !box.querySelector('.card'); return r; });
    await page.evaluate(() => window.__game.grantSticker('p_maze')); await sleep(350); await shot(page, 't3-sticker-fly-phone');
    ok('T3 알림: "짠! 새 스티커 · 이름" 1.5초 · 첫 스티커 크게 · pointer-events:none · z-index > 모달 · 모달·G.state 그대로', fly.text.endsWith('짠! 새 스티커 · 첫 탈출') && fly.first && fly.pe === 'none' && fly.z > 40 && !fly.modal && fly.state === fly.st0 && fly.gone, fly);
    // 스티커북 화면 (일부 획득) 폰·태블릿
    await boot(page, F2); await sleep(300);
    const lb = await page.evaluate(() => { const e = id => document.getElementById(id); return { stk: e('tStk').offsetHeight, play: e('tPlay').offsetHeight, sameRow: e('tStk').offsetTop === e('tPlay').offsetTop, txt: e('stkCount').textContent }; });
    ok('T3/T4 로비: 📒 스티커북(N/24)·🎡 놀이터 같은 줄, 높이 ≥56px', lb.stk >= 56 && lb.play >= 56 && lb.sameRow && lb.txt === '3/24', lb);
    await shot(page, 't3-lobby-new-buttons-phone');
    await page.click('#tStk'); await sleep(150);
    const book = await page.evaluate(() => { const g = document.querySelector('.stk-grid'), cells = [...g.querySelectorAll('.sk')]; const got = cells.filter(c => c.classList.contains('got')), no = cells.filter(c => !c.classList.contains('got')); return { cols: getComputedStyle(g).gridTemplateColumns.split(' ').length, n: cells.length, got: got.length, minH: Math.min(...cells.map(c => c.getBoundingClientRect().height)), minW: Math.min(...cells.map(c => c.getBoundingClientRect().width)), gray: getComputedStyle(no[0].querySelector('.e')).filter, color: getComputedStyle(got[0].querySelector('.e')).filter, guide: document.querySelector('.stk-top b').textContent, hs: document.documentElement.scrollWidth <= innerWidth, mbox: document.getElementById('mbox').scrollWidth <= document.getElementById('mbox').clientWidth }; });
    await shot(page, 't3-stickerbook-partial-phone');
    await page.locator('.sk').nth(9).click(); await sleep(80);
    const tap = await page.evaluate(() => ({ name: document.querySelector('.stk-top b').textContent, big: document.querySelector('.stk-top .big').textContent, pics: document.querySelector('.stk-top .pics').textContent, no: document.querySelector('.stk-top .big').classList.contains('no') }));
    await shot(page, 't3-stickerbook-tap-phone');
    ok('T3 스티커북(폰): 4열 · 24칸 · 획득 컬러/미획득 회색(grayscale) · 칸 ≥56px · 처음 안내 · 가로 스크롤 0', book.cols === 4 && book.n === 24 && book.got === 3 && book.minH >= 56 && book.minW >= 56 && /grayscale\(1\)/.test(book.gray) && book.color === 'none' && book.guide === '스티커를 눌러 보세요!' && book.hs && book.mbox, book);
    ok('T3 스티커 탭: 위쪽에 크게 + 이름 + 조건 그림(pics)', tap.name === '안 들키고 탈출' && tap.big === '👻' && tap.pics === '👻 👮 🚪' && tap.no, tap);
    errTotals.t3 = { console: P.errs.console.length, page: P.errs.page.length, list: P.errs.console.concat(P.errs.page).slice(0, 5) };
    await P.ctx.close();
    for (const vp of [VPS[1], VPS[2]]) {
      const Q = await newPage(browser, vp); await boot(Q.page, F2);
      await Q.page.click('#tStk'); await sleep(150);
      const cols = await Q.page.evaluate(() => getComputedStyle(document.querySelector('.stk-grid')).gridTemplateColumns.split(' ').length);
      await shot(Q.page, `t3-stickerbook-partial-${vp.name}`);
      await Q.page.evaluate(() => { const g = window.__game; g.closeModal(true); g.STICKERS.forEach(s => g.grantSticker(s.id, { silent: true })); g.openStickerBook(); });
      await sleep(100); await shot(Q.page, `t3-stickerbook-all-${vp.name}`);
      const hs = await noHScroll(Q.page);
      ok(`T3 스티커북(${vp.name}): 태블릿 가로 6열 · 전부 획득 화면 · 가로 스크롤 0`, cols === 6 && hs.ok, { cols, hs });
      errTotals['t3-' + vp.name] = { console: Q.errs.console.length, page: Q.errs.page.length, list: Q.errs.console.concat(Q.errs.page).slice(0, 5) };
      await Q.ctx.close();
    }
  }

  // ── 5. T4 놀이터 · 무궁화 ──
  console.log('\n=== 5. T4 놀이터 · 무궁화 ===');
  for (const vp of VPS) {
    const P = await newPage(browser, vp); const { page } = P;
    await boot(page, F2);
    await page.click('#tPlay'); await sleep(150);
    const menu = await page.evaluate(() => { const r = id => document.getElementById(id).getBoundingClientRect().height; return { title: document.getElementById('mtitle').textContent, cop: r('mgCop'), dad: r('mgDad'), rec: document.getElementById('mgRec').textContent, guide: !!document.querySelector('.pgguide') }; });
    await shot(page, `t4-playground-menu-${vp.name}`);
    await page.click('#mgCop'); await sleep(400);
    const st = await page.evaluate(() => { const g = window.__game, G = g.G, L = G.mlay, hud = document.getElementById('hud'); const vis = id => getComputedStyle(document.getElementById(id)).display !== 'none'; return { mug: !!G.L.mug, lv: G.lv, levels: g.LEVELS.length, w: G.w, h: G.h, lay: L, fits: L.ox >= 0 && L.ox + L.mw <= innerWidth && L.oy + L.mh <= innerHeight, cls: hud.classList.contains('mug'), hidden: ['mis', 'hp', 'right', 'items', 'act'].filter(id => document.getElementById(id).offsetParent && vis(id)), pad: vis('pad'), name: document.getElementById('lvname').textContent }; });
    const hs = await noHScroll(page), lay = await layoutCheck(page);
    const padR = await page.evaluate(() => { const L = window.__game.G.mlay, r = document.getElementById('pad').getBoundingClientRect(); return { padTop: Math.round(r.top), mapBottom: L.oy + L.mh }; });
    await shot(page, `t4-mug-chant-${vp.name}`);
    ok(`T4 [${vp.name}] 🎡 놀이터 메뉴(🤖/👨 버튼 ≥56px·최고 기록·첫 안내) → 🌺 무궁화: 22×7 전체 한 화면(타일 ${st.lay.mts}px)·LEVELS 18 그대로·할 일/하트/도구 숨김·가로 스크롤 0·조이스틱과 겹침 0`, menu.title === '🎡 놀이터' && menu.cop >= 56 && menu.dad >= 56 && menu.rec === '최고 ⭐0 · 0번 놀이' && menu.guide && st.mug && st.lv === -1 && st.levels === 18 && st.w === 22 && st.h === 7 && st.fits && st.cls && st.hidden.length === 0 && st.pad && st.name === '🌺 무궁화 꽃이 피었습니다' && hs.ok && lay.out.length === 0 && lay.ov.length === 0 && padR.mapBottom <= padR.padTop, { menu, st, hs, lay, padR });
    if (vp.name === 'phone') {
      // 판정(결정적): 유예·정지·덤불·무적·걸림·후퇴
      const J = await page.evaluate(() => {
        const g = window.__game, G = g.G, m = G.mug, p = G.p, R = {}; G.state = 'paused'; G.safe = 0;
        const put = (x, y) => Object.assign(p, { fx: x, fy: y, tx: x, ty: y, ox: x, oy: y, path: [], moving: false });
        m.phase = 'look'; m.face = ''; m.t = .2; put(6, 3); p.moving = true; g.mugTick(0); R.grace = m.caught;           // 0.2초: 유예 → 안 걸림
        m.t = .5; p.moving = false; g.mugTick(0); R.still = m.caught;                                                     // 정지 → 안 걸림
        put(10, 3); p.moving = true; m.t = .5; g.mugTick(0); R.bush = m.caught;                                            // 덤불 → 안 걸림
        put(6, 3); p.moving = true; G.safe = .5; m.t = .5; g.mugTick(0); R.safe = m.caught; G.safe = 0;                   // 무적 → 안 걸림
        const hp = G.hp; put(6, 3); p.moving = true; m.t = .26; g.mugTick(0);                                              // 0.26초 움직임 → 걸림
        R.caught = m.caught; R.to = [p.tx, p.ty]; R.hp = G.hp === hp && G.hp === 3; R.safeAfter = +G.safe.toFixed(2); R.toast = document.getElementById('toast').textContent; R.streak = m.streak; R.state = G.state;
        put(2, 3); p.moving = true; G.safe = 0; m.t = .3; g.mugTick(0); R.wall = [p.tx, p.ty];                              // 막히면 갈 수 있는 데까지 (x2 → x1)
        return R;
      });
      ok('T4 판정: 유예 0.2초·정지·덤불·무적 중에는 안 걸림 · 0.26초 움직임 → 걸림·3칸 후퇴(6→3)·1초 무적·하트 불변·토스트 · 벽 앞은 갈 수 있는 데까지', J.grace === 0 && J.still === 0 && J.bush === 0 && J.safe === 0 && J.caught === 1 && J.to[0] === 3 && J.to[1] === 3 && J.hp && J.safeAfter === 1 && J.toast === '🙈 걸렸다! 3칸 뒤로!' && J.wall[0] === 1, J);
      // 실시간: 돌아봄 시작 후 0.26초에 조이스틱으로 움직이기 → 걸림
      await page.evaluate(PE_SRC);
      const RT = await page.evaluate(async () => {
        const g = window.__game; g.startMugunghwa(false); const G = g.G; G.safe = 0; const fr = () => new Promise(r => requestAnimationFrame(r));
        Object.assign(G.p, { fx: 8, fy: 3, tx: 8, ty: 3, ox: 8, oy: 3 });
        while (G.mug.phase !== 'warn') await fr(); const warnAt = performance.now(); let shotWarn = true;
        while (G.mug.phase !== 'look') await fr(); const lookAt = performance.now();
        while (G.mug.t < .26) await fr();
        const c = __padC(), pad = document.getElementById('pad'); __pe(pad, 'pointerdown', c.x - 70, c.y, 1); const pressT = +G.mug.t.toFixed(3);
        const x0 = G.p.fx; let k = 0; while (G.mug.caught === 0 && k++ < 60) await fr();
        __pe(pad, 'pointerup', c.x - 70, c.y, 1);
        return { warnMs: Math.round(lookAt - warnAt), pressT, caught: G.mug.caught, catchT: G.mug.lastCatch && G.mug.lastCatch.t, from: G.mug.lastCatch && G.mug.lastCatch.from, to: G.mug.lastCatch && G.mug.lastCatch.to, hp: G.hp, safe: +G.safe.toFixed(2), x0 };
      });
      await sleep(30); await shot(page, 't4-mug-caught-retreat-phone');
      report.data.mugRealtime = RT;
      ok('T4 실시간: 예고 ❗ 약 0.4초 → 돌아봄 0.26초에 조이스틱 이동 → 걸림(판정 시각 ≥0.25초)·3칸 후퇴·하트 3', Math.abs(RT.warnMs - 400) <= 40 && RT.caught === 1 && RT.catchT >= .25 && RT.from[0] - RT.to[0] === 3 && RT.hp === 3, RT);
      // 예고·돌아봄 장면
      await page.evaluate(async () => { const g = window.__game, G = g.G, fr = () => new Promise(r => requestAnimationFrame(r)); while (G.mug.phase !== 'warn') await fr(); G.state = 'paused'; });
      await sleep(40); await shot(page, 't4-mug-warn-phone');
      await page.evaluate(() => { const g = window.__game, G = g.G; G.state = 'play'; G.mug.t = .39; });
      await page.evaluate(async () => { const g = window.__game, G = g.G, fr = () => new Promise(r => requestAnimationFrame(r)); while (G.mug.phase !== 'look') await fr(); await fr(); await fr(); await fr(); G.state = 'paused'; });
      await sleep(40); await shot(page, 't4-mug-look-phone');
      // 별·코인 3종 + 저장
      const W3 = await page.evaluate(async () => { const g = window.__game, S = g.SAVE, out = []; const st0 = JSON.stringify(S.stars), un = S.unlocked, fc = JSON.stringify(S.fc);
        for (const k of [0, 2, 3]) { g.startMugunghwa(false); g.G.mug.caught = k; const c0 = S.coins; g.win(); out.push({ k, coin: S.coins - c0, best: S.ext.mg.best }); g.closeModal(true); }
        return { out, plays: S.ext.mg.plays, same: JSON.stringify(S.stars) === st0 && S.unlocked === un && JSON.stringify(S.fc) === fc, ls: JSON.parse(localStorage.getItem('policeThiefEscape_v2')).ext.mg }; });
      ok('T4 보상: 걸림 0 → ⭐3·+20 / 2 → ⭐2·+15 / 3 → ⭐1·+10 · ext.mg(best·plays) 저장 · SAVE.stars·unlocked·fc 불변', W3.out[0].coin === 20 && W3.out[1].coin === 15 && W3.out[2].coin === 10 && W3.out[0].best === 3 && W3.plays === 3 && W3.same && W3.ls.best === 3 && W3.ls.plays === 3, W3);
      // 깃발 실제 도착 → mugWin 모달
      await page.evaluate(() => { const g = window.__game; g.startMugunghwa(false); const G = g.G; G.safe = 99; Object.assign(G.p, { fx: 19, fy: 3, tx: 19, ty: 3, ox: 19, oy: 3 }); g.input.dir = 'r'; });
      await sleep(500); await page.evaluate(() => { window.__game.input.dir = null; });
      await sleep(1000);
      const fw = await page.evaluate(() => ({ title: document.getElementById('mtitle').textContent, btns: [...document.querySelectorAll('#mbody .row button')].map(b => b.textContent), stars: document.querySelector('#mbody .stars') && document.querySelector('#mbody .stars').textContent.length }));
      await shot(page, 't4-mug-flag-win-phone');
      ok('T4 깃발 도착 → 🌺 깃발을 잡았어요!(🔁 한 판 더 / 🎡 놀이터 / 🏠 홈)', fw.title === '🌺 깃발을 잡았어요!' && fw.btns.join('|') === '🔁 한 판 더|🎡 놀이터|🏠 홈', fw);
      await page.click('text=🎡 놀이터'); await sleep(150);
      const back = await page.evaluate(() => ({ title: document.getElementById('mtitle').textContent, rec: document.getElementById('mgRec').textContent, screen: window.__game.screen }));
      await page.reload({ waitUntil: 'load' }); await sleep(300);
      const mgKeep = await page.evaluate(() => window.__game.SAVE.ext.mg);
      ok('T4: 🎡 놀이터 버튼으로 메뉴 복귀(최고 기록 갱신) · 새로고침 후 ext.mg 유지', back.title === '🎡 놀이터' && back.screen === 'title' && /최고 ⭐3 · 4번 놀이/.test(back.rec) && mgKeep.best === 3 && mgKeep.plays === 4, { back, mgKeep });
    }
    // 아빠가 술래
    await page.evaluate(() => { const g = window.__game; g.closeModal(true); g.show('title'); g.startMugunghwa(true); });
    await sleep(300);
    const dad0 = await page.evaluate(() => { const b = document.getElementById('mugLook').getBoundingClientRect(); return { vis: getComputedStyle(document.getElementById('mugLook')).display, h: Math.round(b.height), w: Math.round(b.width), txt: document.getElementById('mugLook').textContent }; });
    const dlay = await layoutCheck(page), dhs = await noHScroll(page);
    await shot(page, `t4-mug-dad-button-${vp.name}`);
    ok(`T4 [${vp.name}] 👨 아빠가 술래: 위쪽 가운데 큰 👀 돌아보기! 버튼(높이 ≥56px)·HUD와 겹침 0·가로 스크롤 0`, dad0.vis === 'block' && dad0.h >= 56 && dad0.txt === '👀 돌아보기!' && dlay.ov.length === 0 && dlay.out.length === 0 && dhs.ok, { dad0, dlay });
    if (vp.name === 'phone') {
      const D = await page.evaluate(async () => {
        const g = window.__game, G = g.G, fr = () => new Promise(r => requestAnimationFrame(r)), b = document.getElementById('mugLook'), press = () => b.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, pointerId: 3, pointerType: 'touch', button: 0 }));
        G.safe = 99; const t0 = performance.now(); while (performance.now() - t0 < 4500) await fr(); const auto = G.mug.phase;
        press(); const ph1 = G.mug.phase, txt1 = b.textContent;
        while (G.mug.phase === 'warn') await fr(); while (G.mug.phase === 'look') await fr(); const ph2 = G.mug.phase, txtCool = b.textContent, dis = b.disabled;
        while (G.mug.phase === 'cool') await fr(); const ph3 = G.mug.phase;
        press(); while (G.mug.phase !== 'look') await fr(); const lt = performance.now(); while (G.mug.t < .5) await fr(); press(); const early = G.mug.phase;
        const L = G.mug.log; return { auto, ph1, txt1, ph2, txtCool, dis, ph3, early, log: L.slice(-6) };
      });
      const lw = D.log.filter(l => l.ph === 'warn').map(l => l.d), ll = D.log.filter(l => l.ph === 'look').map(l => l.d), lc = D.log.filter(l => l.ph === 'cool').map(l => l.d);
      report.data.dad = { warn: lw, look: ll, cool: lc };
      ok('T4 아빠가 술래: 자동 구호 없음(4.5초 대기에도 구호) → 누르면 ❗ 0.4초 → 돌아봄 최대 1.5초 → 1초 대기(버튼 비활성) → 다시 👀 · 돌아봄 중 다시 누르면 일찍 끝', D.auto === 'chant' && D.ph1 === 'warn' && D.txt1 === '❗ 돌아본다!' && D.ph2 === 'cool' && D.txtCool === '⏳ 잠깐만…' && D.dis && D.ph3 === 'chant' && D.early === 'cool' && lw.every(d => Math.abs(d - .4) <= .05) && Math.abs(ll[0] - 1.5) <= .05 && ll[1] < 0.6 && Math.abs(lc[0] - 1) <= .05, { D: { auto: D.auto, ph1: D.ph1, ph2: D.ph2, ph3: D.ph3, early: D.early }, lw, ll, lc });
      await page.evaluate(() => window.__game.show('title')); await sleep(50);
      const gone = await page.evaluate(() => getComputedStyle(document.getElementById('mugLook')).display);
      ok('T4 아빠 버튼: 홈으로 나가면 숨김', gone === 'none', gone);
    }
    errTotals['t4-' + vp.name] = { console: P.errs.console.length, page: P.errs.page.length, list: P.errs.console.concat(P.errs.page).slice(0, 5) };
    await P.ctx.close();
  }

  // ── 6. T5 호루라기 멀티터치 · 원형 조이스틱 ──
  console.log('\n=== 6. T5 호루라기 멀티터치 · 원형 조이스틱 ===');
  for (const vp of [VPS[0], VPS[1]]) {
    const P = await newPage(browser, vp); const { page } = P;
    await boot(page, F2); await page.evaluate(PE_SRC);
    // (a) 합성 PointerEvent: 조이스틱(pointerId 1) 잡은 채 #act(pointerId 2)
    const A = await page.evaluate(async () => {
      const g = window.__game; g.startHunt(0); const G = g.G, fr = () => new Promise(r => requestAnimationFrame(r)); await fr(); await fr();
      const act = document.getElementById('act'), ar = act.getBoundingClientRect(), pad = document.getElementById('pad'), c = __padC();
      const ico0 = act.querySelector('.act-ico'), lbl0 = act.querySelector('.act-lbl');
      const R = g.canWalk(G.p.tx + 1, G.p.ty), ex = R ? 70 : 5, ey = R ? 5 : 70, want = R ? 'r' : 'd';
      __pe(pad, 'pointerdown', c.x + ex - 5, c.y + ey - 5, 1); __pe(pad, 'pointermove', c.x + ex, c.y + ey, 1); const k0 = __stick(), d0 = g.input.dir;
      const x0 = G.p.fx, y0 = G.p.fy;
      __pe(act, 'pointerdown', ar.left + ar.width / 2, ar.top + ar.height / 2, 2);
      const w = { wcd: G.wcd, boost: G.boost, toast: document.getElementById('toast').textContent, dir: g.input.dir, pid: g.PAD.pid, knob: __stick() };
      __pe(act, 'pointerup', ar.left + ar.width / 2, ar.top + ar.height / 2, 2);
      for (let i = 0; i < 20; i++) await fr();
      const moved = Math.hypot(G.p.fx - x0, G.p.fy - y0);
      const wcdBefore = G.wcd; __pe(act, 'pointerdown', ar.left + 10, ar.top + 10, 4); const again = { wcd: G.wcd, same: G.wcd === wcdBefore, toast: document.getElementById('toast').textContent };
      // click 이벤트로는 발동하지 않음(이중 발동 0)
      G.wcd = 0; act.click(); act.dispatchEvent(new MouseEvent('click', { bubbles: true })); const clk = G.wcd;
      // 쿨타임 동안 스팬 유지·숫자만 갱신
      G.wcd = 0; __pe(act, 'pointerdown', ar.left + 10, ar.top + 10, 6); let muts = 0; const mo = new MutationObserver(l => muts += l.length); mo.observe(act, { subtree: true, childList: true, characterData: true });
      const lbls = new Set(); const t0 = performance.now(); while (performance.now() - t0 < 2600) { lbls.add(lbl0.textContent); await fr(); } mo.disconnect();
      const span = { icoSame: act.querySelector('.act-ico') === ico0, lblSame: act.querySelector('.act-lbl') === lbl0, ico: ico0.textContent, lbls: [...lbls], muts };
      __pe(pad, 'pointerup', c.x + ex, c.y + ey, 1);
      return { want, k0, d0, w, moved, again, clk, span, size: { w: Math.round(ar.width), h: Math.round(ar.height) }, after: { dir: g.input.dir, knob: __stick(), pid: g.PAD.pid } };
    });
    ok(`T5 [${vp.name}] 조이스틱(pointerId 1) 잡은 채 #act(pointerId 2) pointerdown → 즉시 whistle(wcd 8·boost 1.4·토스트) · input.dir/노브/padPid 유지 · 캐릭터 계속 이동`, A.d0 === A.want && Math.hypot(A.k0.x, A.k0.y) > 40 && A.w.wcd === 8 && A.w.boost === 1.4 && A.w.toast.startsWith('📣 삐익!') && A.w.dir === A.want && A.w.pid === 1 && A.w.knob.x === A.k0.x && A.w.knob.y === A.k0.y && A.moved > .3, { w: A.w, moved: A.moved });
    ok(`T5 [${vp.name}] 쿨타임 중 재입력 → "📣 N초 뒤에 다시 불 수 있어요"·wcd 불변 · click으로는 발동 0 · 터치 영역 ${A.size.w}×${A.size.h}`, A.again.same && /^📣 \d초 뒤에 다시 불 수 있어요$/.test(A.again.toast) && A.clk === 0 && A.size.w >= 76 && A.size.h >= 76, { again: A.again, clk: A.clk, size: A.size });
    ok(`T5 [${vp.name}] 버튼 내부: .act-ico 노드 유지(📣)·.act-lbl 노드 유지·쿨타임 숫자만 1초에 한 번 갱신`, A.span.icoSame && A.span.lblSame && A.span.ico === '📣' && A.span.lbls.join() === '8초,7초,6초' && A.span.muts <= 6, A.span);
    ok(`T5 [${vp.name}] 손 떼면 input.dir=null·노브 중앙·padPid=null`, A.after.dir === null && A.after.knob.x === 0 && A.after.knob.y === 0 && A.after.pid === null, A.after);
    // Space
    const sp = await page.evaluate(() => { const G = window.__game.G; G.wcd = 0; return 1; });
    await page.keyboard.press('Space');
    const spr = await page.evaluate(() => window.__game.G.wcd);
    ok(`T5 [${vp.name}] Space 키 1회 → actPress() → 호루라기(wcd≈8)`, spr > 7.8 && spr <= 8, spr);
    // (b) 실제 멀티터치(CDP): 폰만
    if (vp.mobile) {
      const cdp = await P.ctx.newCDPSession(page);
      const pos = await page.evaluate(() => { const g = window.__game; g.G.wcd = 0; const c = __padC(), a = document.getElementById('act').getBoundingClientRect(); return { px: c.x, py: c.y, ax: a.left + a.width / 2, ay: a.top + a.height / 2 }; });
      const T = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts });
      await T('touchStart', [{ x: pos.px, y: pos.py - 10, id: 1 }]); await T('touchMove', [{ x: pos.px, y: pos.py - 75, id: 1 }]); await sleep(150);
      const m1 = await page.evaluate(() => ({ dir: window.__game.input.dir, knob: __stick(), y: window.__game.G.p.fy }));
      await shot(page, `t5-hunt-joystick-pressed-${vp.name}`);
      await T('touchStart', [{ x: pos.px, y: pos.py - 75, id: 1 }, { x: pos.ax, y: pos.ay, id: 2 }]);
      const m2 = await page.evaluate(() => ({ wcd: window.__game.G.wcd, dir: window.__game.input.dir, knob: __stick() }));
      await T('touchEnd', [{ x: pos.px, y: pos.py - 75, id: 1 }]); await sleep(300);
      const m3 = await page.evaluate(() => ({ dir: window.__game.input.dir, y: window.__game.G.p.fy, lbl: document.querySelector('#act .act-lbl').textContent }));
      await shot(page, `t5-hunt-whistle-cooldown-${vp.name}`);
      await T('touchEnd', []); await sleep(250);
      const m4 = await page.evaluate(() => ({ dir: window.__game.input.dir, knob: __stick(), tr: getComputedStyle(document.getElementById('stick')).transform }));
      ok('T5 실제 멀티터치(CDP 2손가락): 왼손 조이스틱 위로 밀기 → 오른손 #act 터치 시작 순간 호루라기 · 왼손 방향·노브 유지 · 왼손 떼면 정지·노브 중앙', m1.dir === 'u' && m1.knob.y < -40 && m2.wcd > 7.9 && m2.dir === 'u' && m2.knob.y === m1.knob.y && m3.lbl.endsWith('초') && m4.dir === null && m4.knob.x === 0 && (m4.tr === 'none' || m4.tr === 'matrix(1, 0, 0, 1, 0, 0)'), { m1, m2, m3, m4 });
    } else {
      await page.evaluate(() => { const g = window.__game, c = __padC(); g.G.wcd = 0; __pe(document.getElementById('pad'), 'pointerdown', c.x - 60, c.y - 40, 1); }); await sleep(150);
      await shot(page, `t5-hunt-joystick-pressed-${vp.name}`);
      await page.evaluate(() => { const a = document.getElementById('act').getBoundingClientRect(); __pe(document.getElementById('act'), 'pointerdown', a.left + 20, a.top + 20, 2); }); await sleep(1200);
      await shot(page, `t5-hunt-whistle-cooldown-${vp.name}`);
      await page.evaluate(() => { const c = __padC(); __pe(document.getElementById('pad'), 'pointerup', c.x, c.y, 1); });
    }
    await page.evaluate(() => { window.__game.G.wcd = 0; window.__game.G.state = 'paused'; }); await sleep(150);
    await shot(page, `t5-hunt-basic-${vp.name}`);
    const hl = await layoutCheck(page), hhs = await noHScroll(page);
    ok(`T5 [${vp.name}] 도둑 잡기 화면: 원형 조이스틱 + 호루라기 함께 보임 · 겹침/잘림 0 · 가로 스크롤 0`, hl.ov.length === 0 && hl.out.length === 0 && hhs.ok, { hl, hhs });
    // (c) 8방향·데드존·클램프·취소 — 무궁화 넓은 마당에서 (무적)
    const J = await page.evaluate(async () => {
      const g = window.__game; g.startMugunghwa(false); const G = g.G, fr = () => new Promise(r => requestAnimationFrame(r)); G.safe = 999; const pad = document.getElementById('pad'), c = __padC(), out = [];
      const dirs = [['r', 0, null], ['d', 90, null], ['l', 180, null], ['u', 270, null], ['r', 35, 'd'], ['d', 55, 'r'], ['d', 125, 'l'], ['l', 145, 'd'], ['l', 215, 'u'], ['u', 235, 'l'], ['u', 305, 'r'], ['r', 325, 'u'], ['r', 15, null], ['d', 80, null]];
      for (const [d, deg, d2] of dirs) {
        Object.assign(G.p, { fx: 10, fy: 3, tx: 10, ty: 3, ox: 10, oy: 3, path: [], moving: false }); g.input.buf = null; await fr(); g.input.buf = null;
        const a = deg * Math.PI / 180, x = c.x + Math.cos(a) * 70, y = c.y + Math.sin(a) * 70;
        __pe(pad, 'pointerdown', x, y, 1); const k = __stick(), id = g.input.dir, id2 = g.input.dir2;
        for (let i = 0; i < 9; i++) await fr(); const dx = G.p.fx - 10, dy = G.p.fy - 3; __pe(pad, 'pointerup', x, y, 1);
        out.push({ want: d, want2: d2, deg, dir: id, dir2: id2, kx: Math.round(k.x), ky: Math.round(k.y), dx: +dx.toFixed(2), dy: +dy.toFixed(2) });
      }
      // 데드존
      for (let i = 0; i < 25; i++) await fr(); Object.assign(G.p, { fx: 10, fy: 3, tx: 10, ty: 3, ox: 10, oy: 3, path: [], moving: false }); g.input.buf = null; __pe(pad, 'pointerdown', c.x + 10, c.y + 5, 1); const dz = g.input.dir; for (let i = 0; i < 6; i++) await fr(); const dzMove = G.p.fx !== 10 || G.p.fy !== 3;
      // 베이스 밖: 각도 유지 + 노브 최대 반경 클램프
      __pe(pad, 'pointermove', c.x + 300, c.y - 300, 1); const far = __stick(), farDir = g.input.dir, farDir2 = g.input.dir2, maxR = c.r * (1 - g.PAD.knob);
      __pe(pad, 'pointercancel', c.x + 300, c.y - 300, 1); const cancel = { dir: g.input.dir, pid: g.PAD.pid, knob: __stick() };
      __pe(pad, 'pointerdown', c.x, c.y - 70, 1); pad.dispatchEvent(new PointerEvent('lostpointercapture', { pointerId: 1, bubbles: true })); const lost = { dir: g.input.dir, pid: g.PAD.pid, knob: __stick() };
      // 키보드
      return { out, dz, dzMove, far: { x: Math.round(far.x), y: Math.round(far.y), r: +Math.hypot(far.x, far.y).toFixed(1), maxR: +maxR.toFixed(1), dir: farDir, dir2: farDir2 }, cancel, lost };
    });
    const sg = v => v > 0 ? 1 : v < 0 ? -1 : 0, V = { r: [1, 0], l: [-1, 0], d: [0, 1], u: [0, -1] };
    const dOk = o => o.dir === o.want && o.dir2 === o.want2 && (o.kx === 0 || sg(o.kx) === sg(Math.round(Math.cos(o.deg * Math.PI / 180) * 100))) && (o.ky === 0 || sg(o.ky) === sg(Math.round(Math.sin(o.deg * Math.PI / 180) * 100))) && Math.hypot(o.kx, o.ky) > 40 && sg(o.dx) === V[o.want][0] && sg(o.dy) === V[o.want][1];
    const dirOk = J.out.every(o => o.dir === o.want && o.dir2 === o.want2 && (o.kx === 0 || sg(o.kx) === sg(Math.round(Math.cos(o.deg * Math.PI / 180) * 100))) && (o.ky === 0 || sg(o.ky) === sg(Math.round(Math.sin(o.deg * Math.PI / 180) * 100))) && Math.hypot(o.kx, o.ky) > 40 && sg(o.dx) === V[o.want][0] && sg(o.dy) === V[o.want][1]);
    ok(`T5 [${vp.name}] 조이스틱 4방·4대각선(14각도, 22.5° 경계 안쪽은 보조 방향 없음): 노브가 그 방향으로 · input.dir(주)/dir2(보조, tan22.5° 기준) · 캐릭터 실제 이동`, dirOk, { bad: J.out.filter(o => !dOk(o)), sample: J.out.slice(4, 6) });
    ok(`T5 [${vp.name}] 데드존(15%) 정지 · 베이스 밖으로 나가도 각도 유지·노브 최대 반경(${J.far.maxR}px) 클램프 · pointercancel/lostpointercapture → dir null·중앙`, J.dz === null && !J.dzMove && J.far.dir === 'r' && J.far.dir2 === 'u' && Math.abs(J.far.r - J.far.maxR) < 1 && J.cancel.dir === null && J.cancel.pid === null && J.cancel.knob.x === 0 && J.lost.dir === null && J.lost.pid === null && J.lost.knob.y === 0, { dz: J.dz, far: J.far, cancel: J.cancel, lost: J.lost });
    // 키보드 이동 + 코너 슬립 (단계 맵에서 자동 탐색)
    const KB = await page.evaluate(async () => {
      const g = window.__game; g.startLevel(0); g.closeModal(true); const G = g.G, fr = () => new Promise(r => requestAnimationFrame(r)); G.safe = 999; G.cops.forEach(c => { c.path = []; c.state = 'guard'; c.gdirs = [Math.PI / 2]; });
      // 코너 슬립 칸: 위가 벽이고, 왼/오른쪽 중 한쪽만 위가 열린 칸
      let s = null; for (let y = 1; y < G.h - 1 && !s; y++)for (let x = 1; x < G.w - 1; x++) { if (!g.canWalk(x, y) || g.canWalk(x, y - 1)) continue; const L = g.canWalk(x - 1, y) && g.canWalk(x - 1, y - 1), R = g.canWalk(x + 1, y) && g.canWalk(x + 1, y - 1); if (L !== R) { s = { x, y, side: L ? -1 : 1 }; break; } }
      Object.assign(G.p, { fx: s.x, fy: s.y, tx: s.x, ty: s.y, ox: s.x, oy: s.y, path: [], moving: false, last: null }); const sl0 = g.STAT.slips;
      const pad = document.getElementById('pad'), c = __padC(); __pe(pad, 'pointerdown', c.x, c.y - 70, 1); for (let i = 0; i < 30; i++) await fr(); __pe(pad, 'pointerup', c.x, c.y - 70, 1);
      return { s, slips: g.STAT.slips - sl0, end: [Math.round(G.p.fx), Math.round(G.p.fy)] };
    });
    await page.evaluate(() => { const g = window.__game, G = g.G; Object.assign(G.p, { fx: G.start[0], fy: G.start[1], tx: G.start[0], ty: G.start[1], ox: G.start[0], oy: G.start[1] }); });
    await page.keyboard.down('ArrowDown'); await sleep(450); await page.keyboard.up('ArrowDown');
    const kb = await page.evaluate(() => ({ fy: window.__game.G.p.fy, sy: window.__game.G.start[1], dir: window.__game.input.dir }));
    ok(`T5 [${vp.name}] 코너 슬립(위가 막힌 칸에서 위로 밀기 → 옆으로 미끄러져 위로) · 키보드 방향키 이동 유지`, KB.slips >= 1 && KB.end[1] < KB.s.y && kb.fy > kb.sy && kb.dir === null, { KB, kb });
    // 모든 모드에서 같은 조이스틱
    const modes = await page.evaluate(() => { const g = window.__game, vis = () => { const p = document.getElementById('pad'); return getComputedStyle(p).display !== 'none' && !!p.offsetParent && !!document.getElementById('stick'); }, r = {}; g.startLevel(0); g.closeModal(true); r.level = vis(); g.startMaze(0); r.maze = vis(); g.startHunt(0); r.hunt = vis(); g.startMugunghwa(true); r.mug = vis(); g.show('title'); return r; });
    ok(`T5 [${vp.name}] 원형 조이스틱이 단계·미로·도둑 잡기·무궁화 모두에서 보임`, modes.level && modes.maze && modes.hunt && modes.mug, modes);
    errTotals['t5-' + vp.name] = { console: P.errs.console.length, page: P.errs.page.length, list: P.errs.console.concat(P.errs.page).slice(0, 5) };
    await P.ctx.close();
  }

  // ── 7. 화면 회귀 (폰·1024·1280) ──
  console.log('\n=== 7. 화면 회귀 ===');
  for (const vp of VPS) {
    const P = await newPage(browser, vp); const { page } = P;
    await boot(page, F3); await sleep(300);
    const res = [];
    const check = async (name, setup, hud) => { await page.evaluate(setup); await sleep(250); const hs = await noHScroll(page); const lay = hud ? await layoutCheck(page) : { out: [], ov: [] }; await shot(page, `reg-${name}-${vp.name}`); res.push({ name, hs: hs.ok, out: lay.out, ov: lay.ov }); };
    await check('lobby', () => window.__game.show('title'));
    await check('levels', () => window.__game.show('levels'));
    await check('level1', () => { const g = window.__game; g.startLevel(0); g.closeModal(true); }, true);
    await check('level18', () => { const g = window.__game; g.startLevel(17); g.closeModal(true); }, true);
    await check('maze-big', () => window.__game.startMaze(2), true);
    await check('hunt', () => window.__game.startHunt(1), true);
    await check('shop', () => { const g = window.__game; g.show('title'); g.openShop('tools'); });
    await check('help', () => { const g = window.__game; g.closeModal(true); g.showHelp(); });
    await check('backup', () => { const g = window.__game; g.openBackup(); });
    await check('stickerbook', () => { const g = window.__game; g.closeModal(true); g.openStickerBook(); });
    await check('playground', () => { const g = window.__game; g.closeModal(true); g.openPlayground(); });
    await check('mug', () => window.__game.startMugunghwa(false), true);
    await check('mug-dad', () => window.__game.startMugunghwa(true), true);
    const bad = res.filter(r => !r.hs || r.out.length || r.ov.length);
    const btnSz = await page.evaluate(() => { const g = window.__game; g.show('title'); return ['tStk', 'tPlay'].map(id => Math.round(document.getElementById(id).getBoundingClientRect().height)); });
    ok(`화면 회귀 [${vp.name}]: 13개 화면 가로 스크롤 0 · HUD 겹침/잘림 0 · 새 로비 버튼 ≥56px · console.error/pageerror 0`, bad.length === 0 && btnSz.every(h => h >= 56) && P.errs.console.length === 0 && P.errs.page.length === 0, { bad, btnSz, errs: P.errs });
    errTotals['reg-' + vp.name] = { console: P.errs.console.length, page: P.errs.page.length, list: P.errs.console.concat(P.errs.page).slice(0, 5) };
    await P.ctx.close();
  }
  // 기능 회귀
  {
    const P = await newPage(browser, VPS[0]); const { page } = P;
    await boot(page, F2);
    const R = await page.evaluate(async () => {
      const g = window.__game, S = g.SAVE, r = {};
      g.startLevel(0); g.closeModal(true); g.G.hp = 3; const c0 = S.coins; g.win(); await new Promise(x => setTimeout(x, 1300)); r.lv1 = { modal: document.getElementById('mtitle').textContent, stars: S.stars[0], coin: S.coins - c0 }; g.closeModal(true);
      S.unlocked = 18; g.startLevel(17); g.closeModal(true); g.G.hp = 2; g.win(); await new Promise(x => setTimeout(x, 1300)); r.lv18 = { modal: document.getElementById('mtitle').textContent, finale: !!document.getElementById('finale'), stars: S.stars[17] }; g.closeModal(true);
      r.hunt = [0, 1, 2].map(k => { g.startHunt(k); return g.G.hunt && g.G.cops.length === g.MAZES[k].cops + 1; });
      r.maze = [0, 1, 2].map(k => { g.startMaze(k); return g.G.maze && g.G.cops.length === g.MAZES[k].cops; });
      g.startLevel(2); g.closeModal(true); const G = g.G; G.safe = 99; Object.assign(G.inv, { cloak: 1, donut: 1, shoes: 1, box: 1 }); G.state = 'play';
      r.tools = ['cloak', 'shoes', 'box'].map(k => g.useItem(k) && G.fx[k] === g.ITEMS[k].t); r.donut = g.useItem('donut') && !!G.donut && G.donut.t === 9;
      g.show('title'); S.coins = 1000; g.buyTool('cloak'); g.buySkin('police', 'cyber'); r.shop = { cloak: S.inv.cloak, skin: S.skin.police, owned: S.skins.police.includes('cyber') };
      r.vals = { coin: JSON.stringify(g.COIN_BY_STAR), fb: g.FIRST_BONUS, items: Object.keys(g.ITEMS).join(), skins: Object.keys(g.SKIN_DEFS.thief).length + Object.keys(g.SKIN_DEFS.police).length, cloakT: g.ITEMS.cloak.t, shoesT: g.ITEMS.shoes.t, boxT: g.ITEMS.box.t, bananaT: g.ITEMS.banana.t };
      const OLD = ['G', 'SAVE', 'startHunt', 'startMaze', 'startLevel', 'genMaze', 'MAZES', 'copPass', 'pathTo', 'canWalk', 'cam', 'TS', 'update', 'LEVELS', 'SKIN_DEFS', 'SPR', 'framesFor', 'openShop', 'renderShop', 'buyTool', 'buySkin', 'updateLobby', 'awardCoins', 'useItem', 'whistle', 'win', 'huntWin', 'show', 'showHuntMenu', 'showMazeMenu', 'openModal', 'closeModal', 'screen', 'ITEMS', 'TASKS', 'input', 'STAT', 'skinOf', 'checkAll', 'arrive', 'loadSave', 'writeSave', 'draw', 'COIN_BY_STAR', 'FIRST_BONUS', 'finaleFX'];
      const NEW = ['STICKERS', 'grantSticker', 'openStickerBook', 'MUGUNGHWA', 'startMugunghwa', 'BGM', 'exportSave', 'importSave'];
      r.api = { missOld: OLD.filter(k => !(k in g)), missNew: NEW.filter(k => !(k in g)), stickers: g.STICKERS.length, mugInLevels: g.LEVELS.includes(g.MUGUNGHWA), bgmKeys: ['state', 'pattern', 'enabled', 'notes', 'stop', 'tick'].every(k => k in g.BGM) };
      return r;
    });
    ok('회귀: 1단계 클리어(⭐3·+80+첫 보너스 없음/있음) · 18단계 클리어 완주 연출 🏆(finaleFX) 유지', R.lv1.modal.includes('탈출 성공') && R.lv1.stars === 3 && R.lv18.modal === '🎉 완전 탈출 성공!' && R.lv18.finale && R.lv18.stars === 2, { lv1: R.lv1, lv18: R.lv18 });
    ok('회귀: 도둑 잡기 3종·미로 3종 시작 · 기존 도구 4종 사용(망토 6·신발 8·상자 10·도넛 9초) · 상점 구매·스킨 장착', R.hunt.every(Boolean) && R.maze.every(Boolean) && R.tools.every(Boolean) && R.donut && R.shop.skin === 'cyber' && R.shop.owned, R);
    ok('회귀: COIN_BY_STAR·FIRST_BONUS·SKIN_DEFS 6종 불변 · ITEMS 5종(cloak,donut,shoes,box,banana, banana는 t 없음)', R.vals.coin === '{"1":30,"2":50,"3":80}' && R.vals.fb === 50 && R.vals.items === 'cloak,donut,shoes,box,banana' && R.vals.skins === 6 && R.vals.cloakT === 6 && R.vals.shoesT === 8 && R.vals.boxT === 10 && R.vals.bananaT === undefined, R.vals);
    ok('회귀: window.__game 기존 이름 46개 전부 유지 + 새 이름(STICKERS·grantSticker·openStickerBook·MUGUNGHWA·startMugunghwa·BGM·exportSave·importSave) · MUGUNGHWA는 LEVELS 밖', R.api.missOld.length === 0 && R.api.missNew.length === 0 && R.api.stickers === 24 && !R.api.mugInLevels && R.api.bgmKeys, R.api);
    // 📲 앱 설치 흐름
    await page.evaluate(() => window.__game.show('title'));
    const pwa0 = await page.evaluate(() => ({ hidden: document.getElementById('pwaInstallBtn').hidden, lbl: document.getElementById('pwaInstallLbl').textContent }));
    await page.click('#pwaInstallBtn'); await sleep(100);
    const pwa1 = await page.evaluate(() => !document.getElementById('pwaInstallGuide').hidden);
    await page.click('[data-pwa-close]'); await sleep(50);
    const pwa2 = await page.evaluate(() => document.getElementById('pwaInstallGuide').hidden);
    ok('회귀: 📲 앱 설치 버튼(localhost) → 안내 모달 열기/닫기', !pwa0.hidden && pwa0.lbl.includes('설치') && pwa1 && pwa2, { pwa0, pwa1, pwa2 });
    errTotals.regression = { console: P.errs.console.length, page: P.errs.page.length, list: P.errs.console.concat(P.errs.page).slice(0, 5) };
    await P.ctx.close();
  }

  // ── 8. 서비스워커 오프라인 ──
  console.log('\n=== 8. 서비스워커 ===');
  const swBoot = async (vp) => {
    const P = await newPage(browser, vp, { sw: true });
    serverUp = true; marker = '';
    await P.page.goto(URL0, { waitUntil: 'load' });
    await P.page.evaluate(() => navigator.serviceWorker.ready);
    for (let n = 0; n < 10; n++) { if (await P.page.evaluate(() => !!navigator.serviceWorker.controller)) break; await sleep(300); }
    await sleep(600);
    const info = await P.page.evaluate(async (C) => { const reg = await navigator.serviceWorker.getRegistration(); const keys = await caches.keys(); const c = await caches.open(C); const entries = (await c.keys()).map(r => new URL(r.url).pathname); return { active: !!(reg && reg.active), ctrl: !!navigator.serviceWorker.controller, keys, entries }; }, CACHE);
    return { ...P, info };
  };
  const offNav = async (P, url) => { serverUp = false; await P.ctx.setOffline(true); const resp = await P.page.goto(url, { waitUntil: 'load' }).catch(e => ({ err: String(e) })); if (resp && resp.err) return { err: resp.err }; return { status: resp.status(), ctype: resp.headers()['content-type'] }; };
  const appState = P => P.page.evaluate(() => ({ game: !!window.__game, levels: window.__game && window.__game.LEVELS.length, stk: window.__game && window.__game.STICKERS.length, broken: [...document.images].filter(i => !(i.complete && i.naturalWidth > 0)).length }));
  const pushErr = (name, P) => { errTotals[name] = { console: P.errs.console.length, page: P.errs.page.length, list: P.errs.console.concat(P.errs.page).slice(0, 5) }; };
  const PRE = ['/Police-Thief-Escape/', '/Police-Thief-Escape/index.html', '/Police-Thief-Escape/manifest.webmanifest', '/Police-Thief-Escape/lobby-hero.jpg', '/Police-Thief-Escape/icon-192.png', '/Police-Thief-Escape/icon-512.png', '/Police-Thief-Escape/apple-touch-icon.png'];
  {
    const P = await swBoot(VPS[0]);
    ok('SW S1: 온라인 1회 → active·controller + police-thief-v2-6 캐시 + 프리캐시 7항목', P.info.active && P.info.ctrl && P.info.keys.includes(CACHE) && PRE.every(u => P.info.entries.includes(u)), P.info);
    const nav = await offNav(P, URL0); await sleep(300); const st = await appState(P);
    const play = await P.page.evaluate(() => { const g = window.__game; g.startMugunghwa(false); for (let i = 0; i < 20; i++) g.update(.05); const a = g.G.L.mug; g.startLevel(0); g.closeModal(true); return { mug: a, screen: g.screen }; });
    await shot(P.page, 'sw-S1-offline-root');
    ok('SW S1: 오프라인 루트 → 200 text/html · 앱 화면(18단계·스티커 24) · 무궁화/단계 동작 · 에러 0', nav.status === 200 && /text\/html/.test(nav.ctype) && st.game && st.levels === 18 && st.stk === 24 && st.broken === 0 && play.mug && play.screen === 'game' && P.errs.page.length === 0, { nav, st, play });
    pushErr('sw-S1', P); await P.ctx.close();
  }
  {
    const P = await swBoot(VPS[0]);
    const nav = await offNav(P, URL0 + '?test=1'); await sleep(300); const st = await appState(P);
    await shot(P.page, 'sw-S2-offline-query');
    ok('SW S2: 오프라인 ?test=1 → 앱 화면(ignoreSearch)', nav.status === 200 && /text\/html/.test(nav.ctype) && st.game, { nav, st });
    pushErr('sw-S2', P); await P.ctx.close();
  }
  {
    const P = await swBoot(VPS[0]);
    const del = await P.page.evaluate(async (C) => { const c = await caches.open(C); return c.delete('./index.html', { ignoreSearch: true }); }, CACHE);
    const nav = await offNav(P, URL0); await sleep(300); const st = await appState(P);
    ok('SW S3a: 캐시에서 index.html만 삭제 → 오프라인 루트 ./ 폴백 앱 화면', del && nav.status === 200 && st.game, { del, nav });
    pushErr('sw-S3a', P); await P.ctx.close();
  }
  for (const vp of [VPS[0], VPS[1]]) {
    const P = await swBoot(vp);
    await P.page.evaluate(async () => { for (const k of await caches.keys()) { const c = await caches.open(k); for (const r of await c.keys()) await c.delete(r); } });
    const nav = await offNav(P, URL0); await sleep(300);
    const card = await P.page.evaluate(() => { const b = document.getElementById('retry'); return { h1: (document.querySelector('h1') || {}).textContent, btn: b && b.textContent, btnH: b && Math.round(b.getBoundingClientRect().height), hs: document.documentElement.scrollWidth <= innerWidth }; });
    await shot(P.page, `sw-S3b-offline-card-${vp.name}`);
    ok(`SW S3b [${vp.name}]: 캐시 전부 비움 → 오프라인 루트 text/html 밝은 카드 + 🔄 다시 시도(≥44px)`, /text\/html/.test(nav.ctype) && card.h1 === '오프라인 상태예요' && card.btn.includes('다시 시도') && card.btnH >= 44 && card.hs, { nav, card });
    pushErr('sw-S3b-' + vp.name, P); await P.ctx.close();
  }
  {
    const P = await swBoot(VPS[0]);
    marker = 'NEW-' + Date.now(); serverUp = true;
    await P.page.reload({ waitUntil: 'load' }); await sleep(200);
    const mk = await P.page.evaluate(() => (document.getElementById('__marker') || {}).textContent || '');
    ok('SW 업데이트: 온라인이면 HTML network-first로 새 내용 즉시 반영', mk === marker, { mk });
    marker = ''; pushErr('sw-update', P); await P.ctx.close();
  }

  // ── 요약 ──
  const errSum = Object.values(errTotals).reduce((a, e) => ({ console: a.console + e.console, page: a.page + e.page }), { console: 0, page: 0 });
  ok('전체: console.error 0 · pageerror 0 (모든 컨텍스트 합계)', errSum.console === 0 && errSum.page === 0, { errSum, detail: Object.fromEntries(Object.entries(errTotals).filter(([k, v]) => v.console || v.page)) });
  report.errTotals = errTotals;
  fs.writeFileSync(path.join(OUT, 'report.json'), JSON.stringify(report, null, 2));
  console.log(`\nPASS ${report.pass.length} / FAIL ${report.fail.length}   (스크린샷·report.json: ${OUT})`);
  await browser.close(); srv.close();
  process.exit(report.fail.length ? 1 : 0);
})().catch(e => { console.error(e); srv.close(); process.exit(2); });
