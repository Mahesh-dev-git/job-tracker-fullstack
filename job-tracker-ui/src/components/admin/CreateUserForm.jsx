import { useState } from "react";
import { getErrorMessage } from "../../utils/apiError";

const EMPTY = { email: "", password: "", role: "User" };

function CreateUserForm({ onCreate }) {
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [saving, setSaving] = useState(false);

  const update = (field, value) => setForm({ ...form, [field]: value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setSaving(true);

    try {
      await onCreate(form);
      setSuccess(`Account created for ${form.email}`);
      setForm(EMPTY);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className="admin-form" onSubmit={handleSubmit}>
      <h2 className="admin-panel-title">Create user</h2>

      <label className="admin-field">
        Email
        <input
          type="email"
          required
          placeholder="name@company.com"
          value={form.email}
          onChange={(e) => update("email", e.target.value)}
        />
      </label>

      <label className="admin-field">
        Temporary password
        <input
          type="password"
          required
          minLength={6}
          placeholder="At least 6 characters"
          value={form.password}
          onChange={(e) => update("password", e.target.value)}
        />
      </label>

      <fieldset className="admin-field admin-role-group">
        <legend>Role</legend>
        {["User", "Admin"].map((r) => (
          <button
            key={r}
            type="button"
            className={form.role === r ? "admin-role-btn selected" : "admin-role-btn"}
            aria-pressed={form.role === r}
            onClick={() => update("role", r)}
          >
            {r}
          </button>
        ))}
      </fieldset>

      {error && <p className="admin-msg error" role="alert">{error}</p>}
      {success && <p className="admin-msg success" role="status">{success}</p>}

      <button type="submit" className="admin-primary-btn" disabled={saving}>
        {saving ? "Creating…" : "Create account"}
      </button>
    </form>
  );
}

export default CreateUserForm;