
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import apiClient from "../../api/apiClient";
import "./MyRFQs.css";
import "./CreateRFQ.css";

function MyRFQs() {
  const [rfqs, setRfqs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchRFQs();
  }, []);

  const fetchRFQs = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await apiClient.get("/buyer/rfqs");
      setRfqs(response.data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load your RFQs. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCancelRFQ = async (rfqId) => {
    const confirmed = window.confirm(
      `Are you sure you want to cancel RFQ #${rfqId}?`
    );

    if (!confirmed) return;

    try {
      await apiClient.put(`/buyer/rfqs/${rfqId}/cancel`);

      alert(`RFQ #${rfqId} cancelled successfully!`);

      await fetchRFQs();
    } catch (err) {
      alert(
        err.response?.data?.message ||
        "Unable to cancel RFQ. Please try again."
      );
    }
  };

  const formatDate = (date) => {
    if (!date) return "Not specified";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric"
    });
  };

  return (
    <div className="my-rfqs-page">

      <header className="my-rfqs-header">
        <div>
          

          <h1>My RFQs</h1>

          <p>
            Manage and monitor your submitted manufacturing requirements.
          </p>
        </div>

        <Link to="/buyer/create-rfq" className="my-rfqs-create-button">
          + Create New RFQ
        </Link>
      </header>

      {loading && (
        <div className="my-rfqs-message">
          Loading your RFQs...
        </div>
      )}

      {!loading && error && (
        <div className="my-rfqs-error">
          <p>{error}</p>
          <button onClick={fetchRFQs}>
            Try Again
          </button>
        </div>
      )}

      {!loading && !error && rfqs.length === 0 && (
        <div className="my-rfqs-empty">
          <div className="my-rfqs-empty-icon">▤</div>

          <h2>No RFQs submitted yet</h2>

          <p>
            Your submitted manufacturing requirements will appear here.
          </p>

          <Link to="/buyer/create-rfq">
            Create Your First RFQ
          </Link>
        </div>
      )}

      {!loading && !error && rfqs.length > 0 && (
        <div className="my-rfqs-list">

          <div className="my-rfqs-count">
            Total RFQs: {rfqs.length}
          </div>

          {rfqs.map((rfq) => (
            <article className="my-rfq-card" key={rfq.rfqId}>

              <div className="my-rfq-card-top">
                <div>
                  <span className="my-rfq-id">
                    RFQ #{rfq.rfqId}
                  </span>

                  <h2>{rfq.componentName}</h2>
                </div>

                <span
                  className={`my-rfq-status ${rfq.status?.toLowerCase()}`}
                >
                  {rfq.status}
                </span>
              </div>

              <p className="my-rfq-description">
                {rfq.description || "No additional description provided."}
              </p>

              <div className="my-rfq-details">

                <div>
                  <span>Material</span>
                  <strong>{rfq.material || "Not specified"}</strong>
                </div>

                <div>
                  <span>Quantity</span>
                  <strong>{rfq.quantity}</strong>
                </div>

                <div>
                  <span>Delivery Region</span>
                  <strong>
                    {[rfq.deliveryCity, rfq.deliveryState]
                      .filter(Boolean)
                      .join(", ")}
                  </strong>
                </div>

                <div>
                  <span>Required Delivery</span>
                  <strong>{formatDate(rfq.requiredDeliveryDate)}</strong>
                </div>

              </div>

              <div className="my-rfq-card-footer">
                <span>
                  Submitted: {formatDate(rfq.createdAt)}
                </span>

                {rfq.status?.toUpperCase() === "OPEN" && (
                  <div className="my-rfq-actions">

                    <Link
                      to={`/buyer/rfqs/edit/${rfq.rfqId}`}
                      className="my-rfq-edit-button"
                    >
                      Edit RFQ
                    </Link>

                    <button
                      type="button"
                      className="my-rfq-cancel-button"
                      onClick={() => handleCancelRFQ(rfq.rfqId)}
                    >
                      Cancel RFQ
                    </button>

                  </div>
                )}
              </div>

            </article>
          ))}

        </div>
      )}

    </div>
  );
}

export default MyRFQs;
