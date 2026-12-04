// client/src/components/LoginForm.jsx
//
// Calls POST /api/auth/login (Lecture 6) for the first time from the
// client. Same accessible-field, single-status-value discipline as
// PostEditor (Section 6.3).
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { saveToken } from "../lib/auth";
const STATES = { IDLE: "idle", SUBMITTING: "submitting" };
export function LoginForm() {
  const [mode, setMode] = useState("login");
  const [status, setStatus] = useState(STATES.IDLE);
  const [email, setEmail] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState(null);
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    setStatus(STATES.SUBMITTING);
    setErrorMessage(null);
    const endpoint = mode === "register" ? "/api/auth/register" : "/api/auth/login";
    const payload =
      mode === "register" ? { email, displayName, password } : { email, password };
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!response.ok) {
        const { error } = await response.json();
        setErrorMessage(error?.message || "Authentication failed.");
        setStatus(STATES.IDLE);
        return;
      }
      const { accessToken } = await response.json();
      saveToken(accessToken);
      navigate("/");
    } catch {
      setErrorMessage("Something went wrong. Please try again.");
      setStatus(STATES.IDLE);
    }
  }

  return (
    <div className="space-y-4 text-left">
      <div className="flex gap-2 border-b border-gray-200 pb-2">
        <button
          type="button"
          onClick={() => {
            setMode("login");
            setErrorMessage(null);
          }}
          className={`px-3 py-1.5 text-sm font-medium rounded cursor-pointer ${
            mode === "login"
              ? "bg-indigo-600 text-white"
              : "text-gray-600 hover:bg-gray-100"
          }`}
        >
          Log In
        </button>
        <button
          type="button"
          onClick={() => {
            setMode("register");
            setErrorMessage(null);
          }}
          className={`px-3 py-1.5 text-sm font-medium rounded cursor-pointer ${
            mode === "register"
              ? "bg-indigo-600 text-white"
              : "text-gray-600 hover:bg-gray-100"
          }`}
        >
          Register
        </button>
      </div>
      <form className="space-y-4" onSubmit={handleSubmit}>
        <div>
          <label htmlFor="login-email" className="block text-sm font-medium text-gray-700">
            Email
          </label>
          <input
            id="login-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1 block w-full rounded border border-gray-300 px-3 py-2 text-gray-900 bg-white shadow-sm"
            aria-describedby={errorMessage ? "login-error" : undefined}
          />
        </div>
        {mode === "register" && (
          <div>
            <label htmlFor="register-name" className="block text-sm font-medium text-gray-700">
              Display Name
            </label>
            <input
              id="register-name"
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="mt-1 block w-full rounded border border-gray-300 px-3 py-2 text-gray-900 bg-white shadow-sm"
            />
          </div>
        )}
        <div>
          <label htmlFor="login-password" className="block text-sm font-medium text-gray-700">
            Password
          </label>
          <input
            id="login-password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-1 block w-full rounded border border-gray-300 px-3 py-2 text-gray-900 bg-white shadow-sm"
          />
        </div>
        {errorMessage && (
          <p id="login-error" role="alert" className="text-sm text-red-600">
            {errorMessage}
          </p>
        )}
        <button
          type="submit"
          disabled={status === STATES.SUBMITTING}
          className="rounded bg-indigo-600 px-4 py-2 text-white disabled:opacity-50 cursor-pointer"
        >
          {status === STATES.SUBMITTING
            ? mode === "register"
              ? "Registering…"
              : "Logging in…"
            : mode === "register"
              ? "Create Account"
              : "Log In"}
        </button>
      </form>
    </div>
  );
}
