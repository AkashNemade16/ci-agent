import { openai } from "./openai.client"

export async function generateResponse(
  memory:string,
  config: { instructions: string; tools: Parameters<typeof openai.responses.create>[0]["tools"] }
) {
  return openai.responses.create({
    model: "gpt-5.4-mini",
    instructions: config.instructions,
    input: memory,
    tools: config.tools,
    parallel_tool_calls: false
  })
}