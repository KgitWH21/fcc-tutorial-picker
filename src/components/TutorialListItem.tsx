import { yearsOld } from "../lib/tutorials";
import type { Tutorial } from "../types";
import { Badge } from "./Badge";
import { Button } from "./Button";

interface TutorialListItemProps {
  tutorial: Tutorial;
  maxAge: number;
  onSelect: (tutorial: Tutorial) => void;
  onRemove: (id: string) => void;
}

export function TutorialListItem({
  tutorial,
  maxAge,
  onSelect,
  onRemove,
}: TutorialListItemProps) {
  const isOld = yearsOld(tutorial.year) > maxAge;

  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="space-y-3">
          <div>
            <h3 className="text-lg font-semibold text-slate-900">{tutorial.title}</h3>
            <p className="mt-1 text-sm text-slate-500">
              {tutorial.year} | {tutorial.topic} | {tutorial.type}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Badge tone="accent">{tutorial.topic}</Badge>
            <Badge>{tutorial.type}</Badge>
            <Badge>{tutorial.duration}</Badge>
            <Badge>{tutorial.year}</Badge>
            {tutorial.projectBased ? <Badge tone="accent">Project</Badge> : null}
            <Badge tone="accent">{tutorial.mood}</Badge>
            {tutorial.status === "safe" ? <Badge tone="accent">Safe</Badge> : null}
            {tutorial.status === "caution" ? <Badge tone="warning">Caution</Badge> : null}
            {tutorial.status === "obsolete" ? <Badge tone="danger">Obsolete</Badge> : null}
            {isOld ? <Badge tone="danger">Old</Badge> : null}
          </div>

          {tutorial.notes ? <p className="text-sm leading-6 text-slate-600">{tutorial.notes}</p> : null}
        </div>

        <div className="flex flex-wrap gap-2 lg:justify-end">
          <Button variant="secondary" onClick={() => onSelect(tutorial)}>
            Select
          </Button>
          <a
            className="inline-flex items-center justify-center rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-900 transition hover:bg-slate-50"
            href={tutorial.url}
            target="_blank"
            rel="noreferrer"
          >
            Open
          </a>
          <Button variant="ghost" onClick={() => onRemove(tutorial.id)}>
            Remove
          </Button>
        </div>
      </div>
    </article>
  );
}
