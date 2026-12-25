function forgejoCredentialEnvironmentNamesResolve(host: string): string[] {
  const suffix = host.replace(/[^a-zA-Z0-9]/g, "_").toUpperCase()
  return [`FORGEJO_TOKEN_${suffix}`, "FORGEJO_TOKEN"]
}

export { forgejoCredentialEnvironmentNamesResolve }
