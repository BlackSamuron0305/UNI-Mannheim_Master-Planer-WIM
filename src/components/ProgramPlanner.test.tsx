import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ProgramPlanner } from "./ProgramPlanner";
import { WIFO_PROGRAM } from "../data/programs/wifo";
import type { Program } from "../data/types";

const catalogue = () => within(screen.getByRole("region", { name: "Modules" }));
const semester = (n: number) => within(screen.getByRole("region", { name: `Semester ${n}` }));
const place = (code: string, value: string) =>
  fireEvent.change(catalogue().getByRole("combobox", { name: new RegExp(code) }), { target: { value } });
const total = () => screen.getByText(/ECTS planned/);

describe("ProgramPlanner", () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => vi.restoreAllMocks());

  it("puts a module into a semester, counts it and still has it after a reload", () => {
    const { unmount } = render(<ProgramPlanner program={WIFO_PROGRAM} />);
    place("CS 500", "2");
    expect(semester(2).getByText("CS 500")).toBeInTheDocument();
    expect(total()).toHaveTextContent("6 of 120 ECTS planned");
    unmount();

    render(<ProgramPlanner program={WIFO_PROGRAM} />);
    expect(semester(2).getByText("CS 500")).toBeInTheDocument();
    expect(total()).toHaveTextContent("6 of 120 ECTS planned");
  });

  it("takes a module out again", () => {
    localStorage.setItem("planner:v3:wifo", JSON.stringify({ semesters: 4, modules: { "CS 500": 1, "CS 530": 1 } }));
    render(<ProgramPlanner program={WIFO_PROGRAM} />);
    fireEvent.change(semester(1).getByRole("combobox", { name: /CS 500/ }), { target: { value: "" } });
    expect(semester(1).queryByText("CS 500")).not.toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem("planner:v3:wifo")!).modules).toEqual({ "CS 530": 1 });
  });

  it("does not offer a Business School module that does not count for Wifo (MAN 605)", () => {
    render(<ProgramPlanner program={WIFO_PROGRAM} />);
    expect(screen.queryByText("MAN 605")).not.toBeInTheDocument();
  });

  it("renders any programme, not only the one it was built for", () => {
    const program: Program = {
      id: "custom", name: "Custom", catalogEdition: "test catalogue",
      totalEctsRange: [90, 120], semesters: 2, thesisGateEcts: 60,
      groups: [{ id: "g", name: "Pick one", pool: { codes: ["CS 500"] }, rule: { minCount: 1 } }],
    };
    render(<ProgramPlanner program={program} />);
    expect(total()).toHaveTextContent("0 of 90–120 ECTS planned");
    expect(screen.getAllByRole("region", { name: /^Semester/ })).toHaveLength(2);
  });

  it("keeps an added semester after a reload", () => {
    const { unmount } = render(<ProgramPlanner program={WIFO_PROGRAM} />);
    fireEvent.click(screen.getByRole("button", { name: "Add semester 5" }));
    unmount();
    render(<ProgramPlanner program={WIFO_PROGRAM} />);
    expect(screen.getByRole("region", { name: "Semester 5" })).toBeInTheDocument();
  });

  it("warns when the thesis comes before 60 ECTS, in the semester of the thesis", () => {
    render(<ProgramPlanner program={WIFO_PROGRAM} />);
    place("CS 500", "1");
    place("MA 650", "2");
    expect(semester(2).getByRole("status")).toHaveTextContent("The thesis needs 60 ECTS first. The semesters before it have 6.");
  });

  it("takes over what another tab stored instead of overwriting it", () => {
    render(<ProgramPlanner program={WIFO_PROGRAM} />);
    localStorage.setItem("planner:v3:wifo", JSON.stringify({ semesters: 4, modules: { "CS 530": 3 } }));
    act(() => void window.dispatchEvent(new StorageEvent("storage", { key: "planner:v3:wifo" })));
    place("CS 500", "1");
    expect(JSON.parse(localStorage.getItem("planner:v3:wifo")!).modules).toEqual({ "CS 530": 3, "CS 500": 1 });
  });

  it("works and says so when the browser does not let it store anything", () => {
    const refuse = () => { throw new DOMException("denied", "SecurityError"); };
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(refuse);
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(refuse);
    render(<ProgramPlanner program={WIFO_PROGRAM} />);
    place("CS 500", "1");
    expect(semester(1).getByText("CS 500")).toBeInTheDocument();
    expect(screen.getByRole("alert")).toHaveTextContent("Your plan is gone when you close it");
  });
});
