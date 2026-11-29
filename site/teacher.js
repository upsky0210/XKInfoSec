'use strict';

// 老師看學生闖關進度：用學校帳號登入 → 讀 Google Classroom 自己教的課程和學生名單 →
// 對應 Firestore xkinfo 集合裡的闖關紀錄（cloud.js 寫入）。
// 作法和溪口 3D 校園的 teacher.html 相同，共用 Firebase 專案 xikou-3d-campus 和 Classroom 的授權設定。
// 能不能讀全部紀錄由 firestore.rules 決定：老師網域、staff 名單裡的帳號可以唯讀。
(() => {
  const SDK = 'https://www.gstatic.com/firebasejs/10.12.2/';
  const CONFIG = {
    apiKey: 'AIzaSyAvdmygA7eloYU7B84OlKY2dBlSFiJRATc',
    authDomain: 'xikou-3d-campus.firebaseapp.com',
    projectId: 'xikou-3d-campus',
    appId: '1:893856603463:web:a1f0c474504696d5258062',
  };
  const SCOPES = ['classroom.courses.readonly', 'classroom.rosters.readonly', 'classroom.profile.emails']
    .map(scope => 'https://www.googleapis.com/auth/' + scope);
  const API = 'https://classroom.googleapis.com/v1/';
  const $ = id => document.getElementById(id);
  const esc = value => String(value ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  let token = '', F = null, db = null;
  let mine = [], allCourses = [], mineIds = new Set(), courses = [], rows = [];
  let sortKey = null, sortDir = 1;

  function say(text, bad = false) {
    $('msg').hidden = !text;
    $('msg').textContent = text;
    $('msg').classList.toggle('bad', bad);
  }

  async function getAll(path, key) {
    const out = [];
    let page = '';
    do {
      const url = API + path + (path.includes('?') ? '&' : '?') + 'pageSize=100' + (page ? '&pageToken=' + page : '');
      const response = await fetch(url, { headers: { Authorization: 'Bearer ' + token } });
      const json = await response.json().catch(() => ({}));
      if (response.status === 401) throw new Error('登入過期了，請重新整理頁面再登入一次');
      if (!response.ok) throw new Error(`${response.status} ${json.error?.message || ''}`.trim());
      out.push(...(json[key] || []));
      page = json.nextPageToken || '';
    } while (page);
    return out;
  }

  // 雲端存的是「最佳,上次,完成時間毫秒」
  const parseEntry = text => {
    const match = /^(\d{1,2}),(\d{1,2}),(\d{1,13})$/.exec(String(text ?? ''));
    return match ? { best: +match[1], score: +match[2], at: +match[3] } : null;
  };
  const parseProgress = progress => Object.fromEntries(Object.entries(progress || {})
    .map(([id, text]) => [id, parseEntry(text)]).filter(([, entry]) => entry));

  $('version').innerHTML = Object.values(worlds).map(world => `<option value="${world.id}">${world.label}・${world.title}</option>`).join('');

  $('go').addEventListener('click', async () => {
    $('go').disabled = true;
    say('登入中…');
    try {
      const [{ initializeApp }, A, firestoreModule] = await Promise.all([
        import(SDK + 'firebase-app.js'), import(SDK + 'firebase-auth.js'), import(SDK + 'firebase-firestore.js'),
      ]);
      const app = initializeApp(CONFIG), auth = A.getAuth(app);
      F = firestoreModule;
      db = F.getFirestore(app);
      const provider = new A.GoogleAuthProvider();
      SCOPES.forEach(scope => provider.addScope(scope));
      provider.setCustomParameters({ prompt: 'select_account' });
      let result;
      try {
        result = await A.signInWithPopup(auth, provider);
      } catch (error) {
        say(error.code === 'auth/popup-blocked' ? '瀏覽器擋住了登入視窗，請允許這個網站開啟彈出式視窗。' :
          error.code === 'auth/popup-closed-by-user' ? '' : '登入失敗：' + (error.code || error.message), true);
        return;
      }
      const email = String(result.user.email || '').toLowerCase();
      token = A.GoogleAuthProvider.credentialFromResult(result)?.accessToken || '';
      let allowed = /@skps\.tp\.edu\.tw$/.test(email) && result.user.emailVerified;
      if (!allowed && /@st\.skps\.tp\.edu\.tw$/.test(email)) {
        try { allowed = (await F.getDoc(F.doc(db, 'staff', email))).exists(); } catch { allowed = false; }
      }
      if (!allowed) {
        say('這個帳號沒有看學生進度的權限。請用老師的學校帳號（@skps.tp.edu.tw）登入。', true);
        return;
      }
      if (!token) {
        say('登入成功，但 Google 沒有給讀取 Classroom 的授權。請重新整理後再登入一次，授權畫面要按「允許」。', true);
        return;
      }
      $('who').textContent = email;
      $('go').hidden = true;
      say('讀取 Classroom 課程…');
      mine = await getAll('courses?teacherId=me&courseStates=ACTIVE', 'courses');
      // Google Workspace 管理員：不指定 teacherId 會拿到整個網域的課程
      try {
        const every = await getAll('courses?courseStates=ACTIVE', 'courses');
        const ids = new Set(mine.map(course => course.id));
        if (every.filter(course => !ids.has(course.id)).length > 3) {
          allCourses = every.sort((a, b) => (ids.has(b.id) - ids.has(a.id)) || a.name.localeCompare(b.name, 'zh-Hant'));
          mineIds = ids;
          $('all-wrap').hidden = false;
        }
      } catch { /* 不是管理員：只顯示自己的課 */ }
      if (!mine.length && !allCourses.length) {
        say('你在 Classroom 沒有「進行中、而且你是老師」的課程。');
        return;
      }
      if (!mine.length) $('all').checked = true;
      fillCourses();
      $('pick').hidden = false;
      say('');
      await loadCourse();
    } catch (error) {
      say('發生錯誤：' + error.message, true);
    } finally {
      $('go').disabled = false;
    }
  });

  function fillCourses() {
    courses = $('all').checked ? allCourses : mine;
    $('course').innerHTML = courses.map((course, i) => `<option value="${i}">${$('all').checked && mineIds.has(course.id) ? '★ ' : ''}${esc(course.name)}${course.section ? '（' + esc(course.section) + '）' : ''}</option>`).join('');
  }
  $('all').addEventListener('change', () => { fillCourses(); loadCourse(); });
  $('course').addEventListener('change', () => loadCourse());
  $('reload').addEventListener('click', () => loadCourse());
  $('version').addEventListener('change', () => { sortKey = null; render(); });
  $('mask').addEventListener('change', () => render());

  // 學生網域的帳號姓和名都填全名時，fullName 會重複一次，例如「王小明王小明」
  const cleanName = name => {
    let full = String(name?.fullName || '').trim();
    const half = full.length / 2;
    if (full.length >= 4 && Number.isInteger(half) && full.slice(0, half) === full.slice(half)) full = full.slice(0, half);
    else if (name?.givenName && name.givenName === name.familyName) full = name.givenName;
    return full;
  };
  const maskName = name => name.length <= 1 ? name : name.length === 2 ? name[0] + '○' : name[0] + '○'.repeat(name.length - 2) + name.at(-1);
  // 今天 07:12、昨天 23:40、11/05 14:20
  const fmtTime = time => {
    if (!time) return '';
    const day = date => new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
    const diff = Math.round((day(new Date()) - day(time)) / 864e5);
    const hm = time.toLocaleTimeString('zh-TW', { hour: '2-digit', minute: '2-digit', hour12: false });
    const year = time.getFullYear() !== new Date().getFullYear() ? time.getFullYear() + '/' : '';
    return (diff === 0 ? '今天 ' : diff === 1 ? '昨天 ' : `${year}${time.getMonth() + 1}/${time.getDate()} `) + hm;
  };

  async function loadCourse() {
    const course = courses[+$('course').value];
    if (!course) return;
    $('stat').textContent = '讀取名單和闖關紀錄…';
    $('table').innerHTML = '';
    try {
      const students = await getAll(`courses/${course.id}/students`, 'students');
      const emails = [...new Set(students.map(s => String(s.profile?.emailAddress || '').toLowerCase()).filter(Boolean))];
      const found = new Map();
      // Firestore 一次最多查 30 個 email
      for (let i = 0; i < emails.length; i += 30) {
        const snap = await F.getDocs(F.query(F.collection(db, 'xkinfo'), F.where('email', 'in', emails.slice(i, i + 30))));
        snap.forEach(doc => {
          const data = doc.data(), key = String(data.email || '').toLowerCase(), updated = data.updatedAt?.toDate?.() || null;
          const old = found.get(key);
          if (!old || (updated && (!old.updated || updated > old.updated))) found.set(key, { progress: parseProgress(data.progress), updated });
        });
      }
      rows = students.map((student, i) => {
        const email = String(student.profile?.emailAddress || '').toLowerCase(), record = found.get(email);
        return { i, name: cleanName(student.profile?.name) || '（沒有姓名）', has: Boolean(record), progress: record?.progress || {} };
      });
      $('stat').textContent = `學生 ${rows.length} 人，用學校帳號登入過探險隊的 ${rows.filter(row => row.has).length} 人。`;
      render();
    } catch (error) {
      $('stat').textContent = `讀取失敗：${error.message}${/permission|insufficient/i.test(error.message) ? '（Firestore 規則可能還沒更新：要把 3D 校園 repo 的 firestore.rules 貼到 Firebase 主控台發布）' : ''}`;
    }
  }

  function columns() {
    const world = worlds[$('version').value];
    const ids = world.zones.flatMap(zone => zone.levels);
    const core = ids.filter(id => !missions[id].extra && !missions[id].final);
    const last = row => Math.max(0, ...ids.map(id => row.progress[id]?.at || 0));
    return [
      { head: '#', value: row => row.i, cell: row => `<td class="n">${row.i + 1}</td>` },
      { head: '姓名', value: row => row.name, cell: row => `<td>${esc($('mask').checked ? maskName(row.name) : row.name)}</td>` },
      { head: '主線完成', value: row => core.filter(id => row.progress[id]).length, cell: (row, v) => `<td class="n">${v} / ${core.length}</td>` },
      { head: '精熟', value: row => ids.filter(id => row.progress[id]?.best >= 5).length, cell: (row, v) => `<td class="n">${v} / ${ids.length}</td>` },
      ...ids.map(id => ({
        head: missions[id].final ? '總複習' : missions[id].number,
        title: missions[id].title,
        value: row => row.progress[id]?.best ?? -1,
        cell: row => {
          const entry = row.progress[id];
          if (!entry) return '<td class="level empty">—</td>';
          const when = entry.at ? `・${new Date(entry.at).toLocaleString('zh-TW', { hour12: false })}` : '';
          return `<td class="level${entry.best >= 5 ? ' star' : ''}" title="${esc(`${missions[id].title}：最佳 ${entry.best} 題・上次 ${entry.score} 題${when}`)}">${entry.best}${entry.best >= 5 ? ' ★' : ''}</td>`;
        },
      })),
      { head: '最後完成', value: last, cell: (row, v) => `<td>${fmtTime(v ? new Date(v) : null)}</td>` },
    ];
  }

  function render() {
    const cols = columns();
    const list = [...rows];
    if (sortKey !== null && cols[sortKey]) {
      const value = cols[sortKey].value;
      list.sort((a, b) => {
        const x = value(a), y = value(b);
        return (typeof x === 'string' ? x.localeCompare(y, 'zh-Hant') : x - y) * sortDir;
      });
    }
    const head = `<thead><tr>${cols.map((col, i) => `<th scope="col" data-k="${i}"${col.title ? ` title="${esc(col.title)}"` : ''} aria-sort="${sortKey === i ? (sortDir > 0 ? 'ascending' : 'descending') : 'none'}">${esc(col.head)}${sortKey === i ? (sortDir > 0 ? ' ▲' : ' ▼') : ''}</th>`).join('')}</tr></thead>`;
    const body = list.map(row => {
      if (!row.has) return `<tr class="none">${cols[0].cell(row)}${cols[1].cell(row)}<td colspan="${cols.length - 2}">還沒登入過</td></tr>`;
      return `<tr>${cols.map(col => col.cell(row, col.value(row))).join('')}</tr>`;
    }).join('');
    $('table').innerHTML = head + `<tbody>${body}</tbody>`;
  }

  $('table').addEventListener('click', event => {
    const th = event.target.closest('th');
    if (!th) return;
    const key = +th.dataset.k;
    sortDir = sortKey === key ? -sortDir : key <= 1 ? 1 : -1;
    sortKey = key;
    render();
  });
})();
