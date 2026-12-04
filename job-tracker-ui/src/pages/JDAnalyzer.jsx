import "./JDAnalyzer.css";
import AIAnalyzer from "../components/AIAnalyzer";

function JDAnalyzer() {
  return (
    <div className="jd-page">
      <div className="jd-heading">
        <h1 className="jd-title">JD Analyzer</h1>
        <p className="jd-subtitle">
          Paste a job description to see the skills, experience and a recommendation.
        </p>
      </div>

      <section className="jd-card">
        <AIAnalyzer />
      </section>
    </div>
  );
}

export default JDAnalyzer;