
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { UserRound, Mail, Lock } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import "./Auth.css";

export default function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const { register } = useAuth();
  const nav = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const nameParts = name.trim().split(/\s+/);
    const firstName = nameParts[0] || "";
    const lastName = nameParts.slice(1).join(" ");

    if (!lastName) {
      setError("Please enter your first and last name.");
      return;
    }

    setBusy(true);

    try {
  await register(firstName, lastName, email, password);

setError("");
alert("Account created! Please check your email and verify your account before logging in.");

nav("/login");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to create account",
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="auth-page">
      <div className="auth-art">
        <Link to="/" className="logo">
          ✈ skyroute<span>.ai</span>
        </Link>
        <div>
          <div className="eyebrow light">TRAVEL STARTS WITH A YES</div>
          <h1>
            Make room
            <br />
            for <span>more places.</span>
          </h1>
          <p>Build your travel profile and keep every journey close.</p>
        </div>
      </div>

      <form className="auth-form" onSubmit={handleSubmit}>
        <div className="eyebrow">CREATE YOUR ACCOUNT</div>
        <h2>Join SkyRoute.</h2>
        <p>A smarter way to find your next flight.</p>

        <label>
          Full name
          <div>
            <UserRound />
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your first and last name"
            />
          </div>
        </label>

        <label>
          Email address
          <div>
            <Mail />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
            />
          </div>
        </label>

        <label>
          Password
          <div>
            <Lock />
            <input
              type="password"
              minLength={6}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 6 characters"
            />
          </div>
        </label>

        {error && <small className="error">{error}</small>}

        <button className="button full" disabled={busy}>
          {busy ? "Creating account..." : "Create account"}
        </button>

        <p className="auth-switch">
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </form>
    </main>
  );
}
