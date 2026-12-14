import { githubService } from "../services/github.services"

export const getFailedTestsTool = {
  definition: {
    type: "function",
    name: "get_failed_tests",
    description: "Retrieve failed tests for a build",

    parameters: {
      type: "object",
      properties: {
        buildId: {
          type: "integer"
        }
      },
      required: ["buildId"],
      additionalProperties: false
    },

    strict: true
  },

  execute: async ({ buildId }: { buildId: number }) => {
    return githubService.getFailedTests(buildId)
  }
}