/**
 * ============================================================
 *  AUTH ROUTES - SIGNUP / LOGIN / PROFILE
 * ============================================================
 *
 *  Endpoints:
 *    POST /api/signup  -> Create a new user account
 *    POST /api/login   -> Authenticate and return a JWT
 *    GET  /api/profile -> Return the logged-in user's info (protected)
 *
 *  Storage:
 *    Users are stored in an in-memory array. No database required.
 *    Passwords are hashed with bcrypt - NEVER stored in plain text.
 * ============================================================
 */

// ---- Import dependencies -------------------------------------
const express = require("express");
const bcrypt = require("bcrypt"); // Hashes and compares passwords
const jwt = require("jsonwebtoken"); // Creates and verifies tokens
const { authenticateToken, SECRET_KEY } = require("../middleware/auth");

// Create a router instance
const router = express.Router();

// ---- In-memory user storage -----------------------------------
// NOTE: Data resets when the server restarts. This is intentional -
// a real app would use a database.
let users = [];
let nextId = 1; // Simple auto-incrementing ID counter

// ---- Helper: find a user by email ------------------------------
function findUserByEmail(email) {
  return users.find((user) => user.email === email);
}

// ============================================================
//  POST /api/signup
//  Body: { "name": "John", "email": "john@gmail.com", "password": "Password123" }
// ============================================================
router.post("/signup", async (req, res) => {
  try {
    // 1. Destructure the request body
    const { name, email, password } = req.body;

    // 2. Validate required fields
    if (!name || !email || !password) {
      return res.status(400).json({ error: "All fields are required." });
    }

    // 3. Basic email format check
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ error: "Please enter a valid email address." });
    }

    // 4. Check for duplicate email
    if (findUserByEmail(email)) {
      return res.status(409).json({ error: "Email already exists." });
    }

    // 5. Hash the password using bcrypt (10 salt rounds)
    //    Salt rounds make brute-force attacks much slower.
    const hashedPassword = await bcrypt.hash(password, 10);

    // 6. Create the user object with the hashed password
    const newUser = {
      id: nextId++,
      name,
      email,
      password: hashedPassword, // Hashed - never plain text!
    };

    // 7. Save the user to the in-memory array
    users.push(newUser);

    // 8. Return success (never return the password hash!)
    res.status(201).json({
      message: "Account created successfully.",
      user: { id: newUser.id, name: newUser.name, email: newUser.email },
    });
  } catch (error) {
    console.error("Signup error:", error.message);
    res.status(500).json({ error: "Something went wrong during signup." });
  }
});

// ============================================================
//  POST /api/login
//  Body: { "email": "john@gmail.com", "password": "Password123" }
//  Returns: { "token": "JWT_TOKEN" }
// ============================================================
router.post("/login", async (req, res) => {
  try {
    // 1. Destructure the request body
    const { email, password } = req.body;

    // 2. Validate required fields
    if (!email || !password) {
      return res.status(400).json({ error: "All fields are required." });
    }

    // 3. Find the user by email
    const user = findUserByEmail(email);

    // 4. If the user doesn't exist, return a generic error
    //    (generic message avoids revealing which field was wrong)
    if (!user) {
      return res.status(401).json({ error: "Invalid email or password." });
    }

    // 5. Compare the plain-text password with the stored hash
    const isMatch = await bcrypt.compare(password, user.password);

    // 6. If the password doesn't match, return the same generic error
    if (!isMatch) {
      return res.status(401).json({ error: "Invalid email or password." });
    }

    // 7. Generate a JWT token
    //    Payload: user id and email (never put passwords in tokens!)
    //    Expiry:  1 hour
    const token = jwt.sign(
      { id: user.id, email: user.email },
      SECRET_KEY,
      { expiresIn: "1h" }
    );

    // 8. Return the token to the client
    res.json({ token });
  } catch (error) {
    console.error("Login error:", error.message);
    res.status(500).json({ error: "Something went wrong during login." });
  }
});

// ============================================================
//  GET /api/profile  (PROTECTED ROUTE)
//  Header: Authorization: Bearer <TOKEN>
//  Returns: { "name": "John", "email": "john@gmail.com" }
// ============================================================
router.get("/profile", authenticateToken, (req, res) => {
  // req.user is set by the middleware after verifying the token
  const { id } = req.user;

  // Look up the current user from the in-memory store
  const user = users.find((u) => u.id === id);

  // If the user no longer exists (shouldn't happen), return 401
  if (!user) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  // Return the user's public info (never the password hash)
  res.json({ name: user.name, email: user.email });
});

// Export the router
module.exports = router;

