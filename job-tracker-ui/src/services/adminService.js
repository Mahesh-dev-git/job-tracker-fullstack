import API from "./api";

export const getUsers = (search = "") =>
  API.get("/admin/users", { params: { search } }).then((res) => res.data);

export const createUser = (data) =>
  API.post("/admin/users", data).then((res) => res.data);

export const updateUserRole = (id, role) =>
  API.put(`/admin/users/${id}/role`, { role });

export const updateUserStatus = (id, isActive) =>
  API.put(`/admin/users/${id}/status`, { isActive });