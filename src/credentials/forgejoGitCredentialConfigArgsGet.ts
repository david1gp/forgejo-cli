import { createResult, createResultError } from "#result"
import { forgejoConfigurationLoad } from "../configuration/forgejoConfigurationLoad.js"
import type { ForgejoResult } from "../errors/forgejoResult.js"
import { forgejoCredentialsHostConfiguredCheck } from "./forgejoCredentialsHostConfiguredCheck.js"
import { forgejoGitCredentialTransportAllowed } from "./forgejoGitCredentialTransportAllowed.js"

export async function forgejoGitCredentialConfigArgsGet(
  url: string,
  options: { env?: Record<string, string | undefined> } = {},
): Promise<ForgejoResult<string[]>> {
  const op = "forgejoGitCredentialConfigArgsGet"
  if (!URL.canParse(url)) return createResult([])
  const parsed = new URL(url)
  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return createResult([])

  const env = options.env ?? process.env
  const loaded = await forgejoConfigurationLoad({ env })
  if (!loaded.success) return createResultError(op, loaded.errorMessage)
  const configuration = loaded.data
  const protocol = parsed.protocol.slice(0, -1)
  if (!forgejoGitCredentialTransportAllowed({ protocol, host: parsed.host, configuration, env }))
    return createResult([])
  if (!forgejoCredentialsHostConfiguredCheck(parsed.host, { configuration, env })) return createResult([])

  const key = `credential.${parsed.origin}.helper`
  return createResult(["-c", `${key}=`, "-c", `${key}=!fo auth git-credential`])
}
