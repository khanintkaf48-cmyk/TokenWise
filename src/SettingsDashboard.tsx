
import { useEffect, useState } from "react";
import type { CSSProperties } from "react";
import {
  Settings,
  BrainCircuit,
  Wallet,
  SlidersHorizontal,
  Database,
  ShieldCheck,
  RotateCcw,
  Save,
  AlertTriangle
} from "lucide-react";

type Preferences = {
  defaultProvider: string;
  optimizationMode: string;
  monthlyBudget: number;
  notifications: boolean;
};

type Props = {
  workloadCount: number;
  onResetWorkloads: () => void;
};

const defaultPreferences: Preferences = {
  defaultProvider: "OpenAI",
  optimizationMode: "Balanced",
  monthlyBudget: 500,
  notifications: true
};

const cardStyle: CSSProperties = {
  padding: "22px",
  borderRadius: "14px",
  background: "var(--card-bg, #191725)",
  border: "1px solid rgba(255,255,255,0.08)"
};

const labelStyle: CSSProperties = {
  display: "block",
  fontSize: "13px",
  marginBottom: "9px",
  opacity: 0.8
};

function SettingsDashboard({
  workloadCount,
  onResetWorkloads
}: Props) {
  const [preferences, setPreferences] = useState<Preferences>(() => {
    try {
      const saved = localStorage.getItem("tokenwise-settings");
      return saved
        ? { ...defaultPreferences, ...JSON.parse(saved) }
        : defaultPreferences;
    } catch {
      return defaultPreferences;
    }
  });

  const [savedMessage, setSavedMessage] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  useEffect(() => {
    localStorage.setItem(
      "tokenwise-settings",
      JSON.stringify(preferences)
    );
  }, [preferences]);

  const updatePreference = <K extends keyof Preferences>(
    key: K,
    value: Preferences[K]
  ) => {
    setPreferences(prev => ({
      ...prev,
      [key]: value
    }));
    setSavedMessage(false);
  };

  const saveSettings = () => {
    localStorage.setItem(
      "tokenwise-settings",
      JSON.stringify(preferences)
    );
    setSavedMessage(true);
  };

  const resetSettings = () => {
    setPreferences(defaultPreferences);
    localStorage.setItem(
      "tokenwise-settings",
      JSON.stringify(defaultPreferences)
    );
    setSavedMessage(true);
  };

  return (
    <div className="settings-dashboard">

      <section style={{ marginBottom: "24px" }}>
        <div className="eyebrow">
          <Settings size={14} /> WORKSPACE CONFIGURATION
        </div>
        <h2 style={{ margin: "10px 0 6px" }}>
          Settings & Preferences
        </h2>
        <p style={{ opacity: 0.7, fontSize: "13px" }}>
          Configure your TokenWise workspace and optimization preferences.
        </p>
      </section>

      {/* GENERAL SETTINGS */}
      <section style={{ ...cardStyle, marginBottom: "20px" }}>
        <div style={{ display: "flex", gap: "12px", alignItems: "center", marginBottom: "22px" }}>
          <div className="stat-icon purple">
            <BrainCircuit />
          </div>
          <div>
            <h3 style={{ margin: 0 }}>General Settings</h3>
            <p style={{ opacity: 0.65, fontSize: "12px", margin: "5px 0 0" }}>
              Configure your default AI provider.
            </p>
          </div>
        </div>

        <label style={labelStyle}>Default AI provider</label>
        <select
          value={preferences.defaultProvider}
          onChange={e => updatePreference("defaultProvider", e.target.value)}
          style={{ width: "100%", maxWidth: "420px" }}
        >
          {["OpenAI", "Anthropic", "Google", "Mistral", "DeepSeek", "Groq"].map(provider => (
            <option key={provider} value={provider}>{provider}</option>
          ))}
        </select>

        <p style={{ opacity: 0.55, fontSize: "12px", marginTop: "10px" }}>
          Saved as your preferred provider. This does not change existing workloads.
        </p>
      </section>

      {/* OPTIMIZATION SETTINGS */}
      <section style={{ ...cardStyle, marginBottom: "20px" }}>
        <div style={{ display: "flex", gap: "12px", alignItems: "center", marginBottom: "22px" }}>
          <div className="stat-icon blue">
            <SlidersHorizontal />
          </div>
          <div>
            <h3 style={{ margin: 0 }}>Optimization Preferences</h3>
            <p style={{ opacity: 0.65, fontSize: "12px", margin: "5px 0 0" }}>
              Choose your preferred optimization strategy.
            </p>
          </div>
        </div>

        <label style={labelStyle}>Optimization priority</label>

        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))",
          gap: "12px"
        }}>
          {[
            {
              name: "Cost-first",
              description: "Prioritize lower estimated cost."
            },
            {
              name: "Balanced",
              description: "Balance cost and quality."
            },
            {
              name: "Quality-first",
              description: "Prioritize stronger model capability."
            }
          ].map(option => (
            <button
              key={option.name}
              type="button"
              onClick={() => updatePreference("optimizationMode", option.name)}
              style={{
                padding: "17px",
                textAlign: "left",
                borderRadius: "11px",
                cursor: "pointer",
                color: "inherit",
                background: preferences.optimizationMode === option.name
                  ? "rgba(128,89,232,0.15)"
                  : "rgba(255,255,255,0.025)",
                border: preferences.optimizationMode === option.name
                  ? "1px solid #9675ff"
                  : "1px solid rgba(255,255,255,0.1)"
              }}
            >
              <strong>{option.name}</strong>
              <p style={{ opacity: 0.65, fontSize: "12px", margin: "8px 0 0" }}>
                {option.description}
              </p>
              {preferences.optimizationMode === option.name && (
                <span style={{ color: "#55d6a3", fontSize: "11px", display: "block", marginTop: "10px" }}>
                  ✓ SELECTED
                </span>
              )}
            </button>
          ))}
        </div>

        <p style={{ opacity: 0.55, fontSize: "12px", marginTop: "12px" }}>
          This stores your preference; the current recommendation engine still uses each workload's quality requirement.
        </p>
      </section>

      {/* BUDGET SETTINGS */}
      <section style={{ ...cardStyle, marginBottom: "20px" }}>
        <div style={{ display: "flex", gap: "12px", alignItems: "center", marginBottom: "22px" }}>
          <div className="stat-icon green">
            <Wallet />
          </div>
          <div>
            <h3 style={{ margin: 0 }}>Monthly Budget</h3>
            <p style={{ opacity: 0.65, fontSize: "12px", margin: "5px 0 0" }}>
              Set your target monthly AI spending budget.
            </p>
          </div>
        </div>

        <label style={labelStyle}>Monthly budget (USD)</label>
        <input
          type="number"
          min="0"
          value={preferences.monthlyBudget}
          onChange={e => updatePreference(
            "monthlyBudget",
            Math.max(0, Number(e.target.value))
          )}
          style={{ width: "100%", maxWidth: "420px" }}
        />

        <p style={{ opacity: 0.55, fontSize: "12px", marginTop: "10px" }}>
          Budget is saved as a planning preference. It does not currently block API usage or trigger billing alerts.
        </p>
      </section>

      {/* NOTIFICATIONS */}
      <section style={{ ...cardStyle, marginBottom: "20px" }}>
        <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
          <div className="stat-icon orange">
            <ShieldCheck />
          </div>
          <div style={{ flex: 1 }}>
            <h3 style={{ margin: 0 }}>Workspace Notifications</h3>
            <p style={{ opacity: 0.65, fontSize: "12px", margin: "5px 0 0" }}>
              Save your notification preference.
            </p>
          </div>

          <input
            type="checkbox"
            checked={preferences.notifications}
            onChange={e => updatePreference("notifications", e.target.checked)}
            style={{ width: "18px", height: "18px", accentColor: "#9675ff" }}
          />
        </div>
      </section>

      {/* DATA MANAGEMENT */}
      <section style={{ ...cardStyle, marginBottom: "20px" }}>
        <div style={{ display: "flex", gap: "12px", alignItems: "center", marginBottom: "20px" }}>
          <div className="stat-icon blue">
            <Database />
          </div>
          <div>
            <h3 style={{ margin: 0 }}>Data Management</h3>
            <p style={{ opacity: 0.65, fontSize: "12px", margin: "5px 0 0" }}>
              Manage your locally saved workload data.
            </p>
          </div>
        </div>

        <div style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "14px",
          padding: "15px",
          borderRadius: "10px",
          background: "rgba(255,255,255,0.035)"
        }}>
          <div>
            <strong>Saved workloads</strong>
            <p style={{ opacity: 0.65, fontSize: "12px", margin: "5px 0 0" }}>
              {workloadCount} workload configurations on this device.
            </p>
          </div>
          <span className="count-pill">{workloadCount}</span>
        </div>

        <div style={{
          marginTop: "16px",
          padding: "15px",
          borderRadius: "10px",
          border: "1px solid rgba(255,155,155,0.2)",
          background: "rgba(255,80,80,0.035)"
        }}>
          <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
            <AlertTriangle color="#ff9b9b" size={19} />
            <strong>Reset workload data</strong>
          </div>

          <p style={{ opacity: 0.65, fontSize: "12px", margin: "9px 0 14px" }}>
            This removes all saved workloads from this TokenWise workspace on this device.
          </p>

          {!showResetConfirm ? (
            <button
              type="button"
              className="secondary-button"
              onClick={() => setShowResetConfirm(true)}
            >
              <RotateCcw size={15} /> Reset workloads
            </button>
          ) : (
            <div>
              <p style={{ color: "#ff9b9b", fontSize: "13px" }}>
                Are you sure? This action cannot be undone.
              </p>
              <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => setShowResetConfirm(false)}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="primary-button"
                  onClick={() => {
                    onResetWorkloads();
                    setShowResetConfirm(false);
                  }}
                >
                  Confirm reset
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ACTIONS */}
      <section style={{
        ...cardStyle,
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        flexWrap: "wrap",
        gap: "14px"
      }}>
        <div>
          <strong>Save your preferences</strong>
          <p style={{ opacity: 0.65, fontSize: "12px", margin: "5px 0 0" }}>
            Settings are stored locally in your browser.
          </p>
          {savedMessage && (
            <p style={{ color: "#55d6a3", fontSize: "12px", marginTop: "8px" }}>
              ✓ Preferences saved successfully.
            </p>
          )}
        </div>

        <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
          <button
            type="button"
            className="secondary-button"
            onClick={resetSettings}
          >
            <RotateCcw size={15} /> Restore defaults
          </button>

          <button
            type="button"
            className="primary-button"
            onClick={saveSettings}
          >
            <Save size={16} /> Save settings
          </button>
        </div>
      </section>

      <p style={{
        opacity: 0.5,
        fontSize: "11px",
        lineHeight: 1.7,
        marginTop: "20px"
      }}>
        TokenWise settings are stored in this browser. Clearing browser storage may remove saved preferences and workload configurations.
      </p>
    </div>
  );
}

export default SettingsDashboard;
