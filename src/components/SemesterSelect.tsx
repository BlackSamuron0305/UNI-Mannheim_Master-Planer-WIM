import type { ChangeEvent } from "react";
import type { Module } from "../data/types";

/** Puts a module into a semester or takes it out again (`null`). `semester` is undefined while it is not planned. */
export function SemesterSelect({
  module, semester, semesterCount, onChange,
}: {
  module: Module; semester: number | undefined; semesterCount: number;
  onChange: (semester: number | null, e: ChangeEvent<HTMLSelectElement>) => void;
}) {
  const planned = semester !== undefined;
  return (
    <select
      className={planned ? "semester-select is-planned" : "semester-select"}
      aria-label={`Semester for ${module.code} ${module.name}`}
      value={semester ?? ""}
      onChange={(e) => onChange(e.target.value === "" ? null : Number(e.target.value), e)}
    >
      <option value="">{planned ? "Remove" : "Add"}</option>
      {Array.from({ length: semesterCount }, (_, i) => i + 1).map((s) => <option key={s} value={s}>Semester {s}</option>)}
      <option value={0}>No semester</option>
    </select>
  );
}
