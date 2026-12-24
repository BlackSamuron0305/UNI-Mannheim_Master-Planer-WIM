import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { WIFO_PROGRAM } from "../data/programs/wifo";
import { ProgramPicker } from "./ProgramPicker";

describe("ProgramPicker", () => {
  it("links every programme to its planner", () => {
    render(<ProgramPicker programs={[WIFO_PROGRAM, { ...WIFO_PROGRAM, id: "mmm", name: "Management" }]} />);
    expect(screen.getByRole("link", { name: "M.Sc. Business Informatics" })).toHaveAttribute("href", "#/wifo");
    expect(screen.getByRole("link", { name: "Management" })).toHaveAttribute("href", "#/mmm");
  });
});
