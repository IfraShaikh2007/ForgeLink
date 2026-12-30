
import React, { useEffect, useState } from "react";
import {
  Factory,
  RefreshCw,
  Search,
  AlertCircle,
  Clock,
  ChevronDown,
  ArrowLeft,
  CheckCircle,
  XCircle,
  FileText,
  Download
} from "lucide-react";

import apiClient from "../../api/apiClient";
import "./ProductionTracking.css";

function ProductionTracking() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const [selectedOrder, setSelectedOrder] = useState(null);
  const [milestones, setMilestones] = useState([]);
  const [milestonesLoading, setMilestonesLoading] = useState(false);
  const [milestonesError, setMilestonesError] = useState("");

  const [submissionHistory, setSubmissionHistory] = useState({});
  const [evidenceFiles, setEvidenceFiles] = useState({});
  const [reviewRemarks, setReviewRemarks] = useState({});
  const [reviewLoading, setReviewLoading] = useState({});
  const [reviewError, setReviewError] = useState({});
  const [downloadLoading, setDownloadLoading] = useState({});

  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await apiClient.get("/buyer/orders");
      setOrders(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      console.error("Unable to load production orders:", err);
      setError(
        err.response?.data?.message ||
        "Unable to load your orders. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchMilestones = async (order) => {
    try {
      setSelectedOrder(order);
      setMilestones([]);
      setSubmissionHistory({});
      setEvidenceFiles({});
      setMilestonesError("");
      setMilestonesLoading(true);

      const response = await apiClient.get(
        `/orders/${order.orderId}/production/milestones`
      );

      const data = response.data;
      const milestoneList = Array.isArray(data)
        ? data
        : Array.isArray(data?.milestones)
          ? data.milestones
          : [];

      setMilestones(milestoneList);

      const historyResults = await Promise.all(
        milestoneList.map(async (milestone) => {
          try {
            const historyResponse = await apiClient.get(
              `/orders/${order.orderId}/production/milestones/${milestone.milestoneId}/submissions`
            );

            const submissions = Array.isArray(historyResponse.data)
              ? historyResponse.data
              : [];

            return {
              milestoneId: milestone.milestoneId,
              submissions
            };
          } catch (err) {
            console.error(
              `Unable to load history for milestone ${milestone.milestoneId}:`,
              err
            );

            return {
              milestoneId: milestone.milestoneId,
              submissions: [],
              error: "Unable to load submission history."
            };
          }
        })
      );

      const historyMap = {};
      historyResults.forEach((result) => {
        historyMap[result.milestoneId] = result;
      });

      setSubmissionHistory(historyMap);

      const allSubmissions = historyResults.flatMap(
        (result) => result.submissions
      );

      const evidenceResults = await Promise.all(
        allSubmissions.map(async (submission) => {
          try {
            const evidenceResponse = await apiClient.get(
              `/production/submissions/${submission.submissionId}/evidence`
            );

            return {
              submissionId: submission.submissionId,
              files: Array.isArray(evidenceResponse.data)
                ? evidenceResponse.data
                : []
            };
          } catch (err) {
            console.error(
              `Unable to load evidence for submission ${submission.submissionId}:`,
              err
            );

            return {
              submissionId: submission.submissionId,
              files: [],
              error: "Unable to load evidence."
            };
          }
        })
      );

      const evidenceMap = {};
      evidenceResults.forEach((result) => {
        evidenceMap[result.submissionId] = result;
      });

      setEvidenceFiles(evidenceMap);
    } catch (err) {
      console.error("Unable to load production milestones:", err);

      setMilestonesError(
        err.response?.data?.message ||
        "Unable to load production milestones."
      );
    } finally {
      setMilestonesLoading(false);
    }
  };

  const handleReview = async (submission, approved) => {
    const remarks = (reviewRemarks[submission.submissionId] || "").trim();

    if (!remarks) {
      setReviewError((previous) => ({
        ...previous,
        [submission.submissionId]: "Please enter remarks before submitting your decision."
      }));
      return;
    }

    const decision = approved ? "approve" : "reject";

    const confirmed = window.confirm(
      `Are you sure you want to ${decision} this production submission?`
    );

    if (!confirmed) return;

    try {
      setReviewLoading((previous) => ({
        ...previous,
        [submission.submissionId]: true
      }));

      setReviewError((previous) => ({
        ...previous,
        [submission.submissionId]: ""
      }));

      await apiClient.post(
        `/production/submissions/${submission.submissionId}/review`,
        {
          approved,
          remarks
        }
      );

      setReviewRemarks((previous) => ({
        ...previous,
        [submission.submissionId]: ""
      }));

      await fetchMilestones(selectedOrder);
    } catch (err) {
      console.error("Unable to review production submission:", err);

      setReviewError((previous) => ({
        ...previous,
        [submission.submissionId]:
          err.response?.data?.message ||
          "Unable to submit your decision. Please try again."
      }));
    } finally {
      setReviewLoading((previous) => ({
        ...previous,
        [submission.submissionId]: false
      }));
    }
  };

  const downloadEvidence = async (file) => {
    try {
      setDownloadLoading((previous) => ({
        ...previous,
        [file.evidenceId]: true
      }));

      const response = await apiClient.get(
        `/production/evidence/${file.evidenceId}/download`,
        { responseType: "blob" }
      );

      const blobUrl = window.URL.createObjectURL(response.data);
      const link = document.createElement("a");

      link.href = blobUrl;
      link.download = file.originalFileName || "production-evidence";
      document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(blobUrl);
    } catch (err) {
      console.error("Unable to download evidence:", err);
      alert(
        err.response?.data?.message ||
        "Unable to download this evidence file."
      );
    } finally {
      setDownloadLoading((previous) => ({
        ...previous,
        [file.evidenceId]: false
      }));
    }
  };

  const confirmedOrders = orders.filter(
    (order) => order.orderStatus === "CONFIRMED"
  );

  const filteredOrders = confirmedOrders.filter((order) => {
    const searchText = search.toLowerCase();

    return (
      String(order.orderId).includes(searchText) ||
      (order.componentName || "").toLowerCase().includes(searchText)
    );
  });

  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });
  };

  const formatMilestoneName = (name) => {
    if (!name) return "Unnamed milestone";

    return name
      .replaceAll("_", " ")
      .toLowerCase()
      .replace(/\b\w/g, (letter) => letter.toUpperCase());
  };

  const getStatusClass = (status) => {
    return (status || "NOT_STARTED").toLowerCase().replaceAll("_", "-");
  };

  return (
    <div className="buyer-production-page">
      <div className="buyer-production-header">
        <div>
          <p className="buyer-production-eyebrow">ORDER MANAGEMENT</p>
          <h1>Production Tracking</h1>
          <p>
            Monitor production progress and review manufacturer updates
            for your confirmed orders.
          </p>
        </div>

        <button
          type="button"
          className="buyer-production-refresh"
          onClick={fetchOrders}
          disabled={loading}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {selectedOrder ? (
        <section className="buyer-production-details">
          <button
            type="button"
            className="buyer-production-back"
            onClick={() => {
              setSelectedOrder(null);
              setMilestones([]);
              setSubmissionHistory({});
              setEvidenceFiles({});
              setMilestonesError("");
            }}
          >
            <ArrowLeft size={16} />
            Back to orders
          </button>

          <div className="buyer-production-detail-header">
            <div>
              <span className="buyer-production-order-id">
                ORDER #{selectedOrder.orderId}
              </span>

              <h2>
                {selectedOrder.componentName ||
                  `Order #${selectedOrder.orderId}`}
              </h2>

              <p>Confirmed on {formatDate(selectedOrder.createdAt)}</p>
            </div>

            <button
              type="button"
              className="buyer-production-refresh"
              onClick={() => fetchMilestones(selectedOrder)}
              disabled={milestonesLoading}
            >
              <RefreshCw size={16} />
              Refresh milestones
            </button>
          </div>

          <h3 className="buyer-production-section-title">
            Production milestones
          </h3>

          {milestonesLoading ? (
            <div className="buyer-production-message">
              Loading production milestones and submissions...
            </div>
          ) : milestonesError ? (
            <div className="buyer-production-error">
              <AlertCircle size={18} />
              <span>{milestonesError}</span>
              <button
                type="button"
                onClick={() => fetchMilestones(selectedOrder)}
              >
                Retry
              </button>
            </div>
          ) : milestones.length === 0 ? (
            <div className="buyer-production-empty">
              <Factory size={30} />
              <h3>No milestones found</h3>
              <p>
                Production milestones have not been created for this order.
              </p>
            </div>
          ) : (
            <div className="buyer-production-milestone-list">
              {milestones.map((milestone) => {
                const history = submissionHistory[milestone.milestoneId];
                const submissions = history?.submissions || [];

                return (
                  <div
                    className="buyer-production-milestone-card"
                    key={milestone.milestoneId}
                  >
                    <div className="buyer-production-milestone-heading">
                      <div>
                        <span className="buyer-production-milestone-id">
                          MILESTONE #{milestone.milestoneId}
                        </span>

                        <h4>
                          {formatMilestoneName(milestone.milestoneName)}
                        </h4>
                      </div>

                      <span
                        className={`buyer-production-status milestone-${getStatusClass(
                          milestone.milestoneStatus
                        )}`}
                      >
                        {formatMilestoneName(milestone.milestoneStatus)}
                      </span>
                    </div>

                    {milestone.buyerRemarks && (
                      <div className="buyer-production-milestone-info">
                        <strong>Previous buyer remarks</strong>
                        <p>{milestone.buyerRemarks}</p>
                      </div>
                    )}

                    <div className="buyer-production-milestone-dates">
                      <span>
                        Latest submission: {formatDate(milestone.submittedAt)}
                      </span>
                      <span>
                        Latest review: {formatDate(milestone.reviewedAt)}
                      </span>
                    </div>

                    <div className="buyer-production-submissions">
                      <h5>Manufacturer submissions</h5>

                      {history?.error ? (
                        <p className="buyer-production-inline-error">
                          {history.error}
                        </p>
                      ) : submissions.length === 0 ? (
                        <p className="buyer-production-no-submissions">
                          No submissions received for this milestone yet.
                        </p>
                      ) : (
                        submissions.map((submission) => {
                          const submissionFiles =
                            evidenceFiles[submission.submissionId]?.files || [];

                          const isPending =
                            submission.submissionStatus === "SUBMITTED";

                          const isReviewing =
                            reviewLoading[submission.submissionId];

                          return (
                            <div
                              className="buyer-production-submission-card"
                              key={submission.submissionId}
                            >
                              <div className="buyer-production-submission-header">
                                <div>
                                  <strong>
                                    Submission #{submission.submissionNumber}
                                  </strong>
                                  <span>
                                    Submitted: {formatDate(submission.submittedAt)}
                                  </span>
                                </div>

                                <span
                                  className={`buyer-production-status milestone-${getStatusClass(
                                    submission.submissionStatus
                                  )}`}
                                >
                                  {formatMilestoneName(
                                    submission.submissionStatus
                                  )}
                                </span>
                              </div>

                              <div className="buyer-production-milestone-info">
                                <strong>Manufacturer's notes</strong>
                                <p>{submission.manufacturerNotes || "No notes provided."}</p>
                              </div>

                              <div className="buyer-production-evidence">
                                <strong>Uploaded evidence</strong>

                                {evidenceFiles[submission.submissionId]?.error ? (
                                  <p className="buyer-production-inline-error">
                                    {evidenceFiles[submission.submissionId].error}
                                  </p>
                                ) : submissionFiles.length === 0 ? (
                                  <p>No evidence files attached.</p>
                                ) : (
                                  submissionFiles.map((file) => (
                                    <div
                                      className="buyer-production-evidence-file"
                                      key={file.evidenceId}
                                    >
                                      <FileText size={17} />
                                      <span>{file.originalFileName}</span>

                                      <button
                                        type="button"
                                        onClick={() => downloadEvidence(file)}
                                        disabled={downloadLoading[file.evidenceId]}
                                      >
                                        <Download size={15} />
                                        {downloadLoading[file.evidenceId]
                                          ? "Downloading..."
                                          : "Download"}
                                      </button>
                                    </div>
                                  ))
                                )}
                              </div>

                              {submission.buyerRemarks && (
                                <div className="buyer-production-milestone-info">
                                  <strong>Review remarks</strong>
                                  <p>{submission.buyerRemarks}</p>
                                </div>
                              )}

                              {isPending && (
                                <div className="buyer-production-review-panel">
                                  <label>
                                    Your review remarks
                                    <textarea
                                      value={
                                        reviewRemarks[submission.submissionId] || ""
                                      }
                                      onChange={(event) =>
                                        setReviewRemarks((previous) => ({
                                          ...previous,
                                          [submission.submissionId]:
                                            event.target.value
                                        }))
                                      }
                                      placeholder="Enter your observations or reason for rejection..."
                                      rows={3}
                                      maxLength={1000}
                                      disabled={isReviewing}
                                    />
                                  </label>

                                  <p className="buyer-production-review-hint">
                                    Remarks are mandatory for both approval and rejection.
                                  </p>

                                  {reviewError[submission.submissionId] && (
                                    <p className="buyer-production-inline-error">
                                      {reviewError[submission.submissionId]}
                                    </p>
                                  )}

                                  <div className="buyer-production-review-actions">
                                    <button
                                      type="button"
                                      className="buyer-production-approve-button"
                                      onClick={() =>
                                        handleReview(submission, true)
                                      }
                                      disabled={isReviewing}
                                    >
                                      <CheckCircle size={16} />
                                      {isReviewing ? "Processing..." : "Approve"}
                                    </button>

                                    <button
                                      type="button"
                                      className="buyer-production-reject-button"
                                      onClick={() =>
                                        handleReview(submission, false)
                                      }
                                      disabled={isReviewing}
                                    >
                                      <XCircle size={16} />
                                      {isReviewing ? "Processing..." : "Reject"}
                                    </button>
                                  </div>
                                </div>
                              )}

                              {!isPending && (
                                <p className="buyer-production-review-complete">
                                  This submission has already been reviewed.
                                </p>
                              )}
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      ) : (
        <>
          <div className="buyer-production-summary">
            <div className="buyer-production-summary-icon">
              <Factory size={21} />
            </div>

            <div>
              <span>Confirmed orders</span>
              <strong>{confirmedOrders.length}</strong>
            </div>
          </div>

          <div className="buyer-production-toolbar">
            <div className="buyer-production-search">
              <Search size={17} />
              <input
                type="text"
                placeholder="Search by order ID or component..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>
          </div>

          {loading ? (
            <div className="buyer-production-message">
              Loading your confirmed orders...
            </div>
          ) : error ? (
            <div className="buyer-production-error">
              <AlertCircle size={18} />
              <span>{error}</span>
              <button type="button" onClick={fetchOrders}>
                Retry
              </button>
            </div>
          ) : filteredOrders.length === 0 ? (
            <div className="buyer-production-empty">
              <Factory size={32} />
              <h3>No confirmed orders found</h3>
              <p>
                Orders will appear here after both parties accept the contract.
              </p>
            </div>
          ) : (
            <div className="buyer-production-order-list">
              {filteredOrders.map((order) => (
                <div
                  className="buyer-production-order-card"
                  key={order.orderId}
                >
                  <div className="buyer-production-order-main">
                    <div>
                      <span className="buyer-production-order-id">
                        ORDER #{order.orderId}
                      </span>

                      <h3>
                        {order.componentName ||
                          `Order #${order.orderId}`}
                      </h3>

                      <p>
                        <Clock size={14} />
                        Confirmed on {formatDate(order.createdAt)}
                      </p>
                    </div>

                    <span className="buyer-production-status">
                      CONFIRMED
                    </span>
                  </div>

                  <div className="buyer-production-order-footer">
                    <span>Quotation #{order.quotationId}</span>

                    <button
                      type="button"
                      className="buyer-production-view-button"
                      onClick={() => fetchMilestones(order)}
                    >
                      View production details
                      <ChevronDown size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default ProductionTracking;
