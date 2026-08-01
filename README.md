# 🔐 Auth System

A **beginner-friendly, full-stack authentication application** built with:

- **Backend:** Node.js + Express.js
- **Frontend:** HTML, CSS, Vanilla JavaScript (no frameworks)
- **Auth:** JWT (JSON Web Tokens) + bcrypt password hashing
- **Storage:** In-memory array (no database required)

The app implements a complete auth flow: **signup → login → JWT → protected dashboard → logout** — with client-side validation, loading states, and friendly error/success messages.

---

## ✨ Features

- ✅ **User Signup** with full name, email, password & confirm password
- ✅ **User Login** with email & password
- ✅ **JWT Authentication** (1-hour expiry)
- ✅ **Password Hashing** with bcrypt (never stored in plain text)
- ✅ **Protected Dashboard Page** (`GET /api/profile`)
- ✅ **Route Protection** — unauthenticated users are redirected to login
- ✅ **Logout** — clears the token and session
- ✅ **Client-side Validation** with inline error messages (no `alert()`)
- ✅ **Password Rules** — min 8 chars, 1 uppercase, 1 lowercase, 1 number
- ✅ **Loading States** — buttons disabled while requests are in flight
- ✅ **Success & Error Messages** that auto-hide after 3 seconds
- ✅ **Modern UI** — centered card, rounded corners, soft shadows, hover effects, responsive layout, loading spinner

---

## 🛠️ Technologies

| Layer      | Technology                        |
| ---------- | --------------------------------- |
| Backend    | Node.js, Express.js               |
| Auth       | JSON Web Token (JWT), bcrypt      |
| Frontend   | HTML5, CSS3, Vanilla JavaScript   |
| Storage    | In-memory array (no database)     |
| Deployment | Vercel-ready (serverless)         |

> ⚠️ **Note:** Users are stored in an in-memory array, so all data resets when the server restarts. This keeps the project simple and beginner-friendly. A real app would use a database like PostgreSQL or MySQL.

---

## 📁 Folder Structure

```
auth-system/
│
├── server.js                  # Express app, middleware, static files, server start
├── package.json               # Project metadata & dependencies
├── vercel.json                # Vercel serverless deployment config
├── README.md
│
├── middleware/
│   └── auth.js                # JWT verification middleware (protects routes)
│
├── routes/
│   └── auth.js                # /api/signup, /api/login, /api/profile
│
└── public/                    # Static frontend served by Express
    ├── index.html             # Home page
    ├── signup.html            # Signup form
    ├── login.html             # Login form
    ├── dashboard.html         # Protected dashboard
    ├── style.css              # Modern UI styles
    └── script.js              # All frontend logic (validation, fetch, auth)
```

---

## 🚀 Installation

### Prerequisites

- [Node.js](https://nodejs.org/) **v16 or higher**
- npm (comes with Node.js)

### 1. Clone / download the project

```bash
cd auth-system
```

### 2. Install dependencies

```bash
npm install
```

This installs:

- `express` — web framework
- `bcrypt` — password hashing
- `jsonwebtoken` — JWT creation & verification
- `cors` — cross-origin support

### 3. Start the server

```bash
npm start
```

### 4. Open the app

Visit 👉 **http://localhost:3000**

---

## 🔑 API Endpoints

| Method | Endpoint       | Auth Required | Description                         |
| ------ | -------------- | ------------- | ----------------------------------- |
| `POST` | `/api/signup`  | ❌ No         | Create a new user account           |
| `POST` | `/api/login`   | ❌ No         | Log in and receive a JWT token      |
| `GET`  | `/api/profile` | ✅ Yes        | Get the logged-in user's information |

### `POST /api/signup`

**Request body:**

```json
{
  "name": "John",
  "email": "john@gmail.com",
  "password": "Password123"
}
```

**Success response (201):**

```json
{
  "message": "Account created successfully.",
  "user": { "id": 1, "name": "John", "email": "john@gmail.com" }
}
```

**Errors:** `400` invalid/empty fields · `409` email already exists

---

### `POST /api/login`

**Request body:**

```json
{
  "email": "john@gmail.com",
  "password": "Password123"
}
```

**Success response (200):**

```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Errors:** `401` invalid email or password

---

### `GET /api/profile` (Protected)

**Request headers:**

```
Authorization: Bearer <JWT_TOKEN>
```

**Success response (200):**

```json
{
  "name": "John",
  "email": "john@gmail.com"
}
```

**Errors:** `401` missing/invalid/expired token → `{ "error": "Unauthorized" }`

---

## 🌐 How Authentication Works

1. **Signup:** The client sends name/email/password. The server hashes the password with **bcrypt** (`10` salt rounds) and stores it — **never in plain text**.
2. **Login:** The server looks up the user, compares the password with **`bcrypt.compare()`**, and if valid, signs a **JWT** with the user's `id` and `email` (expires in **1 hour**).
3. **Token storage:** The frontend stores the JWT in **`localStorage`**.
4. **Protected requests:** The frontend attaches the token as:
   ```
   Authorization: Bearer <JWT_TOKEN>
   ```
5. **Middleware:** The `authenticateToken` middleware verifies the token. If invalid/expired, it returns `401 Unauthorized`.
6. **Logout:** The frontend calls `localStorage.removeItem("token")` and redirects to login.

---

## 🧠 Security Notes

- Passwords are hashed with **bcrypt** (10 salt rounds) — never stored in plain text.
- JWT secrets should be set via the **`JWT_SECRET`** environment variable in production.
- Tokens expire after **1 hour** (`expiresIn: "1h"`).
- The client-side token is stored in `localStorage`. For higher-security apps, consider HTTP-only cookies.
- The in-memory store resets on restart — use a database for persistence.

---

## ☁️ Deploying to Vercel

This project is **Vercel-ready** — it exports the Express `app` from `server.js` and includes a `vercel.json` config.

### Option A: Deploy via Vercel CLI

```bash
# 1. Install the Vercel CLI
npm install -g vercel

# 2. Login to Vercel
vercel login

# 3. Deploy from the project folder
cd auth-system
vercel
```

### Option B: Deploy via GitHub + Vercel Dashboard

1. Push the project to a GitHub repository.
2. Go to [vercel.com](https://vercel.com) → **New Project**.
3. Import your repository.
4. Vercel will auto-detect the project (uses `vercel.json`).
5. Add an environment variable: **`JWT_SECRET`** = (a long random string).
6. Click **Deploy**.

After deployment, Vercel provides a URL like:
```
https://your-project.vercel.app
```

> ⚠️ **Note:** In-memory storage means user data resets between serverless function invocations. For a production app, add a database.

---

## 📄 Environment Variables

| Variable    | Description                          | Default                          |
| ----------- | ------------------------------------ | -------------------------------- |
| `PORT`      | Server port (local)                  | `3000`                           |
| `JWT_SECRET`| Secret used to sign JWT tokens       | `mySuperSecretKey_ChangeMeInProduction` |

---

## 🧪 Testing the Flow

1. Open **http://localhost:3000**
2. Click **Signup** → create an account (try wrong passwords to see validation)
3. You'll be redirected to **Login**
4. Log in → you receive a JWT and land on the **Dashboard**
5. Refresh the dashboard — you stay logged in (token persists)
6. Click **Logout** → token cleared, redirected to login
7. Try opening `dashboard.html` directly while logged out → redirected to login

---

## 📜 License

MIT

