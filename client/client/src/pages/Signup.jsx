import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api, { errorMessage } from "../api";
import { toast } from "../toast";
import PasswordInput from "../components/PasswordInput";
import { PASSWORD_RULES, isStrongEnough } from "../passwordRules";

function Signup() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();

    if (!name.trim() || !email.trim() || !password || !confirm) {
      setError("Please fill all fields");
      return;
    }
    if (!isStrongEnough(password)) {
      setError("Password must be at least 6 characters, with a letter and a number");
      return;
    }
    if (password !== confirm) {
      setError("Passwords do not match");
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

          <PasswordInput
            id="signup-password"
            label="Password"
            placeholder="Enter Password"
            autoComplete="new-password"
            aria-describedby="password-rules"
            value={password}
            onChange={(e) => { setPassword(e.target.value); setError(""); }}
          />
          <ul id="password-rules" className="password-rules">
            {PASSWORD_RULES.map((rule) => {
              const met = rule.test(password);
              return (
                <li key={rule.label} className={met ? "met" : ""}>
                  <span aria-hidden="true">{met ? "✓" : "○"}</span> {rule.label}
                </li>
              );
            })}
          </ul>

          <PasswordInput
            id="signup-confirm"
            label="Confirm Password"
            placeholder="Enter Password again"
            autoComplete="new-password"
            value={confirm}
            onChange={(e) => { setConfirm(e.target.value); setError(""); }}
          />
          {confirm && (
            <p className={`password-match${confirm === password ? " met" : ""}`}>
              {confirm === password ? "✓ Passwords match" : "Passwords do not match"}
            </p>
          )}

          {error && <p className="form-error" role="alert">{error}</p>}

          <button type="submit" disabled={busy}>{busy ? "Signing up..." : "Signup"}</button>
        </form>
        <p>Already have an account? <Link to="/login">Login</Link></p>
      </div>
    </div>
  );
}

export default Signup;
