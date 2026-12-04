// client/src/components/LoginForm.jsx
//
// Calls POST /api/auth/login (Lecture 6) for the first time from the
// client. Same accessible-field, single-status-value discipline as
// PostEditor (Section 6.3).
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { saveToken, saveUser } from "../lib/auth";

const STATES = { IDLE: "idle", EDITING: "editing", SUBMITTING: "submitting" };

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
        setStatus(STATES.EDITING);
        return;
      }
      const { accessToken, user } = await response.json();
      saveToken(accessToken);
      saveUser(user);
      navigate("/");
    } catch {
      setErrorMessage("Something went wrong. Please try again.");
      setStatus(STATES.EDITING);
    }
  }

  return (
    <div className="space-y-4 text-left">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">
        {mode === "register" ? "Create Account" : "Log In"}
      </h1>
      <form className="space-y-4" onSubmit={handleSubmit}>
        <div>
          <label htmlFor="login-email" className="block text-sm font-medium text-gray-700">
            Email
          </label>
          <input
            id="login-email"
            type="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setStatus(STATES.EDITING);
            }}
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
              onChange={(e) => {
                setDisplayName(e.target.value);
                setStatus(STATES.EDITING);
              }}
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
            onChange={(e) => {
              setPassword(e.target.value);
              setStatus(STATES.EDITING);
            }}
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
          className="w-full md:w-auto min-h-[44px] rounded bg-indigo-600 px-4 py-2 text-white disabled:opacity-50 cursor-pointer"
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
      <p className="text-sm text-gray-600 pt-2">
        {mode === "login" ? (
          <>
            Need an account?{" "}
            <button
              type="button"
              onClick={() => {
                setMode("register");
                setErrorMessage(null);
              }}
              className="text-indigo-600 underline font-medium cursor-pointer bg-transparent border-0 p-0"
            >
              Register instead
            </button>
          </>
        ) : (
          <>
            Already have an account?{" "}
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setErrorMessage(null);
              }}
              className="text-indigo-600 underline font-medium cursor-pointer bg-transparent border-0 p-0"
            >
              Sign in instead
            </button>
          </>
        )}
      </p>
    </div>
  );
}
