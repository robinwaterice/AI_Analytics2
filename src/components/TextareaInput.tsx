import React, { useRef, useState } from "react";
import { Trash2, Upload, FileSignature, CheckCircle2, ChevronRight, File } from "lucide-react";

interface TextareaInputProps {
  transcript: string;
  setTranscript: (text: string) => void;
  isGenerating: boolean;
  onSubmit: () => void;
  placeholder?: string;
}

export default function TextareaInput({
  transcript,
  setTranscript,
  isGenerating,
  onSubmit,
  placeholder = "請貼上會議原汁原味的逐字稿、聽寫筆記、對話紀錄或亂糟糟的草稿..."
}: TextareaInputProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState(false);

  // 統計字數與預估閱讀時間
  const wordCount = transcript.length;
  const lineCount = transcript.split("\n").filter(line => line.trim() !== "").length;
  const estReadTime = Math.ceil(wordCount / 400); // 正常人每分鐘看 400 字

  const handleClear = () => {
    if (isGenerating) return;
    if (window.confirm("確定要清空當前內容嗎？")) {
      setTranscript("");
    }
  };

  // 處理上傳檔案讀取
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    readFileContent(file);
  };

  const readFileContent = (file: File) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result;
      if (typeof content === "string") {
        setTranscript(content);
        setUploadSuccess(true);
        setTimeout(() => setUploadSuccess(false), 3000);
      }
    };
    reader.readAsText(file);
  };

  // 拖曳上傳
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    if (isGenerating) return;
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (isGenerating) return;
    const file = e.dataTransfer.files?.[0];
    if (file) {
      if (file.type === "text/plain" || file.name.endsWith(".txt") || file.name.endsWith(".md")) {
        readFileContent(file);
      } else {
        alert("⚠️ 僅支援讀取純文字檔案 (.txt, .md) 喔！");
      }
    }
  };

  return (
    <div id="transcript-input-container" className="flex flex-col gap-3 h-full">
      {/* 操作控制列 */}
      <div id="input-control-bar" className="flex items-center justify-between">
        <div id="input-title-wrap" className="flex items-center gap-2">
          <div id="input-bullet" className="w-2.5 h-2.5 rounded-full bg-indigo-600"></div>
          <span id="txt-input-title" className="font-semibold text-slate-700 text-sm">輸入逐字稿文本</span>
          <span id="txt-stats-tag" className="text-[10px] text-slate-400"> (支援拖放 txt/md 檔案上傳)</span>
        </div>

        <div id="input-actions-wrap" className="flex items-center gap-2">
          {/* 上傳檔案按鈕 */}
          <button
            id="btn-upload-file"
            type="button"
            disabled={isGenerating}
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 text-xs transition font-medium cursor-pointer"
          >
            {uploadSuccess ? (
              <>
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                <span className="text-emerald-600">載入成功</span>
              </>
            ) : (
              <>
                <Upload className="w-3.5 h-3.5 text-slate-400" />
                <span>匯入檔案</span>
              </>
            )}
          </button>
          <input
            id="hidden-file-input"
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept=".txt,.md,.log"
            className="hidden"
          />

          {/* 清除按鈕 */}
          {transcript.length > 0 && (
            <button
              id="btn-clear-transcript"
              type="button"
              disabled={isGenerating}
              onClick={handleClear}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-rose-500 hover:text-rose-700 hover:bg-rose-50 text-xs transition font-medium cursor-pointer"
              title="清除現有內容"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>清空</span>
            </button>
          )}
        </div>
      </div>

      {/* 拖曳感應文字區 */}
      <div
        id="drag-drop-zone-wrapper"
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`relative flex-1 flex flex-col rounded-xl border-2 transition duration-200 ${
          isDragging 
            ? "border-indigo-500 bg-indigo-50/50" 
            : "border-slate-200 bg-slate-50 focus-within:border-indigo-500 focus-within:bg-white"
        }`}
      >
        <textarea
          id="textarea-transcript"
          value={transcript}
          onChange={(e) => setTranscript(e.target.value)}
          disabled={isGenerating}
          placeholder={placeholder}
          className="w-full flex-1 p-4 bg-transparent text-slate-700 text-sm placeholder-slate-400 outline-none resize-none font-sans leading-relaxed"
        />

        {/* 拖放覆蓋層 */}
        {isDragging && (
          <div id="drag-overlay" className="absolute inset-0 bg-indigo-600/10 backdrop-blur-xs flex flex-col items-center justify-center rounded-xl pointer-events-none border border-indigo-500 border-dashed">
            <div id="drag-overlay-circle" className="w-14 h-14 rounded-full bg-white flex items-center justify-center text-indigo-600 shadow-md mb-2">
              <Upload className="w-6 h-6 animate-bounce" />
            </div>
            <p id="drag-overlay-title" className="text-sm font-semibold text-indigo-900">將您的會議純文字檔放至此處</p>
            <p id="drag-overlay-sub" className="text-xs text-indigo-700 mt-1">支援讀取 .txt 與 .md 檔案格式</p>
          </div>
        )}

        {/* 底部數據與統計條 */}
        <div id="textarea-footer" className="flex items-center justify-between px-4 py-2 bg-slate-100 border-t border-slate-200/80 rounded-b-xl text-[11px] text-slate-500 font-mono">
          <div id="stats-block-words" className="flex items-center gap-3">
            <span>
              總長度: <strong className="text-slate-700 font-bold">{wordCount.toLocaleString()}</strong> 字元
            </span>
            <span>
              有效段落: <strong className="text-slate-700 font-bold">{lineCount}</strong> 行
            </span>
          </div>
          <div id="stats-block-time">
            預估閱讀時間: <strong className="text-indigo-600 font-semibold">{estReadTime}</strong> 分鐘
          </div>
        </div>
      </div>

      {/* 提交執行極致巨型按鈕 */}
      <button
        id="btn-submit-generate"
        type="button"
        disabled={isGenerating || transcript.trim().length === 0}
        onClick={onSubmit}
        className={`w-full py-4 px-6 rounded-xl font-semibold text-sm transition shadow-lg shadow-indigo-100 flex items-center justify-center gap-2 cursor-pointer ${
          transcript.trim().length === 0
            ? "bg-slate-200 text-slate-400 cursor-not-allowed shadow-none"
            : isGenerating
            ? "bg-slate-300 text-slate-500 shadow-none"
            : "bg-indigo-600 hover:bg-indigo-700 text-white shadow-indigo-600/20 active:scale-[0.99]"
        }`}
      >
        {isGenerating ? (
          <div id="loading-spinner-wrapper" className="flex items-center gap-2">
            <svg id="svg-spinner" className="animate-spin h-5 w-5 text-indigo-600" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
            <span id="txt-loading-msg" className="text-indigo-900 font-medium">AI 魔法大腦正在努力提煉中... 預計 10 秒內完成 ⚡</span>
          </div>
        ) : (
          <>
            <FileSignature className="w-4 h-4" />
            <span>生成總結與翻譯</span>
            <ChevronRight className="w-4 h-4" />
          </>
        )}
      </button>
    </div>
  );
}
