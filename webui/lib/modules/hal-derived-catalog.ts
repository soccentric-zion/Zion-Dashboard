import board from "@/lib/modules/board-snapshot.json";
import type { ExecutionMode, ModuleInfo } from "@/lib/types/api";

export interface HalModuleCatalogEntry extends ModuleInfo {
  source_path: string;
  modes: ExecutionMode[];
  tests: Array<{
    id: string;
    name: string;
    description: string;
    modes: ExecutionMode[];
  }>;
}

const MODE_NAMES: Record<string, ExecutionMode> = {
  SINGLE_SHOT: "single_shot",
  LONG_TERM: "long_run",
  MONITORING: "monitoring",
  EVENT_BASED: "event",
};

// "testAudioBitDepths" -> "Audio Bit Depths"
function testLabel(id: string): string {
  return id
    .replace(/^test/, "")
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/^./, (c) => c.toUpperCase());
}

// Built from board-snapshot.json; refresh it with `npm run board-snapshot`.
export const HAL_MODULE_CATALOG: HalModuleCatalogEntry[] = board.modules.map((module) => {
  const modes = module.modes.map((mode) => MODE_NAMES[mode]);
  return {
    ...module,
    modes,
    tests: module.tests.map((id) => ({
      id,
      name: testLabel(id),
      description: `HAL test case ${id} from the ${module.name} module.`,
      modes,
    })),
  };
});
