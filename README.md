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

三張圖使用內建 ImageGen。主視覺另裁切成兩個角色頭像。

- `site/assets/expedition.webp`、`penguin.webp`、`giraffe.webp` 的提示為深綠底的橫式 3D 黏土探險場景。戴青綠領巾的企鵝拿地圖，繫橘色領巾的長頸鹿站在身旁。兩位角色站在漂浮島嶼上，島的兩端有珊瑚色燈塔和紫色科技塔。
- `site/assets/island.webp` 的提示為台灣漁村群島的 3D 黏土微縮場景。從高處看翠綠山坡、粉紅屋瓦、土路、紅白燈塔、小漁船和碧藍海水。
- `site/assets/city.webp` 的提示為紫色暮光下的未來城市。使用 3D 黏土材質、圓形建築、紫色高塔、薄荷色交通橋和帶天線的太空觀測站，背景有星星和行星。
