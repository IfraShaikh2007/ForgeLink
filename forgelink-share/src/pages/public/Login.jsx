
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Factory,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck
} from "lucide-react";

import { loginUser } from "../../api/authApi";
import "./Login.css";

function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await loginUser({ email, password });
      const { token, roles } = response.data;

      sessionStorage.setItem("token", token);
      sessionStorage.setItem("email", email);
      sessionStorage.setItem("roles", JSON.stringify(roles));

      if (roles.includes("ADMIN")) {
        navigate("/admin/dashboard");
      } else if (roles.includes("BUYER")) {
        navigate("/buyer/dashboard");
      } else if (roles.includes("MANUFACTURER")) {
        navigate("/manufacturer/dashboard");
      } else {
        setError("Your account does not have a valid role.");
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Invalid email or password. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">

      {/* TOP HEADER */}
      <header className="login-header">

        <Link to="/" className="login-brand-logo">
          <div className="login-logo-icon">
            <Factory size={23} />
          </div>
          <span>ForgeLink</span>
        </Link>

        <Link to="/" className="login-header-home">
          <ArrowRight size={16} className="login-home-arrow" />
          Back to Home
        </Link>

      </header>

      {/* LEFT BRAND SECTION */}
      <section className="login-brand-panel">

        <div className="login-brand-content">

          <span className="login-brand-label">
            CONNECTING INDUSTRIES
          </span>

          <h1>
            Stronger connections.
            <br />
            <span>Smarter manufacturing.</span>
          </h1>

          <p className="login-brand-description">
            Bringing buyers and manufacturers together
            to create reliable business partnerships and
            simplify manufacturing operations.
          </p>

          <div className="login-quote-card">
            <div className="login-quote-mark">“</div>

            <h2>
              Great businesses are built on
              strong partnerships.
            </h2>

            <p>
              Collaboration is the foundation of industrial growth.
            </p>
          </div>

          <div className="login-brand-points">

            <div>
              <ShieldCheck size={19} />
              <span>Trusted business connections</span>
            </div>

            <div>
              <Factory size={19} />
              <span>Smarter manufacturing collaboration</span>
            </div>

          </div>

        </div>

        <div className="login-brand-footer">
          © 2026 ForgeLink. All rights reserved.
        </div>

      </section>

      {/* RIGHT LOGIN SECTION */}
      <section className="login-form-panel">

        <div className="login-form-container">

          <div className="login-form-top">
            <span className="login-form-label">
              FORGELINK WORKSPACE
            </span>

            <h2>Welcome back</h2>

            <p>
              Sign in to access your business workspace.
            </p>
          </div>

          <div className="login-form-card">

            <div className="login-card-heading">
              <h3>Sign in to your account</h3>
              <p>Enter your registered credentials below.</p>
            </div>

            <form onSubmit={handleSubmit} className="login-form">

              <div className="login-field">
                <label htmlFor="login-email">Email address</label>

                <div className="login-input-wrapper">
                  <Mail size={18} />

                  <input
                    id="login-email"
                    type="email"
                    placeholder="Enter your email address"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    autoComplete="email"
                    required
                  />
                </div>
              </div>

              <div className="login-field">
                <label htmlFor="login-password">Password</label>

                <div className="login-input-wrapper">
                  <Lock size={18} />

                  <input
                    id="login-password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="current-password"
                    required
                  />

                  <button
                    type="button"
                    className="login-password-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              {error && (
                <div className="login-error">{error}</div>
              )}

              <button
                type="submit"
                className="login-submit"
                disabled={loading}
              >
                {loading ? "Signing in..." : "Sign in"}
                {!loading && <ArrowRight size={18} />}
              </button>

            </form>

            <div className="login-register">
              Don't have an account?
              <Link to="/register">Create an account</Link>
            </div>

          </div>

          <div className="login-security">
            <ShieldCheck size={17} />
            <span>Your business account is protected.</span>
          </div>

        </div>

      </section>

    </div>
  );
}

export default Login;
