import { calculateOptimization, formatUSD, getTopRecommendations } from "./engine";
import { useEffect, useState, type FormEvent } from "react";
import SettingsDashboard from "./SettingsDashboard";
import HelpSupportDashboard from "./HelpSupportDashboard";
import ProviderAnalytics from "./ProviderAnalytics";
import WorkloadInsights from "./WorkloadInsights";
import CostHistoryDashboard from "./CostHistoryDashboard";
import {
  Activity, ArrowUpRight, Bot, BrainCircuit,
  ChevronDown, CircleHelp, Clock3, Cpu, LayoutDashboard,
  Plus, Pencil, Search, Settings, ShieldCheck, Sparkles, Trash2,
  TrendingDown, Wallet, Zap
} from "lucide-react";
import ReportsDashboard from "./ReportsDashboard";
import "./App.css";

import AIWorkloadIntake, {
  type ExtractedWorkload
} from "./AIWorkloadIntake";

type Workload = {
  id: number;
  name: string;
  provider: string;
  model: string;
  requests: number;
  input: number;
  output: number;
  task: string;
  quality: string;
  repeatedPrefix: number;
  batchShare: number;
};

const initialWorkloads: Workload[] = [
  {
    id: 1,
    name: "Customer Support Bot",
    provider: "OpenAI",
    model: "GPT-4.1",
    requests: 40000,
    input: 2500,
    output: 500,
    task: "Chat",
    quality: "Good enough is fine",
    repeatedPrefix: 30,
    batchShare: 20
  },
  {
    id: 2,
    name: "Ticket Classification",
    provider: "Anthropic",
    model: "Claude Sonnet 4.5",
    requests: 200000,
    input: 800,
    output: 120,
    task: "Classification",
    quality: "Cheapest that works",
    repeatedPrefix: 10,
    batchShare: 50
  }
];

const providers: Record<string, string[]> = {
  OpenAI: ["GPT-4.1", "GPT-4.1 mini", "GPT-4.1 nano"],
  Anthropic: ["Claude Opus 4.5", "Claude Sonnet 4.5", "Claude Haiku 4.5"],
  Google: ["Gemini 2.5 Pro", "Gemini 2.5 Flash", "Gemini 2.5 Flash-Lite"],
  Mistral: ["Mistral Large", "Mistral Medium", "Mistral Small"],
  DeepSeek: ["DeepSeek V3", "DeepSeek V3.2", "DeepSeek R1"],
  Groq: ["Llama 4 Maverick", "Llama 3.3 70B", "Llama 3.1 8B"]
};

const qualityOptions = [
  "Must stay frontier",
  "Good enough is fine",
  "Cheapest that works"
];

const emptyWorkload = {
  name: "",
  provider: "OpenAI",
  model: "GPT-4.1",
  requests: 10000,
  input: 1000,
  output: 300,
  task: "Chat",
  quality: "Good enough is fine",
  repeatedPrefix: 0,
  batchShare: 0
};

function App() {
  const [activeTab, setActiveTab] = useState("Overview");

  const [workloads, setWorkloads] = useState<Workload[]>(() => {
    try {
      const saved = localStorage.getItem("tokenwise-workloads");

      if (saved) {
        const parsed = JSON.parse(saved);

        return parsed.map((item: Partial<Workload>) => ({
          ...item,
          quality: item.quality ?? "Good enough is fine",
          repeatedPrefix: item.repeatedPrefix ?? 0,
          batchShare: item.batchShare ?? 0
        }));
      }

      return initialWorkloads;
    } catch {
      return initialWorkloads;
    }
  });

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [analysisRun, setAnalysisRun] = useState(false);
  const [includeMeterline, setIncludeMeterline] = useState(false);

  const [newWorkload, setNewWorkload] = useState(emptyWorkload);

  const analyses = workloads.map(workload =>
    calculateOptimization(workload)
  );

  const supportedAnalyses = analyses.filter(
    (item): item is NonNullable<typeof item> => item !== null
  );

  const currentTotal = supportedAnalyses.reduce(
    (sum, item) => sum + item.currentCost,
    0
  );

  const optimizedTotal = supportedAnalyses.reduce(
    (sum, item) => sum + item.optimizedCost,
    0
  );

  const capacitySavings = includeMeterline
    ? optimizedTotal * 0.20
    : 0;

  const finalOptimizedTotal = optimizedTotal - capacitySavings;
  const totalSavings = currentTotal - finalOptimizedTotal;

  const modelSavingsTotal = supportedAnalyses.reduce(
    (sum, item) => sum + item.modelSavings,
    0
  );

  const cacheSavingsTotal = supportedAnalyses.reduce(
    (sum, item) => sum + item.cacheSavings,
    0
  );

  const batchSavingsTotal = supportedAnalyses.reduce(
    (sum, item) => sum + item.batchSavings,
    0
  );

  const breakdownTotal =
    modelSavingsTotal + cacheSavingsTotal + batchSavingsTotal;

  const savingsBreakdown = [
    {
      name: "Model optimization",
      description: "Savings from switching to a cheaper eligible model.",
      amount: modelSavingsTotal,
      color: "#9675ff"
    },
    {
      name: "Prompt caching",
      description: "Savings from repeated input prefixes.",
      amount: cacheSavingsTotal,
      color: "#45b8ff"
    },
    {
      name: "Batch processing",
      description: "Savings from eligible batch requests.",
      amount: batchSavingsTotal,
      color: "#55d6a3"
    }
  ];

  useEffect(() => {
    localStorage.setItem(
      "tokenwise-workloads",
      JSON.stringify(workloads)
    );
  }, [workloads]);

  const updateNewProvider = (provider: string) => {
    setNewWorkload({
      ...newWorkload,
      provider,
      model: providers[provider][0]
    });
  };

  const resetWorkloadForm = () => {
    setNewWorkload({ ...emptyWorkload });
    setEditingId(null);
  };

  const addWorkload = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!newWorkload.name.trim()) return;

    if (editingId !== null) {
      setWorkloads(prev =>
        prev.map(item =>
          item.id === editingId
            ? { ...newWorkload, id: editingId }
            : item
        )
      );
    } else {
      setWorkloads(prev => [
        ...prev,
        { ...newWorkload, id: Date.now() }
      ]);
    }

    setShowForm(false);
    resetWorkloadForm();
  };

  const editWorkload = (workload: Workload) => {
    setEditingId(workload.id);

    setNewWorkload({
      name: workload.name,
      provider: workload.provider,
      model: workload.model,
      requests: workload.requests,
      input: workload.input,
      output: workload.output,
      task: workload.task,
      quality: workload.quality,
      repeatedPrefix: workload.repeatedPrefix,
      batchShare: workload.batchShare
    });

    setShowForm(true);
  };

  const removeWorkload = (id: number) => {
    setWorkloads(prev => prev.filter(item => item.id !== id));
  };

  const useExtractedWorkload = (workload: ExtractedWorkload) => {
  setNewWorkload({
    name: workload.name,
    provider: workload.provider,
    model: workload.model,
    requests: workload.requests,
    input: workload.input,
    output: workload.output,
    task: workload.task,
    quality: workload.quality,
    repeatedPrefix: workload.repeatedPrefix,
    batchShare: workload.batchShare
  });

  setEditingId(null);
  setShowForm(true);
};

const navigation = [
    { name: "Overview", icon: LayoutDashboard },
    { name: "Workloads", icon: Activity },
    { name: "AI Optimizer", icon: BrainCircuit },
    { name: "Reports", icon: Wallet }
  ];

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">
            <BrainCircuit size={25} />
          </div>
          <div>
            <h2>tokenwise<span>.</span></h2>
            <p>AI COST INTELLIGENCE</p>
          </div>
        </div>

        <div className="workspace">
          <div className="workspace-avatar">TW</div>
          <div className="workspace-info">
            <strong>My Workspace</strong>
            <span>Free Plan</span>
          </div>
          <ChevronDown size={16} />
        </div>

        <p className="nav-label">WORKSPACE</p>

        <nav className="navigation">
          {navigation.map(item => {
            const Icon = item.icon;

            return (
              <button
                key={item.name}
                className={`nav-item ${
                  activeTab === item.name ? "active" : ""
                }`}
                onClick={() => setActiveTab(item.name)}
              >
                <Icon size={19} />
                <span>{item.name}</span>

                {item.name === "AI Optimizer" && (
                  <span className="new-badge">NEW</span>
                )}
              </button>
            );
          })}
        </nav>

        <p className="nav-label tools-label">PREFERENCES</p>

        <nav className="navigation">
          <button
            className={`nav-item ${
              activeTab === "Settings" ? "active" : ""
            }`}
            onClick={() => setActiveTab("Settings")}
          >
            <Settings size={19} />
            <span>Settings</span>
          </button>

          <button
            className={`nav-item ${
              activeTab === "Help" ? "active" : ""
            }`}
            onClick={() => setActiveTab("Help")}
          >
            <CircleHelp size={19} />
            <span>Help & Support</span>
          </button>
        </nav>

        <div className="sidebar-bottom">
          <div className="upgrade-card">
            <div className="upgrade-icon">
              <Zap size={20} />
            </div>
            <strong>Unlock more savings</strong>
            <p>
              Discover smarter AI routing and optimize your API spending.
            </p>
            <button onClick={() => setActiveTab("AI Optimizer")}>
              Explore optimizer <ArrowUpRight size={14} />
            </button>
          </div>

          <div className="user-profile">
            <div className="user-avatar">IK</div>
            <div className="user-info">
              <strong>My Account</strong>
              <span>Free workspace</span>
            </div>
            <Settings size={17} />
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="breadcrumb">
            Workspace <span>/</span> <strong>{activeTab}</strong>
          </div>

          <div className="topbar-right">
            <div className="status-indicator">
              <span /> All systems operational
            </div>
            <button className="icon-button">
              <Search size={19} />
            </button>
            <div className="top-avatar">IK</div>
          </div>
        </header>

        <div className="page-content">
          <section className="welcome-section">
            <div>
              <div className="eyebrow">
                <Sparkles size={14} /> YOUR AI SPENDING COMMAND CENTER
              </div>

              <h1>
                {activeTab === "Overview"
                  ? "Good to see you again."
                  : activeTab}
              </h1>

              <p>
                Understand your AI costs. Discover smarter models. Save more.
              </p>
            </div>

            <button
              className="primary-button"
              onClick={() => {
                resetWorkloadForm();
                setShowForm(true);
              }}
            >
              <Plus size={18} /> Add workload
            </button>
          </section>

           {activeTab === "AI Optimizer" ? (
  <AIWorkloadIntake
    onUseWorkload={useExtractedWorkload}
  />
) : activeTab === "Reports" ? (
  <ReportsDashboard
    workloads={workloads}
    analyses={analyses}
    currentTotal={currentTotal}
    optimizedTotal={optimizedTotal}
    capacitySavings={capacitySavings}
    includeMeterline={includeMeterline}
    modelSavingsTotal={modelSavingsTotal}
    cacheSavingsTotal={cacheSavingsTotal}
    batchSavingsTotal={batchSavingsTotal}
  />
          ) : activeTab === "Settings" ? (
            <SettingsDashboard
              workloadCount={workloads.length}
              onResetWorkloads={() => setWorkloads([])}
            />
          ) : activeTab === "Help" ? (
            <HelpSupportDashboard />
          ) : (
            <>
              <section className="stats-grid">
                <div className="stat-card">
                  <div className="stat-top">
                    <span>Tracked workloads</span>
                    <div className="stat-icon purple">
                      <Activity />
                    </div>
                  </div>
                  <h2>
                    {workloads.length.toString().padStart(2, "0")}
                  </h2>
                  <p className="stat-note">
                    <span className="neutral-note">
                      Active configurations
                    </span>
                  </p>
                </div>

                <div className="stat-card">
                  <div className="stat-top">
                    <span>Monthly API requests</span>
                    <div className="stat-icon blue">
                      <Zap />
                    </div>
                  </div>
                  <h2>
                    {workloads
                      .reduce((sum, w) => sum + Number(w.requests), 0)
                      .toLocaleString("en-US")}
                  </h2>
                  <p className="stat-note">Across all workloads</p>
                </div>

                <div className="stat-card">
                  <div className="stat-top">
                    <span>Optimization status</span>
                    <div className="stat-icon green">
                      <ShieldCheck />
                    </div>
                  </div>
                  <h2>Ready</h2>
                  <p className="stat-note">
                    <span className="neutral-note">
                      Awaiting cost analysis
                    </span>
                  </p>
                </div>

                <div className="stat-card">
                  <div className="stat-top">
                    <span>Potential savings</span>
                    <div className="stat-icon orange">
                      <TrendingDown />
                    </div>
                  </div>
                  <h2>—</h2>
                  <p className="stat-note">
                    Run analysis to discover savings
                  </p>
                </div>
              </section>

              {/* PROVIDER ANALYTICS */}
              <ProviderAnalytics
                workloads={workloads}
                analyses={analyses}
              />

              {/* WORKLOAD PERFORMANCE INSIGHTS */}
              <WorkloadInsights
                workloads={workloads}
                analyses={analyses}
              />

              {/* COST HISTORY & MONTHLY TRENDS */}
            <CostHistoryDashboard
            currentTotal={currentTotal}
            optimizedTotal={finalOptimizedTotal}
            totalSavings={totalSavings}
            analysisRun={analysisRun}
           />

              <section
                className="cost-optimization-section"
                style={{
                  margin: "24px 0",
                  padding: "24px",
                  borderRadius: "16px",
                  background: "var(--card-bg, #191725)",
                  border: "1px solid rgba(150,120,255,0.2)"
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    flexWrap: "wrap",
                    gap: "15px"
                  }}
                >
                  <div>
                    <div className="eyebrow">
                      <Sparkles size={14} /> DETERMINISTIC COST ENGINE
                    </div>

                    <h2 style={{ margin: "10px 0" }}>
                      AI Cost Optimization
                    </h2>

                    <p>
                      Calculate model, caching and batch savings using token usage.
                    </p>
                  </div>

                  <button
                    className="primary-button"
                    onClick={() => setAnalysisRun(true)}
                  >
                    <Zap size={17} /> Analyze costs
                  </button>
                </div>

                {analysisRun && (
                  <div style={{ marginTop: "24px" }}>
                    <div className="stats-grid">
                      <div className="stat-card">
                        <span>Current monthly cost</span>
                        <h2>{formatUSD(currentTotal)}</h2>
                      </div>

                      <div className="stat-card">
                        <span>Optimized monthly cost</span>
                        <h2>{formatUSD(finalOptimizedTotal)}</h2>
                      </div>

                      <div className="stat-card">
                        <span>Monthly savings</span>
                        <h2>{formatUSD(totalSavings)}</h2>
                      </div>

                      <div className="stat-card">
                        <span>Annual savings</span>
                        <h2>{formatUSD(totalSavings * 12)}</h2>
                      </div>
                    </div>

                    <section
                      style={{
                        margin: "26px 0",
                        padding: "22px",
                        borderRadius: "14px",
                        background: "rgba(255,255,255,0.025)",
                        border: "1px solid rgba(255,255,255,0.08)"
                      }}
                    >
                      <div className="eyebrow">
                        <TrendingDown size={14} /> SAVINGS ANALYTICS
                      </div>

                      <h3 style={{ margin: "10px 0 5px" }}>
                        Where your savings come from
                      </h3>

                      <p
                        style={{
                          opacity: 0.7,
                          fontSize: "13px",
                          marginBottom: "24px"
                        }}
                      >
                        Monthly savings split by optimization strategy.
                      </p>

                      {savingsBreakdown.map(item => {
                        const percentage = breakdownTotal > 0
                          ? (item.amount / breakdownTotal) * 100
                          : 0;

                        return (
                          <div
                            key={item.name}
                            style={{ marginBottom: "22px" }}
                          >
                            <div
                              style={{
                                display: "flex",
                                justifyContent: "space-between",
                                gap: "12px",
                                marginBottom: "9px",
                                flexWrap: "wrap"
                              }}
                            >
                              <div>
                                <strong style={{ fontSize: "14px" }}>
                                  {item.name}
                                </strong>

                                <p
                                  style={{
                                    margin: "4px 0 0",
                                    opacity: 0.65,
                                    fontSize: "12px"
                                  }}
                                >
                                  {item.description}
                                </p>
                              </div>

                              <strong style={{ fontSize: "15px" }}>
                                {formatUSD(item.amount)}
                              </strong>
                            </div>

                            <div
                              style={{
                                height: "11px",
                                width: "100%",
                                background: "rgba(255,255,255,0.07)",
                                borderRadius: "20px",
                                overflow: "hidden"
                              }}
                            >
                              <div
                                style={{
                                  height: "100%",
                                  width: `${percentage}%`,
                                  background: item.color,
                                  borderRadius: "20px",
                                  transition: "width 0.6s ease"
                                }}
                              />
                            </div>

                            <p
                              style={{
                                fontSize: "12px",
                                opacity: 0.65,
                                marginTop: "6px"
                              }}
                            >
                              {percentage.toFixed(1)}% of strategy savings
                            </p>
                          </div>
                        );
                      })}

                      <div
                        style={{
                          borderTop: "1px solid rgba(255,255,255,0.1)",
                          paddingTop: "16px",
                          display: "flex",
                          justifyContent: "space-between",
                          gap: "12px",
                          flexWrap: "wrap"
                        }}
                      >
                        <strong>Total strategy savings</strong>
                        <strong style={{ color: "#55d6a3" }}>
                          {formatUSD(breakdownTotal)}
                        </strong>
                      </div>

                      <p
                        style={{
                          fontSize: "11px",
                          opacity: 0.6,
                          marginTop: "12px"
                        }}
                      >
                        Strategy breakdown excludes the illustrative Meterline
                        committed-capacity discount.
                      </p>
                    </section>

                    <label
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "10px",
                        margin: "20px 0"
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={includeMeterline}
                        onChange={e =>
                          setIncludeMeterline(e.target.checked)
                        }
                      />
                      Illustrative Meterline committed-capacity scenario
                      (20% discount)
                    </label>

                    <h3 style={{ margin: "20px 0 12px" }}>
                      Workload breakdown
                    </h3>

                    {workloads.map((workload, index) => {
                      const result = analyses[index];

                      return (
                        <div
                          className="cost-workload-card"
                          key={workload.id}
                          style={{
                            padding: "16px",
                            marginBottom: "12px",
                            borderRadius: "12px",
                            background: "rgba(255,255,255,0.035)",
                            border: "1px solid rgba(255,255,255,0.08)"
                          }}
                        >
                          <h3>{workload.name}</h3>

                          {result ? (
                            <>
                              <p style={{ margin: "8px 0" }}>
                                Current: <strong>{result.currentModel}</strong>
                              </p>

                              <p style={{ margin: "8px 0" }}>
                                Recommended:{" "}
                                <strong>{result.recommendedModel}</strong>
                              </p>

                              <p style={{ margin: "8px 0" }}>
                                Current monthly cost:{" "}
                                {formatUSD(result.currentCost)}
                              </p>

                              <p style={{ margin: "8px 0" }}>
                                Model savings:{" "}
                                {formatUSD(result.modelSavings)}
                              </p>

                              <p style={{ margin: "8px 0" }}>
                                Caching savings:{" "}
                                {formatUSD(result.cacheSavings)}
                              </p>

                              <p style={{ margin: "8px 0" }}>
                                Batch savings:{" "}
                                {formatUSD(result.batchSavings)}
                              </p>

                              <p style={{ margin: "8px 0" }}>
                                Optimized monthly cost:{" "}
                                <strong>
                                  {formatUSD(result.optimizedCost)}
                                </strong>
                              </p>
                            </>
                          ) : (
                            <p>
                              Pricing is not verified in the current catalog
                              for this model. No cost estimate has been generated.
                            </p>
                          )}
                        </div>
                      );
                    })}

                    <div style={{ marginTop: "28px" }}>
                      <div className="eyebrow">
                        <BrainCircuit size={14} /> SMART MODEL ROUTING
                      </div>

                      <h3 style={{ margin: "10px 0 6px" }}>
                        Top model recommendations
                      </h3>

                      <p style={{ marginBottom: "18px", opacity: 0.75 }}>
                        Compare eligible models from the current pricing catalog.
                      </p>

                      {workloads.map(workload => {
                        const recommendations =
                          getTopRecommendations(workload);

                        return (
                          <div
                            key={`recommendations-${workload.id}`}
                            className="cost-workload-card"
                            style={{
                              padding: "18px",
                              marginBottom: "14px",
                              borderRadius: "12px",
                              background: "rgba(255,255,255,0.035)",
                              border: "1px solid rgba(255,255,255,0.08)"
                            }}
                          >
                            <div
                              style={{
                                display: "flex",
                                justifyContent: "space-between",
                                alignItems: "center",
                                flexWrap: "wrap",
                                gap: "10px",
                                marginBottom: "14px"
                              }}
                            >
                              <div>
                                <h3 style={{ margin: 0 }}>
                                  {workload.name}
                                </h3>

                                <p
                                  style={{
                                    margin: "5px 0 0",
                                    opacity: 0.7,
                                    fontSize: "13px"
                                  }}
                                >
                                  {workload.provider} · {workload.quality}
                                </p>
                              </div>

                              <span className="task-pill">
                                {workload.task}
                              </span>
                            </div>

                            {recommendations.length > 0 ? (
                              <div
                                style={{
                                  display: "grid",
                                  gridTemplateColumns:
                                    "repeat(auto-fit, minmax(190px, 1fr))",
                                  gap: "12px"
                                }}
                              >
                                {recommendations.map((item, index) => (
                                  <div
                                    key={`${workload.id}-${item.model}`}
                                    style={{
                                      padding: "15px",
                                      borderRadius: "10px",
                                      border: item.isCurrent
                                        ? "1px solid rgba(150,120,255,0.45)"
                                        : "1px solid rgba(255,255,255,0.09)",
                                      background: item.isCurrent
                                        ? "rgba(128,89,232,0.10)"
                                        : "rgba(255,255,255,0.025)"
                                    }}
                                  >
                                    <div
                                      style={{
                                        display: "flex",
                                        justifyContent: "space-between",
                                        alignItems: "center",
                                        gap: "8px",
                                        marginBottom: "12px"
                                      }}
                                    >
                                      <span
                                        style={{
                                          fontSize: "12px",
                                          opacity: 0.7
                                        }}
                                      >
                                        OPTION {index + 1}
                                      </span>

                                      {item.isCurrent && (
                                        <span className="new-badge">
                                          CURRENT
                                        </span>
                                      )}

                                      {!item.isCurrent && index === 0 && (
                                        <span className="new-badge">
                                          LOWEST COST
                                        </span>
                                      )}
                                    </div>

                                    <h4
                                      style={{
                                        margin: "0 0 12px",
                                        fontSize: "15px"
                                      }}
                                    >
                                      {item.model}
                                    </h4>

                                    <p
                                      style={{
                                        margin: "6px 0",
                                        fontSize: "13px",
                                        opacity: 0.75
                                      }}
                                    >
                                      Estimated monthly cost
                                    </p>

                                    <strong style={{ fontSize: "21px" }}>
                                      {formatUSD(item.monthlyCost)}
                                    </strong>

                                    <p
                                      style={{
                                        margin: "12px 0 0",
                                        fontSize: "13px",
                                        color:
                                          item.monthlySavings > 0
                                            ? "#55d6a3"
                                            : "inherit"
                                      }}
                                    >
                                      {item.monthlySavings > 0
                                        ? `${formatUSD(item.monthlySavings)} estimated savings / month`
                                        : item.monthlySavings < 0
                                          ? `${formatUSD(Math.abs(item.monthlySavings))} more / month`
                                          : "Baseline model cost"}
                                    </p>
                                  </div>
                                ))}
                              </div>
                            ) : (
                              <p style={{ margin: 0, opacity: 0.75 }}>
                                No recommendations available. This model is
                                not yet in the current pricing catalog, or no
                                eligible model matches the selected quality requirement.
                              </p>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    {includeMeterline && (
                      <p>
                        Illustrative Meterline capacity discount:{" "}
                        {formatUSD(capacitySavings)} per month.
                        Actual eligibility and terms are not verified.
                      </p>
                    )}

                    <p
                      style={{
                        fontSize: "12px",
                        opacity: 0.7,
                        marginTop: "16px"
                      }}
                    >
                      Estimates are based on listed text-token rates. Actual
                      invoices may vary with provider, region, context length,
                      tools, cache writes and usage conditions. Model
                      recommendations are heuristic, not a quality guarantee.
                    </p>
                  </div>
                )}
              </section>

              <section className="ai-banner">
                <div className="ai-banner-icon">
                  <Sparkles size={24} />
                </div>

                <div className="ai-banner-content">
                  <span>INTRODUCING AI-POWERED INTAKE</span>
                  <h3>
                    Describe your workload. We'll handle the complexity.
                  </h3>
                  <p>
                    Tell us how you use AI in plain English. We'll turn it
                    into a structured cost analysis.
                  </p>
                </div>

                <button onClick={() => setActiveTab("AI Optimizer")}>
                  Explore AI intake <ArrowUpRight size={16} />
                </button>
              </section>

              <section className="section-heading">
                <div>
                  <h2>Your workloads</h2>
                  <p>Manage the models powering your applications.</p>
                </div>

                <button
                  className="secondary-button"
                  onClick={() => {
                    resetWorkloadForm();
                    setShowForm(true);
                  }}
                >
                  <Plus size={16} /> New workload
                </button>
              </section>

              <section className="table-card">
                <div className="table-toolbar">
                  <div className="table-title">
                    <span className="live-dot" /> All workloads
                    <span className="count-pill">{workloads.length}</span>
                  </div>

                  <span className="table-caption">
                    Saved automatically on this device
                  </span>
                </div>

                {workloads.length === 0 ? (
                  <div className="empty-state">
                    <Bot size={35} />
                    <h3>No workloads yet</h3>
                    <p>
                      Add your first workload to start organizing your AI usage.
                    </p>

                    <button
                      className="primary-button"
                      onClick={() => {
                        resetWorkloadForm();
                        setShowForm(true);
                      }}
                    >
                      <Plus size={16} /> Add workload
                    </button>
                  </div>
                ) : (
                  <div className="table-scroll">
                    <table>
                      <thead>
                        <tr>
                          <th>WORKLOAD</th>
                          <th>PROVIDER / MODEL</th>
                          <th>MONTHLY REQUESTS</th>
                          <th>TASK TYPE</th>
                          <th>ACTION</th>
                        </tr>
                      </thead>

                      <tbody>
                        {workloads.map(workload => (
                          <tr key={workload.id}>
                            <td>
                              <div className="workload-name">
                                <div className="workload-icon">
                                  <Cpu size={17} />
                                </div>
                                <strong>{workload.name}</strong>
                              </div>
                            </td>

                            <td>
                              <div className="model-name">
                                {workload.provider}
                              </div>
                              <span className="model-sub">
                                {workload.model}
                              </span>
                            </td>

                            <td className="request-number">
                              {Number(workload.requests).toLocaleString("en-US")}
                            </td>

                            <td>
                              <span className="task-pill">
                                {workload.task}
                              </span>
                            </td>

                            <td>
                              <button
                                className="delete-button"
                                title="Edit workload"
                                aria-label={`Edit ${workload.name}`}
                                onClick={() => editWorkload(workload)}
                                style={{ marginRight: "10px" }}
                              >
                                <Pencil size={16} />
                              </button>

                              <button
                                className="delete-button"
                                title="Remove workload"
                                aria-label={`Delete ${workload.name}`}
                                onClick={() => removeWorkload(workload.id)}
                              >
                                <Trash2 size={16} />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                <div className="table-footer">
                  <span>Showing {workloads.length} workloads</span>
                  <span>
                    <Clock3 size={14} /> Local data saved
                  </span>
                </div>
              </section>

              <section className="bottom-grid">
                <div className="info-card">
                  <div className="info-card-icon">
                    <BrainCircuit size={20} />
                  </div>
                  <div>
                    <h3>Smarter model routing</h3>
                    <p>
                      Find cost-effective alternatives for every AI task
                      without compromising your quality requirements.
                    </p>
                  </div>
                  <ArrowUpRight size={18} />
                </div>

                <div className="info-card">
                  <div className="info-card-icon green-info">
                    <Wallet size={20} />
                  </div>
                  <div>
                    <h3>Transparent cost analysis</h3>
                    <p>
                      Understand token usage, pricing levers, and optimization
                      opportunities with clear calculations.
                    </p>
                  </div>
                  <ArrowUpRight size={18} />
                </div>
              </section>

              <footer>
                <span>
                  © 2026 TokenWise. Built for smarter AI spending.
                </span>
                <span>
                  Data-driven decisions{" "}
                  <span className="footer-sparkle">✦</span>
                </span>
              </footer>
            </>
          )}
        </div>
      </main>

      {showForm && (
        <div
          className="modal-backdrop"
          onClick={() => {
            setShowForm(false);
            resetWorkloadForm();
          }}
        >
          <div
            className="workload-modal"
            onClick={e => e.stopPropagation()}
          >
            <div className="modal-header">
              <div>
                <span className="eyebrow">
                  WORKLOAD CONFIGURATION
                </span>

                <h2>
                  {editingId !== null
                    ? "Edit workload"
                    : "Add a workload"}
                </h2>

                <p>
                  {editingId !== null
                    ? "Update your AI usage details."
                    : "Enter your current AI usage details."}
                </p>
              </div>

              <button
                className="modal-close"
                onClick={() => {
                  setShowForm(false);
                  resetWorkloadForm();
                }}
              >
                ×
              </button>
            </div>

            <form onSubmit={addWorkload}>
              <label>
                Workload name
                <input
                  required
                  placeholder="e.g. Customer support bot"
                  value={newWorkload.name}
                  onChange={e =>
                    setNewWorkload({
                      ...newWorkload,
                      name: e.target.value
                    })
                  }
                />
              </label>

              <div className="form-row">
                <label>
                  Provider
                  <select
                    value={newWorkload.provider}
                    onChange={e => updateNewProvider(e.target.value)}
                  >
                    {Object.keys(providers).map(p => (
                      <option key={p}>{p}</option>
                    ))}
                  </select>
                </label>

                <label>
                  Model
                  <select
                    value={newWorkload.model}
                    onChange={e =>
                      setNewWorkload({
                        ...newWorkload,
                        model: e.target.value
                      })
                    }
                  >
                    {providers[newWorkload.provider].map(m => (
                      <option key={m}>{m}</option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="form-row">
                <label>
                  Requests / month
                  <input
                    type="number"
                    min="0"
                    required
                    value={newWorkload.requests}
                    onChange={e =>
                      setNewWorkload({
                        ...newWorkload,
                        requests: Number(e.target.value)
                      })
                    }
                  />
                </label>

                <label>
                  Task type
                  <select
                    value={newWorkload.task}
                    onChange={e =>
                      setNewWorkload({
                        ...newWorkload,
                        task: e.target.value
                      })
                    }
                  >
                    {[
                      "Chat",
                      "Classification",
                      "Summarisation",
                      "Code generation",
                      "RAG / Q&A",
                      "Agentic / multi-step"
                    ].map(t => (
                      <option key={t}>{t}</option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="form-row">
                <label>
                  Average input tokens
                  <input
                    type="number"
                    min="0"
                    value={newWorkload.input}
                    onChange={e =>
                      setNewWorkload({
                        ...newWorkload,
                        input: Number(e.target.value)
                      })
                    }
                  />
                </label>

                <label>
                  Average output tokens
                  <input
                    type="number"
                    min="0"
                    value={newWorkload.output}
                    onChange={e =>
                      setNewWorkload({
                        ...newWorkload,
                        output: Number(e.target.value)
                      })
                    }
                  />
                </label>
              </div>

              <label>
                Quality requirement
                <select
                  value={newWorkload.quality}
                  onChange={e =>
                    setNewWorkload({
                      ...newWorkload,
                      quality: e.target.value
                    })
                  }
                >
                  {qualityOptions.map(option => (
                    <option key={option}>{option}</option>
                  ))}
                </select>
              </label>

              <div className="form-row">
                <label>
                  Repeated input prefix (%)
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={newWorkload.repeatedPrefix}
                    onChange={e =>
                      setNewWorkload({
                        ...newWorkload,
                        repeatedPrefix: Math.min(
                          100,
                          Math.max(0, Number(e.target.value))
                        )
                      })
                    }
                  />
                </label>

                <label>
                  Batch-wait share (%)
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={newWorkload.batchShare}
                    onChange={e =>
                      setNewWorkload({
                        ...newWorkload,
                        batchShare: Math.min(
                          100,
                          Math.max(0, Number(e.target.value))
                        )
                      })
                    }
                  />
                </label>
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => {
                    setShowForm(false);
                    resetWorkloadForm();
                  }}
                >
                  Cancel
                </button>

                <button type="submit" className="primary-button">
                  {editingId !== null
                    ? <Pencil size={16} />
                    : <Plus size={16} />}

                  {editingId !== null
                    ? "Update workload"
                    : "Save workload"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
