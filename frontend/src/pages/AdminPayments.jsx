import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import apiClient from "../services/apiClient";
import LogoutButton from "../components/LogoutButton";
import "./Payments.css";

function AdminPayments() {
    const [payments, setPayments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [actingId, setActingId] = useState(null);

    const load = async () => {
        setLoading(true);
        setError("");
        try {
            const res = await apiClient.get("/payments");
            setPayments(res.data.payments || []);
        } catch (err) {
            setError(err.response?.data?.message || "Unable to load payments.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { load(); }, []);

    const statusColor = (s) => {
        if (s === "Paid") return "pay-status-paid";
        if (s === "Failed" || s === "Cancelled") return "pay-status-failed";
        if (s === "Refunded") return "pay-status-refunded";
        return "pay-status-pending";
    };

    const setStatus = async (id, payment_status) => {
        setActingId(id);
        setError("");
        try {
            await apiClient.put(`/payments/${id}/status`, { payment_status });
            await load();
        } catch (err) {
            setError(err.response?.data?.message || "Unable to update payment status.");
        } finally {
            setActingId(null);
        }
    };

    const actionsFor = (p) => {
        if (p.payment_status === "Pending") {
            return (
                <>
                    <button className="pay-btn pay-btn-primary" disabled={actingId === p.id} onClick={() => setStatus(p.id, "Paid")}>Approve</button>
                    <button className="pay-btn pay-btn-ghost" disabled={actingId === p.id} onClick={() => setStatus(p.id, "Failed")}>Reject</button>
                </>
            );
        }
        if (p.payment_status === "Paid") {
            return (
                <button className="pay-btn pay-btn-ghost" disabled={actingId === p.id} onClick={() => setStatus(p.id, "Refunded")}>Refund</button>
            );
        }
        return <span className="pay-state" style={{ padding: 0, border: "none", background: "none" }}>—</span>;
    };

    return (
        <main className="pay-page">
            <header className="pay-header">
                <div>
                    <span className="eyebrow">ADMIN</span>
                    <h1>Payment Management</h1>
                    <p>Review and action submitted payment requests.</p>
                </div>
                <div className="pay-header-actions">
                    <Link to="/dashboard" className="pay-btn pay-btn-ghost">Back to Dashboard</Link>
                    <LogoutButton className="pay-btn pay-btn-ghost" />
                </div>
            </header>

            {error && <div className="pay-alert pay-alert-error">{error}</div>}

            {loading ? (
                <div className="pay-state">Loading payments...</div>
            ) : !payments.length ? (
                <div className="pay-state">No payment records yet.</div>
            ) : (
                <div className="pay-table-wrap">
                    <table className="pay-table">
                        <thead>
                            <tr>
                                <th>Student</th><th>Course</th><th>Amount</th><th>Method</th><th>Status</th><th>Date</th><th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {payments.map((p) => (
                                <tr key={p.id}>
                                    <td>{p.full_name || p.email || p.user_id}</td>
                                    <td>{p.course_title || p.course_id}</td>
                                    <td>Rs {p.amount}</td>
                                    <td>{String(p.payment_method).replace("_", " ")}</td>
                                    <td><span className={"pay-status " + statusColor(p.payment_status)}>{p.payment_status}</span></td>
                                    <td>{new Date(p.paid_at).toLocaleDateString()}</td>
                                    <td style={{ display: "flex", gap: "8px" }}>{actionsFor(p)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </main>
    );
}

export default AdminPayments;