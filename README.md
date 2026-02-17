# AI Summary Demo (client + mock server)

## Overview
This demo contains:
- `server/` — Express mock API that serves `/api/summary` and `/api/raw` (dashboard JSON).
- `client/` — Vite + React + Tailwind frontend. The UI displays the AI summary as scrollable chat bubbles (typing indicator + regenerate button).

## Run (two terminals)

### 1) Start server
```bash
cd server
npm install
npm start
