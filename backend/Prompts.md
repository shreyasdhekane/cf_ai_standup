# PROMPTS.md

AI-assisted prompts used during the development of cf_ai_standup.

---

## Prompt 1 — Project Scaffolding

> "Set up a Cloudflare Worker with Durable Objects for conversation memory. The app should accept user input via a POST request, call an LLM to generate a standup summary, and store history in a Durable Object."

---

## Prompt 2 — Durable Object Design

> "Design a StandupSession Durable Object in TypeScript that stores an array of standup entries (date, input, summary) in Cloudflare's SQLite-backed storage. Include addStandup, getHistory, and clearHistory methods."

---

## Prompt 3 — LLM Integration

> "Integrate Groq API with Llama 3.3 70B to generate standup summaries. The system prompt should instruct the model to output in this format: ✅ Yesterday, 🔨 Today, 🚧 Blockers. Include the last 5 standups as context."

---

## Prompt 4 — CORS & Routing

> "Add CORS headers to all responses in the Cloudflare Worker and implement routing for POST /standup, GET /history, and DELETE /history. Use URL search params for session ID."

---

## Prompt 5 — Frontend UI

> "Build a dark terminal-aesthetic single-page frontend in HTML, CSS, and JS. Left panel has a textarea input and generated standup output. Right panel shows standup history cards. Use JetBrains Mono and Syne fonts with an orange accent color."

---

## Prompt 6 — Debugging

> "The Anthropic API is returning an insufficient credits error. Switch the LLM call to use Groq's OpenAI-compatible API at https://api.groq.com/openai/v1/chat/completions with model llama-3.3-70b-versatile."

---

## Prompt 7 — Durable Object Migration

> "Fix Cloudflare deploy error: the worker was previously using MyDurableObject but is now using StandupSession. Add a rename_class migration in wrangler.jsonc to handle this."
