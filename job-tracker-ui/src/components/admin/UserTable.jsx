function UserTable({ users, currentUserId, onRoleChange, onToggleStatus }) {
  if (users.length === 0) {
    return <div className="admin-empty">No users found</div>;
  }

  return (
    <div className="admin-table-wrap">
      <table className="admin-table">
        <thead>
          <tr>
            <th>User</th>
            <th>Role</th>
            <th>Jobs</th>
            <th>Status</th>
            <th><span className="visually-hidden">Actions</span></th>
          </tr>
        </thead>
        <tbody>
          {users.map((u) => {
            const isMe = u.id === currentUserId;

            return (
              <tr key={u.id}>
                <td>
                  <div className="admin-user-email">{u.email}</div>
                  {isMe && <div className="admin-you">You</div>}
                </td>
                <td>
                  <select
                    className="admin-role-select"
                    aria-label={`Role for ${u.email}`}
                    value={u.role}
                    disabled={isMe}
                    onChange={(e) => onRoleChange(u, e.target.value)}
                  >
                    <option value="User">User</option>
                    <option value="Admin">Admin</option>
                  </select>
                </td>
                <td>{u.jobCount}</td>
                <td>
                  <span className={u.isActive ? "admin-status active" : "admin-status disabled"}>
                    {u.isActive ? "Active" : "Disabled"}
                  </span>
                </td>
                <td className="admin-actions">
                  <button
                    className={u.isActive ? "admin-btn danger" : "admin-btn"}
                    disabled={isMe}
                    onClick={() => onToggleStatus(u)}
                    title={isMe ? "You can't change your own account" : undefined}
                  >
                    {u.isActive ? "Disable" : "Enable"}
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default UserTable;