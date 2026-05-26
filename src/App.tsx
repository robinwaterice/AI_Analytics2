/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from "react";
import { 
  History, 
  Trash2, 
  Calendar, 
  Settings2, 
  CheckCircle, 
  X, 
  ArrowRightLeft, 
  AlertCircle,
  FileSignature
} from "lucide-react";
import Header from "./components/Header";
import Sidebar from "./components/Sidebar";
import TextareaInput from "./components/TextareaInput";
import MarkdownOutput from "./components/MarkdownOutput";
import { GenerationSettings, HistoryItem } from "./types";
import { ExampleTemplate } from "./components/Templates";

export default function App() {
  // 逐字稿輸入內容
  const [transcript, setTranscript] = useState<string>("");
  
  // AI 會議紀錄產出結果
  const [result, setResult] = useState<string>("");
  
  // 是否正在呼叫 AI 中
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  
  // 是否顯示歷史紀錄滑出抽屜
  const [showHistory, setShowHistory] = useState<boolean>(false);
  
  // 錯誤訊息提示
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // 預設生成微調參數
  const [settings, setSettings] = useState<GenerationSettings>({
    aiProvider: "gemini",
    meetingType: "weekly",
    summaryLength: "comprehensive",
    tone: "professional",
    translationLang: "none",
    additionalFocus: ""
  });

  // 儲存於 localStorage 的歷史紀要記錄
  const [historyList, setHistoryList] = useState<HistoryItem[]>([]);

  // 頁面載入時讀取 LocalStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem("ai_meeting_notes_history");
      if (stored) {
        const parsed = JSON.parse(stored);
        const updated = parsed.map((item: any) => ({
          ...item,
          settings: {
            aiProvider: "gemini",
            ...item.settings
          }
        }));
        setHistoryList(updated);
      }
    } catch (e) {
      console.error("無法自 LocalStorage 讀取歷史記錄:", e);
    }
  }, []);

  // 寫入 LocalStorage
  const saveHistory = (items: HistoryItem[]) => {
    setHistoryList(items);
    try {
      localStorage.setItem("ai_meeting_notes_history", JSON.stringify(items));
    } catch (e) {
      console.error("無法儲存歷史記錄至 LocalStorage:", e);
    }
  };

  // 當選擇了快捷範本
  const handleSelectTemplate = (template: ExampleTemplate) => {
    if (isGenerating) return;
    setTranscript(template.transcript);
    
    // 自動客製搭配最適合的模板設定
    const customSettings: Partial<GenerationSettings> = {};
    if (template.id === "marketing") {
      customSettings.meetingType = "weekly";
      customSettings.summaryLength = "comprehensive";
      customSettings.tone = "professional";
      customSettings.translationLang = "en";
      customSettings.additionalFocus = "此例行週會包含代言人轉換率與 6 月 30 萬預算調撥，請凸顯細目。";
    } else if (template.id === "postmortem") {
      customSettings.meetingType = "technical";
      customSettings.summaryLength = "comprehensive";
      customSettings.tone = "professional";
      customSettings.translationLang = "none";
      customSettings.additionalFocus = "著重在 RDS CPU 99% 的原因分析，與後續補建 Index、Slow query 警報。";
    } else if (template.id === "brainstorm") {
      customSettings.meetingType = "brainstorm";
      customSettings.summaryLength = "listOnly";
      customSettings.tone = "actionOriented";
      customSettings.translationLang = "ja";
      customSettings.additionalFocus = "突出 AI 卡片拆解功能與每日 review E-mail 兩個點子的優缺探討與指派人莉莉、艾倫。";
    }

    setSettings({
      ...settings,
      ...customSettings
    });

    // 提示
    setErrorMessage(null);
  };

  // 送出至後端 API
  const handleGenerate = async () => {
    if (transcript.trim() === "" || isGenerating) return;

    setIsGenerating(true);
    setErrorMessage(null);
    setResult("");

    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          transcript,
          ...settings
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "伺服器通訊失敗");
      }

      const generatedResult = data.result;
      setResult(generatedResult);

      // 新增至歷史清單
      const newItem: HistoryItem = {
        id: Date.now().toString(),
        title: getBriefTitle(transcript) || "未命名會議",
        date: new Date().toLocaleDateString("zh-TW", {
          month: "2-digit",
          day: "2-digit",
          hour: "2-digit",
          minute: "2-digit"
        }),
        transcript: transcript,
        settings: { ...settings },
        result: generatedResult
      };

      const newHistory = [newItem, ...historyList].slice(0, 15); // 最多存 15 筆
      saveHistory(newHistory);

    } catch (error: any) {
      console.error("生成錯誤:", error);
      setErrorMessage(error.message || "網路或伺服器異常，請確認伺服器與 API 金鑰狀態。");
    } finally {
      setIsGenerating(false);
    }
  };

  // 從逐字稿提煉簡短標題
  const getBriefTitle = (text: string): string => {
    if (!text) return "新會議紀錄";
    const firstLine = text.trim().split("\n")[0].replace(/[#*`]/g, "");
    if (firstLine.length > 20) {
      return firstLine.substring(0, 20) + "...";
    }
    return firstLine || "會議報告";
  };

  // 點選套用歷史紀錄
  const handleApplyHistory = (item: HistoryItem) => {
    setTranscript(item.transcript);
    setResult(item.result);
    setSettings(item.settings);
    setShowHistory(false);
    setErrorMessage(null);
  };

  // 刪除單筆歷史
  const handleDeleteHistory = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (window.confirm("確定要刪除這筆歷史記錄嗎？")) {
      const filtered = historyList.filter(item => item.id !== id);
      saveHistory(filtered);
    }
  };

  // 全清歷史
  const handleClearAllHistory = () => {
    if (window.confirm("將永久刪除您所有的今日歷史研究成果，確定嗎？")) {
      saveHistory([]);
    }
  };

  return (
    <div id="app-root-container" className="h-screen flex flex-col bg-slate-50 overflow-hidden font-sans">
      
      {/* 頁首 */}
      <Header 
        onShowHistory={() => setShowHistory(!showHistory)} 
        showHistory={showHistory}
        historyCount={historyList.length}
      />

      {/* 核心工作主區塊 */}
      <div id="app-main-layout" className="flex-1 flex flex-col lg:flex-row overflow-hidden relative">
        
        {/* 左側：AI 生成微調設定 (含範本) */}
        <Sidebar 
          settings={settings}
          setSettings={setSettings}
          onSelectTemplate={handleSelectTemplate}
          isGenerating={isGenerating}
        />

        {/* 右側 / 中間：雙向輸入輸出主工作板 */}
        <main id="workspace-main" className="flex-1 p-5 md:p-6 overflow-y-auto flex flex-col gap-6 lg:h-full lg:overflow-hidden select-text">
          
          {/* 錯誤橫幅提醒 */}
          {errorMessage && (
            <div id="error-alert-banner" className="bg-rose-50 border border-rose-200 rounded-xl p-4 flex items-start gap-3 animate-fadeIn text-rose-800 text-xs">
              <AlertCircle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
              <div id="error-alert-content" className="flex-1">
                <span id="error-alert-prefix" className="font-semibold block text-rose-900 text-sm mb-1">對接 AI 引擎途中發生異常！</span>
                <p id="error-alert-text" className="leading-relaxed whitespace-pre-line">{errorMessage}</p>
                <p id="error-alert-hint" className="text-[10px] text-rose-600 mt-2">
                  💡 貼心提醒：請至右上角 <strong>Settings &gt; Secrets</strong> 檢查 <strong>GEMINI_API_KEY</strong> 是否已填入。若剛填入，可能需要等待約半分鐘後重新送出。
                </p>
              </div>
              <button 
                id="btn-close-error" 
                onClick={() => setErrorMessage(null)}
                className="text-rose-400 hover:text-rose-700 p-1 rounded-lg transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* 雙欄排版區：大於 md 尺寸時左右並排 */}
          <div id="workspace-split" className="flex-1 grid grid-cols-1 lg:grid-cols-2 gap-6 min-h-0 lg:h-full">
            
            {/* 左半邊：輸入文字區 */}
            <div id="input-pane" className="flex flex-col h-full min-h-[400px] lg:min-h-0">
              <TextareaInput 
                transcript={transcript}
                setTranscript={setTranscript}
                isGenerating={isGenerating}
                onSubmit={handleGenerate}
              />
            </div>

            {/* 右半邊：Markdown 解析與輸出 */}
            <div id="output-pane" className="flex flex-col h-full min-h-[400px] lg:min-h-0">
              <MarkdownOutput 
                result={result}
                isGenerating={isGenerating}
                meetingTitle={getBriefTitle(transcript)}
              />
            </div>

          </div>
        </main>

        {/* 歷史記錄滑出右側抽屜面版 (History Drawer) */}
        {showHistory && (
          <div id="history-backdrop" className="absolute inset-0 bg-black/30 backdrop-blur-xs z-50 flex justify-end">
            <div 
              id="history-drawer" 
              className="w-full max-w-sm bg-white h-full shadow-2xl flex flex-col border-l border-slate-200 animate-slideLeft"
              onClick={(e) => e.stopPropagation()}
            >
              {/* 抽屜標題 */}
              <div id="drawer-header" className="px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
                <div id="drawer-title" className="flex items-center gap-2">
                  <History className="w-4 h-4 text-indigo-600" />
                  <span id="txt-drawer-title" className="font-bold text-slate-800 text-sm">歷次生成記錄回顧</span>
                </div>
                <div id="drawer-header-actions" className="flex items-center gap-2">
                  {historyList.length > 0 && (
                    <button
                      id="btn-clear-all-history"
                      onClick={handleClearAllHistory}
                      className="text-[10px] text-rose-500 hover:text-rose-700 bg-rose-50 hover:bg-rose-100 px-2 py-1 rounded transition flex items-center gap-1 cursor-pointer"
                      title="清空歷史記錄"
                    >
                      <Trash2 className="w-3 h-3" />
                      清空
                    </button>
                  )}
                  <button 
                    id="btn-close-drawer" 
                    onClick={() => setShowHistory(false)}
                    className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/50 transition cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* 抽屜清單區 */}
              <div id="drawer-list" className="flex-1 overflow-y-auto p-4 flex flex-col gap-3">
                {historyList.length === 0 ? (
                  <div id="drawer-empty" className="h-64 flex flex-col items-center justify-center text-center text-slate-400 p-6 select-none">
                    <History className="w-10 h-10 text-slate-300 stroke-1 mb-2" />
                    <p id="txt-drawer-empty-1" className="text-xs font-semibold text-slate-500">尚無今日歷史紀要</p>
                    <p id="txt-drawer-empty-2" className="text-[10px] text-slate-400 mt-1 max-w-[200px]">當您點擊「生成總結」且成功產出會議紀要後，記錄會自動保存在這裏，方便隨時切換對照！</p>
                  </div>
                ) : (
                  historyList.map((item) => (
                    <div
                      key={item.id}
                      id={`history-item-${item.id}`}
                      onClick={() => handleApplyHistory(item)}
                      className="w-full text-left p-3.5 bg-slate-50 hover:bg-indigo-50/40 border border-slate-200/80 hover:border-indigo-300 rounded-xl transition cursor-pointer flex justify-between items-start group"
                    >
                      <div id={`history-meta-${item.id}`} className="min-w-0 pr-3 flex-1">
                        <div id={`history-title-lbl-${item.id}`} className="font-semibold text-slate-800 text-xs truncate group-hover:text-indigo-900 transition">
                          {item.title}
                        </div>
                        <div id={`history-date-lbl-${item.id}`} className="text-[10px] text-slate-400 mt-1 flex items-center gap-1.5 font-mono">
                          <Calendar className="w-3 h-3" />
                          {item.date}
                        </div>
                        <div id={`history-settings-badges-${item.id}`} className="flex flex-wrap gap-1 mt-2">
                          <span className="text-[9px] bg-indigo-50 text-indigo-600 px-1.5 py-0.5 rounded font-medium border border-indigo-100">
                            {item.settings.meetingType === "weekly" ? "週會" : item.settings.meetingType === "brief" ? "立會" : item.settings.meetingType === "client" ? "拜訪" : item.settings.meetingType === "technical" ? "技術" : "腦洞"}
                          </span>
                          <span className="text-[9px] bg-slate-200 text-slate-700 px-1.5 py-0.5 rounded font-medium">
                            {item.settings.summaryLength === "comprehensive" ? "詳盡" : item.settings.summaryLength === "listOnly" ? "清單" : "精準"}
                          </span>
                          {item.settings.translationLang !== "none" && (
                            <span className="text-[9px] bg-emerald-50 text-emerald-700 px-1.5 py-0.5 rounded font-medium border border-emerald-100">
                              譯:{item.settings.translationLang.toUpperCase()}
                            </span>
                          )}
                        </div>
                      </div>
                      <button
                        id={`btn-del-history-${item.id}`}
                        onClick={(e) => handleDeleteHistory(item.id, e)}
                        className="p-1 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50 opacity-0 group-hover:opacity-100 transition shrink-0 cursor-pointer"
                        title="刪除此筆歷史"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))
                )}
              </div>

              {/* 抽屜頁尾說明 */}
              <div id="drawer-footer" className="p-4 border-t border-slate-100 bg-slate-50 text-[10px] text-slate-400 leading-relaxed font-sans">
                🔐 隱私聲明：所有歷史生成的原逐字稿與最終會簽會議紀錄，均只保存在您的瀏覽器內（Local Storage），不會在後端伺服器進行資料儲存，隱私度 100% 絕對安全。
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
