import { runAgentLoop } from "./agent.loop"
import { systemPrompt } from "../prompts/system.prompt"
import { tools } from "../tools/tool.registry"

export async function githubAgent(question: string) {
  return runAgentLoop({
    question,
    instructions: systemPrompt,
    tools: tools.map(tool => ({ ...tool, type: "function" as const })),
    maxIterations: 5
  })
}