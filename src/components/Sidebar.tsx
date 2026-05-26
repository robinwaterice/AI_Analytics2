import { 
  Briefcase, 
  Settings, 
  Zap, 
  BookOpen, 
  FileText, 
  Globe, 
  Flame, 
  Sparkles, 
  ChevronRight,
  Cpu
} from "lucide-react";
import { GenerationSettings, MeetingType, SummaryLength, MeetingTone, TranslationLang, AIServiceProvider } from "../types";
import { EXAMPLES, ExampleTemplate } from "./Templates";

interface SidebarProps {
  settings: GenerationSettings;
  setSettings: (settings: GenerationSettings) => void;
  onSelectTemplate: (template: ExampleTemplate) => void;
  isGenerating: boolean;
}

export default function Sidebar({ settings, setSettings, onSelectTemplate, isGenerating }: SidebarProps) {
  
  const handleSettingChange = <K extends keyof GenerationSettings>(key: K, value: GenerationSettings[K]) => {
    if (isGenerating) return;
    setSettings({
      ...settings,
      [key]: value
    });
  };

  return (
    <aside id="sidebar-panel" className="w-full lg:w-80 bg-slate-900 text-white flex flex-col border-r border-slate-800 shrink-0 h-full overflow-y-auto">
      {/* 側邊欄標題列 */}
      <div id="sidebar-header" className="p-5 border-b border-slate-800 flex items-center gap-2">
        <div id="sidebar-icon-wrap" className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white shadow-lg shadow-indigo-500/30">
          <Settings className="w-4 h-4 animate-spin-slow" />
        </div>
        <div>
          <h2 id="sidebar-title" className="font-semibold text-slate-100 tracking-wide text-sm">生成微調設定</h2>
          <p id="sidebar-sub" className="text-xs text-slate-400">自訂 AI 會議紀要提取邏輯</p>
        </div>
      </div>

      <div id="sidebar-content" className="p-5 flex flex-col gap-6">
        {/* AI 服務提供商 */}
        <div id="set-ai-provider" className="flex flex-col gap-2">
          <label id="lbl-ai-provider" className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <Cpu className="w-3.5 h-3.5 text-indigo-400" />
            AI 服務提供商
          </label>
          <div id="group-ai-provider" className="grid grid-cols-2 gap-2">
            {[
              { id: "gemini", label: "Google Gemini", desc: "gemini-2.5-flash-lite", activeClass: "border-indigo-500 text-indigo-300 bg-slate-800/80" },
              { id: "nvidia", label: "NVIDIA Nemotron", desc: "nemotron-mini-4b", activeClass: "border-emerald-500 text-emerald-300 bg-slate-800/80" }
            ].map((item) => (
              <button
                key={item.id}
                id={`btn-provider-${item.id}`}
                onClick={() => handleSettingChange("aiProvider", item.id as AIServiceProvider)}
                disabled={isGenerating}
                className={`w-full text-center p-2 rounded-lg border text-xs transition duration-200 cursor-pointer ${
                  settings.aiProvider === item.id
                    ? item.activeClass
                    : "bg-slate-950/40 border-slate-800 text-slate-300 hover:bg-slate-800/40 hover:border-slate-700"
                }`}
              >
                <div className="font-semibold">{item.label}</div>
                <div className="text-[9px] text-slate-500 mt-0.5">{item.desc}</div>
              </button>
            ))}
          </div>
        </div>

        {/* 會議類型 */}
        <div id="set-meeting-type" className="flex flex-col gap-2">
          <label id="lbl-meeting-type" className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <Briefcase className="w-3.5 h-3.5 text-indigo-400" />
            會議性質類型
          </label>
          <div id="group-meeting-type" className="grid grid-cols-1 gap-1.5">
            {[
              { id: "weekly", label: "例行週會 / 月會", desc: "關注進度與次週計畫" },
              { id: "brief", label: "快速立會 / 彙報", desc: "直接列結論，簡潔有力" },
              { id: "client", label: "客戶拜訪 / 商務商談", desc: "重客戶反饋與商務共識" },
              { id: "technical", label: "技術研討 / 架構審查", desc: "著重細部邏輯、除錯決策" },
              { id: "brainstorm", label: "腦力激盪 / 創意提案", desc: "盤點創意點子與可行性" }
            ].map((item) => (
              <button
                key={item.id}
                id={`btn-type-${item.id}`}
                onClick={() => handleSettingChange("meetingType", item.id as MeetingType)}
                disabled={isGenerating}
                className={`w-full text-left p-2.5 rounded-lg border text-xs transition duration-200 cursor-pointer ${
                  settings.meetingType === item.id
                    ? "bg-slate-800/80 border-indigo-500 text-indigo-300 shadow-sm"
                    : "bg-slate-950/40 border-slate-800 text-slate-300 hover:bg-slate-800/40 hover:border-slate-700"
                }`}
              >
                <div id={`txt-type-label-${item.id}`} className="font-medium">{item.label}</div>
                <div id={`txt-type-desc-${item.id}`} className="text-[10px] text-slate-500 mt-0.5">{item.desc}</div>
              </button>
            ))}
          </div>
        </div>

        {/* 筆記詳細度 */}
        <div id="set-summary-len" className="flex flex-col gap-2">
          <label id="lbl-summary-len" className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <FileText className="w-3.5 h-3.5 text-indigo-400" />
            紀要詳細度
          </label>
          <div id="group-summary-len" className="grid grid-cols-3 gap-1">
            {[
              { id: "comprehensive", label: "詳盡版", tooltip: "高度豐富" },
              { id: "simple", label: "精準版", tooltip: "長度適中" },
              { id: "listOnly", label: "清單版", tooltip: "純要點" }
            ].map((item) => (
              <button
                key={item.id}
                id={`btn-len-${item.id}`}
                onClick={() => handleSettingChange("summaryLength", item.id as SummaryLength)}
                disabled={isGenerating}
                className={`py-2 px-1 rounded-lg text-[11px] font-medium transition text-center cursor-pointer border ${
                  settings.summaryLength === item.id
                    ? "bg-indigo-600 border-indigo-500 text-white shadow"
                    : "bg-slate-950/40 border-slate-800 text-slate-300 hover:bg-slate-800/40 hover:border-slate-700"
                }`}
                title={item.tooltip}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* 語氣風格 */}
        <div id="set-tone" className="flex flex-col gap-2">
          <label id="lbl-tone" className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <Zap className="w-3.5 h-3.5 text-indigo-400" />
            內容語氣風格
          </label>
          <select
            id="select-tone"
            value={settings.tone}
            onChange={(e) => handleSettingChange("tone", e.target.value as MeetingTone)}
            disabled={isGenerating}
            className="w-full bg-slate-950 border border-slate-800 text-slate-300 text-xs rounded-lg p-2.5 outline-none focus:border-indigo-500"
          >
            <option value="professional">💼 專業商務 (嚴謹大方、冷靜客觀)</option>
            <option value="actionOriented">⚡ 行動導向 (著重待辦落實與指派時間)</option>
            <option value="objective">⚖️ 客觀記敘 (忠實呈現多方論點平衡)</option>
          </select>
        </div>

        {/* 翻譯目標外語 */}
        <div id="set-translation" className="flex flex-col gap-2">
          <label id="lbl-translation" className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <Globe className="w-3.5 h-3.5 text-indigo-400" />
            多國語言翻譯對照
          </label>
          <select
            id="select-translation"
            value={settings.translationLang}
            onChange={(e) => handleSettingChange("translationLang", e.target.value as TranslationLang)}
            disabled={isGenerating}
            className="w-full bg-slate-950 border border-slate-800 text-slate-300 text-xs rounded-lg p-2.5 outline-none focus:border-indigo-500"
          >
            <option value="none">❌ 不需要額外翻譯 (僅輸出繁體中文)</option>
            <option value="en">🇺🇸 加值翻譯：英文 (English)</option>
            <option value="ja">🇯🇵 加值翻譯：日文 (日本語)</option>
            <option value="ko">🇰🇷 加值翻譯：韓文 (한국어)</option>
            <option value="zh">🇨🇳 加值翻譯：簡體中文 (简体中文)</option>
          </select>
        </div>

        {/* 額外焦點 */}
        <div id="set-additional-focus" className="flex flex-col gap-2">
          <label id="lbl-additional-focus" className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <Flame className="w-3.5 h-3.5 text-indigo-400" />
            自訂產出焦點 (選填)
          </label>
          <textarea
            id="textarea-additional-focus"
            value={settings.additionalFocus}
            onChange={(e) => handleSettingChange("additionalFocus", e.target.value)}
            disabled={isGenerating}
            placeholder="例如：請著重在 6 月份預算討論，或多關注某位講者的發言..."
            className="w-full h-18 bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-slate-300 placeholder-slate-600 outline-none focus:border-indigo-500 resize-none"
          />
        </div>

        {/* 範本快捷區 */}
        <div id="templates-section" className="border-t border-slate-800 pt-5 flex flex-col gap-2">
          <label id="lbl-templates" className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <BookOpen className="w-3.5 h-3.5 text-indigo-400" />
            貼心逐字稿測試範本
          </label>
          <p id="templates-desc" className="text-[10px] text-slate-500 mb-1">
            沒有準備好的會議記錄嗎？點擊下方範本即可快速代入測試！
          </p>
          <div id="templates-btns" className="flex flex-col gap-2">
            {EXAMPLES.map((example) => (
              <button
                key={example.id}
                id={`btn-example-${example.id}`}
                onClick={() => onSelectTemplate(example)}
                disabled={isGenerating}
                className="w-full text-left p-2.5 rounded-lg border border-slate-800 bg-slate-950/50 hover:bg-slate-800/60 hover:border-slate-700 transition cursor-pointer flex items-center justify-between group"
              >
                <div>
                  <div id={`txt-example-name-${example.id}`} className="text-xs text-indigo-300 font-medium group-hover:text-indigo-200 transition">
                    {example.name}
                  </div>
                  <div id={`txt-example-desc-${example.id}`} className="text-[10px] text-slate-500 group-hover:text-slate-400 mt-0.5 line-clamp-1">
                    {example.description}
                  </div>
                </div>
                <ChevronRight className="w-3.5 h-3.5 text-slate-600 group-hover:text-indigo-400 group-hover:translate-x-0.5 transition" />
              </button>
            ))}
          </div>
        </div>
      </div>
    </aside>
  );
}
