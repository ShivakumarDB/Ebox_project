# BankLite — Smart Loan Origination System

## Quick Start

### Backend (Flask)
```bash
cd backend
pip install -r requirements.txt
python app.py
# Runs on http://localhost:5000
# Database + seed users auto-created on first run
```

### Frontend (React)
```bash
cd frontend
npm install
npm start
# Runs on http://localhost:3000
```

---

## Test Login Credentials

| Role           | Email                      | Password    |
|----------------|----------------------------|-------------|
| Customer       | customer@banklite.com      | customer123 |
| Credit Officer | officer@banklite.com       | officer123  |

---

## Project Structure

```
banklite/
├── backend/
│   ├── app.py                        Flask entry point
│   ├── requirements.txt
│   ├── models/database.py            Schema + seed data
│   ├── routes/auth.py                POST /api/v1/auth/login
│   ├── routes/loans.py               All 4 loan endpoints
│   └── utils/auth_helpers.py         Token + role validation
│
└── frontend/src/
    ├── App.jsx                        All routes
    ├── index.css                      Global styles
    ├── utils/api.js                   All API calls
    ├── utils/AuthContext.jsx          Global auth state
    ├── routes/ProtectedRoute.jsx      Role-based guard
    ├── components/Navbar.jsx          Top navbar
    └── pages/
        ├── LoginPage.jsx
        ├── CustomerDashboard.jsx
        ├── LoanApplicationForm.jsx
        ├── OfficerDashboard.jsx
        ├── UnderwritingConsole.jsx
        └── NotFound.jsx
```

---

## API Reference

| Method | Endpoint                      | Role           | Description              |
|--------|-------------------------------|----------------|--------------------------|
| POST   | /api/v1/auth/login            | Public         | Login + get token        |
| POST   | /api/v1/loans/apply           | customer       | Submit loan application  |
| GET    | /api/v1/loans/my-applications | customer       | View own applications    |
| GET    | /api/v1/loans/pending         | credit_officer | View all pending loans   |
| PUT    | /api/v1/loans/:id/action      | credit_officer | Approve or reject a loan |

---

## Page Flow

```
/login
  ├── customer       →  /dashboard
  │     └── Apply   →  /dashboard/apply  →  /dashboard
  └── officer        →  /officer
        └── Review  →  /officer/review/:id  →  /officer
```
