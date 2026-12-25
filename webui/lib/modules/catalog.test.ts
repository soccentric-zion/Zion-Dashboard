import { describe, expect, it } from "vitest";
import board from "@/lib/modules/board-snapshot.json";
import { FALLBACK_MODULES, testsForModule } from "@/lib/modules/catalog";

const sorted = (values: string[]) => [...values].sort();

describe("module catalog", () => {
  it("lists the modules in the board snapshot", () => {
    const shown = FALLBACK_MODULES.map((m) => [m.id, m.name, m.category]);
    expect(shown).toEqual(board.modules.map((m) => [m.id, m.name, m.category]));
  });

  it("offers exactly the board's tests for every module", () => {
    const shown = Object.fromEntries(
      FALLBACK_MODULES.map((m) => [m.id, sorted(testsForModule(m).map((t) => t.id))]),
    );
    expect(shown).toEqual(Object.fromEntries(board.modules.map((m) => [m.id, sorted(m.tests)])));
  });

  it("offers the CAN, RPU and FPGA tests", () => {
    for (const id of ["can_bus", "rpu", "fpga_fabric"]) {
      expect(testsForModule(FALLBACK_MODULES.find((m) => m.id === id)!).length).toBeGreaterThan(0);
    }
  });

  it("offers no test for a module the board does not list", () => {
    expect(testsForModule({ ...FALLBACK_MODULES[0], id: "no_such_module" })).toEqual([]);
  });
});
