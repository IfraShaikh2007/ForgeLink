
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import apiClient from "../../api/apiClient";
import "./BuyerDashboard.css";

function BuyerDashboard() {
  const [rfqCount, setRfqCount] = useState(0);

  useEffect(() => {
    const fetchRFQCount = async () => {
      try {
        const response = await apiClient.get("/buyer/rfqs");
        setRfqCount(response.data.length);
      } catch (error) {
        console.error("Unable to fetch RFQ count:", error);
      }
    };

    fetchRFQCount();
  }, []);

  const quickActions = [
    {
      icon: "search",
      title: "Discover Manufacturers",
      description: "Explore manufacturers and their capabilities.",
      link: "/buyer/manufacturers"
    },
    {
      icon: "file",
      title: "Create an RFQ",
      description: "Share your manufacturing requirements.",
      link: "/buyer/create-rfq"
    },
    {
      icon: "quote",
      title: "Review Quotations",
      description: "View and compare manufacturer quotations.",
      link: "/buyer/quotations"
    },
    {
      icon: "package",
      title: "Track Orders",
      description: "Monitor your procurement activities.",
      link: "/buyer/orders"
    }
  ];

  return (
    <div className="bd-content">

      <section className="bd-page-heading">
        <div>
          <div className="bd-eyebrow">
            BUYER WORKSPACE
          </div>

          <h1>Overview</h1>

          <p>
            Manage your sourcing requirements, manufacturer
            relationships and procurement activities.
          </p>
        </div>

        <Link
          to="/buyer/create-rfq"
          className="bd-primary-button"
        >
          <span>+</span>
          Create RFQ
        </Link>
      </section>

      <section className="bd-section">
        <div className="bd-section-heading">
          <div>
            <h2>Quick Actions</h2>
            <p>Access your frequently used workspace tools.</p>
          </div>
        </div>

        <div className="bd-action-grid">
          {quickActions.map((action) => (
            <Link
              to={action.link}
              className="bd-action-card"
              key={action.title}
            >
              <div className={`bd-action-icon ${action.icon}`}>
                {action.icon === "search" && "⌕"}
                {action.icon === "file" && "▤"}
                {action.icon === "quote" && "≡"}
                {action.icon === "package" && "▣"}
              </div>

              <div className="bd-action-text">
                <h3>{action.title}</h3>
                <p>{action.description}</p>
              </div>

              <span className="bd-action-arrow">→</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="bd-section">
        <div className="bd-section-heading">
          <div>
            <h2>RFQ Overview</h2>
            <p>Track your submitted manufacturing requirements.</p>
          </div>
        </div>

        <div className="bd-rfq-overview-card">
          <div className="bd-rfq-overview-info">
            <span className="bd-rfq-overview-label">
              TOTAL RFQs SUBMITTED
            </span>

            <h3>{rfqCount}</h3>

            <p>
              Manufacturing requirements submitted by your company.
            </p>
          </div>

          <Link
            to="/buyer/rfqs"
            className="bd-primary-button"
          >
            View All RFQs →
          </Link>
        </div>
      </section>

      <section className="bd-information-panel">
        <div className="bd-information-icon">i</div>

        <div>
          <h3>Your procurement workspace</h3>

          <p>
            Start by discovering manufacturers or creating an RFQ.
            You can manage quotations, orders, contracts and
            quality activities from the navigation menu.
          </p>
        </div>
      </section>

    </div>
  );
}

export default BuyerDashboard;
