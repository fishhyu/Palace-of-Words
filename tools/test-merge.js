/* ============================================================
 * 云同步合并规则单元测试   运行: node tools/test-merge.js
 * 用 Node vm + 内存 localStorage 模拟浏览器环境,不需要网络
 * ============================================================ */
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const root = path.join(__dirname, '..');

const mem = {};
const localStorage = {
  getItem: k => (k in mem ? mem[k] : null),
  setItem: (k, v) => { mem[k] = String(v); },
  removeItem: k => { delete mem[k]; }
};
const ctx = { console: console, localStorage: localStorage };
vm.createContext(ctx);
ctx.window = ctx; // 让 window.VOCAB 等挂在全局对象上

vm.runInContext(fs.readFileSync(path.join(root, 'js/data.js'), 'utf8'), ctx, { filename: 'data.js' });
vm.runInContext(
  'VOCAB.register({stories:[], words:[' +
  '{id:"a", w:"a", mean:"甲"}, {id:"b", w:"b", mean:"乙"}, ' +
  '{id:"c", w:"c", mean:"丙"}, {id:"d", w:"d", mean:"丁"}]});', ctx);
vm.runInContext(fs.readFileSync(path.join(root, 'js/store.js'), 'utf8'), ctx, { filename: 'store.js' });

const Store = ctx.window.Store;
Store.init();

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass++; console.log('  PASS  ' + name); }
  else { fail++; console.log('  FAIL  ' + name + (extra ? ' -> ' + extra : '')); }
}
const T = () => Store.today();

/* 1. rate 写入时间戳 */
Store.rate('a', 'ok', true);
ok('rate 写入同步时间戳 t', typeof Store.prog('a').t === 'number' && Store.prog('a').t > 0);
ok('rate 认识 → L=1', Store.prog('a').L === 1);

/* 2. 快照是深拷贝 */
const snap = Store.getSyncPayload();
snap.words.a.L = 99;
ok('getSyncPayload 返回深拷贝', Store.prog('a').L === 1);

/* 3. 远端独有的词合并进来 + read 并集 */
const now = Date.now();
let r = Store.mergeRemote({
  words: { b: { L: 2, due: T() + 2, seen: 3, ok: 2, laps: 0, first: T() - 5, t: now - 1000 } },
  meta: { read: { alice: 1 }, history: {}, streak: { count: 0, lastDay: 0 }, daily: { day: T(), newCount: 0, reviewCount: 0 } }
});
ok('远端独有的词合并进来', !!Store.prog('b') && Store.prog('b').L === 2 && r.changed === true);
ok('远端 read 并集', Store.meta.read.alice === 1);
ok('本地独有的词标记 dirty(需回推)', r.dirty === true);

/* 4. 远端 t 更晚 → 远端胜 */
r = Store.mergeRemote({
  words: { a: { L: 4, due: T() + 4, seen: 5, ok: 4, laps: 0, first: T() - 3, t: now + 5000 } },
  meta: { read: { alice: 1 }, history: {}, streak: { count: 0, lastDay: 0 }, daily: { day: T(), newCount: 0, reviewCount: 0 } }
});
ok('远端 t 更晚 → 远端胜', Store.prog('a').L === 4 && r.changed === true);

/* 5. 远端 t 更早 → 本地胜(保留并标记 dirty) */
const before = JSON.stringify(Store.prog('a'));
r = Store.mergeRemote({
  words: { a: { L: 0, due: T(), seen: 1, ok: 0, laps: 0, first: T() - 3, t: 1 } },
  meta: { read: { alice: 1 }, history: {}, streak: { count: 0, lastDay: 0 }, daily: { day: T(), newCount: 0, reviewCount: 0 } }
});
ok('远端 t 更早 → 本地保留', JSON.stringify(Store.prog('a')) === before && r.changed === false && r.dirty === true);

/* 6. 相同快照 → 不改变也不回推 */
r = Store.mergeRemote(Store.getSyncPayload());
ok('相同快照 → changed=false, dirty=false', r.changed === false && r.dirty === false, JSON.stringify(r));

/* 7. history 同一天取 total 大者 */
Store.mergeRemote({
  words: {}, meta: { read: { alice: 1 }, history: (function () { const h = {}; h[Store.todayStr()] = { new: 9, rev: 9, ok: 9, total: 99 }; return h; })(),
  streak: { count: 0, lastDay: 0 }, daily: { day: T(), newCount: 0, reviewCount: 0 } }
});
ok('history 同日取 total 大者', Store.meta.history[Store.todayStr()].total === 99);

/* 8. streak 同一天取 count 大者 */
Store.mergeRemote({
  words: {}, meta: { read: { alice: 1 }, history: {}, streak: { count: 7, lastDay: T() }, daily: { day: T(), newCount: 0, reviewCount: 0 } }
});
ok('streak 同日取 count 大者', Store.meta.streak.count === 7 && Store.meta.streak.lastDay === T());

/* 9. streak 较晚的 lastDay 胜 */
Store.mergeRemote({
  words: {}, meta: { read: { alice: 1 }, history: {}, streak: { count: 8, lastDay: T() + 1 }, daily: { day: T(), newCount: 0, reviewCount: 0 } }
});
ok('streak 较晚的 lastDay 胜', Store.meta.streak.count === 8 && Store.meta.streak.lastDay === T() + 1);

/* 10. daily 同一天取较大计数 */
Store.mergeRemote({
  words: {}, meta: { read: { alice: 1 }, history: {}, streak: { count: 8, lastDay: T() + 1 }, daily: { day: T(), newCount: 5, reviewCount: 3 } }
});
ok('daily 同日取较大计数', Store.meta.daily.newCount === 5 && Store.meta.daily.reviewCount === 3);

/* 11. 有 t 的本地记录胜过无 t 的远端 */
Store.rate('c', 'ok', true);
Store.mergeRemote({
  words: { c: { L: 3, due: T() + 4, seen: 9, ok: 8, laps: 0, first: T() - 9 } }, // 无 t(视为 0)
  meta: { read: { alice: 1 }, history: {}, streak: { count: 8, lastDay: T() + 1 }, daily: { day: T(), newCount: 5, reviewCount: 3 } }
});
ok('有 t 的本地记录胜过无 t 的远端', Store.prog('c').L === 1);

/* 12. enroll 也带 t */
Store.enroll('d');
ok('enroll 写入时间戳 t', typeof Store.prog('d').t === 'number' && Store.prog('d').t > 0);

/* 13. 远端非法数据不会破坏本地 */
const beforeAll = JSON.stringify(Store.getSyncPayload());
r = Store.mergeRemote(null);
r = Store.mergeRemote({ foo: 1 });
ok('非法远端数据被忽略', JSON.stringify(Store.getSyncPayload()) === beforeAll && !r.changed);

/* 14. 导出/导入备份往返 */
Store.setSetting('newPerDay', 15);
const backup = Store.exportAll();
Store.resetAll();
ok('reset 后设置回到默认', Store.settings.newPerDay === 10 && Object.keys(Store.allProg()).length === 0);
ok('导入备份成功', Store.importAll(JSON.parse(backup)) === true);
ok('导入后进度与设置恢复', Object.keys(Store.allProg()).length > 0 && Store.settings.newPerDay === 15);

console.log('─────────────────────────────');
console.log('合并规则单测: ' + pass + ' 通过, ' + fail + ' 失败');
process.exit(fail ? 1 : 0);
