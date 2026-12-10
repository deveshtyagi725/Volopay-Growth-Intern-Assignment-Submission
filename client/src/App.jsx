import { useEffect, useState } from "react";
import {
  Activity, ArrowRight, ArrowUpRight, BarChart3, Bell, BriefcaseBusiness,
  Building2, CalendarDays, Check, CircleDollarSign, Clock3, Copy,
  Gift, Handshake, Info, LayoutDashboard, Lightbulb, Mail, Menu, MessageCircle,
  MessageSquareText, Plus, Search, Send, ShieldCheck, Sparkles, Target, Users, WalletCards,
  X, Zap
} from "lucide-react";
import {
  Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis
} from "recharts";

const stages = ["Identified", "Researched", "Qualified", "Contacted", "Replied", "Meeting Booked", "Not Interested"];
const channels = ["Professional email", "LinkedIn connection request", "LinkedIn direct message", "WhatsApp business message"];

async function api(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: { "content-type": "application/json", ...(options.headers || {}) }
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body.error || `Request failed (${response.status}).`);
  return body;
}

function App() {
  const [state, setState] = useState(null);
  const [service, setService] = useState(null);
  const [page, setPage] = useState("Overview");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [mobileNav, setMobileNav] = useState(false);
  const [globalSearch, setGlobalSearch] = useState("");

  async function refresh() {
    const [nextState, health] = await Promise.all([api("/api/state"), api("/api/health")]);
    setState(nextState);
    setService(health);
  }

  useEffect(() => {
    refresh()
      .catch((cause) => setError(`Could not load the workspace: ${cause.message}`))
      .finally(() => setLoading(false));
  }, []);

  async function run(action) {
    setError("");
    try {
      return await action();
    } catch (cause) {
      setError(cause.message);
      return null;
    }
  }

  function navigate(nextPage) {
    setPage(nextPage);
    setMobileNav(false);
  }

  if (loading) return <div className="loading">Loading your growth workspace…</div>;

  const navGroups = [
    { title: "Workspace", items: [
      ["Overview", LayoutDashboard], ["Company research", Building2], ["AI intelligence", Sparkles],
      ["Outreach studio", Send], ["CRM pipeline", BarChart3]
    ] },
    { title: "Growth motions", items: [
      ["Health check", Activity], ["Gifting", Gift], ["CFO roundtable", CalendarDays],
      ["Partnerships", Handshake], ["Growth strategy", Target]
    ] }
  ];

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileNav ? "open" : ""}`}>
        <div className="brand">
          <div className="brand-mark">v</div>
          <div><div className="brand-name">volopay</div><div className="brand-caption">Growth intelligence</div></div>
        </div>
        {navGroups.map((group) => (
          <div key={group.title}>
            <div className="nav-section">{group.title}</div>
            {group.items.map(([label, Icon]) => (
              <button key={label} className={`nav-item ${page === label ? "active" : ""}`} onClick={() => navigate(label)}>
                <Icon /><span>{label}</span>
                {label === "Outreach studio" && state?.drafts?.length > 0 && <span className="nav-count">{state.drafts.length}</span>}
              </button>
            ))}
          </div>
        ))}
        <div className="sidebar-bottom">
          <div className="sidebar-tip">
            <strong><ShieldCheck size={13} style={{ verticalAlign: "-2px", marginRight: 5 }} />Evidence before outreach</strong>
            <p>Demo records stay unverified until a dated source is reviewed. Drafts are never sent.</p>
          </div>
          <div className="storage-status"><span className="status-dot" />{service?.storage || "Connecting"} storage · {service?.ai || "AI loading"}</div>
        </div>
      </aside>

      <main className="app-main">
        <header className="topbar">
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <button className="icon-button mobile-toggle" aria-label="Toggle navigation" onClick={() => setMobileNav(!mobileNav)}><Menu /></button>
            <div className="top-title">Growth workspace <span style={{ margin: "0 6px", color: "#c5c6d0" }}>/</span><strong>{page}</strong></div>
          </div>
          <div className="top-actions">
            <label className="top-search"><Search /><input aria-label="Search companies" placeholder="Search companies…" value={globalSearch} onChange={(event) => setGlobalSearch(event.target.value)} onFocus={() => navigate("Company research")} /></label>
            <button className="icon-button" title="Research quality status" onClick={() => navigate("Company research")}><Bell /></button>
            <div className="avatar" title="Growth team">GT</div>
          </div>
        </header>

        <div className="content">
          {error && <div className="alert error-alert"><Info /><span>{error}</span><button className="plain-close" aria-label="Dismiss error" onClick={() => setError("")}><X size={14} /></button></div>}
          {!state ? (
            <div className="card empty-state">The API did not return workspace data. Check that the backend is running, then refresh.</div>
          ) : (
            <Page
              page={page}
              state={state}
              search={globalSearch}
              navigate={navigate}
              run={run}
              refresh={refresh}
            />
          )}
        </div>
      </main>
      {mobileNav && <button className="nav-scrim" aria-label="Close navigation" onClick={() => setMobileNav(false)} />}
    </div>
  );
}

function Page(props) {
  const { page } = props;
  switch (page) {
    case "Company research": return <ResearchPage {...props} />;
    case "AI intelligence": return <IntelligencePage {...props} />;
    case "Outreach studio": return <OutreachPage {...props} />;
    case "CRM pipeline": return <PipelinePage {...props} />;
    case "Health check": return <HealthPage {...props} />;
    case "Gifting": return <GiftingPage {...props} />;
    case "CFO roundtable": return <EventPage {...props} />;
    case "Partnerships": return <PartnersPage {...props} />;
    case "Growth strategy": return <StrategyPage {...props} />;
    default: return <DashboardPage {...props} />;
  }
}

function PageTitle({ eyebrow, title, description, action }) {
  return (
    <div className="page-heading">
      <div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p>{description}</p></div>
      {action}
    </div>
  );
}

function DashboardPage({ state, navigate }) {
  const companies = state.companies || [];
  const drafts = state.drafts || [];
  const sent = companies.filter((company) => ["Contacted", "Replied", "Meeting Booked"].includes(company.stage)).length;
  const replies = companies.filter((company) => ["Replied", "Meeting Booked"].includes(company.stage)).length;
  const meetings = companies.filter((company) => company.stage === "Meeting Booked").length;
  const conversion = sent ? Math.round((meetings / sent) * 100) : 0;
  const metrics = [
    { label: "Companies in research", value: companies.length, foot: "Demo cohort · unverified", Icon: Building2, color: "#eeeaff", ink: "#6550d3" },
    { label: "Potential prospects", value: companies.filter((company) => company.stage !== "Not Interested").length, foot: "Illustrative fit · not qualified", Icon: Target, color: "#e9f4ff", ink: "#3682c7" },
    { label: "Personalized drafts", value: drafts.length, foot: "Draft-only · never auto-sent", Icon: MessageSquareText, color: "#fff1e9", ink: "#d67a45" },
    { label: "Outreach sent", value: sent, foot: "Simulated via CRM stage", Icon: Send, color: "#e7f7f0", ink: "#36a37c" },
    { label: "Replies received", value: replies, foot: "Manually tracked in pipeline", Icon: Mail, color: "#fff5db", ink: "#c69532" },
    { label: "Meetings booked", value: meetings, foot: "Manually tracked in pipeline", Icon: CalendarDays, color: "#f1ebff", ink: "#825fc8" },
    { label: "Meeting conversion", value: `${conversion}%`, foot: "Meetings ÷ simulated outreach", Icon: BarChart3, color: "#eaf7fa", ink: "#3d9aa9" }
  ];
  return <>
    <PageTitle eyebrow="Growth overview" title="Good morning, growth team" description="A clear view of your research, conversations, and next growth experiments." action={<button className="button button-primary" onClick={() => navigate("Company research")}><Plus />Research a company</button>} />
    <div className="alert"><Info /><span><b>Demo workspace:</b> the 12 company names below are research starting points, not verified prospect records. No current triggers, dates, finance leaders, or source citations are asserted.</span></div>
    <div className="metrics-grid">
      {metrics.map(({ label, value, foot, Icon, color, ink }) => (
        <div className="card metric-card" key={label}>
          <div className="metric-top">{label}<span className="metric-icon" style={{ background: color, color: ink }}><Icon /></span></div>
          <div className="metric-value">{value}</div><div className="metric-foot">{foot}</div>
        </div>
      ))}
    </div>
    <div className="dashboard-grid">
      <div className="card">
        <div className="card-head">
          <div><div className="card-title">Growth pipeline</div><div className="card-subtitle">Illustrative planning curve · replace with actual monthly results</div></div>
          <div className="chart-legend">
            <span className="legend-item"><i className="legend-dot" style={{ background: "#7562e4" }} />Researched</span>
            <span className="legend-item"><i className="legend-dot" style={{ background: "#57b8a1" }} />Qualified</span>
            <span className="legend-item"><i className="legend-dot" style={{ background: "#86a4ea" }} />Meetings</span>
          </div>
        </div>
        <div className="chart-wrap">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={state.pipelineHistory || []} margin={{ top: 10, right: 12, left: -18, bottom: 0 }}>
              <defs>
                <linearGradient id="researchedFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#7562e4" stopOpacity={0.17} /><stop offset="100%" stopColor="#7562e4" stopOpacity={0} /></linearGradient>
                <linearGradient id="qualifiedFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#57b8a1" stopOpacity={0.14} /><stop offset="100%" stopColor="#57b8a1" stopOpacity={0} /></linearGradient>
              </defs>
              <CartesianGrid stroke="#f0f0f5" strokeDasharray="3 4" vertical={false} />
              <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 9, fill: "#999cac" }} />
              <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 9, fill: "#999cac" }} />
              <Tooltip contentStyle={{ border: "1px solid #eeedf4", borderRadius: 9, fontSize: 10, boxShadow: "0 5px 16px #2222" }} />
              <Area type="monotone" dataKey="researched" stroke="#7562e4" strokeWidth={2} fill="url(#researchedFill)" />
              <Area type="monotone" dataKey="qualified" stroke="#57b8a1" strokeWidth={2} fill="url(#qualifiedFill)" />
              <Area type="monotone" dataKey="meetings" stroke="#86a4ea" strokeWidth={2} fill="transparent" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
      <div className="card">
        <div className="card-head"><div><div className="card-title">Recent activity</div><div className="card-subtitle">Latest workspace updates</div></div><button className="button button-small button-ghost" onClick={() => navigate("CRM pipeline")}>Pipeline <ArrowRight /></button></div>
        <div className="card-body">
          <div className="activity-list">
            {(state.activities || []).slice(0, 5).map((activity) => (
              <div className="activity-item" key={activity.id}>
                <div className="activity-icon">{activity.kind === "outreach" ? <Send /> : activity.kind === "event" ? <CalendarDays /> : <Sparkles />}</div>
                <div><div className="activity-title">{activity.title}</div><div className="activity-detail">{activity.detail}</div></div>
                <div className="activity-time">{activity.time}</div>
              </div>
            ))}
            {!state.activities?.length && <div className="empty-state">No activity yet. Research a company to get started.</div>}
          </div>
        </div>
      </div>
    </div>
    <MarketSelector />
  </>;
}

function MarketSelector() {
  const [market, setMarket] = useState("Indian D2C & e-commerce");
  const [industry, setIndustry] = useState("All target industries");
  const [geography, setGeography] = useState("India");
  const [size, setSize] = useState("Growth-stage");
  return <section className="card market-card">
    <div className="market-head"><Target /><div><div className="card-title">Target market</div><div className="card-subtitle">Choose a working segment for this growth sprint</div></div></div>
    <div className="market-grid">
      <div className="field"><label>Market</label><select value={market} onChange={(event) => setMarket(event.target.value)}><option>Indian D2C & e-commerce</option><option>Indian SaaS</option><option>India mid-market</option></select></div>
      <div className="field"><label>Industry</label><select value={industry} onChange={(event) => setIndustry(event.target.value)}><option>All target industries</option><option>Beauty & personal care</option><option>Consumer electronics</option><option>Home & lifestyle</option><option>Online grocery & food</option></select></div>
      <div className="field"><label>Geography</label><select value={geography} onChange={(event) => setGeography(event.target.value)}><option>India</option><option>India · metro cities</option><option>India · pan-India</option></select></div>
      <div className="field"><label>Company size</label><select value={size} onChange={(event) => setSize(event.target.value)}><option>Growth-stage</option><option>51–200 employees</option><option>201–1,000 employees</option><option>1,000+ employees</option></select></div>
    </div>
    <div className="fit-reasons">
      {["Multiple marketing & operational expenses", "Increasing vendor payments", "Distributed teams", "Employee spending", "Corporate cards & expense control"].map((item) => <span className="fit-chip" key={item}><Check size={10} style={{ marginRight: 4, verticalAlign: "-1px", color: "#4b9b7e" }} />{item}</span>)}
    </div>
    <div className="footer-note">Why this market: fast-moving D2C and commerce businesses can coordinate campaign budgets, supplier payments, employee spend, and distributed teams across multiple workflows. These are segment-level hypotheses, not claims about individual companies.</div>
  </section>;
}

function ResearchPage({ state, search, run, refresh, navigate }) {
  const [query, setQuery] = useState(search || "");
  const [industry, setIndustry] = useState("All industries");
  const [selectedId, setSelectedId] = useState("");
  const [showAdd, setShowAdd] = useState(false);
  const companies = state.companies || [];
  useEffect(() => setQuery(search || ""), [search]);
  const industries = ["All industries", ...new Set(companies.map((company) => company.industry))];
  const filtered = companies.filter((company) =>
    (industry === "All industries" || company.industry === industry) &&
    `${company.name} ${company.industry} ${company.stage}`.toLowerCase().includes(query.toLowerCase())
  );
  const selected = companies.find((company) => company.id === selectedId);
  return <>
    <PageTitle eyebrow="Prospect discovery" title="Company research" description="Build an evidence-backed list. Seeded companies are real names, but all seeded company-level details are demo and unverified." action={<button className="button button-primary" onClick={() => setShowAdd(!showAdd)}><Plus />Add company</button>} />
    <div className="alert"><ShieldCheck /><span><b>Research integrity:</b> no growth event, date, finance contact, title, or LinkedIn profile is pre-filled. Add a specific source and mark it reviewed before using outreach.</span></div>
    {showAdd && <AddCompanyForm run={run} refresh={refresh} close={() => setShowAdd(false)} />}
    <div className="card">
      <div className="card-head"><div><div className="card-title">Indian D2C & e-commerce research list</div><div className="card-subtitle">{filtered.length} companies · company-level research fields marked demo unless independently verified</div></div><span className="badge badge-demo">DEMO DATA</span></div>
      <div className="toolbar" style={{ padding: "0 18px 12px" }}>
        <div className="toolbar-search"><Search /><input placeholder="Filter companies or stages…" value={query} onChange={(event) => setQuery(event.target.value)} /></div>
        <select className="select" value={industry} onChange={(event) => setIndustry(event.target.value)}>{industries.map((item) => <option key={item}>{item}</option>)}</select>
        <button className="button button-small" onClick={() => run(refresh)}><Activity />Refresh</button>
      </div>
      <div className="table-wrap">
        <table className="research-table">
          <thead><tr><th>Company</th><th>Industry / HQ</th><th>Growth trigger & date</th><th>Source</th><th>Finance decision-maker</th><th>Priority</th><th>Stage</th><th>Action</th></tr></thead>
          <tbody>{filtered.map((company) => (
            <tr key={company.id}>
              <td><div className="company-cell"><span className="company-name">{company.name}</span><a className="tiny muted" href={company.website} target="_blank" rel="noreferrer">{company.website.replace(/^https?:\/\//, "")} ↗</a><span className={`badge ${company.verified ? "badge-verified" : "badge-demo"}`}>{company.verified ? "Verified evidence" : "DEMO · unverified"}</span></div></td>
              <td>{company.industry}<br /><span className="muted tiny">{company.headquarters || "HQ unverified"}</span></td>
              <td>{company.verified ? <>{company.trigger}<br /><span className="muted tiny">{company.triggerDate}</span></> : <span className="muted">No sourced trigger<br />No verified date</span>}</td>
              <td>{company.sourceUrl ? <a className="source-link" href={company.sourceUrl} target="_blank" rel="noreferrer">Open source ↗</a> : <span className="muted">Not provided</span>}</td>
              <td>{company.verified && company.decisionMaker !== "Unverified" ? <>{company.decisionMaker}<br /><span className="muted tiny">{company.jobTitle}</span>{company.linkedinUrl && <a className="source-link" href={company.linkedinUrl} target="_blank" rel="noreferrer"> LinkedIn ↗</a>}</> : <span className="muted">Unverified</span>}</td>
              <td><div className="score-chip"><span>{company.priorityScore}</span><span className="score-bar"><i style={{ width: `${company.priorityScore}%` }} /></span></div><span className="tiny muted">Illustrative</span></td>
              <td><span className="badge badge-stage">{company.stage}</span></td>
              <td><button className="button button-small" onClick={() => setSelectedId(selectedId === company.id ? "" : company.id)}>{selectedId === company.id ? "Close" : "Review"}</button></td>
            </tr>
          ))}</tbody>
        </table>
        {!filtered.length && <div className="empty-state">No companies match your filters.</div>}
      </div>
    </div>
    {selected && <EvidenceEditor key={selected.id} company={selected} run={run} refresh={refresh} onClose={() => setSelectedId("")} navigate={navigate} />}
  </>;
}

function AddCompanyForm({ run, refresh, close }) {
  const [form, setForm] = useState({ name: "", industry: "", website: "", headquarters: "" });
  const [busy, setBusy] = useState(false);
  const set = (key) => (event) => setForm((current) => ({ ...current, [key]: event.target.value }));
  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    const result = await run(async () => {
      await api("/api/companies", { method: "POST", body: JSON.stringify(form) });
      await refresh();
      close();
    });
    setBusy(false);
    return result;
  }
  return <form className="card evidence-panel" onSubmit={submit} style={{ marginBottom: 14 }}>
    <div className="card-title">Add a company research record</div><div className="card-subtitle">New records start unverified. Website is an organization URL, not a growth-event citation.</div>
    <div className="form-grid" style={{ marginTop: 12 }}>
      <Field label="Company name" value={form.name} onChange={set("name")} required />
      <Field label="Industry" value={form.industry} onChange={set("industry")} required />
      <Field label="Website URL" value={form.website} onChange={set("website")} type="url" required />
      <Field label="Headquarters (optional)" value={form.headquarters} onChange={set("headquarters")} />
    </div>
    <div className="save-row"><button type="button" className="button" onClick={close}>Cancel</button><button className="button button-primary" disabled={busy}>{busy ? "Adding…" : "Add unverified record"}</button></div>
  </form>;
}

function EvidenceEditor({ company, run, refresh, onClose, navigate }) {
  const [form, setForm] = useState({
    trigger: company.trigger || "", triggerDate: company.triggerDate || "", sourceUrl: company.sourceUrl || "",
    decisionMaker: company.decisionMaker === "Unverified" ? "" : company.decisionMaker || "",
    jobTitle: company.jobTitle === "Unverified" ? "" : company.jobTitle || "", linkedinUrl: company.linkedinUrl || "", verified: company.verified
  });
  const [busy, setBusy] = useState(false);
  const set = (key) => (event) => setForm((current) => ({ ...current, [key]: event.target.type === "checkbox" ? event.target.checked : event.target.value }));
  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    await run(async () => {
      await api(`/api/companies/${company.id}/evidence`, { method: "PUT", body: JSON.stringify(form) });
      await refresh();
    });
    setBusy(false);
  }
  return <form className="card evidence-panel" onSubmit={submit}>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start" }}>
      <div><div className="eyebrow">Research record</div><div className="card-title">{company.name}</div><div className="card-subtitle">Paste a factual, dated company development and its direct source. Verify the source before checking the box.</div></div>
      <button type="button" className="icon-button" aria-label="Close research editor" onClick={onClose}><X /></button>
    </div>
    <div className="section-label">Business trigger evidence</div>
    <div className="evidence-grid">
      <div className="field span-3"><label>Specific company development / trigger *</label><textarea value={form.trigger} onChange={set("trigger")} required placeholder="Summarize what the source says. Do not write an inferred finance pain as a fact." /></div>
      <Field label="Trigger date" value={form.triggerDate} onChange={set("triggerDate")} type="date" required />
      <Field label="Source URL" value={form.sourceUrl} onChange={set("sourceUrl")} type="url" placeholder="https://…" required />
      <Field label="Finance decision-maker (if sourced)" value={form.decisionMaker} onChange={set("decisionMaker")} placeholder="Leave blank if unknown" />
      <Field label="Job title (if sourced)" value={form.jobTitle} onChange={set("jobTitle")} placeholder="Leave blank if unknown" />
      <Field label="LinkedIn URL (only if verified)" value={form.linkedinUrl} onChange={set("linkedinUrl")} type="url" placeholder="https://linkedin.com/in/…" />
      <div className="field verify-field"><label>Source review</label><label className="check-label"><input type="checkbox" checked={form.verified} onChange={set("verified")} /> I reviewed the source, confirmed this trigger and date, and verified any contact details entered.</label></div>
    </div>
    <div className="save-row"><button type="button" className="button" onClick={() => navigate("AI intelligence")}>View AI analysis</button><button type="submit" className="button button-primary" disabled={busy}>{busy ? "Saving…" : "Save research evidence"}</button></div>
  </form>;
}

function IntelligencePage({ state, run }) {
  const [companyId, setCompanyId] = useState(state.companies?.[0]?.id || "");
  const [analysis, setAnalysis] = useState(null);
  const [busy, setBusy] = useState(false);
  const company = state.companies.find((item) => item.id === companyId);
  async function analyze() {
    setBusy(true);
    const result = await run(async () => api("/api/ai/analyze", { method: "POST", body: JSON.stringify({ companyId }) }));
    if (result) setAnalysis(result);
    setBusy(false);
  }
  return <>
    <PageTitle eyebrow="AI growth intelligence" title="Find the signal behind the spend" description="Turn a sourced growth event into a careful finance hypothesis, a transparent score, and a suggested next step." />
    <div className="alert"><Sparkles /><span>AI output is research assistance, not verified fact. The score shows its reasoning; validate every assumption with the company and source.</span></div>
    <div className="two-column">
      <section className="card">
        <div className="card-head"><div><div className="card-title">Analyze a company</div><div className="card-subtitle">Claude when configured · transparent mock mode otherwise</div></div><span className="badge badge-neutral">NO AUTO-OUTREACH</span></div>
        <div className="card-body">
          <div className="field"><label>Company</label><select value={companyId} onChange={(event) => { setCompanyId(event.target.value); setAnalysis(null); }}>{state.companies.map((item) => <option key={item.id} value={item.id}>{item.name}{item.verified ? "" : " · demo/unverified"}</option>)}</select></div>
          {company && <div className="intelligence-context">
            <div className="context-row"><span>Evidence status</span><strong className={company.verified ? "text-good" : "text-warn"}>{company.verified ? "Verified by user" : "Demo data · not researched"}</strong></div>
            <div className="context-row"><span>Current trigger</span><strong>{company.trigger || "No sourced trigger attached"}</strong></div>
            <div className="context-row"><span>Source</span>{company.sourceUrl ? <a className="source-link" href={company.sourceUrl} target="_blank" rel="noreferrer">View source ↗</a> : <strong>Not provided</strong>}</div>
          </div>}
          <button className="button button-primary" onClick={analyze} disabled={busy || !companyId} style={{ marginTop: 14 }}><Sparkles />{busy ? "Analyzing…" : "Analyze growth signal"}</button>
        </div>
      </section>
      <section className="card">
        <div className="card-head"><div><div className="card-title">Why this market fits</div><div className="card-subtitle">Volopay relevance · segment hypotheses</div></div></div>
        <div className="card-body">
          <div className="relevance-box"><div className="relevance-title"><WalletCards /> A growing spend surface</div><p>D2C/e-commerce growth can increase the number of campaign budgets, supplier payments, team purchases, and payment owners that finance coordinates.</p></div>
          <div className="reason-row"><span>Corporate cards and policy controls</span><strong>Potential fit</strong></div>
          <div className="reason-row"><span>Centralized expense visibility</span><strong>Potential fit</strong></div>
          <div className="reason-row"><span>Workflow alongside accounting tools</span><strong>Explore together</strong></div>
          <div className="footer-note">These are use-case hypotheses—not claims that any named company has these problems or would benefit.</div>
        </div>
      </section>
    </div>
    {analysis && <section className="card analysis-result">
      <div className="card-head"><div><div className="card-title">Analysis · {company?.name}</div><div className="card-subtitle">Generated with {analysis.mode} · score confidence: {analysis.confidence}</div></div><span className="analysis-score">{analysis.score}<small>/100</small></span></div>
      <div className="card-body">
        <div className="analysis-summary">{analysis.analysis}</div>
        <div className="two-column" style={{ marginTop: 12 }}>
          <div><div className="section-label">Score reasoning</div>{analysis.reasons?.map((reason) => <div className="reason-row" key={reason.label}><span><b>{reason.label}</b><br /><span className="muted">{reason.detail}</span></span><strong>+{reason.points}</strong></div>)}</div>
          <div><div className="section-label">Suggested next step</div><div className="channel-recommendation"><div className="recommendation-icon"><ArrowUpRight /></div><div><b>{analysis.bestChannel}</b><p>{company?.verified ? "Start with a short, source-led message. Ask a question rather than assuming a pain point." : "Research a current trigger and finance contact before outreach. No customer-facing draft is enabled yet."}</p></div></div></div>
        </div>
      </div>
    </section>}
  </>;
}

function OutreachPage({ state, run, refresh, navigate }) {
  const eligible = state.companies.filter((company) => company.verified && company.trigger && company.triggerDate && company.sourceUrl);
  const [selectedIds, setSelectedIds] = useState([]);
  const [channel, setChannel] = useState(channels[0]);
  const [busy, setBusy] = useState(false);
  const [followCompany, setFollowCompany] = useState("");
  const [followChannel, setFollowChannel] = useState(channels[0]);
  const [days, setDays] = useState(5);
  const [objection, setObjection] = useState(null);
  const [copied, setCopied] = useState("");
  function toggle(id) {
    setSelectedIds((current) => current.includes(id) ? current.filter((value) => value !== id) : current.length < 5 ? [...current, id] : current);
  }
  async function generate() {
    setBusy(true);
    const result = await run(async () => api("/api/outreach/generate", { method: "POST", body: JSON.stringify({ companyIds: selectedIds, channel }) }));
    if (result) { setSelectedIds([]); await refresh(); }
    setBusy(false);
  }
  async function followup() {
    setBusy(true);
    const result = await run(async () => api("/api/outreach/followup", { method: "POST", body: JSON.stringify({ companyId: followCompany, channel: followChannel, daysSinceContact: Number(days) }) }));
    if (result) await refresh();
    setBusy(false);
  }
  async function handleObjection() {
    const result = await run(async () => api("/api/ai/objection", { method: "POST", body: JSON.stringify({}) }));
    if (result) setObjection(result);
  }
  async function copyDraft(draft) {
    await run(async () => {
      await navigator.clipboard.writeText(`${draft.subject ? `Subject: ${draft.subject}\n\n` : ""}${draft.body}`);
      setCopied(draft.id);
      window.setTimeout(() => setCopied(""), 1800);
    });
  }
  return <>
    <PageTitle eyebrow="Thoughtful first touch" title="Outreach studio" description="Create relevant, human-reviewed drafts. Generation never sends messages or simulates a send." />
    <div className="alert"><ShieldCheck /><span>Customer-facing draft generation is locked until a company has a user-verified trigger, date, and source URL. The current demo cohort has no verified events, so no outbound drafts can be produced yet.</span></div>
    <div className="outreach-layout">
      <section className="card">
        <div className="card-head"><div><div className="card-title">Personalized message generator</div><div className="card-subtitle">Choose up to five evidence-qualified prospects</div></div><span className="badge badge-neutral">{selectedIds.length}/5 selected</span></div>
        <div className="card-body">
          {eligible.length ? <>
            <div className="choice-list">{eligible.map((company) => <label className="choice-row" key={company.id}><input type="checkbox" checked={selectedIds.includes(company.id)} onChange={() => toggle(company.id)} disabled={!selectedIds.includes(company.id) && selectedIds.length >= 5} /><span><b>{company.name}</b><br /><span className="muted tiny">{company.trigger}</span></span><small>{company.triggerDate}</small></label>)}</div>
            <div className="field" style={{ marginTop: 12 }}><label>Channel</label><select value={channel} onChange={(event) => setChannel(event.target.value)}>{channels.map((item) => <option key={item}>{item}</option>)}</select></div>
            <button className="button button-primary" style={{ marginTop: 11 }} onClick={generate} disabled={!selectedIds.length || busy}><Sparkles />{busy ? "Drafting…" : "Generate draft(s)"}</button>
          </> : <div className="empty-state">No evidence-qualified prospects yet.<br />Add a dated public trigger and source URL to a company record first.<br /><button className="button button-small" style={{ marginTop: 12 }} onClick={() => navigate("Company research")}>Go to company research <ArrowRight /></button></div>}
        </div>
      </section>
      <section className="card">
        <div className="card-head"><div><div className="card-title">Five-day follow-up</div><div className="card-subtitle">Draft a gentle follow-up for a verified prospect</div></div><Clock3 size={15} color="#6e5ad9" /></div>
        <div className="card-body">
          <div className="field"><label>Prospect</label><select value={followCompany} onChange={(event) => setFollowCompany(event.target.value)}><option value="">Select a verified prospect…</option>{eligible.map((company) => <option key={company.id} value={company.id}>{company.name}</option>)}</select></div>
          <div className="form-grid" style={{ marginTop: 10 }}>
            <div className="field"><label>Channel</label><select value={followChannel} onChange={(event) => setFollowChannel(event.target.value)}>{channels.map((item) => <option key={item}>{item}</option>)}</select></div>
            <div className="field"><label>Days since contact</label><input min="5" type="number" value={days} onChange={(event) => setDays(event.target.value)} /></div>
          </div>
          <button className="button" style={{ marginTop: 12 }} disabled={!followCompany || busy || Number(days) < 5} onClick={followup}><MessageCircle />Generate follow-up draft</button>
        </div>
        <hr className="divider" />
        <div className="card-head"><div><div className="card-title">Objection response</div><div className="card-subtitle">“We already use bank cards and Tally. We are fine.”</div></div></div>
        <div className="card-body"><button className="button button-small" onClick={handleObjection}><Sparkles />Generate thoughtful response</button>{objection && <div className="objection-box"><span className="badge badge-neutral">{objection.mode}</span><p>{objection.response}</p></div>}</div>
      </section>
    </div>
    <div className="card" style={{ marginTop: 15 }}>
      <div className="card-head"><div><div className="card-title">Saved drafts</div><div className="card-subtitle">{state.drafts.length} draft(s) · none sent</div></div><span className="badge badge-demo">DRAFT ONLY</span></div>
      {state.drafts.length ? <div className="draft-grid" style={{ padding: "0 16px 16px" }}>{state.drafts.map((draft) => <article className="card draft-card" key={draft.id}>
        <div className="draft-meta"><div><div className="company-name">{draft.companyName}</div><div className="card-subtitle">{draft.channel} · {draft.mode}</div></div><span className="badge badge-demo">Not sent</span></div>
        {draft.subject && <div className="draft-subject"><b>Subject:</b> {draft.subject}</div>}
        <div className="draft-body">{draft.body}</div>
        <div className="save-row"><button className="button button-small" onClick={() => copyDraft(draft)}><Copy />{copied === draft.id ? "Copied" : "Copy draft"}</button></div>
      </article>)}</div> : <div className="empty-state">Your generated drafts will appear here. Draft generation requires verified research evidence.</div>}
    </div>
  </>;
}

function PipelinePage({ state, run, refresh }) {
  const [dragging, setDragging] = useState("");
  async function move(company, stage) {
    if (company.stage === stage) return;
    const result = await run(async () => api(`/api/companies/${company.id}/stage`, { method: "PATCH", body: JSON.stringify({ stage }) }));
    if (result) await refresh();
  }
  const groups = stages.map((stage) => [stage]);
  return <>
    <PageTitle eyebrow="Relationship management" title="CRM pipeline" description="Track each prospect from discovery to outcome. Move cards by dragging, or use the stage selector." action={<span className="badge badge-neutral">{state.companies.length} records</span>} />
    <div className="alert"><Info /><span>Moving a record to “Contacted” is a manual simulation for assignment tracking. It does not send an email, message, or any other communication.</span></div>
    <div className="kanban">
      {groups.map((group) => <div className="kanban-column" key={group[0]} onDragOver={(event) => event.preventDefault()} onDrop={(event) => { event.preventDefault(); const company = state.companies.find((item) => item.id === dragging); const stage = event.currentTarget.dataset.stage; if (company && stage) move(company, stage); setDragging(""); }} data-stage={group[0]}>
        <div className="kanban-head"><span>{group.join(" / ")}</span><span className="kanban-count">{state.companies.filter((company) => group.includes(company.stage)).length}</span></div>
        {state.companies.filter((company) => group.includes(company.stage)).map((company) => <article className="prospect-card" key={company.id} draggable onDragStart={() => setDragging(company.id)} onDragEnd={() => setDragging("")}>
          <strong>{company.name}</strong><p>{company.industry} · {company.verified ? "Evidence verified" : "Demo / unverified"}</p>
          {company.trigger && <p>{company.trigger}</p>}
          <select aria-label={`Move ${company.name} to stage`} value={company.stage} onChange={(event) => move(company, event.target.value)}>{stages.map((stage) => <option key={stage}>{stage}</option>)}</select>
        </article>)}
        {state.companies.filter((company) => group.includes(company.stage)).length === 0 && <div className="empty-column">Drop a prospect here</div>}
      </div>)}
    </div>
  </>;
}

function HealthPage({ run }) {
  const [form, setForm] = useState({ employees: "", cards: "", monthlyExpenses: "", vendors: "", method: "Spreadsheets and email" });
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const set = (key) => (event) => setForm((current) => ({ ...current, [key]: event.target.value }));
  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    const response = await run(async () => api("/api/health-check", { method: "POST", body: JSON.stringify(form) }));
    if (response) setResult(response);
    setBusy(false);
  }
  return <>
    <PageTitle eyebrow="One new growth channel" title="Expense Management Health Check" description="A lightweight conversation starter that surfaces where spend controls or reconciliation workflows may need attention." />
    <div className="alert"><Info /><span>This self-assessment provides illustrative workflow prompts only. It does not calculate actual savings, predict results, or guarantee an outcome.</span></div>
    <div className="two-column">
      <form className="card" onSubmit={submit}>
        <div className="card-head"><div><div className="card-title">Tell us about your setup</div><div className="card-subtitle">Use approximate inputs; no data is saved or transmitted beyond this app.</div></div></div>
        <div className="card-body">
          <div className="form-grid">
            <Field label="Number of employees" type="number" min="0" value={form.employees} onChange={set("employees")} required />
            <Field label="Number of corporate cards" type="number" min="0" value={form.cards} onChange={set("cards")} required />
            <Field label="Monthly business expenses (₹)" type="number" min="0" value={form.monthlyExpenses} onChange={set("monthlyExpenses")} required />
            <Field label="Number of vendors" type="number" min="0" value={form.vendors} onChange={set("vendors")} required />
            <div className="field full"><label>Current expense-tracking method</label><select value={form.method} onChange={set("method")}><option>Spreadsheets and email</option><option>Accounting software only</option><option>Bank statements and manual review</option><option>Dedicated expense workflow</option><option>Other / mixed tools</option></select></div>
          </div>
          <button className="button button-primary" style={{ marginTop: 14 }} disabled={busy}>{busy ? "Reviewing…" : "Generate my assessment"}<ArrowRight /></button>
        </div>
      </form>
      <div className="card">
        <div className="card-head"><div><div className="card-title">What this channel does</div><div className="card-subtitle">Offer value before asking for a sales conversation</div></div><Zap size={16} color="#6553d4" /></div>
        <div className="card-body">
          <div className="reason-row"><span>1. Understand team and spend complexity</span><strong>Self-reported</strong></div>
          <div className="reason-row"><span>2. Surface workflow areas to review</span><strong>Illustrative</strong></div>
          <div className="reason-row"><span>3. Invite a relevant finance conversation</span><strong>Optional</strong></div>
          <div className="footer-note">Use the result to start a discussion about cards, approval controls, vendor spend, or reconciliation—not as a savings calculator.</div>
        </div>
      </div>
    </div>
    {result && <div className="card health-result">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16 }}><div><div className="eyebrow">Your illustrative assessment</div><div className="card-title">A few workflows worth reviewing</div></div><div className="health-score">{result.score}<small style={{ fontSize: 10, color: "#9093a3" }}> / 100</small></div></div>
      <ul className="result-list">{result.recommendations.map((item) => <li key={item}>{item}</li>)}</ul>
      <div className="estimate-box"><b>Illustrative spend range:</b> ₹{result.illustrativeEstimate.monthlySpendRange[0].toLocaleString("en-IN")} – ₹{result.illustrativeEstimate.monthlySpendRange[1].toLocaleString("en-IN")} per month. <span>{result.illustrativeEstimate.note}</span></div>
    </div>}
  </>;
}

function GiftingPage({ state, run, refresh }) {
  const [gifts, setGifts] = useState(state.gifts || []);
  const [busy, setBusy] = useState(false);
  function update(id, key, value) { setGifts((current) => current.map((gift) => gift.id === id ? { ...gift, [key]: value } : gift)); }
  function addGift() { setGifts((current) => [...current, { id: `gift-${Date.now()}`, prospect: "", company: "", idea: "", reason: "", personalization: "", budget: 0, status: "Idea" }]); }
  function removeGift(id) { setGifts((current) => current.filter((gift) => gift.id !== id)); }
  async function save() {
    setBusy(true);
    const result = await run(async () => api("/api/gifts", { method: "PUT", body: JSON.stringify({ gifts }) }));
    if (result) await refresh();
    setBusy(false);
  }
  return <>
    <PageTitle eyebrow="Thoughtful relationship building" title="Gifting strategy" description="A small, useful gesture should reinforce a real conversation—not substitute for relevant outreach." action={<button className="button button-primary" onClick={addGift}><Plus />Add gift idea</button>} />
    <div className="alert"><Gift /><span>Keep gifting low-pressure, policy-aware, and appropriate for the recipient. Confirm company gift policies and local rules before arranging delivery.</span></div>
    <div className="gift-list">{gifts.map((gift) => <div className="card gift-card" key={gift.id}>
      <div className="gift-card-head"><span className="badge badge-stage">{gift.status}</span><button className="text-button" onClick={() => removeGift(gift.id)}>Remove</button></div>
      <div className="form-grid">
        <Field label="Prospect name" value={gift.prospect} onChange={(event) => update(gift.id, "prospect", event.target.value)} placeholder="Use only if verified" />
        <Field label="Company" value={gift.company} onChange={(event) => update(gift.id, "company", event.target.value)} />
        <Field label="Gift idea" value={gift.idea} onChange={(event) => update(gift.id, "idea", event.target.value)} />
        <Field label="Estimated budget (₹)" type="number" min="0" value={gift.budget} onChange={(event) => update(gift.id, "budget", Number(event.target.value))} />
        <div className="field full"><label>Reason for gifting</label><textarea value={gift.reason} onChange={(event) => update(gift.id, "reason", event.target.value)} /></div>
        <div className="field full"><label>Personalization</label><textarea value={gift.personalization} onChange={(event) => update(gift.id, "personalization", event.target.value)} /></div>
        <div className="field"><label>Delivery status</label><select value={gift.status} onChange={(event) => update(gift.id, "status", event.target.value)}><option>Idea</option><option>Approved</option><option>Prepared</option><option>Delivered</option><option>Cancelled</option></select></div>
      </div>
    </div>)}</div>
    <div className="save-row"><button className="button button-primary" disabled={busy} onClick={save}><Check />{busy ? "Saving…" : "Save gifting plan"}</button></div>
  </>;
}

function EventPage({ state, run, refresh }) {
  const [event, setEvent] = useState(state.event || {});
  const [busy, setBusy] = useState(false);
  const set = (key) => (e) => setEvent((current) => ({ ...current, [key]: e.target.value }));
  async function save(e) {
    e.preventDefault();
    setBusy(true);
    const result = await run(async () => api("/api/event", { method: "PUT", body: JSON.stringify({ ...event, attendees: Number(event.attendees), budget: Number(event.budget), agenda: Array.isArray(event.agenda) ? event.agenda : String(event.agenda || "").split("\n").filter(Boolean) }) }));
    if (result) await refresh();
    setBusy(false);
  }
  return <>
    <PageTitle eyebrow="Small-room community" title="CFO roundtable" description="Plan a private, useful peer conversation before investing in larger events." />
    <div className="two-column">
      <form className="card" onSubmit={save}>
        <div className="card-head"><div><div className="card-title">Event brief</div><div className="card-subtitle">A small private CFO roundtable · planning estimate</div></div><CalendarDays size={16} color="#6551d5" /></div>
        <div className="card-body">
          <div className="form-grid">
            <Field label="Event name" value={event.name || ""} onChange={set("name")} required />
            <Field label="Theme" value={event.theme || ""} onChange={set("theme")} required />
            <div className="field full"><label>Target audience</label><input value={event.audience || ""} onChange={set("audience")} /></div>
            <Field label="Venue type" value={event.venueType || ""} onChange={set("venueType")} />
            <Field label="Expected attendees" type="number" min="1" value={event.attendees || 10} onChange={set("attendees")} />
            <div className="field full"><label>Agenda (one item per line)</label><textarea value={Array.isArray(event.agenda) ? event.agenda.join("\n") : event.agenda || ""} onChange={set("agenda")} /></div>
            <Field label="Estimated budget (₹)" type="number" min="0" value={event.budget || 0} onChange={set("budget")} />
            <div className="field"><label>Registration status</label><select value={event.registration || "Planning"} onChange={set("registration")}><option>Planning</option><option>Invitations drafted</option><option>Inviting</option><option>Registration open</option><option>Full</option><option>Completed</option></select></div>
          </div>
          <div className="save-row"><button className="button button-primary" disabled={busy}>{busy ? "Saving…" : "Save event plan"}</button></div>
        </div>
      </form>
      <div>
        <div className="card event-summary">
          <div className="card-head"><div><div className="card-title">Roundtable design principles</div><div className="card-subtitle">Peer value first, product second</div></div><Users size={16} color="#6551d5" /></div>
          <div className="card-body">
            <div className="reason-row"><span>Keep the room intentionally small</span><strong>8–12 peers</strong></div>
            <div className="reason-row"><span>Choose an actionable finance theme</span><strong>Peer-led</strong></div>
            <div className="reason-row"><span>Use an opt-in follow-up</span><strong>Permission-based</strong></div>
            <div className="footer-note">Budget and attendance are planning inputs only. Confirm venue, accessibility, attendee consent, and spend approval before booking.</div>
          </div>
        </div>
      </div>
    </div>
  </>;
}

function PartnersPage() {
  const partners = [
    { name: "Chartered Accountants", icon: BriefcaseBusiness, value: "Trusted finance advisers see how clients manage cards, receipts, approvals, and month-end workflows. A practical referral kit can help them introduce relevant tools to multiple portfolio clients." },
    { name: "Startup incubators", icon: Lightbulb, value: "Incubators support several young companies at once. A workshop or founder resource can make expense controls part of the operating-readiness curriculum." },
    { name: "Venture capital firms", icon: CircleDollarSign, value: "Portfolio operations teams can share finance playbooks across their portfolio and connect companies facing similar spend-control questions." },
    { name: "Startup communities", icon: Users, value: "Founder and operator communities create repeat opportunities for useful AMAs, peer stories, and opt-in introductions—not scraped contact lists." },
    { name: "E-commerce associations", icon: Building2, value: "Industry groups convene brands and operators. Educational sessions on finance operations can reach many relevant businesses through one trusted channel." }
  ];
  return <>
    <PageTitle eyebrow="Valuable people" title="Partnerships that compound" description="Build trusted routes to multiple relevant businesses by contributing useful finance operations knowledge." />
    <div className="partner-grid">{partners.map(({ name, icon: Icon, value }) => <article className="card partner-card" key={name}><Icon /><h3>{name}</h3><p>{value}</p><div className="partner-foot"><span>Potential reach: multiple companies</span><ArrowUpRight size={13} /></div></article>)}</div>
    <section className="card partnership-next"><div className="card-title">A practical partner offer</div><p>Start with a short, non-promotional expense-controls checklist or small-group workshop. Ask for opt-in introductions only when the content is useful and the partner is comfortable sharing it.</p></section>
  </>;
}

function StrategyPage() {
  const motions = [
    { name: "Outbound", icon: Send, desc: "Use verified company triggers to create specific, permission-based conversations with finance leaders. Capture responses and objections in the CRM." },
    { name: "Inbound", icon: Lightbulb, desc: "Publish a practical expense-management health check and useful content. Turn anonymous interest into an opt-in conversation—not a lead list." },
    { name: "Gifting", icon: Gift, desc: "Use a modest, policy-aware finance operations toolkit after a meaningful interaction. Personalization should reference a verified interest." },
    { name: "Events", icon: CalendarDays, desc: "Bring a small group of finance peers together around spend control and scaling operations. Gather consent before follow-up." },
    { name: "Valuable people", icon: Handshake, desc: "Equip accountants, investors, incubators, and communities with useful resources so they can refer companies when there is a fit." },
    { name: "One new channel", icon: Activity, desc: "Use the interactive Health Check as an educational entry point. Learn what workflow matters before proposing a product conversation." }
  ];
  const week = [
    ["Day 1", "Confirm ICP and message guardrails; review the target market with Sales and Finance."],
    ["Day 2", "Research five companies manually. Record dated source links and only verified finance contacts."],
    ["Day 3", "Ask a sales/finance teammate to review the evidence and score reasoning; refine one message."],
    ["Day 4", "Prepare five human-reviewed draft messages and map the objection-handling conversation. Do not automate sending."],
    ["Day 5", "Test the Health Check with a few internal users; invite one potential partner to a listening conversation."]
  ];
  return <>
    <PageTitle eyebrow="Growth operating system" title="Six motions, one connected loop" description="A focused growth system helps useful research create conversations, learning, and repeatable acquisition." />
    <div className="strategy-grid">{motions.map(({ name, icon: Icon, desc }) => <article className="card motion-card" key={name}><div className="motion-icon"><Icon /></div><h3>{name}</h3><p>{desc}</p></article>)}</div>
    <div className="flywheel">
      <div><strong>Research</strong><span>verified signal</span></div><ArrowRight />
      <div><strong>Conversation</strong><span>outbound + partner</span></div><ArrowRight />
      <div><strong>Learning</strong><span>objections + event</span></div><ArrowRight />
      <div><strong>Useful value</strong><span>health check + content</span></div><ArrowRight />
      <div><strong>Trust</strong><span>gifting + referrals</span></div>
    </div>
    <div className="two-column" style={{ marginTop: 15 }}>
      <section className="card"><div className="card-head"><div><div className="card-title">Week 1 execution plan</div><div className="card-subtitle">Small, measurable, human-reviewed</div></div></div><div className="card-body"><ol className="week-list">{week.map(([day, item], index) => <li key={day}><span className="week-number">{index + 1}</span><span><b>{day}:</b> {item}</span></li>)}</ol></div></section>
      <section className="card"><div className="card-head"><div><div className="card-title">Postpone until the basics work</div><div className="card-subtitle">Protect time and trust</div></div></div><div className="card-body">
        <div className="reason-row"><span>Large sponsored events</span><strong>Wait for signal</strong></div>
        <div className="reason-row"><span>Bulk outbound sequences</span><strong>Never without review</strong></div>
        <div className="reason-row"><span>High-cost gifting</span><strong>Prove relevance first</strong></div>
        <div className="reason-row"><span>Paid channel experiments</span><strong>Validate ICP first</strong></div>
        <p className="footer-note">First validate company fit, data quality, message relevance, and the health-check experience. Scale only after learning which conversations genuinely help.</p>
      </div></section>
    </div>
  </>;
}

function Field({ label, type = "text", value, onChange, required, min, placeholder }) {
  return <div className="field"><label>{label}{required && " *"}</label><input type={type} value={value ?? ""} onChange={onChange} required={required} min={min} placeholder={placeholder} /></div>;
}

export default App;
