import "./Dashboard.css";
import { useEffect, useState } from "react";
import API from "../services/api";
import JobForm from "../components/JobForm";
import JobList from "../components/JobList";
import { useNavigate } from "react-router-dom";
import AIAnalyzer from "../components/AIAnalyzer";

const STATUSES = ["Applied", "Interview", "Offer", "Rejected", "Closed"];

// Reads the email from the JWT and turns "mahesh.sk@gmail.com" into "Mahesh"
const getUserName = () => {
  try {
    const token = localStorage.getItem("token");
    if (!token) return "";
    const payload = JSON.parse(
      atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))
    );
    const email =
      payload.email ||
      payload["http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress"] ||
      "";
    const name = email.split("@")[0].split(/[._-]/)[0];
    return name ? name.charAt(0).toUpperCase() + name.slice(1) : "";
  } catch {
    return "";
  }
};

const getGreeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
};

function Dashboard() {
  const [jobs, setJobs] = useState([]);
  const [allJobs, setAllJobs] = useState([]); // used only for summary cards + total count
  const [editJob, setEditJob] = useState(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);
  const pageSize = 5;
  const navigate = useNavigate();
  const userName = getUserName();
  const greeting = userName ? `${getGreeting()}, ${userName}` : getGreeting();

  useEffect(() => {
    fetchJobs();
  }, [search, statusFilter, page]);

  useEffect(() => {
    fetchSummary();
  }, []);

  const fetchJobs = async () => {
    try {
      const res = await API.get(
        `/jobs?search=${search}&status=${statusFilter}&page=${page}&pageSize=${pageSize}`
      );
      setJobs(res.data);
    } catch (error) {
      console.error(error);
    }
  };

  // Loads all of the user's jobs (same /jobs API, large page size) for the stats and totals
  const fetchSummary = async () => {
    try {
      const res = await API.get(`/jobs?page=1&pageSize=1000`);
      setAllJobs(res.data);
    } catch (error) {
      console.error(error);
    }
  };

  const refreshAll = () => {
    fetchJobs();
    fetchSummary();
  };

  const createJob = async (jobData) => {
    try {
      if (editJob) {
        await updateJob(editJob.id, jobData);
        setEditJob(null);
      } else {
        await API.post("/jobs", jobData);
      }

      refreshAll();
    } catch (error) {
      console.error(error);
      alert("Failed");
    }
  };

  const deleteJob = async (Id) => {
    try {
      await API.delete(`/jobs/${Id}`);
      refreshAll();
    } catch (error) {
      console.error("FULL ERROR:", error);
      alert(
        error.response?.data?.message ||
          JSON.stringify(error.response?.data) ||
          "Delete failed"
      );
    }
  };

  const handleEdit = (job) => {
    setEditJob(job);
  };

  const cancelEdit = () => {
    setEditJob(null);
  };

  const updateJob = async (id, jobData) => {
    try {
      await API.put(`/jobs/${id}`, jobData);
      refreshAll();
    } catch (error) {
      console.error(error);
      alert("Update failed");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/");
  };

  const handleSearch = (value) => {
    setSearch(value);
    setPage(1);
  };

  const handleStatusFilter = (value) => {
    setStatusFilter(value);
    setPage(1);
  };

  // ---- Summary numbers (from allJobs) ----
  const countBy = (status) =>
    allJobs.filter((j) => (j.status || "").toLowerCase() === status.toLowerCase()).length;

  const stats = [
    { label: "Total applications", value: allJobs.length, dot: "dot-total" },
    { label: "Applied", value: countBy("Applied"), dot: "dot-applied" },
    { label: "Interviews", value: countBy("Interview"), dot: "dot-interview" },
    { label: "Offers", value: countBy("Offer"), dot: "dot-offer" },
    { label: "Rejected", value: countBy("Rejected"), dot: "dot-rejected" },
  ];

  // ---- Total for current search/filter (same rules as the API) ----
  const filteredTotal = allJobs.filter((j) => {
    const s = search.toLowerCase();
    const matchSearch =
      !s ||
      (j.company || "").toLowerCase().includes(s) ||
      (j.position || "").toLowerCase().includes(s);
    const matchStatus =
      !statusFilter || (j.status || "").toLowerCase() === statusFilter.toLowerCase();
    return matchSearch && matchStatus;
  }).length;

  const totalPages = Math.max(1, Math.ceil(filteredTotal / pageSize));
  const from = filteredTotal === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, filteredTotal);
  const pageNumbers = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <div className="dashboard-page">
      <nav className="dashboard-navbar">
        <div className="navbar-brand">
          <div className="brand-mark">JT</div>
          <div>
            <h1 className="navbar-title">Job Tracker</h1>
            <p className="navbar-subtitle">Career pipeline overview</p>
          </div>
        </div>
        <div className="navbar-actions">
          <button className="navbar-icon-btn" aria-label="Notifications">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
              <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
            </svg>
          </button>
           <div className="navbar-avatar" aria-label="Profile">{(userName || "U").charAt(0)}</div>
          <button className="navbar-logout-btn" onClick={handleLogout}>Logout</button>
        </div>
      </nav>

      <main className="dashboard-container">
        <div className="dashboard-heading">
              <h2 className="page-title">{greeting}</h2>
          <p className="page-subtitle">
            Track every application and check each job description against your skills.
          </p>
        </div>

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
          <aside className="dashboard-sidebar card-panel">
            <JobForm
              onCreate={createJob}
              editJob={editJob}
              onUpdate={updateJob}
              onCancel={cancelEdit}
              statuses={STATUSES}
            />
          </aside>

          <section className="jobs-panel card-panel" aria-label="Applications">
            <div className="panel-header">
              <div className="panel-header-left">
                <h2 className="panel-title">Applications</h2>
                <span className="panel-badge">{allJobs.length} total</span>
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

            <JobList jobs={jobs} onDelete={deleteJob} onEdit={handleEdit} />

            <div className="pagination">
              <span className="pagination-info">
                Showing {from}–{to} of {filteredTotal}
              </span>
              <div className="pagination-buttons">
                <button
                  className="page-btn"
                  onClick={() => setPage(page - 1)}
                  disabled={page === 1}
                >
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
                <button
                  className="page-btn"
                  onClick={() => setPage(page + 1)}
                  disabled={page >= totalPages}
                >
                  Next
                </button>
              </div>
            </div>
          </section>

          <aside className="ai-panel card-panel">
            <AIAnalyzer />
          </aside>
        </div>
      </main>
    </div>
  );
}

export default Dashboard;
