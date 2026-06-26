import { useState } from "react";
import { useLocation, useNavigate, useParams, Link } from "react-router-dom";
import { decideLoan } from "../utils/api";
import Navbar from "../components/Navbar";

function ScoreDisplay({ score }) {
  let cls = "score-number ";
  let risk = "";
  let bg = "";

  if (score >= 700) { cls += "score-safe";   risk = "✅ Safe";      bg = "#f0fdf4"; }
  else if (score >= 550) { cls += "score-medium"; risk = "⚠️ Medium Risk"; bg = "#fffbeb"; }
  else              { cls += "score-high";   risk = "❌ High Risk";  bg = "#fef2f2"; }

  return (
    <div className="score-display" style={{ background: bg }}>
      <div className={cls}>{score}</div>
      <div>
        <div style={{ fontWeight: 600, fontSize: "1rem" }}>{risk}</div>
        <div style={{ fontSize: "0.8rem", color: "#64748b" }}>
          {score >= 700 ? "Low default probability. Favorable terms recommended."
           : score >= 550 ? "Moderate risk. Standard terms with conditions."
           : "High default probability. Requires strong justification."}
        </div>
      </div>
    </div>
  );
}

export default function UnderwritingConsole() {
  const { id }      = useParams();
  const location    = useLocation();
  const navigate    = useNavigate();
  const application = location.state?.application;

  const [comments, setComments] = useState("");
  const [error,    setError]    = useState("");
  const [loading,  setLoading]  = useState(false);
  const [done,     setDone]     = useState(null); // "approved" | "rejected"

  if (!application) {
    return (
      <div className="page-wrapper">
        <Navbar />
        <div className="main-content">
          <div className="card" style={{ maxWidth: 400, margin: "3rem auto", textAlign: "center" }}>
            <p>Application data not found.</p>
            <Link to="/officer" className="btn btn-primary" style={{ marginTop: "1rem" }}>← Back to Queue</Link>
          </div>
        </div>
      </div>
    );
  }

  async function handleDecision(action) {
    if (!comments.trim()) { setError("You must enter comments before making a decision."); return; }
    setLoading(true); setError("");
    try {
      await decideLoan(parseInt(id), action, comments);
      setDone(action);
      setTimeout(() => navigate("/officer"), 2500);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  if (done) {
    return (
      <div className="page-wrapper">
        <Navbar />
        <div className="main-content">
          <div className="card" style={{ maxWidth: 420, margin: "3rem auto", textAlign: "center" }}>
            <div style={{ fontSize: "3rem", marginBottom: "1rem" }}>{done === "approved" ? "✅" : "❌"}</div>
            <h2 style={{ color: "#1e3a5f", marginBottom: "0.5rem", textTransform: "capitalize" }}>
              Application {done}
            </h2>
            <p style={{ color: "#64748b" }}>Application #{id} has been {done}. Returning to queue...</p>
          </div>
        </div>
      </div>
    );
  }

  const dti = ((application.amount / 12) / application.monthly_income * 100).toFixed(1);

  return (
    <div className="page-wrapper">
      <Navbar />
      <div className="main-content">

        <div className="page-header">
          <h2>Underwriting Console — Application #{id}</h2>
          <Link to="/officer" className="btn btn-outline">← Back to Queue</Link>
        </div>

        {/* Credit Score */}
        <div className="card">
          <div className="card-title">Credit Risk Assessment</div>
          <ScoreDisplay score={application.credit_score} />
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "1rem" }}>
            <div style={{ textAlign: "center", padding: "0.75rem", background: "#f8fafc", borderRadius: "8px" }}>
              <div style={{ fontSize: "1.5rem", fontWeight: 700, fontFamily: "monospace", color: "#1e3a5f" }}>{application.credit_score}</div>
              <div style={{ fontSize: "0.75rem", color: "#64748b" }}>Credit Score</div>
            </div>
            <div style={{ textAlign: "center", padding: "0.75rem", background: "#f8fafc", borderRadius: "8px" }}>
              <div style={{ fontSize: "1.5rem", fontWeight: 700, fontFamily: "monospace", color: "#1e3a5f" }}>{dti}%</div>
              <div style={{ fontSize: "0.75rem", color: "#64748b" }}>Debt-to-Income</div>
            </div>
            <div style={{ textAlign: "center", padding: "0.75rem", background: "#f8fafc", borderRadius: "8px" }}>
              <div style={{ fontSize: "1.5rem", fontWeight: 700, fontFamily: "monospace", color: "#1e3a5f" }}>
                {(application.amount / application.monthly_income).toFixed(1)}x
              </div>
              <div style={{ fontSize: "0.75rem", color: "#64748b" }}>Loan-to-Income</div>
            </div>
          </div>
        </div>

        {/* Applicant Details */}
        <div className="card">
          <div className="card-title">Applicant Information</div>
          <div className="detail-grid">
            <div className="detail-item">
              <label>Full Name</label>
              <p>{application.applicant_name}</p>
            </div>
            <div className="detail-item">
              <label>Email</label>
              <p>{application.applicant_email}</p>
            </div>
            <div className="detail-item">
              <label>Loan Amount</label>
              <p>₹{Number(application.amount).toLocaleString()}</p>
            </div>
            <div className="detail-item">
              <label>Loan Purpose</label>
              <p>{application.purpose}</p>
            </div>
            <div className="detail-item">
              <label>Monthly Income</label>
              <p>₹{Number(application.monthly_income).toLocaleString()}</p>
            </div>
            <div className="detail-item">
              <label>Date Applied</label>
              <p>{new Date(application.created_at).toLocaleDateString("en-IN", { year: "numeric", month: "long", day: "numeric" })}</p>
            </div>
          </div>
        </div>

        {/* Decision */}
        <div className="card">
          <div className="card-title">Officer Decision</div>

          <div className="form-group">
            <label className="form-label">Underwriting Comments <span style={{ color: "#dc2626" }}>*</span></label>
            <textarea
              className="form-textarea"
              rows={4}
              value={comments}
              onChange={e => setComments(e.target.value)}
              placeholder="Provide your underwriting rationale, risk assessment, and any conditions attached to your decision..."
            />
            {!comments.trim() && (
              <p style={{ fontSize: "0.78rem", color: "#94a3b8", marginTop: "0.3rem" }}>
                Comments are required before approving or rejecting.
              </p>
            )}
          </div>

          {error && <div className="alert alert-error">{error}</div>}

          <div className="decision-row">
            <button
              className="btn btn-success"
              onClick={() => handleDecision("approved")}
              disabled={loading || !comments.trim()}
              style={{ flex: 1, justifyContent: "center", padding: "0.75rem" }}
            >
              ✓ Approve Application
            </button>
            <button
              className="btn btn-danger"
              onClick={() => handleDecision("rejected")}
              disabled={loading || !comments.trim()}
              style={{ flex: 1, justifyContent: "center", padding: "0.75rem" }}
            >
              ✗ Reject Application
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
