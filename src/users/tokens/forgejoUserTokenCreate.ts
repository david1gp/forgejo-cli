import * as a from "valibot"
import { createResultError } from "#result"
import type { ForgejoResult } from "../../errors/forgejoResult.js"
import type { ForgejoRestTransport } from "../../http/forgejoRestTransportCreate.js"
import { forgejoUserReferenceParse } from "../forgejoUserReferenceParse.js"
import {
  type ForgejoUserTokenCreateOptions,
  forgejoUserTokenCreateOptionsSchema,
} from "./forgejoUserTokenCreateOptionsSchema.js"
import { type ForgejoUserToken, forgejoUserTokenSchema } from "./forgejoUserTokenSchema.js"

export async function forgejoUserTokenCreate(
  transport: ForgejoRestTransport,
  userInput: unknown,
  input: unknown,
): Promise<ForgejoResult<ForgejoUserToken>> {
  const op = "forgejoUserTokenCreate"
  const user = forgejoUserReferenceParse(userInput)
  if (!user.success) return createResultError(op, user.errorMessage)
  const parsed = a.safeParse(forgejoUserTokenCreateOptionsSchema, input)
  if (!parsed.success) return createResultError(op, a.summarize(parsed.issues))
  const options: ForgejoUserTokenCreateOptions = parsed.output
  const response = await transport.request({
    path: `/api/v1/users/${encodeURIComponent(user.data)}/tokens`,
    method: "POST",
    body: {
      name: options.name,
      ...(options.scopes === undefined ? {} : { scopes: options.scopes }),
    },
  })
  if (!response.success) return response
  const token = a.safeParse(forgejoUserTokenSchema, response.data.data)
  if (!token.success) return createResultError(op, a.summarize(token.issues))
  return { success: true, data: token.output }
}
