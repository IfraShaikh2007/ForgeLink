
import React, { useEffect, useState } from "react";

import {
  Building2,
  User,
  Phone,
  Mail,
  MapPin,
  Globe,
  BriefcaseBusiness,
  FileText,
  Edit3,
  Save,
  X,
  RefreshCw,
  Star,
  CheckCircle,
  AlertCircle
} from "lucide-react";

import apiClient from "../../api/apiClient";
import "./CompanyProfile.css";

function CompanyProfile() {

  const [profile, setProfile] = useState(null);

  const [formData, setFormData] = useState({
    businessName: "",
    contactPerson: "",
    phoneNumber: "",
    address: "",
    industryCategory: "",
    website: "",
    description: ""
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    fetchProfile();
  }, []);

  // Fetch company profile
  const fetchProfile = async () => {

    try {
      setLoading(true);
      setError("");

      const response = await apiClient.get("/business/profile");

      setProfile(response.data);

      setFormData({
        businessName: response.data.businessName || "",
        contactPerson: response.data.contactPerson || "",
        phoneNumber: response.data.phoneNumber || "",
        address: response.data.address || "",
        industryCategory: response.data.industryCategory || "",
        website: response.data.website || "",
        description: response.data.description || ""
      });

    } catch (err) {

      console.error("Failed to fetch company profile:", err);

      setError(
        err.response?.data?.message ||
        (typeof err.response?.data === "string"
          ? err.response.data
          : "Unable to load company profile. Please try again.")
      );

    } finally {
      setLoading(false);
    }
  };

  // Handle input changes
  const handleChange = (e) => {

    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  // Start editing
  const handleEdit = () => {

    setSuccess("");
    setError("");

    setFormData({
      businessName: profile.businessName || "",
      contactPerson: profile.contactPerson || "",
      phoneNumber: profile.phoneNumber || "",
      address: profile.address || "",
      industryCategory: profile.industryCategory || "",
      website: profile.website || "",
      description: profile.description || ""
    });

    setEditing(true);
  };

  // Cancel editing
  const handleCancel = () => {

    setFormData({
      businessName: profile.businessName || "",
      contactPerson: profile.contactPerson || "",
      phoneNumber: profile.phoneNumber || "",
      address: profile.address || "",
      industryCategory: profile.industryCategory || "",
      website: profile.website || "",
      description: profile.description || ""
    });

    setEditing(false);
    setError("");
    setSuccess("");
  };

  // Save updated profile
  const handleSave = async (e) => {

    e.preventDefault();

    try {

      setSaving(true);
      setError("");
      setSuccess("");

      const response = await apiClient.put(
        "/business/profile",
        formData
      );

      setProfile(response.data);

      setFormData({
        businessName: response.data.businessName || "",
        contactPerson: response.data.contactPerson || "",
        phoneNumber: response.data.phoneNumber || "",
        address: response.data.address || "",
        industryCategory: response.data.industryCategory || "",
        website: response.data.website || "",
        description: response.data.description || ""
      });

      setEditing(false);

      setSuccess("Company profile updated successfully.");

    } catch (err) {

      console.error("Failed to update company profile:", err);

      setError(
        err.response?.data?.message ||
        (typeof err.response?.data === "string"
          ? err.response.data
          : "Unable to update company profile. Please try again.")
      );

    } finally {
      setSaving(false);
    }
  };

  // Loading state
  if (loading) {

    return (
      <div className="company-profile-loading">

        <RefreshCw
          className="company-profile-spinner"
          size={24}
        />

        <p>Loading company profile...</p>

      </div>
    );
  }

  // Error state
  if (!profile && error) {

    return (
      <div className="company-profile-page">

        <div className="company-profile-message error">

          <AlertCircle size={20} />

          <span>{error}</span>

        </div>

        <button
          className="company-profile-retry"
          onClick={fetchProfile}
        >

          <RefreshCw size={16} />

          Try Again

        </button>

      </div>
    );
  }

  if (!profile) {
    return null;
  }

  // Generate company initials
  const initials = profile.businessName
    ? profile.businessName
        .split(" ")
        .filter(Boolean)
        .slice(0, 2)
        .map((word) => word[0])
        .join("")
        .toUpperCase()
    : "CO";

  // Reusable input field
  const renderInput = (label, name, Icon, options = {}) => (

    <div className="company-profile-field">

      <label htmlFor={name}>
        {label}
      </label>

      <div className="company-profile-input-wrapper">

        <Icon size={17} />

        {options.textarea ? (

          <textarea
            id={name}
            name={name}
            value={formData[name]}
            onChange={handleChange}
            placeholder={
              options.placeholder ||
              `Enter ${label.toLowerCase()}`
            }
            rows={options.rows || 4}
            required={options.required}
          />

        ) : (

          <input
            id={name}
            type={options.type || "text"}
            name={name}
            value={formData[name]}
            onChange={handleChange}
            placeholder={
              options.placeholder ||
              `Enter ${label.toLowerCase()}`
            }
            required={options.required}
          />

        )}

      </div>

    </div>
  );

  // Reusable display field
  const renderDisplay = (label, value, Icon) => (

    <div className="company-profile-detail">

      <div className="company-profile-detail-icon">

        <Icon size={18} />

      </div>

      <div>

        <span>{label}</span>

        <p>{value || "Not provided"}</p>

      </div>

    </div>
  );

  return (

    <div className="company-profile-page">

      {/* Page Header */}

      <div className="company-profile-header">

        <div>

          <h1>Company Profile</h1>

          <p>
            Manage your business information and company identity on ForgeLink.
          </p>

        </div>

        {!editing && (

          <button
            className="company-profile-edit-btn"
            onClick={handleEdit}
          >

            <Edit3 size={17} />

            Edit Profile

          </button>

        )}

      </div>

      {/* Success and Error Messages */}

      {error && (

        <div className="company-profile-message error">

          <AlertCircle size={19} />

          <span>{error}</span>

        </div>

      )}

      {success && (

        <div className="company-profile-message success">

          <CheckCircle size={19} />

          <span>{success}</span>

        </div>

      )}

      {/* Profile Card */}

      <div className="company-profile-card">

        {/* Company Banner */}

        <div className="company-profile-banner">

          <div className="company-profile-avatar">

            {initials}

          </div>

          <div className="company-profile-company-heading">

            <h2>{profile.businessName}</h2>

            <p>
              {profile.industryCategory || "Industry not specified"}
            </p>

          </div>

          <div className="company-profile-reputation">

            <Star size={17} />

            <div>

              <strong>
                {Number(profile.reputationScore || 0).toFixed(1)}
              </strong>

              <span>Reputation Score</span>

            </div>

          </div>

        </div>

        <form onSubmit={handleSave}>

          <div className="company-profile-content">

            {/* Business Information */}

            <div className="company-profile-section-heading">

              <Building2 size={19} />

              <h3>Business Information</h3>

            </div>

            {editing ? (

              <div className="company-profile-form-grid">

                {renderInput(
                  "Company Name",
                  "businessName",
                  Building2,
                  { required: true }
                )}

                {renderInput(
                  "Industry Category",
                  "industryCategory",
                  BriefcaseBusiness
                )}

                {renderDisplay(
                  "GSTIN",
                  profile.gstin,
                  FileText
                )}

              </div>

            ) : (

              <div className="company-profile-details-grid">

                {renderDisplay(
                  "Company Name",
                  profile.businessName,
                  Building2
                )}

                {renderDisplay(
                  "Industry Category",
                  profile.industryCategory,
                  BriefcaseBusiness
                )}

                {renderDisplay(
                  "GSTIN",
                  profile.gstin,
                  FileText
                )}

              </div>

            )}

            <div className="company-profile-divider" />

            {/* Contact Information */}

            <div className="company-profile-section-heading">

              <User size={19} />

              <h3>Contact Information</h3>

            </div>

            {editing ? (

              <div className="company-profile-form-grid">

                {renderInput(
                  "Contact Person",
                  "contactPerson",
                  User,
                  { required: true }
                )}

                {renderInput(
                  "Phone Number",
                  "phoneNumber",
                  Phone,
                  {
                    required: true,
                    type: "tel"
                  }
                )}

                {renderDisplay(
                  "Email Address",
                  profile.email,
                  Mail
                )}

                {renderInput(
                  "Business Address",
                  "address",
                  MapPin,
                  {
                    textarea: true,
                    rows: 3
                  }
                )}

                {renderInput(
                  "Company Website",
                  "website",
                  Globe
                )}

              </div>

            ) : (

              <div className="company-profile-details-grid">

                {renderDisplay(
                  "Contact Person",
                  profile.contactPerson,
                  User
                )}

                {renderDisplay(
                  "Phone Number",
                  profile.phoneNumber,
                  Phone
                )}

                {renderDisplay(
                  "Email Address",
                  profile.email,
                  Mail
                )}

                {renderDisplay(
                  "Business Address",
                  profile.address,
                  MapPin
                )}

                {renderDisplay(
                  "Company Website",
                  profile.website,
                  Globe
                )}

              </div>

            )}

            <div className="company-profile-divider" />

            {/* About Company */}

            <div className="company-profile-section-heading">

              <FileText size={19} />

              <h3>About Company</h3>

            </div>

            {editing ? (

              <div className="company-profile-field">

                <label htmlFor="description">
                  Company Description
                </label>

                <textarea
                  id="description"
                  name="description"
                  className="company-profile-description-input"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Describe your company's business, services and capabilities..."
                  rows={5}
                />

              </div>

            ) : (

              <p className="company-profile-description">

                {profile.description ||
                  "No company description provided yet."}

              </p>

            )}

          </div>

          {/* Edit Actions */}

          {editing && (

            <div className="company-profile-form-actions">

              <button
                type="button"
                className="company-profile-cancel-btn"
                onClick={handleCancel}
                disabled={saving}
              >

                <X size={17} />

                Cancel

              </button>

              <button
                type="submit"
                className="company-profile-save-btn"
                disabled={saving}
              >

                {saving ? (

                  <>
                    <RefreshCw
                      size={17}
                      className="company-profile-spinner"
                    />

                    Saving...
                  </>

                ) : (

                  <>
                    <Save size={17} />

                    Save Changes
                  </>

                )}

              </button>

            </div>

          )}

        </form>

      </div>

    </div>

  );
}

export default CompanyProfile;
