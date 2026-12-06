#!/usr/bin/env node
import { readFile } from "node:fs/promises";
import { validateRoutine } from "./index.js";
const path = process.argv[2];
if (!path || path === "--help" || path === "-h") { console.log("Usage: routine-lint <routine.json>"); process.exit(path ? 0 : 2); }
try {
  const routine = JSON.parse(await readFile(path, "utf8")); const issues = validateRoutine(routine);
  if (issues.length) { for (const issue of issues) console.error(`[${issue.code}] ${issue.message}`); process.exitCode = 1; }
  else console.log("Routine looks consistent.");
} catch (error) {
  console.error(error instanceof SyntaxError ? "Input is not valid JSON." : `Could not read ${path}.`); process.exitCode = 2;
}
