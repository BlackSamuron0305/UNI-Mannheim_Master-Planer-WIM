import { useEffect, useMemo, useState } from "react";
import type { Module, Program } from "../data/types";
import { CATALOGS } from "../data/catalog";
import { resolveGroupPools } from "../data/registry";
import { thesisWarning } from "../lib/planEngine";
import { loadPlan, onPlanChangedElsewhere, savePlan, type StoredPlan } from "../lib/storage";
import { useGlide } from "../lib/useGlide";
import { StatsBar } from "./StatsBar";
import { GroupProgress } from "./GroupProgress";
import { ModuleTable } from "./ModuleTable";
import { SemesterBoard } from "./SemesterBoard";

export function ProgramPlanner({ program }: { program: Program }) {
  const groups = useMemo(() => {
    const pools = resolveGroupPools(program, CATALOGS);
    return program.groups.map((group) => ({ group, modules: pools.get(group.id) ?? [] }));
  }, [program]);

  // Only what counts for a group can be planned: a module that is in a catalog but in no group
  // (see `excludeCodes`) must not be selectable.
  const poolModules = useMemo(
    () => [...new Map<string, Module>(groups.flatMap((g) => g.modules).map((m) => [m.code, m])).values()],
    [groups],
  );

  const [stored, setStored] = useState<StoredPlan>(() => loadPlan(program.id, program.semesters));
  const [saved, setSaved] = useState(true);
  const [view, setView] = useState<"modules" | "plan">("modules"); // a phone shows one of the two
  const { semesters: semesterCount, modules: plan } = stored;
  const { ref: board, remember } = useGlide<HTMLElement>();

  useEffect(() => setSaved(savePlan(program.id, stored)), [program.id, stored]);
  useEffect(
    () => onPlanChangedElsewhere(program.id, () => setStored(loadPlan(program.id, program.semesters))),
    [program],
  );

  const place = (code: string, semester: number | null, from?: DOMRect) => {
    remember(code, from);
    setStored((prev) => {
      const modules = { ...prev.modules };
      if (semester === null) delete modules[code];
      else modules[code] = semester;
      return { ...prev, modules };
    });
  };

  const planned = poolModules.filter((m) => plan[m.code] !== undefined);
  const plannedEcts = planned.reduce((sum, m) => sum + m.ects, 0);

  return (
    <main className="program-planner">
      <h1>{program.name}</h1>
      <StatsBar plannedEcts={plannedEcts} range={program.totalEctsRange} />
      {!saved && <p className="warning appear" role="alert">This browser does not let the page store anything. Your plan is gone when you close it.</p>}
      <div className="view-switch">
        <button type="button" aria-pressed={view === "modules"} onClick={() => setView("modules")}>Modules</button>
        <button type="button" aria-pressed={view === "plan"} onClick={() => setView("plan")}>Your plan</button>
      </div>
      <div className="planner-layout" data-view={view}>
        <ModuleTable groups={groups} plan={plan} semesterCount={semesterCount} onPlace={place} />
        <div className="plan">
          <ul className="group-panel" aria-label="Requirements">
            {groups.map(({ group, modules }) => <GroupProgress key={group.id} group={group} poolModules={modules} plan={plan} />)}
          </ul>
          <SemesterBoard
            ref={board} modules={poolModules} plan={plan} semesterCount={semesterCount}
            warnings={thesisWarning(program, poolModules, plan)} onPlace={place}
            onSemesterCountChange={(semesters) => setStored((prev) => ({ ...prev, semesters }))}
          />
        </div>
      </div>
      <footer className="hint">
        HWS is the autumn semester, FSS the spring semester. Modules from the {program.catalogEdition}; check the
        official one before you register. This is not a page of the University of Mannheim. Your plan is stored in this
        browser only.
      </footer>
    </main>
  );
}
