import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import apiClient from "../services/apiClient";
import LogoutButton from "../components/LogoutButton";
import "./Profile.css";

function Profile() {
    const [user, setUser] = useState(null);
    const [form, setForm] = useState({ full_name: "", email: "" });
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    useEffect(() => {
        apiClient.get("/users/me")
            .then((res) => {
                const u = res.data.user;
                setUser(u);
                setForm({ full_name: u.full_name || "", email: u.email || "" });
            })
            .catch(() => setError("Unable to load profile."))
            .finally(() => setLoading(false));
    }, []);

    const handleChange = (e) => {
        setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
    };

    const save = async (e) => {
        e.preventDefault();
        setSaving(true);
        setError("");
        setSuccess("");
        try {
            const res = await apiClient.put("/users/me", form);
            const updated = res.data.user;
            setUser(updated);
            localStorage.setItem("user", JSON.stringify(updated));
            setSuccess("Profile updated successfully.");
        } catch (err) {
            setError(err.response?.data?.message || "Update failed.");
        } finally {
            setSaving(false);
        }
    };

    return (
        <main className="profile-page">
            <header className="profile-header">
                <div>
                    <span className="eyebrow">PMSD ACCOUNT</span>
                    <h1>My Profile</h1>
                    <p>Update your name and email address.</p>
                </div>
                <Link to="/dashboard" className="profile-btn profile-btn-ghost">Back to Dashboard</Link>
                <LogoutButton className="profile-btn profile-btn-ghost" />
            </header>

            {error && <div className="profile-alert profile-alert-error">{error}</div>}
            {success && <div className="profile-alert profile-alert-success">{success}</div>}

            {loading ? (
                <div className="profile-state">Loading profile...</div>
            ) : (
                <div className="profile-grid">
                    <section className="profile-card profile-info-card">
                        <div className="profile-avatar">{user?.full_name?.charAt(0)?.toUpperCase() || "U"}</div>
                        <div>
                            <strong>{user?.full_name}</strong>
                            <span>{user?.email}</span>
                            <span className="profile-role">{user?.role}</span>
                        </div>
                    </section>

                    <section className="profile-card">
                        <h2>Edit profile</h2>
                        <form className="profile-form" onSubmit={save}>
                            <label>
                                Full name
                                <input name="full_name" value={form.full_name} onChange={handleChange} required placeholder="Your full name" />
                            </label>
                            <label>
                                Email address
                                <input name="email" type="email" value={form.email} onChange={handleChange} required placeholder="your@email.com" />
                            </label>
                            <button type="submit" className="profile-btn profile-btn-primary" disabled={saving}>
                                {saving ? "Saving..." : "Save changes"}
                            </button>
                        </form>
                    </section>

                    <section className="profile-card">
                        <h2>Account details</h2>
                        <div className="profile-details">
                            <div className="profile-detail-row">
                                <span>Role</span>
                                <strong style={{ textTransform: "capitalize" }}>{user?.role}</strong>
                            </div>
                            <div className="profile-detail-row">
                                <span>Member since</span>
                                <strong>{user?.created_at ? new Date(user.created_at).toLocaleDateString() : "N/A"}</strong>
                            </div>
                            <div className="profile-detail-row">
                                <span>Account ID</span>
                                <strong>#{user?.id}</strong>
                            </div>
                        </div>
                        <p className="profile-note">To change your password, contact support.</p>
                    </section>
                </div>
            )}
        </main>
    );
}

export default Profile;