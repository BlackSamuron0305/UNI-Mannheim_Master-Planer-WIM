import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import App from "./App";

describe("App", () => {
  it("opens the planner directly while there is only one programme", () => {
    window.location.hash = "";
    render(<App />);
    expect(screen.getByRole("heading", { name: "M.Sc. Business Informatics" })).toBeInTheDocument();
  });
});
