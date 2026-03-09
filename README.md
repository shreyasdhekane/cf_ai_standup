# cf_ai_standup

An AI-powered daily standup generator built on Cloudflare's developer platform. Paste your tasks, commits, or notes — the app formats a clean standup update and remembers your history across sessions.

🔗 **Live Demo:** https://cf-ai-standup.pages.dev

---

## What it does

- Paste raw notes (tasks, commits, blockers) into the input
- AI generates a structured standup in ✅ Yesterday / 🔨 Today / 🚧 Blockers format
- Standup history is persisted across sessions using Durable Objects
- Click any past standup in the history panel to view it again

---

## Tech Stack

| Layer          | Technology                                           |
| -------------- | ---------------------------------------------------- |
| Frontend       | HTML, CSS, JavaScript — deployed on Cloudflare Pages |
| Backend        | Cloudflare Workers (TypeScript)                      |
| Memory / State | Cloudflare Durable Objects                           |
| LLM            | Llama 3.3 70B via Groq API                           |

---

## Project Structure

```
cf_ai_standup/
├── backend/          # Cloudflare Worker + Durable Object
│   ├── src/
│   │   └── index.ts  # Worker logic + StandupSession Durable Object
│   └── wrangler.jsonc
├── frontend/         # Static site deployed on Cloudflare Pages
│   ├── index.html
│   ├── style.css
│   └── app.js
├── README.md
└── PROMPTS.md
```

---

## API Endpoints

| Method | Endpoint                | Description                         |
| ------ | ----------------------- | ----------------------------------- |
| POST   | `/standup?session=<id>` | Generate standup summary from input |
| GET    | `/history?session=<id>` | Fetch past standups for a session   |
| DELETE | `/history?session=<id>` | Clear standup history               |

---

## Running Locally

### Prerequisites

- Node.js 18+
- Cloudflare account
- Groq API key (free at [console.groq.com](https://console.groq.com))

### Backend

```bash
cd backend
npm install
npx wrangler secret put GROQ_API_KEY
npm run dev
```

### Frontend

Open `frontend/index.html` directly in your browser, or serve it locally:

```bash
npx serve frontend
```

> For local dev, update the `API` constant in `frontend/app.js` to `http://localhost:8787`

---

## Deployment

### Deploy Backend (Cloudflare Workers)

```bash
cd backend
npx wrangler secret put GROQ_API_KEY
npx wrangler deploy
```

### Deploy Frontend (Cloudflare Pages)

```bash
npx wrangler pages deploy frontend --project-name=cf-ai-standup
```

---

The Durable Object maintains persistent state per user session — each session ID maps to a unique DO instance with its own storage.
