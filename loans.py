import random
from flask import Blueprint, request, jsonify
from models.database import get_db
from utils.auth_helpers import require_role

loans_bp = Blueprint("loans", __name__)

# POST /api/v1/loans/apply
@loans_bp.route("/apply", methods=["POST"])
def apply():
    token = request.headers.get("Authorization")
    user, err = require_role(token, "customer")
    if err:
        return jsonify({"error": err}), 403

    data           = request.get_json()
    amount         = data.get("amount")
    purpose        = data.get("purpose", "").strip()
    monthly_income = data.get("monthly_income")

    if not amount or not purpose or not monthly_income:
        return jsonify({"error": "All fields are required."}), 400

    if float(amount) <= 0 or float(monthly_income) <= 0:
        return jsonify({"error": "Amount and income must be positive."}), 400

    credit_score = random.randint(300, 850)

    conn = get_db()
    cursor = conn.execute(
        """INSERT INTO loan_applications
               (user_id, amount, purpose, monthly_income, credit_score, status)
           VALUES (?, ?, ?, ?, ?, 'pending')""",
        (user["id"], amount, purpose, monthly_income, credit_score)
    )
    conn.commit()
    app_id = cursor.lastrowid
    conn.close()

    return jsonify({
        "message":        "Application submitted successfully.",
        "application_id": app_id,
        "credit_score":   credit_score
    }), 201


# GET /api/v1/loans/my-applications
@loans_bp.route("/my-applications", methods=["GET"])
def my_applications():
    token = request.headers.get("Authorization")
    user, err = require_role(token, "customer")
    if err:
        return jsonify({"error": err}), 403

    conn = get_db()
    rows = conn.execute(
        "SELECT * FROM loan_applications WHERE user_id = ? ORDER BY created_at DESC",
        (user["id"],)
    ).fetchall()
    conn.close()

    return jsonify({"applications": [dict(r) for r in rows]}), 200


# GET /api/v1/loans/pending
@loans_bp.route("/pending", methods=["GET"])
def pending():
    token = request.headers.get("Authorization")
    user, err = require_role(token, "credit_officer")
    if err:
        return jsonify({"error": err}), 403

    conn = get_db()
    rows = conn.execute(
        """SELECT la.*, u.full_name AS applicant_name, u.email AS applicant_email
           FROM loan_applications la
           JOIN users u ON u.id = la.user_id
           WHERE la.status = 'pending'
           ORDER BY la.created_at ASC"""
    ).fetchall()
    conn.close()

    return jsonify({"applications": [dict(r) for r in rows]}), 200


# PUT /api/v1/loans/<id>/action
@loans_bp.route("/<int:app_id>/action", methods=["PUT"])
def action(app_id):
    token = request.headers.get("Authorization")
    officer, err = require_role(token, "credit_officer")
    if err:
        return jsonify({"error": err}), 403

    data     = request.get_json()
    act      = data.get("action", "").lower()
    comments = data.get("comments", "").strip()

    if act not in ("approved", "rejected"):
        return jsonify({"error": "action must be 'approved' or 'rejected'."}), 400

    if not comments:
        return jsonify({"error": "Comments are required."}), 400

    conn = get_db()
    app_row = conn.execute(
        "SELECT * FROM loan_applications WHERE id = ?", (app_id,)
    ).fetchone()

    if not app_row:
        conn.close()
        return jsonify({"error": "Application not found."}), 404

    conn.execute("UPDATE loan_applications SET status = ? WHERE id = ?", (act, app_id))
    conn.execute(
        "INSERT INTO audit_logs (application_id, officer_id, action, comments) VALUES (?, ?, ?, ?)",
        (app_id, officer["id"], act, comments)
    )
    conn.commit()
    conn.close()

    return jsonify({"message": f"Application {app_id} has been {act}."}), 200
