
import { useMemo } from "react";
import { Activity, TrendingDown, Wallet, Layers3 } from "lucide-react";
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

function ProviderAnalytics({ workloads, analyses }: Props) {
  const providerData = useMemo(() => {
    const grouped: Record<
      string,
      { current: number; optimized: number; count: number }
    > = {};

    workloads.forEach((workload, index) => {
      const result = analyses[index];
      if (!result) return;

      if (!grouped[workload.provider]) {
        grouped[workload.provider] = {
          current: 0,
          optimized: 0,
          count: 0
        };
      }

      grouped[workload.provider].current += result.currentCost;
      grouped[workload.provider].optimized += result.optimizedCost;
      grouped[workload.provider].count += 1;
    });

    return Object.entries(grouped)
      .map(([provider, values]) => ({
        provider,
        ...values,
        savings: values.current - values.optimized
      }))
      .sort((a, b) => b.current - a.current);
  }, [workloads, analyses]);

  const totalCurrent = providerData.reduce(
    (sum, item) => sum + item.current,
    0
  );

  const totalOptimized = providerData.reduce(
    (sum, item) => sum + item.optimized,
    0
  );

  const totalSavings = totalCurrent - totalOptimized;

  const highestProvider = providerData[0];

  const maxCost = Math.max(
    ...providerData.map(item => item.current),
    1
  );

  return (
    <section style={{ margin: "25px 0" }}>
      <div className="section-heading">
        <div>
          <div className="eyebrow">
            <Activity size={14} /> PROVIDER INTELLIGENCE
          </div>
          <h2>Provider-wise spending</h2>
          <p>Compare estimated monthly costs across AI providers.</p>
        </div>
        <span className="count-pill">
          {providerData.length} providers
        </span>
      </div>

      <div
        className="stats-grid"
        style={{ margin: "18px 0" }}
      >
        <div className="stat-card">
          <div className="stat-top">
            <span>Current estimated cost</span>
            <div className="stat-icon purple">
              <Wallet />
            </div>
          </div>
          <h2>{formatUSD(totalCurrent)}</h2>
          <p className="stat-note">Monthly workload estimate</p>
        </div>

        <div className="stat-card">
          <div className="stat-top">
            <span>Optimized estimate</span>
            <div className="stat-icon blue">
              <Layers3 />
            </div>
          </div>
          <h2>{formatUSD(totalOptimized)}</h2>
          <p className="stat-note">After eligible optimizations</p>
        </div>

        <div className="stat-card">
          <div className="stat-top">
            <span>Potential savings</span>
            <div className="stat-icon green">
              <TrendingDown />
            </div>
          </div>
          <h2>{formatUSD(totalSavings)}</h2>
          <p className="stat-note">Estimated monthly difference</p>
        </div>
      </div>

      <div
        className="table-card"
        style={{ padding: "22px", marginBottom: "20px" }}
      >
        <h3 style={{ marginTop: 0 }}>Provider cost comparison</h3>
        <p style={{ fontSize: "13px", opacity: 0.65 }}>
          Providers are ranked by current estimated monthly spending.
        </p>

        {providerData.length === 0 ? (
          <div className="empty-state">
            <Activity size={32} />
            <h3>No verified provider costs</h3>
            <p>
              Add workloads with models available in the pricing catalog
              to see provider analytics.
            </p>
          </div>
        ) : (
          <div style={{ display: "grid", gap: "24px", marginTop: "25px" }}>
            {providerData.map(item => (
              <div key={item.provider}>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    gap: "12px",
                    flexWrap: "wrap",
                    marginBottom: "10px"
                  }}
                >
                  <div>
                    <strong>{item.provider}</strong>
                    <p
                      style={{
                        fontSize: "12px",
                        opacity: 0.6,
                        margin: "5px 0 0"
                      }}
                    >
                      {item.count} supported workload
                      {item.count === 1 ? "" : "s"}
                    </p>
                  </div>

                  <div style={{ textAlign: "right" }}>
                    <strong>{formatUSD(item.current)}</strong>
                    <p
                      style={{
                        fontSize: "12px",
                        color: "#55d6a3",
                        margin: "5px 0 0"
                      }}
                    >
                      {formatUSD(item.savings)} potential savings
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
                      width: `${(item.current / maxCost) * 100}%`,
                      borderRadius: "20px",
                      background: "linear-gradient(90deg, #8059e8, #45b8ff)",
                      transition: "width 0.4s ease"
                    }}
                  />
                </div>

                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    fontSize: "11px",
                    opacity: 0.6,
                    marginTop: "7px"
                  }}
                >
                  <span>Optimized: {formatUSD(item.optimized)}</span>
                  <span>
                    {totalCurrent > 0
                      ? ((item.current / totalCurrent) * 100).toFixed(1)
                      : "0.0"}%
                    {" "}of current spending
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {highestProvider && (
        <div
          className="info-card"
          style={{ marginBottom: "20px" }}
        >
          <div className="info-card-icon">
            <TrendingDown size={20} />
          </div>
          <div>
            <h3>Highest spending provider</h3>
            <p>
              {highestProvider.provider} currently has the highest
              estimated monthly spending at{" "}
              {formatUSD(highestProvider.current)}.
            </p>
          </div>
        </div>
      )}

      <p style={{ fontSize: "11px", opacity: 0.55 }}>
        Only workloads with supported pricing are included. These are
        estimates, not actual provider invoices. Optimized costs use the
        workload analysis results and exclude the separate illustrative
        Meterline scenario.
      </p>
    </section>
  );
}

export default ProviderAnalytics;
