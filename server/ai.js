import { calculatePriority } from "./domain.js";

const MODEL = process.env.ANTHROPIC_MODEL || "claude-3-5-sonnet-20241022";
const CLAUDE_URL = "https://api.anthropic.com/v1/messages";

async function askClaude(system, prompt, maxTokens = 900) {
  const response = await fetch(CLAUDE_URL, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-api-key": process.env.ANTHROPIC_API_KEY,
      "anthropic-version": "2023-06-01"
    },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: maxTokens,
      system,
      messages: [{ role: "user", content: prompt }]
    })
  });
  if (!response.ok) {
    const detail = await response.text();
    throw new Error(`Claude API returned ${response.status}: ${detail.slice(0, 400)}`);
  }
  const payload = await response.json();
  const text = payload.content?.filter((part) => part.type === "text").map((part) => part.text).join("\n");
  if (!text) throw new Error("Claude API returned no text content.");
  return text;
}

export function getAiMode() {
  return process.env.ANTHROPIC_API_KEY ? "Claude API" : "Mock AI";
}

export async function analyzeCompany(company) {
  const priority = calculatePriority(company);
  const base = {
    ...priority,
    bestChannel: company.verified ? "Professional email" : "Research first",
    analysis: company.verified
      ? "The sourced trigger may indicate a change in spend or operating complexity. Confirm the finance workflow with the prospect before assuming a pain point."
      : "This is a demo cohort entry, not a researched prospect. Verify an actual company-specific growth signal and finance contact before outreach.",
    mode: getAiMode()
  };
  if (!process.env.ANTHROPIC_API_KEY) return base;

  const text = await askClaude(
    "You are a careful B2B growth research assistant. Separate evidence from hypotheses. Never invent business facts, people, links, or product outcomes. Recommend a channel and a 0-100 fit score with concise point-by-point reasoning.",
    `Analyze this record. Treat only the trigger and URL as evidence, and frame expense pain as a hypothesis. Return JSON with keys score (integer 0-100), confidence, bestChannel, analysis, reasons (array of {label, points, detail}).\n${JSON.stringify(company)}`
  );
  return { ...base, ...parseJsonObject(text), mode: "Claude API" };
}

export async function generateMessage(company, channel) {
  const mode = getAiMode();
  if (!process.env.ANTHROPIC_API_KEY) {
    return { ...mockMessage(company, channel), mode };
  }
  const text = await askClaude(
    "Write one concise, respectful B2B outreach draft. Use the supplied company trigger exactly as a fact only because the user verified it. Connect it to a plausible finance workflow hypothesis, not a claim. Explain Volopay naturally without promising savings. Include a short CTA. Do not fabricate facts, statistics, contacts, or product capabilities.",
    `Create a ${channel} draft for ${company.name}. Verified trigger: ${company.trigger} (date: ${company.triggerDate}; source: ${company.sourceUrl}). Finance contact: ${company.decisionMaker} (${company.jobTitle}). Return JSON with subject (empty string if not email) and body only.`
  );
  return { ...parseJsonObject(text), mode };
}

function mockMessage(company, channel) {
  const trigger = company.trigger.trim();
  const opening = `I noticed ${company.name}'s update about ${trigger}.`;
  const value = "When growth adds campaign, supplier, and team spend, keeping card limits and approvals visible can become harder. Volopay brings company cards and expense controls into one workflow, while your finance team can keep its existing accounting process.";
  const cta = "Would a brief conversation next week be useful?";
  if (channel === "Professional email") {
    return { subject: `A question on finance workflows at ${company.name}`, body: `Hi ${company.decisionMaker || "there"},\n\n${opening} ${value}\n\nWould a brief conversation next week be useful?\n\nRegards,\n[Your name]` };
  }
  if (channel === "LinkedIn connection request") {
    return { subject: "", body: `Hi ${company.decisionMaker || "there"} — ${opening} I work with teams thinking about spend controls as they scale. Open to connecting?` };
  }
  if (channel === "LinkedIn direct message") {
    return { subject: "", body: `Hi ${company.decisionMaker || "there"}, ${opening} ${value} ${cta}` };
  }
  return { subject: "", body: `Hi ${company.decisionMaker || "there"} — ${opening} If managing new campaign and supplier spend is on your radar, Volopay can help centralize cards and expense controls alongside your current accounting setup. Open to a short chat?` };
}

export async function generateFollowUp(company, channel) {
  if (!process.env.ANTHROPIC_API_KEY) {
    return {
      subject: channel === "Professional email" ? `Following up on ${company.name}'s finance workflow` : "",
      body: `Hi ${company.decisionMaker || "there"}, just following up on my note about ${company.trigger}. If spend controls or approvals are a priority as you work through this, I would be glad to share how Volopay fits alongside an existing accounting setup. Would a short conversation be useful?`,
      mode: "Mock AI"
    };
  }
  const text = await askClaude(
    "Write a polite, concise B2B follow-up after five days without a reply. Include the verified company trigger and one low-pressure CTA. Do not guilt or pressure the recipient.",
    `Company: ${company.name}. Verified trigger: ${company.trigger}. Channel: ${channel}. Return JSON with subject and body.`
  );
  return { ...parseJsonObject(text), mode: "Claude API" };
}

export async function handleObjection() {
  const response = "That makes sense—bank cards and Tally may already cover the basics well. The distinction is that a card gives someone a way to pay, while centralized expense management can add configurable limits, approval workflows, and shared visibility across company spending. Volopay may sit alongside your existing accounting process rather than replace it; your team can continue using Tally for its current role. If useful, we could compare that workflow with how your team handles approvals today—no need to change what is already working.";
  if (!process.env.ANTHROPIC_API_KEY) return { response, mode: "Mock AI" };
  const text = await askClaude(
    "Respond empathetically to this exact objection: We already use bank cards and Tally. We are fine. Acknowledge their current tools, explain centralized controls versus payment cards, explain possible complementarity with existing accounting software, and avoid aggressive selling or unsupported claims. Return only the response.",
    '"We already use bank cards and Tally. We are fine."'
  );
  return { response: text, mode: "Claude API" };
}

function parseJsonObject(text) {
  const candidate = text.match(/\{[\s\S]*\}/)?.[0];
  if (!candidate) throw new Error("AI response did not contain the expected JSON object.");
  return JSON.parse(candidate);
}
