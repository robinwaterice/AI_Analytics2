import { useState } from "react";
import Markdown from "react-markdown";
import { Copy, Check, Download, FileText, Share2, Sparkles } from "lucide-react";

interface MarkdownOutputProps {
  result: string;
  isGenerating: boolean;
  meetingTitle?: string;
}

export default function MarkdownOutput({ result, isGenerating, meetingTitle = "會議紀要報告" }: MarkdownOutputProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(result);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("複製失敗:", err);
      alert("⚠️ 複製失敗，請手動全選複製。");
    }
  };

  const handleDownload = () => {
    if (!result) return;
    const blob = new Blob([result], { type: "text/markdown;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    
    // 取一個好聽的下載檔名
    const cleanDate = new Date().toISOString().slice(0, 10).replace(/-/g, "");
    link.setAttribute("download", `AI會議紀錄_${cleanDate}.md`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div id="ai-output-container" className="flex flex-col h-full bg-white rounded-xl border border-slate-200 shadow-xs">
      
      {/* 頂部標題與操作欄 */}
      <div id="output-header-bar" className="flex items-center justify-between px-5 py-3.5 border-b border-slate-100 bg-slate-50/50 rounded-t-xl">
        <div id="output-title-left" className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-violet-500 animate-pulse" />
          <span id="txt-output-title" className="font-semibold text-slate-800 text-sm">AI 精練紀要結果輸出</span>
        </div>

        {/* 複製與下載按鈕組 */}
        {result && !isGenerating && (
          <div id="output-op-buttons" className="flex items-center gap-2">
            <button
              id="btn-copy-result"
              onClick={handleCopy}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition ${
                copied 
                  ? "bg-emerald-50 text-emerald-700 border border-emerald-200" 
                  : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
              }`}
              title="複製全文為 Markdown 格式"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  <span>已複製</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>一鍵複製</span>
                </>
              )}
            </button>

            <button
              id="btn-download-result"
              onClick={handleDownload}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 text-xs font-medium cursor-pointer transition shadow-xs"
              title="下載 Markdown (.md) 檔案"
            >
              <Download className="w-3.5 h-3.5" />
              <span>匯出 MD 檔</span>
            </button>
          </div>
        )}
      </div>

      {/* 內文顯示區 */}
      <div id="output-viewport" className="flex-1 overflow-y-auto p-6 relative">
        {isGenerating ? (
          /* 極致精美骨架屏加載 */
          <div id="skeleton-loading-view" className="space-y-4 animate-pulse">
            <div id="ske-header" className="h-8 bg-slate-100 rounded-lg w-1/3"></div>
            <div id="ske-grid" className="grid grid-cols-2 gap-3 pb-4">
              <div id="ske-meta-1" className="h-10 bg-slate-100 rounded-lg"></div>
              <div id="ske-meta-2" className="h-10 bg-slate-100 rounded-lg"></div>
            </div>
            <div id="ske-title-1" className="h-6 bg-slate-100 rounded-lg w-1/4"></div>
            <div id="ske-body-1" className="space-y-2">
              <div id="ske-b1-l1" className="h-4 bg-slate-100 rounded-lg w-full"></div>
              <div id="ske-b1-l2" className="h-4 bg-slate-100 rounded-lg w-5/6"></div>
              <div id="ske-b1-l3" className="h-4 bg-slate-100 rounded-lg w-4/5"></div>
            </div>
            <div id="ske-title-2" className="h-6 bg-slate-100 rounded-lg w-1/5 mt-6"></div>
            <div id="ske-body-2" className="space-y-2">
              <div id="ske-b2-l1" className="h-4 bg-slate-100 rounded-lg w-11/12"></div>
              <div id="ske-b2-l2" className="h-4 bg-slate-100 rounded-lg w-full"></div>
              <div id="ske-b2-l3" className="h-4 bg-slate-100 rounded-lg w-3/4"></div>
            </div>
          </div>
        ) : result ? (
          /* Markdown 排版精緻美化 */
          <div id="rendered-markdown-root" className="markdown-body prose max-w-none text-slate-800 focus:outline-none">
            <Markdown>{result}</Markdown>
          </div>
        ) : (
          /* 休眠/空白狀態引導 */
          <div id="empty-state-view" className="h-full flex flex-col items-center justify-center text-center p-8 select-none">
            <div id="empty-state-icon" className="w-16 h-16 rounded-full bg-slate-50 flex items-center justify-center text-slate-400 mb-4 border border-slate-100 shadow-inner">
              <FileText className="w-7 h-7" />
            </div>
            <h3 id="empty-state-title" className="font-semibold text-slate-700 text-sm">目前無任何紀要結果</h3>
            <p id="empty-state-desc" className="text-xs text-slate-400 max-w-xs mt-1.5 leading-relaxed">
              請在左方貼上或匯入「會議逐字稿」，並點擊下方的「生成總結與翻譯」按鈕，AI 助理會高水準地為您提煉精準記錄。
            </p>
          </div>
        )}
      </div>

      {/* 底部小頁腳，指示匯出支援格式 */}
      {result && !isGenerating && (
        <div id="output-footer" className="px-5 py-2.5 bg-slate-50 border-t border-slate-100 text-[10px] text-slate-400 flex justify-between items-center rounded-b-xl">
          <span id="footer-tip">💡 提示：此 Markdown 報告可用任何文本編輯器或 Notion 直接預覽與編輯。</span>
          <span id="footer-lang-tag">系統語系：繁體中文 (Traditional Chinese)</span>
        </div>
      )}
    </div>
  );
}
