import { createResult, createResultError } from "#result"
import type { ForgejoResult } from "../errors/forgejoResult.js"

export type ForgejoGitCredentialRequest = { protocol: string; host: string }

/** Parses Git's credential-helper key=value input; a blank line ends the block. */
export function forgejoGitCredentialInputParse(input: string): ForgejoResult<ForgejoGitCredentialRequest> {
  const op = "forgejoGitCredentialInputParse"
  const fields: Record<string, string> = {}
  for (const line of input.split(/\r?\n/)) {
    if (line.length === 0) break
    const separator = line.indexOf("=")
    if (separator <= 0) continue
    fields[line.slice(0, separator)] = line.slice(separator + 1)
  }
  const protocol = fields.protocol
  const host = fields.host
  if (!protocol || !host) return createResultError(op, "Git credential request requires protocol and host")
  return createResult({ protocol, host })
}
