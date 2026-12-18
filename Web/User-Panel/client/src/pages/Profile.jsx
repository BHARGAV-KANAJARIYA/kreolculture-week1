import { useEffect, useState } from "react";
import api from "../api/api";

export default function Profile() {
  const [user, setUser] = useState(null);
  const [name, setName] = useState("");
  const [bio, setBio] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    let active = true;
    api
      .get("/auth/me")
      .then((res) => {
        if (!active) return;
        const u = res.data.user;
        setUser(u);
        setName(u.name || "");
        setBio(u.bio || "");
      })
      .catch((err) => {
        if (active && err.response?.status !== 401) setError("Could not load your profile.");
      })
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setSaving(true);
    try {
      const res = await api.patch("/user/profile", { name, bio });
      setUser(res.data.user);
      setSuccess("Profile updated.");
    } catch (err) {
      setError(err.response?.data?.message || "Could not update profile.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <p className="muted">Loading profile...</p>;

  return (
    <div className="panel">
      <h1>My Profile</h1>
      {error && <div className="alert">{error}</div>}
      {success && <div className="alert success">{success}</div>}

      <form className="form-stack" onSubmit={handleSave}>
        <label>
          Name
          <input type="text" required value={name} onChange={(e) => setName(e.target.value)} />
        </label>
        <label>
          Email
          <input type="email" disabled value={user?.email || ""} />
        </label>
        <label>
          Bio
          <textarea rows={3} value={bio} onChange={(e) => setBio(e.target.value)} placeholder="Tell the community about yourself..." />
        </label>
        <button type="submit" className="btn" disabled={saving}>
          {saving ? "Saving..." : "Save Profile"}
        </button>
      </form>
    </div>
  );
}
