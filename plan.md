# Volopay Growth Intelligence & Outreach Platform — Implementation Plan

## Objective

Deliver a responsive, working growth-research workspace for an Indian D2C/e-commerce target market. It will cover research, evidence-based prospect qualification, draft-only outreach, pipeline tracking, and the supporting growth motions in the assignment.

## Technical approach

- **Frontend:** React, Vite, Tailwind CSS, Lucide React, and Recharts.
- **Backend:** Express REST API; Claude Messages API when configured, deterministic mock intelligence otherwise.
- **Persistence:** MongoDB through Mongoose when `MONGODB_URI` is configured and reachable; a JSON-file store otherwise.
- **Data integrity:** Seed only real company names as clearly labeled demo cohort records. Do not invent company triggers, dates, finance contacts, LinkedIn profiles, or source citations. Require a user-entered trigger and source URL before generating customer-facing drafts. Outreach is never sent by the app.
- **Testing:** Build the frontend, exercise backend health/state and key business rules, and verify core UI flows where browser tooling is available.

## Requirements and implementation phases

### Phase 1 — Scaffold and shared data (REQ-01, REQ-02)
- Create the Vite React client and Express API.
- Define the shared persisted state and demo-only company seed data.
- Add MongoDB-with-JSON-fallback persistence and clear health reporting.

### Phase 2 — Growth workspace (REQ-03, REQ-04, REQ-05)
- Build the premium responsive dashboard and six-month illustrative pipeline chart.
- Add market selection and the Volopay fit rationale for Indian D2C/e-commerce.
- Add company research table, evidence editing, source links, and priority reasoning.

### Phase 3 — Intelligence and outreach (REQ-06, REQ-07, REQ-08)
- Add AI/mock analysis with a visible score rationale and channel recommendation.
- Generate and persist email, LinkedIn, and WhatsApp drafts for up to five evidence-qualified companies.
- Add five-day follow-up and the requested bank-cards/Tally objection response.
- Keep all messages draft-only; never implement message sending.

### Phase 4 — Pipeline and growth motions (REQ-09, REQ-10, REQ-11, REQ-12)
- Implement the editable prospect pipeline.
- Add gifting, private CFO roundtable planning, and referral partner channels.
- Add an interactive expense-management health check with illustrative-only estimates.
- Explain the six motions, their flywheel, and a practical Week 1 plan.

### Phase 5 — Quality and reproducibility (REQ-13)
- Add focused backend tests for evidence gating, scoring, and health-check calculations.
- Validate the build and primary workflows.
- Document setup, environment variables, data maintenance, outreach regeneration, and monthly reuse.

## Requirement mapping

| Requirement | Coverage | Implementation evidence |
|---|---|---|
| REQ-01 Project architecture and runnable application | Phases 1–5 | `package.json`, `client/`, `server/`, `README.md` |
| REQ-02 Market selection and Volopay fit | Phase 2 | `client/src/App.jsx` |
| REQ-03 Real-company research with truthful verification status | Phase 2 | `server/data/seed.json`, research workflow |
| REQ-04 AI analysis, score rationale, channel advice | Phase 3 | `server/ai.js`, analysis API, intelligence view |
| REQ-05 Personalized multi-channel drafts for up to five companies | Phase 3 | `server/ai.js`, outreach API and view |
| REQ-06 Five-day follow-up and exact objection handling | Phase 3 | AI API and outreach view |
| REQ-07 Dashboard metrics, chart, and activity | Phase 2 | dashboard view and state aggregation |
| REQ-08 Gifts and private CFO roundtable | Phase 4 | persisted state API and workspace views |
| REQ-09 Referral channels and multi-company value | Phase 4 | partnerships view |
| REQ-10 Expense-management health check and illustrative caveat | Phase 4 | health-check form and calculation |
| REQ-11 Editable seven-stage CRM pipeline | Phase 4 | pipeline view and stage API |
| REQ-12 Six-motion strategy and Week 1 sequencing | Phase 4 | strategy view |
| REQ-13 Reproducible setup and monthly workflow | Phase 5 | `README.md` |

## Initial project structure

```text
client/
  index.html
  src/
    App.jsx
    main.jsx
    index.css
server/
  ai.js
  index.js
  store.js
  data/seed.json
  tests/
README.md
plan.md
package.json
vite.config.js
```

## Acceptance checks

- App starts locally and reports whether persistence is MongoDB or JSON fallback.
- Seeded research rows are visibly demo/unverified; absent sources and contacts are never fabricated.
- AI analysis returns a score, rationale, and recommended channel, with mock mode clearly identified.
- Draft generation rejects unverified research and accepts up to five verified records.
- Draft generation never sends a message.
- Stage changes and gifting/event updates persist across restarts.
- Health check is interactive and labels all calculations as illustrative rather than savings guarantees.
- Production build and focused backend tests pass.
