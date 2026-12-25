// Writes lib/modules/board-snapshot.json: the modules and test names the board
// offers, read from the committed HEAD of the sibling Zion-HAL and Zion-Client
// repos. With --check it only reports whether the file is up to date.
//
//   npm run board-snapshot [-- --check]
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const workspace = fileURLToPath(new URL("../../../", import.meta.url));
const output = fileURLToPath(new URL("../lib/modules/board-snapshot.json", import.meta.url));

const show = (repo, path) =>
  execFileSync("git", ["-C", workspace + repo, "show", `HEAD:${path}`], { encoding: "utf8", maxBuffer: 1 << 26 });

function need(match, what) {
  if (!match) throw new Error(`cannot find ${what}`);
  return match;
}

// Modules the Client registers an adapter for. The others are answered by a stub
// that only reports "skipped", so they have no tests to offer.
const app = show("Zion-Client", "src/app.cpp");
const adapters = new Set(
  [...app.matchAll(/^\s*#include "(registry\/adapters\/\w+_adapter)\.h"/gm)]
    .filter(([, file]) => !file.endsWith("/stub_adapter"))
    .map(([, file]) =>
      need(show("Zion-Client", `src/${file}.h`).match(/module_id\(\) const override \{ return "(\w+)"/), file)[1],
    ),
);
if (adapters.size === 0) throw new Error("no adapters found in Zion-Client");

function testNames(sourcePath) {
  const source = show("Zion-HAL", sourcePath.replace(/\.h$/, ".cpp"));
  const body = need(
    source.match(/::getAvailableTests\(\)[^{;]*\{\s*return\s*\{([^}]*)\}/),
    `getAvailableTests() of ${sourcePath}`,
  )[1];
  return [...body.matchAll(/"(\w+)"/g)].map((m) => m[1]);
}

const modules = show("Zion-HAL", "protos/registry/modules.yaml")
  .split(/^  - id: /m)
  .slice(1)
  .map((block) => {
    const field = (name) =>
      need(block.match(new RegExp(`^    ${name}: "?(.*?)"?$`, "m")), `${name} in modules.yaml`)[1];
    const id = block.slice(0, block.indexOf("\n")).trim();
    return {
      id,
      name: field("name"),
      description: field("description"),
      category: field("category"),
      version: field("version"),
      modes: field("modes").slice(1, -1).split(",").map((m) => m.trim()),
      config_type_url: field("config_type_url"),
      result_type_url: field("result_type_url"),
      source_path: field("source_path"),
      // modules.yaml leaves some paths blank; the libraries follow one layout.
      tests: adapters.has(id) ? testNames(field("source_path") || `src/${id}_lib/${id}_lib.h`) : [],
    };
  });

const unlisted = [...adapters].filter((id) => !modules.some((m) => m.id === id));
if (unlisted.length) throw new Error(`adapters missing from modules.yaml: ${unlisted.join(", ")}`);

const text = `${JSON.stringify({ modules }, null, 2)}\n`;
if (!process.argv.includes("--check")) {
  writeFileSync(output, text);
  console.log(`wrote ${modules.length} modules to ${output}`);
} else if (readFileSync(output, "utf8") !== text) {
  console.error("board-snapshot.json is out of date: run npm run board-snapshot");
  process.exit(1);
}
