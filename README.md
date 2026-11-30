# Rafi Finance — Complete Enterprise Finance & Loan Management System

A production-grade, full-stack Finance & Loan Management Web Application built with **React 19**, **TypeScript**, **Node.js**, **Express**, and **MongoDB**.

---

## 🚀 Live System Quick Start

### 1. Initial Admin Credentials
- **Portal URL**: [http://localhost:5173/login](http://localhost:5173/login)
- **Username**: `admin`
- **Password**: `admin@123`

---

## 🛠️ Technology Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 19, TypeScript, Vite, Tailwind CSS, Framer Motion, Lucide Icons, Recharts, React Router v7, Axios, jsPDF, XLSX |
| **Backend** | Node.js, Express.js, TypeScript, MongoDB, Mongoose, JWT Authentication, bcryptjs, Multer, Zod, Morgan, Helmet |
| **Database** | MongoDB (WiredTiger Storage Engine with persistent disk journal in `./data/db`) |

---

## 📋 Architecture & Features

### 1. Animated Finance Login Page
- Dark navy and deep blue gradient background with glassmorphism card.
- Floating golden rupee coins (₹) and money particles.
- **Main Animation**: Cute animated rabbit carrying a money bag and running across the login screen using Framer Motion.
- **Authentication State**: Animated running rabbit with money bag displaying *"Securing Your Finance Dashboard..."*.
- Seamless animated transition directly into the financial dashboard upon verified credentials.

### 2. Main Financial Dashboard
Displays 12 summary cards derived from actual MongoDB records:
1. **Total Capital Invested**: Initial equity + additional capital infusions.
2. **Total Loans Disbursed**: Total principal deployed in borrower loans.
3. **Total Principal Collected**: Capital recovered through loan payments.
4. **Total Interest Collected**: Realized operating interest income.
5. **Total Penalty Collected**: Realized late fee charges.
6. **Total Outstanding Principal**: Remaining principal balance in active loans.
7. **Total Outstanding Interest**: Projected uncollected interest across remaining installments.
8. **Total Outstanding Amount**: Principal + Interest + Penalties outstanding.
9. **Total Active Customers**: Verified active borrowers in system.
10. **Total Active Loans**: Active and approved credit facilities.
11. **Overdue Loans**: Loans with installments past grace periods.
12. **Total Net Profit**: Realized Interest Collected + Penalties Collected + Other Income - Operating Expenses.

**Interactive Recharts**:
- Monthly Collections Breakdown (Principal vs Interest vs Penalties).
- Monthly Disbursements cohort trend.
- Profit & Loss Overview (Gross Realized Revenue vs Operating Expenditures).
- Loan Portfolio Status distribution (Active, Completed, Overdue, Pending).
- Filterable by: **Today, This Week, This Month, Last Month, This Year, All Time, Custom Range**.

### 3. Customer Management
- Complete personal details, employment, monthly income, and addresses.
- Government KYC support: Aadhaar Number, PAN Card, Voter ID.
- **Sensitive Data Protection**: Aadhaar (`XXXX-XXXX-1234`) and PAN (`ABXXX56`) are masked in normal and list views.
- Secure document uploads for Aadhaar Front/Back, PAN, Photograph, Address Proof.
- Borrower profile view with full loan history and repayment records.

### 4. Guarantor Management
- Multi-guarantor support for every loan.
- Captures relationship with borrower, address, occupation, KYC references.
- Tracks all credit commitments and supported loans backed by each guarantor.

### 5. Loan Management & Calculation Engine
- Auto-generated Loan IDs (`LOAN-2611-0001`).
- Supports 3 distinct interest calculation models:
  - **Simple Interest**: $\text{Interest} = \frac{\text{Principal} \times \text{Annual Rate} \times \text{Duration in Years}}{100}$
  - **Flat Interest Rate**: Standard flat calculation across tenure.
  - **Reducing Balance (Amortized EMI)**: Standard periodic compounding amortization schedule.
- Repayment frequencies: **Monthly, Weekly, Daily**.
- Generates granular installment breakdown records in MongoDB with individual due dates, principal due, and interest due.
- Life-cycle status workflow: `PENDING_APPROVAL`, `APPROVED`, `ACTIVE`, `PARTIALLY_PAID`, `OVERDUE`, `COMPLETED`, `DEFAULTED`, `CANCELLED`.

### 6. Payment Collection & PDF Receipts
- Accepts borrower repayments with automatic waterfall allocation:
  1. Overdue penalties first
  2. Overdue/scheduled interest on oldest installment
  3. Scheduled principal on oldest installment
  4. Advance overpayments roll over to subsequent installments
- Optional manual allocation mode for admin adjustments.
- Automatically updates borrower balances and records `LOAN_COLLECTION` in the cash ledger.
- **Official Receipts**:
  - Modal with instant **Print** and **Download PDF** (`.pdf`) capability with company letterhead, breakdowns, and signature lines.
- Authorized payment reversal workflow with mandatory audit reason.

### 7. Late Payment & Penalty Management
- Automatic scanner identifying overdue installments past configured grace days.
- Supports **Per-Day Penalty**, **Fixed Late Fee**, and **Percentage-Based Penalty**.
- Displays total overdue amounts, pending penalties, and overdue customers.
- Authorized penalty waiver workflow with mandatory reason and permanent audit log.

### 8. Capital Management & Cash Flow Ledger
- Maintains real business cash balance:
  $$\text{Available Cash} = \text{Capital Introduced} + \text{Loan Collections} + \text{Other Income} - \text{Loan Disbursements} - \text{Expenses} - \text{Withdrawals}$$
- Detailed running cash ledger tracking every inflow and outflow.

### 9. Operating Expense Management
- Categories: Office Rent, Employee Salary, Transport, Electricity, Maintenance, Other Expenses.
- Expense ledger with receipt attachment support.
- Category-wise distribution chart and monthly totals.

### 10. Profit & Loss Statement
- Strict financial compliance:
  - Principal collections are capital recovery, NOT profit.
  - Loan disbursements are asset exchanges, NOT operating expenses.
  - Realized collected interest & fees minus operating expenses = Net Operating Profit.
- Filterable by timeframe with printable statement view.

### 11. Reports & Excel Export
Supports 13 distinct financial, customer and portfolio reports:
- Customer Report, Loan Master Report, Active Loans, Closed Loans, Outstanding Analysis, Overdue Defaults, Payment Collections, Interest Collections, Penalty Report, Capital Ledger, Expense Report, Profit & Loss Report, Guarantor Report.
- **One-click Excel Export (`.xlsx`)** generated server-side.
- Clean printable reports.

---

## 🏃 Running the Application

### Prerequisites
- Node.js (v18+)
- npm (v9+)

### Installation
```bash
# 1. Install Backend Dependencies
cd backend
npm install

# 2. Seed Initial Admin and Realistic Sample Data
npm run seed

# 3. Start Backend Server
npm start
# Server runs on http://localhost:5000

# 4. Install Frontend Dependencies
cd ../frontend
npm install

# 5. Start Frontend Dev Server
npm run dev
# Frontend runs on http://localhost:5173
```

---

## 🧪 Automated Testing

```bash
# Run Loan Calculation Mathematics Tests
cd backend
npx jest tests/loanCalculator.test.ts

# Run Live End-to-End API Integration Tests
npx jest tests/e2e-live.test.ts
```

---

## 🔐 Security Features
- Bcrypt password hashing (10 salt rounds).
- Stateless JWT authentication with expiration.
- Masked sensitive PII (Aadhaar & PAN).
- Helmet HTTP security headers & CORS policy.
- Role-based authorization middleware.
- Input validation via Zod schemas.
- Soft-deletion and reversal audit logging.
