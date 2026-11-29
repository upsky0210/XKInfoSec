// site/cloud.js 的登入與同步情境測試，用假的 Firebase。在 C:\AI\XKInfoSec 執行：node tests/cloud.test.js
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const worldsCode = fs.readFileSync('site/worlds.js', 'utf8');
let cloudCode = fs.readFileSync('site/cloud.js', 'utf8');
const marker = /await Promise\.all\(\[\s*import\(SDK \+ 'firebase-app\.js'\), import\(SDK \+ 'firebase-auth\.js'\), import\(SDK \+ 'firebase-firestore\.js'\),\s*\]\)/;
assert(marker.test(cloudCode), 'SDK import block not found');
cloudCode = cloudCode.replace(marker, 'await Promise.resolve(globalThis.__fakeSdk)');

const tick = () => new Promise(resolve => setTimeout(resolve, 0));
const settle = async () => { for (let i = 0; i < 20; i++) await tick(); };

function makeEnv({ local = {}, cloud = {}, user = null, confirmAnswer = true, failRead = false } = {}) {
  const storage = new Map(Object.entries(local).map(([k, v]) => [k, JSON.stringify(v)]));
  const localStorage = {
    getItem: k => (storage.has(k) ? storage.get(k) : null),
    setItem: (k, v) => storage.set(k, String(v)),
    removeItem: k => storage.delete(k),
  };
  const docs = new Map(Object.entries(cloud));
  const writes = [];
  const elements = {};
  const el = id => (elements[id] ??= { id, hidden: true, innerHTML: '', title: '', textContent: '', listeners: {}, addEventListener(type, fn) { this.listeners[type] = fn; } });
  const win = new EventTarget();
  const confirms = [];
  let authCallback = null;
  const auth = { currentUser: user };
  const sdk = [
    { initializeApp: () => ({}) },
    {
      getAuth: () => auth,
      onAuthStateChanged: (a, cb) => { authCallback = cb; setTimeout(() => cb(auth.currentUser), 0); },
      signInWithPopup: async () => { auth.currentUser = env.nextUser; authCallback(auth.currentUser); },
      signOut: async () => { auth.currentUser = null; authCallback(null); },
      GoogleAuthProvider: class { setCustomParameters() {} },
    },
    {
      getFirestore: () => ({}),
      doc: (db, coll, id) => `${coll}/${id}`,
      getDoc: async path => {
        if (failRead) throw Object.assign(new Error('denied'), { code: 'permission-denied' });
        return { exists: () => docs.has(path), data: () => structuredClone(docs.get(path)) };
      },
      runTransaction: async (db, fn) => fn({
        get: async path => ({ exists: () => docs.has(path), data: () => structuredClone(docs.get(path)) }),
        set: (path, value) => { assert.equal(value.updatedAt, 'SERVER_TIME'); docs.set(path, structuredClone(value)); writes.push(path); },
      }),
      serverTimestamp: () => 'SERVER_TIME',
    },
  ];
  const context = {
    console: { warn() {}, log: console.log, debug() {} },
    setTimeout, clearTimeout, structuredClone, Event, CustomEvent, EventTarget, Promise,
    localStorage,
    location: { protocol: 'http:' },
    document: { getElementById: el, hidden: false, addEventListener() {} },
    window: win,
    confirm: message => { confirms.push(message); return confirmAnswer; },
    __fakeSdk: sdk,
  };
  context.globalThis = context;
  vm.createContext(context);
  vm.runInContext(worldsCode, context);
  const env = { context, storage, docs, writes, elements, confirms, auth, win, syncs: 0, nextUser: null,
    get: key => JSON.parse(storage.get(key) ?? 'null') };
  win.addEventListener('xkinfo:sync', () => env.syncs++);
  vm.runInContext(cloudCode, context);
  return env;
}

const student = { uid: 'u1', email: 'kid@st.skps.tp.edu.tw', emailVerified: true };
const teacher = { uid: 't1', email: 'chen@skps.tp.edu.tw', emailVerified: true };
const result = (best, score, at, extra = {}) => ({ score, best, answers: [0, 0, 0, 0, 0, 1, 1], picks: ['a', 'b', 'c', 'd', 'e', 'f', 'g'], at, ...extra });
const ruleKey = /^v[0-9]+-[a-z0-9]+(,v[0-9]+-[a-z0-9]+)*$/;
const ruleValue = /^[0-9]{1,2},[0-9]{1,2},[0-9]{1,13}(;[0-9]{1,2},[0-9]{1,2},[0-9]{1,13})*$/;
const checkRules = progress => {
  if (!Object.keys(progress).length) return;
  assert.match(Object.keys(progress).join(','), ruleKey);
  assert.match(Object.values(progress).join(';'), ruleValue);
};

(async () => {
  // 1. 訪客有紀錄，第一次登入，選「存進帳號」
  {
    const env = makeEnv({ local: { 'xkinfo:v4-media:result': result(6, 5, 1764400000000), 'xkinfo:v4-copy:result': { score: 4, best: 4, answers: [], picks: [] } } });
    await settle();
    assert.equal(env.elements.login.hidden, false);
    assert.match(env.elements.login.innerHTML, /登入/);
    env.nextUser = student;
    await env.elements.login.listeners.click();
    await settle();
    assert.equal(env.confirms.length, 1);
    const doc = env.docs.get('xkinfo/u1');
    assert.equal(doc.email, student.email);
    assert.equal(doc.role, 'student');
    assert.deepEqual(doc.progress, { 'v4-media': '6,5,1764400000000', 'v4-copy': '4,4,0' });
    checkRules(doc.progress);
    assert.equal(env.get('xkinfo:owner'), 'u1');
    assert.deepEqual(env.get('xkinfo:v4-media:result').picks.length, 7, '保留這台電腦的明細');
    assert.match(env.elements.login.innerHTML, /學生・<\/span>登出/);
    assert.equal(env.elements['teacher-link'].hidden, true);
    console.log('✓ 1 訪客紀錄存進新帳號');
  }
  // 2. 訪客有紀錄，選「不存」→ 清掉，雲端建立空的紀錄
  {
    const env = makeEnv({ local: { 'xkinfo:v4-media:result': result(6, 5, 1764400000000), 'xkinfo:v4-ar:draft': { index: 2 } }, confirmAnswer: false, user: student });
    await settle();
    assert.equal(env.get('xkinfo:v4-media:result'), null);
    assert.equal(env.get('xkinfo:v4-ar:draft'), null);
    assert.deepEqual(env.docs.get('xkinfo/u1').progress, {});
    assert.equal(env.get('xkinfo:owner'), 'u1');
    console.log('✓ 2 不存訪客紀錄');
  }
  // 3. 同一個帳號，兩台電腦的紀錄合併
  {
    const env = makeEnv({
      user: student,
      local: {
        'xkinfo:owner': 'u1',
        'xkinfo:v4-media:result': result(5, 5, 1764400000000),
        'xkinfo:v4-copy:result': result(7, 3, 1764500000000),
        'xkinfo:v4-ar:draft': { index: 3 },
      },
      cloud: { 'xkinfo/u1': { email: student.email, role: 'student', progress: { 'v4-media': '6,2,1764600000000', 'v4-copy': '4,4,1764300000000', 'v5-ai1': '7,7,1764000000000', 'v9-old': '3,3,0' } } },
    });
    await settle();
    assert.equal(env.confirms.length, 0);
    const p = env.docs.get('xkinfo/u1').progress;
    assert.equal(p['v4-media'], '6,2,1764600000000');
    assert.equal(p['v4-copy'], '7,3,1764500000000');
    assert.equal(p['v5-ai1'], '7,7,1764000000000');
    assert.equal(p['v9-old'], '3,3,0', '不認得的關卡留著');
    checkRules(p);
    assert.deepEqual(env.get('xkinfo:v4-media:result'), { score: 2, best: 6, answers: [], picks: [], at: 1764600000000 });
    assert.equal(env.get('xkinfo:v4-copy:result').picks.length, 7, '這台的那一次保留明細');
    assert.deepEqual(env.get('xkinfo:v5-ai1:result').picks, []);
    assert.deepEqual(env.get('xkinfo:v4-ar:draft'), { index: 3 }, '自己的作答中那一輪保留');
    assert(env.syncs >= 1);
    console.log('✓ 3 兩台電腦合併');
  }
  // 4. 這台電腦是別人的紀錄 → 不問，直接清掉
  {
    const env = makeEnv({ user: student, local: { 'xkinfo:owner': 'someone', 'xkinfo:v4-media:result': result(7, 7, 1764400000000), 'xkinfo:v4-ar:draft': { index: 1 } } });
    await settle();
    assert.equal(env.confirms.length, 0);
    assert.equal(env.get('xkinfo:v4-media:result'), null);
    assert.equal(env.get('xkinfo:v4-ar:draft'), null);
    assert.deepEqual(env.docs.get('xkinfo/u1').progress, {});
    console.log('✓ 4 換人登入清掉前一位的紀錄');
  }
  // 5. 登入中完成一關 → 上傳
  {
    const env = makeEnv({ user: student, local: { 'xkinfo:owner': 'u1' } });
    await settle();
    env.storage.set('xkinfo:v5-copy:result', JSON.stringify(result(5, 5, 1764700000000)));
    env.win.dispatchEvent(new Event('xkinfo:result'));
    await settle();
    assert.equal(env.docs.get('xkinfo/u1').progress['v5-copy'], '5,5,1764700000000');
    const writes = env.writes.length;
    env.win.dispatchEvent(new Event('online'));
    await settle();
    assert.equal(env.writes.length, writes, '沒有變動就不寫');
    console.log('✓ 5 完成一關就上傳');
  }
  // 6. 登出 → 清掉這台電腦
  {
    const env = makeEnv({ user: student, local: { 'xkinfo:owner': 'u1', 'xkinfo:v4-media:result': result(6, 6, 1764400000000) } });
    await settle();
    const syncs = env.syncs;
    await env.elements.login.listeners.click();
    await settle();
    assert.equal(env.confirms.length, 1);
    assert.equal(env.get('xkinfo:v4-media:result'), null);
    assert.equal(env.get('xkinfo:owner'), null);
    assert.equal(env.docs.get('xkinfo/u1').progress['v4-media'], '6,6,1764400000000');
    assert.match(env.elements.login.innerHTML, /登入/);
    assert(env.syncs > syncs);
    console.log('✓ 6 登出清掉這台電腦');
  }
  // 7. 在 3D 校園登出了（這台電腦還記著帳號）→ 打開時清掉
  {
    const env = makeEnv({ local: { 'xkinfo:owner': 'u1', 'xkinfo:v4-media:result': result(6, 6, 1764400000000) } });
    await settle();
    assert.equal(env.get('xkinfo:v4-media:result'), null);
    assert.equal(env.get('xkinfo:owner'), null);
    console.log('✓ 7 別站登出後清掉');
  }
  // 8. 規則還沒發布（讀不到）→ 顯示沒同步、紀錄留著、不登出
  {
    const env = makeEnv({ user: student, failRead: true, local: { 'xkinfo:v4-media:result': result(6, 6, 1764400000000) } });
    await settle();
    assert.match(env.elements.login.innerHTML, /紀錄沒有同步/);
    assert.equal(env.get('xkinfo:v4-media:result').best, 6);
    assert.equal(env.auth.currentUser, student);
    console.log('✓ 8 資料庫讀不到時保留紀錄');
  }
  // 9. 非學校帳號 → 登出；老師帳號 → 顯示學生進度連結
  {
    const env = makeEnv({ user: { uid: 'x', email: 'someone@gmail.com', emailVerified: true } });
    await settle();
    assert.equal(env.auth.currentUser, null);
    assert.equal(env.docs.size, 0);
    const env2 = makeEnv({ user: teacher });
    await settle();
    assert.equal(env2.elements['teacher-link'].hidden, false);
    assert.equal(env2.docs.get('xkinfo/t1').role, 'teacher');
    assert.match(env2.elements.login.innerHTML, /老師・<\/span>登出/);
    console.log('✓ 9 帳號網域與老師連結');
  }
  console.log('全部通過');
})().catch(error => { console.error(error); process.exit(1); });
