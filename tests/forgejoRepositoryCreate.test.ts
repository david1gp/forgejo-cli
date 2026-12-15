import { expect, test } from "bun:test"
import { forgejoRepositoryCreate, forgejoRestTransportCreate } from "../src/index.js"

test("repository creation selects the personal or organization endpoint based on the authenticated login", async () => {
  const calls: string[] = []
  const transport = forgejoRestTransportCreate({
    baseUrl: "https://forgejo.example.test",
    fetch: async (input, init) => {
      const path = new URL(String(input)).pathname
      calls.push(`${init?.method ?? "GET"} ${path}`)
      return new Response(JSON.stringify(path === "/api/v1/user" ? { login: "moses" } : { name: "demo" }))
    },
  })
  if (!transport.success) throw new Error("Could not create test transport")

  for (const organization of [undefined, "MoSeS", "team/a"]) {
    const result = await forgejoRepositoryCreate(transport.data, { name: "demo", organization })
    expect(result.success).toBe(true)
  }
  expect(calls).toEqual([
    "POST /api/v1/user/repos",
    "GET /api/v1/user",
    "POST /api/v1/user/repos",
    "GET /api/v1/user",
    "POST /api/v1/orgs/team%2Fa/repos",
  ])
})

test("repository creation stops if the authenticated user cannot be identified", async () => {
  const calls: string[] = []
  const transport = forgejoRestTransportCreate({
    baseUrl: "https://forgejo.example.test",
    fetch: async (input) => {
      calls.push(new URL(String(input)).pathname)
      return new Response("{}")
    },
  })
  if (!transport.success) throw new Error("Could not create test transport")
  const result = await forgejoRepositoryCreate(transport.data, { name: "demo", organization: "moses" })
  expect(result.success).toBe(false)
  expect(calls).toEqual(["/api/v1/user"])
})
