# CI Agent

> **Prototype:** This is an experimental proof of concept, not a production CI
> integration. The agent calls the live OpenAI API, but GitHub build and test
> data are currently hard-coded examples. It does not read or modify a real
> repository, workflow, or source file.

CI Agent demonstrates an LLM-driven workflow for answering questions about
continuous-integration failures. The model can request two read-only tools:

- `get_build_status` returns a sample status for a branch.
- `get_failed_tests` returns sample failed-test details for a build.

Tool arguments are checked with Zod before execution. The model uses the tool
results to produce a natural-language explanation and a possible next step.
See [ARCHITECTURE.md](./ARCHITECTURE.md) for the execution flow and planned
steps toward a live CI integration.

## Requirements

- Node.js and npm
- An OpenAI API key with access to the model configured in
  `src/llm/llm.service.ts`

## Setup

```sh
npm install
cp .env.example .env
```

Set `OPENAI_API_KEY` in `.env`. Keep this file private; it is ignored by Git.
Never commit API keys or place secrets in questions sent to the model.

## Run the agent

```sh
npm start
```

The current entry point asks, “Why did my checkout branch build fail?” and
prints the model's response. Update the question in `src/index.ts` to try a
different prompt. This makes a real OpenAI API request and may incur usage
charges.

For automatic restart while editing:

```sh
npm run dev
```

The runtime flow is: the agent sends the question and tool definitions to the
model; the model may request a tool; the app validates and runs that request;
then the model receives the result and generates its answer. The current loop
allows up to five model turns.

## Current limitations

- GitHub data is simulated by fixed values in `src/services/github.services.ts`.
  Branch names and build IDs do not select real GitHub Actions runs.
- The question is currently hard-coded in `src/index.ts`; there is no CLI or
  web interface.
- Automated tests are not configured yet. `npm test` is a placeholder and
  exits with an error.
- This prototype is not suitable for production decisions or unattended
  remediation.

## Project guidance

The `.github/agents/github-ci-debugger.agent.md` file describes the separate
GitHub Copilot coding agent for helping develop this repository. It is not the
runtime CI Agent described above. Keep the two roles distinct when making
changes or reporting results.
