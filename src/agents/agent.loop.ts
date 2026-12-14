import { generateResponse } from "../llm/llm.service"
import { executeTool } from "../tools/tool.executor"

export async function runAgentLoop(
  config: Parameters<typeof generateResponse>[1] & {
    question: string
    maxIterations: number
  }
) {
  let memory: Parameters<typeof generateResponse>[0] = config.question

  for (let i = 0; i < config.maxIterations; i++) {
    const response = await generateResponse(
      memory,
      config
    )

    const calls = response.output.filter(
      item => item.type === "function_call"
    )

    if (calls.length === 0) {
      return response.output_text
    }

    memory += `\n${JSON.stringify(response.output)}`

    for (const call of calls) {
      const result = await executeTool(call)

      memory += `\n${JSON.stringify({
        type: "function_call_output",
        call_id: call.call_id,
        output: JSON.stringify(result)
      })}`
    }
  }

  throw new Error("Execution limit reached")
}