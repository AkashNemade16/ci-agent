# CI Agent architecture

This Node.js prototype answers a CI question by letting an OpenAI model request
evidence through two read-only tools. The model proposes calls; the application
validates and executes them. **OpenAI is live, but GitHub data is simulated.**
The entry point currently asks a fixed question; see the README for setup and
run instructions.

## Components

```mermaid
flowchart TD
    Entry["index.ts: fixed question"] --> Agent["GitHub agent"]
    Prompt["System prompt"] --> Agent
    Registry["Tool registry"] -->|definitions| Agent
    Agent --> Loop["Agent loop + per-question history"]
    Loop --> LLM["LLM service and OpenAI client"]
    LLM <-->|Responses API| Model["OpenAI"]
    LLM -->|text or tool request| Loop
    Loop -->|function call| Executor["Tool executor"]
    Executor -->|validate arguments| Validator["Zod allowlist"]
    Executor -->|dispatch validated call| Registry
    Registry --> Status["get_build_status"]
    Registry --> Tests["get_failed_tests"]
    Status --> Mock["GitHub service: fixtures"]
    Tests --> Mock
    Mock -->|result via executor| Loop
    Loop -->|final text via agent| Entry
```

- [Entry point](src/index.ts) asks about the `checkout` branch and prints the answer.
  The [agent](src/agents/github.agent.ts) supplies the [prompt](src/prompts/system.prompt.ts),
  tool definitions, and a five-turn limit. The [Copilot agent](.github/agents/github-ci-debugger.agent.md)
  is an editor assistant, not part of this runtime.
- The [loop](src/agents/agent.loop.ts) keeps history in a local array. It does
  not use [ConversationMemory](src/memory/conversation.memory.ts) or persist
  information between questions.
- The [LLM service](src/llm/llm.service.ts) sends instructions, history and tool
  definitions to `gpt-5.4-mini` with parallel calls disabled. The
  [client](src/llm/openai.client.ts) loads `OPENAI_API_KEY` through dotenv.
  Questions and tool results enter model context; keep secrets out of both.
- The [registry](src/tools/tool.registry.ts) exposes schemas to the model and
  handlers to the [executor](src/tools/tool.executor.ts). The executor parses
  JSON and runs [Zod validation](src/guardrails/input.validator.ts) before dispatch.
  Unknown tools and extra argument fields are rejected.

## Example: why did checkout fail?

The [GitHub service](src/services/github.services.ts) returns fixed examples,
not evidence from a real workflow. The prompt suggests this sequence, but the
loop does not enforce the ordering or require either call.

```mermaid
sequenceDiagram
    participant A as Agent loop
    participant M as OpenAI
    participant T as Validated tools
    A->>M: Question and tool definitions
    M-->>A: get_build_status(branch = checkout)
    A->>T: Validate nonempty branch and execute
    T-->>A: Build 8172 failed
    A->>M: History with call and matching result
    M-->>A: get_failed_tests(buildId = 8172)
    A->>T: Validate positive integer and execute
    T-->>A: CheckoutSummary.test.tsx expected 90, received 100
    A->>M: Updated history with matching result
    M-->>A: Explanation and suggested next check
```

The mismatch is evidence of a failed assertion, not proof of a specific bug.
Each result is JSON-encoded and linked to its request by `call_id`. A response
without function calls ends the loop immediately. If the fifth response still
requests a tool, the loop executes it and then throws `Execution limit reached`
without another model turn. API, parsing, validation and tool errors propagate.

## Path to live CI

1. **Test the boundaries.** The test directories are empty and
   [npm test](package.json) is a placeholder. Use Vitest with mocked model
   responses to check call/result pairing, rejected arguments, successful
   builds, failed builds and the turn limit without a live API key.
2. **Replace fixtures behind the service.** Configure the repository and
   workflow explicitly. Resolve a branch to a GitHub Actions run ID and read
   failures from that run's test report artifact. Distinguish absent reports
   from passing tests. Return only bounded, redacted evidence to the model.
