import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { PieChart, Pie, Cell, Legend, Tooltip } from "recharts";
import { getPendingLoans } from "../utils/api";
import Navbar from "../components/Navbar";

const RISK_COLORS = { Safe: "#16a34a", Medium: "#d97706", "High Risk": "#dc2626" };

function getRiskBand(score) {
  if (score >= 700) return "Safe";
  if (score >= 550) return "Medium";
  return "High Risk";
}

function getRiskClass(score) {
  if (score >= 700) return "badge risk-safe";
  if (score >= 550) return "badge risk-medium";
  return "badge risk-high";
}

function buildChartData(applications) {
  const counts = { Safe: 0, Medium: 0, "High Risk": 0 };
  applications.forEach(app => counts[getRiskBand(app.credit_score)]++);
  return Object.entries(counts)
    .filter(([, v]) => v > 0)
    .map(([name, value]) => ({ name, value }));
}

export default function OfficerDashboard() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading]           = useState(true);
  const [error,   setError]             = useState("");

  useEffect(() => {
    getPendingLoans()
      .then(data => setApplications(data.applications))
      .catch(err  => setError(err.message))
      .finally(()  => setLoading(false));
  }, []);

  const chartData = buildChartData(applications);
  const safe      = applications.filter(a => a.credit_score >= 700).length;
  const medium    = applications.filter(a => a.credit_score >= 550 && a.credit_score < 700).length;
  const high      = applications.filter(a => a.credit_score < 550).length;

  return (
    <div className="page-wrapper">
      <Navbar />
      <div className="main-content">

        <div className="page-header">
          <h2>Pending Loan Queue</h2>
          <span style={{ color: "#64748b", fontSize: "0.875rem" }}>
            {applications.length} application{applications.length !== 1 ? "s" : ""} awaiting review
          </span>
        </div>

        {/* Stats */}
        <div className="stats-row">
          <div className="stat-card">
            <div className="stat-value">{applications.length}</div>
            <div className="stat-label">Total Pending</div>
          </div>
          <div className="stat-card">
            <div className="stat-value" style={{ color: "#16a34a" }}>{safe}</div>
            <div className="stat-label">Safe (700+)</div>
          </div>
          <div className="stat-card">
            <div className="stat-value" style={{ color: "#d97706" }}>{medium}</div>
            <div className="stat-label">Medium (550–699)</div>
          </div>
          <div className="stat-card">
            <div className="stat-value" style={{ color: "#dc2626" }}>{high}</div>
            <div className="stat-label">High Risk (&lt;550)</div>
          </div>
        </div>

        {/* Chart + Table row */}
        <div style={{ display: "grid", gridTemplateColumns: chartData.length > 0 ? "280px 1fr" : "1fr", gap: "1.5rem", alignItems: "start" }}>

          {chartData.length > 0 && (
            <div className="card">
              <div className="card-title">Risk Distribution</div>
              <PieChart width={230} height={230}>
                <Pie data={chartData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} label={({ name, value }) => `${value}`}>
                  {chartData.map(entry => (
                    <Cell key={entry.name} fill={RISK_COLORS[entry.name]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </div>
          )}

          <div className="card">
            <div className="card-title">Applications Pending Review</div>

            {error   && <div className="alert alert-error">{error}</div>}
            {loading && <div className="loading">Loading queue...</div>}

            {!loading && applications.length === 0 && (
              <div className="empty-state">
                <div style={{ fontSize: "2.5rem" }}>🎉</div>
                <p>All clear! No pending applications at this time.</p>
              </div>
            )}

            {!loading && applications.length > 0 && (
              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Applicant</th>
                      <th>Amount</th>
                      <th>Purpose</th>
                      <th>Credit Score</th>
                      <th>Risk</th>
                      <th>Date</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {applications.map(app => (
                      <tr key={app.id}>
                        <td style={{ color: "#64748b" }}>{app.id}</td>
                        <td>
                          <div style={{ fontWeight: 600 }}>{app.applicant_name}</div>
                          <div style={{ fontSize: "0.78rem", color: "#94a3b8" }}>{app.applicant_email}</div>
                        </td>
                        <td style={{ fontWeight: 600 }}>₹{Number(app.amount).toLocaleString()}</td>
                        <td>{app.purpose}</td>
                        <td style={{ fontFamily: "monospace", fontWeight: 700 }}>{app.credit_score}</td>
                        <td><span className={getRiskClass(app.credit_score)}>{getRiskBand(app.credit_score)}</span></td>
                        <td style={{ color: "#64748b" }}>{new Date(app.created_at).toLocaleDateString()}</td>
                        <td>
                          <Link
                            to={`/officer/review/${app.id}`}
                            state={{ application: app }}
                            className="btn btn-primary btn-sm"
                          >
                            Review →
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
