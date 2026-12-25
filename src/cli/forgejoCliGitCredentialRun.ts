import { createResult, createResultError } from "#result"
import { forgejoGitCredentialGet } from "../credentials/forgejoGitCredentialGet.js"
import { forgejoGitCredentialInputParse } from "../credentials/forgejoGitCredentialInputParse.js"
import type { ForgejoResult } from "../errors/forgejoResult.js"
import { forgejoCliTextRead } from "./forgejoCliTextRead.js"
import type { ForgejoCliRunOptions } from "./forgejoCliRunOptions.js"

type ForgejoCliGitCredentialAction = "get" | "store" | "erase"

function forgejoCliGitCredentialWrite(output: string, outputWrite?: ForgejoCliRunOptions["outputWrite"]) {
  if (outputWrite) return outputWrite(output)
  process.stdout.write(output)
  return createResult(null)
}

/**
 * Git credential helper protocol. `get` prints username/password only for a host with
 * a fo credential; otherwise it prints nothing so Git falls back to its own prompt.
 * `store` and `erase` are no-ops so Git never changes fo's stored credentials.
 */
export async function forgejoCliGitCredentialRun(
  action: ForgejoCliGitCredentialAction,
  env: Record<string, string | undefined>,
  options: ForgejoCliRunOptions = {},
): Promise<ForgejoResult<null>> {
  if (action !== "get") {
    if (options.stdinRead || !process.stdin.isTTY) await forgejoCliTextRead("-", { stdinRead: options.stdinRead })
    return createResult(null)
  }
  const input = await forgejoCliTextRead("-", { stdinRead: options.stdinRead })
  if (!input.success) return createResultError("forgejoCliRun", input.errorMessage)
  const request = forgejoGitCredentialInputParse(input.data)
  if (!request.success) return createResultError("forgejoCliRun", request.errorMessage)
  const credential = await forgejoGitCredentialGet(request.data, { env })
  if (!credential.success) return createResultError("forgejoCliRun", credential.errorMessage)
  if (credential.data === undefined) return createResult(null)
  return forgejoCliGitCredentialWrite(
    `username=${credential.data.username}\npassword=${credential.data.password}\n`,
    options.outputWrite,
  )
}

export type { ForgejoCliGitCredentialAction }
