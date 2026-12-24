import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ModuleTable } from "./ModuleTable";
import type { Group, Module, Plan } from "../data/types";

const mod = (code: string, name: string, more: Partial<Module> = {}): Module => ({
  code, name, ects: 6, examForm: "", examType: "unknown", semester: "HWS", available: true, sourceCatalog: "t", ...more,
});
const engineering = mod("CS 500", "Advanced Software Engineering");
const databases = mod("CS 530", "Database Systems II");
const gone = mod("CS 9", "Old Module", { available: false });
const group = (id: string): Group => ({ id, name: `Group ${id}`, pool: { codes: [] }, rule: {} });

function show(plan: Plan = {}) {
  const onPlace = vi.fn();
  render(
    <ModuleTable
      groups={[{ group: group("A"), modules: [engineering, gone] }, { group: group("B"), modules: [engineering, databases] }]}
      plan={plan} semesterCount={2} onPlace={onPlace}
    />,
  );
  return onPlace;
}

describe("ModuleTable", () => {
  it("places a module by its select, and takes it out again", () => {
    const onPlace = show({ "CS 530": 2 });
    fireEvent.change(screen.getByRole("combobox", { name: /CS 500/ }), { target: { value: "1" } });
    expect(onPlace).toHaveBeenLastCalledWith("CS 500", 1, expect.anything());
    fireEvent.change(screen.getByRole("combobox", { name: /CS 530/ }), { target: { value: "" } });
    expect(onPlace).toHaveBeenLastCalledWith("CS 530", null, undefined);
    fireEvent.change(screen.getByRole("combobox", { name: /CS 530/ }), { target: { value: "0" } });
    expect(onPlace).toHaveBeenLastCalledWith("CS 530", 0, undefined);
    expect(screen.getAllByRole("option", { name: "No semester" })[0]).toHaveValue("0");
  });

  it("lists a module that counts for two groups once", () => {
    show();
    expect(screen.getAllByText("CS 500")).toHaveLength(1);
  });

  it("finds modules by every word, in any order, and says so when there is none", () => {
    show();
    const search = screen.getByRole("searchbox");
    fireEvent.change(search, { target: { value: "systems cs data" } });
    expect(screen.getByText("Database Systems II")).toBeInTheDocument();
    expect(screen.queryByText("Advanced Software Engineering")).not.toBeInTheDocument();
    fireEvent.change(search, { target: { value: "zzz" } });
    expect(screen.getByText("No module matches “zzz”.")).toBeInTheDocument();
  });

  it("does not offer a module that is not taught, but lets a plan drop it", () => {
    show();
    const row = screen.getByText("Old Module").closest("li")!;
    expect(within(row).getByText("not offered")).toBeInTheDocument();
    expect(within(row).queryByRole("combobox")).not.toBeInTheDocument();
  });

  it("keeps the select on such a module while it is planned", () => {
    const onPlace = show({ "CS 9": 1 });
    fireEvent.change(screen.getByRole("combobox", { name: /CS 9/ }), { target: { value: "" } });
    expect(onPlace).toHaveBeenCalledWith("CS 9", null, undefined);
  });
});
