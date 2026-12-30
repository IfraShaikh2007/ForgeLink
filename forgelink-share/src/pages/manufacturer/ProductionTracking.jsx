
import React, { useEffect, useState } from "react";
import {
  Factory,
  RefreshCw,
  Search,
  AlertCircle,
  ArrowLeft,
  Upload,
  FileText,
  CheckCircle,
  Clock,
  MessageSquare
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

  const [selectedMilestone, setSelectedMilestone] = useState(null);
  const [notes, setNotes] = useState("");
  const [files, setFiles] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState("");
  const [submitError, setSubmitError] = useState("");

  const [submissionHistory, setSubmissionHistory] = useState({});
  const [historyLoading, setHistoryLoading] = useState(false);

  const [productionStages, setProductionStages] = useState({});
  const [stageNotes, setStageNotes] = useState({});
  const [updatingStage, setUpdatingStage] = useState({});

  // Load manufacturer orders
  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await apiClient.get("/manufacturer/orders");

      const data = Array.isArray(response.data)
        ? response.data
        : response.data?.orders || [];

      setOrders(data);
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

  // Load milestones, actual production stage and submission history
  const fetchMilestones = async (order) => {
    try {
      setMilestonesLoading(true);
      setMilestonesError("");

      const response = await apiClient.get(
        `/orders/${order.orderId}/production/milestones`
      );

      const data = Array.isArray(response.data)
        ? response.data
        : response.data?.milestones || [];

      setMilestones(data);

      const trackingResponse = await apiClient.get(
        `/orders/${order.orderId}/production`
      );

      setProductionStages(prev => ({
        ...prev,
        [order.orderId]: trackingResponse.data.currentStage
      }));

      setHistoryLoading(true);

      const historyResults = await Promise.all(
        data.map(async (milestone) => {
          try {
            const historyResponse = await apiClient.get(
              `/orders/${order.orderId}/production/milestones/${milestone.milestoneId}/submissions`
            );

            return {
              milestoneId: milestone.milestoneId,
              submissions: Array.isArray(historyResponse.data)
                ? historyResponse.data
                : []
            };
          } catch (historyError) {
            console.error(
              "Unable to load milestone submission history:",
              historyError
            );

            return {
              milestoneId: milestone.milestoneId,
              submissions: [],
              error:
                historyError.response?.data?.message ||
                "Unable to load submission history."
            };
          }
        })
      );

      const historyMap = {};

      historyResults.forEach((result) => {
        historyMap[result.milestoneId] = result;
      });

      setSubmissionHistory(historyMap);
    } catch (err) {
      console.error("Unable to load production milestones:", err);

      setMilestonesError(
        err.response?.data?.message ||
        "Unable to load production milestones."
      );
    } finally {
      setMilestonesLoading(false);
      setHistoryLoading(false);
    }
  };

  // Open order details
  const openOrder = async (order) => {
    setSelectedOrder(order);
    setSelectedMilestone(null);
    setNotes("");
    setFiles([]);
    setSubmitMessage("");
    setSubmitError("");
    setSubmissionHistory({});

    await fetchMilestones(order);
  };

  // Open the submission form for the selected milestone
  const handleMilestoneSelection = (milestone, event) => {
    event?.preventDefault();
    event?.stopPropagation();

    console.log(
      "Opening submission form for milestone:",
      milestone.milestoneId
    );

    setSelectedMilestone(milestone);
    setNotes("");
    setFiles([]);
    setSubmitMessage("");
    setSubmitError("");
  };

  // Update actual production stage
  const handleStageUpdate = async (orderId, newStage) => {
    try {
      setUpdatingStage(prev => ({
        ...prev,
        [orderId]: true
      }));

      const response = await apiClient.put(
        `/orders/${orderId}/production/stage`,
        {
          newStage,
          notes: stageNotes[orderId] || ""
        }
      );

      setProductionStages(prev => ({
        ...prev,
        [orderId]: response.data.currentStage
      }));

      setStageNotes(prev => ({
        ...prev,
        [orderId]: ""
      }));

      alert("Production stage updated successfully.");

      await fetchMilestones(selectedOrder);
    } catch (error) {
      console.error("Production stage update error:", error);

      alert(
        error.response?.data?.message ||
        error.response?.data?.detail ||
        "Unable to update production stage."
      );
    } finally {
      setUpdatingStage(prev => ({
        ...prev,
        [orderId]: false
      }));
    }
  };

  // Submit milestone update
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!selectedOrder || !selectedMilestone) {
      setSubmitError("Please select a milestone.");
      return;
    }

    if (!notes.trim()) {
      setSubmitError("Production notes are required.");
      return;
    }

    try {
      setSubmitting(true);
      setSubmitError("");
      setSubmitMessage("");

      const response = await apiClient.post(
        `/orders/${selectedOrder.orderId}/production/milestones/${selectedMilestone.milestoneId}/submissions`,
        {
          milestoneName: selectedMilestone.milestoneName,
          manufacturerNotes: notes.trim()
        }
      );

      const submissionId =
        response.data?.submissionId ??
        response.data?.submission?.submissionId;

      if (!submissionId && files.length > 0) {
        throw new Error(
          "The submission response did not contain a submission ID. Check milestone history before trying again."
        );
      }

      let uploadFailed = false;

      if (submissionId) {
        for (const file of files) {
          const formData = new FormData();
          formData.append("file", file);

          try {
            await apiClient.post(
              `/production/submissions/${submissionId}/evidence`,
              formData
            );
          } catch (uploadError) {
            uploadFailed = true;
            console.error("Evidence upload failed:", uploadError);
            break;
          }
        }
      }

      setSubmitMessage(
        uploadFailed
          ? "Milestone submitted, but an evidence upload failed. Check the submission history."
          : "Milestone submitted successfully for buyer review."
      );

      setSelectedMilestone(null);
      setNotes("");
      setFiles([]);

      await fetchMilestones(selectedOrder);
    } catch (err) {
      console.error("Milestone submission failed:", err);

      setSubmitError(
        err.response?.data?.message ||
        err.response?.data?.detail ||
        err.message ||
        "Unable to submit milestone."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const confirmedOrders = orders.filter(
    order => order.orderStatus === "CONFIRMED"
  );

  const filteredOrders = confirmedOrders.filter(order => {
    const searchText = search.toLowerCase();

    return (
      String(order.orderId).includes(searchText) ||
      (order.componentName || "").toLowerCase().includes(searchText)
    );
  });

  const formatMilestoneName = (name) => {
    return (name || "")
      .replaceAll("_", " ")
      .toLowerCase()
      .replace(/\b\w/g, letter => letter.toUpperCase());
  };

  const formatStatus = (status) => {
    return (status || "NOT_STARTED").replaceAll("_", " ");
  };

  const formatDate = (date) => {
    if (!date) return "N/A";
    return new Date(date).toLocaleString("en-IN");
  };

  const getStatusClass = (status) => {
    return (status || "NOT_STARTED")
      .toLowerCase()
      .replaceAll("_", "-");
  };

  const approvedMilestoneCount = milestones.filter(
    milestone => milestone.milestoneStatus === "APPROVED"
  ).length;

  const currentMilestone = milestones.find(
    milestone => milestone.milestoneStatus !== "APPROVED"
  );

  const currentStageName = currentMilestone
    ? formatMilestoneName(currentMilestone.milestoneName)
    : milestones.length > 0
      ? "Ready for dispatch"
      : "Awaiting production milestones";

  const productionProgress = milestones.length
    ? Math.round(
        (approvedMilestoneCount / milestones.length) * 100
      )
    : 0;

  // ORDER DETAILS PAGE
  if (selectedOrder) {
    const actualProductionStage =
      productionStages[selectedOrder.orderId] || "NOT_STARTED";

    return (
      <div className="production-page">

        <button
          type="button"
          className="production-refresh"
          onClick={() => {
            setSelectedOrder(null);
            setSelectedMilestone(null);
            setSubmitMessage("");
            setSubmitError("");
          }}
        >
          <ArrowLeft size={16} />
          Back to orders
        </button>

        <div className="production-header">
          <div>
            <p className="production-eyebrow">
              MANUFACTURING OPERATIONS
            </p>

            <h1>Order #{selectedOrder.orderId}</h1>

            <p className="production-subtitle">
              {selectedOrder.componentName || "Production tracking"}
            </p>
          </div>

          <button
            type="button"
            className="production-refresh"
            onClick={() => fetchMilestones(selectedOrder)}
            disabled={milestonesLoading}
          >
            <RefreshCw size={16} />
            Refresh milestones
          </button>
        </div>

        {!milestonesLoading && milestones.length > 0 && (
          <section
            className="production-overview-card"
            aria-label="Production progress"
          >
            <div className="production-overview-top">
              <div>
                <p className="production-card-eyebrow">
                  CURRENT MILESTONE
                </p>

                <h2>{currentStageName}</h2>

                <p className="production-overview-description">
                  {currentMilestone
                    ? currentMilestone.milestoneStatus === "REWORK_REQUIRED"
                      ? "Buyer feedback requires corrective work before this milestone can be approved."
                      : currentMilestone.milestoneStatus === "NOT_STARTED"
                        ? "This milestone is waiting for the manufacturer to submit an update."
                        : "This milestone is currently awaiting review."
                    : "Every production milestone has been approved."}
                </p>
              </div>

              <div className="production-progress-number">
                <strong>{productionProgress}%</strong>
                <span>approved</span>
              </div>
            </div>

            <div
              className="production-progress-track"
              role="progressbar"
              aria-valuenow={productionProgress}
              aria-valuemin="0"
              aria-valuemax="100"
              aria-label="Approved production milestones"
            >
              <span style={{ width: `${productionProgress}%` }} />
            </div>

            <div className="production-progress-steps">
              {milestones.map((milestone, index) => {
                const isApproved =
                  milestone.milestoneStatus === "APPROVED";

                const isCurrent =
                  currentMilestone?.milestoneId === milestone.milestoneId;

                return (
                  <div
                    className={`production-progress-step ${
                      isApproved ? "is-approved" : ""
                    } ${isCurrent ? "is-current" : ""}`}
                    key={milestone.milestoneId}
                  >
                    <span className="production-step-marker">
                      {isApproved
                        ? <CheckCircle size={15} />
                        : index + 1}
                    </span>

                    <span>
                      {formatMilestoneName(milestone.milestoneName)}
                    </span>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* ACTUAL PRODUCTION STAGE */}
        <section className="production-overview-card">
          <div className="production-overview-top">
            <div>
              <p className="production-card-eyebrow">
                BACKEND PRODUCTION STAGE
              </p>

              <h2>{formatMilestoneName(actualProductionStage)}</h2>

              <p className="production-overview-description">
                This is the actual production stage used by the shipment
                creation process.
              </p>
            </div>
          </div>

          <label>Stage update notes</label>

          <textarea
            value={stageNotes[selectedOrder.orderId] || ""}
            onChange={e =>
              setStageNotes(prev => ({
                ...prev,
                [selectedOrder.orderId]: e.target.value
              }))
            }
            placeholder="Enter notes about this production stage..."
            rows={3}
            maxLength={2000}
          />

          <div className="production-form-actions">
            {actualProductionStage === "NOT_STARTED" && (
              <button
                type="button"
                className="production-submit-button"
                disabled={updatingStage[selectedOrder.orderId]}
                onClick={() =>
                  handleStageUpdate(
                    selectedOrder.orderId,
                    "RAW_MATERIAL_PREPARATION"
                  )
                }
              >
                Start raw material preparation
              </button>
            )}

            {actualProductionStage === "RAW_MATERIAL_PREPARATION" && (
              <button
                type="button"
                className="production-submit-button"
                disabled={updatingStage[selectedOrder.orderId]}
                onClick={() =>
                  handleStageUpdate(
                    selectedOrder.orderId,
                    "PRODUCTION_STARTED"
                  )
                }
              >
                Start production
              </button>
            )}

            {actualProductionStage === "PRODUCTION_STARTED" && (
              <button
                type="button"
                className="production-submit-button"
                disabled={updatingStage[selectedOrder.orderId]}
                onClick={() =>
                  handleStageUpdate(
                    selectedOrder.orderId,
                    "QUALITY_INSPECTION"
                  )
                }
              >
                Move to quality inspection
              </button>
            )}

            {actualProductionStage === "QUALITY_INSPECTION" && (
              <>
                <button
                  type="button"
                  className="production-submit-button"
                  disabled={updatingStage[selectedOrder.orderId]}
                  onClick={() =>
                    handleStageUpdate(
                      selectedOrder.orderId,
                      "REWORK"
                    )
                  }
                >
                  Move to rework
                </button>

                <button
                  type="button"
                  className="production-submit-button"
                  disabled={updatingStage[selectedOrder.orderId]}
                  onClick={() =>
                    handleStageUpdate(
                      selectedOrder.orderId,
                      "READY_FOR_DISPATCH"
                    )
                  }
                >
                  Mark ready for dispatch
                </button>
              </>
            )}

            {actualProductionStage === "REWORK" && (
              <>
                <button
                  type="button"
                  className="production-submit-button"
                  disabled={updatingStage[selectedOrder.orderId]}
                  onClick={() =>
                    handleStageUpdate(
                      selectedOrder.orderId,
                      "RAW_MATERIAL_PREPARATION"
                    )
                  }
                >
                  Restart preparation
                </button>

                <button
                  type="button"
                  className="production-submit-button"
                  disabled={updatingStage[selectedOrder.orderId]}
                  onClick={() =>
                    handleStageUpdate(
                      selectedOrder.orderId,
                      "PRODUCTION_STARTED"
                    )
                  }
                >
                  Restart production
                </button>

                <button
                  type="button"
                  className="production-submit-button"
                  disabled={updatingStage[selectedOrder.orderId]}
                  onClick={() =>
                    handleStageUpdate(
                      selectedOrder.orderId,
                      "QUALITY_INSPECTION"
                    )
                  }
                >
                  Return to quality inspection
                </button>
              </>
            )}

            {actualProductionStage === "READY_FOR_DISPATCH" && (
              <p>
                Production stage completed. The shipment can be created
                once the READY_FOR_DISPATCH milestone is also approved.
              </p>
            )}

            {updatingStage[selectedOrder.orderId] && (
              <span>Updating production stage...</span>
            )}
          </div>
        </section>

        {submitMessage && (
          <div className="production-success">
            <CheckCircle size={18} />
            {submitMessage}
          </div>
        )}

        {milestonesError && (
          <div className="production-error">
            <AlertCircle size={18} />
            {milestonesError}
          </div>
        )}

        {milestonesLoading ? (
          <div className="production-state">
            Loading milestones...
          </div>
        ) : (
          <>
            <h2 className="production-section-title">
              Production milestones
            </h2>

            {historyLoading && (
              <div className="production-state">
                Loading submission history...
              </div>
            )}

            <div className="production-milestone-list">
              {milestones.map(milestone => {
                const canSubmit = [
                  "NOT_STARTED",
                  "REWORK_REQUIRED"
                ].includes(milestone.milestoneStatus);

                const history =
                  submissionHistory[milestone.milestoneId];

                const submissions = history?.submissions || [];

                const latestSubmission = submissions.length > 0
                  ? submissions.reduce((latest, current) =>
                      current.submissionNumber > latest.submissionNumber
                        ? current
                        : latest
                    )
                  : null;

                const manufacturerUpdate =
                  milestone.manufacturerNotes ||
                  latestSubmission?.manufacturerNotes;

                const buyerFeedback =
                  milestone.buyerRemarks ||
                  latestSubmission?.buyerRemarks;

                const isCurrentMilestone =
                  currentMilestone?.milestoneId === milestone.milestoneId;

                const isSelected =
                  selectedMilestone?.milestoneId === milestone.milestoneId;

                return (
                  <div
                    className={`production-milestone-card ${
                      isCurrentMilestone ? "is-current-milestone" : ""
                    }`}
                    key={milestone.milestoneId}
                  >
                    <div className="production-milestone-heading">
                      <div>
                        <span className="production-order-id">
                          MILESTONE #{milestone.milestoneId}
                        </span>

                        <h3>
                          {formatMilestoneName(milestone.milestoneName)}
                        </h3>

                        {isCurrentMilestone && (
                          <span className="production-current-label">
                            <span /> CURRENT STAGE
                          </span>
                        )}
                      </div>

                      <span
                        className={`production-status status-${getStatusClass(
                          milestone.milestoneStatus
                        )}`}
                      >
                        {formatStatus(milestone.milestoneStatus)}
                      </span>
                    </div>

                    <div className="production-feedback-grid">
                      <section className="production-feedback-card manufacturer-feedback">
                        <div className="production-feedback-heading">
                          <span className="production-feedback-icon">
                            <Factory size={16} />
                          </span>

                          <div>
                            <strong>Manufacturer update</strong>
                            <span>
                              Production notes from the manufacturer
                            </span>
                          </div>
                        </div>

                        <p>
                          {manufacturerUpdate ||
                            "No production update has been submitted yet."}
                        </p>
                      </section>

                      <section
                        className={`production-feedback-card buyer-feedback ${
                          milestone.milestoneStatus === "REWORK_REQUIRED"
                            ? "buyer-feedback-warning"
                            : ""
                        }`}
                      >
                        <div className="production-feedback-heading">
                          <span className="production-feedback-icon">
                            <MessageSquare size={16} />
                          </span>

                          <div>
                            <strong>Buyer feedback</strong>
                            <span>
                              {milestone.reviewedAt
                                ? `Reviewed ${formatDate(milestone.reviewedAt)}`
                                : latestSubmission?.reviewedAt
                                  ? `Reviewed ${formatDate(latestSubmission.reviewedAt)}`
                                  : "Waiting for buyer review"}
                            </span>
                          </div>
                        </div>

                        <p>
                          {buyerFeedback ||
                            (milestone.milestoneStatus === "REWORK_REQUIRED"
                              ? "The buyer requested rework but did not add written remarks."
                              : "No buyer feedback has been provided yet.")}
                        </p>
                      </section>
                    </div>

                    <div className="production-milestone-dates">
                      <span>
                        Submitted: {formatDate(
                          milestone.submittedAt || latestSubmission?.submittedAt
                        )}
                      </span>

                      <span>
                        Reviewed: {formatDate(
                          milestone.reviewedAt || latestSubmission?.reviewedAt
                        )}
                      </span>
                    </div>

                    <details className="production-submission-history">
                      <summary>
                        <span>
                          <strong>Submission history</strong>
                          <small>
                            {submissions.length}{" "}
                            {submissions.length === 1
                              ? "submission"
                              : "submissions"}{" "}
                            · View previous updates and buyer decisions
                          </small>
                        </span>

                        <span className="production-history-chevron">
                          View history
                        </span>
                      </summary>

                      <div className="production-history-content">
                        {history?.error ? (
                          <p className="production-error">
                            {history.error}
                          </p>
                        ) : submissions.length === 0 ? (
                          <p className="production-history-empty">
                            No previous submissions found.
                          </p>
                        ) : (
                          submissions.map(submission => (
                            <article
                              className="production-submission-card"
                              key={submission.submissionId}
                            >
                              <div className="production-submission-heading">
                                <strong>
                                  Submission #{submission.submissionNumber}
                                </strong>

                                <span
                                  className={`production-status status-${getStatusClass(
                                    submission.submissionStatus
                                  )}`}
                                >
                                  {formatStatus(submission.submissionStatus)}
                                </span>
                              </div>

                              <div className="production-history-feedback">
                                <div>
                                  <span className="production-history-label">
                                    MANUFACTURER UPDATE
                                  </span>

                                  <p>
                                    {submission.manufacturerNotes ||
                                      "No notes provided."}
                                  </p>
                                </div>

                                <div
                                  className={`production-history-buyer ${
                                    submission.submissionStatus === "REJECTED"
                                      ? "is-rejected"
                                      : ""
                                  }`}
                                >
                                  <span className="production-history-label">
                                    BUYER FEEDBACK
                                  </span>

                                  <p>
                                    {submission.buyerRemarks ||
                                      (submission.submissionStatus === "PENDING"
                                        ? "Awaiting buyer review."
                                        : "No buyer remarks recorded.")}
                                  </p>
                                </div>
                              </div>

                              <div className="production-submission-date">
                                <Clock size={14} />
                                Submitted: {formatDate(submission.submittedAt)}

                                {submission.reviewedAt && (
                                  <span>
                                    {" "}· Reviewed:{" "}
                                    {formatDate(submission.reviewedAt)}
                                  </span>
                                )}
                              </div>
                            </article>
                          ))
                        )}
                      </div>
                    </details>

                    {canSubmit && (
                      <button
                        type="button"
                        className="production-submit-button"
                        onClick={(event) =>
                          handleMilestoneSelection(milestone, event)
                        }
                      >
                        {milestone.milestoneStatus === "REWORK_REQUIRED"
                          ? "Submit rework"
                          : "Submit milestone"}
                      </button>
                    )}

                    {/* FORM NOW APPEARS DIRECTLY BELOW THE SELECTED CARD */}
                    {isSelected && (
                      <div className="production-submit-panel">
                        <h2>
                          {selectedMilestone.milestoneStatus === "REWORK_REQUIRED"
                            ? "Submit rework"
                            : "Submit milestone"}
                        </h2>

                        <p>
                          {formatMilestoneName(
                            selectedMilestone.milestoneName
                          )}
                        </p>

                        {selectedMilestone.milestoneStatus === "REWORK_REQUIRED" && (
                          <div className="production-rework-feedback">
                            <strong>
                              Review the buyer's remarks before resubmitting
                            </strong>

                            <p>
                              {selectedMilestone.buyerRemarks ||
                                "Please review the previous submission and correct the identified issues."}
                            </p>
                          </div>
                        )}

                        <form onSubmit={handleSubmit}>
                          <label>Updated production notes *</label>

                          <textarea
                            value={notes}
                            onChange={e => setNotes(e.target.value)}
                            placeholder="Describe the corrective work completed, updated measurements and inspection results..."
                            rows={5}
                            maxLength={2000}
                            required
                          />

                          <label>
                            Supporting evidence (photos or documents)
                          </label>

                          <div className="production-file-input">
                            <Upload size={18} />

                            <input
                              type="file"
                              multiple
                              accept=".jpg,.jpeg,.png,image/jpeg,image/png"
                              onChange={e =>
                                setFiles(Array.from(e.target.files || []))
                              }
                            />
                          </div>

                          {files.length > 0 && (
                            <div className="production-selected-files">
                              {files.map((file, index) => (
                                <p key={`${file.name}-${index}`}>
                                  <FileText size={15} />
                                  {file.name}
                                </p>
                              ))}
                            </div>
                          )}

                          {submitError && (
                            <div className="production-error">
                              <AlertCircle size={17} />
                              {submitError}
                            </div>
                          )}

                          <div className="production-form-actions">
                            <button
                              type="button"
                              className="production-cancel-button"
                              onClick={() => {
                                setSelectedMilestone(null);
                                setNotes("");
                                setFiles([]);
                                setSubmitError("");
                              }}
                              disabled={submitting}
                            >
                              Cancel
                            </button>

                            <button
                              type="submit"
                              className="production-submit-button"
                              disabled={submitting}
                            >
                              {submitting
                                ? "Submitting..."
                                : selectedMilestone.milestoneStatus === "REWORK_REQUIRED"
                                  ? "Submit rework for review"
                                  : "Submit for buyer review"}
                            </button>
                          </div>
                        </form>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
    );
  }

  // MAIN PRODUCTION ORDERS PAGE
  return (
    <div className="production-page">
      <div className="production-header">
        <div>
          <p className="production-eyebrow">
            MANUFACTURING OPERATIONS
          </p>

          <h1>Production Tracking</h1>

          <p className="production-subtitle">
            Manage production progress and submit milestone updates to buyers.
          </p>
        </div>

        <button
          type="button"
          className="production-refresh"
          onClick={fetchOrders}
          disabled={loading}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      <div className="production-summary">
        <div className="production-summary-icon">
          <Factory size={22} />
        </div>

        <div>
          <span>Confirmed orders</span>
          <strong>{confirmedOrders.length}</strong>
        </div>
      </div>

      <div className="production-toolbar">
        <div className="production-search">
          <Search size={17} />

          <input
            type="text"
            placeholder="Search by order ID or component..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
      </div>

      {loading ? (
        <div className="production-state">
          Loading confirmed orders...
        </div>
      ) : error ? (
        <div className="production-error">
          <AlertCircle size={18} />
          {error}
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="production-empty">
          <Factory size={30} />
          <h3>No confirmed orders found</h3>
          <p>
            Confirmed orders will appear here when they are ready for
            production tracking.
          </p>
        </div>
      ) : (
        <div className="production-order-list">
          {filteredOrders.map(order => (
            <div
              className="production-order-card"
              key={order.orderId}
            >
              <div className="production-order-main">
                <div>
                  <span className="production-order-id">
                    ORDER #{order.orderId}
                  </span>

                  <h3>
                    {order.componentName || `Order #${order.orderId}`}
                  </h3>

                  <p>
                    Confirmed order ·{" "}
                    {order.createdAt
                      ? new Date(order.createdAt).toLocaleDateString()
                      : "Date unavailable"}
                  </p>
                </div>

                <span className="production-status">
                  CONFIRMED
                </span>
              </div>

              <div className="production-order-footer">
                <span>
                  Production tracking is available for this order.
                </span>

                <button
                  type="button"
                  className="production-submit-button"
                  onClick={() => openOrder(order)}
                >
                  View production details
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default ProductionTracking;
