import { useState } from "react";
import { useNavigate, Link, Navigate } from "react-router-dom";
import api, { saveSession, getToken, errorMessage } from "../api";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  if (getToken()) return <Navigate to="/home" replace />;

  async function handleSubmit(e) {
    e.preventDefault();

    if (!email || !password) {
      alert("Please fill all fields");
      return;
    }

    setBusy(true);
    try {
      const res = await api.post("/login", { email, password });
      saveSession(res.data.token, res.data.user);
      navigate("/home");
    } catch (err) {
      alert(errorMessage(err, "Login failed"));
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
          <input type="email" placeholder="Enter Email" value={email} onChange={(e) => setEmail(e.target.value)} />

          <label>Password</label>
          <input type="password" placeholder="Enter Password" value={password} onChange={(e) => setPassword(e.target.value)} />

          <button type="submit" disabled={busy}>{busy ? "Logging in..." : "Login"}</button>
        </form>
        <p>Don’t have an account? <Link to="/signup">Signup</Link></p>
      </div>
    </div>
  );
}

export default Login;
