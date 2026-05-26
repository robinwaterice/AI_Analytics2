import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

// 限制 post 檔案大小
app.use(express.json({ limit: "20mb" }));

// 實作 API 路由
app.post("/api/generate", async (req, res) => {
  try {
    const { transcript, meetingType, summaryLength, tone, translationLang, additionalFocus } = req.body;
    
    if (!transcript || typeof transcript !== "string" || transcript.trim() === "") {
       return res.status(400).json({ error: "請提供會議逐字稿內容。" });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ error: "系統伺服器缺少 GEMINI_API_KEY，請在 Settings 內設定。" });
    }

    // 初始化 GoogleGenAI 串接
    const ai = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });

    // 建立客製化的 Prompt
    let userPromptMessage = `這是本次會議的逐字稿 / 筆記文本：
===================
${transcript}
===================

請根據以下特定條件，為我整理並生成會議紀錄：
`;

    // 依據前端選擇組裝 prompt 強化細節控制
    const typeNames: Record<string, string> = {
      weekly: "例行週會 (關注本週進度、下週規劃)",
      brief: "快速簡報 / 站立會議 (精簡版，直接列重點)",
      client: "客戶拜訪 / 商務與研討 (關注商務共識、客戶反饋與後續行動點)",
      technical: "技術研討 / 程式架構討論 (著重在技術規格、問題除錯、架構決定)",
      brainstorm: "腦力激盪 / 創意發想 (羅列點子、收斂成果、待評估項目)"
    };
    userPromptMessage += `- **會議性質類型**：${typeNames[meetingType] || "一般會議"}\n`;

    const lengthNames: Record<string, string> = {
      comprehensive: "全面且詳盡的會議紀錄（包含詳細的討論分支與論據）",
      listOnly: "僅列出精簡清單與關鍵待辦，捨去多餘描述",
      simple: "極簡版，以兩到三段話搭配基礎條列做摘要"
    };
    userPromptMessage += `- **詳細度長度需求**：${lengthNames[summaryLength] || "標準適中"}\n`;

    const toneNames: Record<string, string> = {
      professional: "專業商務（嚴謹、大氣、冷靜）",
      actionOriented: "行動導向（把重點都放在任務指派、實行細節、KPI 及截止日上）",
      objective: "純客觀記錄（忠實紀錄多方意見，無主觀修飾）"
    };
    userPromptMessage += `- **生成語氣風格**：${toneNames[tone] || "商務嚴謹"}\n`;

    if (translationLang && translationLang !== "none") {
      const langNames: Record<string, string> = {
        en: "英文 (English)",
        ja: "日文 (日本語)",
        ko: "韓文 (한국어)",
        zh: "簡體中文 (简体中文)"
      };
      userPromptMessage += `- **額外翻譯需求**：請在會議紀錄生成完成後，在最下方追加一份翻譯為「${langNames[translationLang]}」版本的「核心決議 (Key Decisions)」與「待辦事項 (Action Items)」對照表。\n`;
    }

    if (additionalFocus && additionalFocus.trim() !== "") {
      userPromptMessage += `- **額外自訂焦點（非常重要）**：${additionalFocus}\n`;
    }

    userPromptMessage += `\n現在，請呼叫你的高級智能，為我整理出一份令人驚嘆的優質會議紀錄。感謝！`;

    // 決定翻譯部分的標題與語言
    let translationLabel = "英文翻譯版";
    let targetLangName = "專業的英文";
    if (translationLang && translationLang !== "none") {
      const langNames: Record<string, { label: string; lang: string }> = {
        en: { label: "英文翻譯版", lang: "專業的英文" },
        ja: { label: "日文翻譯版", lang: "專業的日文" },
        ko: { label: "韓文翻譯版", lang: "專業的韓文" },
        zh: { label: "簡體中文翻譯版", lang: "專業的簡體中文" }
      };
      if (langNames[translationLang]) {
        translationLabel = langNames[translationLang].label;
        targetLangName = langNames[translationLang].lang;
      }
    }

    const systemInstructionContent = `你是一位專業的會議記錄助理。請根據使用者提供的會議逐字稿，整理出結構化的會議紀錄。
請務必遵守以下輸出格式要求：

1. **會議主題與時間**：擷取會議的主題與時間。
2. **與會者**：列出參與會議的人員。
3. **會議重點總結**：用 3 到 5 個重點總結會議內容。
4. **Action Items (待辦事項)**：明確列出接下來的待辦事項與負責人。
5. **${translationLabel}**：將上述 1~4 點的內容完整翻譯成${targetLangName}。

請以 Markdown 格式輸出，所有繁體中文部分必須使用繁體中文回覆，不要包含任何額外的問候語或結語。`;

    // 呼叫 Gemini 3.5 Flash
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: userPromptMessage,
      config: {
        systemInstruction: systemInstructionContent,
        temperature: 0.35, // 較低的溫度可讓摘要更精準客觀
      }
    });

    const resultText = response.text;
    if (!resultText) {
      throw new Error("模型未回傳任何內容。");
    }

    res.json({ result: resultText });

  } catch (error: any) {
    console.error("Gemini 產生會議紀錄失敗:", error);
    res.status(500).json({ error: error.message || "發生未知錯誤，請稍後再試。" });
  }
});

// Vite Middleware 與 SPA 處理
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Meeting Assist] 伺服器已在 port ${PORT} 開啟，運行中！`);
  });
}

startServer();
