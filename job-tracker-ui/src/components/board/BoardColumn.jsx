import { useState } from "react";
import JobCard from "./JobCard";

function BoardColumn({ status, color, jobs, onMove }) {
  const [isOver, setIsOver] = useState(false);

  const handleDragOver = (e) => {
    e.preventDefault(); // required, otherwise onDrop never fires
    setIsOver(true);
  };

  const handleDragLeave = (e) => {
    // ignore "leave" events caused by moving over a card inside this column
    if (!e.currentTarget.contains(e.relatedTarget)) setIsOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsOver(false);
    const jobId = Number(e.dataTransfer.getData("text/plain"));
    if (jobId) onMove(jobId, status);
  };

  return (
    <section
      className={isOver ? "board-column over" : "board-column"}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      aria-label={`${status} column`}
    >
      <header className="board-column-header">
        <span className="board-dot" style={{ background: color }} />
        <h2 className="board-column-title">{status}</h2>
        <span className="board-count">{jobs.length}</span>
      </header>

      <div className="board-cards">
        {jobs.length === 0 ? (
          <div className="board-empty">Drop a card here</div>
        ) : (
          jobs.map((job) => <JobCard key={job.id} job={job} onMove={onMove} />)
        )}
      </div>
    </section>
  );
}

export default BoardColumn;