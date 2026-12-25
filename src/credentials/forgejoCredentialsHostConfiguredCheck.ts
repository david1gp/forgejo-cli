import type { ForgejoConfiguration } from "../configuration/forgejoConfigurationSchema.js"
import { forgejoCredentialEnvironmentNamesResolve } from "./forgejoCredentialEnvironmentNamesResolve.js"

type ForgejoCredentialsHostConfiguredCheckOptions = {
  configuration: ForgejoConfiguration
  env: Record<string, string | undefined>
}

/**
 * True only when a credential belongs to this exact host: a host-specific
 * environment token or a configured entry. The generic FORGEJO_TOKEN is
 * deliberately ignored here so it is never sent to an unknown host.
 */
export function forgejoCredentialsHostConfiguredCheck(
  host: string,
  options: ForgejoCredentialsHostConfiguredCheckOptions,
): boolean {
  const [hostSpecificName] = forgejoCredentialEnvironmentNamesResolve(host)
  if (hostSpecificName !== undefined && options.env[hostSpecificName] !== undefined) return true
  return options.configuration.hosts[host] !== undefined
}

export type { ForgejoCredentialsHostConfiguredCheckOptions }
