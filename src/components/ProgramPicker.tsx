import type { Program } from "../data/types";

export function ProgramPicker({ programs }: { programs: Program[] }) {
  return (
    <main className="program-picker">
      <h1>Which programme do you study?</h1>
      <ul>
        {programs.map((p) => (
          <li key={p.id}><a href={`#/${p.id}`}>{p.name}</a></li>
        ))}
      </ul>
    </main>
  );
}
