import { evaluateGroup, groupTargetEcts } from "../lib/planEngine";
import type { Group, Module, Plan } from "../data/types";
import { Bar } from "./Bar";
import { Num } from "./Num";

export function GroupProgress({ group, poolModules, plan }: { group: Group; poolModules: Module[]; plan: Plan }) {
  const { countedEcts, status, missingTags } = evaluateGroup(group, poolModules, plan);
  const target = groupTargetEcts(group, poolModules);
  const full = target !== undefined && countedEcts >= target;

  let note = "";
  if (status === "over") note = "Too many";
  else if (status === "satisfied") note = "Done";
  else if (full && missingTags.length > 0) note = `Still missing: ${missingTags.join(", ").replaceAll("-", " ")}`;

  return (
    <li className={`group-progress is-${status}`}>
      <span>{group.name}</span>
      <span className="group-progress__sum">
        {note && <span key={note} className="group-progress__note appear">{note}</span>}
        <Num value={countedEcts} />{target !== undefined ? ` / ${target}` : ""} ECTS
      </span>
      {target !== undefined && <Bar value={countedEcts} target={target} />}
    </li>
  );
}
