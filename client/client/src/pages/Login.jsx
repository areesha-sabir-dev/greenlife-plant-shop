import { useState } from "react";
import { useNavigate, Link, Navigate, useLocation } from "react-router-dom";
import api, { saveSession, getToken, errorMessage } from "../api";
import PasswordInput from "../components/PasswordInput";

function Login() {
  const { state } = useLocation();
  const [email, setEmail] = useState(state?.email || "");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  if (getToken()) return <Navigate to="/home" replace />;

  async function handleSubmit(e) {
    e.preventDefault();

    if (!email.trim() || !password) {
      setError("Please fill all fields");
      return;
    }

    setError("");
    setBusy(true);
    try {
      const res = await api.post("/login", { email, password });
      saveSession(res.data.token, res.data.user);
      navigate("/home");
    } catch (err) {
      setError(errorMessage(err, "Login failed"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="page-container">
      <div className="form-box">
        <h1>Login</h1>
        <form onSubmit={handleSubmit}>
          <label>Email</label>
          <input type="email" placeholder="Enter Email" value={email} onChange={(e) => { setEmail(e.target.value); setError(""); }} />

          <PasswordInput
            id="login-password"
            label="Password"
            placeholder="Enter Password"
            autoComplete="current-password"
            value={password}
            autoFocus={Boolean(state?.email)}
            onChange={(e) => { setPassword(e.target.value); setError(""); }}
          />

          {error && <p className="form-error" role="alert">{error}</p>}

          <button type="submit" disabled={busy}>{busy ? "Logging in..." : "Login"}</button>
        </form>
        <p>Don’t have an account? <Link to="/signup">Signup</Link></p>
      </div>
    </div>
  );
}

export default Login;
