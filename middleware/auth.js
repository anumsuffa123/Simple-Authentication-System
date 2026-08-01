/**
 * ============================================================
 *  AUTH MIDDLEWARE - JWT PROTECTION
 * ============================================================
 *
 *  This middleware protects API routes by verifying that the
 *  request contains a valid JWT token.
 *
 *  How it works:
 *    1. Read the "Authorization" header from the request
 *    2. Expected format: "Bearer <TOKEN>"
 *    3. Verify the token using jwt.verify()
 *    4. If valid  -> attach user info to req.user and continue
 *    5. If invalid -> return 401 Unauthorized
 *
 *  Usage:
 *     const { authenticateToken } = require("../middleware/auth");
 *     router.get("/profile", authenticateToken, handler);
 * ============================================================
 */

// ---- Import dependencies -------------------------------------
const jwt = require("jsonwebtoken");

// ---- JWT secret key -------------------------------------------
// In production, always set this via an environment variable!
// On Vercel, add JWT_SECRET to your Environment Variables.
const SECRET_KEY = process.env.JWT_SECRET || "mySuperSecretKey_ChangeMeInProduction";

/**
 * Middleware: authenticateToken
 * Verifies the Bearer token in the Authorization header.
 */
function authenticateToken(req, res, next) {
  // 1. Read the Authorization header, e.g. "Bearer abc.def.ghi"
  const authHeader = req.headers["authorization"];

  // 2. Extract the token part after "Bearer "
  //    If the header is missing, token will be undefined.
  const token = authHeader && authHeader.split(" ")[1];

  // 3. If there is no token, return 401
  if (!token) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  // 4. Verify the token
  jwt.verify(token, SECRET_KEY, (err, user) => {
    if (err) {
      // Token is invalid or expired
      return res.status(401).json({ error: "Unauthorized" });
    }

    // 5. Attach the decoded user payload to req.user
    //    so downstream handlers can use it (e.g. req.user.email)
    req.user = user;

    // 6. Continue to the next middleware or route handler
    next();
  });
}

// Export the middleware so routes can use it
module.exports = { authenticateToken, SECRET_KEY };

