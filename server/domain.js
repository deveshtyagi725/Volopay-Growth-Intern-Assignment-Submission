export const PIPELINE_STAGES = [
  "Identified",
  "Researched",
  "Qualified",
  "Contacted",
  "Replied",
  "Meeting Booked",
  "Not Interested"
];

export const OUTREACH_CHANNELS = [
  "Professional email",
  "LinkedIn connection request",
  "LinkedIn direct message",
  "WhatsApp business message"
];

export function isValidHttpUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

export function isEvidenceQualified(company) {
  return Boolean(
    company?.verified &&
    company.trigger?.trim() &&
    company.triggerDate?.trim() &&
    isValidHttpUrl(company.sourceUrl)
  );
}

export function requireEvidenceQualified(companies) {
  if (!Array.isArray(companies) || companies.length < 1 || companies.length > 5) {
    throw new Error("Select between one and five prospects.");
  }
  const unverified = companies.filter((company) => !isEvidenceQualified(company));
  if (unverified.length) {
    throw new Error(
      `Add a verified trigger, date, and source URL before outreach: ${unverified.map((item) => item.name).join(", ")}.`
    );
  }
}

export function calculatePriority(company) {
  const reasons = [
    { label: "Target-market fit", points: 45, detail: "Indian D2C/e-commerce cohort matches the selected market." },
    { label: "Expense complexity potential", points: 20, detail: "Multi-channel selling can involve recurring marketing and vendor spend." }
  ];
  if (company?.verified) {
    reasons.push({ label: "Verified growth signal", points: 25, detail: "A dated trigger and source have been reviewed." });
  } else {
    reasons.push({ label: "Evidence gap", points: 0, detail: "No verified growth trigger is attached; research confidence remains low." });
  }
  const score = Math.min(100, reasons.reduce((total, reason) => total + reason.points, 0));
  return {
    score,
    reasons,
    confidence: company?.verified ? "Evidence-qualified" : "Illustrative — demo data"
  };
}

export function assessExpenseHealth(input) {
  const employees = Number(input.employees);
  const cards = Number(input.cards);
  const monthlyExpenses = Number(input.monthlyExpenses);
  const vendors = Number(input.vendors);
  const method = String(input.method || "");
  const numbers = [employees, cards, monthlyExpenses, vendors];
  if (!numbers.every(Number.isFinite) || numbers.some((number) => number < 0)) {
    throw new Error("Enter non-negative values for all numeric fields.");
  }
  if (!Number.isInteger(employees) || !Number.isInteger(cards) || !Number.isInteger(vendors)) {
    throw new Error("Employee, card, and vendor counts must be whole numbers.");
  }
  if (!method.trim()) throw new Error("Select your current expense-tracking method.");

  const recommendations = [];
  if (employees > cards) recommendations.push("Review whether role-based virtual or physical cards could reduce shared-card handoffs.");
  if (vendors >= 20) recommendations.push("Consider vendor-level limits and clear owner/approver workflows for recurring purchases.");
  if (monthlyExpenses >= 500000) recommendations.push("Explore spend controls and transaction visibility by team or cost centre.");
  if (/spreadsheet|manual|email/i.test(method)) recommendations.push("A centralized intake and approval trail may reduce spreadsheet and inbox reconciliation.");
  if (recommendations.length === 0) recommendations.push("Map current approval and reconciliation steps first; add controls only where a real gap exists.");

  return {
    score: Math.min(100, 35 + (employees > cards ? 20 : 0) + (vendors >= 20 ? 15 : 0) + (/spreadsheet|manual|email/i.test(method) ? 20 : 0) + (monthlyExpenses >= 500000 ? 10 : 0)),
    recommendations,
    illustrativeEstimate: {
      monthlySpendRange: [Math.round(monthlyExpenses * 0.02), Math.round(monthlyExpenses * 0.06)],
      note: "Illustrative planning range only—not actual savings, a forecast, or a guaranteed outcome."
    }
  };
}
