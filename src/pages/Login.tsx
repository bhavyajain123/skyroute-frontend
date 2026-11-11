
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Mail, Lock, ArrowRight } from "lucide-react";
import { useAuth } from "../context/AuthContext";

import "./Auth.css";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  
  const [busy, setBusy] = useState(false);
  
  const { login } = useAuth();
  const nav = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
  
    setBusy(true);

    try {
      await login(email, password);
      nav("/profile");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to login"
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
          <div className="eyebrow light">
            YOUR NEXT CHAPTER STARTS HERE
          </div>
          <h1>
            Travel more.
            <br />
            <span>Worry less.</span>
          </h1>
          <p>Your smarter travel experience is just a sign-in away.</p>
        </div>
      </div>

      <form className="auth-form" onSubmit={handleSubmit}>
        <div className="eyebrow">WELCOME BACK</div>
        <h2>Good to see you.</h2>
        <p>Sign in to pick up where you left off.</p>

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
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Your password"
            />
          </div>
        </label>

        {error && <small className="error">{error}</small>}



     

        <button
          type="submit"
          className="button full"
          disabled={busy }
        >
          {busy ? "Signing in..." : "Sign in"}
          {!busy && <ArrowRight />}
        </button>

        <p className="auth-switch">
          New to SkyRoute? <Link to="/register">Create an account</Link>
        </p>

        <Link to="/" className="back">
          Back to home
        </Link>
      </form>
    </main>
  );
}
