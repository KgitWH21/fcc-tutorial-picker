export const STATUS_VALUES = ["safe", "caution", "obsolete"] as const;
export const MOOD_VALUES = [
  "fundamentals",
  "project",
  "weird build",
  "tooling",
  "data",
  "backend",
  "frontend",
  "systems",
] as const;
export const FORM_TYPE_VALUES = [
  "Full Course",
  "Course",
  "Project",
  "Tutorial",
  "Workshop",
  "Tooling",
] as const;
export const DURATION_VALUES = ["Under 1h", "1h-2h", "2h-4h", "4h+", "Unknown"] as const;
export const SORT_VALUES = ["newest", "oldest", "title", "topic"] as const;

export type TutorialStatus = (typeof STATUS_VALUES)[number];
export type TutorialMood = (typeof MOOD_VALUES)[number];
export type SortBy = (typeof SORT_VALUES)[number];

export interface Tutorial {
  id: string;
  title: string;
  url: string;
  year: number;
  topic: string;
  type: string;
  projectBased: boolean;
  duration: string;
  notes: string;
  status: TutorialStatus;
  mood: TutorialMood;
}

export interface Settings {
  mood: "All" | TutorialMood;
  status: "All" | TutorialStatus;
  search: string;
  topic: string;
  type: string;
  duration: string;
  projectOnly: boolean;
  maxAge: number;
  hideOld: boolean;
  sortBy: SortBy;
}

export interface TutorialFormValues {
  status: TutorialStatus;
  mood: TutorialMood;
  title: string;
  url: string;
  year: number;
  topic: string;
  type: string;
  projectBased: boolean;
  duration: string;
  notes: string;
}
