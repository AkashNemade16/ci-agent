import { toolRegistry } from "../tools/tool.registry"
import { validateTool } from "../guardrails/input.validator"
import { ResponseFunctionToolCall } from "openai/resources/responses/responses.mjs"

export async function executeTool(call: ResponseFunctionToolCall) {
  const args = JSON.parse(call.arguments)

  const validatedArgs = validateTool(
    call.name,
    args
  )

  const tool = toolRegistry[call.name as keyof typeof toolRegistry]

  return (tool.execute as (args: typeof validatedArgs) => ReturnType<typeof tool.execute>)(validatedArgs)
}