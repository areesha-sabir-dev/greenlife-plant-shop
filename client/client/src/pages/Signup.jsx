import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api, { errorMessage } from "../api";

function Signup() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();

    if (!name || !email || !password) {
      alert("Please fill all fields");
      return;
    }
    if (password.length < 6) {
      alert("Password must be at least 6 characters");
      return;
    }

    setBusy(true);
    try {
      const res = await api.post("/signup", { name, email, password });
      alert(res.data.message);
      navigate("/login");
    } catch (err) {
      alert(errorMessage(err, "Signup failed"));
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
          <input type="text" placeholder="Enter Name" value={name} onChange={(e) => setName(e.target.value)} />

          <label>Email</label>
          <input type="email" placeholder="Enter Email" value={email} onChange={(e) => setEmail(e.target.value)} />

          <label>Password</label>
          <input type="password" placeholder="At least 6 characters" value={password} onChange={(e) => setPassword(e.target.value)} />

          <button type="submit" disabled={busy}>{busy ? "Signing up..." : "Signup"}</button>
        </form>
        <p>Already have an account? <Link to="/login">Login</Link></p>
      </div>
    </div>
  );
}

export default Signup;
