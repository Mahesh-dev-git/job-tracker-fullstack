import "./JobForm.css";
import { useState, useEffect } from "react";

const DEFAULT_STATUSES = ["Applied", "Interview", "Offer", "Rejected", "Closed"];

function JobForm({ onCreate, editJob, onCancel, statuses = DEFAULT_STATUSES }) {
  const [company, setCompany] = useState("");
  const [position, setPosition] = useState("");
  const [status, setStatus] = useState("");

  useEffect(() => {
    if (editJob) {
      setCompany(editJob.company);
      setPosition(editJob.position);
      setStatus(editJob.status);
    } else {
      setCompany("");
      setPosition("");
      setStatus("");
    }
  }, [editJob]);

  const handleSubmit = () => {
    if (!company || !position || !status) {
      alert("Fill all fields");
      return;
    }

    onCreate({ company, position, status });

    setCompany("");
    setPosition("");
    setStatus("");
  };

  return (
    <div className="job-form-card">
      <h3 className="job-form-title">{editJob ? "Edit job" : "Add job"}</h3>

      <form
        className="job-form"
        onSubmit={(e) => {
          e.preventDefault();
          handleSubmit();
        }}
      >
        <label className="form-group">
          <span className="form-label">Company</span>
          <input
            className="form-input"
            type="text"
            placeholder="e.g. Accenture"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
          />
        </label>

        <label className="form-group">
          <span className="form-label">Position</span>
          <input
            className="form-input"
            type="text"
            placeholder="e.g. Full Stack .NET Developer"
            value={position}
            onChange={(e) => setPosition(e.target.value)}
          />
        </label>

        <div className="form-group">
          <span className="form-label">Status</span>
          <div className="status-chips" role="group" aria-label="Status">
            {statuses.map((s) => (
              <button
                key={s}
                type="button"
                className={`status-chip ${status === s ? "selected" : ""}`}
                aria-pressed={status === s}
                onClick={() => setStatus(s)}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        <button className="form-submit-btn" type="submit">
          {editJob ? "Update job" : "Add job"}
        </button>

        {editJob && onCancel && (
          <button className="form-cancel-btn" type="button" onClick={onCancel}>
            Cancel
          </button>
        )}
      </form>
    </div>
  );
}

export default JobForm;
