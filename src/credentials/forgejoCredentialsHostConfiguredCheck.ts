import type { ForgejoConfiguration } from "../configuration/forgejoConfigurationSchema.js"
import { forgejoCredentialEnvironmentNamesResolve } from "./forgejoCredentialEnvironmentNamesResolve.js"

type ForgejoCredentialsHostConfiguredCheckOptions = {
  configuration: ForgejoConfiguration
  env: Record<string, string | undefined>
}

export function forgejoCredentialsHostConfiguredCheck(
  host: string,
  options: ForgejoCredentialsHostConfiguredCheckOptions,
): boolean {
  const [hostSpecificName] = forgejoCredentialEnvironmentNamesResolve(host)
  if (hostSpecificName !== undefined && options.env[hostSpecificName] !== undefined) return true
  return options.configuration.hosts[host] !== undefined
}

export type { ForgejoCredentialsHostConfiguredCheckOptions }
