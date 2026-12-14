import { githubService } from "../services/github.services"

export const getBuildStatusTool = {
  definition: {
    type: "function",
    name: "get_build_status",
    description: "Retrieve latest build status",

    parameters: {
      type: "object",
      properties: {
        branch: {
          type: "string"
        }
      },
      required: ["branch"],
      additionalProperties: false
    },

    strict: true
  },

  execute: async ({ branch }: { branch: string }) => {
    return githubService.getBuildStatus(branch)
  }
}