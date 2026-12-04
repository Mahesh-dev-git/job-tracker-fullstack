import { STATUSES } from "../../constants/jobStatuses";

function JobCard({ job, onMove }) {
  const handleDragStart = (e) => {
    e.dataTransfer.setData("text/plain", String(job.id));
    e.dataTransfer.effectAllowed = "move";
  };

  return (
    <article className="job-card" draggable onDragStart={handleDragStart}>
      <div className="job-card-company">{job.company}</div>
      <div className="job-card-position">{job.position}</div>

      {/* Keyboard / screen-reader alternative to dragging */}
      <label className="job-card-move">
        <span className="visually-hidden">Move {job.company} to</span>
        <select value={job.status} onChange={(e) => onMove(job.id, e.target.value)}>
          {STATUSES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </label>
    </article>
  );
}

export default JobCard;