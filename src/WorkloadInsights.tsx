import { useMemo } from "react";
import {
  Activity,
  TrendingDown,
  Target,
  Zap,
  AlertTriangle
} from "lucide-react";
import { formatUSD } from "./engine";

type Workload = {
  id: number;
  name: string;
  provider: string;
};

type Analysis = {
  currentCost: number;
  optimizedCost: number;
} | null;

type Props = {
  workloads: Workload[];
  analyses: Analysis[];
};

function WorkloadInsights({ workloads, analyses }: Props) {
  const insights = useMemo(() => {
    return workloads
      .map((workload, index) => {
        const analysis = analyses[index];

        if (!analysis) return null;

        const savings =
          analysis.currentCost - analysis.optimizedCost;

        const savingsPercent =
          analysis.currentCost > 0
            ? (savings / analysis.currentCost) * 100
            : 0;

        return {
          ...workload,
          currentCost: analysis.currentCost,
          optimizedCost: analysis.optimizedCost,
          savings,
          savingsPercent
        };
      })
      .filter((item): item is NonNullable<typeof item> => item !== null)
      .sort((a, b) => b.currentCost - a.currentCost);
  }, [workloads, analyses]);

  const totalCurrent = insights.reduce(
    (sum, item) => sum + item.currentCost,
    0
  );

  const totalOptimized = insights.reduce(
    (sum, item) => sum + item.optimizedCost,
    0
  );

  const totalSavings = totalCurrent - totalOptimized;

  const averageSavings =
    insights.length > 0
      ? insights.reduce((sum, item) => sum + item.savingsPercent, 0) /
        insights.length
      : 0;

  const highestCost = insights[0];

  const bestSavings = [...insights].sort(
    (a, b) => b.savingsPercent - a.savingsPercent
  )[0];

  const maxCost = Math.max(
    ...insights.map(item => item.currentCost),
    1
  );

  return (
    <section style={{ margin: "25px 0" }}>
      <div className="section-heading">
        <div>
          <div className="eyebrow">
            <Activity size={14} /> WORKLOAD INTELLIGENCE
          </div>
          <h2>Workload Performance Insights</h2>
          <p>
            Understand individual workload costs and optimization
            performance.
          </p>
        </div>

        <span className="count-pill">
          {insights.length} analyzed workloads
        </span>
      </div>

      <div className="stats-grid" style={{ margin: "18px 0" }}>
        <div className="stat-card">
          <div className="stat-top">
            <span>Total workloads analyzed</span>
            <div className="stat-icon purple">
              <Activity />
            </div>
          </div>
          <h2>{insights.length}</h2>
          <p className="stat-note">With supported pricing analysis</p>
        </div>

        <div className="stat-card">
          <div className="stat-top">
            <span>Average savings rate</span>
            <div className="stat-icon green">
              <Target />
            </div>
          </div>
          <h2>{averageSavings.toFixed(1)}%</h2>
          <p className="stat-note">Average across analyzed workloads</p>
        </div>

        <div className="stat-card">
          <div className="stat-top">
            <span>Total potential savings</span>
            <div className="stat-icon blue">
              <TrendingDown />
            </div>
          </div>
          <h2>{formatUSD(totalSavings)}</h2>
          <p className="stat-note">Estimated monthly difference</p>
        </div>
      </div>

      {insights.length === 0 ? (
        <div className="empty-state">
          <Activity size={32} />
          <h3>No workload insights available</h3>
          <p>
            Add workloads with supported pricing to analyze their
            performance.
          </p>
        </div>
      ) : (
        <>
          <div
            className="stats-grid"
            style={{ marginBottom: "20px" }}
          >
            {highestCost && (
              <div className="info-card">
                <div className="info-card-icon">
                  <AlertTriangle size={20} />
                </div>
                <div>
                  <h3>Highest cost workload</h3>
                  <p>
                    {highestCost.name} has the highest estimated cost
                    at {formatUSD(highestCost.currentCost)}.
                  </p>
                </div>
              </div>
            )}

            {bestSavings && (
              <div className="info-card">
                <div className="info-card-icon">
                  <Zap size={20} />
                </div>
                <div>
                  <h3>Best optimization rate</h3>
                  <p>
                    {bestSavings.name} has the highest estimated
                    savings rate of {bestSavings.savingsPercent.toFixed(1)}%.
                  </p>
                </div>
              </div>
            )}
          </div>

          <div
            className="table-card"
            style={{ padding: "22px", marginBottom: "20px" }}
          >
            <h3 style={{ marginTop: 0 }}>
              Workload cost performance
            </h3>

            <p style={{ fontSize: "13px", opacity: 0.65 }}>
              Workloads are ranked by current estimated monthly cost.
            </p>

            <div style={{ display: "grid", gap: "24px", marginTop: "25px" }}>
              {insights.map(item => (
                <div key={item.id}>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      flexWrap: "wrap",
                      gap: "12px",
                      marginBottom: "10px"
                    }}
                  >
                    <div>
                      <strong>{item.name}</strong>
                      <p
                        style={{
                          fontSize: "12px",
                          opacity: 0.6,
                          margin: "5px 0 0"
                        }}
                      >
                        {item.provider}
                      </p>
                    </div>

                    <div style={{ textAlign: "right" }}>
                      <strong>{formatUSD(item.currentCost)}</strong>
                      <p
                        style={{
                          fontSize: "12px",
                          color: "#55d6a3",
                          margin: "5px 0 0"
                        }}
                      >
                        {item.savingsPercent.toFixed(1)}% potential savings
                      </p>
                    </div>
                  </div>

                  <div
                    style={{
                      height: "12px",
                      borderRadius: "20px",
                      background: "rgba(255,255,255,0.07)",
                      overflow: "hidden"
                    }}
                  >
                    <div
                      style={{
                        height: "100%",
                        width: `${(item.currentCost / maxCost) * 100}%`,
                        borderRadius: "20px",
                        background: "linear-gradient(90deg, #8059e8, #45b8ff)"
                      }}
                    />
                  </div>

                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      flexWrap: "wrap",
                      gap: "8px",
                      fontSize: "11px",
                      opacity: 0.65,
                      marginTop: "7px"
                    }}
                  >
                    <span>
                      Optimized: {formatUSD(item.optimizedCost)}
                    </span>
                    <span>
                      Savings: {formatUSD(item.savings)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div
            className="table-card"
            style={{ padding: "22px" }}
          >
            <h3 style={{ marginTop: 0 }}>
              Workload performance summary
            </h3>

            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ textAlign: "left", opacity: 0.65 }}>
                    <th style={{ padding: "12px 8px" }}>Workload</th>
                    <th style={{ padding: "12px 8px" }}>Current</th>
                    <th style={{ padding: "12px 8px" }}>Optimized</th>
                    <th style={{ padding: "12px 8px" }}>Savings</th>
                    <th style={{ padding: "12px 8px" }}>Rate</th>
                  </tr>
                </thead>

                <tbody>
                  {insights.map(item => (
                    <tr
                      key={item.id}
                      style={{
                        borderTop: "1px solid rgba(255,255,255,0.08)"
                      }}
                    >
                      <td style={{ padding: "13px 8px" }}>
                        <strong>{item.name}</strong>
                      </td>
                      <td style={{ padding: "13px 8px" }}>
                        {formatUSD(item.currentCost)}
                      </td>
                      <td style={{ padding: "13px 8px" }}>
                        {formatUSD(item.optimizedCost)}
                      </td>
                      <td style={{ padding: "13px 8px", color: "#55d6a3" }}>
                        {formatUSD(item.savings)}
                      </td>
                      <td style={{ padding: "13px 8px" }}>
                        {item.savingsPercent.toFixed(1)}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      <p style={{ fontSize: "11px", opacity: 0.55, marginTop: "14px" }}>
        Performance values are estimates based on supported pricing
        and the deterministic optimization engine. They are not
        actual provider billing or runtime performance measurements.
      </p>
    </section>
  );
}

export default WorkloadInsights;
