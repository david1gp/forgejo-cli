#!/usr/bin/env bun

import { forgejoCliRun } from "./cli/forgejoCliRun.js"

const result = await forgejoCliRun(process.argv.slice(2))
if (!result.success) {
  try {
    process.stderr.write(`fo: ${result.errorMessage}\n`)
  } catch {}
  process.exitCode = result.op === "forgejoCliParse" ? 2 : 1
}
