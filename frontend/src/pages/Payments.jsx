import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import apiClient from "../services/apiClient";
import LogoutButton from "../components/LogoutButton";
import "./Payments.css";

const METHODS = ["CARD", "UPI", "NET_BANKING", "BANK_TRANSFER", "CASH", "OTHER"];

function Payments() {
    const [payments, setPayments] = useState([]);
    const [courses, setCourses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [form, setForm] = useState({ course_id: "", amount: "", payment_method: "UPI" });
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const load = async () => {
        setLoading(true);
        try {
            const [paymentsRes, coursesRes] = await Promise.all([
                apiClient.get("/payments/my"),
                apiClient.get("/courses")
            ]);
            setPayments(paymentsRes.data.payments || []);
            const paid = (coursesRes.data.courses || []).filter((c) => Number(c.price) > 0);
            setCourses(paid);
        } catch (err) {
            setError("Unable to load payment data.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { load(); }, []);

    const handleCourseChange = (e) => {
        const courseId = e.target.value;
        const course = courses.find((c) => String(c.id) === courseId);
        setForm((f) => ({ ...f, course_id: courseId, amount: course ? String(course.price) : "" }));
    };

    const submit = async (e) => {
        e.preventDefault();
        setSaving(true);
        setError("");
        setSuccess("");
        try {
            await apiClient.post("/payments", {
                course_id: Number(form.course_id),
                amount: Number(form.amount),
                payment_method: form.payment_method
            });
            setSuccess("Payment submitted. Awaiting admin approval.");
            setShowForm(false);
            setForm({ course_id: "", amount: "", payment_method: "UPI" });
            await load();
        } catch (err) {
            setError(err.response?.data?.message || "Payment submission failed.");
        } finally {
            setSaving(false);
        }
    };

    const statusColor = (s) => {
        if (s === "Paid") return "pay-status-paid";
        if (s === "Failed" || s === "Cancelled") return "pay-status-failed";
        if (s === "Refunded") return "pay-status-refunded";
        return "pay-status-pending";
    };

    return (
        <main className="pay-page">
            <header className="pay-header">
                <div>
                    <span className="eyebrow">PMSD ACCOUNT</span>
                    <h1>Payments</h1>
                    <p>Submit and track your course payment requests.</p>
                </div>
                <div className="pay-header-actions">
                    <Link to="/dashboard" className="pay-btn pay-btn-ghost">Back to Dashboard</Link>
                    <LogoutButton className="pay-btn pay-btn-ghost" />
                    {courses.length > 0 && (
                        <button className="pay-btn pay-btn-primary" onClick={() => { setShowForm(true); setError(""); setSuccess(""); }}>
                            + New payment
                        </button>
                    )}
                </div>
            </header>

            {error && <div className="pay-alert pay-alert-error">{error}</div>}
            {success && <div className="pay-alert pay-alert-success">{success}</div>}

            {showForm && (
                <div className="pay-form-wrap">
                    <form className="pay-form" onSubmit={submit}>
                        <h2>Submit payment</h2>
                        <label>
                            Course *
                            <select value={form.course_id} onChange={handleCourseChange} required>
                                <option value="">Select a course</option>
                                {courses.map((c) => (
                                    <option key={c.id} value={c.id}>{c.title} - Rs {c.price}</option>
                                ))}
                            </select>
                        </label>
                        <label>
                            Amount (Rs) *
                            <input type="number" value={form.amount} readOnly placeholder="Auto-filled from course price" />
                        </label>
                        <label>
                            Payment method *
                            <select value={form.payment_method} onChange={(e) => setForm((f) => ({ ...f, payment_method: e.target.value }))}>
                                {METHODS.map((m) => <option key={m} value={m}>{m.replace("_", " ")}</option>)}
                            </select>
                        </label>
                        <div className="pay-form-actions">
                            <button type="button" className="pay-btn pay-btn-ghost" onClick={() => setShowForm(false)}>Cancel</button>
                            <button type="submit" className="pay-btn pay-btn-primary" disabled={saving || !form.course_id}>
                                {saving ? "Submitting..." : "Submit payment"}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {loading ? (
                <div className="pay-state">Loading payments...</div>
            ) : !payments.length ? (
                <div className="pay-state">No payment records yet. Click "New payment" to submit one.</div>
            ) : (
                <div className="pay-table-wrap">
                    <table className="pay-table">
                        <thead>
                            <tr><th>Course</th><th>Amount</th><th>Method</th><th>Status</th><th>Date</th></tr>
                        </thead>
                        <tbody>
                            {payments.map((p) => (
                                <tr key={p.id}>
                                    <td>{p.course_title || p.course_id}</td>
                                    <td>Rs {p.amount}</td>
                                    <td>{String(p.payment_method).replace("_", " ")}</td>
                                    <td><span className={"pay-status " + statusColor(p.payment_status)}>{p.payment_status}</span></td>
                                    <td>{new Date(p.paid_at).toLocaleDateString()}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </main>
    );
}

export default Payments;