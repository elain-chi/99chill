# 九九乘法挑戰賽 — 交接文件

## 最新交接（2026-12-03）

### 上次做完什麼
- 新增「安裝到手機桌面」功能：manifest.json、3 個 PNG 圖示（金黃底橙色帳篷）、head meta
- 新增備份頁（pg-backup）：一鍵備份到 LINE / 下載、提醒天數設定（3/7/14/不提醒）、從備份檔還原、安裝說明
- 首頁底部：超過 N 天未備份時顯示紫色提醒 + 「明天再說」、「把遊戲放到手機桌面」按鈕
- 全部已 push 上線（405cfcd）

### 討論脈絡
- 備份做「傳檔案」而非文字，避免 LINE 訊息超長限制
- 備份用的 localStorage key（99chill_lastBackup、99chill_backupRemindDays、99chill_backupSnoozeUntil）獨立於存檔碼之外
- 圖示先做 × 符號，後改 99 像素字，最後改成帳篷（金黃底橙色），配合首頁 🎪 按鈕

### 等拍板與等驗收
- **手機實測待 Chi 自行驗收**：安裝後桌面有圖示、打開是全螢幕、備份分享選單跳出、LINE 收得到 .txt 檔、從備份還原成功

### 下一步第一件
- 手機實測備份與安裝流程（特別是 iPhone 步驟和 Android Chrome 完整版）

---

## 目前進度
- 2026-06-06：初級 11 秒/中級 6 秒、答錯題加權、刪除鍵秒數、暫停功能、走路動畫、幸運餅乾浮字
- 2026-12-03：安裝到手機桌面＋一鍵備份到 LINE（manifest、PNG 圖示、備份頁）
- 2026-12-03：圖示改為金黃底橙色帳篷

## 待辦
- 遊戲說明文字待 Chi 提供新文案後更新（語氣修改 + 答錯增加題目說明）
- 可考慮新增「遊戲中心」頁面（各玩家排行比較）

## 關鍵規則 / 注意事項
- 主檔案：index.html（單檔，所有邏輯都在這）
- GitHub repo：https://github.com/elain-chi/99chill（Public）
- GitHub Pages：https://elain-chi.github.io/99chill
- localStorage 存檔 key：`99chill_list`（玩家清單）、`99chill_p_名字`（玩家資料含 avatar）
- 備份 key（不進存檔碼）：`99chill_lastBackup`、`99chill_backupRemindDays`、`99chill_backupSnoozeUntil`
- **Edit 工具才能安全修改中文內容，不要用 PowerShell echo/cat 寫檔**
- 圖示由 `tools/make-icons.js` 產生（node tools/make-icons.js），改圖示只改這支腳本再重跑
