# 💰 Fintrack — Personal Finance Tracker

A production-ready MERN stack personal finance tracker with JWT authentication, 
expense analytics, and interactive charts.

---

## Tech Stack

| Layer     | Technology                              |
|-----------|-----------------------------------------|
| Frontend  | React 18, Tailwind CSS 3, Recharts      |
| Backend   | Node.js, Express 4, ES Modules          |
| Database  | MongoDB (Mongoose ODM)                  |
| Auth      | JWT (jsonwebtoken) + bcryptjs (cost 12) |
| HTTP      | Axios with request/response interceptors|

---

## Project Structure

```
finance-tracker/
├── package.json              # Root: concurrently dev script
├── .gitignore
│
├── server/
│   ├── index.js              # Express app entry + graceful shutdown
│   ├── package.json
│   ├── .env.example          # ← copy to .env and fill values
│   ├── config/
│   │   └── db.js             # MongoDB connection with error recovery
│   ├── models/
│   │   ├── User.js           # Schema + bcrypt pre-save hook + comparePassword()
│   │   └── Transaction.js    # Schema + category validation + compound indexes
│   ├── middleware/
│   │   ├── auth.js           # JWT protect middleware + generateToken()
│   │   └── errorHandler.js   # Centralized error handler + 404
│   └── routes/
│       ├── auth.js           # POST /signup, POST /login, GET /me, PATCH /profile
│       └── transactions.js   # Full CRUD + GET /analytics/monthly aggregation
│
└── client/
    ├── package.json
    ├── tailwind.config.js
    ├── postcss.config.js
    └── src/
        ├── index.js           # React root with AuthProvider
        ├── index.css          # Tailwind + Google Fonts + design tokens
        ├── App.jsx            # Auth gate: Dashboard or AuthPage
        ├── context/
        │   └── AuthContext.jsx  # Login, logout, token persistence, /me verification
        ├── hooks/
        │   └── useTransactions.js  # useTransactions + useAnalytics data hooks
        ├── utils/
        │   ├── api.js           # Axios instance with JWT interceptor
        │   └── formatters.js    # formatCurrency, formatDate, CHART_COLORS
        └── components/
            ├── AuthPage.jsx         # Login/Signup with tab toggle
            ├── Dashboard.jsx        # Main layout: nav, stats, chart, table
            ├── StatCard.jsx         # Income / Expense / Balance cards
            ├── ExpensePieChart.jsx  # Recharts donut chart with custom tooltip
            ├── TransactionTable.jsx # Scrollable table with search + filter + delete
            └── AddTransactionForm.jsx # Controlled form, category auto-updates by type
```

---

## Quick Start

### Prerequisites
- Node.js 18+
- MongoDB running locally, or a MongoDB Atlas connection string

### 1. Clone & Install

```bash
git clone <your-repo-url>
cd finance-tracker

# Install all dependencies (root + server + client)
npm run install:all
```

### 2. Configure Environment

```bash
cd server
cp .env.example .env
```

Edit `server/.env`:

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/finance_tracker
JWT_SECRET=replace_with_a_long_random_secret_minimum_32_chars
JWT_EXPIRES_IN=7d
NODE_ENV=development
CLIENT_URL=http://localhost:3000
```

> **Security**: Generate a strong JWT_SECRET with:  
> `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`

### 3. Run in Development

From the project root:

```bash
npm run dev
```

This starts both servers concurrently:
- **Backend**: http://localhost:5000
- **Frontend**: http://localhost:3000 (proxied to backend via CRA proxy)

---

## API Reference

All protected routes require:  
`Authorization: Bearer <jwt_token>`

### Auth Endpoints

| Method | Path               | Auth | Description              |
|--------|--------------------|------|--------------------------|
| POST   | /api/auth/signup   | ✗    | Register new user        |
| POST   | /api/auth/login    | ✗    | Login, receive JWT       |
| GET    | /api/auth/me       | ✓    | Get current user profile |
| PATCH  | /api/auth/profile  | ✓    | Update currency/budget   |

**POST /api/auth/signup**
```json
{
  "username": "alice",
  "email": "alice@example.com",
  "password": "securepassword123",
  "currency": "USD",
  "monthlyBudget": 3000
}
```

**POST /api/auth/login**
```json
{ "email": "alice@example.com", "password": "securepassword123" }
```

Both return:
```json
{
  "success": true,
  "token": "<jwt>",
  "user": { "_id": "...", "username": "alice", "email": "...", "currency": "USD" }
}
```

### Transaction Endpoints

| Method | Path                               | Description                          |
|--------|------------------------------------|--------------------------------------|
| GET    | /api/transactions                  | List all (paginated, filterable)     |
| POST   | /api/transactions                  | Create new transaction               |
| GET    | /api/transactions/:id              | Get single transaction               |
| PUT    | /api/transactions/:id              | Update transaction                   |
| DELETE | /api/transactions/:id              | Delete transaction                   |
| GET    | /api/transactions/analytics/monthly | Monthly aggregation for charts      |
| GET    | /api/transactions/analytics/categories | Available categories by type    |

**POST /api/transactions**
```json
{
  "amount": 85.50,
  "description": "Groceries at Whole Foods",
  "type": "expense",
  "category": "Food & Dining",
  "date": "2024-06-15",
  "isRecurring": false
}
```

**GET /api/transactions/analytics/monthly?year=2024&month=6**
```json
{
  "success": true,
  "data": {
    "summary": { "income": 5000, "expense": 2340.50, "balance": 2659.50 },
    "expenseByCategory": [
      { "category": "Food & Dining", "total": 420.00, "count": 12 },
      { "category": "Transportation", "total": 180.00, "count": 4 }
    ],
    "dailyTrend": [...],
    "balance": 2659.50
  }
}
```

**GET /api/transactions query params:**
- `type` — `income` | `expense`
- `category` — filter by category name
- `startDate`, `endDate` — ISO date strings
- `page`, `limit` — pagination (default: page=1, limit=50)
- `sortBy`, `sortOrder` — field + `asc`|`desc`

---

## Security Measures

- **Password hashing**: bcryptjs with cost factor 12 (≈ 300ms/hash)
- **JWT**: Signed with HS256, configurable expiry, verified on every protected request
- **User enumeration prevention**: Login returns generic error on invalid email/password
- **Ownership enforcement**: All transaction queries filter by `user_id: req.user._id`
- **Body size limit**: 10kb max on JSON requests
- **Password field**: `select: false` in Mongoose — never returned in queries
- **Express fingerprint**: `app.disable('x-powered-by')`
- **Input validation**: Mongoose schema validators + enum guards
- **Token expiry handling**: Frontend interceptor auto-clears session on 401

---

## Transaction Categories

**Income**: Salary, Freelance, Investment, Gift, Refund, Other Income

**Expense**: Housing, Food & Dining, Transportation, Healthcare, Entertainment, Shopping,
Utilities, Education, Travel, Personal Care, Insurance, Savings, Other Expense

---

## Production Deployment Notes

1. Set `NODE_ENV=production` in your environment
2. Use a strong, random `JWT_SECRET` (48+ bytes)
3. Point `MONGO_URI` to your Atlas cluster (use connection string with auth)
4. Build the React app: `cd client && npm run build`
5. Serve `client/build` as static files from Express (or deploy separately to Vercel/Netlify)
6. Add rate limiting: `npm install express-rate-limit` on auth endpoints
7. Add Helmet.js for HTTP security headers: `npm install helmet`

---

## License

MIT
