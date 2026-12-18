import * as a from "valibot"
import { createResult, createResultError } from "#result"
import type { ForgejoResult } from "../errors/forgejoResult.js"
import type { ForgejoPagination } from "../http/forgejoPaginationParse.js"
import type { ForgejoRestTransport } from "../http/forgejoRestTransportCreate.js"
import { type ForgejoUser, forgejoUserSchema } from "./forgejoUserSchema.js"
import { type ForgejoUserSearchOptions, forgejoUserSearchOptionsSchema } from "./forgejoUserSearchOptionsSchema.js"

export async function forgejoUserSearchPage(
  transport: ForgejoRestTransport,
  input: unknown,
): Promise<ForgejoResult<{ users: ForgejoUser[]; pagination?: ForgejoPagination }>> {
  const op = "forgejoUserSearch"
  const parsed = a.safeParse(forgejoUserSearchOptionsSchema, typeof input === "string" ? { query: input } : input)
  if (!parsed.success) return createResultError(op, a.summarize(parsed.issues))
  const options: ForgejoUserSearchOptions = parsed.output
  const query = options.query ?? options.q
  if (!query) return createResultError(op, "A user search query is required")
  const response = await transport.request({
    path: "/api/v1/users/search",
    query: {
      q: query,
      page: options.page,
      limit: options.limit,
      ...(options.sort === undefined ? {} : { sort: options.sort }),
      ...(options.order === undefined ? {} : { order: options.order }),
    },
  })
  if (!response.success) return response
  const data = response.data.data
  const usersInput = typeof data === "object" && data !== null && "data" in data ? data.data : data
  const users = a.safeParse(a.array(forgejoUserSchema), usersInput)
  if (!users.success) return createResultError(op, a.summarize(users.issues))
  return createResult({
    users: users.output,
    ...(response.data.pagination === undefined ? {} : { pagination: response.data.pagination }),
  })
}
