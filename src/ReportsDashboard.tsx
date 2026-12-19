
import { useMemo } from "react";
import type { CSSProperties } from "react";
import {
  Activity,
  Bot,
  ArrowDownRight,
  Download,
  FileBarChart,
  Layers3,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  TrendingDown,
  Wallet
} from "lucide-react";
import { calculateOptimization, formatUSD } from "./engine";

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

type Analysis = ReturnType<typeof calculateOptimization>;

type Props = {
  workloads: Workload[];
  analyses: Analysis[];
  currentTotal: number;
  optimizedTotal: number;
  capacitySavings: number;
  includeMeterline: boolean;
  modelSavingsTotal: number;
  cacheSavingsTotal: number;
  batchSavingsTotal: number;
};

const cardStyle: CSSProperties = {
  padding: "20px",
  borderRadius: "14px",
  background: "var(--card-bg, #191725)",
  border: "1px solid rgba(255,255,255,0.08)"
};

const mutedStyle: CSSProperties = {
  opacity: 0.65,
  fontSize: "13px"
};

function ReportsDashboard({
  workloads,
  analyses,
  currentTotal,
  optimizedTotal,
  capacitySavings,
  includeMeterline,
  modelSavingsTotal,
  cacheSavingsTotal,
  batchSavingsTotal
}: Props) {
  const strategySavings = currentTotal - optimizedTotal;

  const strategyPercentage =
    currentTotal > 0
      ? (strategySavings / currentTotal) * 100
      : 0;

  const reportDate = useMemo(
    () => new Date().toLocaleString(),
    []
  );

  const insights = [
    {
      name: "Model optimization",
      description:
        "Estimated savings from selecting a lower-cost eligible model.",
      amount: modelSavingsTotal,
      color: "#9675ff"
    },
    {
      name: "Prompt caching",
      description:
        "Estimated savings from repeated input prefixes.",
      amount: cacheSavingsTotal,
      color: "#45b8ff"
    },
    {
      name: "Batch processing",
      description:
        "Estimated savings from eligible batch requests.",
      amount: batchSavingsTotal,
      color: "#55d6a3"
    }
  ];

  const exportCSV = () => {
    const rows: (string | number)[][] = [
      ["TokenWise Cost Optimization Report"],
      ["Generated", reportDate],
      [],
      ["Summary", "Amount (USD)"],
      ["Current monthly cost", currentTotal.toFixed(4)],
      [
        "Optimized monthly cost (before capacity scenario)",
        optimizedTotal.toFixed(4)
      ],
      ["Strategy savings", strategySavings.toFixed(4)],
      [
        "Strategy savings percentage",
        `${strategyPercentage.toFixed(2)}%`
      ],
      [
        "Annual strategy savings",
        (strategySavings * 12).toFixed(4)
      ],
      [
        "Illustrative capacity discount",
        includeMeterline
          ? capacitySavings.toFixed(4)
          : "Not included"
      ],
      [],
      [
        "Workload",
        "Current provider",
        "Current model",
        "Recommended provider",
        "Recommended model",
        "Current monthly cost",
        "Optimized monthly cost",
        "Model savings",
        "Caching savings",
        "Batch savings",
        "Status"
      ]
    ];

    workloads.forEach((workload, index) => {
      const result = analyses[index];

      if (!result) {
        rows.push([
          workload.name,
          workload.provider,
          workload.model,
          "",
          "",
          "",
          "",
          "",
          "",
          "",
          "Not priced in current catalog"
        ]);
        return;
      }

      rows.push([
        workload.name,
        workload.provider,
        result.currentModel,
        result.recommendedProvider,
        result.recommendedModel,
        result.currentCost.toFixed(4),
        result.optimizedCost.toFixed(4),
        result.modelSavings.toFixed(4),
        result.cacheSavings.toFixed(4),
        result.batchSavings.toFixed(4),
        "Estimated"
      ]);
    });

    const csv = rows
      .map(row =>
        row
          .map(value =>
            `"${String(value ?? "").replace(/"/g, '""')}"`
          )
          .join(",")
      )
      .join("\r\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;"
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `tokenwise-report-${new Date()
      .toISOString()
      .slice(0, 10)}.csv`;

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="reports-dashboard">

      {/* REPORT HEADER */}
      <section
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "16px",
          marginBottom: "24px"
        }}
      >
        <div>
          <div className="eyebrow">
            <FileBarChart size={14} /> COST INTELLIGENCE REPORTS
          </div>

          <h2 style={{ margin: "10px 0 6px" }}>
            Your optimization reports
          </h2>

          <p style={mutedStyle}>
            A summary calculated from your saved workloads and current pricing catalog.
          </p>

          <p style={{ ...mutedStyle, marginTop: "8px" }}>
            Generated: {reportDate}
          </p>
        </div>

        <button className="primary-button" onClick={exportCSV}>
          <Download size={17} /> Export CSV
        </button>
      </section>

      {/* SUMMARY CARDS */}
      <section
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
          gap: "14px",
          marginBottom: "24px"
        }}
      >
        <div style={cardStyle}>
          <div className="stat-top">
            <span>Current monthly cost</span>
            <div className="stat-icon purple">
              <Wallet />
            </div>
          </div>

          <h2 style={{ margin: "14px 0 6px" }}>
            {formatUSD(currentTotal)}
          </h2>

          <p style={mutedStyle}>Across priced workloads</p>
        </div>

        <div style={cardStyle}>
          <div className="stat-top">
            <span>Optimized monthly cost</span>
            <div className="stat-icon blue">
              <Layers3 />
            </div>
          </div>

          <h2 style={{ margin: "14px 0 6px" }}>
            {formatUSD(optimizedTotal)}
          </h2>

          <p style={mutedStyle}>Before capacity scenario</p>
        </div>

        <div style={cardStyle}>
          <div className="stat-top">
            <span>Monthly strategy savings</span>
            <div className="stat-icon green">
              <TrendingDown />
            </div>
          </div>

          <h2
            style={{
              margin: "14px 0 6px",
              color: "#55d6a3"
            }}
          >
            {formatUSD(strategySavings)}
          </h2>

          <p style={mutedStyle}>
            Estimated, before capacity discount
          </p>
        </div>

        <div style={cardStyle}>
          <div className="stat-top">
            <span>Annual strategy savings</span>
            <div className="stat-icon orange">
              <ArrowDownRight />
            </div>
          </div>

          <h2 style={{ margin: "14px 0 6px" }}>
            {formatUSD(strategySavings * 12)}
          </h2>

          <p style={mutedStyle}>Monthly estimate × 12</p>
        </div>
      </section>

      {/* OPTIMIZATION PERFORMANCE */}
      <section
        style={{
          ...cardStyle,
          marginBottom: "24px"
        }}
      >
        <div className="eyebrow">
          <Sparkles size={14} /> OPTIMIZATION PERFORMANCE
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "12px",
            margin: "12px 0 18px"
          }}
        >
          <div>
            <h3 style={{ margin: "0 0 5px" }}>
              Estimated cost reduction
            </h3>

            <p style={mutedStyle}>
              Based on current cost compared with optimized cost.
            </p>
          </div>

          <strong
            style={{
              fontSize: "28px",
              color: "#55d6a3"
            }}
          >
            {strategyPercentage.toFixed(1)}%
          </strong>
        </div>

        <div
          style={{
            height: "12px",
            background: "rgba(255,255,255,0.08)",
            borderRadius: "20px",
            overflow: "hidden"
          }}
        >
          <div
            style={{
              height: "100%",
              width: `${Math.min(
                100,
                Math.max(0, strategyPercentage)
              )}%`,
              background:
                "linear-gradient(90deg, #9675ff, #55d6a3)",
              borderRadius: "20px",
              transition: "width 0.5s ease"
            }}
          />
        </div>

        {includeMeterline && (
          <p
            style={{
              ...mutedStyle,
              marginTop: "16px",
              color: "#e7c878"
            }}
          >
            Illustrative capacity scenario: an additional{" "}
            {formatUSD(capacitySavings)} monthly reduction is
            shown separately. This 20% scenario is not a
            verified Meterline offer or eligibility guarantee.
          </p>
        )}
      </section>

      {/* SAVINGS BREAKDOWN */}
      <section
        style={{
          ...cardStyle,
          marginBottom: "24px"
        }}
      >
        <div className="eyebrow">
          <TrendingDown size={14} /> SAVINGS BREAKDOWN
        </div>

        <h3 style={{ margin: "10px 0 5px" }}>
          Optimization insights
        </h3>

        <p style={{ ...mutedStyle, marginBottom: "22px" }}>
          Monthly savings estimates by optimization strategy.
        </p>

        {insights.map(item => {
          const percentage =
            strategySavings > 0
              ? Math.max(
                  0,
                  (item.amount / strategySavings) * 100
                )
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
                  flexWrap: "wrap",
                  marginBottom: "8px"
                }}
              >
                <div>
                  <strong>{item.name}</strong>

                  <p
                    style={{
                      ...mutedStyle,
                      marginTop: "4px"
                    }}
                  >
                    {item.description}
                  </p>
                </div>

                <strong>{formatUSD(item.amount)}</strong>
              </div>

              <div
                style={{
                  height: "10px",
                  background: "rgba(255,255,255,0.08)",
                  borderRadius: "20px",
                  overflow: "hidden"
                }}
              >
                <div
                  style={{
                    height: "100%",
                    width: `${Math.min(
                      100,
                      Math.max(0, percentage)
                    )}%`,
                    background: item.color,
                    borderRadius: "20px"
                  }}
                />
              </div>
            </div>
          );
        })}

        <p style={{ ...mutedStyle, marginTop: "8px" }}>
          These are engine-reported strategy components. Their
          sum may not exactly reconcile with the total cost
          difference because the engine calculates each lever
          using its own baseline.
        </p>
      </section>

      {/* WORKLOAD PERFORMANCE */}
      <section
        style={{
          ...cardStyle,
          marginBottom: "24px"
        }}
      >
        <div className="eyebrow">
          <Activity size={14} /> WORKLOAD PERFORMANCE
        </div>

        <h3 style={{ margin: "10px 0 5px" }}>
          Workload-wise report
        </h3>

        <p style={{ ...mutedStyle, marginBottom: "18px" }}>
          Compare estimated costs for each configured workload.
        </p>

        {workloads.length === 0 ? (
          <div
            style={{
              textAlign: "center",
              padding: "30px 10px"
            }}
          >
            <Bot size={32} />

            <h3>No workloads to report</h3>

            <p style={mutedStyle}>
              Add a workload to generate a cost report.
            </p>
          </div>
        ) : (
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>WORKLOAD</th>
                  <th>CURRENT MODEL</th>
                  <th>RECOMMENDED MODEL</th>
                  <th>CURRENT COST</th>
                  <th>OPTIMIZED COST</th>
                  <th>SAVINGS</th>
                </tr>
              </thead>

              <tbody>
                {workloads.map((workload, index) => {
                  const result = analyses[index];

                  return (
                    <tr key={workload.id}>
                      <td>
                        <strong>{workload.name}</strong>
                        <div style={mutedStyle}>
                          {workload.task}
                        </div>
                      </td>

                      <td>
                        {workload.model}
                        <div style={mutedStyle}>
                          {workload.provider}
                        </div>
                      </td>

                      <td>
                        {result ? (
                          <>
                            {result.recommendedModel}
                            <div style={mutedStyle}>
                              {result.recommendedProvider}
                            </div>
                          </>
                        ) : (
                          "—"
                        )}
                      </td>

                      <td>
                        {result
                          ? formatUSD(result.currentCost)
                          : "Not priced"}
                      </td>

                      <td>
                        {result
                          ? formatUSD(result.optimizedCost)
                          : "Not priced"}
                      </td>

                      <td>
                        {result ? (
                          <span
                            style={{
                              color:
                                result.totalSavings >= 0
                                  ? "#55d6a3"
                                  : "#ff9b9b"
                            }}
                          >
                            {formatUSD(result.totalSavings)}
                          </span>
                        ) : (
                          "—"
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* REPORT INFORMATION */}
      <section
        style={{
          display: "grid",
          gridTemplateColumns:
            "repeat(auto-fit, minmax(220px, 1fr))",
          gap: "14px",
          marginBottom: "24px"
        }}
      >
        <div style={cardStyle}>
          <div
            style={{
              display: "flex",
              gap: "10px",
              alignItems: "center"
            }}
          >
            <RefreshCw size={19} />
            <strong>Report data</strong>
          </div>

          <p style={{ ...mutedStyle, marginTop: "12px" }}>
            Reports use your locally saved workload
            configurations and the calculations returned by
            the cost engine.
          </p>
        </div>

        <div style={cardStyle}>
          <div
            style={{
              display: "flex",
              gap: "10px",
              alignItems: "center"
            }}
          >
            <ShieldCheck size={19} />
            <strong>Estimates, not invoices</strong>
          </div>

          <p style={{ ...mutedStyle, marginTop: "12px" }}>
            Actual provider billing can vary by region, model
            version, context, tools, cache behavior and usage
            conditions.
          </p>
        </div>
      </section>

      <p
        style={{
          ...mutedStyle,
          lineHeight: 1.7,
          marginBottom: "24px"
        }}
      >
        Pricing coverage depends on the current engine catalog.
        Workloads without a supported catalog entry are excluded
        from cost totals and shown as not priced. Model
        recommendations are estimates, not a quality guarantee.
      </p>

    </div>
  );
}

export default ReportsDashboard;
