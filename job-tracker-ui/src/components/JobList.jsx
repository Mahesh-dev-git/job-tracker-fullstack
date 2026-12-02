import "./JobList.css";

function JobList({ jobs, onDelete, onEdit }) {
  if (jobs.length === 0) {
    return <div className="no-jobs-message">No jobs found</div>;
  }

  const getStatusClass = (status) => {
    const lowerStatus = status?.toLowerCase() || "";
    if (lowerStatus === "applied" || lowerStatus === "open") return "status-applied";
    if (lowerStatus === "interview") return "status-interview";
    if (lowerStatus === "offer") return "status-offer";
    if (lowerStatus === "rejected") return "status-rejected";
    if (lowerStatus === "closed") return "status-closed";
    return "status-pending";
  };

  return (
    <div className="job-table-wrap">
      <div className="job-table">
        <div className="job-row job-row-head">
          <span>Company</span>
          <span>Position</span>
          <span>Status</span>
          <span className="col-actions">Actions</span>
        </div>

        {jobs.map((job) => {
          const jobId = job.Id ?? job.id;
          const statusClass = getStatusClass(job.status);
          return (
            <div className="job-row" key={jobId}>
              <div className="job-company-cell">
                <div className="company-initial">
                  {(job.company || "?").charAt(0).toUpperCase()}
                </div>
                <span className="job-company">{job.company}</span>
              </div>

              <span className="job-position">{job.position}</span>

              <span className={`status-badge ${statusClass}`}>{job.status}</span>

              <div className="job-actions">
                <button
                  className="icon-btn btn-edit"
                  aria-label={`Edit ${job.company}`}
                  onClick={() => onEdit(job)}
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                    <path d="M12 20h9" />
                    <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
                  </svg>
                </button>
                <button
                  className="icon-btn btn-delete"
                  aria-label={`Delete ${job.company}`}
                  onClick={() => onDelete(jobId)}
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                    <path d="M3 6h18" />
                    <path d="M8 6V4h8v2" />
                    <path d="M19 6l-1 14H6L5 6" />
                  </svg>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default JobList;
