import { useState } from "react";
import API from "../services/api";
import "./AIAnalyzer.css";

function AIAnalyzer() {
  const [jobDescription, setJobDescription] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const analyze = async () => {
    if (!jobDescription.trim()) {
      alert("Please enter a job description.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const res = await API.post("/AI/analyze-job", {
        jobDescription,
      });

      setResult(res.data);
    } catch (err) {
      console.error(err);
      setError(
        err.response?.data?.detail ||
          err.response?.data?.title ||
          "Analysis failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="ai-analyzer-card">
      <div className="ai-card-header">
        <div className="ai-icon" aria-hidden="true">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8Z" />
          </svg>
        </div>
        <div>
          <h2 className="ai-title">JD Analyzer</h2>
          <p className="ai-subtitle">Paste a job description to see the skills it asks for</p>
        </div>
      </div>

      <label className="ai-field">
        <span className="ai-label">Job description</span>
        <textarea
          rows="6"
          className="ai-textarea"
          value={jobDescription}
          onChange={(e) => setJobDescription(e.target.value)}
          placeholder="Paste the full job description here…"
        />
      </label>

      <button className="ai-submit-btn" onClick={analyze} disabled={loading}>
        {loading ? "Analyzing…" : "Analyze job"}
      </button>

      {loading && (
        <div className="ai-loading">
          <span className="ai-spinner" />
          <span>AI is analyzing the job description…</span>
        </div>
      )}

      {error && !loading && <div className="ai-error">{error}</div>}

      {result && !loading && (
        <div className="ai-results">
          <div className="ai-block">
            <span className="ai-block-label">Summary</span>
            <p className="ai-summary">{result.summary}</p>
          </div>

          <div className="ai-block">
            <span className="ai-block-label">Required skills</span>
            <div className="skill-tags">
              {result.requiredSkills?.map((skill, index) => (
                <span className="skill-tag skill-required" key={index}>{skill}</span>
              ))}
            </div>
          </div>

          {result.missingSkills?.length > 0 && (
            <div className="ai-block">
              <span className="ai-block-label">Missing skills</span>
              <div className="skill-tags">
                {result.missingSkills.map((skill, index) => (
                  <span className="skill-tag skill-missing" key={index}>{skill}</span>
                ))}
              </div>
            </div>
          )}

          <div className="ai-tiles">
            <div className="ai-tile">
              <span className="ai-tile-label">Experience</span>
              <span className="ai-tile-value">{result.experience}</span>
            </div>
            <div className="ai-tile">
              <span className="ai-tile-label">Recommendation</span>
              <span className="ai-tile-value result-highlight">{result.recommendation}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AIAnalyzer;
