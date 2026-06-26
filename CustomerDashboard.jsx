import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getMyApplications } from "../utils/api";
import { useAuth } from "../utils/AuthContext";
import Navbar from "../components/Navbar";

function getBadgeClass(status) {
  if (status === "approved") return "badge badge-approved";
  if (status === "rejected") return "badge badge-rejected";
  return "badge badge-pending";
}

export default function CustomerDashboard() {
  const { auth } = useAuth();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading]           = useState(true);
  const [error,   setError]             = useState("");

  useEffect(() => {
    getMyApplications()
      .then(data => setApplications(data.applications))
      .catch(err  => setError(err.message))
      .finally(()  => setLoading(false));
  }, []);

  const total    = applications.length;
  const approved = applications.filter(a => a.status === "approved").length;
  const pending  = applications.filter(a => a.status === "pending").length;
  const rejected = applications.filter(a => a.status === "rejected").length;

  return (
    <div className="page-wrapper">
      <Navbar />
      <div className="main-content">

        {/* Header */}
        <div className="page-header">
          <h2>My Loan Applications</h2>
          <Link to="/dashboard/apply" className="btn btn-primary">+ Apply for New Loan</Link>
        </div>

        {/* Stats */}
        <div className="stats-row">
          <div className="stat-card">
            <div className="stat-value">{total}</div>
            <div className="stat-label">Total Applications</div>
          </div>
          <div className="stat-card">
            <div className="stat-value" style={{ color: "#d97706" }}>{pending}</div>
            <div className="stat-label">Pending Review</div>
          </div>
          <div className="stat-card">
            <div className="stat-value" style={{ color: "#16a34a" }}>{approved}</div>
            <div className="stat-label">Approved</div>
          </div>
          <div className="stat-card">
            <div className="stat-value" style={{ color: "#dc2626" }}>{rejected}</div>
            <div className="stat-label">Rejected</div>
          </div>
        </div>

        {/* Table */}
        <div className="card">
          <div className="card-title">Application History</div>

          {error   && <div className="alert alert-error">{error}</div>}
          {loading && <div className="loading">Loading your applications...</div>}

          {!loading && applications.length === 0 && (
            <div className="empty-state">
              <div style={{ fontSize: "2.5rem" }}>📋</div>
              <p>No applications yet. Click "Apply for New Loan" to get started.</p>
            </div>
          )}

          {!loading && applications.length > 0 && (
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Amount</th>
                    <th>Purpose</th>
                    <th>Monthly Income</th>
                    <th>Credit Score</th>
                    <th>Status</th>
                    <th>Date Applied</th>
                  </tr>
                </thead>
                <tbody>
                  {applications.map(app => (
                    <tr key={app.id}>
                      <td style={{ color: "#64748b" }}>{app.id}</td>
                      <td style={{ fontWeight: 600 }}>₹{Number(app.amount).toLocaleString()}</td>
                      <td>{app.purpose}</td>
                      <td>₹{Number(app.monthly_income).toLocaleString()}</td>
                      <td style={{ fontFamily: "monospace", fontWeight: 600 }}>{app.credit_score}</td>
                      <td><span className={getBadgeClass(app.status)}>{app.status}</span></td>
                      <td style={{ color: "#64748b" }}>{new Date(app.created_at).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
