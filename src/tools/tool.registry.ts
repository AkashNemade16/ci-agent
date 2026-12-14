import { getBuildStatusTool } from "./getBuildStatus.tool"
import { getFailedTestsTool } from "./getFailedTests.tool"

export const toolRegistry = {
  get_build_status: getBuildStatusTool,
  get_failed_tests: getFailedTestsTool
}

export const tools = Object.values(
  toolRegistry
).map(tool => tool.definition)