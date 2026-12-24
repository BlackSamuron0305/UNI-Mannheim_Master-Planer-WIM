import { useMemo, useState } from "react";
import type { Group, Module, Plan, SemesterOffering } from "../data/types";
import { SemesterSelect } from "./SemesterSelect";

const OFFERED: Record<SemesterOffering, string> = {
  HWS: "HWS", FSS: "FSS", BOTH: "HWS and FSS", IRREGULAR: "irregular", UNKNOWN: "semester unknown",
};
const LANGUAGE: Record<string, string> = { DE: "in German", "DE/EN": "in German or English" };

function details(m: Module): string {
  return [m.examForm, LANGUAGE[m.language ?? ""], m.crossListedNote, m.restriction].filter(Boolean).join(" · ");
}

/** The catalogue, under the requirements the modules count for. A module that counts for several is listed once. */
export function ModuleTable({
  groups, plan, semesterCount, onPlace,
}: {
  groups: { group: Group; modules: Module[] }[]; plan: Plan; semesterCount: number;
  onPlace: (code: string, semester: number | null, from?: DOMRect) => void;
}) {
  const [search, setSearch] = useState("");

  const sections = useMemo(() => {
    const words = search.toLowerCase().split(/\s+/).filter(Boolean);
    const listed = new Set<string>();
    return groups
      .map(({ group, modules }) => ({
        group,
        modules: modules.filter((m) => {
          if (listed.has(m.code)) return false;
          listed.add(m.code);
          const text = `${m.code} ${m.name}`.toLowerCase();
          return words.every((w) => text.includes(w));
        }),
      }))
      .filter(({ modules }) => modules.length > 0);
  }, [groups, search]);

  return (
    <section className="module-table" aria-label="Modules">
      <input type="search" aria-label="Search modules" placeholder="Search by code or name" value={search} onChange={(e) => setSearch(e.target.value)} />
      {sections.length === 0 && <p className="hint">No module matches “{search}”.</p>}
      {sections.map(({ group, modules }) => (
        <section key={group.id}>
          <h2>{group.name}</h2>
          <ul>
            {modules.map((m) => {
              const semester = plan[m.code];
              return (
                <li
                  key={m.code} className="module" draggable={m.available}
                  onDragStart={(e) => e.dataTransfer.setData("text/plain", m.code)}
                >
                  <span className="module__code">{m.code}</span>
                  <span className="module__name">{m.name}</span>
                  <span className="module__ects">{m.ects} ECTS</span>
                  <span className="hint">{OFFERED[m.semester]}{details(m) && ` · ${details(m)}`}</span>
                  {m.available || semester !== undefined ? (
                    <SemesterSelect
                      module={m} semester={semester} semesterCount={semesterCount}
                      onChange={(s, e) => onPlace(m.code, s, semester === undefined ? e.currentTarget.closest("li")?.getBoundingClientRect() : undefined)}
                    />
                  ) : (
                    <span className="hint module__off">not offered</span>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </section>
  );
}
