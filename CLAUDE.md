# 溪口數位探險隊出題交接手冊

這是溪口國小《資訊素養與倫理》的闖關網站。請依老師指定的版本、單元與題數，使用本機國小教材自編或複核題目。用臺灣繁體中文，讓國小學生能讀懂題幹、判斷選項，並從解析知道下一次可以怎麼做。

## 工作位置與目前進度

- 工作區是 `C:\AI\XKInfoSec`。`C:\AI\web-test` 是溪口練功王國的唯讀參考專案。兩站有各自的題庫格式與部署分支。
- 現行網站有 **19 關、266 題**，每關 14 題，每次挑戰隨機抽 7 題。第四版是漁村群島，8 個主線關和 1 個總複習。第五版是未來城市，7 個主線關、2 個元宇宙延伸關和 1 個總複習。
- 每關的題目都分兩批。前 7 題是原有題目（codex 出題），後 7 題是 2026-11 依教材新增的題目，在題庫中以「2026-11 新增」註解分隔。新題的抽驗清單在本機 `drafts/v4-抽驗清單.md`、`drafts/v5-抽驗清單.md`。
- 網站採純 HTML、CSS、JavaScript。題目直接維護在 `site/questions.js`，無須組裝或打包。章節、關卡 ID、官方影片與教材連結在 `site/worlds.js`。抽題、答題、計分和本機存檔在 `site/app.js`。學校帳號登入與雲端紀錄在 `site/cloud.js`，老師看板是 `site/teacher.html`（程式在 `site/teacher.js`），說明見下方「登入與雲端紀錄」。
- 老師已選定**紙雕版角色與地圖，搭配現在的配色**。出題工作主要修改 `site/questions.js`。新增關卡或修正教材對照時，才一起調整 `site/worlds.js`。
- 現行網站和題庫結構已完成瀏覽器驗證。後續出題仍需逐題對讀教材，並由老師抽查正解、用語與難度。

[公開網站](https://upsky0210.github.io/XKInfoSec/) · [獨立 GitHub 專案](https://github.com/upsky0210/XKInfoSec)

## 找到正確教材

原始 PDF 放在 `source/第四版/` 與 `source/第五版/`。以 `site/worlds.js` 中各關 `lesson(...)` 的第 4 個參數找本機檔名。教材只作為本機出題與複核的依據，保留 `source/` 的 Git 忽略設定。

| 版本 | 關卡 ID | 對應教材 |
| --- | --- | --- |
| 第四版 1-1／1-2 | `v4-media`、`v4-copy` | 網紅世界停看聽、網路世界易侵權 |
| 第四版 2-1／2-2 | `v4-ar`、`v4-aiot` | 虛擬體驗新時代、AIoT 新世代 |
| 第四版 3-1／3-2 | `v4-data`、`v4-id` | 個資安全你我他、數位身分大祕寶 |
| 第四版 4-1／4-2 | `v4-bully`、`v4-play` | 網路人際零霸凌、網路手遊勿沉迷 |
| 第五版 01／02 | `v5-ai1`、`v5-ai2` | AI 未來新世界，上、下集 |
| 第五版 03／04 | `v5-net1`、`v5-net2` | 網路犯罪大挑戰，上、下集 |
| 第五版 05／06 | `v5-vr1`、`v5-vr2` | 虛擬世界任遨遊，上、下集 |
| 第五版 07 | `v5-copy` | 數位智財創用趣 |
| 第五版延伸 | `v5-meta1`、`v5-meta2` | 新興科技元宇宙、數位世界新秩序 |
| 全版總複習 | `v4-final`、`v5-final` | 分別引用第四版、第五版的原單元 |

- 第五版官網用「網路犯罪大挑戰」，本機 PDF 檔名寫「網路世界大挑戰」。兩者對照同一組上下集。
- 第五版《虛擬世界任遨遊》的上集檔名以 `07` 開頭，下集以 `06` 開頭。以封面和官網確認集數。
- 第五版檔案中有掃描型 PDF，文字抽取可能是空的。遇到這種情況，直接開啟教材頁，或用本機的 PDF 轉圖工具與 OCR 輔助，再對原頁確認。請以教材實際內容標頁碼。
- 第四版《導論》目前用於港口新手導覽。兩版共 17 個教材關有各自的官方播放頁，總複習用原單元教材作為來源。

[第四版官方教材](https://techpro.tp.edu.tw/static/information/v4-elementary-school) · [第五版官方教材](https://techpro.tp.edu.tw/static/information/v5-elementary-school)

## 題目格式與網站規則

`questionBank[關卡 ID]` 分成 `concept`（觀念練習）和 `scenario`（情境應用）兩組。每組是一個題目陣列，每列依序是題幹、正解、三個干擾項、提示、解析和 PDF 頁碼。以下是既有題目的格式示例。

```js
'v4-media': {
  concept: [
    [
      '很多人按讚，代表這段影片怎麼樣？',
      '它受到注意，內容仍需要查證',
      ['內容已通過查核', '拍攝日期一定是今天', '所有觀眾都有相同看法'],
      '受歡迎和正確是兩件事。',
      '按讚反映互動熱度，真偽需要依據和來源。',
      9,
    ],
    // 其他觀念題……
  ],
  scenario: [
    // 情境題……
  ],
},
```

- 正解固定放在第二欄。每一輪從 `concept` 隨機抽 5 題、從 `scenario` 隨機抽 2 題。觀念題排在前面，四個選項也會洗牌。題幹和選項用純文字。
- 同一關的題幹不可重複，因為存檔是靠題幹找回題目的。
- 來源頁碼以 **PDF 檢視器從封面算起的第 1 頁** 為準。單元題用數字。總複習用 `['v4-media', 9]` 這類同版本的 `[關卡 ID, PDF 頁碼]`，讓解析能連回真正的出處。
- 新題依類型加到對應組的陣列末端，`concept` 至少要有 5 題，`scenario` 至少 2 題。要改每輪的題數，調整 `site/app.js` 的 `roundPlan`，並一起檢查畫面文案和精熟門檻。
- 每題選一次即顯示解析。答完 7 題算完成，答對至少 5 題算精熟。整區都精熟可取得徽章。該版本主線都完成就開放總複習，延伸關可自由進入。
- 進度以關卡 ID 存在學生的瀏覽器。作答中的一輪和上次結果都用題幹記下抽到哪幾題，所以調整題序或增刪其他題目，不會影響舊進度。
- 改了題幹時：作答到一半的那一輪會重新抽題，結果頁的「複習答錯的題目」也會略過這一題。分數和精熟紀錄不受影響。
- 2026-11 以前的存檔只記題序，網站載入時會把它們對應到每組最前面的 5 題和 2 題（即原有題目）。這些原有題目請留在各組最前面，不要移動或刪除。
- 改正解或改關卡 ID 時，仍要評估舊進度會怎麼顯示，並在交付時說明影響。

## 登入與雲端紀錄（Firebase）

- 和溪口 3D 校園共用 Firebase 專案 `xikou-3d-campus`。3D 校園在 `C:\AI\3D School\site`（GitHub 專案 upsky0210/xikou-3d-campus）。
- 兩站都在 `upsky0210.github.io` 這個網域，所以登入狀態共用：在其中一站登入或登出，另一站也會跟著登入或登出。
- 只收學校 Google 帳號：老師 `@skps.tp.edu.tw`、學生 `@st.skps.tp.edu.tw`。不登入就是訪客，照樣可以闖關，紀錄只留在這台電腦。
- 登入後，每關的紀錄存在 Firestore 的 `xkinfo/{uid}`，換電腦也接得上。
  - 文件內容是 `{ email, role, progress, updatedAt }`。
  - `progress` 的 key 是關卡 ID，值是字串「最佳答對題數,上次答對題數,上次完成時間毫秒」，例如 `"6,5,1764403200000"`。時間不明時寫 `0`。
  - 作答到一半的那一輪、每題選了什麼，都不上傳。
- `xkinfo:owner` 記錄這台電腦的紀錄屬於哪個帳號：
  - 換人登入時，先清掉前一位的紀錄。
  - 登出、或在 3D 校園登出時，清掉這台電腦的紀錄。
  - 訪客紀錄只在登入時詢問一次，學生同意才存進帳號。
- 安全規則放在 3D 校園的 `site/firestore.rules`，其中的 `match /xkinfo/{uid}` 段落屬於探險隊：
  - 只能寫自己的文件。
  - 老師網域和 staff 名單裡的帳號可以唯讀全部。
  - 關卡 ID 必須符合 `v數字-小寫英數`（例如 `v4-media`），每關答對題數最多兩位數。新增關卡或改每輪題數時，請先確認仍符合規則。
- 規則改完不會自動生效，要把整份 `firestore.rules` 貼到 Firebase 主控台 →「Firestore Database」→「規則」→「發布」。
  - 規則還沒發布時，登入的學生會看到「⚠ 紀錄沒有同步」，紀錄先留在自己的電腦，不會被登出。
  - 上線新功能前，先確認規則已發布。
- 老師看板 `teacher.html`：
  - 老師用學校帳號登入後，從 Google Classroom 讀取自己教的進行中課程和學生名單，再對應每位學生在 `xkinfo` 的紀錄。
  - 可選版本、遮住姓名、排序。
  - Classroom 的權限和兩個網域的「信任」設定，都沿用 3D 校園已經做好的。
- 本機測試 Google 登入要開 `http://localhost:8000/`。Firebase 預設只允許 `localhost`，不允許 `127.0.0.1`。

## 出題與複核

1. 先讀該章的學習重點，再讀相應正文和課末活動。寫下這一關要測的觀念與能支持每題的實際 PDF 頁碼。出總複習時，讓題目跨主線單元並使用新的情境。
2. 用學生熟悉的情境寫原創題，例如班級群組、校園活動、遊戲帳號或 AI 作業。企鵝和長頸鹿可以入題。句子簡短，每題聚焦一個判斷。
3. 讓四個選項在題意下只有一個明確正解。干擾項應符合學生可能犯的錯，句型、長度和細節量盡量接近。尤其留意正解反覆是最長選項，以及相近單元只換名字卻測同一件事。
4. 提示給能幫助思考的線索。解析說清楚為什麼這個做法合適，必要時補上可實行的下一步。遇到詐騙、霸凌、私密影像等主題，使用虛構人物，重點放在拒絕、停止擴散、查證與求助。著作權或 AI 比賽規則要把適用的授權或活動條件寫進題幹。
5. 改完逐題把題幹、正解、三個干擾項、提示、解析對回原頁。做抽驗清單時，列關卡 ID、題序、學習重點、正解、教材 PDF 頁碼，以及需老師確認的疑義。若有理解歧義，先修清楚再當成正式題。

## 本機驗證

在 `C:\AI\XKInfoSec` 開 PowerShell。先檢查語法與關卡對應，再開網站試玩一個改過的單元。以下檢查不需安裝 Node 套件。

```powershell
node --check site/questions.js
node --check site/worlds.js
@'
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const files = ['site/worlds.js', 'site/questions.js'];
const code = files.map(file => fs.readFileSync(file, 'utf8')).join('\n');
const { worlds, missions, questionBank } =
  vm.runInNewContext(code + '\n({worlds, missions, questionBank})');
const ids = Object.values(worlds).flatMap(world => world.zones.flatMap(zone => zone.levels));
assert.equal(new Set(ids).size, ids.length, '地圖有重複關卡 ID');
assert.deepEqual(Object.keys(missions).sort(), [...ids].sort(), '地圖與關卡設定不符');
assert.deepEqual(Object.keys(questionBank).sort(), [...ids].sort(), '地圖與題庫不符');
let count = 0;
for (const id of ids) {
  const bank = questionBank[id];
  assert.deepEqual(Object.keys(bank).sort(), ['concept', 'scenario'], id);
  assert(bank.concept.length >= 5 && bank.scenario.length >= 2, `${id} 題數不夠抽一輪`);
  const stems = [...bank.concept, ...bank.scenario].map(row => row[0]);
  assert.equal(new Set(stems).size, stems.length, `${id} 有重複題幹`);
  for (const group of ['concept', 'scenario']) {
    for (const [index, row] of bank[group].entries()) {
      const label = `${id} ${group} 第 ${index + 1} 題`;
      assert.equal(row.length, 6, label);
      const [stem, answer, wrong, hint, explanation, ref] = row;
      assert(Array.isArray(wrong) && wrong.length === 3, label);
      assert([stem, answer, ...wrong, hint, explanation].every(
        value => typeof value === 'string' && value.trim() && !/[<>]/.test(value)
      ), label);
      assert.equal(new Set([answer, ...wrong].map(value => value.trim())).size, 4, label);
      assert.equal(Array.isArray(ref), Boolean(missions[id].final), label);
      const [source, page] = Array.isArray(ref) ? ref : [id, ref];
      assert(missions[source]?.pdf && source.slice(0, 2) === id.slice(0, 2), label);
      assert(Number.isInteger(page) && page >= 1, label);
      count++;
    }
  }
}
console.log(`${ids.length} 關、${count} 題通過結構檢查`);
'@ | node -
```

改到登入、同步或老師看板時，再跑這兩個測試。它們用假的 Firebase 和 Classroom，不會連到真的資料庫：

```powershell
node tests/cloud.test.js
node tests/teacher.test.js
```

執行 `python -m http.server 8000 --bind 127.0.0.1 --directory site` 後開啟 `http://localhost:8000/`；只看題目時，也可以直接開 `site/index.html`（這樣不會出現登入按鈕）。試選版本、看片連結、作答、看解析與教材頁碼、重整後續答、完成計分，再挑戰一次確認換了一批題目。使用乾淨的瀏覽器設定可測總複習的初始鎖定狀態。真的登入要用學校帳號，請老師自己操作。

## 交付與部署

- 交付時列出改動的版本、關卡、題數、已完成的檢查，以及仍需老師確認的題目。
- 改過 3D 校園的 `firestore.rules` 時，交付時提醒老師貼到 Firebase 主控台發布。3D 校園 repo 的提交與部署照它自己的流程，老師要求時才做。
- 老師要求上線時，先用 `git status --short --branch` 核對工作區與遠端，再提交本站相關檔案。GitHub Pages 讀取 `gh-pages` 分支根目錄。提交 `main` 後，可用 `git subtree split --prefix=site -b gh-pages` 更新部署分支，再執行 `git push --atomic origin main gh-pages`。等部署成功後檢查公開首頁與改過的關卡。
