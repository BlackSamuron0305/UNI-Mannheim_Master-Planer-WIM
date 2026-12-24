import { Bar } from "./Bar";
import { Num } from "./Num";

export function StatsBar({ plannedEcts, range: [min, max] }: { plannedEcts: number; range: [number, number] }) {
  return (
    <div className="stats-bar">
      <p><strong><Num value={plannedEcts} /></strong> of {min === max ? min : `${min}–${max}`} ECTS planned</p>
      <Bar value={plannedEcts} target={min} />
    </div>
  );
}
