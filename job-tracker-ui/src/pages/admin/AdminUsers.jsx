import { useEffect, useState } from "react";
import "./AdminUsers.css";
import { getUsers, createUser, updateUserRole, updateUserStatus } from "../../services/adminService";
import { getUser } from "../../utils/auth";
import { getErrorMessage } from "../../utils/apiError";
import UserTable from "../../components/admin/UserTable";
import CreateUserForm from "../../components/admin/CreateUserForm";

function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const currentUserId = Number(getUser()?.id);

  // Debounced search: wait 300 ms after typing stops, then call the API once
  useEffect(() => {
    const timer = setTimeout(loadUsers, 300);
    return () => clearTimeout(timer);
  }, [search]);

  const loadUsers = async () => {
    try {
      setError("");
      const data = await getUsers(search);
      setUsers(data);
    } catch (err) {
      setError(getErrorMessage(err, "Could not load users."));
    } finally {
      setLoading(false);
    }
  };

  // Errors here are shown by the form itself
  const handleCreate = async (data) => {
    await createUser(data);
    await loadUsers();
  };

  const handleRoleChange = async (user, role) => {
    try {
      setError("");
      await updateUserRole(user.id, role);
      await loadUsers();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const handleToggleStatus = async (user) => {
    try {
      setError("");
      await updateUserStatus(user.id, !user.isActive);
      await loadUsers();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const stats = [
    { label: "Total users", value: users.length },
    { label: "Active", value: users.filter((u) => u.isActive).length },
    { label: "Admins", value: users.filter((u) => u.role === "Admin").length },
  ];

  return (
    <div className="admin-page">
      <div className="admin-heading">
        <h1 className="admin-title">Users</h1>
        <p className="admin-subtitle">Create accounts, set roles, and disable access. Only admins see this page.</p>
      </div>

      <section className="admin-stats" aria-label="User summary">
        {stats.map((s) => (
          <div className="admin-stat" key={s.label}>
            <span className="admin-stat-label">{s.label}</span>
            <span className="admin-stat-value">{s.value}</span>
          </div>
        ))}
      </section>

      <div className="admin-grid">
        <section className="admin-panel admin-list" aria-label="All users">
          <label className="admin-search">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
            <input
              type="text"
              aria-label="Search users"
              placeholder="Search by email"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </label>

          {error && <p className="admin-msg error" role="alert">{error}</p>}

          {loading ? (
            <div className="admin-empty">Loading users…</div>
          ) : (
            <UserTable
              users={users}
              currentUserId={currentUserId}
              onRoleChange={handleRoleChange}
              onToggleStatus={handleToggleStatus}
            />
          )}
        </section>

        <aside className="admin-panel admin-create">
          <CreateUserForm onCreate={handleCreate} />
        </aside>
      </div>
    </div>
  );
}

export default AdminUsers;