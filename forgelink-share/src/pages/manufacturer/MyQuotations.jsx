
import React, { useEffect, useState } from "react";
import {
  Eye,
  FileText,
  RefreshCw,
  CheckCircle,
  XCircle
} from "lucide-react";
import { useNavigate } from "react-router-dom";

import apiClient from "../../api/apiClient";
import "./MyQuotations.css";

function MyQuotations() {
  const navigate = useNavigate();

  const [quotations, setQuotations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [actionSuccess, setActionSuccess] = useState("");
  const [processingId, setProcessingId] = useState(null);

  const fetchQuotations = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await apiClient.get("/manufacturer/quotations");
      setQuotations(response.data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load your quotations."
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

  const handleDecision = async (quotation, action) => {
    if (processingId !== null) return;

    const quotationId = quotation.quotationId;

    const actionLabel = action === "confirm" ? "confirm" : "reject";

    const confirmed = window.confirm(
      `Are you sure you want to ${actionLabel} quotation #${quotationId}?`
    );

    if (!confirmed) return;

    try {
      setProcessingId(quotationId);
      setActionError("");
      setActionSuccess("");

      await apiClient.put(
        `/manufacturer/quotations/${quotationId}/${action}`
      );

      setActionSuccess(
        action === "confirm"
          ? `Quotation #${quotationId} confirmed successfully. An order should now be created.`
          : `Quotation #${quotationId} rejected successfully.`
      );

      await fetchQuotations();

    } catch (err) {
      console.error("Unable to process quotation:", err);

      setActionError(
        err.response?.data?.message ||
        `Unable to ${actionLabel} this quotation. Please try again.`
      );
    } finally {
      setProcessingId(null);
    }
  };

  const canRespond = (quotation) => {
    return (
      String(quotation.status || "").toUpperCase() === "BUYER_ACCEPTED"
    );
  };

  if (loading) {
    return (
      <div className="my-quotations-message">
        Loading your quotations...
      </div>
    );
  }

  if (error) {
    return (
      <div className="my-quotations-error">
        <p>{error}</p>

        <button onClick={fetchQuotations}>
          <RefreshCw size={15} />
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="my-quotations-page">

      <div className="my-quotations-header">
        <div>
          <p className="my-quotations-eyebrow">
            MANUFACTURER WORKSPACE
          </p>

          <h1>My Quotations</h1>

          <p>
            Manage and review quotations submitted for buyer RFQs.
          </p>
        </div>

        <div className="my-quotations-count">
          <FileText size={20} />
          <div>
            <strong>{quotations.length}</strong>
            <span>Total Quotations</span>
          </div>
        </div>
      </div>

      {actionError && (
        <div className="manufacturer-quotation-action-error">
          {actionError}
        </div>
      )}

      {actionSuccess && (
        <div className="manufacturer-quotation-action-success">
          {actionSuccess}
        </div>
      )}

      {quotations.length === 0 ? (
        <div className="my-quotations-empty">
          <FileText size={42} />

          <h2>No Quotations Yet</h2>

          <p>
            You haven't submitted any quotations.
            Explore incoming RFQs to get started.
          </p>

          <button
            onClick={() => navigate("/manufacturer/incoming-rfqs")}
          >
            View Incoming RFQs
          </button>
        </div>
      ) : (
        <div className="my-quotations-table-wrapper">

          <table className="my-quotations-table">
            <thead>
              <tr>
                <th>Quotation ID</th>
                <th>RFQ ID</th>
                <th>Component</th>
                <th>Unit Price</th>
                <th>Lead Time</th>
                <th>Status</th>
                <th>Submitted On</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {quotations.map((quotation) => (
                <tr key={quotation.quotationId}>
                  <td>
                    #{quotation.quotationId}
                  </td>

                  <td>
                    #{quotation.rfqId}
                  </td>

                  <td>
                    <span className="quotation-component-name">
                      {quotation.componentName || "N/A"}
                    </span>
                  </td>

                  <td>
                    ₹{Number(quotation.unitPrice).toLocaleString("en-IN", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2
                    })}
                  </td>

                  <td>
                    {quotation.batchLeadTimeDays} days
                  </td>

                  <td>
                    <span className={`quotation-status ${(quotation.status || "").toLowerCase()}`}>
                      {quotation.status || "N/A"}
                    </span>
                  </td>

                  <td>
                    {formatDate(quotation.createdAt || quotation.submittedAt)}
                  </td>

                  <td>
                    {canRespond(quotation) ? (
                      <div className="manufacturer-quotation-actions">
                        <button
                          type="button"
                          className="manufacturer-confirm-quotation"
                          onClick={() => handleDecision(quotation, "confirm")}
                          disabled={processingId !== null}
                        >
                          <CheckCircle size={15} />
                          {processingId === quotation.quotationId
                            ? "Processing..."
                            : "Confirm"}
                        </button>

                        <button
                          type="button"
                          className="manufacturer-reject-quotation"
                          onClick={() => handleDecision(quotation, "reject")}
                          disabled={processingId !== null}
                        >
                          <XCircle size={15} />
                          Reject
                        </button>
                      </div>
                    ) : (
                      <span className="manufacturer-no-action">
                        {String(quotation.status || "").toUpperCase() === "MUTUALLY_ACCEPTED"
                          ? "Order Created"
                          : "No Action"}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

        </div>
      )}

    </div>
  );
}

export default MyQuotations;
