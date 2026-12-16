import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api, { errorMessage } from "../api";
import { toast } from "../toast";

function Signup() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();

    if (!name.trim() || !email.trim() || !password) {
      setError("Please fill all fields");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }

    setError("");
    setBusy(true);
    try {
      await api.post("/signup", { name, email, password });
      toast.success("Account created! Log in to start shopping.");
      navigate("/login", { state: { email: email.trim() } });
    } catch (err) {
      setError(errorMessage(err, "Signup failed"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="page-container">
      <div className="form-box">
        <h1>Signup</h1>
        <form onSubmit={handleSubmit}>
          <label>Name</label>
          <input type="text" placeholder="Enter Name" value={name} onChange={(e) => { setName(e.target.value); setError(""); }} />

          <label>Email</label>
          <input type="email" placeholder="Enter Email" value={email} onChange={(e) => { setEmail(e.target.value); setError(""); }} />

          <label>Password</label>
          <input type="password" placeholder="At least 6 characters" value={password} onChange={(e) => { setPassword(e.target.value); setError(""); }} />

          {error && <p className="form-error" role="alert">{error}</p>}

          <button type="submit" disabled={busy}>{busy ? "Signing up..." : "Signup"}</button>
        </form>
        <p>Already have an account? <Link to="/login">Login</Link></p>
      </div>
    </div>
  );
}

export default Signup;
