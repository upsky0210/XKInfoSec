# 溪口數位探險隊

國小《資訊素養與倫理》闖關網站。第四版為漁村群島，第五版為未來城市。兩個世界都可選企鵝或長頸鹿。

## 開啟網站

用瀏覽器開啟 `site/index.html` 即可遊玩。也可以在專案目錄執行 `python -m http.server 8000 --bind 127.0.0.1 --directory site`，再開啟 `http://127.0.0.1:8000`。如果要部署，將 `site/` 的內容直接放到靜態網站根目錄。

每關 7 題，答對 5 題即可精熟。區域裡的關卡都精熟後取得徽章，完成所有主線即可開啟該版本的總複習。延伸關可自由挑戰。可在同一瀏覽器繼續作答，最佳成績與進度也存於該瀏覽器。官方教材和影片在新分頁開啟，需要網路連線。

## 維護關卡

- `site/worlds.js` 定義版本、站點、關卡順序、本機教材檔名和官方連結。
- `site/questions.js` 定義題幹、正解、三個干擾項、提示、解析和教材 PDF 頁碼。頁碼以 PDF 檢視器從第 1 頁算起。總複習題以關卡 ID 和頁碼指向原單元。
- `source/` 存放出題用的原始教材。網站本身只需要 `site/` 裡的檔案。

教材與影片來源為[臺北市科技教育網第四版國小教材](https://techpro.tp.edu.tw/static/information/v4-elementary-school)及[第五版國小教材](https://techpro.tp.edu.tw/static/information/v5-elementary-school)。

## 原創插畫

首頁、兩張地圖與角色頭像使用相同的印刷插畫配色。插畫原稿在 `tools/draw_art.py`，可在專案目錄安裝 Pillow 後執行 `python tools/draw_art.py`，重新輸出 `site/assets/` 的五個 WebP 檔案。
