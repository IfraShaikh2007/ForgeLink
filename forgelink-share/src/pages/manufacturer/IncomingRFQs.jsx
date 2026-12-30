
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import apiClient from "../../api/apiClient";
import "./IncomingRFQs.css";

function IncomingRFQs() {
  const navigate = useNavigate();

  const [rfqs, setRfqs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchIncomingRFQs();
  }, []);

  const fetchIncomingRFQs = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await apiClient.get("/manufacturer/rfqs");
      setRfqs(response.data);
    } catch (err) {
      console.error("Error fetching incoming RFQs:", err);
      setError(
        err.response?.data?.message ||
        "Unable to load incoming RFQs. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (date) => {
    if (!date) return "Not specified";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });
  };

  const viewRFQDetails = (rfqId) => {
    navigate(`/manufacturer/rfqs/${rfqId}`);
  };

  if (loading) {
    return (
      <div className="incoming-rfqs-page">
        <p className="incoming-rfqs-message">
          Loading incoming RFQs...
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="incoming-rfqs-page">
        <p className="incoming-rfqs-error">{error}</p>
        <button onClick={fetchIncomingRFQs}>
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="incoming-rfqs-page">
      <div className="incoming-rfqs-header">
        <div>
          <h1>Incoming RFQs</h1>
          <p>Explore procurement requirements posted by buyers.</p>
        </div>

        <span className="incoming-rfqs-count">
          {rfqs.length} Open RFQs
        </span>
      </div>

      {rfqs.length === 0 ? (
        <div className="incoming-rfqs-empty">
          <h2>No Open RFQs Available</h2>
          <p>
            There are currently no open requests for quotation.
            Please check again later.
          </p>
        </div>
      ) : (
        <div className="incoming-rfqs-grid">
          {rfqs.map((rfq) => (
            <div className="incoming-rfq-card" key={rfq.rfqId}>
              <div className="incoming-rfq-card-header">
                <div>
                  <span className="incoming-rfq-id">
                    RFQ #{rfq.rfqId}
                  </span>
                  <h2>{rfq.componentName}</h2>
                </div>

                <span className="incoming-rfq-status">
                  {rfq.status}
                </span>
              </div>

              <p className="incoming-rfq-description">
                {rfq.description || "No description provided."}
              </p>

              <div className="incoming-rfq-details">
                <div>
                  <span>Material</span>
                  <strong>{rfq.material || "Not specified"}</strong>
                </div>

                <div>
                  <span>Dimensions</span>
                  <strong>{rfq.dimensions || "Not specified"}</strong>
                </div>

                <div>
                  <span>Tolerances</span>
                  <strong>{rfq.tolerances || "Not specified"}</strong>
                </div>

                <div>
                  <span>Quantity</span>
                  <strong>{rfq.quantity}</strong>
                </div>

                <div>
                  <span>Target Budget</span>
                  <strong>
                    {rfq.targetBudget != null
                      ? `₹${Number(rfq.targetBudget).toLocaleString("en-IN")}`
                      : "Not specified"}
                  </strong>
                </div>

                <div>
                  <span>Delivery Region</span>
                  <strong>
                    {[rfq.deliveryState, rfq.deliveryCountry]
                      .filter(Boolean)
                      .join(", ") || "Not specified"}
                  </strong>
                </div>

                <div>
                  <span>Required Delivery</span>
                  <strong>{formatDate(rfq.requiredDeliveryDate)}</strong>
                </div>

                <div>
                  <span>Posted On</span>
                  <strong>{formatDate(rfq.createdAt)}</strong>
                </div>
              </div>

              <div className="incoming-rfq-inspection">
                <span>Inspection Requirements</span>
                <p>
                  {rfq.inspectionRequirements ||
                    "No special inspection requirements."}
                </p>
              </div>

              <div className="incoming-rfq-footer">
                <span>Buyer identity protected</span>
                <span>Anonymous RFQ</span>
              </div>

              <button
                type="button"
                className="incoming-rfq-view-button"
                onClick={() => viewRFQDetails(rfq.rfqId)}
              >
                View Details
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default IncomingRFQs;
