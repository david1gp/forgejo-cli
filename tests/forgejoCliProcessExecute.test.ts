import { expect, test } from "bun:test"
import { forgejoCliProcessExecute } from "../src/cli/forgejoCliProcessExecute.js"

const failingCommand = {
  command: process.execPath,
  args: ["-e", "process.stderr.write('  fatal: repository not found  \\n'); process.exit(128)"],
}

test("process execution surfaces trimmed stderr when a command fails", async () => {
  const result = await forgejoCliProcessExecute(failingCommand)
  expect(result).toMatchObject({
    success: false,
    errorMessage: `Command failed: ${process.execPath}: fatal: repository not found`,
  })
})

test("process execution surfaces trimmed stderr when a command with stdin fails", async () => {
  const result = await forgejoCliProcessExecute({ ...failingCommand, stdin: "input" })
  expect(result).toMatchObject({
    success: false,
    errorMessage: `Command failed: ${process.execPath}: fatal: repository not found`,
  })
})

test("process execution keeps stdout clean and returns only stdout on success", async () => {
  const result = await forgejoCliProcessExecute({
    command: process.execPath,
    args: ["-e", "process.stderr.write('progress\\n'); process.stdout.write('ok')"],
  })
  expect(result).toEqual({ success: true, data: "ok" })
})
