# 文の組み立て — 日本語能力試験 N3 / N2 檢定小遊戲

純靜態網頁版 JLPT N3 / N2 重組句子（★ 題型）練習遊戲，內建 N3（200 題）與 N2（200 題）題庫。

## 檔案結構

```text
jlpt-bun-no-kumitate/
├── index.html          # 主畫面、測驗畫面與成績頁面
├── styles.css          # 樣式與響應式排版
├── app.js              # 遊戲邏輯、隨機抽題與批改系統
├── questions-data.js   # N3 / N2 共 400 題題庫資料
├── .nojekyll           # GitHub Pages 靜態部署設定
└── README.md           # 使用與部署說明
```

## 方式一：本機直接遊玩／傳給朋友

1. 將整個 `jlpt-bun-no-kumitate` 資料夾（或壓縮檔 `.zip`）傳給其他人。
2. 對方解壓縮後，**雙擊開啟 `index.html`** 即可直接用瀏覽器遊玩，不需安裝任何程式，也不用連網。

## 方式二：公開部署到網站（免費）

此資料夾為純靜態網站，直接上傳即可公開分享網址：

### 選項 A：Netlify Drop（最快，免寫指令）
1. 開啟 [https://app.netlify.com/drop](https://app.netlify.com/drop)
2. 將整個 `jlpt-bun-no-kumitate` 資料夾拖曳進頁面。
3. 幾秒內即可獲得一個公開網址，分享給任何人都能直接遊玩。

### 選項 B：GitHub Pages
1. 在 GitHub 建立一個新的公開儲存庫（Repository）。
2. 將本資料夾內**所有檔案**上傳至儲存庫根目錄。
3. 前往 **Settings → Pages → Build and deployment**，將 Branch 選為 `main`、資料夾選為 `/ (root)` 並儲存。
4. 等待約 1 分鐘即可取得公開網址：`https://<你的帳號>.github.io/<儲存庫名稱>/`

### 選項 C：Cloudflare Pages / Vercel
- 直接上傳本資料夾（或連結 GitHub 儲存庫），**不需要任何 Build command**，Output directory 設為根目錄（`.` 或留空）即可。
