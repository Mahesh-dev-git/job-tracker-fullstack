import API from "./api";

// One page of jobs, with search + status filter (Applications list)
export const getJobs = ({ search = "", status = "", page = 1, pageSize = 5 }) =>
  API.get("/jobs", { params: { search, status, page, pageSize } }).then((res) => res.data);

// Every job (stats, board)
export const getAllJobs = () =>
  API.get("/jobs", { params: { page: 1, pageSize: 1000 } }).then((res) => res.data);

export const createJob = (job) => API.post("/jobs", job);

export const updateJob = (id, job) => API.put(`/jobs/${id}`, job);

export const deleteJob = (id) => API.delete(`/jobs/${id}`);