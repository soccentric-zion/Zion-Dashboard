import { HAL_MODULE_CATALOG } from "@/lib/modules/hal-derived-catalog";
import { PLATFORM_SLUG } from "@/lib/platform";
import type { ExecutionMode, ModuleInfo } from "@/lib/types/api";

export interface ModuleTestDefinition {
    id: string;
    name: string;
    description: string;
    modes: ExecutionMode[];
}

export const MODULE_CACHE_KEY = `${PLATFORM_SLUG}.modules.catalog`;

export const FALLBACK_MODULES: ModuleInfo[] = HAL_MODULE_CATALOG.map((module) => ({
    id: module.id,
    name: module.name,
    description: module.description,
    version: module.version,
    category: module.category,
    result_type_url: module.result_type_url,
    config_type_url: module.config_type_url,
}));

export function readCachedModules(): ModuleInfo[] {
    if (typeof window === "undefined") return [];

    try {
        const raw = window.localStorage.getItem(MODULE_CACHE_KEY);
        if (!raw) return [];
        const parsed = JSON.parse(raw) as unknown;
        if (!Array.isArray(parsed)) return [];
        return parsed.filter(isModuleInfo);
    } catch {
        return [];
    }
}

export function writeCachedModules(modules: ModuleInfo[]): void {
    if (typeof window === "undefined" || modules.length === 0) return;
    window.localStorage.setItem(MODULE_CACHE_KEY, JSON.stringify(modules));
}

export function modulesForOfflineDisplay(liveModules: ModuleInfo[] | undefined): ModuleInfo[] {
    if (liveModules && liveModules.length > 0) return mergeHalMetadata(liveModules);

    const cached = readCachedModules();
    if (cached.length > 0) return mergeHalMetadata(cached);

    return FALLBACK_MODULES;
}

export function testsForModule(module: ModuleInfo): ModuleTestDefinition[] {
    return HAL_MODULE_CATALOG.find((entry) => entry.id === module.id)?.tests ?? [];
}

function mergeHalMetadata(modules: ModuleInfo[]): ModuleInfo[] {
    const byId = new Map(HAL_MODULE_CATALOG.map((module) => [module.id, module]));
    const merged = modules.map((module) => {
        const halModule = byId.get(module.id);
        if (!halModule) return module;

        return {
            id: module.id,
            name: module.name || halModule.name,
            description: module.description || halModule.description,
            version: module.version || halModule.version,
            category: module.category || halModule.category,
            result_type_url: module.result_type_url || halModule.result_type_url,
            config_type_url: module.config_type_url || halModule.config_type_url,
        };
    });

    for (const halModule of HAL_MODULE_CATALOG) {
        if (!merged.some((module) => module.id === halModule.id)) {
            merged.push({
                id: halModule.id,
                name: halModule.name,
                description: halModule.description,
                version: halModule.version,
                category: halModule.category,
                result_type_url: halModule.result_type_url,
                config_type_url: halModule.config_type_url,
            });
        }
    }

    return merged;
}

function isModuleInfo(value: unknown): value is ModuleInfo {
    if (!value || typeof value !== "object") return false;
    const candidate = value as Partial<ModuleInfo>;
    return typeof candidate.id === "string" && typeof candidate.name === "string";
}
