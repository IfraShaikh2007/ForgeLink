
import React from "react";
import { Link, useParams } from "react-router-dom";

function ManufacturerDetails() {
  const { id } = useParams();

  const manufacturers = {
    "MFR-001": {
      name: "Manufacturer #001",
      industry: "Automotive",
      location: "Pune, Maharashtra",
      specialization: "Automotive Components",
      score: 96,
      capacity: "High",
      experience: "10+ Years",
      certifications: ["ISO 9001", "Quality Certified"],
      description:
        "Specialized in manufacturing automotive components and industrial parts.",
      breakdown: [
        { title: "Technical Capability", score: 98 },
        { title: "Production Capacity", score: 95 },
        { title: "Quality Standards", score: 96 },
        { title: "Location Compatibility", score: 94 }
      ]
    },

    "MFR-002": {
      name: "Manufacturer #002",
      industry: "Engineering",
      location: "Mumbai, Maharashtra",
      specialization: "Precision Engineering",
      score: 91,
      capacity: "Medium",
      experience: "8+ Years",
      certifications: ["ISO 9001", "Quality Certified"],
      description:
        "Specialized in precision engineering and industrial manufacturing.",
      breakdown: [
        { title: "Technical Capability", score: 93 },
        { title: "Production Capacity", score: 89 },
        { title: "Quality Standards", score: 92 },
        { title: "Location Compatibility", score: 90 }
      ]
    },

    "MFR-003": {
      name: "Manufacturer #003",
      industry: "Electronics",
      location: "Nashik, Maharashtra",
      specialization: "Electronic Components",
      score: 88,
      capacity: "High",
      experience: "7+ Years",
      certifications: ["ISO 9001"],
      description:
        "Specialized in electronic components and industrial electronics.",
      breakdown: [
        { title: "Technical Capability", score: 90 },
        { title: "Production Capacity", score: 91 },
        { title: "Quality Standards", score: 87 },
        { title: "Location Compatibility", score: 84 }
      ]
    },

    "MFR-004": {
      name: "Manufacturer #004",
      industry: "Automotive",
      location: "Aurangabad, Maharashtra",
      specialization: "Industrial Machinery",
      score: 84,
      capacity: "Medium",
      experience: "6+ Years",
      certifications: ["Quality Certified"],
      description:
        "Specialized in industrial machinery and automotive manufacturing.",
      breakdown: [
        { title: "Technical Capability", score: 86 },
        { title: "Production Capacity", score: 82 },
        { title: "Quality Standards", score: 85 },
        { title: "Location Compatibility", score: 83 }
      ]
    },

    "MFR-005": {
      name: "Manufacturer #005",
      industry: "Textile",
      location: "Surat, Gujarat",
      specialization: "Industrial Fabrics",
      score: 82,
      capacity: "High",
      experience: "9+ Years",
      certifications: ["ISO 9001"],
      description:
        "Specialized in industrial fabric production and textile manufacturing.",
      breakdown: [
        { title: "Technical Capability", score: 83 },
        { title: "Production Capacity", score: 89 },
        { title: "Quality Standards", score: 80 },
        { title: "Location Compatibility", score: 76 }
      ]
    },

    "MFR-006": {
      name: "Manufacturer #006",
      industry: "Engineering",
      location: "Thane, Maharashtra",
      specialization: "Metal Fabrication",
      score: 79,
      capacity: "Medium",
      experience: "5+ Years",
      certifications: ["Quality Certified"],
      description:
        "Specialized in metal fabrication and engineering components.",
      breakdown: [
        { title: "Technical Capability", score: 80 },
        { title: "Production Capacity", score: 78 },
        { title: "Quality Standards", score: 81 },
        { title: "Location Compatibility", score: 77 }
      ]
    }
  };

  const manufacturer = manufacturers[id];

  if (!manufacturer) {
    return (
      <div className="manufacturer-not-found">
        <h2>Manufacturer Not Found</h2>
        <p>Please select a valid manufacturer.</p>
        <Link to="/buyer/manufacturers">Back to Manufacturers</Link>
      </div>
    );
  }

  return (
    <div className="manufacturer-details-page">

      {/* Sidebar */}
      <aside className="buyer-sidebar">
        <div className="buyer-logo">
          Forge<span>Link</span>
        </div>

        <p className="sidebar-heading">MAIN MENU</p>

        <nav className="buyer-menu">
          <Link to="/buyer/dashboard" className="menu-item">
            ▦ Overview
          </Link>

          <Link to="/buyer/manufacturers" className="menu-item active">
            🏭 Discover Manufacturers
          </Link>

          <Link to="/buyer/rfqs" className="menu-item">
            📋 My RFQs
          </Link>

          <Link to="/buyer/quotations" className="menu-item">
            📩 Quotations
          </Link>

          <Link to="/buyer/orders" className="menu-item">
            📦 My Orders
          </Link>

          <Link to="/buyer/contracts" className="menu-item">
            📄 Contracts
          </Link>

          <Link to="/buyer/quality" className="menu-item">
            ✓ Quality Control
          </Link>

          <Link to="/buyer/shipments" className="menu-item">
            🚚 Shipments
          </Link>

          <Link to="/buyer/payments" className="menu-item">
            💳 Payments
          </Link>
        </nav>

        <div className="sidebar-bottom">
          <Link to="/buyer/profile" className="menu-item">
            ⚙ Company Profile
          </Link>
          <Link to="/login" className="menu-item logout-item">
            ↪ Logout
          </Link>
        </div>
      </aside>

      {/* Main */}
      <main className="manufacturer-details-main">

        <header className="buyer-topbar">
          <div>
            <h2>Manufacturer Details</h2>
            <p>Review manufacturer capabilities and compatibility.</p>
          </div>

          <div className="buyer-user">
            <div className="user-avatar">B</div>
            <strong>Buyer Account</strong>
          </div>
        </header>

        <Link
          to="/buyer/manufacturers"
          className="back-manufacturer"
        >
          ← Back to Manufacturers
        </Link>

        {/* Profile */}
        <section className="manufacturer-profile-card">

          <div className="profile-main">
            <div className="large-manufacturer-avatar">🏭</div>

            <div>
              <span className="verified">✓ Verified Manufacturer</span>
              <h1>{manufacturer.name}</h1>
              <p>{manufacturer.specialization}</p>
              <p>📍 {manufacturer.location}</p>
              <p>Manufacturer ID: {id}</p>
            </div>
          </div>

          <div className="large-match-score">
            <h2>{manufacturer.score}%</h2>
            <p>Overall Match</p>
          </div>

        </section>

        {/* Information */}
        <section className="manufacturer-detail-grid">

          <div className="detail-box">
            <span>🏢</span>
            <p>Industry</p>
            <h3>{manufacturer.industry}</h3>
          </div>

          <div className="detail-box">
            <span>⚙</span>
            <p>Specialization</p>
            <h3>{manufacturer.specialization}</h3>
          </div>

          <div className="detail-box">
            <span>📦</span>
            <p>Production Capacity</p>
            <h3>{manufacturer.capacity}</h3>
          </div>

          <div className="detail-box">
            <span>📅</span>
            <p>Experience</p>
            <h3>{manufacturer.experience}</h3>
          </div>

        </section>

        {/* Description */}
        <section className="manufacturer-information">
          <h2>About Manufacturer</h2>
          <p>{manufacturer.description}</p>
        </section>

        {/* Match Breakdown */}
        <section className="manufacturer-information">
          <h2>Match Score Breakdown</h2>
          <p className="section-description">
            Compatibility based on manufacturing requirements.
          </p>

          {manufacturer.breakdown.map((item) => (
            <div className="match-breakdown" key={item.title}>
              <div className="match-breakdown-heading">
                <strong>{item.title}</strong>
                <span>{item.score}%</span>
              </div>

              <div className="match-progress">
                <div style={{ width: `${item.score}%` }}></div>
              </div>
            </div>
          ))}
        </section>

        {/* Certifications */}
        <section className="manufacturer-information">
          <h2>Certifications</h2>

          <div className="certification-list">
            {manufacturer.certifications.map((certification) => (
              <span key={certification}>
                ✓ {certification}
              </span>
            ))}
          </div>
        </section>

        {/* Actions */}
        <section className="manufacturer-actions">
          <Link
            to="/buyer/manufacturers"
            className="compare-manufacturer-btn"
          >
            ← Back to Comparison
          </Link>

          <Link
            to="/buyer/create-rfq"
            className="send-rfq-btn"
          >
            Send RFQ →
          </Link>
        </section>

      </main>
    </div>
  );
}

export default ManufacturerDetails;
