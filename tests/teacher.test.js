// site/teacher.js 的老師看板測試，用假的 Classroom 與 Firestore。在 C:\AI\XKInfoSec 執行：node tests/teacher.test.js
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

let code = fs.readFileSync('site/teacher.js', 'utf8');
const marker = /await Promise\.all\(\[\s*import\(SDK \+ 'firebase-app\.js'\), import\(SDK \+ 'firebase-auth\.js'\), import\(SDK \+ 'firebase-firestore\.js'\),\s*\]\)/;
assert(marker.test(code));
code = code.replace(marker, 'await Promise.resolve(globalThis.__fakeSdk)');

const elements = {};
const el = id => (elements[id] ??= {
  id, hidden: false, innerHTML: '', textContent: '', value: '0', checked: false, disabled: false, listeners: {},
  classList: { toggle() {} }, addEventListener(type, fn) { this.listeners[type] = fn; },
});
const now = Date.now();
const docs = [
  { email: 'a@st.skps.tp.edu.tw', progress: { 'v4-media': `6,5,${now - 3600e3}`, 'v4-copy': '3,3,0', 'v5-ai1': `7,7,${now}` }, updatedAt: { toDate: () => new Date(now) } },
  { email: 'b@st.skps.tp.edu.tw', progress: {}, updatedAt: { toDate: () => new Date(now) } },
];
const sdk = [
  { initializeApp: () => ({}) },
  {
    getAuth: () => ({}),
    signInWithPopup: async () => ({ user: { email: 'Chen@skps.tp.edu.tw', emailVerified: true } }),
    GoogleAuthProvider: Object.assign(class { addScope() {} setCustomParameters() {} }, { credentialFromResult: () => ({ accessToken: 'tok' }) }),
  },
  {
    getFirestore: () => ({}),
    doc: () => 'doc', getDoc: async () => ({ exists: () => false }),
    collection: (db, name) => { assert.equal(name, 'xkinfo'); return name; },
    where: (field, op, values) => ({ field, op, values }),
    query: (coll, where) => where,
    getDocs: async where => {
      assert.equal(where.op, 'in');
      return { forEach: fn => docs.filter(d => where.values.includes(d.email)).forEach(d => fn({ data: () => d })) };
    },
  },
];
const fetches = [];
const fetchFake = async url => {
  fetches.push(url);
  const body = url.includes('/students') ? { students: [
    { profile: { name: { fullName: '王小明王小明' }, emailAddress: 'A@st.skps.tp.edu.tw' } },
    { profile: { name: { fullName: '李大華' }, emailAddress: 'b@st.skps.tp.edu.tw' } },
    { profile: { name: { fullName: '陳美' }, emailAddress: 'c@st.skps.tp.edu.tw' } },
  ] } : { courses: [{ id: 'c1', name: '五年一班', section: '資訊' }] };
  return { ok: true, status: 200, json: async () => body };
};
const context = { console, setTimeout, Promise, fetch: fetchFake, document: { getElementById: el }, __fakeSdk: sdk };
context.globalThis = context;
vm.createContext(context);
vm.runInContext(fs.readFileSync('site/worlds.js', 'utf8'), context);
vm.runInContext(code, context);

(async () => {
  elements.version.value = 'v4';
  await elements.go.listeners.click();
  const table = elements.table.innerHTML;
  assert.equal(elements.pick.hidden, false);
  assert.match(elements.stat.textContent, /學生 3 人，用學校帳號登入過探險隊的 2 人/);
  assert.match(table, /王小明</, '重複的全名只留一次');
  assert.match(table, /title="網紅世界停看聽：最佳 6 題・上次 5 題・/);
  assert.match(table, /class="level star"[^>]*>6 ★</);
  assert.match(table, />3</);
  assert.match(table, />2 \/ 8</, '主線完成');
  assert.match(table, />1 \/ 9</, '精熟');
  assert.match(table, /還沒登入過/);
  assert.match(table, /今天 /);
  // 切到第五版
  elements.version.value = 'v5';
  elements.version.listeners.change();
  assert.match(elements.table.innerHTML, />延伸 1</);
  assert.match(elements.table.innerHTML, />7 ★</);
  // 遮姓名、排序
  elements.mask.checked = true;
  elements.mask.listeners.change();
  assert.match(elements.table.innerHTML, /王○明/);
  elements.table.listeners.click({ target: { closest: () => ({ dataset: { k: '3' } }) } });
  assert.match(elements.table.innerHTML, /精熟 ▼/);
  assert.equal(fetches.length, 3);
  console.log('老師看板測試通過');
})().catch(error => { console.error(error); process.exit(1); });
