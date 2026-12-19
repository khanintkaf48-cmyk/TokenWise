
import { useState } from "react";
import {
  HelpCircle,
  Search,
  BookOpen,
  MessageCircle,
  ShieldCheck,
  Zap,
  ChevronDown,
  Rocket,
  Database,
  Calculator,
  CircleHelp
} from "lucide-react";

const categories = [
  "All",
  "Getting Started",
  "Cost Analysis",
  "Workloads",
  "Data & Privacy",
  "Troubleshooting"
];

const faqs = [
  {
    category: "Getting Started",
    question: "What is TokenWise?",
    answer:
      "TokenWise is an AI cost intelligence dashboard that helps you organize AI workloads, estimate token costs, compare eligible models and understand potential optimization savings."
  },
  {
    category: "Getting Started",
    question: "How do I get started?",
    answer:
      "Open the Workloads section, select Add workload, enter your provider, model, monthly requests and token usage. Save the workload and run Analyze Costs to view the estimates."
  },
  {
    category: "Getting Started",
    question: "Which AI providers are supported?",
    answer:
      "The current workload form includes OpenAI, Anthropic, Google, Mistral, DeepSeek and Groq. Available model pricing depends on the application's pricing catalog."
  },
  {
    category: "Cost Analysis",
    question: "How does cost optimization work?",
    answer:
      "TokenWise estimates costs using model pricing and workload inputs. It evaluates eligible model alternatives, repeated prompt prefixes and batch processing opportunities."
  },
  {
    category: "Cost Analysis",
    question: "Are the savings guaranteed?",
    answer:
      "No. Savings are estimates based on the configured workload and pricing assumptions. Actual costs may vary with provider pricing, usage, region, context length and other conditions."
  },
  {
    category: "Cost Analysis",
    question: "What is prompt caching?",
    answer:
      "Prompt caching can reduce the cost of repeated input content when a provider and model support it. Your repeated input prefix percentage helps estimate a potential caching opportunity."
  },
  {
    category: "Cost Analysis",
    question: "What is batch processing?",
    answer:
      "Batch processing groups eligible requests for asynchronous processing. It may reduce costs when supported by the selected provider and workload requirements."
  },
  {
    category: "Workloads",
    question: "How can I add or edit a workload?",
    answer:
      "Open the Workloads section. Use Add workload to create a configuration, or select the pencil icon beside an existing workload to edit it."
  },
  {
    category: "Workloads",
    question: "Can I delete a workload?",
    answer:
      "Yes. Use the delete icon beside the workload in the Workloads table. The workload is removed from your locally saved workspace."
  },
  {
    category: "Data & Privacy",
    question: "Where is my workload data stored?",
    answer:
      "The current version stores workload configurations in your browser's localStorage on this device. The application does not currently provide cloud synchronization."
  },
  {
    category: "Data & Privacy",
    question: "What happens if I reset workload data?",
    answer:
      "Resetting workload data removes all saved workload configurations from this TokenWise workspace on this browser. This action cannot be undone."
  },
  {
    category: "Troubleshooting",
    question: "Why is my model cost not showing?",
    answer:
      "The selected model may not have verified pricing in the current catalog. TokenWise avoids generating an estimate when it cannot find supported pricing."
  },
  {
    category: "Troubleshooting",
    question: "Why are my saved workloads missing?",
    answer:
      "Check whether you are using the same browser and device. Clearing browser storage or switching browsers can remove or hide locally saved workload configurations."
  },
  {
    category: "Troubleshooting",
    question: "Why does the build show an error?",
    answer:
      "Check the terminal output for the exact TypeScript or Vite error. Confirm that imported component filenames and export names match your project files."
  }
];

function HelpSupportDashboard() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [expandedFaq, setExpandedFaq] = useState<number | null>(0);

  const filteredFaqs = faqs.filter(item => {
    const matchesCategory =
      activeCategory === "All" || item.category === activeCategory;

    const matchesSearch =
      item.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.answer.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesCategory && matchesSearch;
  });

  return (
    <div style={{ marginTop: "10px" }}>
      <section style={{ marginBottom: "25px" }}>
        <div className="eyebrow">
          <HelpCircle size={14} /> TOKENWISE HELP CENTER
        </div>

        <h2 style={{ margin: "10px 0 6px" }}>
          How can we help you?
        </h2>

        <p style={{ opacity: 0.7, fontSize: "13px" }}>
          Find answers, understand features and troubleshoot common issues.
        </p>
      </section>

      <section
        style={{
          padding: "25px",
          borderRadius: "15px",
          background: "linear-gradient(120deg, rgba(128,89,232,0.18), rgba(69,184,255,0.07))",
          border: "1px solid rgba(150,120,255,0.2)",
          marginBottom: "25px"
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <div className="stat-icon purple">
            <Search />
          </div>
          <div>
            <h3 style={{ margin: 0 }}>Search the Help Center</h3>
            <p style={{ opacity: 0.7, fontSize: "12px", margin: "5px 0 15px" }}>
              Search questions, features and solutions.
            </p>
          </div>
        </div>

        <div style={{ position: "relative" }}>
          <Search
            size={18}
            style={{
              position: "absolute",
              left: "14px",
              top: "50%",
              transform: "translateY(-50%)",
              opacity: 0.6
            }}
          />

          <input
            type="search"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search for help..."
            style={{
              width: "100%",
              padding: "14px 14px 14px 43px",
              borderRadius: "10px",
              boxSizing: "border-box"
            }}
          />
        </div>
      </section>

      <section
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
          gap: "14px",
          marginBottom: "28px"
        }}
      >
        {[
          {
            icon: Rocket,
            title: "Getting Started",
            description: "Learn the basics of TokenWise."
          },
          {
            icon: Calculator,
            title: "Cost Analysis",
            description: "Understand estimates and savings."
          },
          {
            icon: Database,
            title: "Workloads",
            description: "Manage your AI configurations."
          },
          {
            icon: ShieldCheck,
            title: "Data & Privacy",
            description: "Understand local data storage."
          }
        ].map(item => {
          const Icon = item.icon;

          return (
            <button
              key={item.title}
              type="button"
              onClick={() => {
                setActiveCategory(item.title);
                setSearchQuery("");
                setExpandedFaq(null);
              }}
              style={{
                textAlign: "left",
                padding: "19px",
                borderRadius: "12px",
                cursor: "pointer",
                color: "inherit",
                background: "var(--card-bg, #191725)",
                border: "1px solid rgba(255,255,255,0.08)"
              }}
            >
              <div className="stat-icon purple" style={{ marginBottom: "13px" }}>
                <Icon />
              </div>
              <strong>{item.title}</strong>
              <p style={{ fontSize: "12px", opacity: 0.65, margin: "7px 0 0" }}>
                {item.description}
              </p>
            </button>
          );
        })}
      </section>

      <section style={{ marginBottom: "28px" }}>
        <div className="section-heading">
          <div>
            <h2>Frequently Asked Questions</h2>
            <p>Browse answers to common questions.</p>
          </div>
          <span className="count-pill">{filteredFaqs.length} answers</span>
        </div>

        <div
          style={{
            display: "flex",
            gap: "8px",
            flexWrap: "wrap",
            margin: "18px 0"
          }}
        >
          {categories.map(category => (
            <button
              type="button"
              key={category}
              onClick={() => {
                setActiveCategory(category);
                setExpandedFaq(null);
              }}
              style={{
                padding: "9px 13px",
                borderRadius: "20px",
                cursor: "pointer",
                color: "inherit",
                fontSize: "12px",
                background:
                  activeCategory === category
                    ? "rgba(128,89,232,0.2)"
                    : "rgba(255,255,255,0.035)",
                border:
                  activeCategory === category
                    ? "1px solid #9675ff"
                    : "1px solid rgba(255,255,255,0.09)"
              }}
            >
              {category}
            </button>
          ))}
        </div>

        <div style={{ display: "grid", gap: "11px" }}>
          {filteredFaqs.map((item, index) => {
            const isExpanded = expandedFaq === index;

            return (
              <div
                key={item.question}
                style={{
                  padding: "17px 19px",
                  borderRadius: "12px",
                  background: "var(--card-bg, #191725)",
                  border: "1px solid rgba(255,255,255,0.08)"
                }}
              >
                <button
                  type="button"
                  onClick={() => setExpandedFaq(isExpanded ? null : index)}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: "15px",
                    width: "100%",
                    border: "none",
                    background: "transparent",
                    color: "inherit",
                    cursor: "pointer",
                    textAlign: "left",
                    padding: 0
                  }}
                >
                  <div>
                    <span
                      style={{
                        fontSize: "10px",
                        color: "#a98cff",
                        display: "block",
                        marginBottom: "7px"
                      }}
                    >
                      {item.category.toUpperCase()}
                    </span>
                    <strong style={{ fontSize: "14px" }}>
                      {item.question}
                    </strong>
                  </div>

                  <ChevronDown
                    size={18}
                    style={{
                      flexShrink: 0,
                      transform: isExpanded ? "rotate(180deg)" : "rotate(0deg)",
                      transition: "transform 0.2s"
                    }}
                  />
                </button>

                {isExpanded && (
                  <p
                    style={{
                      fontSize: "13px",
                      lineHeight: 1.8,
                      opacity: 0.75,
                      margin: "15px 0 0",
                      paddingTop: "13px",
                      borderTop: "1px solid rgba(255,255,255,0.08)"
                    }}
                  >
                    {item.answer}
                  </p>
                )}
              </div>
            );
          })}

          {filteredFaqs.length === 0 && (
            <div
              style={{
                textAlign: "center",
                padding: "35px 20px",
                borderRadius: "12px",
                background: "var(--card-bg, #191725)"
              }}
            >
              <Search size={30} style={{ opacity: 0.5 }} />
              <h3>No results found</h3>
              <p style={{ fontSize: "13px", opacity: 0.65 }}>
                Try another keyword or select a different category.
              </p>
              <button
                className="secondary-button"
                onClick={() => {
                  setSearchQuery("");
                  setActiveCategory("All");
                }}
              >
                Clear search
              </button>
            </div>
          )}
        </div>
      </section>

      <section
        style={{
          padding: "23px",
          borderRadius: "14px",
          background: "var(--card-bg, #191725)",
          border: "1px solid rgba(255,255,255,0.08)"
        }}
      >
        <div style={{ display: "flex", gap: "13px", alignItems: "center" }}>
          <div className="stat-icon blue">
            <MessageCircle />
          </div>
          <div>
            <h3 style={{ margin: 0 }}>Still need help?</h3>
            <p style={{ opacity: 0.7, fontSize: "12px", margin: "5px 0 0" }}>
              Check these steps before reporting an issue.
            </p>
          </div>
        </div>

        <div style={{ marginTop: "18px", display: "grid", gap: "12px" }}>
          <div style={{ display: "flex", gap: "10px", alignItems: "flex-start" }}>
            <BookOpen size={17} />
            <span style={{ fontSize: "13px", opacity: 0.8 }}>
              Read the relevant FAQ and check your workload configuration.
            </span>
          </div>

          <div style={{ display: "flex", gap: "10px", alignItems: "flex-start" }}>
            <Zap size={17} />
            <span style={{ fontSize: "13px", opacity: 0.8 }}>
              Run the cost analysis again after checking your inputs.
            </span>
          </div>

          <div style={{ display: "flex", gap: "10px", alignItems: "flex-start" }}>
            <CircleHelp size={17} />
            <span style={{ fontSize: "13px", opacity: 0.8 }}>
              If an error remains, save the exact terminal error or browser console message.
            </span>
          </div>
        </div>

        <p style={{ fontSize: "11px", opacity: 0.5, marginTop: "18px" }}>
          In-app support contact is not configured in this version of TokenWise.
        </p>
      </section>
    </div>
  );
}

export default HelpSupportDashboard;
