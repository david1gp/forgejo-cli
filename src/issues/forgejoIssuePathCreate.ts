import type { ForgejoRepositoryIdentifier } from "../repositories/forgejoRepositoryIdentifierSchema.js"
import { forgejoRepositoryPathCreate } from "../repositories/forgejoRepositoryPathCreate.js"

function forgejoIssuePathCreate(repository: ForgejoRepositoryIdentifier, number?: number): string {
  const path = `${forgejoRepositoryPathCreate(repository)}/issues`
  return number === undefined ? path : `${path}/${encodeURIComponent(String(number))}`
}

export { forgejoIssuePathCreate }
