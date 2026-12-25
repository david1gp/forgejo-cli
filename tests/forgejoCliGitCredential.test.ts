import { afterEach, expect, test } from "bun:test"
import { mkdtemp, readFile, rm } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { createResult } from "#result"
import { forgejoCliRun } from "../src/cli/forgejoCliRun.js"
import { forgejoConfigurationSave } from "../src/index.js"

const temporaryDirectories: string[] = []
const storedToken = "stored-application-token"

afterEach(async () => {
  await Promise.all(temporaryDirectories.splice(0).map((path) => rm(path, { recursive: true, force: true })))
})

async function configurationFileCreate(): Promise<string> {
  const directory = await mkdtemp(join(tmpdir(), "forgejo-cli-git-credential-"))
  temporaryDirectories.push(directory)
  const path = join(directory, "config.json")
  await forgejoConfigurationSave({ hosts: { "forge.example.test": storedToken } }, { path })
  return path
}

async function credentialHelperRun(
  action: string,
  input: string,
  env: Record<string, string | undefined>,
): Promise<{ success: boolean; output: string }> {
  const output: string[] = []
  const result = await forgejoCliRun(["auth", "git-credential", action], {
    env,
    stdinRead: async () => createResult(input),
    outputWrite: (value: string) => {
      output.push(value)
      return createResult(null)
    },
  })
  return { success: result.success, output: output.join("") }
}

test("git credential get prints username and password for a configured host", async () => {
  const env = { FORGEJO_CONFIG_FILE: await configurationFileCreate() }
  const result = await credentialHelperRun("get", "protocol=https\nhost=forge.example.test\n\n", env)
  expect(result).toEqual({ success: true, output: `username=oauth2\npassword=${storedToken}\n` })
})

test("git credential get prints nothing for a host without a credential", async () => {
  const env = { FORGEJO_CONFIG_FILE: await configurationFileCreate(), FORGEJO_TOKEN: "generic-token" }
  const result = await credentialHelperRun("get", "protocol=https\nhost=other.example.test\n\n", env)
  expect(result).toEqual({ success: true, output: "" })
})

test("git credential get never sends a configured token to a different port or host", async () => {
  const env = { FORGEJO_CONFIG_FILE: await configurationFileCreate() }
  const result = await credentialHelperRun("get", "protocol=https\nhost=forge.example.test:8443\n\n", env)
  expect(result).toEqual({ success: true, output: "" })
})

test("git credential get refuses plain http unless fo is configured with an http base URL for that host", async () => {
  const configurationFile = await configurationFileCreate()
  const refused = await credentialHelperRun("get", "protocol=http\nhost=forge.example.test\n\n", {
    FORGEJO_CONFIG_FILE: configurationFile,
  })
  expect(refused).toEqual({ success: true, output: "" })

  const allowed = await credentialHelperRun("get", "protocol=http\nhost=forge.example.test\n\n", {
    FORGEJO_CONFIG_FILE: configurationFile,
    FORGEJO_BASE_URL: "http://forge.example.test",
  })
  expect(allowed).toEqual({ success: true, output: `username=oauth2\npassword=${storedToken}\n` })
})

test("git credential store and erase are silent no-ops that keep the stored credential", async () => {
  const configurationFile = await configurationFileCreate()
  const before = await readFile(configurationFile, "utf8")
  const env = { FORGEJO_CONFIG_FILE: configurationFile }
  const input = `protocol=https\nhost=forge.example.test\nusername=oauth2\npassword=${storedToken}\n\n`
  expect(await credentialHelperRun("store", input, env)).toEqual({ success: true, output: "" })
  expect(await credentialHelperRun("erase", input, env)).toEqual({ success: true, output: "" })
  expect(await readFile(configurationFile, "utf8")).toBe(before)
  const afterwards = await credentialHelperRun("get", "protocol=https\nhost=forge.example.test\n\n", env)
  expect(afterwards.output).toBe(`username=oauth2\npassword=${storedToken}\n`)
})

test("git credential get rejects a request without protocol and host", async () => {
  const env = { FORGEJO_CONFIG_FILE: await configurationFileCreate() }
  const result = await credentialHelperRun("get", "protocol=https\n\n", env)
  expect(result.success).toBe(false)
  expect(result.output).toBe("")
})
