import "@fontsource/source-serif-4/600.css";
import "./styles/global.css";
import { useHashRoute } from "./lib/useHashRoute";
import { PROGRAMS } from "./data/programs";
import { ProgramPicker } from "./components/ProgramPicker";
import { ProgramPlanner } from "./components/ProgramPlanner";

export default function App() {
  const routeId = useHashRoute();
  // With a single program there is nothing to pick.
  const program = PROGRAMS.length === 1 ? PROGRAMS[0] : PROGRAMS.find((p) => p.id === routeId);

  return program ? <ProgramPlanner key={program.id} program={program} /> : <ProgramPicker programs={PROGRAMS} />;
}
