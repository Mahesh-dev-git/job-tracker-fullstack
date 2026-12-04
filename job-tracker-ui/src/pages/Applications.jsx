import { useEffect, useState } from "react";
import "./Applications.css";
import { getAllJobs, updateJob } from "../services/jobService";
import { getErrorMessage } from "../utils/apiError";
import { STATUSES, STATUS_COLORS } from "../constants/jobStatuses";
import BoardColumn from "../components/board/BoardColumn";

// "applied" and "Applied" are treated as the same status
const sameStatus = (a, b) => (a || "").toLowerCase() === (b || "").toLowerCase();

function Applications() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    loadJobs();
  }, []);

  const loadJobs = async () => {
    try {
      setError("");
      setJobs(await getAllJobs());
    } catch (err) {
      setError(getErrorMessage(err, "Could not load applications."));
    } finally {
      setLoading(false);
    }
  };

  // Optimistic update: move first, call the API, roll back if it fails
  const moveJob = async (id, newStatus) => {
    const job = jobs.find((j) => j.id === id);
    if (!job || sameStatus(job.status, newStatus)) return;

    const previous = jobs;
    setJobs(jobs.map((j) => (j.id === id ? { ...j, status: newStatus } : j)));

    try {
      setError("");
      await updateJob(id, { company: job.company, position: job.position, status: newStatus });
    } catch (err) {
      setJobs(previous); // rollback
      setError(getErrorMessage(err, "Could not move the job. Please try again."));
    }
  };

  const term = search.trim().toLowerCase();
  const visibleJobs = jobs.filter(
    (j) =>
      !term ||
      (j.company || "").toLowerCase().includes(term) ||
      (j.position || "").toLowerCase().includes(term)
  );

  return (
    <div className="board-page">
      <div className="board-heading">
        <h1 className="board-title">Applications</h1>
        <p className="board-subtitle">
          Drag a card to another column, or use the status menu on the card.
        </p>
      </div>

      <label className="board-search">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
        <input
          type="text"
          aria-label="Search applications"
          placeholder="Search company or role"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </label>

      {error && <p className="board-error" role="alert">{error}</p>}

      {loading ? (
        <div className="board-loading">Loading applications…</div>
      ) : (
        <div className="board-scroll">
          <div className="board-grid">
            {STATUSES.map((status) => (
              <BoardColumn
                key={status}
                status={status}
                color={STATUS_COLORS[status]}
                jobs={visibleJobs.filter((j) => sameStatus(j.status, status))}
                onMove={moveJob}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default Applications;