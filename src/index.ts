import { githubAgent } from "./agents/github.agent.ts"

async function main() {
  const response = await githubAgent(
    "Why did my checkout branch build fail?"
  )

  console.log(response)
}

main()