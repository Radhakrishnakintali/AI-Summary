# Vite + Express AI Summary Starter

This starter repo demonstrates a minimal Vite (React + Tailwind) frontend and an Express backend
that streams OpenAI responses to the client for a typewriter-style AI summary.

## Features
- Vite + React frontend (Tailwind ready)
- Express backend with `/api/summary/stream` streaming endpoint (proxy to OpenAI)
- Example `StreamingAiSummary` component that streams and types the AI summary
- Instructions to run locally

> ⚠️ **Security**: Never expose your OpenAI API key in the browser. Use the server `.env` to store it.

## Quick start

1. Install dependencies for server and client:
```bash
cd vite-express-ai-summary-starter
cd server
npm install
cd ../client
npm install
```

2. Set your OpenAI API key in `server/.env`:
```
OPENAI_API_KEY=sk-...
PORT=3001
```

3. Run server and client in separate terminals:
```bash
# terminal 1
cd server
npm run dev

# terminal 2
cd client
npm run dev
```

4. Open the Vite app (it will tell you the URL, typically http://localhost:5173).

## Notes
- The server uses Node 18+ `fetch` streaming. Use Node 18 or later.
- The backend proxies to OpenAI. Add auth/ratelimit for production.
- Tailwind is preconfigured; you can customize `tailwind.config.cjs`.
