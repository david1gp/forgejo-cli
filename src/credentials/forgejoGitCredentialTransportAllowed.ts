import { forgejoBaseUrlParse } from "../hosts/forgejoBaseUrlParse.js"
import { forgejoEnvironmentDefaultsResolve } from "../configuration/forgejoEnvironmentDefaults.js"
import type { ForgejoConfiguration } from "../configuration/forgejoConfigurationSchema.js"

type ForgejoGitCredentialTransportAllowedOptions = {
  protocol: string
  host: string
  configuration: ForgejoConfiguration
  env: Record<string, string | undefined>
}

/**
 * Tokens travel over HTTPS only. Plain HTTP is allowed solely when fo itself is
 * configured (environment base URL or persisted default host) with an http:// URL
 * for this exact host.
 */
export function forgejoGitCredentialTransportAllowed(options: ForgejoGitCredentialTransportAllowedOptions): boolean {
  if (options.protocol === "https") return true
  if (options.protocol !== "http") return false
  const defaults = forgejoEnvironmentDefaultsResolve({ env: options.env })
  const configuredUrls = [defaults.host, defaults.fallbackHost, options.configuration.default_host]
  return configuredUrls.some((value) => {
    if (value === undefined) return false
    const baseUrl = forgejoBaseUrlParse(value)
    if (!baseUrl.success) return false
    const url = new URL(baseUrl.data)
    return url.protocol === "http:" && url.host === options.host
  })
}

export type { ForgejoGitCredentialTransportAllowedOptions }
