
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  FileText,
  RefreshCw,
  Clock,
  Eye,
  X,
  CheckCircle,
  XCircle
} from "lucide-react";

import apiClient from "../../api/apiClient";
import "./BuyerQuotations.css";

function BuyerQuotations() {
  const navigate = useNavigate();

  const [quotations, setQuotations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedQuotation, setSelectedQuotation] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [actionError, setActionError] = useState("");
  const [actionSuccess, setActionSuccess] = useState("");

  const fetchQuotations = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await apiClient.get("/buyer/quotations");
      setQuotations(response.data);
    } catch (err) {
      console.error("Unable to fetch buyer quotations:", err);

      setError(
        err.response?.data?.message ||
        "Unable to load quotations. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQuotations();
  }, []);

  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });
  };

  const formatPrice = (price) => {
    if (price == null) return "N/A";

    return Number(price).toLocaleString("en-IN", {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: 2
    });
  };

  const canRespond = (quotation) => {
    const status = String(quotation.status || "").toUpperCase();

    return ["SUBMITTED", "PENDING"].includes(status);
  };

  const handleQuotationAction = async (action) => {
    if (!selectedQuotation || actionLoading) return;

    const quotationId = selectedQuotation.quotationId;

    const actionLabel = action === "accept" ? "accept" : "reject";

    const confirmed = window.confirm(
      `Are you sure you want to ${actionLabel} quotation #${quotationId}?`
    );

    if (!confirmed) return;

    try {
      setActionLoading(true);
      setActionError("");
      setActionSuccess("");

      const response = await apiClient.put(
        `/buyer/quotations/${quotationId}/${action}`
      );

      setSelectedQuotation(response.data);

      setActionSuccess(
        action === "accept"
          ? "Quotation accepted. Waiting for the manufacturer's confirmation."
          : "Quotation rejected successfully."
      );

      await fetchQuotations();

    } catch (err) {
      console.error(`Unable to ${action} quotation:`, err);

      setActionError(
        err.response?.data?.message ||
        `Unable to ${action} quotation. Please try again.`
      );
    } finally {
      setActionLoading(false);
    }
  };

  const openQuotationDetails = (quotation) => {
    setSelectedQuotation(quotation);
    setActionError("");
    setActionSuccess("");
  };

  return (
    <div className="buyer-quotations-page">

      {/* PAGE HEADER */}
      <section className="buyer-quotations-header">

        <div>
          <div className="buyer-quotations-eyebrow">
            PROCUREMENT MANAGEMENT
          </div>

          <h1>Quotations</h1>

          <p>
            Review and compare quotations received from manufacturers.
          </p>
        </div>

        <div className="buyer-quotations-count">
          <FileText size={22} />

          <div>
            <strong>{quotations.length}</strong>
            <span>Received Quotations</span>
          </div>
        </div>

      </section>

      {/* LOADING, ERROR, EMPTY OR TABLE */}
      {loading ? (

        <div className="buyer-quotations-message">
          Loading quotations...
        </div>

      ) : error ? (

        <div className="buyer-quotations-error">
          <p>{error}</p>

          <button onClick={fetchQuotations}>
            <RefreshCw size={15} />
            Retry
          </button>
        </div>

      ) : quotations.length === 0 ? (

        <div className="buyer-quotations-empty">
          <FileText size={42} />

          <h2>No quotations received yet</h2>

          <p>
            Quotations submitted by manufacturers for your open RFQs
            will appear here.
          </p>

          <button onClick={() => navigate("/buyer/rfqs")}>
            View My RFQs
          </button>
        </div>

      ) : (

        <div className="buyer-quotations-table-wrapper">

          <table className="buyer-quotations-table">

            <thead>
              <tr>
                <th>Quotation ID</th>
                <th>RFQ ID</th>
                <th>Component</th>
                <th>Unit Price</th>
                <th>Batch Lead Time</th>
                <th>Status</th>
                <th>Submitted On</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {quotations.map((quotation) => (

                <tr key={quotation.quotationId}>

                  <td>#{quotation.quotationId}</td>

                  <td>#{quotation.rfqId}</td>

                  <td>
                    <span className="buyer-quotation-component">
                      {quotation.componentName || "N/A"}
                    </span>
                  </td>

                  <td>
                    <span className="buyer-quotation-price">
                      {formatPrice(quotation.unitPrice)}
                    </span>
                  </td>

                  <td>
                    <span className="buyer-quotation-lead-time">
                      <Clock size={14} />
                      {quotation.batchLeadTimeDays} days
                    </span>
                  </td>

                  <td>
                    <span
                      className={`buyer-quotation-status ${
                        (quotation.status || "").toLowerCase()
                      }`}
                    >
                      {quotation.status || "N/A"}
                    </span>
                  </td>

                  <td>
                    {formatDate(quotation.submittedAt)}
                  </td>

                  <td>
                    <button
                      type="button"
                      className="buyer-quotation-view-button"
                      onClick={() => openQuotationDetails(quotation)}
                    >
                      <Eye size={15} />
                      View Details
                    </button>
                  </td>

                </tr>

              ))}
            </tbody>

          </table>

        </div>

      )}

      {/* QUOTATION DETAILS MODAL */}
      {selectedQuotation && (

        <div
          className="quotation-modal-overlay"
          onClick={() => {
            if (!actionLoading) {
              setSelectedQuotation(null);
              setActionError("");
              setActionSuccess("");
            }
          }}
        >

          <div
            className="quotation-details-modal"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="quotation-modal-title"
          >

            {/* MODAL HEADER */}
            <div className="quotation-modal-header">

              <div>
                <span>QUOTATION DETAILS</span>

                <h2 id="quotation-modal-title">
                  Quotation #{selectedQuotation.quotationId}
                </h2>
              </div>

              <button
                type="button"
                className="quotation-modal-close"
                onClick={() => {
                  if (!actionLoading) {
                    setSelectedQuotation(null);
                    setActionError("");
                    setActionSuccess("");
                  }
                }}
                aria-label="Close quotation details"
                disabled={actionLoading}
              >
                <X size={20} />
              </button>

            </div>

            {/* MODAL BODY */}
            <div className="quotation-modal-body">

              <div className="quotation-detail-grid">

                <div className="quotation-detail-item">
                  <span>RFQ ID</span>
                  <strong>#{selectedQuotation.rfqId}</strong>
                </div>

                <div className="quotation-detail-item">
                  <span>Component</span>
                  <strong>
                    {selectedQuotation.componentName || "N/A"}
                  </strong>
                </div>

                <div className="quotation-detail-item">
                  <span>Unit Price</span>
                  <strong>
                    {formatPrice(selectedQuotation.unitPrice)}
                  </strong>
                </div>

                <div className="quotation-detail-item">
                  <span>Batch Lead Time</span>
                  <strong>
                    {selectedQuotation.batchLeadTimeDays ?? "N/A"} days
                  </strong>
                </div>

                <div className="quotation-detail-item">
                  <span>Status</span>
                  <strong>
                    {selectedQuotation.status || "N/A"}
                  </strong>
                </div>

                <div className="quotation-detail-item">
                  <span>Submitted On</span>
                  <strong>
                    {formatDate(selectedQuotation.submittedAt)}
                  </strong>
                </div>

              </div>

              {/* PRODUCTION NOTES */}
              <div className="quotation-detail-section">

                <h3>Production Notes</h3>

                <p>
                  {selectedQuotation.productionNotes ||
                    "No production notes provided."}
                </p>

              </div>

              {/* TECHNICAL COMMENTS */}
              <div className="quotation-detail-section">

                <h3>Technical Comments</h3>

                <p>
                  {selectedQuotation.technicalComments ||
                    "No technical comments provided."}
                </p>

              </div>

              {/* ACTION FEEDBACK */}
              {actionError && (
                <div className="quotation-action-error">
                  {actionError}
                </div>
              )}

              {actionSuccess && (
                <div className="quotation-action-success">
                  {actionSuccess}
                </div>
              )}

              {/* ACCEPT / REJECT ACTIONS */}
              {canRespond(selectedQuotation) && (

                <div className="quotation-decision-section">

                  <h3>Your Decision</h3>

                  <p>
                    Accept this quotation if its price and production
                    terms are suitable. The manufacturer must then
                    confirm before an order is created.
                  </p>

                  <div className="quotation-decision-actions">

                    <button
                      type="button"
                      className="quotation-accept-button"
                      onClick={() => handleQuotationAction("accept")}
                      disabled={actionLoading}
                    >
                      <CheckCircle size={16} />
                      {actionLoading ? "Processing..." : "Accept Quotation"}
                    </button>

                    <button
                      type="button"
                      className="quotation-reject-button"
                      onClick={() => handleQuotationAction("reject")}
                      disabled={actionLoading}
                    >
                      <XCircle size={16} />
                      Reject Quotation
                    </button>

                  </div>

                </div>

              )}

              {String(selectedQuotation.status || "").toUpperCase() ===
                "BUYER_ACCEPTED" && (
                <div className="quotation-pending-message">
                  You have accepted this quotation. Waiting for the
                  manufacturer to confirm.
                </div>
              )}

              {String(selectedQuotation.status || "").toUpperCase() ===
                "MUTUALLY_ACCEPTED" && (
                <div className="quotation-action-success">
                  Both parties have accepted this quotation. An order
                  has been created.
                </div>
              )}

            </div>

            {/* MODAL FOOTER */}
            <div className="quotation-modal-footer">

              <button
                type="button"
                onClick={() => setSelectedQuotation(null)}
                disabled={actionLoading}
              >
                Close
              </button>

            </div>

          </div>

        </div>

      )}

    </div>
  );
}

export default BuyerQuotations;
