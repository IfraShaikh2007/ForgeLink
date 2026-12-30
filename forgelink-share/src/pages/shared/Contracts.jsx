
import React, { useEffect, useState } from "react";

import {
  FileText,
  Download,
  RefreshCw,
  Clock,
  CheckCircle,
  AlertCircle,
  X,
  Send,
  Check,
  XCircle,
  History
} from "lucide-react";

import apiClient from "../../api/apiClient";
import "./Contracts.css";

const initialAmendmentData = {
  componentName: "",
  description: "",
  material: "",
  dimensions: "",
  tolerances: "",
  quantity: "",
  unitPrice: "",
  batchLeadTimeDays: "",
  requiredDeliveryDate: "",
  deliveryCity: "",
  deliveryState: "",
  deliveryCountry: "",
  productionNotes: "",
  technicalComments: "",
  inspectionRequirements: ""
};

function Contracts() {
  const currentPath = window.location.pathname;
  const isBuyer = currentPath.startsWith("/buyer");

  const ordersEndpoint = isBuyer
    ? "/buyer/orders"
    : "/manufacturer/orders";

  const [contracts, setContracts] = useState([]);
  const [amendmentsByOrder, setAmendmentsByOrder] = useState({});

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showAmendmentForm, setShowAmendmentForm] = useState(false);
  const [selectedOrderId, setSelectedOrderId] = useState(null);
  const [amendmentReason, setAmendmentReason] = useState("");
  const [amendmentData, setAmendmentData] = useState(initialAmendmentData);
  const [submitting, setSubmitting] = useState(false);

  const [selectedDecision, setSelectedDecision] = useState(null);
  const [decisionReason, setDecisionReason] = useState("");
  const [decisionSubmitting, setDecisionSubmitting] = useState(false);

  const [acceptingContractId, setAcceptingContractId] = useState(null);

  // --------------------------------------------------
  // FETCH CONTRACT VERSIONS AND AMENDMENT HISTORY
  // --------------------------------------------------

  const fetchContracts = async () => {
    try {
      setLoading(true);
      setError("");

      const ordersResponse = await apiClient.get(ordersEndpoint);
      const orderList = ordersResponse.data;

      const results = await Promise.all(
        orderList.map(async (order) => {
          const [contractsResult, amendmentsResult] =
            await Promise.allSettled([
              apiClient.get(
                `/orders/${order.orderId}/contract/versions`
              ),
              apiClient.get(
                `/orders/${order.orderId}/contract/amendments`
              )
            ]);

          const orderContracts =
            contractsResult.status === "fulfilled"
              ? contractsResult.value.data.map((contract) => ({
                  ...contract,
                  orderId: order.orderId,
                  componentName: order.componentName
                }))
              : [];

          const orderAmendments =
            amendmentsResult.status === "fulfilled"
              ? amendmentsResult.value.data
              : [];

          if (contractsResult.status === "rejected") {
            console.error(
              `Could not load contracts for order ${order.orderId}`,
              contractsResult.reason
            );
          }

          if (amendmentsResult.status === "rejected") {
            console.error(
              `Could not load amendments for order ${order.orderId}`,
              amendmentsResult.reason
            );
          }

          return {
            orderId: order.orderId,
            contracts: orderContracts,
            amendments: orderAmendments
          };
        })
      );

      setContracts(
        results.flatMap((result) => result.contracts)
      );

      const amendmentMap = {};

      results.forEach((result) => {
        amendmentMap[result.orderId] = result.amendments;
      });

      setAmendmentsByOrder(amendmentMap);

    } catch (err) {
      console.error("Error fetching contracts:", err);
      setError("Unable to load contracts. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchContracts();
  }, []);

  // --------------------------------------------------
  // DOWNLOAD CONTRACT PDF
  // --------------------------------------------------

  const downloadContract = async (orderId, version) => {
    try {
      const response = await apiClient.get(
        `/orders/${orderId}/contract/versions/${version}/download`,
        { responseType: "blob" }
      );

      const fileUrl = window.URL.createObjectURL(
        new Blob([response.data], { type: "application/pdf" })
      );

      const link = document.createElement("a");

      link.href = fileUrl;
      link.download =
        `ForgeLink-Contract-Order-${orderId}-V${version}.pdf`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(fileUrl);

    } catch (err) {
      console.error("Download error:", err);
      alert("Unable to download this contract.");
    }
  };

  // --------------------------------------------------
  // AMENDMENT FORM
  // --------------------------------------------------

  const openAmendmentForm = (orderId) => {
    setSelectedOrderId(orderId);
    setAmendmentReason("");
    setAmendmentData({ ...initialAmendmentData });
    setShowAmendmentForm(true);
    setSelectedDecision(null);
  };

  const closeAmendmentForm = () => {
    if (submitting) return;

    setShowAmendmentForm(false);
    setSelectedOrderId(null);
    setAmendmentReason("");
    setAmendmentData({ ...initialAmendmentData });
  };

  const handleAmendmentChange = (field, value) => {
    setAmendmentData((previous) => ({
      ...previous,
      [field]: value
    }));
  };

  const submitAmendment = async (event) => {
    event.preventDefault();

    if (!amendmentReason.trim()) {
      alert("Please provide an amendment reason.");
      return;
    }

    const payload = {
      amendmentReason: amendmentReason.trim()
    };

    Object.entries(amendmentData).forEach(([key, value]) => {
      if (value.trim() !== "") {
        if (
          ["quantity", "batchLeadTimeDays", "unitPrice"].includes(key)
        ) {
          payload[key] = Number(value);
        } else {
          payload[key] = value.trim();
        }
      }
    });

    if (Object.keys(payload).length === 1) {
      alert("Please enter at least one contract field to change.");
      return;
    }

    if (
      (payload.quantity !== undefined && payload.quantity <= 0) ||
      (payload.unitPrice !== undefined && payload.unitPrice <= 0) ||
      (payload.batchLeadTimeDays !== undefined &&
        payload.batchLeadTimeDays <= 0)
    ) {
      alert("Quantity, unit price and lead time must be greater than zero.");
      return;
    }

    try {
      setSubmitting(true);

      await apiClient.post(
        `/orders/${selectedOrderId}/contract/amendments`,
        payload
      );

      alert("Amendment proposal submitted successfully.");

      setShowAmendmentForm(false);
      setSelectedOrderId(null);
      setAmendmentReason("");
      setAmendmentData({ ...initialAmendmentData });

      await fetchContracts();

    } catch (err) {
      console.error("Amendment submission error:", err);

      alert(
        err.response?.data?.message ||
        "Unable to submit amendment. Please try again."
      );

    } finally {
      setSubmitting(false);
    }
  };

  // --------------------------------------------------
  // AMENDMENT DECISION FORM
  // --------------------------------------------------

  const openDecisionForm = (orderId, amendment, approved) => {
    setSelectedDecision({
      orderId,
      amendmentId: amendment.amendmentId,
      approved
    });

    setDecisionReason("");
    setShowAmendmentForm(false);
  };

  const closeDecisionForm = () => {
    if (decisionSubmitting) return;

    setSelectedDecision(null);
    setDecisionReason("");
  };

  const submitAmendmentDecision = async (event) => {
    event.preventDefault();

    if (!decisionReason.trim()) {
      alert("Please provide a response reason.");
      return;
    }

    try {
      setDecisionSubmitting(true);

      await apiClient.post(
        `/orders/${selectedDecision.orderId}/contract/amendments/${selectedDecision.amendmentId}/decision`,
        {
          approved: selectedDecision.approved,
          responseReason: decisionReason.trim()
        }
      );

      alert(
        selectedDecision.approved
          ? "Amendment approved. A new contract version has been generated."
          : "Amendment rejected."
      );

      setSelectedDecision(null);
      setDecisionReason("");

      await fetchContracts();

    } catch (err) {
      console.error("Amendment decision error:", err);

      alert(
        err.response?.data?.message ||
        "Unable to process amendment decision."
      );

    } finally {
      setDecisionSubmitting(false);
    }
  };

  // --------------------------------------------------
  // ACCEPT CONTRACT VERSION
  // --------------------------------------------------

  const acceptContract = async (orderId, contractId) => {
    const confirmed = window.confirm(
      "Are you sure you want to accept this contract version? Your acceptance will be recorded."
    );

    if (!confirmed) return;

    try {
      setAcceptingContractId(contractId);

      await apiClient.post(
        `/orders/${orderId}/contract/accept`
      );

      alert("Contract acceptance recorded successfully.");

      await fetchContracts();

    } catch (err) {
      console.error("Contract acceptance error:", err);

      alert(
        err.response?.data?.message ||
        "Unable to accept this contract."
      );

    } finally {
      setAcceptingContractId(null);
    }
  };

  // --------------------------------------------------
  // AMENDMENT FORM FIELDS
  // --------------------------------------------------

  const amendmentFields = [
    { name: "componentName", label: "Component Name", type: "text" },
    { name: "description", label: "Description", type: "textarea" },
    { name: "material", label: "Material", type: "text" },
    { name: "dimensions", label: "Dimensions", type: "text" },
    { name: "tolerances", label: "Tolerances", type: "text" },
    { name: "quantity", label: "Quantity", type: "number" },
    { name: "unitPrice", label: "Unit Price", type: "number" },
    {
      name: "batchLeadTimeDays",
      label: "Batch Lead Time (Days)",
      type: "number"
    },
    {
      name: "requiredDeliveryDate",
      label: "Required Delivery Date",
      type: "date"
    },
    { name: "deliveryCity", label: "Delivery City", type: "text" },
    { name: "deliveryState", label: "Delivery State", type: "text" },
    { name: "deliveryCountry", label: "Delivery Country", type: "text" },
    { name: "productionNotes", label: "Production Notes", type: "textarea" },
    {
      name: "technicalComments",
      label: "Technical Comments",
      type: "textarea"
    },
    {
      name: "inspectionRequirements",
      label: "Inspection Requirements",
      type: "textarea"
    }
  ];

  // --------------------------------------------------
  // LOADING AND ERROR STATES
  // --------------------------------------------------

  if (loading) {
    return (
      <div className="contracts-loading">
        Loading contracts...
      </div>
    );
  }

  if (error) {
    return (
      <div className="contracts-page">
        <p className="contracts-error">{error}</p>

        <button onClick={fetchContracts}>
          Try Again
        </button>
      </div>
    );
  }

  // --------------------------------------------------
  // MAIN PAGE
  // --------------------------------------------------

  return (
    <div className="contracts-page">

      <div className="contracts-header">
        <div>
          <h1>Contracts</h1>
          <p>View and manage your order contract documents.</p>
        </div>

        <button
          className="contracts-refresh"
          onClick={fetchContracts}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* AMENDMENT PROPOSAL FORM */}

      {showAmendmentForm && (
        <div className="amendment-form-card">

          <div className="amendment-form-header">
            <div>
              <h2>Request Contract Amendment</h2>
              <p>
                Order #{selectedOrderId}. Enter only the fields
                you want to change.
              </p>
            </div>

            <button
              type="button"
              className="amendment-close"
              onClick={closeAmendmentForm}
              disabled={submitting}
            >
              <X size={20} />
            </button>
          </div>

          <form onSubmit={submitAmendment}>

            <div className="amendment-reason-field">
              <label>Reason for Amendment *</label>

              <textarea
                value={amendmentReason}
                onChange={(e) =>
                  setAmendmentReason(e.target.value)
                }
                placeholder="Explain why this contract amendment is required..."
                rows={3}
                maxLength={1000}
                required
              />
            </div>

            <h3>Proposed Contract Changes</h3>

            <p className="amendment-helper-text">
              Leave unchanged fields empty. Only the fields
              you enter will be proposed for modification.
            </p>

            <div className="amendment-fields-grid">
              {amendmentFields.map((field) => (
                <div
                  className="amendment-field"
                  key={field.name}
                >
                  <label>{field.label}</label>

                  {field.type === "textarea" ? (
                    <textarea
                      value={amendmentData[field.name]}
                      onChange={(e) =>
                        handleAmendmentChange(
                          field.name,
                          e.target.value
                        )
                      }
                      rows={3}
                      placeholder={`Enter new ${field.label.toLowerCase()}`}
                    />
                  ) : (
                    <input
                      type={field.type}
                      value={amendmentData[field.name]}
                      onChange={(e) =>
                        handleAmendmentChange(
                          field.name,
                          e.target.value
                        )
                      }
                      min={
                        field.type === "number" ? "0.01" : undefined
                      }
                      step={
                        field.name === "unitPrice"
                          ? "0.01"
                          : field.type === "number"
                            ? "1"
                            : undefined
                      }
                      placeholder={`Enter new ${field.label.toLowerCase()}`}
                    />
                  )}
                </div>
              ))}
            </div>

            <div className="amendment-form-actions">
              <button
                type="button"
                className="amendment-cancel-button"
                onClick={closeAmendmentForm}
                disabled={submitting}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="amendment-submit-button"
                disabled={submitting}
              >
                <Send size={16} />
                {submitting ? "Submitting..." : "Submit Amendment"}
              </button>
            </div>

          </form>
        </div>
      )}

      {/* AMENDMENT APPROVAL / REJECTION FORM */}

      {selectedDecision && (
        <div className="amendment-form-card">

          <div className="amendment-form-header">
            <div>
              <h2>
                {selectedDecision.approved
                  ? "Approve Amendment"
                  : "Reject Amendment"}
              </h2>

              <p>
                Order #{selectedDecision.orderId}
              </p>
            </div>

            <button
              type="button"
              className="amendment-close"
              onClick={closeDecisionForm}
              disabled={decisionSubmitting}
            >
              <X size={20} />
            </button>
          </div>

          <form onSubmit={submitAmendmentDecision}>

            <div className="amendment-reason-field">
              <label>Response Reason *</label>

              <textarea
                value={decisionReason}
                onChange={(e) =>
                  setDecisionReason(e.target.value)
                }
                placeholder="Explain your decision..."
                rows={4}
                maxLength={1000}
                required
              />
            </div>

            <div className="amendment-form-actions">

              <button
                type="button"
                className="amendment-cancel-button"
                onClick={closeDecisionForm}
                disabled={decisionSubmitting}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="amendment-submit-button"
                disabled={decisionSubmitting}
              >
                {selectedDecision.approved ? (
                  <Check size={16} />
                ) : (
                  <XCircle size={16} />
                )}

                {decisionSubmitting
                  ? "Submitting..."
                  : selectedDecision.approved
                    ? "Confirm Approval"
                    : "Confirm Rejection"}
              </button>

            </div>

          </form>
        </div>
      )}

      {/* CONTRACT LIST */}

      {contracts.length === 0 ? (
        <div className="contracts-empty">
          <FileText size={38} />
          <h3>No contracts available</h3>

          <p>
            Contracts will appear here once an order is created.
          </p>
        </div>
      ) : (
        <div className="contracts-list">

          {contracts.map((contract) => {
            const accepted =
              contract.contractStatus === "FULLY_ACCEPTED";

            const orderContracts = contracts.filter(
              (item) => item.orderId === contract.orderId
            );

            const latestVersion = Math.max(
              ...orderContracts.map(
                (item) => item.contractVersion
              )
            );

            const isLatestVersion =
              contract.contractVersion === latestVersion;

            const currentPartyAccepted = isBuyer
              ? contract.buyerAccepted
              : contract.manufacturerAccepted;

            const orderAmendments =
              amendmentsByOrder[contract.orderId] || [];

            const pendingAmendments =
              orderAmendments.filter(
                (amendment) =>
                  amendment.amendmentStatus === "PENDING"
              );

            return (
              <div
                className="contract-card"
                key={contract.contractId}
              >

                {/* CONTRACT HEADER */}

                <div className="contract-card-header">

                  <div className="contract-icon">
                    <FileText size={22} />
                  </div>

                  <div className="contract-title">
                    <h3>
                      {contract.componentName || "Order Contract"}
                    </h3>

                    <p>
                      Order #{contract.orderId} · Version{" "}
                      {contract.contractVersion}
                    </p>
                  </div>

                  <span
                    className={`contract-status ${
                      accepted ? "accepted" : "pending"
                    }`}
                  >
                    {accepted ? (
                      <CheckCircle size={14} />
                    ) : (
                      <Clock size={14} />
                    )}

                    {contract.contractStatus?.replaceAll("_", " ")}
                  </span>

                </div>

                {/* ACCEPTANCE INFORMATION */}

                <div className="contract-acceptance">

                  <div>
                    <span>Buyer</span>
                    <strong>
                      {contract.buyerAccepted
                        ? "Accepted"
                        : "Pending"}
                    </strong>
                  </div>

                  <div>
                    <span>Manufacturer</span>
                    <strong>
                      {contract.manufacturerAccepted
                        ? "Accepted"
                        : "Pending"}
                    </strong>
                  </div>

                  <div>
                    <span>Created</span>
                    <strong>
                      {contract.createdAt
                        ? new Date(
                            contract.createdAt
                          ).toLocaleDateString()
                        : "—"}
                    </strong>
                  </div>

                </div>

                {contract.amendmentReason && (
                  <p className="contract-amendment-reason">
                    <AlertCircle size={15} />
                    Amendment: {contract.amendmentReason}
                  </p>
                )}

                {/* CONTRACT ACTIONS */}

                <div className="contract-card-actions">

                  {accepted && isLatestVersion && (
                    <button
                      className="amendment-button"
                      onClick={() =>
                        openAmendmentForm(contract.orderId)
                      }
                    >
                      Request Amendment
                    </button>
                  )}

                  {!accepted &&
                    isLatestVersion &&
                    !currentPartyAccepted && (
                      <button
                        className="amendment-button"
                        disabled={
                          acceptingContractId === contract.contractId
                        }
                        onClick={() =>
                          acceptContract(
                            contract.orderId,
                            contract.contractId
                          )
                        }
                      >
                        <Check size={16} />
                        {acceptingContractId === contract.contractId
                          ? "Accepting..."
                          : "Accept Contract"}
                      </button>
                    )}

                  <button
                    onClick={() =>
                      downloadContract(
                        contract.orderId,
                        contract.contractVersion
                      )
                    }
                  >
                    <Download size={16} />
                    Download PDF
                  </button>

                </div>

                {/* AMENDMENT HISTORY - LATEST VERSION ONLY */}

                {isLatestVersion && (
                  <div className="amendment-history-section">

                    <h3>
                      <History size={17} />
                      Amendment History
                    </h3>

                    {orderAmendments.length === 0 ? (
                      <p className="amendment-helper-text">
                        No amendments have been proposed for this order.
                      </p>
                    ) : (
                      <div className="amendment-history-list">

                        {orderAmendments.map((amendment) => {
                          const isPending =
                            amendment.amendmentStatus === "PENDING";

                          const isProposer =
                            amendment.proposedByCurrentBusiness;

                          return (
                            <div
                              className="amendment-history-item"
                              key={amendment.amendmentId}
                            >

                              <div className="amendment-history-header">

                                <div>
                                  <strong>
                                    Amendment #{amendment.amendmentId}
                                  </strong>

                                  <span>
                                    {amendment.proposedAt
                                      ? new Date(
                                          amendment.proposedAt
                                        ).toLocaleString()
                                      : ""}
                                  </span>
                                </div>

                                <span
                                  className={`contract-status ${
                                    amendment.amendmentStatus === "APPROVED"
                                      ? "accepted"
                                      : amendment.amendmentStatus === "PENDING"
                                        ? "pending"
                                        : "rejected"
                                  }`}
                                >
                                  {amendment.amendmentStatus?.replaceAll(
                                    "_",
                                    " "
                                  )}
                                </span>

                              </div>

                              <p>
                                <strong>Proposed by:</strong>{" "}
                                {isProposer
                                  ? "You"
                                  : amendment.proposerName || "Other party"}
                              </p>

                              <p>
                                <strong>Reason:</strong>{" "}
                                {amendment.amendmentReason}
                              </p>

                              {amendment.componentName && (
                                <p>
                                  <strong>New Component:</strong>{" "}
                                  {amendment.componentName}
                                </p>
                              )}

                              {amendment.material && (
                                <p>
                                  <strong>New Material:</strong>{" "}
                                  {amendment.material}
                                </p>
                              )}

                              {amendment.quantity != null && (
                                <p>
                                  <strong>New Quantity:</strong>{" "}
                                  {amendment.quantity}
                                </p>
                              )}

                              {amendment.unitPrice != null && (
                                <p>
                                  <strong>New Unit Price:</strong>{" "}
                                  {amendment.unitPrice}
                                </p>
                              )}

                              {amendment.batchLeadTimeDays != null && (
                                <p>
                                  <strong>New Lead Time:</strong>{" "}
                                  {amendment.batchLeadTimeDays} days
                                </p>
                              )}

                              {amendment.requiredDeliveryDate && (
                                <p>
                                  <strong>New Delivery Date:</strong>{" "}
                                  {amendment.requiredDeliveryDate}
                                </p>
                              )}

                              {amendment.responseReason && (
                                <p>
                                  <strong>Response:</strong>{" "}
                                  {amendment.responseReason}
                                </p>
                              )}

                              {amendment.respondedAt && (
                                <p>
                                  <strong>Responded:</strong>{" "}
                                  {new Date(
                                    amendment.respondedAt
                                  ).toLocaleString()}
                                </p>
                              )}

                              {/* ONLY THE OTHER PARTY CAN DECIDE */}

                              {isPending && !isProposer && (
                                <div className="contract-card-actions">

                                  <button
                                    className="amendment-button"
                                    onClick={() =>
                                      openDecisionForm(
                                        contract.orderId,
                                        amendment,
                                        true
                                      )
                                    }
                                  >
                                    <Check size={16} />
                                    Approve
                                  </button>

                                  <button
                                    onClick={() =>
                                      openDecisionForm(
                                        contract.orderId,
                                        amendment,
                                        false
                                      )
                                    }
                                  >
                                    <XCircle size={16} />
                                    Reject
                                  </button>

                                </div>
                              )}

                              {isPending && isProposer && (
                                <p className="amendment-helper-text">
                                  Waiting for the other party to respond.
                                </p>
                              )}

                            </div>
                          );
                        })}

                      </div>
                    )}

                  </div>
                )}

              </div>
            );
          })}

        </div>
      )}

    </div>
  );
}

export default Contracts;
