# 九九乘法挑戰賽 — 交接文件

## 這次做了什麼（2026-06-06）

### 快問快答時間調整
- 初級：9秒 → 11秒
- 中級：5秒 → 6秒
- 高級維持 3 秒不變

### 答錯題型加權（新增）
- 答錯的乘法 m 值記錄在 QZ.wrongMs[]
- 補加的 5 題使用 makeQuizPool(n, 5, QZ.wrongMs) 加權抽題
- 錯題出現率約 +20%（加權清單多放一份）

### 刪除鍵倒數秒數（上一版）
- 初級 7 秒 / 中級 4 秒 / 高級 3 秒

### 快問快答暫停功能（上一版）
- 每關限暫停 3 次，遮罩完全不透明
- 遮罩內：玩家角色 + 最新獎章動物同步靠近遠離 + 上下跳躍動畫

### 幸運餅乾浮字（上一版）
- 字級 1.8rem，+3 藍綠色 #00AEAE，-2 紅色

## 修改的檔案
- `index.html`

## 目前進度
- 2026-12-03：新增安裝到手機桌面＋一鍵備份到 LINE 功能（manifest.json、PNG 圖示、備份頁 pg-backup）
- 2026-12-03：圖示改為金黃底橙色帳篷（配合首頁 🎪 按鈕）

## 下次從哪裡接手
- 遊戲已上線：https://elain-chi.github.io/99chill
- 遊戲說明文字待 Chi 提供新文案後更新（語氣修改 + 答錯增加題目說明）
- 可考慮新增「遊戲中心」頁面（各玩家排行比較）

## 已知問題 / 注意事項
- 主檔案：index.html
- GitHub repo：https://github.com/elain-chi/99chill（Public）
- GitHub Pages：https://elain-chi.github.io/99chill
- localStorage：`99chill_list`（玩家清單）、`99chill_p_名字`（玩家資料含 avatar）
- Edit 工具才能安全修改中文內容，不要用 PowerShell echo/cat 寫檔
