
import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, FileText, CalendarDays, MapPin } from "lucide-react";
import apiClient from "../../api/apiClient";
import "./RFQDetails.css";

function RFQDetails() {
  const { rfqId } = useParams();
  const navigate = useNavigate();

  const [rfq, setRfq] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchRFQDetails();
  }, [rfqId]);

  const fetchRFQDetails = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await apiClient.get(
        `/manufacturer/rfqs/${rfqId}`
      );

      setRfq(response.data);
    } catch (err) {
      console.error("Error fetching RFQ details:", err);
      setError(
        err.response?.data?.message ||
        "Unable to load RFQ details."
      );
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (date) => {
    if (!date) return "Not specified";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "long",
      year: "numeric"
    });
  };

  if (loading) {
    return (
      <div className="rfq-details-page">
        <p>Loading RFQ details...</p>
      </div>
    );
  }

  if (error || !rfq) {
    return (
      <div className="rfq-details-page">
        <p className="rfq-details-error">
          {error || "RFQ not found."}
        </p>

        <button onClick={() => navigate("/manufacturer/incoming-rfqs")}>
          Back to Incoming RFQs
        </button>
      </div>
    );
  }

  return (
    <div className="rfq-details-page">

      <button
        className="rfq-details-back"
        onClick={() => navigate("/manufacturer/incoming-rfqs")}
      >
        <ArrowLeft size={17} />
        Back to Incoming RFQs
      </button>

      <div className="rfq-details-header">
        <div>
          <span className="rfq-details-id">
            RFQ #{rfq.rfqId}
          </span>

          <h1>{rfq.componentName}</h1>

          <p>
            Review the buyer's requirements before submitting your quotation.
          </p>
        </div>

        <span className="rfq-details-status">
          {rfq.status}
        </span>
      </div>

      <div className="rfq-details-card">
        <div className="rfq-details-section-heading">
          <FileText size={20} />
          <h2>Component Requirements</h2>
        </div>

        <p className="rfq-details-description">
          {rfq.description || "No description provided."}
        </p>

        <div className="rfq-details-grid">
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
            <span>Required Quantity</span>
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
        </div>
      </div>

      <div className="rfq-details-card">
        <div className="rfq-details-section-heading">
          <MapPin size={20} />
          <h2>Delivery Requirements</h2>
        </div>

        <div className="rfq-details-grid">
          <div>
            <span>Delivery Region</span>
            <strong>
              {[rfq.deliveryState, rfq.deliveryCountry]
                .filter(Boolean)
                .join(", ") || "Not specified"}
            </strong>
          </div>

          <div>
            <span>Required Delivery Date</span>
            <strong>{formatDate(rfq.requiredDeliveryDate)}</strong>
          </div>
        </div>
      </div>

      <div className="rfq-details-card">
        <div className="rfq-details-section-heading">
          <CalendarDays size={20} />
          <h2>Inspection Requirements</h2>
        </div>

        <p>
          {rfq.inspectionRequirements ||
            "No special inspection requirements."}
        </p>
      </div>

      <div className="rfq-details-anonymous">
        <strong>Buyer identity protected</strong>
        <p>
          Buyer company details and contact information remain hidden
          during the quotation process.
        </p>
      </div>

      {rfq.status === "OPEN" && (
        <button
          className="rfq-details-submit-button"
          onClick={() =>
            navigate(`/manufacturer/rfqs/${rfq.rfqId}/submit-quotation`)
          }
        >
          Submit Quotation
        </button>
      )}

    </div>
  );
}

export default RFQDetails;
