import "./Dashboard.css";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import JobForm from "../components/JobForm";
import JobList from "../components/JobList";
import Modal from "../components/common/Modal";
import { getUser } from "../utils/auth";
import { getErrorMessage } from "../utils/apiError";
import { STATUSES, STATUS_COLORS } from "../constants/jobStatuses";
import { getJobs, getAllJobs, createJob, updateJob, deleteJob } from "../services/jobService";

// Turns "mahesh.sk@gmail.com" into "Mahesh"
const getDisplayName = (email) => {
  const name = (email || "").split("@")[0].split(/[._-]/)[0];
  return name ? name.charAt(0).toUpperCase() + name.slice(1) : "";
};

const getGreeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
};

const sameStatus = (a, b) => (a || "").toLowerCase() === (b || "").toLowerCase();

function Dashboard() {
  const [jobs, setJobs] = useState([]);
  const [allJobs, setAllJobs] = useState([]); // used for stats, breakdown and totals
  const [editJob, setEditJob] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);
  const [error, setError] = useState("");
  const pageSize = 5;

  const userName = getDisplayName(getUser()?.email);
  const greeting = userName ? `${getGreeting()}, ${userName}` : getGreeting();

  useEffect(() => {
    fetchJobs();
  }, [search, statusFilter, page]);

  useEffect(() => {
    fetchSummary();
  }, []);

  const fetchJobs = async () => {
    try {
      setJobs(await getJobs({ search, status: statusFilter, page, pageSize }));
    } catch (err) {
      setError(getErrorMessage(err, "Could not load applications."));
    }
  };

  const fetchSummary = async () => {
    try {
      setAllJobs(await getAllJobs());
    } catch (err) {
      setError(getErrorMessage(err, "Could not load your summary."));
    }
  };

  const refreshAll = () => {
    fetchJobs();
    fetchSummary();
  };

  // ---- Add / edit (modal) ----
  const openAddForm = () => {
    setEditJob(null);
    setShowForm(true);
  };

  const handleEdit = (job) => {
    setEditJob(job);
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditJob(null);
  };

  const handleSave = async (jobData) => {
    try {
      setError("");
      if (editJob) {
        await updateJob(editJob.id, jobData);
      } else {
        await createJob(jobData);
      }
      closeForm();
      refreshAll();
    } catch (err) {
      setError(getErrorMessage(err, "Could not save the job."));
    }
  };

  const handleUpdate = async (id, jobData) => {
    try {
      setError("");
      await updateJob(id, jobData);
      closeForm();
      refreshAll();
    } catch (err) {
      setError(getErrorMessage(err, "Could not update the job."));
    }
  };

  const handleDelete = async (id) => {
    try {
      setError("");
      await deleteJob(id);
      refreshAll();
    } catch (err) {
      setError(getErrorMessage(err, "Could not delete the job."));
    }
  };

  // ---- Filters ----
  const handleSearch = (value) => {
    setSearch(value);
    setPage(1);
  };

  const handleStatusFilter = (value) => {
    setStatusFilter(value);
    setPage(1);
  };

  // ---- Derived numbers (calculated, not stored) ----
  const countBy = (status) => allJobs.filter((j) => sameStatus(j.status, status)).length;
  const total = allJobs.length;
  const interviewRate = total
    ? Math.round(((countBy("Interview") + countBy("Offer")) / total) * 100)
    : 0;

  const stats = [
    { label: "Total applications", value: total, dot: "dot-total" },
    { label: "Applied", value: countBy("Applied"), dot: "dot-applied" },
    { label: "Interviews", value: countBy("Interview"), dot: "dot-interview" },
    { label: "Offers", value: countBy("Offer"), dot: "dot-offer" },
    { label: "Rejected", value: countBy("Rejected"), dot: "dot-rejected" },
    { label: "Interview rate", value: `${interviewRate}%`, dot: "dot-total" },
  ];

  const breakdown = STATUSES.map((status) => {
    const count = countBy(status);
    return { status, count, percent: total ? Math.round((count / total) * 100) : 0 };
  });

  // ---- Pagination (same rules as the API) ----
  const filteredTotal = allJobs.filter((j) => {
    const s = search.toLowerCase();
    const matchSearch =
      !s ||
      (j.company || "").toLowerCase().includes(s) ||
      (j.position || "").toLowerCase().includes(s);
    const matchStatus = !statusFilter || sameStatus(j.status, statusFilter);
    return matchSearch && matchStatus;
  }).length;

  const totalPages = Math.max(1, Math.ceil(filteredTotal / pageSize));
  const from = filteredTotal === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, filteredTotal);
  const pageNumbers = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <div className="dashboard-page">
      <main className="dashboard-container">
        <div className="dashboard-header">
          <div className="dashboard-heading">
            <h1 className="page-title">{greeting}</h1>
            <p className="page-subtitle">
              Track every application and check each job description against your skills.
            </p>
          </div>
          <button className="add-job-btn" onClick={openAddForm}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true">
              <path d="M12 5v14M5 12h14" />
            </svg>
            Add job
          </button>
        </div>

        {error && <p className="dashboard-error" role="alert">{error}</p>}

        <section className="stats-grid" aria-label="Pipeline summary">
          {stats.map((s) => (
            <div className="stat-card" key={s.label}>
              <div className="stat-top">
                <span className="stat-label">{s.label}</span>
                <span className={`stat-dot ${s.dot}`} />
              </div>
              <span className="stat-value">{s.value}</span>
            </div>
          ))}
        </section>

        <div className="dashboard-grid">
          <section className="jobs-panel card-panel" aria-label="Applications">
            <div className="panel-header">
              <div className="panel-header-left">
                <h2 className="panel-title">Applications</h2>
                <span className="panel-badge">{total} total</span>
              </div>

              <div className="filters">
                <label className="search-box">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                    <circle cx="11" cy="11" r="7" />
                    <path d="m20 20-3.5-3.5" />
                  </svg>
                  <input
                    type="text"
                    aria-label="Search jobs"
                    placeholder="Search company or role"
                    value={search}
                    onChange={(e) => handleSearch(e.target.value)}
                  />
                </label>

                <select
                  aria-label="Filter by status"
                  value={statusFilter}
                  onChange={(e) => handleStatusFilter(e.target.value)}
                >
                  <option value="">All statuses</option>
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
            </div>

            <JobList jobs={jobs} onDelete={handleDelete} onEdit={handleEdit} />

            <div className="pagination">
              <span className="pagination-info">
                Showing {from}–{to} of {filteredTotal}
              </span>
              <div className="pagination-buttons">
                <button className="page-btn" onClick={() => setPage(page - 1)} disabled={page === 1}>
                  Prev
                </button>
                {pageNumbers.map((n) => (
                  <button
                    key={n}
                    className={`page-btn page-num ${n === page ? "active" : ""}`}
                    onClick={() => setPage(n)}
                    aria-current={n === page ? "page" : undefined}
                  >
                    {n}
                  </button>
                ))}
                <button className="page-btn" onClick={() => setPage(page + 1)} disabled={page >= totalPages}>
                  Next
                </button>
              </div>
            </div>
          </section>

          <div className="side-column">
            <section className="card-panel" aria-label="Pipeline breakdown">
              <div className="side-card-header">
                <h2 className="panel-title">Pipeline</h2>
                <Link to="/applications" className="side-link">Open board →</Link>
              </div>
              <ul className="breakdown-list">
                {breakdown.map((b) => (
                  <li key={b.status} className="breakdown-row">
                    <div className="breakdown-top">
                      <span>{b.status}</span>
                      <span className="breakdown-count">{b.count}</span>
                    </div>
                    <div className="breakdown-track">
                      <div
                        className="breakdown-fill"
                        style={{ width: `${b.percent}%`, background: STATUS_COLORS[b.status] }}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            </section>

            <section className="card-panel ai-card" aria-label="AI tools">
              <div className="ai-card-label">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path d="M12 3l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" />
                </svg>
                AI tools
              </div>
              <p className="ai-card-text">
                Paste a job description to see the skills it asks for and how well you match.
              </p>
              <Link to="/ai/jd-analyzer" className="ai-card-btn">Analyze a JD</Link>
            </section>
          </div>
        </div>
      </main>

      <Modal open={showForm} onClose={closeForm} label={editJob ? "Edit job" : "Add job"}>
        <JobForm
          onCreate={handleSave}
          editJob={editJob}
          onUpdate={handleUpdate}
          onCancel={closeForm}
          statuses={STATUSES}
        />
      </Modal>
    </div>
  );
}

export default Dashboard;