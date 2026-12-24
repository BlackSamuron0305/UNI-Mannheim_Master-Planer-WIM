import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { GroupProgress } from "./GroupProgress";
import type { Group, Module } from "../data/types";

const mod = (code: string, tags: string[] = []): Module => ({
  code, name: code, ects: 6, examForm: "", examType: "unknown", semester: "UNKNOWN", available: true, tags, sourceCatalog: "t",
});
const pool = [mod("A"), mod("B"), mod("C", ["team-project"])];
const group = (rule: Group["rule"]): Group => ({ id: "g", name: "Fundamentals", pool: { codes: ["A", "B", "C"] }, rule });

describe("GroupProgress", () => {
  it.each([
    ["nothing to say while it is just not finished", { minEcts: 12 }, { A: 1 }, "Fundamentals6 / 12 ECTS"],
    ["done", { minEcts: 12 }, { A: 1, B: 1 }, "FundamentalsDone12 / 12 ECTS"],
    ["too many", { minCount: 1, maxCount: 1 }, { A: 1, B: 1 }, "FundamentalsToo many12 / 6 ECTS"],
    ["nothing about a missing kind of module while ECTS are missing too",
      { exactEcts: 12, tagRequirements: [{ tag: "team-project", minCount: 1 }] }, { A: 1 }, "Fundamentals6 / 12 ECTS"],
    ["enough ECTS, but a required kind of module is missing",
      { exactEcts: 12, tagRequirements: [{ tag: "team-project", minCount: 1 }] }, { A: 1, B: 1 },
      "FundamentalsStill missing: team project12 / 12 ECTS"],
  ])("%s", (_, rule, plan, text) => {
    render(<ul><GroupProgress group={group(rule)} poolModules={pool} plan={plan} /></ul>);
    expect(screen.getByRole("listitem")).toHaveTextContent(text);
  });
});
