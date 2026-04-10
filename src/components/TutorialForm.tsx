import type { ChangeEvent, FormEvent } from "react";
import {
  DURATION_VALUES,
  FORM_TYPE_VALUES,
  MOOD_VALUES,
  STATUS_VALUES,
  type TutorialFormValues,
} from "../types";
import { Button } from "./Button";

interface TutorialFormProps {
  form: TutorialFormValues;
  currentYear: number;
  onChange: (patch: Partial<TutorialFormValues>) => void;
  onSubmit: () => void;
}

const inputClassName =
  "w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-200";

export function TutorialForm({ form, currentYear, onChange, onSubmit }: TutorialFormProps) {
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSubmit();
  };

  const handleTextChange =
    (field: keyof TutorialFormValues) =>
    (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
      onChange({ [field]: event.target.value } as Partial<TutorialFormValues>);
    };

  return (
    <form className="space-y-4" onSubmit={handleSubmit}>
      <div className="space-y-2">
        <label className="text-sm font-medium text-slate-700" htmlFor="tutorial-title">
          Title
        </label>
        <input
          id="tutorial-title"
          className={inputClassName}
          value={form.title}
          onChange={handleTextChange("title")}
          placeholder="Learn Rust by Building a CLI App"
          required
        />
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium text-slate-700" htmlFor="tutorial-url">
          URL
        </label>
        <input
          id="tutorial-url"
          className={inputClassName}
          value={form.url}
          onChange={handleTextChange("url")}
          placeholder="https://www.youtube.com/watch?v=..."
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-700" htmlFor="tutorial-year">
            Year
          </label>
          <input
            id="tutorial-year"
            className={inputClassName}
            type="number"
            min={2000}
            max={currentYear + 1}
            value={form.year}
            onChange={(event) =>
              onChange({ year: Number(event.target.value || currentYear) || currentYear })
            }
          />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-700" htmlFor="tutorial-topic">
            Topic
          </label>
          <input
            id="tutorial-topic"
            className={inputClassName}
            value={form.topic}
            onChange={handleTextChange("topic")}
            placeholder="Python, C#, DevOps..."
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-700" htmlFor="tutorial-mood">
            Mood
          </label>
          <select
            id="tutorial-mood"
            className={inputClassName}
            value={form.mood}
            onChange={handleTextChange("mood")}
          >
            {MOOD_VALUES.map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-700" htmlFor="tutorial-status">
            Status
          </label>
          <select
            id="tutorial-status"
            className={inputClassName}
            value={form.status}
            onChange={handleTextChange("status")}
          >
            {STATUS_VALUES.map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-700" htmlFor="tutorial-type">
            Type
          </label>
          <select
            id="tutorial-type"
            className={inputClassName}
            value={form.type}
            onChange={handleTextChange("type")}
          >
            {FORM_TYPE_VALUES.map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-700" htmlFor="tutorial-duration">
            Duration
          </label>
          <select
            id="tutorial-duration"
            className={inputClassName}
            value={form.duration}
            onChange={handleTextChange("duration")}
          >
            {DURATION_VALUES.map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
        </div>
      </div>

      <label className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
        <input
          type="checkbox"
          className="mt-1 h-4 w-4 rounded border-slate-300 text-teal-700 focus:ring-teal-500"
          checked={form.projectBased}
          onChange={(event) => onChange({ projectBased: event.target.checked })}
        />
        <span>
          <span className="block text-sm font-medium text-slate-800">Project-based</span>
          <span className="block text-sm text-slate-500">
            Turn this on for build-oriented tutorials.
          </span>
        </span>
      </label>

      <div className="space-y-2">
        <label className="text-sm font-medium text-slate-700" htmlFor="tutorial-notes">
          Notes
        </label>
        <textarea
          id="tutorial-notes"
          className={`${inputClassName} min-h-28`}
          value={form.notes}
          onChange={handleTextChange("notes")}
          placeholder="Why this one looks good, what stack it uses, whether it still seems current..."
        />
      </div>

      <Button type="submit" fullWidth>
        Add tutorial
      </Button>
    </form>
  );
}
