import { createResult, createResultError } from "#result"
import { forgejoConfigurationLoad } from "../configuration/forgejoConfigurationLoad.js"
import type { ForgejoResult } from "../errors/forgejoResult.js"
import { forgejoHostParse } from "../hosts/forgejoHostParse.js"
import { forgejoCredentialsHostConfiguredCheck } from "./forgejoCredentialsHostConfiguredCheck.js"
import { forgejoCredentialsResolve } from "./forgejoCredentialsResolve.js"
import type { ForgejoGitCredentialRequest } from "./forgejoGitCredentialInputParse.js"
import { forgejoGitCredentialTransportAllowed } from "./forgejoGitCredentialTransportAllowed.js"

export type ForgejoGitCredential = { username: string; password: string }

// Forgejo accepts any username together with an application or OAuth token as password.
const forgejoGitCredentialUsername = "oauth2"

/**
 * Looks up the fo credential for exactly the requested host. Returns undefined
 * (no output for Git) when the host is unknown or the transport is not allowed.
 */
export async function forgejoGitCredentialGet(
  request: ForgejoGitCredentialRequest,
  options: { env?: Record<string, string | undefined> } = {},
): Promise<ForgejoResult<ForgejoGitCredential | undefined>> {
  const op = "forgejoGitCredentialGet"
  const env = options.env ?? process.env
  const host = forgejoHostParse(request.host)
  if (!host.success) return createResultError(op, host.errorMessage)

  const loaded = await forgejoConfigurationLoad({ env })
  if (!loaded.success) return createResultError(op, loaded.errorMessage)
  const configuration = loaded.data

  const transportAllowed = forgejoGitCredentialTransportAllowed({
    protocol: request.protocol,
    host: host.data,
    configuration,
    env,
  })
  if (!transportAllowed) return createResult(undefined)
  if (!forgejoCredentialsHostConfiguredCheck(host.data, { configuration, env })) return createResult(undefined)

  const token = await forgejoCredentialsResolve(host.data, { configuration, env })
  if (!token.success) return createResultError(op, token.errorMessage)
  if (/[\r\n]/.test(token.data)) return createResultError(op, "Forgejo application token contains a line break")
  return createResult({ username: forgejoGitCredentialUsername, password: token.data })
}
