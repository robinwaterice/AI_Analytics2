import { GoogleGenAI } from "@google/genai";
import type { VercelRequest, VercelResponse } from "@vercel/node";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  // 處理 CORS 與 Preflight 請求
  if (req.method === "OPTIONS") {
    res.status(200).end();
    return;
  }
  
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method Not Allowed" });
  }

  try {
    const { 
      transcript, 
      meetingType, 
      summaryLength, 
      tone, 
      translationLang, 
      additionalFocus,
      aiProvider = "gemini" // 預設使用 Google Gemini
    } = req.body;
    
    if (!transcript || typeof transcript !== "string" || transcript.trim() === "") {
       return res.status(400).json({ error: "請提供會議逐字稿內容。" });
    }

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

【語言要求（極度重要）】
你必須全程使用「繁體中文（台灣習慣用語，Traditional Chinese）」進行回覆與記錄。
絕對禁止輸出任何簡體中文（Simplified Chinese）或中國大陸用語（例如：使用「項目」而非「專案」，「保存」而非「儲存」，「後台」而非「後端」，「變量」而非「變數」等）。唯一的例外是，若使用者有選擇特定外國語系的「多國語言翻譯對照表」翻譯要求，則該翻譯對照表部分需使用該指定的外語。

請務必遵守以下輸出格式要求：

1. **會議主題與時間**：擷取會議的主題與時間。
2. **與會者**：列出參與會議的人員。
3. **會議重點總結**：用 3 到 5 個重點總結會議內容。
4. **Action Items (待辦事項)**：明確列出接下來的待辦事項與負責人。
5. **${translationLabel}**：將上述 1~4 點的內容完整翻譯成${targetLangName}。

請以 Markdown 格式輸出，不要包含任何額外的問候語或結語。`;

    let resultText = "";

    // 根據前端傳入的 aiProvider 動態路由
    if (aiProvider === "nvidia") {
      // 呼叫 NVIDIA API
      const nvidiaApiKey = process.env.NVIDIA_API_KEY;
      if (!nvidiaApiKey) {
        return res.status(500).json({ error: "系統伺服器缺少 NVIDIA_API_KEY，請在環境變數內設定。" });
      }

      console.log("[Vercel Serverless] 正在呼叫 NVIDIA Nemotron API 生成會議紀錄...");
      const response = await fetch("https://integrate.api.nvidia.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${nvidiaApiKey}`
        },
        body: JSON.stringify({
          model: "nvidia/nemotron-mini-4b-instruct",
          messages: [
            { role: "system", content: systemInstructionContent },
            { role: "user", content: userPromptMessage }
          ],
          temperature: 0.35
        })
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData?.error?.message || `NVIDIA API 呼叫失敗 (HTTP ${response.status})`);
      }

      const data = await response.json();
      resultText = data.choices?.[0]?.message?.content || "";

    } else {
      // 預設呼叫 Google Gemini API
      // 取得所有的 API Keys，並過濾掉未設定的空值
      const apiKeys = [
        process.env.GEMINI_API_KEY,
        process.env.GEMINI_API_KEY_1,
        process.env.GEMINI_API_KEY_2
      ].filter((key): key is string => typeof key === "string" && key.trim() !== "");

      if (apiKeys.length === 0) {
        return res.status(500).json({ error: "系統伺服器缺少 GEMINI_API_KEY（或 GEMINI_API_KEY_1、GEMINI_API_KEY_2），請設定環境變數。" });
      }

      let lastError: any = null;

      for (let i = 0; i < apiKeys.length; i++) {
        const currentApiKey = apiKeys[i];
        try {
          console.log(`[Vercel Serverless] 正在使用第 ${i + 1}/${apiKeys.length} 個 API Key 嘗試呼叫 Gemini API...`);
          const ai = new GoogleGenAI({
            apiKey: currentApiKey,
          });

          // 呼叫 Gemini 2.5 Flash Lite
          const response = await ai.models.generateContent({
            model: "gemini-2.5-flash-lite", // 升級使用用戶要求的最新 lite 版模型！
            contents: userPromptMessage,
            config: {
              systemInstruction: systemInstructionContent,
              temperature: 0.35, // 較低的溫度可讓摘要更精準客觀
            }
          });

          resultText = response.text || "";
          if (resultText) {
            lastError = null;
            console.log(`[Vercel Serverless] 第 ${i + 1} 個 API Key 成功呼叫 Gemini！`);
            break;
          }
        } catch (error: any) {
          console.warn(`[Vercel Serverless] 第 ${i + 1} 個 API Key 呼叫失敗:`, error.message || error);
          lastError = error;
        }
      }

      if (lastError) {
        throw lastError;
      }
    }

    if (!resultText) {
      throw new Error("所有可用的 AI 服務提供商均未能回傳任何內容。");
    }

    res.status(200).json({ result: resultText });

  } catch (error: any) {
    console.error("AI 產生會議紀錄失敗:", error);
    res.status(500).json({ error: error.message || "發生未知錯誤，請稍後再試。" });
  }
}
