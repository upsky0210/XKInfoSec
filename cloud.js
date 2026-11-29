'use strict';

// 學校 Google 帳號登入與雲端闖關紀錄。和溪口 3D 校園共用 Firebase 專案 xikou-3d-campus。
// - 只收學校網域：老師 skps.tp.edu.tw、學生 st.skps.tp.edu.tw。真正擋外人的是 3D 校園 repo 的
//   site/firestore.rules（xkinfo 集合），改完要貼到 Firebase 主控台發布。
// - 兩站在同一個網域（upsky0210.github.io），登入狀態共用：在一站登入或登出，另一站也一樣。
// - 不登入＝訪客：照樣可以闖關，紀錄只留在這台電腦。
// - 登入後，每關的最佳成績、上次成績和完成時間存在 Firestore xkinfo/{uid}，換電腦也接得上。
//   作答到一半的那一輪、每題選了什麼，只留在這台電腦。
// - 這台電腦的紀錄屬於誰，記在 xkinfo:owner。換人登入時先清掉前一個人的；登出時清掉自己的（已存在雲端）。
// - 用 file:// 開啟，或 Firebase 連不上（例如網路擋掉 gstatic）時，不顯示登入按鈕，網站照常用訪客身分。
(() => {
  const SDK = 'https://www.gstatic.com/firebasejs/10.12.2/';
  const CONFIG = {
    apiKey: 'AIzaSyAvdmygA7eloYU7B84OlKY2dBlSFiJRATc',
    authDomain: 'xikou-3d-campus.firebaseapp.com',
    projectId: 'xikou-3d-campus',
    appId: '1:893856603463:web:a1f0c474504696d5258062',
  };
  const DOMAINS = { 'skps.tp.edu.tw': 'teacher', 'st.skps.tp.edu.tw': 'student' };
  const OWNER = 'xkinfo:owner';
  const levels = Object.keys(missions);
  const loginButton = document.getElementById('login');
  const teacherLink = document.getElementById('teacher-link');
  const toastBox = document.getElementById('toast');

  let A = null, F = null, auth = null, db = null;
  let user = null, role = null, failed = false, justSignedIn = false;

  const store = {
    get(key) {
      try { return JSON.parse(localStorage.getItem(key)); } catch { return null; }
    },
    set(key, value) {
      try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* 空間滿了 */ }
    },
    remove(key) {
      try { localStorage.removeItem(key); } catch { /* 私密模式 */ }
    },
  };
  const resultKey = id => `xkinfo:${id}:result`;
  const draftKey = id => `xkinfo:${id}:draft`;

  // 一關的紀錄：{ best, score, at }。雲端存成字串「最佳,上次,完成時間毫秒」，例如 "6,5,1764403200000"。
  const count = value => Number.isInteger(value) && value >= 0 && value <= 99 ? value : 0;
  const localEntry = id => {
    const result = store.get(resultKey(id));
    if (!result) return null;
    const at = Number.isSafeInteger(result.at) && result.at > 0 && result.at < 1e13 ? result.at : 0;
    return { best: count(result.best), score: count(result.score), at };
  };
  const parseEntry = text => {
    const match = /^(\d{1,2}),(\d{1,2}),(\d{1,13})$/.exec(String(text ?? ''));
    return match ? { best: +match[1], score: +match[2], at: +match[3] } : null;
  };
  const formatEntry = entry => `${entry.best},${entry.score},${entry.at}`;
  // 最佳成績取高的；上次成績和完成時間取比較晚完成的那一次（一樣時留第一個）
  const merge = (a, b) => {
    if (!a || !b) return a || b;
    const newer = b.at > a.at ? b : a;
    return { best: Math.max(a.best, b.best), score: newer.score, at: newer.at };
  };

  // 同一次作答（完成時間相同）就保留這台電腦的題目明細；別台電腦的紀錄沒有明細
  function applyLocal(id, entry) {
    const old = store.get(resultKey(id));
    const oldAt = Number.isSafeInteger(old?.at) ? old.at : 0;
    if (old && oldAt === entry.at) {
      if (count(old.best) !== entry.best) store.set(resultKey(id), { ...old, best: entry.best });
      return;
    }
    store.set(resultKey(id), { score: entry.score, best: entry.best, answers: [], picks: [], at: entry.at });
  }

  function clearLocal() {
    for (const id of levels) {
      store.remove(resultKey(id));
      store.remove(draftKey(id));
    }
    store.remove(OWNER);
  }

  const refresh = () => window.dispatchEvent(new Event('xkinfo:sync'));

  let toastTimer = 0;
  function toast(text) {
    toastBox.textContent = text;
    toastBox.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toastBox.hidden = true; }, 6000);
  }

  function renderButton() {
    loginButton.hidden = false;
    if (failed) {
      loginButton.innerHTML = '<span aria-hidden="true">⚠</span><span>紀錄沒有同步</span>';
      loginButton.title = '連不上闖關紀錄資料庫，按一下再試一次';
    } else if (user) {
      loginButton.innerHTML = `<span aria-hidden="true">${role === 'teacher' ? '🧑‍🏫' : '🎒'}</span><span><span class="long">${role === 'teacher' ? '老師' : '學生'}・</span>登出</span>`;
      loginButton.title = `${user.email}，按一下登出`;
    } else {
      loginButton.innerHTML = '<span aria-hidden="true">🔑</span><span>登入</span>';
      loginButton.title = '用學校 Google 帳號登入，闖關紀錄會跟著帳號走';
    }
  }

  // 上傳：先讀雲端那份合併再寫回，兩邊一樣就不寫；同一時間只跑一次
  let queue = Promise.resolve(true);
  const upload = () => (queue = queue.then(sync, sync));
  async function sync() {
    if (!user) return true;
    const current = user, ref = F.doc(db, 'xkinfo', current.uid);
    try {
      const merged = await F.runTransaction(db, async tx => {
        const snap = await tx.get(ref);
        const cloud = snap.exists() ? snap.data().progress || {} : {};
        const next = { ...cloud };
        let changed = !snap.exists();
        for (const id of levels) {
          const entry = merge(localEntry(id), parseEntry(cloud[id]));
          if (entry && formatEntry(entry) !== cloud[id]) {
            next[id] = formatEntry(entry);
            changed = true;
          }
        }
        if (changed) tx.set(ref, { email: current.email, role, progress: next, updatedAt: F.serverTimestamp() });
        return next;
      });
      if (user !== current) return false;
      let touched = false;
      for (const id of levels) {
        const entry = parseEntry(merged[id]);
        if (!entry) continue;
        const before = localStorage.getItem(resultKey(id));
        applyLocal(id, merge(localEntry(id), entry));
        touched ||= before !== localStorage.getItem(resultKey(id));
      }
      if (touched) refresh();
      return true;
    } catch (error) {
      console.warn('闖關紀錄上傳失敗', error);
      return false;
    }
  }

  async function onUser(next) {
    failed = false;
    if (!next) {
      // 在 3D 校園登出、或登入過期：這台電腦上留著的是那個帳號的紀錄，清掉，不讓下一位同學看到
      const hadOwner = store.get(OWNER);
      user = role = null;
      teacherLink.hidden = true;
      if (hadOwner) {
        clearLocal();
        refresh();
      }
      renderButton();
      return;
    }
    const email = String(next.email || '').toLowerCase();
    const nextRole = DOMAINS[email.split('@')[1]];
    if (!nextRole || !next.emailVerified) {
      await A.signOut(auth);
      toast('請用溪口國小的學校帳號登入（@skps.tp.edu.tw 或 @st.skps.tp.edu.tw）。');
      return;
    }
    let cloud;
    try {
      const snap = await F.getDoc(F.doc(db, 'xkinfo', next.uid));
      cloud = snap.exists() ? snap.data().progress || {} : {};
    } catch (error) {
      console.warn('讀取闖關紀錄失敗', error);
      failed = true;
      renderButton();
      toast('連不上闖關紀錄資料庫，紀錄先留在這台電腦。');
      return;
    }

    const owner = store.get(OWNER);
    if (owner !== next.uid) {
      const guest = !owner && levels.some(id => store.get(resultKey(id)) || store.get(draftKey(id)));
      const keep = guest && confirm(`已用 ${next.email} 登入（和溪口 3D 校園是同一個帳號）。\n這台電腦有還沒登入時的闖關紀錄，要存進這個帳號嗎？\n\n按「確定」：存進帳號\n按「取消」：不存，這些紀錄會從這台電腦清掉`);
      if (!keep) clearLocal();
    }
    store.set(OWNER, next.uid);
    user = next;
    role = nextRole;
    for (const id of levels) {
      const entry = merge(localEntry(id), parseEntry(cloud[id]));
      if (entry) applyLocal(id, entry);
    }
    renderButton();
    refresh();
    if (justSignedIn) toast(`已登入 ${next.email}，闖關紀錄會自動存到雲端。`);
    justSignedIn = false;

    let canView = nextRole === 'teacher';
    if (!canView) {
      try { canView = (await F.getDoc(F.doc(db, 'staff', email))).exists(); } catch { /* 不在名單裡 */ }
    }
    teacherLink.hidden = !(canView && user === next);
    await upload();
  }

  async function signIn() {
    const provider = new A.GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    justSignedIn = true;
    try {
      await A.signInWithPopup(auth, provider);
    } catch (error) {
      justSignedIn = false;
      if (error.code === 'auth/popup-blocked') toast('瀏覽器擋住了登入視窗，請允許這個網站開啟彈出式視窗。');
      else if (error.code !== 'auth/popup-closed-by-user' && error.code !== 'auth/cancelled-popup-request') toast('登入失敗，請再試一次。');
    }
  }

  async function signOut() {
    if (!confirm(`要登出 ${user.email} 嗎？\n\n闖關紀錄已存在雲端，這台電腦上的會清掉。\n溪口 3D 校園也會一起登出。`)) return;
    const saved = await upload();
    if (!saved && !confirm('還有紀錄沒有上傳成功（可能是網路問題），現在登出，這些紀錄會不見。確定要登出嗎？')) return;
    clearLocal();
    await A.signOut(auth);
    refresh();
  }

  async function start() {
    if (location.protocol === 'file:') return;
    try {
      localStorage.setItem('xkinfo:probe', '1');
      localStorage.removeItem('xkinfo:probe');
    } catch {
      return;
    }
    try {
      const [{ initializeApp }, authModule, firestoreModule] = await Promise.all([
        import(SDK + 'firebase-app.js'), import(SDK + 'firebase-auth.js'), import(SDK + 'firebase-firestore.js'),
      ]);
      A = authModule;
      F = firestoreModule;
      const app = initializeApp(CONFIG);
      auth = A.getAuth(app);
      db = F.getFirestore(app);
    } catch (error) {
      console.warn('Firebase 沒有載入，先用訪客身分', error);
      return;
    }
    loginButton.addEventListener('click', () => {
      if (failed && auth.currentUser) onUser(auth.currentUser).catch(error => console.warn('登入處理失敗', error));
      else if (user) signOut();
      else signIn();
    });
    window.addEventListener('xkinfo:result', upload);
    window.addEventListener('online', upload);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) upload(); });
    A.onAuthStateChanged(auth, next => onUser(next).catch(error => console.warn('登入處理失敗', error)));
  }

  start();
})();
