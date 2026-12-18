import { useState } from "react";

// Shared form used by Login and Register.
export default function AuthForm({ title, fields, submitLabel, onSubmit, footer }) {
  const [values, setValues] = useState(() =>
    Object.fromEntries(fields.map((f) => [f.name, ""]))
  );
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const handleChange = (e) => setValues({ ...values, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await onSubmit(values);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          (err.request ? "Cannot reach the server. Is the backend running?" : "Something went wrong")
      );
      setBusy(false);
    }
  };

  return (
    <div className="auth-card">
      <h1>{title}</h1>
      <form onSubmit={handleSubmit} noValidate>
        {fields.map((f) => (
          <label key={f.name}>
            {f.label}
            <input
              name={f.name}
              type={f.type || "text"}
              value={values[f.name]}
              onChange={handleChange}
              autoComplete={f.autoComplete}
              required
            />
          </label>
        ))}
        {error && <div className="alert" role="alert">{error}</div>}
        <button className="btn" type="submit" disabled={busy}>
          {busy ? "Please wait..." : submitLabel}
        </button>
      </form>
      <p className="auth-footer">{footer}</p>
    </div>
  );
}
