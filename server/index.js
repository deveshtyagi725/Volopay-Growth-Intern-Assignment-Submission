import "dotenv/config";
import express from "express";
import cors from "cors";
import { randomUUID } from "node:crypto";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { analyzeCompany, generateFollowUp, generateMessage, getAiMode, handleObjection } from "./ai.js";
import { assessExpenseHealth, calculatePriority, isValidHttpUrl, OUTREACH_CHANNELS, PIPELINE_STAGES, requireEvidenceQualified } from "./domain.js";
import { getStorageMode, initializeStore, readState, writeState } from "./store.js";

const app = express();
const port = Number(process.env.PORT || 3001);
const here = path.dirname(fileURLToPath(import.meta.url));

app.use(cors({ origin: process.env.CLIENT_ORIGIN || "http://localhost:5173" }));
app.use(express.json({ limit: "1mb" }));

app.get("/api/health", (_request, response) => {
  response.json({ status: "ok", storage: getStorageMode(), ai: getAiMode() });
});

app.get("/api/state", asyncRoute(async (_request, response) => {
  response.json(await readState());
}));

app.post("/api/companies", asyncRoute(async (request, response) => {
  const { name, industry, website, headquarters } = request.body || {};
  if (!name?.trim() || !industry?.trim() || !isValidHttpUrl(website)) {
    return response.status(400).json({ error: "Company name, industry, and a valid website URL are required." });
  }
  const state = await readState();
  if (state.companies.some((company) => company.name.toLowerCase() === name.trim().toLowerCase())) {
    return response.status(409).json({ error: "A company with that name already exists." });
  }
  const company = {
    id: randomUUID(),
    name: name.trim(),
    industry: industry.trim(),
    website,
    headquarters: headquarters?.trim() || "Unverified",
    trigger: "",
    triggerDate: "",
    sourceUrl: "",
    decisionMaker: "Unverified",
    jobTitle: "Unverified",
    linkedinUrl: "",
    verified: false,
    stage: "Identified",
    priorityScore: 65
  };
  state.companies.unshift(company);
  addActivity(state, "Company added to research", `${company.name} added as an unverified prospect.`, "research");
  await writeState(state);
  response.status(201).json(company);
}));

app.put("/api/companies/:id/evidence", asyncRoute(async (request, response) => {
  const { trigger, triggerDate, sourceUrl, decisionMaker, jobTitle, linkedinUrl, verified } = request.body || {};
  if (!trigger?.trim() || !triggerDate?.trim() || !isValidHttpUrl(sourceUrl)) {
    return response.status(400).json({ error: "A specific trigger, trigger date, and valid source URL are required." });
  }
  if (linkedinUrl && !isValidHttpUrl(linkedinUrl)) {
    return response.status(400).json({ error: "LinkedIn URL must be a valid HTTP(S) URL." });
  }
  const state = await readState();
  const company = state.companies.find((item) => item.id === request.params.id);
  if (!company) return response.status(404).json({ error: "Company not found." });
  Object.assign(company, {
    trigger: trigger.trim(),
    triggerDate: triggerDate.trim(),
    sourceUrl: sourceUrl.trim(),
    decisionMaker: decisionMaker?.trim() || "Unverified",
    jobTitle: jobTitle?.trim() || "Unverified",
    linkedinUrl: linkedinUrl?.trim() || "",
    verified: verified === true,
    stage: verified === true ? "Researched" : company.stage
  });
  company.priorityScore = calculatePriority(company).score;
  addActivity(state, verified === true ? "Research evidence verified" : "Research evidence updated", `${company.name} — ${company.trigger}`, "research");
  await writeState(state);
  response.json(company);
}));

app.patch("/api/companies/:id/stage", asyncRoute(async (request, response) => {
  const { stage } = request.body || {};
  if (!PIPELINE_STAGES.includes(stage)) return response.status(400).json({ error: "Choose a valid pipeline stage." });
  const state = await readState();
  const company = state.companies.find((item) => item.id === request.params.id);
  if (!company) return response.status(404).json({ error: "Company not found." });
  company.stage = stage;
  addActivity(state, "Pipeline stage updated", `${company.name} moved to ${stage}.`, "pipeline");
  await writeState(state);
  response.json(company);
}));

app.post("/api/ai/analyze", asyncRoute(async (request, response) => {
  const state = await readState();
  const company = state.companies.find((item) => item.id === request.body?.companyId);
  if (!company) return response.status(404).json({ error: "Company not found." });
  response.json(await analyzeCompany(company));
}));

app.post("/api/outreach/generate", asyncRoute(async (request, response) => {
  const { companyIds, channel } = request.body || {};
  if (!OUTREACH_CHANNELS.includes(channel)) return response.status(400).json({ error: "Choose a supported outreach channel." });
  const state = await readState();
  const companies = Array.isArray(companyIds)
    ? companyIds.map((id) => state.companies.find((company) => company.id === id))
    : [];
  if (companies.some((company) => !company)) return response.status(404).json({ error: "One or more selected companies were not found." });
  try {
    requireEvidenceQualified(companies);
  } catch (error) {
    return response.status(400).json({ error: error.message });
  }
  const drafts = [];
  for (const company of companies) {
    const message = await generateMessage(company, channel);
    drafts.push({
      id: randomUUID(),
      companyId: company.id,
      companyName: company.name,
      channel,
      subject: message.subject || "",
      body: message.body,
      mode: message.mode,
      createdAt: new Date().toISOString(),
      status: "Draft — not sent"
    });
  }
  state.drafts.unshift(...drafts);
  addActivity(state, "Outreach drafts generated", `${drafts.length} ${channel} draft${drafts.length === 1 ? "" : "s"} created; none sent.`, "outreach");
  await writeState(state);
  response.status(201).json({ drafts, sent: false });
}));

app.post("/api/outreach/followup", asyncRoute(async (request, response) => {
  const { companyId, channel, daysSinceContact } = request.body || {};
  if (!OUTREACH_CHANNELS.includes(channel)) return response.status(400).json({ error: "Choose a supported outreach channel." });
  if (!Number.isFinite(Number(daysSinceContact)) || Number(daysSinceContact) < 5) {
    return response.status(400).json({ error: "Follow-up drafts are available after at least five days without a reply." });
  }
  const state = await readState();
  const company = state.companies.find((item) => item.id === companyId);
  if (!company) return response.status(404).json({ error: "Company not found." });
  try {
    requireEvidenceQualified([company]);
  } catch (error) {
    return response.status(400).json({ error: error.message });
  }
  const message = await generateFollowUp(company, channel);
  const draft = {
    id: randomUUID(),
    companyId: company.id,
    companyName: company.name,
    channel: `${channel} · five-day follow-up`,
    subject: message.subject || "",
    body: message.body,
    mode: message.mode,
    createdAt: new Date().toISOString(),
    status: "Draft — not sent"
  };
  state.drafts.unshift(draft);
  addActivity(state, "Follow-up draft generated", `${company.name} — five-day follow-up; not sent.`, "outreach");
  await writeState(state);
  response.status(201).json(draft);
}));

app.post("/api/ai/objection", asyncRoute(async (_request, response) => {
  response.json(await handleObjection());
}));

app.post("/api/health-check", asyncRoute(async (request, response) => {
  try {
    response.json(assessExpenseHealth(request.body || {}));
  } catch (error) {
    response.status(400).json({ error: error.message });
  }
}));

app.put("/api/gifts", asyncRoute(async (request, response) => {
  if (!Array.isArray(request.body?.gifts)) return response.status(400).json({ error: "Gifts must be provided as a list." });
  const state = await readState();
  state.gifts = request.body.gifts;
  addActivity(state, "Gifting plan updated", `${state.gifts.length} gifting idea${state.gifts.length === 1 ? "" : "s"} in the plan.`, "gifting");
  await writeState(state);
  response.json(state.gifts);
}));

app.put("/api/event", asyncRoute(async (request, response) => {
  if (!request.body?.name?.trim() || !request.body?.theme?.trim()) {
    return response.status(400).json({ error: "Event name and theme are required." });
  }
  const state = await readState();
  state.event = request.body;
  addActivity(state, "CFO roundtable updated", state.event.name, "event");
  await writeState(state);
  response.json(state.event);
}));

const clientDist = path.resolve(here, "..", "dist");
app.use(express.static(clientDist));
app.get("*", (request, response, next) => {
  if (request.path.startsWith("/api/")) return next();
  response.sendFile(path.join(clientDist, "index.html"), (error) => {
    if (error) next();
  });
});

app.use((error, _request, response, _next) => {
  console.error(error);
  response.status(500).json({ error: error.message || "An unexpected server error occurred." });
});

await initializeStore();
app.listen(port, () => {
  console.log(`Growth platform API listening on http://localhost:${port} (${getStorageMode()} storage; ${getAiMode()}).`);
});

function asyncRoute(handler) {
  return (request, response, next) => Promise.resolve(handler(request, response, next)).catch(next);
}

function addActivity(state, title, detail, kind) {
  state.activities.unshift({ id: randomUUID(), title, detail, time: "Just now", kind });
  state.activities = state.activities.slice(0, 20);
}
