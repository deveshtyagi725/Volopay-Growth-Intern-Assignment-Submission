import test from "node:test";
import assert from "node:assert/strict";
import { assessExpenseHealth, calculatePriority, isEvidenceQualified, requireEvidenceQualified } from "../domain.js";

test("demo records remain explicitly illustrative until evidence is verified", () => {
  const company = { name: "Demo Co", verified: false, trigger: "", triggerDate: "", sourceUrl: "" };
  assert.equal(isEvidenceQualified(company), false);
  assert.equal(calculatePriority(company).confidence, "Illustrative — demo data");
  assert.match(calculatePriority(company).reasons[2].detail, /No verified growth trigger/);
  assert.throws(() => requireEvidenceQualified([company]), /Add a verified trigger/);
});

test("outreach evidence requires a trigger, date, verification, and HTTP(S) source", () => {
  const company = {
    name: "Example Co",
    verified: true,
    trigger: "Opened a new D2C category",
    triggerDate: "2026-10-10",
    sourceUrl: "https://example.com/news"
  };
  assert.equal(isEvidenceQualified(company), true);
  assert.doesNotThrow(() => requireEvidenceQualified([company]));
  assert.throws(() => requireEvidenceQualified(Array(6).fill(company)), /between one and five/);
  assert.equal(isEvidenceQualified({ ...company, sourceUrl: "javascript:alert(1)" }), false);
});

test("expense health check gives actionable advice and labels estimates as illustrative", () => {
  const result = assessExpenseHealth({
    employees: 120,
    cards: 12,
    monthlyExpenses: 1200000,
    vendors: 35,
    method: "Spreadsheets and email"
  });
  assert.equal(result.recommendations.length, 4);
  assert.match(result.illustrativeEstimate.note, /not actual savings/);
  assert.throws(() => assessExpenseHealth({ employees: -1, cards: 2, monthlyExpenses: 1, vendors: 1, method: "Manual" }), /non-negative/);
});
