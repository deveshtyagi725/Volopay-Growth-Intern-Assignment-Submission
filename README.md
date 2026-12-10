# Volopay Growth Intelligence & Outreach Platform

A full-stack growth research and outreach workspace built for the Volopay Growth Intern Assignment. It includes a React/Vite dashboard, Express API, evidence-aware company research, optional Claude intelligence, a CRM pipeline, draft-only outreach, and interactive growth experiments.

> **Research integrity:** the seeded list contains 12 real company names as demo research starting points. Company-level headquarters, growth events, event dates, finance leaders, titles, and LinkedIn profiles are deliberately not asserted. Seeded rows are marked **DEMO DATA / unverified** and have no source links. Add and review a dated primary or reputable source before marking a trigger verified. Outreach generation is blocked until that evidence is supplied. The app does not send messages.

## Project architecture

```text
client/                 React 18 single-page app, Vite, Tailwind CSS v4
  src/App.jsx            Dashboard, research, AI, outreach, CRM, and growth modules
  src/index.css          Responsive visual system and utility styles
server/
  index.js               Express API, validation, and static production serving
  ai.js                  Claude Messages API and explicit mock-AI behavior
  domain.js              Evidence rules, score reasoning, and health-check logic
  store.js               MongoDB persistence with JSON-file fallback
  data/seed.json         Clearly labeled demo cohort and initial workspace state
  tests/                 Focused domain and evidence-gating tests
plan.md                  Implementation plan and requirement mapping
```

### Implemented modules

- **Dashboard:** research-record totals, pipeline metrics, illustrative chart, recent activity, and target market selector.
- **Research:** 12-company demo cohort, search/filter, add-company form, evidence editor, trigger/source/date verification, and contact fields that remain blank unless entered.
- **AI intelligence:** 0–100 score, point-by-point reasoning, confidence, growth/expense hypothesis, and suggested outreach channel. Mock mode identifies demo records as unresearched.
- **Outreach:** email, LinkedIn connection request, LinkedIn DM, WhatsApp business draft generation for up to five verified prospects; five-day follow-up; the requested bank-cards/Tally objection. Generated messages are saved as **Draft — not sent**.
- **CRM:** seven-stage Kanban board with drag-and-drop and stage selectors. “Contacted” is a manual simulation only.
- **Relationship motions:** editable gifting plan, private CFO roundtable planner, and five referral-channel descriptions.
- **New channel:** expense-management health check with recommendations and clearly illustrative, non-guaranteed ranges.
- **Growth strategy:** all six motions, their flywheel, a Week 1 plan, and activities to postpone.

## Requirements

- Node.js 20 or newer and npm.
- MongoDB is optional. When `MONGODB_URI` is unset or the server cannot be reached at startup, the app uses persistent JSON storage at `server/data/state.json`.
- No Claude key is needed for local use; the app uses clearly labeled mock AI.

## Install and run

```powershell
npm install
Copy-Item .env.example .env
npm run dev
```

Open the Vite URL printed in the terminal (normally `http://localhost:5173`). The Express API runs on `http://localhost:3001`. The development server proxies `/api` requests to Express.

Run the focused checks and production build:

```powershell
npm test
npm run build
```

For production, build the client and start the API/static server:

```powershell
npm run build
npm start
```

Set `PORT` as needed. The Express server serves `dist/` after a production build.

## Environment variables

| Variable | Required | Purpose |
|---|---:|---|
| `PORT` | No | Express port; defaults to `3001`. |
| `CLIENT_ORIGIN` | No | Allowed browser origin for CORS; defaults to `http://localhost:5173`. |
| `MONGODB_URI` | No | MongoDB connection string. If absent or unavailable at startup, persistent local JSON is used. |
| `ANTHROPIC_API_KEY` | No | Enables Claude-powered analysis and draft generation. Keep it in `.env`, never in frontend code. |
| `ANTHROPIC_MODEL` | No | Claude model ID; defaults to `claude-3-5-sonnet-20241022`. Set a model currently enabled for your Anthropic account. |

When Claude is configured, research context sent to the Claude API includes the selected company record and its user-entered trigger/source. Confirm that your organization permits sending that data to the provider. API errors are surfaced; they do not silently become mock responses. Without a key, the app clearly labels generated content as **Mock AI**.

MongoDB connectivity and Claude API credentials are optional integrations and have not been tested against external accounts in this workspace. The local JSON fallback and mock-AI paths are the default reproducible setup.

## Research and add companies

1. Open **Company research**. Seed rows contain real company names only as a demo cohort; validate all company and contact details independently.
2. Select **Add company** to add a name, industry, and company website. This only creates an unverified research record.
3. Open **Review** and enter a specific business development, its date, and a direct source URL. Use a source that supports the exact trigger; do not infer a trigger from the company website.
4. Enter a finance decision-maker, title, or LinkedIn URL only if independently confirmed. Leave unknown fields blank.
5. Review the source yourself and check the confirmation box before saving. Verification is a user attestation; the application does not crawl or independently verify URLs.
6. Use **AI intelligence** to inspect the score and reasoning. Scores are directional prioritization aids, not customer facts.

The backend API for adding a company is `POST /api/companies`; the evidence editor calls `PUT /api/companies/:id/evidence`. The app intentionally does not auto-import prospects or scrape LinkedIn.

## Generate and review outreach

1. Verify evidence for one to five prospects in Company research.
2. Open **Outreach studio**, select eligible prospects and one channel, then generate drafts.
3. Review the trigger, recipient, claims, tone, and CTA manually. Use **Copy draft** to move it to your approved channel; no send integration exists.
4. The follow-up tool requires a verified prospect and at least five days since contact. It generates another draft only.
5. Use the objection response as a starting point and adapt it to the prospect’s stated workflow.

Each draft is persisted with the channel, AI mode, and **Draft — not sent** status. Re-running generation creates another draft; it does not overwrite or send an earlier one.

## Persistence and monthly reuse

- JSON fallback state is kept in `server/data/state.json`, which is ignored by Git. Back it up before replacing or resetting data.
- On the first run, seed data initializes the local state. Later runs retain the existing state; editing `seed.json` does not overwrite an existing `state.json`.
- With MongoDB configured and reachable at startup, the app stores the complete workspace state in the `growth_app_state` collection. Do not configure production MongoDB with demo records if you want a clean workspace.
- Next month, restart the app and continue from saved state. Review trigger freshness and source links, archive or update stale prospects, add the new month’s researched companies, and use the pipeline to track current activity. Do not reuse a past trigger as current without checking its date.
- For a fresh local demo, stop the app and move the specific `server/data/state.json` file to a backup location; the next start reinitializes from `seed.json`. This reset does not apply to MongoDB.

## Safety and scope

- No email, LinkedIn, WhatsApp, calendar, or CRM provider integration is connected.
- Moving a CRM stage to Contacted only changes the local simulation state.
- Health-check ranges are illustrative arithmetic, not realized savings, forecasts, or guarantees.
- Gifting and event figures are editable planning estimates; check applicable company policy and obtain approval before committing spend.
