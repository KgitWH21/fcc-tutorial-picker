import { useEffect, useMemo, useState } from "react";
import { Badge } from "./components/Badge";
import { Button } from "./components/Button";
import { Panel } from "./components/Panel";
import { TutorialForm } from "./components/TutorialForm";
import { TutorialListItem } from "./components/TutorialListItem";
import { starterTutorials } from "./data/starterTutorials";
import {
  CURRENT_YEAR,
  buildTutorialFromForm,
  emptyForm,
  loadSettings,
  loadTutorials,
  normalizeTutorial,
  randomItem,
  saveSettings,
  saveTutorials,
  uniqueValues,
  yearsOld,
} from "./lib/tutorials";
import {
  DURATION_VALUES,
  SORT_VALUES,
  type Settings,
  type Tutorial,
  type TutorialFormValues,
} from "./types";

const inputClassName =
  "w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-200";

const emptyImportExample = `[
  {
    "title": "Build a Snake Game with Python",
    "url": "https://www.youtube.com/watch?v=...",
    "year": 2025,
    "topic": "Python",
    "type": "Project",
    "projectBased": true,
    "duration": "1h-2h",
    "status": "safe",
    "mood": "weird build",
    "notes": "Good weekend build"
  }
]`;

function exportJsonFile(data: Tutorial[]) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "freecodecamp-tutorials.json";
  link.click();
  URL.revokeObjectURL(url);
}

function App() {
  const [tutorials, setTutorials] = useState<Tutorial[]>(() => loadTutorials());
  const [settings, setSettings] = useState<Settings>(() => loadSettings());
  const [selected, setSelected] = useState<Tutorial | null>(null);
  const [form, setForm] = useState<TutorialFormValues>(emptyForm);
  const [showImport, setShowImport] = useState(false);
  const [importText, setImportText] = useState("");
  const [importError, setImportError] = useState("");
  const [importSuccess, setImportSuccess] = useState("");

  useEffect(() => {
    saveTutorials(tutorials);
  }, [tutorials]);

  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  useEffect(() => {
    if (selected && !tutorials.some((item) => item.id === selected.id)) {
      setSelected(null);
    }
  }, [selected, tutorials]);

  const moods = useMemo(() => uniqueValues(tutorials, "mood"), [tutorials]);
  const statuses = useMemo(() => uniqueValues(tutorials, "status"), [tutorials]);
  const topics = useMemo(() => uniqueValues(tutorials, "topic"), [tutorials]);
  const types = useMemo(() => uniqueValues(tutorials, "type"), [tutorials]);
  const durations = useMemo(() => uniqueValues(tutorials, "duration"), [tutorials]);

  const filtered = useMemo(() => {
    const query = settings.search.trim().toLowerCase();
    const results = tutorials.filter((tutorial) => {
      const matchesSearch = !query
        ? true
        : [tutorial.title, tutorial.topic, tutorial.type, tutorial.notes]
            .filter(Boolean)
            .some((field) => field.toLowerCase().includes(query));

      if (!matchesSearch) {
        return false;
      }

      if (settings.mood !== "All" && tutorial.mood !== settings.mood) {
        return false;
      }

      if (settings.status !== "All" && tutorial.status !== settings.status) {
        return false;
      }

      if (settings.topic !== "All" && tutorial.topic !== settings.topic) {
        return false;
      }

      if (settings.type !== "All" && tutorial.type !== settings.type) {
        return false;
      }

      if (settings.duration !== "All" && tutorial.duration !== settings.duration) {
        return false;
      }

      if (settings.projectOnly && !tutorial.projectBased) {
        return false;
      }

      if (settings.hideOld && yearsOld(tutorial.year) > Number(settings.maxAge)) {
        return false;
      }

      return true;
    });

    results.sort((left, right) => {
      if (settings.sortBy === "newest") {
        return right.year - left.year || left.title.localeCompare(right.title);
      }

      if (settings.sortBy === "oldest") {
        return left.year - right.year || left.title.localeCompare(right.title);
      }

      if (settings.sortBy === "title") {
        return left.title.localeCompare(right.title);
      }

      return `${left.topic} ${left.title}`.localeCompare(`${right.topic} ${right.title}`);
    });

    return results;
  }, [settings, tutorials]);

  const stats = useMemo(() => {
    const fresh = tutorials.filter((tutorial) => yearsOld(tutorial.year) <= 5).length;
    const stale = tutorials.filter((tutorial) => yearsOld(tutorial.year) > 5).length;
    const projects = tutorials.filter((tutorial) => tutorial.projectBased).length;
    const safe = tutorials.filter((tutorial) => tutorial.status === "safe").length;
    const caution = tutorials.filter((tutorial) => tutorial.status === "caution").length;

    return {
      total: tutorials.length,
      fresh,
      stale,
      projects,
      safe,
      caution,
    };
  }, [tutorials]);

  const updateSetting = <K extends keyof Settings>(key: K, value: Settings[K]) => {
    setSettings((previous) => ({ ...previous, [key]: value }));
  };

  const updateForm = (patch: Partial<TutorialFormValues>) => {
    setForm((previous) => ({ ...previous, ...patch }));
  };

  const pickRandom = () => {
    setSelected(randomItem(filtered));
  };

  const addTutorial = () => {
    if (!form.title.trim()) {
      return;
    }

    const entry = buildTutorialFromForm(form);
    setTutorials((previous) => [entry, ...previous]);
    setForm({ ...emptyForm, year: CURRENT_YEAR });
  };

  const removeTutorial = (id: string) => {
    setTutorials((previous) => previous.filter((tutorial) => tutorial.id !== id));
  };

  const resetToStarter = () => {
    setTutorials(starterTutorials.map((tutorial) => ({ ...tutorial })));
    setSelected(null);
    setImportError("");
    setImportSuccess("");
  };

  const importJson = () => {
    try {
      const parsed = JSON.parse(importText) as unknown;

      if (!Array.isArray(parsed)) {
        throw new Error("JSON must be an array.");
      }

      const cleaned = parsed
        .filter(
          (item): item is Record<string, unknown> =>
            typeof item === "object" && item !== null && !Array.isArray(item),
        )
        .map((item) => normalizeTutorial(item))
        .filter((item) => item.title);

      setTutorials(cleaned);
      setImportText("");
      setShowImport(false);
      setSelected(null);
      setImportError("");
      setImportSuccess(`Imported ${cleaned.length} tutorial${cleaned.length === 1 ? "" : "s"}.`);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown import error.";
      setImportSuccess("");
      setImportError(`Import failed: ${message}`);
    }
  };

  const filterSummary = `${filtered.length} tutorial${filtered.length === 1 ? "" : "s"} match your current settings.`;

  return (
    <div className="min-h-screen px-4 py-6 md:px-8 md:py-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-6 rounded-[2rem] border border-white/70 bg-white/85 p-6 shadow-sm backdrop-blur">
          <div className="flex flex-col gap-6 xl:flex-row xl:items-end xl:justify-between">
            <div className="max-w-3xl">
              <p className="text-sm font-semibold uppercase tracking-[0.24em] text-teal-700">
                Local Study Picker
              </p>
              <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950 md:text-4xl">
                freeCodeCamp Tutorial Picker
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600 md:text-base">
                A practical local browser for freeCodeCamp-style tutorials, with freshness filters,
                a randomizer, and a judgment layer that makes stale or questionable material easy to
                sidestep.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:min-w-[28rem]">
              <StatCard label="Total" value={stats.total} />
              <StatCard label="Fresh (<=5 years)" value={stats.fresh} />
              <StatCard label="Older" value={stats.stale} />
              <StatCard label="Projects" value={stats.projects} />
              <StatCard label="Safe to study" value={stats.safe} />
              <StatCard label="Use caution" value={stats.caution} />
            </div>
          </div>
        </div>

        <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
          <div className="space-y-6">
            <Panel
              title="Filters"
              description="Use this to strip out stale material, narrow by topic or mood, and bias toward recent tutorials by default."
            >
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                <div className="space-y-2 xl:col-span-3">
                  <label className="text-sm font-medium text-slate-700" htmlFor="search">
                    Search
                  </label>
                  <input
                    id="search"
                    className={inputClassName}
                    value={settings.search}
                    onChange={(event) => updateSetting("search", event.target.value)}
                    placeholder="Python, drone, React, game dev, data..."
                  />
                </div>

                <SelectField
                  id="mood"
                  label="Mood"
                  value={settings.mood}
                  options={moods}
                  onChange={(value) => updateSetting("mood", value as Settings["mood"])}
                />
                <SelectField
                  id="status"
                  label="Status"
                  value={settings.status}
                  options={statuses}
                  onChange={(value) => updateSetting("status", value as Settings["status"])}
                />
                <SelectField
                  id="topic"
                  label="Topic"
                  value={settings.topic}
                  options={topics}
                  onChange={(value) => updateSetting("topic", value)}
                />
                <SelectField
                  id="type"
                  label="Type"
                  value={settings.type}
                  options={types}
                  onChange={(value) => updateSetting("type", value)}
                />
                <SelectField
                  id="duration"
                  label="Duration"
                  value={settings.duration}
                  options={durations}
                  onChange={(value) => updateSetting("duration", value)}
                />
                <SelectField
                  id="sort"
                  label="Sort"
                  value={settings.sortBy}
                  options={SORT_VALUES.map((value) => ({
                    label: sortLabel(value),
                    value,
                  }))}
                  onChange={(value) => updateSetting("sortBy", value as Settings["sortBy"])}
                />

                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700" htmlFor="max-age">
                    Max age in years
                  </label>
                  <input
                    id="max-age"
                    className={inputClassName}
                    type="number"
                    min={0}
                    max={20}
                    value={settings.maxAge}
                    onChange={(event) =>
                      updateSetting("maxAge", Number(event.target.value || 5) || 5)
                    }
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700" htmlFor="duration-hint">
                    Duration guide
                  </label>
                  <div
                    id="duration-hint"
                    className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm leading-6 text-slate-600"
                  >
                    {DURATION_VALUES.join(" | ")}
                  </div>
                </div>

                <label className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4 md:col-span-2 xl:col-span-3">
                  <input
                    type="checkbox"
                    className="mt-1 h-4 w-4 rounded border-slate-300 text-teal-700 focus:ring-teal-500"
                    checked={settings.hideOld}
                    onChange={(event) => updateSetting("hideOld", event.target.checked)}
                  />
                  <span>
                    <span className="block text-sm font-medium text-slate-800">
                      Hide stale tutorials
                    </span>
                    <span className="block text-sm text-slate-500">
                      Default is on. This hides anything older than your age cutoff.
                    </span>
                  </span>
                </label>

                <label className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4 md:col-span-2 xl:col-span-3">
                  <input
                    type="checkbox"
                    className="mt-1 h-4 w-4 rounded border-slate-300 text-teal-700 focus:ring-teal-500"
                    checked={settings.projectOnly}
                    onChange={(event) => updateSetting("projectOnly", event.target.checked)}
                  />
                  <span>
                    <span className="block text-sm font-medium text-slate-800">
                      Project-based only
                    </span>
                    <span className="block text-sm text-slate-500">
                      Useful when you want builds instead of purely explanatory material.
                    </span>
                  </span>
                </label>

                <div className="flex flex-wrap gap-3 xl:col-span-3">
                  <Button onClick={pickRandom}>Pick one for me</Button>
                  <Button variant="secondary" onClick={() => setSelected(null)}>
                    Clear selection
                  </Button>
                </div>
              </div>
            </Panel>

            <Panel title="Filtered results" description={filterSummary}>
              <div className="space-y-3">
                {filtered.map((tutorial) => (
                  <TutorialListItem
                    key={tutorial.id}
                    tutorial={tutorial}
                    maxAge={settings.maxAge}
                    onSelect={setSelected}
                    onRemove={removeTutorial}
                  />
                ))}

                {!filtered.length ? (
                  <div className="rounded-2xl border border-dashed border-slate-300 bg-white/80 px-5 py-8 text-center text-sm leading-6 text-slate-500">
                    No tutorials match those filters. Loosen the age cutoff or switch off
                    project-only mode.
                  </div>
                ) : null}
              </div>
            </Panel>
          </div>

          <div className="space-y-6">
            <Panel
              title="Today's pick"
              description="Use the randomizer after filtering by freshness, topic, mood, or project type."
            >
              {selected ? (
                <div className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50 p-5">
                  <div>
                    <h2 className="text-2xl font-semibold text-slate-950">{selected.title}</h2>
                    <p className="mt-2 text-sm text-slate-600">
                      {selected.year} | {selected.topic} | {selected.type} | {selected.duration}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <Badge tone="accent">{selected.topic}</Badge>
                    <Badge>{selected.year}</Badge>
                    <Badge>{selected.duration}</Badge>
                    <Badge>{selected.type}</Badge>
                    <Badge tone="accent">{selected.mood}</Badge>
                    {selected.projectBased ? <Badge tone="accent">Project</Badge> : null}
                    {selected.status === "safe" ? <Badge tone="accent">Safe</Badge> : null}
                    {selected.status === "caution" ? <Badge tone="warning">Caution</Badge> : null}
                    {selected.status === "obsolete" ? <Badge tone="danger">Obsolete</Badge> : null}
                  </div>

                  <p className="text-sm leading-7 text-slate-600">
                    {selected.notes ||
                      "No notes yet. Add your own note if you want to remember why this looked worth doing."}
                  </p>

                  <div className="flex flex-wrap gap-3">
                    <a
                      className="inline-flex items-center justify-center rounded-xl border border-transparent bg-teal-700 px-4 py-2 text-sm font-medium text-white transition hover:bg-teal-800"
                      href={selected.url}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Open tutorial
                    </a>
                    <Button variant="secondary" onClick={pickRandom}>
                      Reroll
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-white/80 px-5 py-8 text-center text-sm leading-6 text-slate-500">
                  Nothing selected yet. Filter the list and hit <strong>Pick one for me</strong>.
                </div>
              )}
            </Panel>

            <Panel
              title="Add a tutorial"
              description="Fast manual entry so you can grow your own curated list over time."
            >
              <TutorialForm
                form={form}
                currentYear={CURRENT_YEAR}
                onChange={updateForm}
                onSubmit={addTutorial}
              />
            </Panel>

            <Panel
              title="Import / export"
              description="Use JSON so you can keep a curated list without rebuilding it from scratch."
            >
              <div className="space-y-4">
                <div className="flex flex-wrap gap-3">
                  <Button variant="secondary" onClick={() => exportJsonFile(tutorials)}>
                    Export JSON
                  </Button>
                  <Button variant="secondary" onClick={() => setShowImport((value) => !value)}>
                    {showImport ? "Hide import" : "Show import"}
                  </Button>
                  <Button variant="ghost" onClick={resetToStarter}>
                    Reset starter data
                  </Button>
                </div>

                {importSuccess ? (
                  <p className="rounded-2xl border border-teal-200 bg-teal-50 px-4 py-3 text-sm text-teal-800">
                    {importSuccess}
                  </p>
                ) : null}

                {importError ? (
                  <p className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    {importError}
                  </p>
                ) : null}

                {showImport ? (
                  <div className="space-y-3 border-t border-slate-200 pt-4">
                    <p className="text-sm leading-6 text-slate-600">
                      Paste an array of objects with fields like <code>title</code>, <code>url</code>,{" "}
                      <code>year</code>, <code>topic</code>, <code>type</code>, <code>projectBased</code>,{" "}
                      <code>duration</code>, <code>notes</code>, <code>status</code>, and <code>mood</code>.
                    </p>
                    <textarea
                      className={`${inputClassName} min-h-56 font-mono`}
                      value={importText}
                      onChange={(event) => setImportText(event.target.value)}
                      placeholder={emptyImportExample}
                    />
                    <Button onClick={importJson}>Replace current list with imported JSON</Button>
                  </div>
                ) : null}
              </div>
            </Panel>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
      <p className="text-sm text-slate-500">{label}</p>
      <p className="mt-1 text-2xl font-semibold text-slate-900">{value}</p>
    </div>
  );
}

function sortLabel(value: Settings["sortBy"]) {
  switch (value) {
    case "newest":
      return "Newest first";
    case "oldest":
      return "Oldest first";
    case "title":
      return "Title";
    case "topic":
      return "Topic";
    default:
      return value;
  }
}

function SelectField({
  id,
  label,
  value,
  options,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  options: string[] | Array<{ label: string; value: string }>;
  onChange: (value: string) => void;
}) {
  const normalizedOptions = options.map((option) =>
    typeof option === "string" ? { label: option, value: option } : option,
  );

  return (
    <div className="space-y-2">
      <label className="text-sm font-medium text-slate-700" htmlFor={id}>
        {label}
      </label>
      <select
        id={id}
        className={inputClassName}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      >
        {normalizedOptions.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}

export default App;
