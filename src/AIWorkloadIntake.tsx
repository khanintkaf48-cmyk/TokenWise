
import { useState } from "react";
import {
  Sparkles,
  WandSparkles,
  LoaderCircle,
  AlertCircle,
  CheckCircle2,
  ArrowRight
} from "lucide-react";
import "./AIWorkloadIntake.css";

export type ExtractedWorkload = {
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

type Props = {
  onUseWorkload: (workload: ExtractedWorkload) => void;
};

function AIWorkloadIntake({ onUseWorkload }: Props) {
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<ExtractedWorkload | null>(null);

  const analyzeDescription = async () => {
    if (!description.trim()) {
      setError("Please describe your AI workload first.");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const response = await fetch(
        "https://tokenwise-api-hynv.onrender.com/api/intake",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({ description })
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to analyze workload.");
      }

      setResult(data.data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to connect to TokenWise server."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="intake-page">
      <div className="intake-heading">
        <div className="intake-eyebrow">
          <Sparkles size={15} />
          SMART WORKLOAD INTAKE
        </div>

        <h2>Describe your AI workload.</h2>

        <p>
          Explain your AI application in normal language.
          TokenWise will extract the workload configuration for you.
        </p>
      </div>

      <div className="intake-card">
        <div className="intake-card-heading">
          <div className="intake-icon">
            <WandSparkles size={21} />
          </div>

          <div>
            <h3>Workload description</h3>
            <p>Describe your application's AI usage below.</p>
          </div>
        </div>

        <textarea
          className="intake-textarea"
          value={description}
          onChange={e => setDescription(e.target.value)}
          placeholder="Example: I am building a customer support chatbot using Claude Sonnet 4.5 with 50k requests per month, 2000 input tokens and 500 output tokens. I want the cheapest solution."
          rows={6}
          maxLength={5000}
        />

        <div className="intake-text-footer">
          <span>Describe your workload in plain English.</span>
          <span>{description.length}/5000</span>
        </div>

        {error && (
          <div className="intake-error">
            <AlertCircle size={17} />
            {error}
          </div>
        )}

        <button
          className="intake-analyze-button"
          onClick={analyzeDescription}
          disabled={loading || !description.trim()}
        >
          {loading ? (
            <>
              <LoaderCircle size={18} className="intake-spinner" />
              Analyzing workload...
            </>
          ) : (
            <>
              <Sparkles size={18} />
              Analyze workload
              <ArrowRight size={17} />
            </>
          )}
        </button>
      </div>

      {result && (
        <div className="intake-result">
          <div className="intake-result-heading">
            <div>
              <div className="intake-success-label">
                <CheckCircle2 size={16} />
                EXTRACTION COMPLETE
              </div>

              <h3>{result.name}</h3>
              <p>Review your extracted workload details.</p>
            </div>

            <span className="intake-status">Ready to use</span>
          </div>

          <div className="intake-result-grid">
            <div className="intake-result-item">
              <span>Provider</span>
              <strong>{result.provider}</strong>
            </div>

            <div className="intake-result-item">
              <span>Model</span>
              <strong>{result.model}</strong>
            </div>

            <div className="intake-result-item">
              <span>Monthly requests</span>
              <strong>{result.requests.toLocaleString()}</strong>
            </div>

            <div className="intake-result-item">
              <span>Task type</span>
              <strong>{result.task}</strong>
            </div>

            <div className="intake-result-item">
              <span>Input tokens</span>
              <strong>{result.input.toLocaleString()}</strong>
            </div>

            <div className="intake-result-item">
              <span>Output tokens</span>
              <strong>{result.output.toLocaleString()}</strong>
            </div>

            <div className="intake-result-item">
              <span>Quality preference</span>
              <strong>{result.quality}</strong>
            </div>
          </div>

          <p className="intake-review-note">
            These are automatically extracted estimates. Verify them before saving.
          </p>

          <button
            className="intake-use-button"
            onClick={() => onUseWorkload(result)}
          >
            Use these details
            <ArrowRight size={17} />
          </button>
        </div>
      )}

      <div className="intake-disclaimer">
        <Sparkles size={15} />
        Powered by TokenWise Smart Parser. No external API key required.
      </div>
    </section>
  );
}

export default AIWorkloadIntake;
