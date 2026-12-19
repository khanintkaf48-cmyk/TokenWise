
import { useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  TrendingDown,
  Wallet,
  ChartNoAxesCombined
} from "lucide-react";
import { formatUSD } from "./engine";

type Snapshot = {
  month: string;
  currentCost: number;
  optimizedCost: number;
  savings: number;
  recordedAt: string;
};

type Props = {
  currentTotal: number;
  optimizedTotal: number;
  totalSavings: number;
  analysisRun: boolean;
};

const STORAGE_KEY = "tokenwise-cost-history";

function CostHistoryDashboard({
  currentTotal,
  optimizedTotal,
  totalSavings,
  analysisRun
}: Props) {
  const [history, setHistory] = useState<Snapshot[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    if (!analysisRun) return;

    const now = new Date();
    const month = `${now.getFullYear()}-${String(
      now.getMonth() + 1
    ).padStart(2, "0")}`;

    const snapshot: Snapshot = {
      month,
      currentCost: currentTotal,
      optimizedCost: optimizedTotal,
      savings: totalSavings,
      recordedAt: now.toISOString()
    };

    setHistory(previous => {
      const updated = [
        ...previous.filter(item => item.month !== month),
        snapshot
      ].sort((a, b) => a.month.localeCompare(b.month));

      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      return updated;
    });
  }, [analysisRun, currentTotal, optimizedTotal, totalSavings]);

  const visibleHistory = useMemo(
    () => history.slice(-6),
    [history]
  );

  const maxCost = Math.max(
    ...visibleHistory.map(item => item.currentCost),
    1
  );

  const averageSavings = history.length
    ? history.reduce((sum, item) => sum + item.savings, 0) /
      history.length
    : 0;

  const formatMonth = (value: string) => {
    const [year, month] = value.split("-").map(Number);

    return new Date(year, month - 1).toLocaleDateString("en-US", {
      month: "short",
      year: "2-digit"
    });
  };

  return (
    <section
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
          gap: "12px"
        }}
      >
        <div>
          <div className="eyebrow">
            <ChartNoAxesCombined size={14} />
            COST HISTORY & TRENDS
          </div>

          <h2 style={{ margin: "10px 0 6px" }}>
            Monthly spending history
          </h2>

          <p style={{ opacity: 0.7, fontSize: "13px" }}>
            Track your recorded AI cost analysis over time.
          </p>
        </div>

        <span className="task-pill">
          <CalendarDays size={14} /> Actual saved snapshots
        </span>
      </div>

      <div
        className="stats-grid"
        style={{ marginTop: "22px" }}
      >
        <div className="stat-card">
          <div className="stat-top">
            <span>Recorded months</span>
            <CalendarDays size={20} />
          </div>
          <h2>{history.length}</h2>
          <p className="stat-note">Months with saved analysis</p>
        </div>

        <div className="stat-card">
          <div className="stat-top">
            <span>Average recorded savings</span>
            <TrendingDown size={20} />
          </div>
          <h2>{formatUSD(averageSavings)}</h2>
          <p className="stat-note">Average per recorded month</p>
        </div>

        <div className="stat-card">
          <div className="stat-top">
            <span>Latest current cost</span>
            <Wallet size={20} />
          </div>
          <h2>
            {history.length
              ? formatUSD(history[history.length - 1].currentCost)
              : "—"}
          </h2>
          <p className="stat-note">Latest saved snapshot</p>
        </div>
      </div>

      <div
        style={{
          marginTop: "24px",
          padding: "20px",
          borderRadius: "14px",
          background: "rgba(255,255,255,0.025)",
          border: "1px solid rgba(255,255,255,0.08)"
        }}
      >
        <h3 style={{ margin: "0 0 6px" }}>
          Cost comparison trend
        </h3>

        <p style={{ opacity: 0.65, fontSize: "12px", marginBottom: "22px" }}>
          Current cost compared with optimized cost for each recorded month.
        </p>

        {visibleHistory.length === 0 ? (
          <div style={{ padding: "30px 10px", textAlign: "center" }}>
            <ChartNoAxesCombined size={35} />
            <h3>No cost history yet</h3>
            <p style={{ opacity: 0.65, fontSize: "13px" }}>
              Run Analyze Costs to save your first monthly snapshot.
            </p>
          </div>
        ) : (
          <>
            {visibleHistory.map(item => (
              <div key={item.month} style={{ marginBottom: "24px" }}>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    gap: "10px",
                    flexWrap: "wrap",
                    marginBottom: "10px"
                  }}
                >
                  <strong>{formatMonth(item.month)}</strong>
                  <span style={{ fontSize: "12px", opacity: 0.7 }}>
                    Savings: {formatUSD(item.savings)}
                  </span>
                </div>

                <div style={{ marginBottom: "9px" }}>
                  <div
                    style={{
                      height: "12px",
                      width: `${Math.max(
                        1,
                        (item.currentCost / maxCost) * 100
                      )}%`,
                      background: "#9675ff",
                      borderRadius: "20px"
                    }}
                  />
                </div>

                <div>
                  <div
                    style={{
                      height: "12px",
                      width: `${Math.max(
                        1,
                        (item.optimizedCost / maxCost) * 100
                      )}%`,
                      background: "#55d6a3",
                      borderRadius: "20px"
                    }}
                  />
                </div>

                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    gap: "10px",
                    flexWrap: "wrap",
                    marginTop: "8px",
                    fontSize: "12px",
                    opacity: 0.75
                  }}
                >
                  <span>Current: {formatUSD(item.currentCost)}</span>
                  <span>Optimized: {formatUSD(item.optimizedCost)}</span>
                </div>
              </div>
            ))}

            <div
              style={{
                display: "flex",
                gap: "18px",
                flexWrap: "wrap",
                fontSize: "12px",
                marginTop: "15px"
              }}
            >
              <span>
                <span style={{ color: "#9675ff" }}>●</span> Current cost
              </span>
              <span>
                <span style={{ color: "#55d6a3" }}>●</span> Optimized cost
              </span>
            </div>
          </>
        )}
      </div>

      <div style={{ marginTop: "22px" }}>
        <h3>Saved monthly records</h3>

        {history.length === 0 ? (
          <p style={{ opacity: 0.65, fontSize: "13px" }}>
            Your monthly records will appear here after cost analysis.
          </p>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table>
              <thead>
                <tr>
                  <th>MONTH</th>
                  <th>CURRENT COST</th>
                  <th>OPTIMIZED COST</th>
                  <th>SAVINGS</th>
                </tr>
              </thead>

              <tbody>
                {[...history].reverse().map(item => (
                  <tr key={item.month}>
                    <td>{formatMonth(item.month)}</td>
                    <td>{formatUSD(item.currentCost)}</td>
                    <td>{formatUSD(item.optimizedCost)}</td>
                    <td style={{ color: "#55d6a3" }}>
                      {formatUSD(item.savings)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <p style={{ fontSize: "11px", opacity: 0.55, marginTop: "18px" }}>
        History is based on saved analysis snapshots in this browser.
        Re-running analysis updates the record for the current month.
        These are estimates, not provider invoices.
      </p>
    </section>
  );
}

export default CostHistoryDashboard;
