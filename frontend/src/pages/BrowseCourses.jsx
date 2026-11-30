import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import apiClient from "../services/apiClient";
import "./BrowseCourses.css";

function BrowseCourses() {
    const [courses, setCourses] = useState([]);
    const [enrolledIds, setEnrolledIds] = useState(new Set());
    const [loading, setLoading] = useState(true);
    const [enrolling, setEnrolling] = useState(null);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    useEffect(() => {
        const load = async () => {
            try {
                const [coursesRes, enrollmentsRes] = await Promise.all([
                    apiClient.get("/courses"),
                    apiClient.get("/enrollments/my")
                ]);
                setCourses(coursesRes.data.courses || []);
                const ids = new Set((enrollmentsRes.data.enrollments || []).map((e) => String(e.course_id)));
                setEnrolledIds(ids);
            } catch (err) {
                setError("Unable to load courses.");
            } finally {
                setLoading(false);
            }
        };
        load();
    }, []);

    const enroll = async (courseId) => {
        setEnrolling(courseId);
        setError("");
        setSuccess("");
        try {
            await apiClient.post("/enrollments", { course_id: courseId });
            setEnrolledIds((prev) => new Set([...prev, String(courseId)]));
            setSuccess("Enrolled successfully!");
        } catch (err) {
            if (err.response?.data?.code === "ALREADY_ENROLLED") {
                setEnrolledIds((prev) => new Set([...prev, String(courseId)]));
            } else {
                setError(err.response?.data?.message || "Enrollment failed.");
            }
        } finally {
            setEnrolling(null);
        }
    };

    return (
        <main className="bc-page">
            <header className="bc-header">
                <div>
                    <span className="eyebrow">PMSD COURSES</span>
                    <h1>Browse Courses</h1>
                    <p>Explore available courses and enroll to start learning.</p>
                </div>
                <nav className="bc-nav">
                    <Link to="/dashboard" className="bc-btn bc-btn-ghost">Back to Dashboard</Link>
                    <Link to="/my-courses" className="bc-btn bc-btn-primary">My Courses</Link>
                </nav>
            </header>
            {error && <div className="bc-alert bc-alert-error">{error}</div>}
            {success && <div className="bc-alert bc-alert-success">{success}</div>}
            {loading ? (
                <div className="bc-state">Loading courses...</div>
            ) : !courses.length ? (
                <div className="bc-state">No courses available yet.</div>
            ) : (
                <div className="bc-grid">
                    {courses.map((course) => {
                        const enrolled = enrolledIds.has(String(course.id));
                        return (
                            <article className="bc-card" key={course.id}>
                                <div className="bc-card-top">
                                    <div className="bc-card-badges">
                                        <span className={"bc-badge bc-badge-" + (course.level || "beginner")}>{course.level || "Beginner"}</span>
                                        <span className="bc-badge bc-badge-price">{course.price > 0 ? "Rs " + course.price : "Free"}</span>
                                    </div>
                                    <h2>{course.title}</h2>
                                    <p className="bc-instructor">By {course.instructor}</p>
                                    {course.category && <p className="bc-category">{course.category}</p>}
                                    <p className="bc-desc">{course.description || "No description available."}</p>
                                </div>
                                <div className="bc-card-footer">
                                    {course.duration && <span className="bc-duration">{course.duration}</span>}
                                    {enrolled ? (
                                        <span className="bc-enrolled-badge">Enrolled</span>
                                    ) : (
                                        <button className="bc-btn bc-btn-enroll" onClick={() => enroll(course.id)} disabled={enrolling === course.id}>
                                            {enrolling === course.id ? "Enrolling..." : "Enroll now"}
                                        </button>
                                    )}
                                </div>
                            </article>
                        );
                    })}
                </div>
            )}
        </main>
    );
}

export default BrowseCourses;