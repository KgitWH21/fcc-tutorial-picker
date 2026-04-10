import { starterTutorials } from "../data/starterTutorials";
import {
  DURATION_VALUES,
  FORM_TYPE_VALUES,
  MOOD_VALUES,
  STATUS_VALUES,
  type Settings,
  type Tutorial,
  type TutorialFormValues,
  type TutorialMood,
  type TutorialStatus,
} from "../types";

export const STORAGE_KEY = "fcc_tutorial_picker_v1";
export const SETTINGS_KEY = "fcc_tutorial_picker_settings_v1";
export const CURRENT_YEAR = new Date().getFullYear();

export const defaultSettings: Settings = {
  mood: "All",
  status: "All",
  search: "",
  topic: "All",
  type: "All",
  duration: "All",
  projectOnly: false,
  maxAge: 5,
  hideOld: true,
  sortBy: "newest",
};

export const emptyForm: TutorialFormValues = {
  status: "safe",
  mood: "fundamentals",
  title: "",
  url: "",
  year: CURRENT_YEAR,
  topic: "",
  type: "Full Course",
  projectBased: false,
  duration: "1h-2h",
  notes: "",
};

export function yearsOld(year: number) {
  return CURRENT_YEAR - Number(year);
}

export function randomItem<T>(items: T[]) {
  if (!items.length) {
    return null;
  }

  const index = Math.floor(Math.random() * items.length);
  return items[index] ?? null;
}

export function uid() {
  return `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

function coerceStatus(value: unknown): TutorialStatus {
  return STATUS_VALUES.includes(value as TutorialStatus) ? (value as TutorialStatus) : "safe";
}

function coerceMood(value: unknown): TutorialMood {
  return MOOD_VALUES.includes(value as TutorialMood) ? (value as TutorialMood) : "fundamentals";
}

function coerceDuration(value: unknown) {
  const normalized = String(value || "Unknown");
  return DURATION_VALUES.includes(normalized as (typeof DURATION_VALUES)[number])
    ? normalized
    : normalized;
}

function coerceType(value: unknown) {
  const normalized = String(value || "Full Course");
  return FORM_TYPE_VALUES.includes(normalized as (typeof FORM_TYPE_VALUES)[number])
    ? normalized
    : normalized;
}

export function normalizeTutorial(value: Partial<Tutorial> & Record<string, unknown>): Tutorial {
  return {
    id: String(value.id || uid()),
    title: String(value.title || "").trim(),
    url: String(value.url || "https://www.youtube.com/@freecodecamp").trim(),
    year: Number(value.year) || CURRENT_YEAR,
    topic: String(value.topic || "Unsorted").trim() || "Unsorted",
    type: coerceType(value.type),
    projectBased: Boolean(value.projectBased),
    duration: coerceDuration(value.duration),
    notes: String(value.notes || "").trim(),
    status: coerceStatus(value.status),
    mood: coerceMood(value.mood),
  };
}

export function loadTutorials() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);

    if (!raw) {
      return starterTutorials;
    }

    const parsed = JSON.parse(raw);

    if (!Array.isArray(parsed)) {
      return starterTutorials;
    }

    return parsed.map((item) => normalizeTutorial(item)).filter((item) => item.title);
  } catch {
    return starterTutorials;
  }
}

export function loadSettings() {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);

    if (!raw) {
      return defaultSettings;
    }

    return { ...defaultSettings, ...JSON.parse(raw) } satisfies Settings;
  } catch {
    return defaultSettings;
  }
}

export function saveTutorials(data: Tutorial[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export function saveSettings(data: Settings) {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(data));
}

export function buildTutorialFromForm(form: TutorialFormValues): Tutorial {
  return normalizeTutorial({
    ...form,
    id: uid(),
    title: form.title.trim(),
    url: form.url.trim() || "https://www.youtube.com/@freecodecamp",
    topic: form.topic.trim() || "Unsorted",
    notes: form.notes.trim(),
  });
}

export function uniqueValues(
  items: Tutorial[],
  key: "mood" | "status" | "topic" | "type" | "duration",
) {
  const values = Array.from(
    new Set(items.map((item) => item[key]).filter(Boolean)),
  ).sort((left, right) => String(left).localeCompare(String(right)));

  return ["All", ...values];
}
