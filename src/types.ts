export type MeetingType = "weekly" | "brief" | "client" | "technical" | "brainstorm";
export type SummaryLength = "comprehensive" | "listOnly" | "simple";
export type MeetingTone = "professional" | "actionOriented" | "objective";
export type TranslationLang = "none" | "en" | "ja" | "ko" | "zh";

export interface GenerationSettings {
  meetingType: MeetingType;
  summaryLength: SummaryLength;
  tone: MeetingTone;
  translationLang: TranslationLang;
  additionalFocus: string;
}

export interface HistoryItem {
  id: string;
  title: string;
  date: string;
  transcript: string;
  settings: GenerationSettings;
  result: string;
}
