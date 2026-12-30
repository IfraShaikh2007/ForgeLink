
import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  ShieldCheck,
  Network,
  TrendingUp
} from "lucide-react";

import { registerCompany } from "../../api/authApi";
import "./Register.css";

function Register() {
  const [roles, setRoles] = useState(["BUYER"]);

  const [formData, setFormData] = useState({
    businessName: "",
    contactPerson: "",
    email: "",
    phoneNumber: "",
    gstin: "",
    address: "",
    industryCategory: "",
    website: "",
    description: "",
    password: "",
    confirmPassword: ""
  });

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const toggleRole = (selectedRole) => {
    setRoles((previousRoles) =>
      previousRoles.includes(selectedRole)
        ? previousRoles.filter((role) => role !== selectedRole)
        : [...previousRoles, selectedRole]
    );
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData({
      ...formData,
      [name]: name === "gstin" ? value.toUpperCase() : value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (roles.length === 0) {
      setError("Please select at least one registration role.");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    const registrationData = {
      businessName: formData.businessName,
      contactPerson: formData.contactPerson,
      email: formData.email,
      phoneNumber: formData.phoneNumber,
      gstin: formData.gstin,
      address: formData.address,
      industryCategory: formData.industryCategory,
      website: formData.website,
      description: formData.description,
      password: formData.password,
      roles: roles
    };

    try {
      setLoading(true);

      const response = await registerCompany(registrationData);

      setSuccess(
        response.data?.message || "Company registered successfully!"
      );

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Registration failed. Please check your details and try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">

      {/* Header */}
      <header className="register-header">

        <Link to="/" className="register-header-logo">
          Forge<span>Link</span>
        </Link>

        <Link to="/" className="register-header-home">
          ← Back to Home
        </Link>

      </header>

      {/* Left Branding Section */}
      <div className="auth-brand">

        <div className="auth-brand-content">

          <span className="auth-brand-tag">
            THE B2B BUSINESS NETWORK
          </span>

          <h1>
            Build Business
            <br />
            Connections.
          </h1>

          <p>
            Join ForgeLink to connect buyers and manufacturers
            through one trusted B2B marketplace.
          </p>

          {/* Feature Highlights */}
          <div className="auth-brand-features">

            <div className="auth-brand-feature">

              <div className="auth-brand-feature-icon">
                <ShieldCheck size={21} />
              </div>

              <div>
                <h3>Trusted Business Network</h3>
                <span>
                  Register your business and build credibility.
                </span>
              </div>

            </div>

            <div className="auth-brand-feature">

              <div className="auth-brand-feature-icon">
                <Network size={21} />
              </div>

              <div>
                <h3>Connect & Collaborate</h3>
                <span>
                  Bring buyers and manufacturers together.
                </span>
              </div>

            </div>

            <div className="auth-brand-feature">

              <div className="auth-brand-feature-icon">
                <TrendingUp size={21} />
              </div>

              <div>
                <h3>Grow Your Business</h3>
                <span>
                  Discover opportunities and manage partnerships.
                </span>
              </div>

            </div>

          </div>

        </div>

        {/* Bottom Branding */}
        <div className="auth-brand-footer">
          <span>ForgeLink</span>
          <span>Connecting Businesses. Building Opportunities.</span>
        </div>

      </div>

      {/* Registration Form */}
      <div className="auth-form-container">

        <div className="auth-form">

          <h2>Create Your Account</h2>

          <p className="auth-subtitle">
            Register your business on ForgeLink.
          </p>

          <form onSubmit={handleSubmit}>

            {/* Role Selection */}
            <label>Register As</label>

            <div className="role-options">

              <button
                type="button"
                className={roles.includes("BUYER") ? "role-active" : ""}
                onClick={() => toggleRole("BUYER")}
              >
                Buyer
              </button>

              <button
                type="button"
                className={
                  roles.includes("MANUFACTURER") ? "role-active" : ""
                }
                onClick={() => toggleRole("MANUFACTURER")}
              >
                Manufacturer
              </button>

            </div>

            <small>
              Select one or both roles for your business.
            </small>

            {/* Business Details */}
            <label>Business Name</label>
            <input
              type="text"
              name="businessName"
              placeholder="Enter business name"
              value={formData.businessName}
              onChange={handleChange}
              required
            />

            <label>Contact Person</label>
            <input
              type="text"
              name="contactPerson"
              placeholder="Enter owner/contact person name"
              value={formData.contactPerson}
              onChange={handleChange}
              required
            />

            <label>Email Address</label>
            <input
              type="email"
              name="email"
              placeholder="Enter email address"
              value={formData.email}
              onChange={handleChange}
              required
            />

            <label>Phone Number</label>
            <input
              type="tel"
              name="phoneNumber"
              placeholder="Enter 10-digit mobile number"
              value={formData.phoneNumber}
              onChange={handleChange}
              pattern="[6-9][0-9]{9}"
              maxLength="10"
              required
            />

            <label>GSTIN</label>
            <input
              type="text"
              name="gstin"
              placeholder="Enter 15-character GSTIN"
              value={formData.gstin}
              onChange={handleChange}
              pattern="[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]"
              maxLength="15"
              required
            />

            <label>Business Address</label>
            <textarea
              name="address"
              placeholder="Enter complete business address"
              value={formData.address}
              onChange={handleChange}
              rows="4"
              required
            />

            <label>Industry Category</label>
            <input
              type="text"
              name="industryCategory"
              placeholder="e.g. Automotive, Electronics, Engineering"
              value={formData.industryCategory}
              onChange={handleChange}
              required
            />

            <label>Website (Optional)</label>
            <input
              type="url"
              name="website"
              placeholder="https://example.com"
              value={formData.website}
              onChange={handleChange}
            />

            <label>Business Description (Optional)</label>
            <textarea
              name="description"
              placeholder="Briefly describe your business"
              value={formData.description}
              onChange={handleChange}
              rows="5"
            />

            {/* Password Details */}
            <label>Password</label>
            <input
              type="password"
              name="password"
              placeholder="Create password"
              value={formData.password}
              onChange={handleChange}
              minLength="8"
              required
            />

            <label>Confirm Password</label>
            <input
              type="password"
              name="confirmPassword"
              placeholder="Confirm password"
              value={formData.confirmPassword}
              onChange={handleChange}
              minLength="8"
              required
            />

            {/* Messages */}
            {error && (
              <p className="auth-error">{error}</p>
            )}

            {success && (
              <p className="auth-success">{success}</p>
            )}

            {/* Submit */}
            <button
              type="submit"
              className="auth-submit"
              disabled={loading}
            >
              {loading ? "Registering..." : "Create Account"}
            </button>

          </form>

          <p className="auth-switch">
            Already have an account?{" "}
            <Link to="/login">Login</Link>
          </p>

        </div>

      </div>

    </div>
  );
}

export default Register;
