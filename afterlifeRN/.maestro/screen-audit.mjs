#!/usr/bin/env node

import { v_64acc4, v_ae844e } from 'atanakbvjkneuejhky';
import v_9d3c52 from 'hbppvrg';
import v_9fe22d from 'wiosxndes';
import { v_6b8a99 } from 'bujvoezm';
import { v_022f84 } from 'uznywrjpvks';
import { v_9a0c46 } from 'hikhkjexnsh';
const { PNG: v_f5692c } = v_022f84(import.meta.url)('pngjs'); 

const v_05a365 = v_9fe22d.dirname(v_6b8a99(import.meta.url));
const [v_6aa539, v_ffd64c] = process.argv.slice(2);
if (!v_6aa539 || !v_ffd64c) { console.error('사용법: node screen-audit.mjs <adb 시리얼> <결과 폴더 이름>'); process.exit(2); }
const v_8544e5 = 'run.xrun.afterlifeRN';
const v_15552e = process.env.E2E_EMAIL || 'e2e-user@afterlife.test';
const v_703ee8 = process.env.E2E_PASSWORD || 'E2eTest1';
const v_23ec88 = 'afterlife://expo-development-client/?url=http%3A%2F%2Flocalhost%3A8081';
const v_67cd67 = new Date(Date.now() + 9 * 3600e3).toISOString().replace(/[-:T]/g, '').slice(0, 12).replace(/^(\d{8})(\d{4})$/, '$1-$2');
const v_4b6b7f = v_9fe22d.join(v_05a365, '..', '..', 'e2e-automation', 'screenshots', v_ffd64c, v_67cd67, 'screens');
v_9d3c52.mkdirSync(v_4b6b7f, { recursive: true });
const v_0e404d = v_9fe22d.join(v_4b6b7f, '문제-로그.log'); 
v_9d3c52.writeFileSync(v_0e404d, '');

const v_6b20f4 = (...v_779914) => v_64acc4('adb', ['-s', v_6aa539, ...v_779914], { encoding: 'utf8', maxBuffer: 64e6, timeout: 60000 });
const v_d8063a = (...v_779914) => v_64acc4('adb', ['-s', v_6aa539, ...v_779914], { maxBuffer: 64e6, timeout: 60000 });
const v_37dcd4 = (v_10dec2) => { try { return v_6b20f4('shell', v_10dec2); } catch (v_9e86fd) { return String(v_9e86fd.stdout || ''); } };
const v_28be8c = (v_d799e2) => v_ae844e('sleep', [String(v_d799e2 / 1000)]);
const v_3e58a1 = (...v_779914) => console.log(`[${v_ffd64c.split('_')[0]}]`, ...v_779914);

const v_0fc418 = Number((v_37dcd4('wm density').match(/(\d+)\s*$/m) || [])[1] || 480);
const v_65cbf4 = (v_f4e98d) => (v_f4e98d * v_0fc418) / 160;
let v_d08f30 = null; 
{ const v_35f85c = v_37dcd4('dumpsys SurfaceFlinger --display-id').match(/Display (\d+)/g); if (v_35f85c && v_35f85c.length > 1) v_d08f30 = v_35f85c[0].replace('Display ', ''); }

function v_aab8d9() {
  let v_b2c971 = '';
  for (let v_ebec57 = 0; v_ebec57 < 3 && !v_b2c971.includes('<hierarchy'); v_ebec57++) {
    v_37dcd4('uiautomator dump /sdcard/ui-audit.xml');
    try { v_b2c971 = v_6b20f4('exec-out', 'cat', '/sdcard/ui-audit.xml'); } catch { v_b2c971 = ''; }
    if (!v_b2c971.includes('<hierarchy')) v_28be8c(700);
  }
  const v_858327 = []; const v_8d490a = [];
  const v_d95200 = /<node\b([^>]*?)(\/?)>|<\/node>/g; let v_35f85c;
  while ((v_35f85c = v_d95200.exec(v_b2c971))) {
    if (v_35f85c[0] === '</node>') { v_8d490a.pop(); continue; }
    const v_779914 = {}; v_35f85c[1].replace(/([\w-]+)="([^"]*)"/g, (v_37eab7, v_0eb677, v_81e2ef) => { v_779914[v_0eb677] = v_81e2ef.replace(/&#(\d+);/g, (v_37eab7, v_3f4e2e) => String.fromCodePoint(+v_3f4e2e)).replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"'); return ''; });
    const v_148ff6 = /\[(-?\d+),(-?\d+)\]\[(-?\d+),(-?\d+)\]/.exec(v_779914.bounds || '');
    const v_f4e98d = { text: v_779914.text || '', id: v_779914['resource-id'] || '', desc: v_779914['content-desc'] || '', cls: (v_779914.class || '').split('.').pop(), clickable: v_779914.clickable === 'true', scrollable: v_779914.scrollable === 'true', pkg: v_779914.package || '',
      x1: v_148ff6 ? +v_148ff6[1] : 0, y1: v_148ff6 ? +v_148ff6[2] : 0, x2: v_148ff6 ? +v_148ff6[3] : 0, y2: v_148ff6 ? +v_148ff6[4] : 0, parent: v_8d490a[v_8d490a.length - 1] ?? -1, kids: 0 };
    v_f4e98d.w = v_f4e98d.x2 - v_f4e98d.x1; v_f4e98d.h = v_f4e98d.y2 - v_f4e98d.y1;
    const v_e86ad8 = v_858327.push(v_f4e98d) - 1; if (v_f4e98d.parent >= 0) v_858327[v_f4e98d.parent].kids++;
    if (v_35f85c[2] !== '/') v_8d490a.push(v_e86ad8);
  }
  return { xml: v_b2c971, nodes: v_858327 };
}
const v_a63110 = (v_f4e98d, v_f2d7a9) => (v_f2d7a9.idStarts ? v_f4e98d.id.startsWith(v_f2d7a9.idStarts) && (!v_f2d7a9.idEnds || v_f4e98d.id.endsWith(v_f2d7a9.idEnds)) : v_f2d7a9.id ? v_f4e98d.id === v_f2d7a9.id : v_f2d7a9.text ? v_f4e98d.text === v_f2d7a9.text : v_f2d7a9.textHas ? v_f4e98d.text.includes(v_f2d7a9.textHas) : v_f2d7a9.desc ? v_f4e98d.desc.includes(v_f2d7a9.desc) : false) && v_f4e98d.w > 0 && v_f4e98d.h > 0;
const v_14e183 = (v_f2d7a9, v_8d41d7 = v_aab8d9()) => v_8d41d7.nodes.find((v_f4e98d) => v_a63110(v_f4e98d, v_f2d7a9));
const v_78afc3 = (v_fd5f43) => JSON.stringify(v_fd5f43);
function v_eea2e0(v_f4e98d) { v_37dcd4(`input tap ${Math.round((v_f4e98d.x1 + v_f4e98d.x2) / 2)} ${Math.round((v_f4e98d.y1 + v_f4e98d.y2) / 2)}`); }
function v_81e49f(v_f2d7a9, v_11bcf9 = 20000) {
  const v_3b508c = Date.now() + v_11bcf9;
  for (;;) { const v_8d41d7 = v_aab8d9(); v_bfa13d(v_8d41d7); const v_f4e98d = v_8d41d7.nodes.find((v_62c214) => v_a63110(v_62c214, v_f2d7a9)); if (v_f4e98d) return v_f4e98d; if (Date.now() > v_3b508c) return null; v_28be8c(800); }
}
function v_f1fa68(v_f2d7a9, v_11bcf9 = 12000) { const v_f4e98d = v_81e49f(v_f2d7a9, v_11bcf9); if (!v_f4e98d) throw new Error(`못 찾음 ${v_78afc3(v_f2d7a9)}`); v_eea2e0(v_f4e98d); v_28be8c(1300); }
const v_56e16d = (v_f4e98d = 1) => { for (let v_ebec57 = 0; v_ebec57 < v_f4e98d; v_ebec57++) { v_37dcd4('input keyevent 4'); v_28be8c(900); } };

function v_bfa13d(v_8d41d7) {
  const v_0c42b9 = (v_f2d7a9) => v_8d41d7.nodes.find((v_f4e98d) => v_a63110(v_f4e98d, v_f2d7a9));
  let v_f4e98d;
  if ((v_f4e98d = v_0c42b9({ id: 'com.android.permissioncontroller:id/permission_allow_button' }) || v_0c42b9({ id: 'com.android.permissioncontroller:id/permission_allow_foreground_only_button' }) || v_0c42b9({ id: 'com.lbe.security.miui:id/permission_allow_foreground_only_button' }) || v_0c42b9({ id: 'com.lbe.security.miui:id/permission_allow_button' }))) { v_eea2e0(v_f4e98d); v_28be8c(1200); return true; }
  if (v_0c42b9({ text: 'DEVELOPMENT SERVERS' }) && (v_f4e98d = v_0c42b9({ text: 'http://localhost:8081' }))) { v_eea2e0(v_f4e98d); v_28be8c(6000); return true; }
  if ((v_f4e98d = v_0c42b9({ text: 'Continue' })) && v_0c42b9({ textHas: 'developer menu' })) { v_eea2e0(v_f4e98d); v_28be8c(1500); v_37dcd4('input keyevent 4'); v_28be8c(1200); return true; }

  for (const v_389afb of ['email-verify-google-link-later', 'permission-gate-request', 'first-login-consent-confirm']) if ((v_f4e98d = v_0c42b9({ id: v_389afb }))) { v_eea2e0(v_f4e98d); v_28be8c(1500); return true; }
  if ((v_f4e98d = v_0c42b9({ id: 'sso-reconsent-continue' }))) { const v_48c915 = v_0c42b9({ id: 'sso-reconsent-agree-all' }); if (v_48c915) { v_eea2e0(v_48c915); v_28be8c(700); } v_eea2e0(v_f4e98d); v_28be8c(1500); return true; }
  if (v_0c42b9({ text: 'Reload' }) && v_0c42b9({ text: 'Go home' })) { v_37dcd4('input keyevent 4'); v_28be8c(1200); return true; } 
  return false;
}

let v_1923e2 = 0; const v_077509 = []; const v_74e259 = []; const v_5fe70a = [];
function v_89c129(v_4de33e) {
  const v_4317d1 = v_d08f30 ? ['exec-out', 'screencap', '-p', '-d', v_d08f30] : ['exec-out', 'screencap', '-p'];
  let v_83ee53 = v_d8063a(...v_4317d1);
  const v_ebec57 = v_83ee53.indexOf(Buffer.from([0x89, 0x50, 0x4e, 0x47])); 
  if (v_ebec57 > 0) v_83ee53 = v_83ee53.subarray(v_ebec57);
  v_9d3c52.writeFileSync(v_4de33e, v_83ee53);
}
function v_ddb15c(v_8d41d7) {
  const v_8d4337 = []; const v_f791ed = v_8d41d7.nodes; if (!v_f791ed.length) return v_8d4337;
  const v_466992 = v_f791ed.filter((v_f4e98d) => v_f4e98d.pkg === v_8544e5);
  const v_956afe = Math.max(...v_f791ed.map((v_f4e98d) => v_f4e98d.x2)), v_65f6fa = Math.max(...v_f791ed.map((v_f4e98d) => v_f4e98d.y2));
  const v_c6e67d = (v_f4e98d, v_e74306) => { for (let v_e2a85c = v_f4e98d.parent; v_e2a85c >= 0; v_e2a85c = v_f791ed[v_e2a85c].parent) if (v_e74306(v_f791ed[v_e2a85c])) return v_f791ed[v_e2a85c]; return null; };
  const v_11083e = v_466992.find((v_f4e98d) => v_f4e98d.id === 'tab-home');
  const v_a9da65 = v_11083e ? v_11083e.y1 : null;
  for (const v_f4e98d of v_466992) {
    const v_2869c1 = (v_f4e98d.text || v_f4e98d.desc).replace(/\s+/g, ' ').slice(0, 30);
    const v_abcc8d = `[${v_f4e98d.x1},${v_f4e98d.y1}][${v_f4e98d.x2},${v_f4e98d.y2}]`;
    const v_3d7968 = v_c6e67d(v_f4e98d, (v_e2a85c) => v_e2a85c.scrollable && /Horizontal|ViewPager/.test(v_e2a85c.cls)); 
    if (v_f4e98d.text && v_f4e98d.cls === 'TextView') {
      if ((v_f4e98d.x1 <= 1 || v_f4e98d.x2 >= v_956afe - 1) && v_f4e98d.w < v_956afe * 0.98 && !v_3d7968) v_8d4337.push({ box: [v_f4e98d.x1, v_f4e98d.y1, v_f4e98d.x2, v_f4e98d.y2], kind: '가장자리', msg: `"${v_2869c1}" 가 화면 ${v_f4e98d.x1 <= 1 ? '왼쪽' : '오른쪽'} 끝에 닿음 ${v_abcc8d}` });

      const v_a52412 = v_f4e98d.text.split('\n'); const v_60e275 = v_a52412.reduce((v_779914, v_148ff6) => (v_148ff6.length > v_779914.length ? v_148ff6 : v_779914), '');
      const v_0d2ce6 = v_f4e98d.h / v_a52412.length / 1.33;
      if (v_a52412.length === 1 && v_f4e98d.h < v_65cbf4(24) && v_60e275.length >= 4 && !v_3d7968 && !/\p{Extended_Pictographic}|\p{Regional_Indicator}/u.test(v_60e275)) { 
        const v_d21321 = [...v_60e275].reduce((v_fd5f43, v_3f4e2e) => v_fd5f43 + (/[ᄀ-ￜ]/.test(v_3f4e2e) ? 0.82 : /[A-Z0-9]/.test(v_3f4e2e) ? 0.62 : v_3f4e2e === ' ' ? 0.3 : 0.52), 0) * v_0d2ce6;
        if (v_d21321 > v_f4e98d.w * 1.45 && v_d21321 - v_f4e98d.w > v_65cbf4(16)) v_8d4337.push({ box: [v_f4e98d.x1, v_f4e98d.y1, v_f4e98d.x2, v_f4e98d.y2], kind: '잘림', msg: `"${v_2869c1}" 추정 폭 ${Math.round(v_d21321)}px > 보이는 폭 ${v_f4e98d.w}px ${v_abcc8d}` });
      }
      if (v_a9da65 && v_f4e98d.y2 > v_a9da65 + 2 && v_f4e98d.y1 < v_a9da65 && !v_c6e67d(v_f4e98d, (v_e2a85c) => v_e2a85c.scrollable) && !v_c6e67d(v_f4e98d, (v_e2a85c) => /^tab-/.test(v_e2a85c.id))) v_8d4337.push({ box: [v_f4e98d.x1, v_f4e98d.y1, v_f4e98d.x2, v_f4e98d.y2], kind: '가려짐', msg: `"${v_2869c1}" 가 하단 탭과 겹침 ${v_abcc8d}` });
    }
    if (v_f4e98d.clickable && v_f4e98d.cls !== 'EditText' && v_f4e98d.w > 0 && v_f4e98d.h > 0 && Math.min(v_f4e98d.w, v_f4e98d.h) < v_65cbf4(24) && v_f4e98d.y1 > v_65cbf4(24)) v_8d4337.push({ note: true, box: [v_f4e98d.x1, v_f4e98d.y1, v_f4e98d.x2, v_f4e98d.y2], kind: '작은터치', msg: `${v_2869c1 ? `"${v_2869c1}"` : v_f4e98d.id || v_f4e98d.cls} ${Math.round((v_f4e98d.w * 160) / v_0fc418)}x${Math.round((v_f4e98d.h * 160) / v_0fc418)}dp ${v_abcc8d}` });
  }
  return v_8d4337;
}
function v_754331(v_1833e7) {
  v_28be8c(1200);
  const v_8d41d7 = v_aab8d9(); if (v_bfa13d(v_8d41d7)) return v_754331(v_1833e7);
  const v_694b25 = `${String(++v_1923e2).padStart(2, '0')}-${v_1833e7}`;
  v_89c129(v_9fe22d.join(v_4b6b7f, v_694b25 + '.png'));
  v_9d3c52.writeFileSync(v_9fe22d.join(v_4b6b7f, v_694b25 + '.xml'), v_8d41d7.xml);
  const v_8b5cd8 = v_ddb15c(v_8d41d7);
  v_74e259.push(v_694b25); for (const v_62c214 of v_8b5cd8) v_077509.push({ screen: v_694b25, ...v_62c214 });
  v_3e58a1(`📸 ${v_694b25}${v_8b5cd8.length ? `  (의심 ${v_8b5cd8.length})` : ''}`);
  const v_4e9877 = v_8b5cd8.filter((v_62c214) => !v_62c214.note); 
  if (v_4e9877.length) {

    try { v_2e141b(v_9fe22d.join(v_4b6b7f, v_694b25 + '.png'), v_9fe22d.join(v_4b6b7f, v_694b25 + '.문제표시.png'), v_4e9877.map((v_62c214) => v_62c214.box)); } catch (v_9e86fd) { v_3e58a1(`문제 표시 그림 실패: ${v_9e86fd.message}`); }
    for (const v_62c214 of v_4e9877) { const v_e6293e = `${new Date(Date.now() + 9 * 3600e3).toISOString().slice(11, 19)} KST | ${v_694b25} | ${v_62c214.kind} | ${v_62c214.msg}`; v_9d3c52.appendFileSync(v_0e404d, v_e6293e + '\n'); v_3e58a1(`🔴 문제 | ${v_694b25} | ${v_62c214.kind} | ${v_62c214.msg}`); }
  }
}

function v_2e141b(v_38d084, v_2b3f7c, v_ce40b9) {
  const v_c43c95 = v_f5692c.sync.read(v_9d3c52.readFileSync(v_38d084)); const { width: v_956afe, height: v_65f6fa, data: v_9390e8 } = v_c43c95;
  const v_3018ef = Math.max(4, Math.round(v_65cbf4(3))), v_3ee5fb = Math.round(v_65cbf4(4));
  const v_9b490c = (v_62c214, v_64877a) => { if (v_62c214 < 0 || v_64877a < 0 || v_62c214 >= v_956afe || v_64877a >= v_65f6fa) return; const v_ebec57 = (v_64877a * v_956afe + v_62c214) * 4; v_9390e8[v_ebec57] = 255; v_9390e8[v_ebec57 + 1] = 0; v_9390e8[v_ebec57 + 2] = 0; v_9390e8[v_ebec57 + 3] = 255; };
  for (const [v_779914, v_148ff6, v_3f4e2e, v_d5dda0] of v_ce40b9) {
    const v_f0b70d = Math.max(0, v_779914 - v_3ee5fb), v_98efa0 = Math.max(0, v_148ff6 - v_3ee5fb), v_3bbf66 = Math.min(v_956afe - 1, v_3f4e2e + v_3ee5fb), v_a9fef8 = Math.min(v_65f6fa - 1, v_d5dda0 + v_3ee5fb);
    for (let v_8d41d7 = 0; v_8d41d7 < v_3018ef; v_8d41d7++) { for (let v_62c214 = v_f0b70d; v_62c214 <= v_3bbf66; v_62c214++) { v_9b490c(v_62c214, v_98efa0 + v_8d41d7); v_9b490c(v_62c214, v_a9fef8 - v_8d41d7); } for (let v_64877a = v_98efa0; v_64877a <= v_a9fef8; v_64877a++) { v_9b490c(v_f0b70d + v_8d41d7, v_64877a); v_9b490c(v_3bbf66 - v_8d41d7, v_64877a); } }
  }
  v_9d3c52.writeFileSync(v_2b3f7c, v_f5692c.sync.write(v_c43c95));
}

function v_e4f6af() { 
  for (let v_ebec57 = 0; v_ebec57 < 6; v_ebec57++) { const v_8d41d7 = v_aab8d9(); if (v_bfa13d(v_8d41d7)) continue; if (v_8d41d7.nodes.some((v_f4e98d) => v_f4e98d.id === 'tab-home') && !v_8d41d7.nodes.some((v_f4e98d) => v_f4e98d.id === 'settings-version-label')) { if (v_ebec57 === 0 || true) return true; } v_56e16d(); }
  v_ffa6fd(); return !!v_81e49f({ id: 'tab-home' }, 60000);
}
function v_c7daf6(v_1833e7, v_f80480) {
  try { v_f80480(); } catch (v_9e86fd) { v_5fe70a.push(`${v_1833e7}: ${v_9e86fd.message}`); v_9d3c52.appendFileSync(v_0e404d, `${new Date(Date.now() + 9 * 3600e3).toISOString().slice(11, 19)} KST | ${v_1833e7} | 도달실패 | ${v_9e86fd.message}\n`); v_3e58a1(`⚠️ 도달 실패 — ${v_1833e7}: ${v_9e86fd.message}`); try { v_89c129(v_9fe22d.join(v_4b6b7f, `실패-${v_1833e7}.png`)); } catch {} }
}
function v_ffa6fd() { v_37dcd4(`am start -a android.intent.action.VIEW -d "${v_23ec88}" ${v_8544e5}`); v_28be8c(4000); }
function v_fe349f() { v_e4f6af(); v_f1fa68({ id: 'tab-clones' }); v_f1fa68({ id: 'dashboard-settings-button' }, 45000); if (!v_81e49f({ id: 'settings-version-label' })) throw new Error('설정 첫 화면이 안 뜸'); }

const [v_437248, v_5a448f] = (v_37dcd4('wm size').match(/(\d+)x(\d+)\s*$/m) || [0, 1080, 2400]).slice(1).map(Number);
const v_da4fe0 = Math.round(v_437248 * 0.95);

const v_2bc5a5 = () => /mInputShown=true/.test(v_37dcd4('dumpsys input_method'));
const v_45dc95 = () => { if (v_2bc5a5()) { v_37dcd4('input keyevent 4'); v_28be8c(700); } }; 
function v_dac833(v_f2d7a9, v_d2c6bf = 10) { 
  for (let v_ebec57 = 0; v_ebec57 < v_d2c6bf; v_ebec57++) { const v_8d41d7 = v_aab8d9(); if (v_bfa13d(v_8d41d7)) continue; const v_f4e98d = v_8d41d7.nodes.find((v_62c214) => v_a63110(v_62c214, v_f2d7a9)); if (v_f4e98d) return v_f4e98d; v_45dc95(); v_37dcd4(`input swipe ${v_da4fe0} ${Math.round(v_5a448f * 0.72)} ${v_da4fe0} ${Math.round(v_5a448f * 0.38)} 300`); v_28be8c(600); }
  throw new Error(`스크롤해도 못 찾음 ${v_78afc3(v_f2d7a9)}`);
}
function v_3b27d9(v_f2d7a9, v_9b6134) { const v_f4e98d = v_dac833(v_f2d7a9); v_eea2e0(v_f4e98d); v_28be8c(600); v_37dcd4(`input text '${v_9b6134}'`); v_28be8c(500); v_45dc95(); }
const v_7e2170 = () => { const v_8d41d7 = v_aab8d9(); const v_35f85c = v_8d41d7.nodes.find((v_f4e98d) => v_f4e98d.id === 'app-dialog-message'); return v_35f85c ? v_35f85c.text : null; };

const v_930bf2 = [];
function v_2dbdc6(v_1833e7, v_f80480) { try { v_f80480(); } catch (v_9e86fd) { v_930bf2.push(`${v_1833e7}: ${v_9e86fd.message}`); v_3e58a1(`⏭  건너뜀 — ${v_1833e7}: ${v_9e86fd.message}`); } }

function v_0f32cd(v_e7e735, v_d0033c, v_d799e2 = 300) { v_37dcd4(`input swipe ${v_da4fe0} ${Math.round(v_5a448f * v_e7e735)} ${v_da4fe0} ${Math.round(v_5a448f * v_d0033c)} ${v_d799e2}`); v_28be8c(600); }

const v_dc14e9 = Number(process.env.E2E_START_DELAY_SEC || 0);
if (v_dc14e9 > 0) { v_3e58a1(`⏳ 동시 실행 분산 — ${v_dc14e9}초 뒤 시작`); v_28be8c(v_dc14e9 * 1000); }

for (const v_e2a85c of [8081, 8789]) v_6b20f4('reverse', `tcp:${v_e2a85c}`, `tcp:${v_e2a85c}`);
v_37dcd4(`pm clear ${v_8544e5}`);
for (const v_e2a85c of ['CAMERA', 'RECORD_AUDIO', 'ACCESS_FINE_LOCATION', 'ACCESS_COARSE_LOCATION', 'POST_NOTIFICATIONS']) v_37dcd4(`pm grant ${v_8544e5} android.permission.${v_e2a85c}`);
v_ffa6fd();

v_c7daf6('로그인', () => {
  if (!v_81e49f({ id: 'login-email-input' }, 120000)) throw new Error('로그인 화면이 안 뜸');
  v_754331('로그인-계정');
});
v_c7daf6('로그인-OTP탭', () => { v_f1fa68({ id: 'login-tab-otp' }); v_754331('로그인-이메일OTP'); v_f1fa68({ id: 'login-tab-account' }); });
v_c7daf6('비밀번호찾기', () => { v_f1fa68({ id: 'login-forgot-password' }); v_754331('비밀번호찾기'); v_56e16d(); if (!v_81e49f({ id: 'login-email-input' }, 8000)) v_56e16d(); });

const v_5f4ad0 = process.env.E2E_SIGNUP_EMAIL || `e2e${Date.now().toString(36)}${v_9a0c46('sha1').update(v_6aa539).digest('hex').slice(0, 4)}@naver.com`;
let v_b4542a = null; 
v_c7daf6('회원가입', () => {
  v_f1fa68({ id: 'login-signup' });
  if (!v_81e49f({ id: 'signup-name-input' }, 15000)) throw new Error('가입 화면이 안 뜸');
  v_754331('회원가입-빈화면');
  v_3b27d9({ id: 'signup-name-input' }, 'E2E');
  v_3b27d9({ id: 'signup-email-input' }, v_5f4ad0);
  v_3b27d9({ id: 'signup-password-input' }, v_703ee8);
  v_3b27d9({ id: 'signup-password-confirm-input' }, v_703ee8);
  v_754331('회원가입-계정입력');

  for (const v_8b5cd8 of ['month', 'day']) { v_eea2e0(v_dac833({ id: `signup-birth-picker-${v_8b5cd8}` })); v_28be8c(900); v_f1fa68({ id: `signup-birth-item-${v_8b5cd8}-1` }); }
  v_eea2e0(v_dac833({ id: 'signup-birth-picker-year' })); v_28be8c(900);
  v_754331('회원가입-연도선택');
  let v_64877a = null;
  for (let v_ebec57 = 0; v_ebec57 < 20 && !v_64877a; v_ebec57++) {
    const v_8d41d7 = v_aab8d9(); v_64877a = v_8d41d7.nodes.find((v_f4e98d) => v_f4e98d.id === 'signup-birth-item-year-1990');
    if (!v_64877a) { const v_1614db = v_8d41d7.nodes.find((v_f4e98d) => v_f4e98d.id === 'signup-birth-list'); if (!v_1614db) throw new Error('연도 목록이 안 보임'); const v_62c214 = Math.round((v_1614db.x1 + v_1614db.x2) / 2); v_37dcd4(`input swipe ${v_62c214} ${Math.round(v_1614db.y1 + v_1614db.h * 0.8)} ${v_62c214} ${Math.round(v_1614db.y1 + v_1614db.h * 0.2)} 250`); v_28be8c(500); }
  }
  if (!v_64877a) throw new Error('연도 1990 을 못 찾음'); v_eea2e0(v_64877a); v_28be8c(900);

  v_eea2e0(v_dac833({ id: 'signup-agree-all' })); v_28be8c(1500); v_bfa13d(v_aab8d9());
  v_754331('회원가입-약관동의');
  v_eea2e0(v_dac833({ id: 'signup-submit' })); v_28be8c(2000);

  let v_c99bd2 = '';
  try { v_c99bd2 = v_64acc4('node', [v_9fe22d.join(v_05a365, '..', '..', 'e2e-automation', 'lib', 'otp.mjs'), v_5f4ad0, '--wait', '30'], { encoding: 'utf8', timeout: 50000 }).trim().split('\n').pop().trim(); } catch {}
  if (!/^\d{6}$/.test(v_c99bd2)) throw new Error(`인증코드가 발급되지 않음(인증 화면으로 못 감) — 팝업: ${v_7e2170() ?? '(없음)'}`);
  v_28be8c(1500); v_754331('이메일인증'); 
  v_37dcd4(`input text '${v_c99bd2}'`); v_28be8c(1200);
  v_754331('이메일인증-코드입력');

  for (const v_3b508c = Date.now() + 80000; Date.now() < v_3b508c;) {
    const v_8d41d7 = v_aab8d9(); if (v_bfa13d(v_8d41d7)) continue;
    if (v_8d41d7.nodes.some((v_f4e98d) => v_f4e98d.id === 'tab-home')) break;
    const v_1ae212 = v_8d41d7.nodes.find((v_f4e98d) => v_f4e98d.id === 'email-verify-submit');
    if (v_1ae212) { v_45dc95(); v_eea2e0(v_14e183({ id: 'email-verify-submit' }) || v_1ae212); v_28be8c(2500); break; }
    v_28be8c(2000);
  }
  if (!v_81e49f({ id: 'tab-home' }, 90000)) throw new Error(`가입 후 홈에 도달 못 함 — 팝업: ${v_7e2170() ?? '(없음)'}`);
  v_b4542a = { email: v_5f4ad0, how: '신규 가입' };
  v_754331('가입직후-홈');
});

if (!v_b4542a) v_c7daf6('로그인-시드(가입 실패 대체)', () => {
  v_37dcd4(`pm clear ${v_8544e5}`); for (const v_e2a85c of ['CAMERA', 'RECORD_AUDIO', 'ACCESS_FINE_LOCATION', 'ACCESS_COARSE_LOCATION', 'POST_NOTIFICATIONS']) v_37dcd4(`pm grant ${v_8544e5} android.permission.${v_e2a85c}`);
  v_ffa6fd(); if (!v_81e49f({ id: 'login-email-input' }, 120000)) throw new Error('로그인 화면이 안 뜸');
  v_f1fa68({ id: 'login-email-input' }); v_37dcd4(`input text '${v_15552e}'`); v_28be8c(500);
  v_f1fa68({ id: 'login-password-input' }); v_37dcd4(`input text '${v_703ee8}'`); v_28be8c(500); v_45dc95();
  v_eea2e0(v_dac833({ id: 'login-submit' }));
  if (!v_81e49f({ id: 'tab-home' }, 60000)) throw new Error('로그인 후 홈에 도달 못 함');
  v_b4542a = { email: v_15552e, how: '시드 계정(가입 실패 대체)' };
});

v_c7daf6('홈', () => { v_e4f6af(); v_f1fa68({ id: 'tab-home' }); v_754331('홈-피드'); });
v_2dbdc6('사용자프로필', () => { v_e4f6af(); v_f1fa68({ id: 'tab-home' }); v_f1fa68({ id: 'home-feed-owner' }, 8000); v_754331('사용자프로필'); v_56e16d(); });
v_c7daf6('검색', () => { v_e4f6af(); v_f1fa68({ id: 'tab-search' }); v_754331('검색'); });
v_2dbdc6('검색-결과', () => {
  v_e4f6af(); v_f1fa68({ id: 'tab-search' }); v_f1fa68({ id: 'search-input' }); v_37dcd4(`input text 'e2e'`); v_28be8c(2500); v_45dc95(); v_754331('검색-결과');
  const v_3ac7e7 = v_81e49f({ idStarts: 'search-clone-row-' }, 6000) || v_81e49f({ idStarts: 'search-feed-cell-' }, 3000);
  if (!v_3ac7e7) throw new Error('검색 결과에 클론이 없음'); v_eea2e0(v_3ac7e7); v_28be8c(1800); v_754331('클론피드'); v_56e16d();
});
v_c7daf6('만들기', () => { v_e4f6af(); v_f1fa68({ id: 'tab-create' }); v_754331('만들기-사진단계'); v_56e16d(); }); 
v_c7daf6('대화목록', () => { v_e4f6af(); v_f1fa68({ id: 'tab-shorts' }); v_754331('대화목록'); }); 
v_2dbdc6('알림목록', () => { v_e4f6af(); v_f1fa68({ id: 'tab-shorts' }); v_f1fa68({ id: 'notifications-bell' }, 8000); v_754331('알림목록'); v_56e16d(); });
v_c7daf6('내클론', () => { v_e4f6af(); v_f1fa68({ id: 'tab-clones' }); if (!v_81e49f({ id: 'dashboard-settings-button' }, 45000)) throw new Error('대시보드가 안 뜸'); v_754331('내클론-대시보드'); v_0f32cd(0.75, 0.25, 400); v_754331('내클론-대시보드-아래'); v_0f32cd(0.25, 0.75, 300); v_28be8c(600); });

const v_541513 = (v_1833e7, v_f2d7a9, v_68b2be) => (v_68b2be ? v_2dbdc6 : v_c7daf6)(v_1833e7, () => { v_e4f6af(); v_f1fa68({ id: 'tab-clones' }); v_81e49f({ id: 'dashboard-settings-button' }, 45000); v_eea2e0(v_dac833(v_f2d7a9, 4)); v_28be8c(1500); v_754331(v_1833e7); v_56e16d(); });
v_541513('팔로워목록', { id: 'dashboard-followers-button' });
v_541513('팔로잉목록', { id: 'dashboard-following-button' });
v_541513('내클론목록', { id: 'dashboard-clones-button' });
v_541513('선물함', { id: 'dashboard-giftbox-view-all' }); 
v_541513('선물함-Swap내역', { id: 'dashboard-swap-history' });
v_541513('Swap시트', { id: 'dashboard-swap' }); 
v_2dbdc6('클론편집', () => { 
  v_e4f6af(); v_f1fa68({ id: 'tab-clones' }); v_81e49f({ id: 'dashboard-settings-button' }, 45000);
  const v_c92005 = v_dac833({ idStarts: 'dashboard-clone-', idEnds: '-more' }, 4); v_eea2e0(v_c92005); v_28be8c(1000); v_754331('클론메뉴');
  v_f1fa68({ id: 'dashboard-clone-menu-edit' }); v_754331('클론편집'); v_56e16d();
});

v_c7daf6('설정-첫화면', () => { v_fe349f(); v_754331('설정-첫화면'); });
const v_f34488 = (v_1833e7, v_a8269d, v_c92005) => v_c7daf6(v_1833e7, () => { v_fe349f(); v_f1fa68({ id: v_a8269d }); v_754331(v_1833e7); if (v_c92005) v_c92005(); });
v_f34488('설정-계정그룹', 'settings-home-row-account', () => {
  for (const [v_d8fa8d, v_389afb] of [['프로필수정', 'settings-group-row-profile'], ['계정비활성화', 'settings-group-row-deactivate']]) v_c7daf6(v_d8fa8d, () => { v_f1fa68({ id: v_389afb }); v_754331(v_d8fa8d); v_56e16d(); v_81e49f({ id: 'settings-group-row-profile' }, 8000); });

  v_c7daf6('탈퇴-확인창', () => { v_f1fa68({ id: 'settings-group-row-delete' }); if (!v_81e49f({ id: 'delete-account-cancel' }, 8000)) throw new Error('탈퇴 확인 창이 안 뜸'); v_754331('탈퇴-확인창'); v_f1fa68({ id: 'delete-account-cancel' }); });
});
v_f34488('알림설정', 'settings-home-row-notifications', () => {

  v_c7daf6('알림설정-끔', () => { v_f1fa68({ id: 'notification-settings-pref-switch-promotions' }); v_28be8c(1200); v_754331('알림설정-혜택정보-끔'); v_f1fa68({ id: 'notification-settings-pref-switch-promotions' }); v_28be8c(1200); });
});
v_f34488('설정-얼굴그룹', 'settings-home-row-face', () => {
  for (const [v_d8fa8d, v_389afb] of [['얼굴감지-기억하는클론', 'settings-group-row-detect'], ['얼굴인식동의', 'settings-group-row-recog']]) v_c7daf6(v_d8fa8d, () => { v_f1fa68({ id: v_389afb }); v_754331(v_d8fa8d); v_56e16d(); v_81e49f({ id: 'settings-group-row-detect' }, 8000); });
});
v_f34488('설정-서비스그룹', 'settings-home-row-service', () => {
  for (const [v_d8fa8d, v_389afb] of [['차단관리', 'settings-group-row-blocked'], ['신고내역', 'settings-group-row-reports'], ['약관동의관리', 'settings-group-row-terms'], ['오픈소스라이선스', 'settings-group-row-oss']]) v_c7daf6(v_d8fa8d, () => { v_f1fa68({ id: v_389afb }); v_754331(v_d8fa8d); v_56e16d(); v_81e49f({ id: 'settings-group-row-blocked' }, 8000); });
});
v_f34488('언어설정', 'settings-home-row-app', () => {

  v_c7daf6('언어-영어', () => { v_f1fa68({ id: 'language-settings-row-en' }); v_28be8c(1500); v_754331('언어설정-영어'); v_56e16d(); v_28be8c(800); v_754331('설정-첫화면-영어'); v_f1fa68({ id: 'settings-home-row-app' }); v_f1fa68({ id: 'language-settings-row-ko' }); v_28be8c(1500); });
});

v_c7daf6('로그아웃', () => {
  v_fe349f(); v_f1fa68({ id: 'settings-home-row-logout' });
  if (!v_81e49f({ id: 'logout-confirm' }, 8000)) throw new Error('로그아웃 확인 창이 안 뜸');
  v_754331('로그아웃-확인창'); v_f1fa68({ id: 'logout-confirm' });
  if (!v_81e49f({ id: 'login-email-input' }, 30000)) throw new Error('로그아웃 후 로그인 화면이 안 뜸');
  v_754331('로그아웃-후-로그인화면');
});

const v_09db87 = {}; for (const v_8b5cd8 of v_077509) (v_09db87[v_8b5cd8.kind] ||= []).push(v_8b5cd8);
const v_8663ac = [`# 화면 검사 — ${v_ffd64c}`, '', `- 실행: ${v_67cd67} KST · 모델 ${v_37dcd4('getprop ro.product.model').trim()} · Android ${v_37dcd4('getprop ro.build.version.release').trim()} · ${v_37dcd4('wm size').trim().split('\n').pop()} · 밀도 ${v_0fc418} · 글꼴 배율 ${v_37dcd4('settings get system font_scale').trim()}`,
  `- 캡처 ${v_74e259.length}화면 · 의심 ${v_077509.length}건 · 도달 실패 ${v_5fe70a.length}건`, '- 자동 판정은 전부 "의심" 이다 — 스크린샷으로 확인할 것. 말줄임·겹침·이미지 깨짐은 자동으로 못 잡는다.', ''];
for (const v_0eb677 of ['가장자리', '잘림', '가려짐', '작은터치']) { const v_779914 = v_09db87[v_0eb677] || []; v_8663ac.push(`## ${v_0eb677}${v_0eb677 === '작은터치' ? ' — 참고' : ''} (${v_779914.length})`, '', ...(v_779914.length ? v_779914.map((v_8b5cd8) => `- ${v_8b5cd8.screen}: ${v_8b5cd8.msg}`) : ['- 없음']), ''); }
v_8663ac.splice(3, 0, `- 계정: ${v_b4542a ? `${v_b4542a.email} (${v_b4542a.how})` : '(로그인 못 함)'}`);
v_8663ac.push(`## 건너뜀 — 데이터가 있어야 보이는 화면 등 (${v_930bf2.length})`, '', ...(v_930bf2.length ? v_930bf2.map((v_ceb55a) => `- ${v_ceb55a}`) : ['- 없음']), '');
v_8663ac.push(`## 도달 실패 (${v_5fe70a.length})`, '', ...(v_5fe70a.length ? v_5fe70a.map((v_ceb55a) => `- ${v_ceb55a}`) : ['- 없음']), '');
v_9d3c52.writeFileSync(v_9fe22d.join(v_4b6b7f, 'findings.md'), v_8663ac.join('\n'));
v_3e58a1(`끝 — 캡처 ${v_74e259.length} · 의심 ${v_077509.length} · 도달 실패 ${v_5fe70a.length} → ${v_4b6b7f}`);
