import { z } from "zod"

export function validateTool(name: string, args: unknown) {
  switch (name) {
    case "get_build_status":
      return z.object({
        branch: z.string().min(1)
      }).strict().parse(args)

    case "get_failed_tests":
      return z.object({
        buildId: z.number().int().positive()
      }).strict().parse(args)

    default:
      throw new Error("Unauthorized tool")
  }
}