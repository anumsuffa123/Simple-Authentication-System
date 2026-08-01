/**
 * ============================================================
 *  AUTH SYSTEM - SERVER ENTRY POINT
 *  Node.js + Express + JWT + bcrypt
 * ============================================================
 *
 *  This file:
 *    1. Creates and configures the Express app
 *    2. Serves the public frontend files
 *    3. Mounts the authentication routes
 *    4. Starts the server (or exports the app for Vercel)
 *
 *  Run locally with:
 *     npm install
 *     npm start
 *
 *  Then open: http://localhost:3000
 * ============================================================
 */

// ---- Import dependencies -------------------------------------
const express = require("express"); // Web framework for Node.js
const cors = require("cors"); // Allows cross-origin requests (useful on Vercel)
const path = require("path"); // Built-in module for working with file paths

// ---- Import custom modules ------------------------------------
const authRoutes = require("./routes/auth"); // Signup / login / profile routes
const { authenticateToken } = require("./middleware/auth"); // JWT middleware (reserved for future use)

// ---- Create the Express app -----------------------------------
const app = express();

// ---- Middleware ------------------------------------------------
// Allow cross-origin requests (helps when frontend is hosted separately)
app.use(cors());

// Parse incoming JSON request bodies (e.g. { "email": "...", "password": "..." })
app.use(express.json());

// Serve static files (HTML, CSS, JS) from the "public" folder
app.use(express.static(path.join(__dirname, "public")));

// ---- Routes ----------------------------------------------------
// Mount all authentication routes under /api
// e.g. POST /api/signup, POST /api/login, GET /api/profile
app.use("/api", authRoutes);

// ---- Root route (optional fallback) ----------------------------
// If someone hits "/" they get the index.html served by express.static.
// This is just a safety net that returns a friendly message for unknown API routes.
app.use("/api", (req, res) => {
  res.status(404).json({ error: "API route not found." });
});

// ---- Global error handler --------------------------------------
// Catches any unhandled error and returns a friendly JSON message.
app.use((err, req, res, next) => {
  console.error("Server error:", err.message);
  res.status(500).json({ error: "Something went wrong on the server." });
});

// ---- Start the server ------------------------------------------
// Only listen when running directly (node server.js).
// On Vercel, the app is exported and handled by the platform.
const PORT = process.env.PORT || 3000;

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`✅ Auth server running at http://localhost:${PORT}`);
  });
}

// Export the app so Vercel can use it as a serverless function.
module.exports = app;

