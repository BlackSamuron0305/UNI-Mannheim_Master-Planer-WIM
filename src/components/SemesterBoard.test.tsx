import { fireEvent, render, screen, within } from "@testing-library/react";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { SemesterBoard } from "./SemesterBoard";
import type { Module, Plan } from "../data/types";

const modules: Module[] = [
  { code: "CS 500", name: "Advanced Software Engineering", ects: 6, examForm: "", examType: "unknown", semester: "HWS", available: true, sourceCatalog: "wifo" },
];

function show(plan: Plan, semesterCount = 2) {
  const onPlace = vi.fn();
  const onSemesterCountChange = vi.fn();
  render(<SemesterBoard modules={modules} plan={plan} semesterCount={semesterCount} onPlace={onPlace} onSemesterCountChange={onSemesterCountChange} />);
  return { onPlace, onSemesterCountChange };
}
const drop = (zone: string, text: string) =>
  fireEvent.drop(screen.getByRole("region", { name: zone }), { dataTransfer: { getData: () => text } });

describe("SemesterBoard", () => {
  beforeAll(() => vi.stubGlobal("DOMRect", Object)); // not in jsdom, and only passed on here

  it("shows each module in its semester, with the sum", () => {
    show({ "CS 500": 1 });
    const first = within(screen.getByRole("region", { name: "Semester 1" }));
    expect(first.getByText("Advanced Software Engineering")).toBeInTheDocument();
    expect(first.getByRole("heading")).toHaveTextContent("Semester 16 ECTS");
    expect(screen.queryByRole("region", { name: "No semester" })).not.toBeInTheDocument();
  });

  it("does not lose a module whose semester does not exist", () => {
    show({ "CS 500": 7 });
    expect(within(screen.getByRole("region", { name: "No semester" })).getByText("CS 500")).toBeInTheDocument();
  });

  it("takes a dropped module, and ignores anything else that is dropped", () => {
    const { onPlace } = show({});
    drop("Semester 2", "https://example.com");
    expect(onPlace).not.toHaveBeenCalled();
    drop("Semester 2", "CS 500");
    expect(onPlace).toHaveBeenCalledWith("CS 500", 2, expect.anything());
  });

  it("removes only an empty last semester", () => {
    const { onSemesterCountChange } = show({ "CS 500": 1 });
    fireEvent.click(screen.getByRole("button", { name: "Remove semester 2" }));
    expect(onSemesterCountChange).toHaveBeenCalledWith(1);
  });

  it.each([["a semester with modules in it", { "CS 500": 2 }, 2], ["the only one", {}, 1]])("has no way to remove %s", (_, plan: Plan, count) => {
    show(plan, count);
    expect(screen.queryByRole("button", { name: /Remove/ })).not.toBeInTheDocument();
  });

  it("stops at twelve semesters", () => {
    show({}, 12);
    expect(screen.queryByRole("button", { name: /Add/ })).not.toBeInTheDocument();
  });
});
