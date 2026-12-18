import * as a from "valibot"
import { createResult, createResultError } from "#result"
import type { ForgejoResult } from "../../errors/forgejoResult.js"
import type { ForgejoRestTransport } from "../../http/forgejoRestTransportCreate.js"
import { type ForgejoUser, forgejoUserSchema } from "../../users/forgejoUserSchema.js"
import { forgejoOrganizationTeamIdResolve } from "./forgejoOrganizationTeamIdResolve.js"
import {
  type ForgejoOrganizationTeamMembersListOptions,
  forgejoOrganizationTeamMembersListOptionsSchema,
} from "./forgejoOrganizationTeamMembersListOptionsSchema.js"

export async function forgejoOrganizationTeamMembersList(
  transport: ForgejoRestTransport,
  organizationInput: unknown,
  teamInput: unknown,
  optionsInput: unknown = {},
): Promise<ForgejoResult<ForgejoUser[]>> {
  const op = "forgejoOrganizationTeamMembersList"
  const team = await forgejoOrganizationTeamIdResolve(transport, organizationInput, teamInput)
  if (!team.success) return createResultError(op, team.errorMessage)
  const parsed = a.safeParse(forgejoOrganizationTeamMembersListOptionsSchema, optionsInput)
  if (!parsed.success) return createResultError(op, a.summarize(parsed.issues))
  const options: ForgejoOrganizationTeamMembersListOptions = parsed.output
  const response = await transport.request({
    path: `/api/v1/teams/${team.data}/members`,
    query: {
      ...(options.page === undefined ? {} : { page: options.page }),
      ...(options.limit === undefined ? {} : { limit: options.limit }),
    },
  })
  if (!response.success) return response
  const members = a.safeParse(a.array(forgejoUserSchema), response.data.data)
  if (!members.success) return createResultError(op, a.summarize(members.issues))
  return createResult(members.output)
}
