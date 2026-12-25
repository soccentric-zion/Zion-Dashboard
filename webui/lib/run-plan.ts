import { testsForModule } from "@/lib/modules/catalog";
import { isModuleOn, readTestPlan, type Stored } from "@/lib/modules/switches";
import type { ExecutionMode, ModuleInfo, ModuleRunSelection } from "@/lib/types/api";

/** Pages where Start runs every module that is switched on. */
const RUN_ALL_PAGES = ["/dashboard", "/modules"];

export interface RunPlan {
    modules: ModuleRunSelection[];
    /** Why Start cannot be used here. */
    blocked?: string;
}

export function planRun(input: {
    pathname: string;
    mode: ExecutionMode;
    /** Set by a module page while its module is switched on. */
    selection: ModuleRunSelection | null;
    /** The modules the server reports. */
    modules: ModuleInfo[];
    storage: Stored;
}): RunPlan {
    const { pathname, mode, selection, modules, storage } = input;

    if (pathname.startsWith("/modules/")) {
        return selection && selection.enabledTestNames.length > 0
            ? { modules: [selection] }
            : { modules: [], blocked: "Switch this module and at least one of its tests on to start a run." };
    }
    if (!RUN_ALL_PAGES.includes(pathname)) {
        return { modules: [], blocked: "Open a module, the dashboard or the module list to start a run." };
    }

    const chosen = modules
        .filter((module) => isModuleOn(module.id, storage))
        .map((module) => {
            const plan = readTestPlan(module.id, storage);
            const names = testsForModule(module)
                .filter((test) => test.modes.includes(mode) && (plan[test.id]?.enabled ?? true))
                .map((test) => test.id);
            return {
                moduleId: module.id,
                moduleName: module.name || module.id,
                configTypeUrl: module.config_type_url,
                enabledTestNames: names,
                moduleConfig: { test_names: names },
            };
        })
        // An empty test list would make the server run every test.
        .filter((module) => module.enabledTestNames.length > 0);

    return chosen.length > 0
        ? { modules: chosen }
        : { modules: [], blocked: "No module that is switched on has a test to run." };
}
