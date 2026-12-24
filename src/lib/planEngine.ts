import type { EctsCap, Group, Module, Plan, Program } from "../data/types";

export type GroupStatus = "incomplete" | "on-track" | "satisfied" | "over";

export interface GroupEvaluation {
  selectedCount: number;
  /** Raw ECTS of every selected module in the pool. */
  selectedEcts: number;
  /** ECTS that count toward the group's rules once `caps` are applied. */
  countedEcts: number;
  /** Tags the rule asks for that the selection does not cover yet. */
  missingTags: string[];
  status: GroupStatus;
}

const sumEcts = (modules: Module[]) => modules.reduce((sum, m) => sum + m.ects, 0);

const matchesCap = (m: Module, cap: EctsCap) =>
  (cap.sourceCatalog === undefined || m.sourceCatalog === cap.sourceCatalog) &&
  (cap.tag === undefined || (m.tags?.includes(cap.tag) ?? false));

function applyCaps(selected: Module[], caps: EctsCap[]): number {
  let counted = sumEcts(selected);
  for (const cap of caps) {
    const capped = sumEcts(selected.filter((m) => matchesCap(m, cap)));
    if (capped > cap.maxEcts) counted -= capped - cap.maxEcts;
  }
  return counted;
}

export function evaluateGroup(group: Group, poolModules: Module[], plan: Plan): GroupEvaluation {
  const selected = poolModules.filter((m) => plan[m.code] !== undefined);
  const selectedCount = selected.length;
  const selectedEcts = sumEcts(selected);
  const { minEcts, maxEcts, exactEcts, minCount, maxCount, tagRequirements = [], caps = [] } = group.rule;
  const countedEcts = applyCaps(selected, caps);
  const missingTags = tagRequirements
    .filter(({ tag, minCount = 0, minEcts: minTagEcts = 0 }) => {
      const tagged = selected.filter((m) => m.tags?.includes(tag));
      return tagged.length < minCount || sumEcts(tagged) < minTagEcts;
    })
    .map(({ tag }) => tag);
  const base = { selectedCount, selectedEcts, countedEcts, missingTags };

  const overEcts =
    (maxEcts !== undefined && countedEcts > maxEcts) ||
    (exactEcts !== undefined && countedEcts > exactEcts);
  const overCount = maxCount !== undefined && selectedCount > maxCount;

  if (overEcts || overCount) {
    return { ...base, status: "over" };
  }

  if (selectedCount === 0) {
    return { ...base, status: "incomplete" };
  }

  const meetsEcts =
    (exactEcts === undefined || countedEcts === exactEcts) &&
    (minEcts === undefined || countedEcts >= minEcts);
  const meetsCount = minCount === undefined || selectedCount >= minCount;

  return { ...base, status: meetsEcts && meetsCount && missingTags.length === 0 ? "satisfied" : "on-track" };
}

/** A warning for the semester of the thesis if the semesters before it do not bring enough ECTS, keyed by semester. */
export function thesisWarning(program: Program, modules: Module[], plan: Plan): Record<number, string> {
  const thesis = modules.find((m) => m.tags?.includes("thesis") && plan[m.code] > 0);
  if (!thesis) return {};
  const semester = plan[thesis.code];
  const before = sumEcts(modules.filter((m) => plan[m.code] > 0 && plan[m.code] < semester));
  if (before >= program.thesisGateEcts) return {};
  return { [semester]: `The thesis needs ${program.thesisGateEcts} ECTS first. The semesters before it have ${before}.` };
}

/**
 * The ECTS figure a progress display should show as the group's goal, or
 * `undefined` when the rule implies none. A count-based rule ("choose 3")
 * only has an ECTS target when every module in the pool is worth the same.
 */
export function groupTargetEcts(group: Group, poolModules: Module[]): number | undefined {
  const { exactEcts, minEcts, minCount, maxEcts } = group.rule;
  if (exactEcts !== undefined) return exactEcts;
  if (minEcts !== undefined) return minEcts;
  const [first] = poolModules;
  if (minCount !== undefined && first !== undefined && poolModules.every((m) => m.ects === first.ects)) {
    return minCount * first.ects;
  }
  return maxEcts;
}
