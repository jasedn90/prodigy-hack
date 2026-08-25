/**
 * Bundles every script in src/ into a single self-contained snippet and
 * obfuscates it, writing the result to the path users copy from.
 *
 * Usage: npm run build [-- --plain]
 *   --plain  skip obfuscation (handy while debugging a script)
 */
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { build } from "esbuild";
import JavaScriptObfuscator from "javascript-obfuscator";

import { scripts } from "./scripts.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const plain = process.argv.includes("--plain");

const obfuscatorOptions = {
  compact: true,
  controlFlowFlattening: true,
  controlFlowFlatteningThreshold: 0.75,
  identifierNamesGenerator: "hexadecimal",
  numbersToExpressions: true,
  selfDefending: true,
  simplify: true,
  splitStrings: true,
  splitStringsChunkLength: 5,
  stringArray: true,
  stringArrayEncoding: ["none"],
  stringArrayThreshold: 0.75,
  transformObjectKeys: true,
};

async function bundle(source) {
  const result = await build({
    entryPoints: [join(root, source)],
    bundle: true,
    write: false,
    format: "iife",
    target: "es2020",
    platform: "browser",
    legalComments: "none",
  });
  return result.outputFiles[0].text;
}

for (const { source, output } of scripts) {
  const bundled = await bundle(source);
  const code = plain ? bundled : JavaScriptObfuscator.obfuscate(bundled, obfuscatorOptions).getObfuscatedCode();
  const target = join(root, output);
  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, `${code}\n`, "utf8");
  console.log(`${source} -> ${output}`);
}
