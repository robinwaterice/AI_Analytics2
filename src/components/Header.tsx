import { Sparkles, HelpCircle, History, Github } from "lucide-react";

interface HeaderProps {
  onShowHistory: () => void;
  showHistory: boolean;
  historyCount: number;
}

export default function Header({ onShowHistory, showHistory, historyCount }: HeaderProps) {
  return (
    <header id="app-header" className="bg-white border-b border-slate-200 h-16 shrink-0 flex items-center justify-between px-6 shadow-sm z-10">
      {/* Logo */}
      <div id="header-logo-container" className="flex items-center gap-3">
        <div id="header-logo-icon" className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-500 flex items-center justify-center shadow-md shadow-indigo-100">
          <Sparkles className="w-5 h-5 text-white animate-pulse" />
        </div>
        <div>
          <h1 id="header-app-title" className="font-bold text-slate-800 text-base md:text-lg tracking-tight select-none flex items-center gap-1.5">
            AI 會議記錄生成與翻譯工具 
            <span id="header-badge" className="text-[10px] bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded-full border border-indigo-100 font-medium font-mono">
              V3.5 Live
            </span>
          </h1>
          <p id="header-app-subtitle" className="text-[11px] text-slate-500 hidden sm:block">貼上會議逐字稿，一鍵為您提煉精準會議紀要與多國翻譯對照</p>
        </div>
      </div>

      {/* 頂部操作按鈕 */}
      <div id="header-actions" className="flex items-center gap-3">
        <button
          id="btn-show-history"
          onClick={onShowHistory}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition ${
            showHistory 
              ? "bg-indigo-50 border border-indigo-200 text-indigo-700" 
              : "bg-slate-100 border border-transparent text-slate-700 hover:bg-slate-200"
          }`}
          title="切換顯示今日歷史記錄"
        >
          <History className="w-4 h-4" />
          <span className="hidden sm:inline">歷史紀要</span>
          {historyCount > 0 && (
            <span id="history-badge" className="w-5 h-5 bg-indigo-600 text-white rounded-full flex items-center justify-center text-[10px] font-bold">
              {historyCount}
            </span>
          )}
        </button>

        <a
          id="btn-guide"
          href="#help"
          onClick={(e) => {
            e.preventDefault();
            alert("💡 使用指南：\n1. 可從左側選擇貼心的會議實測範本直接載入，或手動貼上您的逐字稿。\n2. 在左側面版自訂會議性質、詳細度、語氣、自訂焦點與目標語系。\n3. 按下「生成總結與翻譯」按鈕，等待 AI 魔法運行。\n4. 在右邊即可查看並一鍵複製或導出精美的 Markdown 會議紀要！");
          }}
          className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition"
        >
          <HelpCircle className="w-4 h-4" />
          <span className="hidden md:inline">使用幫助</span>
        </a>
      </div>
    </header>
  );
}
