import type { ForgejoResult } from "../../errors/forgejoResult.js"
import type { ForgejoRestTransport } from "../../http/forgejoRestTransportCreate.js"
import type { ForgejoIssueComment } from "../../issues/comments/forgejoIssueCommentSchema.js"
import { forgejoPullRequestCommentsGet } from "./forgejoPullRequestCommentsGet.js"

export function forgejoPullRequestCommentsList(
  transport: ForgejoRestTransport,
  pullRequestInput: unknown,
  optionsInput: unknown = {},
): Promise<ForgejoResult<ForgejoIssueComment[]>> {
  return forgejoPullRequestCommentsGet(transport, pullRequestInput, optionsInput)
}
