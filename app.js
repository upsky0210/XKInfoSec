'use strict';

const main = document.getElementById('main');
const companionButton = document.getElementById('choose-companion');
const dialog = document.getElementById('companion-dialog');
const characterList = document.getElementById('character-list');
const memory = new Map();
const letters = 'ABCD';
const pins = {
  v4: [[21, 67], [35, 34], [54, 59], [69, 69], [80, 35]],
  v5: [[17, 69], [34, 57], [55, 69], [79, 73], [22, 41], [67, 47]],
};

function read(key, fallback) {
  if (memory.has(key)) return memory.get(key);
  try {
    return JSON.parse(localStorage.getItem('xkinfo:' + key)) ?? fallback;
  } catch {
    return fallback;
  }
}

function write(key, value) {
  try {
    localStorage.setItem('xkinfo:' + key, JSON.stringify(value));
    memory.delete(key);
  } catch {
    memory.set(key, value);
  }
}

function companionId() {
  const id = read('companion', 'penguin');
  return Object.hasOwn(companions, id) ? id : 'penguin';
}

function avatar(id = companionId()) {
  return `<img class="avatar" alt="" width="30" height="30" src="assets/${id}.webp">`;
}

function updateCompanion() {
  companionButton.innerHTML = `${avatar()}<span class="companion-name">夥伴・${companions[companionId()].name}</span><span aria-hidden="true">⌄</span>`;
  characterList.innerHTML = Object.entries(companions).map(([id, character]) => `
    <button type="button" class="character" data-character="${id}" aria-pressed="${id === companionId()}">
      <img src="assets/${id}.webp" alt="" width="118" height="118"><strong>${character.name}</strong><small>${character.role}</small>
    </button>`).join('');
}

function currentRoute() {
  const [version, id, screen] = location.hash.slice(1).split('/');
  return { world: Object.hasOwn(worlds, version) ? worlds[version] : null, id, screen };
}

const path = (world, id = '', screen = '') => '#' + [world.id, id, screen].filter(Boolean).join('/');
const allLevels = world => world.zones.flatMap(zone => zone.levels);
const coreLevels = world => allLevels(world).filter(id => !missions[id].extra && !missions[id].final);
const record = id => read(id + ':result', null);
const ready = world => coreLevels(world).every(id => record(id));
const countDone = world => coreLevels(world).filter(id => record(id)).length;
const back = (href, label) => `<a class="back" href="${href}">← ${label}</a>`;
const external = (url, label, style = '') => `<a class="${style}" href="${url}" target="_blank" rel="noopener noreferrer">${label} <span aria-hidden="true">↗</span><span class="sr-only">（另開分頁）</span></a>`;

function home() {
  return `
    <section class="hero" aria-labelledby="hero-title">
      <div class="hero-copy">
        <p class="eyebrow"><span aria-hidden="true">✦</span> 國小資訊素養與倫理</p>
        <h1 id="hero-title">溪口<br><span>數位探險隊</span></h1>
        <p>和企鵝、長頸鹿一起出發。看懂網路訊息、保護自己，在數位世界做出好選擇。</p>
        <button type="button" class="button" data-action="choose-world">選擇探險地圖 <span aria-hidden="true">↓</span></button>
      </div>
      <div class="hero-art"><img src="assets/expedition.webp" alt="紙雕企鵝拿著地圖，紙雕長頸鹿在燈塔與太空觀測站之間揮手" width="1260" height="840"></div>
    </section>
    <section class="selection" id="versions" aria-labelledby="versions-title">
      <div class="section-heading"><h2 id="versions-title" tabindex="-1">選擇教材版本</h2></div>
      <div class="world-grid">${Object.values(worlds).map(world => `
        <a class="world-card" href="${path(world)}" data-world="${world.id}">
          <div class="world-copy">
            <span class="pill">${world.label}</span>
            <h3>${world.title}</h3>
            <p>${world.id === 'v4' ? '查證訊息、守護個資' : '探索 AI、辨識網路風險'}</p>
            <span class="world-cta">進入地圖 <i aria-hidden="true">→</i></span>
          </div>
          <img src="assets/${world.image}.webp" alt="" width="1120" height="720">
        </a>`).join('')}
      </div>
    </section>`;
}

function map(world) {
  const total = coreLevels(world).length;
  const mastered = world.zones.map(zone => zone.levels.every(id => record(id)?.best >= 5));
  const badges = mastered.filter(Boolean).length;
  return `
    <article class="inner" data-world="${world.id}">
      ${back('#home', '教材版本')}
      <section class="map-hero" data-world="${world.id}">
        <div class="map-title">
          <span class="pill">${world.label}</span><h1>${world.title}</h1>
          <p>${world.intro}</p>
          <div class="companion-line">${avatar()}<span>${companions[companionId()].message}</span></div>
        </div>
        <div class="map-image">
          <img src="assets/${world.image}.webp" alt="" width="1120" height="720">
          <nav class="map-pins" aria-label="地圖站點">
            ${world.zones.map((zone, index) => `<a class="pin ${mastered[index] ? 'earned' : ''}" href="${path(world, 'zone-' + (index + 1))}" style="left:${pins[world.id][index][0]}%;top:${pins[world.id][index][1]}%" aria-label="${index + 1} ${zone.name}${mastered[index] ? '，已取得徽章' : ''}">${mastered[index] ? '★' : index + 1}</a>`).join('')}
          </nav>
        </div>
      </section>
      <details class="guide panel">
        <summary>${world.id === 'v4' ? '港口新手導覽' : '探險指南'}</summary>
        <p>點地圖站點或下方關卡出發。每關每次隨機抽出 7 題，再挑戰時題目會不太一樣，卡住時可以請長頸鹿提示。首次作答正確 5 題就能精熟該關，一區的關卡全精熟即可獲得徽章。完成全部主線就能開啟總複習。用學校 Google 帳號登入，換電腦也能接著闖關；沒登入時，紀錄只留在這台電腦。</p>
        ${world.id === 'v4' ? external('https://techpro.tp.edu.tw/techpro-server/repository/static/' + ['資訊素養-第四版-國小', '導論.pdf'].map(encodeURIComponent).join('/'), '閱讀官方導論') : ''}
      </details>
      <section class="selection" aria-labelledby="stations-title">
        <div class="section-heading">
          <h2 id="stations-title">探索關卡</h2>
          <p class="progress-text">主線 ${countDone(world)} / ${total}　・　徽章 ${badges} / ${world.zones.length}</p>
        </div>
        <div class="zones">${world.zones.map((zone, index) => `
          <section class="zone" id="zone-${index + 1}" tabindex="-1" aria-labelledby="zone-title-${index + 1}">
            <div class="zone-head"><span class="landmark" aria-hidden="true">${zone.symbol}</span>
              <div><h3 id="zone-title-${index + 1}">${index + 1}. ${zone.name}</h3><p>${zone.topic}</p></div>
              ${mastered[index] ? '<span class="earned-label" title="已取得徽章" aria-label="已取得徽章">★</span>' : ''}
            </div>
            ${zone.levels.map(id => missionLink(world, id)).join('')}
          </section>`).join('')}</div>
      </section>
    </article>`;
}

function missionLink(world, id) {
  const mission = missions[id];
  if (mission.final && !ready(world)) return `<div class="locked"><span><strong>${mission.title}</strong><small>完成全部主線後開放</small></span><span aria-hidden="true">🔒</span></div>`;
  const best = record(id)?.best;
  return `<a class="mission-link" href="${path(world, id)}">
    <span><strong>${mission.title}</strong>${mission.number ? `<small>${mission.number}</small>` : ''}</span>
    <span class="state">${best >= 5 ? '★ 精熟' : best !== undefined ? '✓ 完成' : '→'}</span>
  </a>`;
}

function lessonIntro(world, id) {
  const mission = missions[id];
  const draft = read(id + ':draft', null);
  const best = record(id)?.best;
  return `
    <article class="inner narrow" data-world="${world.id}">
      ${back(path(world), world.title)}
      <section class="panel mission-panel">
        <span class="pill">${world.label}・${mission.final ? '總複習' : mission.extra ? mission.number : '關卡 ' + mission.number}</span>
        <h1>${mission.title}</h1>
        <p>${mission.objective}</p>
        <p class="companion-line">${avatar('penguin')} 企鵝領航員：這關有 ${bankSize(id)} 道題目，每次挑戰隨機抽出 7 題，準備好就出發！</p>
        ${best !== undefined ? `<p class="notice">最佳成績 ${best} / 7 ${best >= 5 ? '・★ 精熟' : ''}</p>` : ''}
        <div class="actions">
          <a class="button" href="${path(world, id, 'quiz')}">${draft ? '繼續挑戰' : best !== undefined ? '再挑戰一次' : '開始挑戰'} →</a>
          ${mission.video ? external(mission.video, '▶ 觀看官方影片', 'secondary') : ''}
          ${mission.pdf ? external(mission.pdf, '閱讀官方教材', 'secondary') : ''}
          ${best !== undefined ? `<a class="secondary" href="${path(world, id, 'results')}">上次作答</a>` : ''}
        </div>
      </section>
    </article>`;
}

function shuffle(items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// 每輪抽題：觀念練習 5 題在前，情境應用 2 題在後。
const roundPlan = { concept: 5, scenario: 2 };
const bankSize = id => questionBank[id].concept.length + questionBank[id].scenario.length;
const findRow = (id, stem) => [...questionBank[id].concept, ...questionBank[id].scenario].find(row => row[0] === stem);
const drawPicks = (id, pick = rows => shuffle(rows)) =>
  Object.entries(roundPlan).flatMap(([group, count]) => pick(questionBank[id][group]).slice(0, count).map(row => row[0]));

// 舊版存檔只記題序，當時每關固定是每組最前面的 5＋2 題。
for (const id of Object.keys(questionBank)) {
  for (const key of [id + ':draft', id + ':result']) {
    const saved = read(key, null);
    if (saved && !saved.picks) write(key, { ...saved, picks: drawPicks(id, rows => rows) });
  }
}

function attempt(id) {
  const saved = read(id + ':draft', null);
  if (saved?.picks?.every(stem => findRow(id, stem))) return saved;
  const picks = drawPicks(id);
  const draft = { index: 0, answers: [], hint: false, picks, order: picks.map(() => shuffle([0, 1, 2, 3])) };
  write(id + ':draft', draft);
  return draft;
}

function material(id, page) {
  const [source, pageNumber] = Array.isArray(page) ? page : [id, page];
  const lesson = missions[source];
  return external(lesson.pdf + '#page=' + pageNumber, `教材｜${lesson.title}・PDF 第 ${pageNumber} 頁`);
}

function quiz(world, id) {
  const draft = attempt(id);
  const total = draft.picks.length;
  const row = findRow(id, draft.picks[draft.index]);
  const [stem, correct, distractors, hint, explanation, page] = row;
  const choices = [correct, ...distractors];
  const picked = draft.answers[draft.index];
  const answered = picked !== undefined;
  return `
    <article class="inner narrow" data-world="${world.id}">
      ${back(path(world, id), '關卡首頁')}
      <section class="panel quiz">
        <span class="pill">${missions[id].title}</span>
        <div class="question-top"><span>第 ${draft.index + 1} / ${total} 題</span><span>${questionBank[id].scenario.includes(row) ? '情境應用' : '觀念練習'}</span></div>
        <progress value="${draft.index + Number(answered)}" max="${total}" aria-label="已作答題數"></progress>
        <h1 tabindex="-1">${stem}</h1>
        <div class="options">${draft.order[draft.index].map((choice, i) => `
          <button class="option ${answered && choice === 0 ? 'right' : answered && choice === picked ? 'wrong' : ''}" data-choice="${choice}" type="button" ${answered ? 'disabled' : ''}>
            <strong aria-hidden="true">${letters[i]}</strong><span>${choices[choice]}</span>
            ${answered && choice === 0 ? '<span class="answer-icon" aria-label="正確答案">✓</span>' : answered && choice === picked ? '<span class="answer-icon" aria-label="你的答案">×</span>' : ''}
          </button>`).join('')}</div>
        ${draft.hint && !answered ? `<p class="hint" role="status">${avatar('giraffe')} <strong>長頸鹿提示：</strong>${hint}</p>` : ''}
        ${answered ? `<div class="feedback" aria-live="polite" tabindex="-1"><strong>${picked === 0 ? '答對了！' : '一起看看正確的做法'}</strong><p>${explanation}</p>${material(id, page)}</div>` : ''}
        <div class="quiz-actions">
          ${answered ? `<button type="button" class="button" data-action="next">${draft.index === total - 1 ? '查看結果' : '下一題'} →</button>` :
            `<button type="button" class="secondary" data-action="hint" aria-expanded="${draft.hint}">${draft.hint ? '收起提示' : '給我提示'}</button>`}
        </div>
      </section>
    </article>`;
}

function results(world, id) {
  const result = record(id);
  if (!result) return lessonIntro(world, id);
  const missed = result.picks.map((stem, i) => {
    const row = findRow(id, stem);
    if (!row || result.answers[i] === 0) return '';
    const [, correct, , , explanation, page] = row;
    return `<details><summary>${i + 1}. ${stem}</summary><p><strong>正解：</strong>${correct}</p><p>${explanation}</p>${material(id, page)}</details>`;
  }).join('');
  return `
    <article class="inner narrow" data-world="${world.id}">
      ${back(path(world), world.title)}
      <section class="panel results">
        <span class="pill">${missions[id].title}</span>
        <h1>${result.score >= 5 ? '恭喜精熟！' : '任務完成！'}</h1>
        <p class="score">${result.score} / ${result.picks.length || 7}</p>
        <p class="muted">本次答對 ${result.score} 題，最佳成績 ${result.best} 題。${result.picks.length ? '' : '這次是在別台電腦作答的，題目明細只留在那台電腦。'}</p>
        <div class="actions">
          <a class="button" href="${path(world)}">回到地圖 →</a>
          <a class="secondary" href="${path(world, id, 'quiz')}">再次挑戰</a>
        </div>
        ${missed ? `<section class="review"><h2>複習答錯的題目</h2>${missed}</section>` : ''}
      </section>
    </article>`;
}

function render(focus = null) {
  const { world, id, screen } = currentRoute();
  updateCompanion();
  if (!world) {
    main.innerHTML = home();
  } else if (!allLevels(world).includes(id) || (missions[id].final && !ready(world))) {
    main.innerHTML = map(world);
  } else {
    main.innerHTML = screen === 'quiz' ? quiz(world, id) :
      screen === 'results' ? results(world, id) : lessonIntro(world, id);
  }
  if (focus === 'route') {
    const zone = world && /^zone-[1-6]$/.test(id || '') ? document.getElementById(id) : null;
    if (zone) {
      zone.focus({ preventScroll: true });
      zone.scrollIntoView({ block: 'nearest' });
    } else {
      window.scrollTo(0, 0);
      main.focus({ preventScroll: true });
    }
  } else if (focus) {
    main.querySelector(focus)?.focus();
  }
}

document.querySelector('.skip').addEventListener('click', event => {
  event.preventDefault();
  main.focus();
});
companionButton.addEventListener('click', () => dialog.showModal());
characterList.addEventListener('click', event => {
  const button = event.target.closest('[data-character]');
  if (!button) return;
  write('companion', button.dataset.character);
  dialog.close();
  render();
  companionButton.focus();
});
main.addEventListener('click', event => {
  const action = event.target.closest('[data-action]')?.dataset.action;
  if (action === 'choose-world') {
    document.getElementById('versions-title').focus({ preventScroll: true });
    document.getElementById('versions').scrollIntoView();
    return;
  }
  const button = event.target.closest('[data-choice]');
  if (!button && action !== 'hint' && action !== 'next') return;

  const { world, id } = currentRoute();
  const draft = attempt(id);
  const picked = draft.answers[draft.index];
  if (button && picked === undefined) {
    draft.answers[draft.index] = Number(button.dataset.choice);
    write(id + ':draft', draft);
    render('.feedback');
  } else if (action === 'hint' && picked === undefined) {
    draft.hint = !draft.hint;
    write(id + ':draft', draft);
    render('[data-action="hint"]');
  } else if (action === 'next' && picked !== undefined) {
    if (draft.index === draft.picks.length - 1) {
      const score = draft.answers.filter(answer => answer === 0).length;
      write(id + ':result', { score, best: Math.max(record(id)?.best ?? 0, score), answers: draft.answers, picks: draft.picks, at: Date.now() });
      write(id + ':draft', null);
      window.dispatchEvent(new CustomEvent('xkinfo:result', { detail: { id } }));
      location.hash = path(world, id, 'results');
    } else {
      draft.index++;
      draft.hint = false;
      write(id + ':draft', draft);
      render('.quiz h1');
    }
  }
});
window.addEventListener('hashchange', () => render('route'));
// cloud.js 登入、登出或合併了別台電腦的紀錄後，重畫目前的畫面
window.addEventListener('xkinfo:sync', () => render());
render(location.hash ? 'route' : null);
