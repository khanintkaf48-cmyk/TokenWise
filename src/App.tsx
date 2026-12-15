
import { useEffect, useState } from "react";
import {
  Activity, ArrowDownRight, ArrowUpRight, Bot, BrainCircuit,
  ChevronDown, CircleHelp, Clock3, Cpu, LayoutDashboard,
  Plus, Search, Settings, ShieldCheck, Sparkles, Trash2,
  TrendingDown, Wallet, Zap
} from "lucide-react";
import "./App.css";

type Workload = {
  id: number;
  name: string;
  provider: string;
  model: string;
  requests: number;
  input: number;
  output: number;
  task: string;
};

const initialWorkloads: Workload[] = [
  {
    id: 1, name: "Customer Support Bot", provider: "OpenAI",
    model: "GPT-4.1", requests: 40000, input: 2500,
    output: 500, task: "Chat"
  },
  {
    id: 2, name: "Ticket Classification", provider: "Anthropic",
    model: "Claude Sonnet 4.5", requests: 200000, input: 800,
    output: 120, task: "Classification"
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

function App() {
  const [activeTab, setActiveTab] = useState("Overview");
  const [workloads, setWorkloads] = useState<Workload[]>(() => {
    try {
      const saved = localStorage.getItem("tokenwise-workloads");
      return saved ? JSON.parse(saved) : initialWorkloads;
    } catch {
      return initialWorkloads;
    }
  });

  const [showForm, setShowForm] = useState(false);
  const [newWorkload, setNewWorkload] = useState({
    name: "",
    provider: "OpenAI",
    model: "GPT-4.1",
    requests: 10000,
    input: 1000,
    output: 300,
    task: "Chat"
  });

  useEffect(() => {
    localStorage.setItem("tokenwise-workloads", JSON.stringify(workloads));
  }, [workloads]);

  const updateNewProvider = (provider: string) => {
    setNewWorkload({
      ...newWorkload,
      provider,
      model: providers[provider][0]
    });
  };

  const addWorkload = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!newWorkload.name.trim()) return;

    setWorkloads([
      ...workloads,
      { ...newWorkload, id: Date.now() }
    ]);
    setShowForm(false);
    setNewWorkload({
      name: "",
      provider: "OpenAI",
      model: "GPT-4.1",
      requests: 10000,
      input: 1000,
      output: 300,
      task: "Chat"
    });
  };

  const removeWorkload = (id: number) => {
    setWorkloads(workloads.filter(item => item.id !== id));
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
          <div className="brand-icon"><BrainCircuit size={25} /></div>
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
                className={`nav-item ${activeTab === item.name ? "active" : ""}`}
                onClick={() => setActiveTab(item.name)}
              >
                <Icon size={19} />
                <span>{item.name}</span>
                {item.name === "AI Optimizer" && <span className="new-badge">NEW</span>}
              </button>
            );
          })}
        </nav>

        <p className="nav-label tools-label">PREFERENCES</p>
        <nav className="navigation">
          <button className="nav-item" onClick={() => setActiveTab("Settings")}>
            <Settings size={19} /><span>Settings</span>
          </button>
          <button className="nav-item" onClick={() => setActiveTab("Help")}>
            <CircleHelp size={19} /><span>Help & Support</span>
          </button>
        </nav>

        <div className="sidebar-bottom">
          <div className="upgrade-card">
            <div className="upgrade-icon"><Zap size={20} /></div>
            <strong>Unlock more savings</strong>
            <p>Discover smarter AI routing and optimize your API spending.</p>
            <button onClick={() => setActiveTab("AI Optimizer")}>Explore optimizer <ArrowUpRight size={14} /></button>
          </div>
          <div className="user-profile">
            <div className="user-avatar">IK</div>
            <div className="user-info"><strong>My Account</strong><span>Free workspace</span></div>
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
            <div className="status-indicator"><span /> All systems operational</div>
            <button className="icon-button"><Search size={19} /></button>
            <div className="top-avatar">IK</div>
          </div>
        </header>

        <div className="page-content">
          <section className="welcome-section">
            <div>
              <div className="eyebrow"><Sparkles size={14} /> YOUR AI SPENDING COMMAND CENTER</div>
              <h1>{activeTab === "Overview" ? "Good to see you again." : activeTab}</h1>
              <p>Understand your AI costs. Discover smarter models. Save more.</p>
            </div>
            <button className="primary-button" onClick={() => setShowForm(true)}>
              <Plus size={18} /> Add workload
            </button>
          </section>

          <section className="stats-grid">
            <div className="stat-card">
              <div className="stat-top"><span>Tracked workloads</span><div className="stat-icon purple"><Activity /></div></div>
              <h2>{workloads.length.toString().padStart(2, "0")}</h2>
              <p className="stat-note"><span className="neutral-note">Active configurations</span></p>
            </div>
            <div className="stat-card">
              <div className="stat-top"><span>Monthly API requests</span><div className="stat-icon blue"><Zap /></div></div>
              <h2>{workloads.reduce((sum, w) => sum + Number(w.requests), 0).toLocaleString("en-US")}</h2>
              <p className="stat-note">Across all workloads</p>
            </div>
            <div className="stat-card">
              <div className="stat-top"><span>Optimization status</span><div className="stat-icon green"><ShieldCheck /></div></div>
              <h2>Ready</h2>
              <p className="stat-note"><span className="neutral-note">Awaiting cost analysis</span></p>
            </div>
            <div className="stat-card">
              <div className="stat-top"><span>Potential savings</span><div className="stat-icon orange"><TrendingDown /></div></div>
              <h2>—</h2>
              <p className="stat-note">Run analysis to discover savings</p>
            </div>
          </section>

          <section className="ai-banner">
            <div className="ai-banner-icon"><Sparkles size={24} /></div>
            <div className="ai-banner-content">
              <span>INTRODUCING AI-POWERED INTAKE</span>
              <h3>Describe your workload. We'll handle the complexity.</h3>
              <p>Tell us how you use AI in plain English. We'll turn it into a structured cost analysis.</p>
            </div>
            <button onClick={() => setActiveTab("AI Optimizer")}>Explore AI intake <ArrowUpRight size={16} /></button>
          </section>

          <section className="section-heading">
            <div>
              <h2>Your workloads</h2>
              <p>Manage the models powering your applications.</p>
            </div>
            <button className="secondary-button" onClick={() => setShowForm(true)}>
              <Plus size={16} /> New workload
            </button>
          </section>

          <section className="table-card">
            <div className="table-toolbar">
              <div className="table-title"><span className="live-dot" /> All workloads <span className="count-pill">{workloads.length}</span></div>
              <span className="table-caption">Saved automatically on this device</span>
            </div>
            {workloads.length === 0 ? (
              <div className="empty-state">
                <Bot size={35} />
                <h3>No workloads yet</h3>
                <p>Add your first workload to start organizing your AI usage.</p>
                <button className="primary-button" onClick={() => setShowForm(true)}><Plus size={16} /> Add workload</button>
              </div>
            ) : (
              <div className="table-scroll">
                <table>
                  <thead>
                    <tr><th>WORKLOAD</th><th>PROVIDER / MODEL</th><th>MONTHLY REQUESTS</th><th>TASK TYPE</th><th>ACTION</th></tr>
                  </thead>
                  <tbody>
                    {workloads.map(workload => (
                      <tr key={workload.id}>
                        <td><div className="workload-name"><div className="workload-icon"><Cpu size={17} /></div><strong>{workload.name}</strong></div></td>
                        <td><div className="model-name">{workload.provider}</div><span className="model-sub">{workload.model}</span></td>
                        <td className="request-number">{Number(workload.requests).toLocaleString("en-US")}</td>
                        <td><span className="task-pill">{workload.task}</span></td>
                        <td><button className="delete-button" title="Remove workload" onClick={() => removeWorkload(workload.id)}><Trash2 size={16} /></button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            <div className="table-footer"><span>Showing {workloads.length} workloads</span><span><Clock3 size={14} /> Local data saved</span></div>
          </section>

          <section className="bottom-grid">
            <div className="info-card">
              <div className="info-card-icon"><BrainCircuit size={20} /></div>
              <div><h3>Smarter model routing</h3><p>Find cost-effective alternatives for every AI task without compromising your quality requirements.</p></div>
              <ArrowUpRight size={18} />
            </div>
            <div className="info-card">
              <div className="info-card-icon green-info"><Wallet size={20} /></div>
              <div><h3>Transparent cost analysis</h3><p>Understand token usage, pricing levers, and optimization opportunities with clear calculations.</p></div>
              <ArrowUpRight size={18} />
            </div>
          </section>

          <footer><span>© 2026 TokenWise. Built for smarter AI spending.</span><span>Data-driven decisions <span className="footer-sparkle">✦</span></span></footer>
        </div>
      </main>

      {showForm && (
        <div className="modal-backdrop" onClick={() => setShowForm(false)}>
          <div className="workload-modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <div><span className="eyebrow">WORKLOAD CONFIGURATION</span><h2>Add a workload</h2><p>Enter your current AI usage details.</p></div>
              <button className="modal-close" onClick={() => setShowForm(false)}>×</button>
            </div>
            <form onSubmit={addWorkload}>
              <label>Workload name<input required placeholder="e.g. Customer support bot" value={newWorkload.name} onChange={e => setNewWorkload({...newWorkload, name: e.target.value})} /></label>
              <div className="form-row">
                <label>Provider<select value={newWorkload.provider} onChange={e => updateNewProvider(e.target.value)}>{Object.keys(providers).map(p => <option key={p}>{p}</option>)}</select></label>
                <label>Model<select value={newWorkload.model} onChange={e => setNewWorkload({...newWorkload, model: e.target.value})}>{providers[newWorkload.provider].map(m => <option key={m}>{m}</option>)}</select></label>
              </div>
              <div className="form-row">
                <label>Requests / month<input type="number" min="0" required value={newWorkload.requests} onChange={e => setNewWorkload({...newWorkload, requests: Number(e.target.value)})} /></label>
                <label>Task type<select value={newWorkload.task} onChange={e => setNewWorkload({...newWorkload, task: e.target.value})}>{["Chat", "Classification", "Summarisation", "Code generation", "RAG / Q&A", "Agentic / multi-step"].map(t => <option key={t}>{t}</option>)}</select></label>
              </div>
              <div className="form-row">
                <label>Average input tokens<input type="number" min="0" value={newWorkload.input} onChange={e => setNewWorkload({...newWorkload, input: Number(e.target.value)})} /></label>
                <label>Average output tokens<input type="number" min="0" value={newWorkload.output} onChange={e => setNewWorkload({...newWorkload, output: Number(e.target.value)})} /></label>
              </div>
              <div className="modal-actions"><button type="button" className="secondary-button" onClick={() => setShowForm(false)}>Cancel</button><button type="submit" className="primary-button"><Plus size={16} /> Save workload</button></div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
