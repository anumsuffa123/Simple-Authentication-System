

/* ============================================================
 *  CONSTANTS & GLOBAL REFERENCES
 * ============================================================ */

// API base URL - works locally and on Vercel (same origin)
const API_BASE = "/api";

// localStorage keys
const TOKEN_KEY = "token";

// Message auto-hide delay (milliseconds)
const MESSAGE_TIMEOUT = 3000;

// Reusable helper to grab an element by id
const $ = (id) => document.getElementById(id);

// Track the timeout so success messages can be cleared/reset
let messageTimer = null;

/* ============================================================
 *  MESSAGE HELPERS
 * ============================================================ */

/**
 * showMessage - displays a success or error banner.
 * @param {string} text - message text
 * @param {"success"|"error"} type - styling type
 */
function showMessage(text, type) {
  // Look for a #message container on the current page
  const messageEl = $("message");
  if (!messageEl) return; // Page has no message area

  // Set the content and styling
  messageEl.textContent = text;
  messageEl.className = `message ${type}`;
  messageEl.hidden = false;

  // Clear any previous timer, then auto-hide after 3 seconds
  clearTimeout(messageTimer);
  messageTimer = setTimeout(() => {
    messageEl.hidden = true;
  }, MESSAGE_TIMEOUT);
}

/** showSuccess - success banner (auto-hides after 3s). */
function showSuccess(text) {
  showMessage(text, "success");
}

/** showError - error banner (auto-hides after 3s). */
function showError(text) {
  showMessage(text, "error");
}

/* ============================================================
 *  LOADING STATE HELPERS
 * ============================================================ */

/**
 * showLoading - disables a button and shows a loading message.
 * @param {string} buttonId - id of the button element
 * @param {string} loadingText - text shown while loading
 * @param {string} originalText - text restored when loading ends
 */
function showLoading(buttonId, loadingText, originalText) {
  const btn = $(buttonId);
  if (!btn) return;

  btn.disabled = true;
  btn.dataset.originalText = btn.textContent || originalText;
  btn.textContent = loadingText;
}

/** hideLoading - re-enables the button and restores its text. */
function hideLoading(buttonId) {
  const btn = $(buttonId);
  if (!btn) return;

  btn.disabled = false;
  btn.textContent = btn.dataset.originalText || btn.textContent;
}

/* ============================================================
 *  VALIDATION HELPERS
 * ============================================================ */

/**
 * setFieldError - shows an error under an input field.
 * @param {string} inputId - input element id
 * @param {string} errorId - matching <small> error element id
 * @param {string} message - error text (empty string clears it)
 */
function setFieldError(inputId, errorId, message) {
  const input = $(inputId);
  const error = $(errorId);
  if (input) input.classList.toggle("invalid", Boolean(message));
  if (error) error.textContent = message;
}

/**
 * validateSignup - validates the signup form fields.
 * Password rules: min 8 chars, 1 uppercase, 1 lowercase, 1 number.
 * Returns true if valid, false otherwise.
 */
function validateSignup() {
  const name = $("name").value.trim();
  const email = $("email").value.trim();
  const password = $("password").value;
  const confirmPassword = $("confirmPassword").value;

  let isValid = true;

  // --- Name: required ---
  if (!name) {
    setFieldError("name", "nameError", "Name is required.");
    isValid = false;
  } else {
    setFieldError("name", "nameError", "");
  }

  // --- Email: required + valid format ---
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email) {
    setFieldError("email", "emailError", "Email is required.");
    isValid = false;
  } else if (!emailRegex.test(email)) {
    setFieldError("email", "emailError", "Please enter a valid email address.");
    isValid = false;
  } else {
    setFieldError("email", "emailError", "");
  }

  // --- Password: required + rules ---
  const hasUpper = /[A-Z]/.test(password);
  const hasLower = /[a-z]/.test(password);
  const hasNumber = /[0-9]/.test(password);

  if (!password) {
    setFieldError("password", "passwordError", "Password is required.");
    isValid = false;
  } else if (password.length < 8) {
    setFieldError(
      "password",
      "passwordError",
      "Password must be at least 8 characters."
    );
    isValid = false;
  } else if (!hasUpper || !hasLower || !hasNumber) {
    setFieldError(
      "password",
      "passwordError",
      "Password needs 1 uppercase, 1 lowercase and 1 number."
    );
    isValid = false;
  } else {
    setFieldError("password", "passwordError", "");
  }

  // --- Confirm password: required + must match ---
  if (!confirmPassword) {
    setFieldError(
      "confirmPassword",
      "confirmPasswordError",
      "Confirm password is required."
    );
    isValid = false;
  } else if (confirmPassword !== password) {
    setFieldError(
      "confirmPassword",
      "confirmPasswordError",
      "Passwords do not match."
    );
    isValid = false;
  } else {
    setFieldError("confirmPassword", "confirmPasswordError", "");
  }

  return isValid;
}

/**
 * validateLogin - validates the login form fields.
 * Returns true if valid, false otherwise.
 */
function validateLogin() {
  const email = $("email").value.trim();
  const password = $("password").value;

  let isValid = true;

  // --- Email: required ---
  if (!email) {
    setFieldError("email", "emailError", "Email is required.");
    isValid = false;
  } else {
    setFieldError("email", "emailError", "");
  }

  // --- Password: required ---
  if (!password) {
    setFieldError("password", "passwordError", "Password is required.");
    isValid = false;
  } else {
    setFieldError("password", "passwordError", "");
  }

  return isValid;
}

/* ============================================================
 *  TOKEN HELPERS
 * ============================================================ */

/** getToken - retrieves the JWT from localStorage. */
function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

/** setToken - securely stores the JWT in localStorage. */
function setToken(token) {
  localStorage.setItem(TOKEN_KEY, token);
}

/** clearToken - removes the JWT from localStorage. */
function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
}

/* ============================================================
 *  SIGNUP
 * ============================================================ */

/**
 * signup - validates the form, sends data to /api/signup,
 * shows a success message, then redirects to login.
 */
async function signup() {
  // 1. Validate the form first
  if (!validateSignup()) return;

  // 2. Collect form data
  const name = $("name").value.trim();
  const email = $("email").value.trim();
  const password = $("password").value;

  // 3. Show loading state on the button
  showLoading("signupBtn", "Creating account...");

  try {
    // 4. POST to the signup API
    const response = await fetch(`${API_BASE}/signup`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password }),
    });

    // 5. Parse the JSON response
    const data = await response.json();

    // 6. Handle errors from the server
    if (!response.ok) {
      throw new Error(data.error || "Signup failed. Please try again.");
    }

    // 7. Success! Show message then redirect to login
    showSuccess(data.message || "Account created successfully.");
    setTimeout(() => {
      window.location.href = "login.html";
    }, 1200);
  } catch (error) {
    // 8. Show the friendly error message
    showError(error.message || "Something went wrong. Please try again.");
  } finally {
    // 9. Always restore the button state
    hideLoading("signupBtn");
  }
}

/* ============================================================
 *  LOGIN
 * ============================================================ */

/**
 * login - validates the form, sends data to /api/login,
 * stores the JWT, shows a success message, then redirects
 * to the dashboard.
 */
async function login() {
  // 1. Validate the form first
  if (!validateLogin()) return;

  // 2. Collect form data
  const email = $("email").value.trim();
  const password = $("password").value;

  // 3. Show loading state on the button
  showLoading("loginBtn", "Logging in...");

  try {
    // 4. POST to the login API
    const response = await fetch(`${API_BASE}/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    // 5. Parse the JSON response
    const data = await response.json();

    // 6. Handle errors from the server
    if (!response.ok) {
      throw new Error(data.error || "Login failed. Please try again.");
    }

    // 7. Store the JWT token securely in localStorage
    setToken(data.token);

    // 8. Success! Show message then redirect to dashboard
    showSuccess("Login successful.");
    setTimeout(() => {
      window.location.href = "dashboard.html";
    }, 1200);
  } catch (error) {
    // 9. Show the friendly error message
    showError(error.message || "Something went wrong. Please try again.");
  } finally {
    // 10. Always restore the button state
    hideLoading("loginBtn");
  }
}

/* ============================================================
 *  PROFILE (PROTECTED API CALL)
 * ============================================================ */

/**
 * fetchProfile - calls GET /api/profile with the JWT attached
 * in the Authorization header, then displays the user's info.
 */
async function fetchProfile() {
  // 1. Show the loading box, hide profile content
  const loadingBox = $("profileLoading");
  const contentBox = $("profileContent");
  if (loadingBox) loadingBox.hidden = false;
  if (contentBox) contentBox.hidden = true;

  // 2. Get the token from localStorage
  const token = getToken();

  // 3. If there's no token, redirect to login
  if (!token) {
    showError("Please login to continue.");
    setTimeout(() => (window.location.href = "login.html"), 1500);
    return;
  }

  try {
    // 4. GET /api/profile with the Bearer token
    const response = await fetch(`${API_BASE}/profile`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`, // Attach JWT
        "Content-Type": "application/json",
      },
    });

    const data = await response.json();

    // 5. If unauthorized (401), clear token and redirect to login
    if (response.status === 401) {
      clearToken(); // Token invalid or expired
      showError("Session expired. Please login again.");
      setTimeout(() => (window.location.href = "login.html"), 1500);
      return;
    }

    // 6. Handle other errors
    if (!response.ok) {
      throw new Error(data.error || "Failed to load profile.");
    }

    // 7. Display the user's info on the dashboard
    $("userName").textContent = data.name;
    $("profileName").textContent = data.name;
    $("profileEmail").textContent = data.email;

    // 8. Hide loading, show profile content
    if (loadingBox) loadingBox.hidden = true;
    if (contentBox) contentBox.hidden = false;
  } catch (error) {
    // 9. Show a friendly error
    showError(error.message || "Failed to load profile.");
    if (loadingBox) loadingBox.hidden = true;
  }
}

/* ============================================================
 *  ROUTE PROTECTION
 * ============================================================ */

/**
 * checkAuth - protects the dashboard page.
 * If there's no token in localStorage, redirect to login.
 * Otherwise, fetch the profile to confirm the token is valid.
 */
function checkAuth() {
  const token = getToken();

  if (!token) {
    // No token -> not authenticated -> redirect to login
    window.location.href = "login.html";
    return;
  }

  // Token exists -> verify it by fetching the profile
  fetchProfile();
}

/* ============================================================
 *  LOGOUT
 * ============================================================ */

/**
 * logout - clears the token and session, then redirects
 * to the login page.
 */
function logout() {
  // 1. Remove the JWT from localStorage
  clearToken();

  // 2. Redirect to login
  window.location.href = "login.html";
}

/* ============================================================
 *  EVENT LISTENERS (wire up the UI)
 * ============================================================ */

// ---- Document ready: attach listeners based on the page ----
document.addEventListener("DOMContentLoaded", () => {
  // --- Signup page ---
  const signupForm = $("signupForm");
  if (signupForm) {
    // Real-time validation as the user types (blur)
    ["name", "email", "password", "confirmPassword"].forEach((id) => {
      const el = $(id);
      if (el) {
        el.addEventListener("blur", () => {
          // Only validate if the form was submitted once (has a submitted flag)
          if (signupForm.dataset.submitted === "true") {
            validateSignup();
          }
        });
      }
    });

    // Form submit handler
    signupForm.addEventListener("submit", (event) => {
      event.preventDefault(); // Prevent page reload
      signupForm.dataset.submitted = "true"; // Enable blur validation
      signup();
    });
  }

  // --- Login page ---
  const loginForm = $("loginForm");
  if (loginForm) {
    ["email", "password"].forEach((id) => {
      const el = $(id);
      if (el) {
        el.addEventListener("blur", () => {
          if (loginForm.dataset.submitted === "true") {
            validateLogin();
          }
        });
      }
    });

    loginForm.addEventListener("submit", (event) => {
      event.preventDefault();
      loginForm.dataset.submitted = "true";
      login();
    });
  }

  // --- Dashboard page ---
  const logoutBtn = $("logoutBtn");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", logout);
  }

  // --- Route protection: dashboard must have a valid token ---
  if ($("profileContent") || $("profileLoading")) {
    checkAuth();
  }
});

