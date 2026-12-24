import { type DragEvent, type RefObject, useState } from "react";
import { MAX_SEMESTERS, type Module, type Plan } from "../data/types";
import { Num } from "./Num";
import { SemesterSelect } from "./SemesterSelect";

export function SemesterBoard({
  modules, plan, semesterCount, warnings = {}, onPlace, onSemesterCountChange, ref,
}: {
  modules: Module[]; plan: Plan; semesterCount: number;
  /** What is wrong with a semester, by its number. */
  warnings?: Record<number, string>;
  onPlace: (code: string, semester: number | null, from?: DOMRect) => void;
  onSemesterCountChange: (count: number) => void;
  ref?: RefObject<HTMLElement | null>;
}) {
  const [target, setTarget] = useState<number | null>(null);

  const byCode = new Map(modules.map((m) => [m.code, m]));
  const buckets: Module[][] = Array.from({ length: semesterCount + 1 }, () => []);
  for (const [code, semester] of Object.entries(plan)) {
    const mod = byCode.get(code);
    if (mod) (buckets[semester] ?? buckets[0]).push(mod);
  }

  const drop = (e: DragEvent, semester: number) => {
    e.preventDefault();
    setTarget(null);
    const code = e.dataTransfer.getData("text/plain");
    if (byCode.has(code)) onPlace(code, semester, new DOMRect(e.clientX - 24, e.clientY - 20));
  };

  const dropzone = (label: string, semester: number) => (
    <section
      key={semester} aria-label={label} className={target === semester ? "dropzone is-target" : "dropzone"}
      onDragOver={(e) => { e.preventDefault(); setTarget(semester); }}
      onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setTarget(null); }}
      onDrop={(e) => drop(e, semester)}
    >
      <h3 data-glide={label}>
        {label}
        <span><Num value={buckets[semester].reduce((sum, m) => sum + m.ects, 0)} /> ECTS</span>
      </h3>
      {warnings[semester] && <p className="warning appear" role="status">{warnings[semester]}</p>}
      <ul>
        {buckets[semester].map((m) => (
          <li
            key={m.code} className="module" data-glide={m.code} draggable
            onDragStart={(e) => e.dataTransfer.setData("text/plain", m.code)}
          >
            <span className="module__code">{m.code}</span>
            <span className="module__name">{m.name}</span>
            <span className="module__ects">{m.ects} ECTS</span>
            <SemesterSelect module={m} semester={semester} semesterCount={semesterCount} onChange={(s) => onPlace(m.code, s)} />
          </li>
        ))}
      </ul>
    </section>
  );

  return (
    <section className="semester-board" aria-label="Your plan" ref={ref}>
      {buckets.every((b) => b.length === 0) && <p className="hint">Choose a semester next to a module, or drag the module here.</p>}
      {buckets[0].length > 0 && dropzone("No semester", 0)}
      {buckets.slice(1).map((_, i) => dropzone(`Semester ${i + 1}`, i + 1))}
      <div className="semester-board__count">
        {semesterCount < MAX_SEMESTERS && <button type="button" onClick={() => onSemesterCountChange(semesterCount + 1)}>Add semester {semesterCount + 1}</button>}
        {/* Only an empty one, so that no plan gets lost on the way. */}
        {semesterCount > 1 && buckets[semesterCount].length === 0 && <button type="button" onClick={() => onSemesterCountChange(semesterCount - 1)}>Remove semester {semesterCount}</button>}
      </div>
    </section>
  );
}
