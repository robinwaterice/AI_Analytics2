# AI 會議記錄生成與翻譯工具 (Meeting Assist)

這是一個全能型 AI 會議助理專案。使用者可以貼上會議逐字稿、自訂總結風格、設定核心重點偏好、以及翻譯為英文、日文等外國語系。AI 將自動格式化生成高品質會議記錄摘要，並支援一鍵複製與匯出 Markdown。

## 本地開發與執行

### 準備工作
請確保您的開發環境已安裝 **Node.js**。

### 執行步驟

1. **安裝依賴套件**：
   ```bash
   npm install
   ```

2. **設定環境變數**：
   建立並設定 `.env` 檔案（可參考 `.env.example`）：
   ```env
   GEMINI_API_KEY=您的_GEMINI_API_KEY
   ```

3. **啟動開發伺服器**：
   ```bash
   npm run dev
   ```
   啟動後，即可在瀏覽器中開啟 `http://localhost:3000` 進行存取。

