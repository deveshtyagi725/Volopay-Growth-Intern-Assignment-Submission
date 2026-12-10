# Volopay Growth Intelligence & Outreach Platform

**A research-first growth workspace for finding relevant Indian D2C and e-commerce prospects, understanding their finance workflows, and preparing thoughtful outreach.**

> **Submission status:** This repository contains a working interactive prototype and a proposed growth plan. The seeded company cohort is explicitly demo data: it does not claim recent company triggers, source-backed dates, verified finance contacts, or completed outreach. Add real evidence before presenting prospect research or generated drafts as assignment deliverables.

**AI assistance:** Copilot SDK in VS Code assisted with the initial application and documentation from the assignment brief. The prompts and planning skill used are listed below because the hand-in asks for them. Review, adapt, and be ready to explain the work before submitting; the current prospect cohort is not live research.

## Project links

- **Source code:** [GitHub repository](https://github.com/deveshtyagi725/Volopay-Growth-Intern-Assignment-Submission)
- **Growth plan:** [docs/growth-plan.md](docs/growth-plan.md)
- **Prospect research worksheet:** [docs/prospect-research-template.csv](docs/prospect-research-template.csv)
- **Outreach drafts:** [docs/outreach-drafts.md](docs/outreach-drafts.md)
- **Submission and sharing checklist:** [docs/submission-checklist.md](docs/submission-checklist.md)
- **Project video (up to five minutes):** [Watch the video](https://drive.google.com/file/d/1pH5ZEcZQpdfk3uPZSVUyxJGRVJUcpPsB/view?usp=sharing)
- **Local run instructions:** below and in this README
- **Hosted app:** Not deployed. Run locally using the steps below, or deploy before submitting if a live URL is expected.

## Why this project

The target market is **Indian D2C and e-commerce companies experiencing rapid expansion**. As teams grow, finance may need to coordinate marketing and operational spend, vendor payments, distributed teams, employee purchases, and spend controls. Those are market-level hypotheses—not claims about the needs of any specific company.

The app links these growth motions into one loop:

**Sourced research → relevant conversations → workflow learning → useful health-check content and events → trusted referrals → better research.**

## Assignment coverage

| Assignment area | Project coverage | Important qualification |
|---|---|---|
| Dashboard and pipeline metrics | Interactive dashboard, chart, recent activity | Seed chart is illustrative; operational metrics start at zero. |
| Target market and Volopay fit | Market selector and fit rationale | Segment hypotheses, not company-specific findings. |
| Company research | 12 real company names, research table, source/contact fields, evidence editor | Seeded company records are demo/unverified; current triggers, dates, source citations, and finance contacts still need researching. |
| AI growth intelligence | Score, reasoning, finance-workflow hypotheses, channel recommendation | Mock AI works locally; Claude path is optional and has not been tested with an external account. |
| Personalized outreach and follow-ups | Four channels, up to five prospects, five-day follow-up, objection response | Draft generation requires user-verified trigger, date, and source. No messages are sent. |
| Gifting and CFO event | Editable gifting plan and private roundtable planner | Budgets and plans are illustrative and require approval. |
| Valuable people and new channel | Five referral channels and interactive expense health check | Assessment outputs are illustrative, not savings or guarantees. |
| Growth strategy | Six motions, flywheel, Week 1 plan, and postponed activities | The accompanying plan is a proposal, not a report of results. |
| Reproducibility | Setup guide, environment variables, tests, and monthly workflow | MongoDB and Claude credentials are not supplied. |

### Research integrity

The seed file at `server/data/seed.json` contains 12 company names as research starting points. Other company-level research fields are blank or labeled unverified. Website URLs are organization links, not evidence for a recent growth trigger. The app does not scrape the web or LinkedIn and does not independently verify sources.

To make a record eligible for outreach, enter a specific development, its date, and a source that supports it; confirm the source yourself; then attest that any contact details entered are verified. The app prevents unverified records from generating customer-facing drafts. Do not remove this gate by substituting hypothetical triggers.

## Product walkthrough

1. **Overview:** inspect the market, dashboard, and clearly labeled illustrative chart.
2. **Company research:** search the demo cohort, add a company, and open **Review** to enter a sourced trigger and verified contact details.
3. **AI intelligence:** review the fit score, point-by-point reasoning, confidence, and suggested next action.
4. **Outreach studio:** after research is verified, select up to five prospects and generate human-reviewable drafts. Drafts are stored as **Draft — not sent**.
5. **CRM pipeline:** move prospects across seven stages by dragging or using the stage selector. “Contacted” is a manual simulation; it sends nothing.
6. **Growth motions:** edit gifting and event plans, review partnership channels, complete the expense health check, and inspect the six-motion strategy.

## Run locally

### Requirements

- Node.js 20 or newer
- npm
- MongoDB is optional; no API key is required for local mock-AI use

### Install and start

```powershell
git clone https://github.com/deveshtyagi725/Volopay-Growth-Intern-Assignment-Submission.git
Set-Location Volopay-Growth-Intern-Assignment-Submission
npm ci
Copy-Item .env.example .env
npm run dev
```

Open `http://localhost:5173`. The Express API runs on `http://localhost:3001`; Vite proxies `/api` requests to it.

### Tests and production build

```powershell
npm test
npm run build
npm start
```

After building, `npm start` serves the production frontend and API on the configured `PORT` (default `3001`). `npm test` checks evidence gating, priority reasoning, and health-check behavior.

## Configuration and integrations

| Variable | Optional | Purpose |
|---|---|---|
| `PORT` | Yes | Express port; defaults to `3001`. |
| `CLIENT_ORIGIN` | Yes | CORS origin; defaults to `http://localhost:5173`. |
| `MONGODB_URI` | Yes | MongoDB connection string. If absent or unavailable at startup, the app uses persistent JSON storage. |
| `ANTHROPIC_API_KEY` | Yes | Enables Claude-powered analysis and drafting. Keep this secret in `.env`, never in frontend code. |
| `ANTHROPIC_MODEL` | Yes | Model identifier available to your Anthropic account. |

Without a Claude key, the app reports **Mock AI** and uses deterministic local responses. With a key, selected research data is sent to the Claude API; confirm your organization permits that use. API errors are reported rather than silently replaced by mock output.

The local JSON fallback was exercised. MongoDB connectivity and the external Claude API were not tested against an account in this project. No email, LinkedIn, WhatsApp, calendar, or CRM sending integration exists.

## Add and verify prospect research

1. Go to **Company research → Add company**. A new company starts unverified.
2. Open **Review** and enter a specific business development, its date, and a direct source URL.
3. Add a finance decision-maker, job title, or LinkedIn URL only if independently confirmed; otherwise leave it blank.
4. Read the source and verify the information before checking the source-review box.
5. Review the score and rationale in **AI intelligence**. Treat pain points as hypotheses, not facts.

The app's research verification is a user attestation; it does not crawl or validate the truth of a URL. A blank worksheet is provided at `docs/prospect-research-template.csv`.

## Generate and review outreach

1. Verify evidence for one to five prospects.
2. In **Outreach studio**, select prospects and a channel: professional email, LinkedIn connection request, LinkedIn DM, or WhatsApp business message.
3. Review every claim, source, recipient, tone, and CTA manually. Use **Copy draft** to transfer text to your approved process.
4. Use the follow-up tool only after at least five days without a reply.
5. Generated drafts remain stored as drafts; they are never sent by this application.

## Key prompts and skills used

The implementation was guided by these prompt themes:

- Build a **functional growth-research and outreach platform**, not a static landing page, for Indian D2C and e-commerce prospects.
- Include company research, transparent AI prioritization, multi-channel draft generation, follow-ups, CRM tracking, gifting, events, partnerships, and an expense-management health check.
- Never invent company triggers, people, dates, source URLs, or verification. Mark sample records as demo data when live research is unavailable.
- Keep outbound messages draft-only and label estimates as illustrative rather than guaranteed savings.
- Provide repeatable installation, testing, configuration, and monthly refresh instructions.

The `creating-implementation-plan` skill was used to structure `plan.md` and map the requested features. No live web-research or contact-scraping skill was used; the demo cohort is not represented as researched.

## Submission preparation

The growth plan, research worksheet, outreach-draft pack, run instructions, and prompts/skills notes are organized in this repository. The project video is linked above. The company instructions shared for this assignment request one Google Drive folder; submitting only this GitHub repository is an alternative, not a confirmed replacement for that requirement. If the evaluator requires the stated format, create the Drive folder and add the repository and video links. See `docs/submission-checklist.md` before submitting.

## Architecture

```text
client/                 React 18, Vite, Tailwind CSS v4
  src/App.jsx            Dashboard, research, AI, outreach, CRM, and growth views
  src/index.css          Responsive visual system
server/
  index.js               Express API and static production serving
  ai.js                  Claude Messages API and mock-AI responses
  domain.js              Evidence rules, score reasoning, health-check calculation
  store.js               MongoDB with persistent JSON fallback
  data/seed.json          Demo cohort and initial app state
  tests/domain.test.js    Focused backend tests
docs/                    Growth plan and submission support material
```
