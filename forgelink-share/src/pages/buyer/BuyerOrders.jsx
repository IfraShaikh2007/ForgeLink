
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  ShoppingBag,
  RefreshCw,
  Eye,
  X,
  Clock,
  Ban,
  Send,
  History,
  Building2,
  User,
  Mail,
  Phone,
  MapPin,
  FileText,
  Factory,
  CheckCircle,
  XCircle,
  Download,
  CreditCard
} from "lucide-react";

import apiClient from "../../api/apiClient";
import "./BuyerOrders.css";

function BuyerOrders() {

  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedOrder, setSelectedOrder] = useState(null);

  const [contract, setContract] = useState(null);
  const [contractLoading, setContractLoading] = useState(false);
  const [contractError, setContractError] = useState("");
  const [contractActionLoading, setContractActionLoading] = useState(false);

  const [cancellationHistory, setCancellationHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  const [showCancellationForm, setShowCancellationForm] = useState(false);
  const [cancellationReason, setCancellationReason] = useState("");

  const [showResponseForm, setShowResponseForm] = useState(false);
  const [responseReason, setResponseReason] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [responseSubmitting, setResponseSubmitting] = useState(false);

  const [actionError, setActionError] = useState("");
  const [actionSuccess, setActionSuccess] = useState("");

  // FETCH BUYER ORDERS

  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await apiClient.get("/buyer/orders");

      setOrders(response.data);

    } catch (err) {
      console.error("Unable to fetch buyer orders:", err);

      setError(
        err.response?.data?.message ||
        "Unable to load orders. Please try again."
      );

    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  // FETCH CONTRACT

  const fetchContract = async (orderId) => {
    try {
      setContractLoading(true);
      setContractError("");
      setContract(null);

      const response = await apiClient.get(
        `/orders/${orderId}/contract`
      );

      setContract(response.data);

    } catch (err) {
      console.error("Unable to fetch contract:", err);

      setContractError(
        err.response?.data?.message ||
        "Unable to load contract details."
      );

    } finally {
      setContractLoading(false);
    }
  };

  // DOWNLOAD CONTRACT PDF

  const downloadContract = async () => {
    try {
      setContractActionLoading(true);
      setContractError("");

      const response = await apiClient.get(
        `/orders/${selectedOrder.orderId}/contract/download`,
        {
          responseType: "blob"
        }
      );

      const pdfBlob = new Blob(
        [response.data],
        { type: "application/pdf" }
      );

      const downloadUrl = window.URL.createObjectURL(pdfBlob);

      const link = document.createElement("a");

      link.href = downloadUrl;
      link.download =
        `ForgeLink-Contract-Order-${selectedOrder.orderId}.pdf`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(downloadUrl);

    } catch (err) {
      console.error("Unable to download contract:", err);

      setContractError(
        "Unable to download contract PDF. Please try again."
      );

    } finally {
      setContractActionLoading(false);
    }
  };

  // ACCEPT CONTRACT

  const acceptContract = async () => {
    try {
      setContractActionLoading(true);
      setContractError("");
      setActionError("");
      setActionSuccess("");

      const response = await apiClient.post(
        `/orders/${selectedOrder.orderId}/contract/accept`
      );

      setContract(response.data);

      if (response.data.contractStatus === "FULLY_ACCEPTED") {

        setActionSuccess(
          "Both parties have accepted the contract. The order is now confirmed."
        );

        setSelectedOrder((previous) => ({
          ...previous,
          orderStatus: "CONFIRMED"
        }));

      } else {

        setActionSuccess(
          "You have accepted the contract. Waiting for the manufacturer's acceptance."
        );

      }

      await fetchOrders();

    } catch (err) {
      console.error("Unable to accept contract:", err);

      setContractError(
        err.response?.data?.message ||
        "Unable to accept contract. Please try again."
      );

    } finally {
      setContractActionLoading(false);
    }
  };

  // FETCH CANCELLATION HISTORY

  const fetchCancellationHistory = async (orderId) => {
    try {
      setHistoryLoading(true);
      setActionError("");

      const response = await apiClient.get(
        `/orders/${orderId}/cancellation-requests`
      );

      setCancellationHistory(response.data);

    } catch (err) {
      console.error("Unable to fetch cancellation history:", err);

      setActionError(
        err.response?.data?.message ||
        "Unable to load cancellation history."
      );

    } finally {
      setHistoryLoading(false);
    }
  };

  // OPEN ORDER DETAILS

  const openOrderDetails = async (order) => {
    setSelectedOrder(order);

    setCancellationHistory([]);
    setContract(null);

    setShowCancellationForm(false);
    setShowResponseForm(false);

    setCancellationReason("");
    setResponseReason("");

    setActionError("");
    setActionSuccess("");
    setContractError("");

    await Promise.all([
      fetchCancellationHistory(order.orderId),
      fetchContract(order.orderId)
    ]);
  };

  // FORMAT DATE

  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  };

  // FORMAT PRICE

  const formatPrice = (price) => {
    if (price == null) return "N/A";

    return Number(price).toLocaleString("en-IN", {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: 2
    });
  };

  // REQUEST ORDER CANCELLATION

  const requestCancellation = async (e) => {
    e.preventDefault();

    if (!cancellationReason.trim()) {
      setActionError("Please provide a cancellation reason.");
      return;
    }

    try {
      setSubmitting(true);
      setActionError("");
      setActionSuccess("");

      await apiClient.post(
        `/orders/${selectedOrder.orderId}/cancellation-requests`,
        {
          reason: cancellationReason.trim()
        }
      );

      setShowCancellationForm(false);
      setCancellationReason("");

      setSelectedOrder((previous) => ({
        ...previous,
        orderStatus: "CANCELLATION_REQUESTED"
      }));

      setActionSuccess(
        "Cancellation request submitted successfully. Awaiting manufacturer's response."
      );

      await Promise.all([
        fetchOrders(),
        fetchCancellationHistory(selectedOrder.orderId)
      ]);

    } catch (err) {
      console.error("Unable to request cancellation:", err);

      setActionError(
        err.response?.data?.message ||
        "Unable to submit cancellation request."
      );

    } finally {
      setSubmitting(false);
    }
  };

  // RESPOND TO MANUFACTURER'S CANCELLATION REQUEST

  const respondToCancellation = async (approved) => {

    if (!responseReason.trim()) {
      setActionError("Please provide a response reason.");
      return;
    }

    const pendingRequest = cancellationHistory.find(
      (item) => item.cancellationStatus === "PENDING"
    );

    if (!pendingRequest) {
      setActionError("No pending cancellation request found.");
      return;
    }

    if (pendingRequest.requestedByCurrentBusiness) {
      setActionError("You cannot respond to your own cancellation request.");
      return;
    }

    try {
      setResponseSubmitting(true);
      setActionError("");
      setActionSuccess("");

      await apiClient.put(
        `/orders/${selectedOrder.orderId}/cancellation-requests/${pendingRequest.cancellationId}/respond`,
        {
          approved,
          reason: responseReason.trim()
        }
      );

      setResponseReason("");
      setShowResponseForm(false);

      setSelectedOrder((previous) => ({
        ...previous,
        orderStatus: approved ? "CANCELLED" : "CONFIRMED"
      }));

      setActionSuccess(
        approved
          ? "Cancellation approved. The order is cancelled."
          : "Cancellation rejected. The order continues."
      );

      await Promise.all([
        fetchOrders(),
        fetchCancellationHistory(selectedOrder.orderId)
      ]);

    } catch (err) {
      console.error("Unable to respond to cancellation:", err);

      setActionError(
        err.response?.data?.message ||
        "Unable to respond to cancellation request."
      );

    } finally {
      setResponseSubmitting(false);
    }
  };

  // STATUS HELPER

  const getStatusClass = (status) => {
    return (status || "unknown")
      .toLowerCase()
      .replaceAll("_", "-");
  };

  // IDENTITY HELPER

  const hasManufacturerIdentity = (order) => {
    return Boolean(order?.manufacturerCompanyName);
  };

  // CLOSE MODAL

  const closeModal = () => {
    setSelectedOrder(null);
    setCancellationHistory([]);

    setContract(null);
    setContractError("");

    setShowCancellationForm(false);
    setShowResponseForm(false);

    setActionError("");
    setActionSuccess("");
  };

  // FIND PENDING CANCELLATION

  const pendingCancellation = cancellationHistory.find(
    (item) => item.cancellationStatus === "PENDING"
  );

  return (
    <div className="buyer-orders-page">

      {/* HEADER */}

      <section className="buyer-orders-header">

        <div>
          <div className="buyer-orders-eyebrow">
            PROCUREMENT MANAGEMENT
          </div>

          <h1>My Orders</h1>

          <p>
            Track orders, review contracts and manage cancellation requests.
          </p>
        </div>

        <div className="buyer-orders-count">

          <ShoppingBag size={22} />

          <div>
            <strong>{orders.length}</strong>
            <span>Total Orders</span>
          </div>

        </div>

      </section>

      {/* ORDER TABLE */}

      {loading ? (

        <div className="buyer-orders-message">
          Loading orders...
        </div>

      ) : error ? (

        <div className="buyer-orders-error">

          <p>{error}</p>

          <button type="button" onClick={fetchOrders}>
            <RefreshCw size={15} />
            Retry
          </button>

        </div>

      ) : orders.length === 0 ? (

        <div className="buyer-orders-empty">

          <ShoppingBag size={42} />

          <h2>No orders yet</h2>

          <p>
            Orders will appear here after you and a manufacturer
            mutually accept a quotation.
          </p>

        </div>

      ) : (

        <div className="buyer-orders-table-wrapper">

          <table className="buyer-orders-table">

            <thead>
              <tr>
                <th>Order ID</th>
                <th>Quotation ID</th>
                <th>RFQ ID</th>
                <th>Component</th>
                <th>Unit Price</th>
                <th>Lead Time</th>
                <th>Status</th>
                <th>Created On</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>

              {orders.map((order) => (

                <tr key={order.orderId}>

                  <td>#{order.orderId}</td>
                  <td>#{order.quotationId}</td>
                  <td>#{order.rfqId}</td>

                  <td>
                    <span className="buyer-order-component">
                      {order.componentName || "N/A"}
                    </span>
                  </td>

                  <td>
                    <span className="buyer-order-price">
                      {formatPrice(order.unitPrice)}
                    </span>
                  </td>

                  <td>
                    <span className="buyer-order-lead-time">
                      <Clock size={14} />
                      {order.batchLeadTimeDays ?? "N/A"} days
                    </span>
                  </td>

                  <td>
                    <span
                      className={`buyer-order-status ${getStatusClass(
                        order.orderStatus
                      )}`}
                    >
                      {(order.orderStatus || "N/A").replaceAll("_", " ")}
                    </span>
                  </td>

                  <td>{formatDate(order.createdAt)}</td>

                  <td>
                    <button
                      type="button"
                      className="buyer-order-view-button"
                      onClick={() => openOrderDetails(order)}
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

      {/* ORDER DETAILS MODAL */}

      {selectedOrder && (

        <div
          className="buyer-order-modal-overlay"
          onClick={closeModal}
        >

          <div
            className="buyer-order-details-modal"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
          >

            {/* MODAL HEADER */}

            <div className="buyer-order-modal-header">

              <div>
                <span>ORDER DETAILS</span>
                <h2>Order #{selectedOrder.orderId}</h2>
              </div>

              <button
                type="button"
                className="buyer-order-modal-close"
                onClick={closeModal}
                aria-label="Close order details"
              >
                <X size={20} />
              </button>

            </div>

            <div className="buyer-order-modal-body">

              {/* CONTRACT MANAGEMENT */}

              <section className="buyer-order-contract-section">

                <div className="buyer-order-section-heading">

                  <FileText size={19} />

                  <div>
                    <h3>Order Contract</h3>
                    <p>
                      Review and digitally accept the agreed contract.
                    </p>
                  </div>

                </div>

                {contractLoading ? (

                  <p>Loading contract information...</p>

                ) : contractError ? (

                  <div className="buyer-order-action-error">
                    {contractError}
                  </div>

                ) : contract ? (

                  <div className="buyer-order-contract-content">

                    <div className="buyer-order-contract-info">

                      <div>
                        <span>Contract ID</span>
                        <strong>
                          FL-ORD-{contract.orderId}-V{contract.contractVersion}
                        </strong>
                      </div>

                      <div>
                        <span>Version</span>
                        <strong>{contract.contractVersion}</strong>
                      </div>

                      <div>
                        <span>Contract Status</span>
                        <strong>
                          {(contract.contractStatus || "N/A").replaceAll("_", " ")}
                        </strong>
                      </div>

                      <div>
                        <span>Created On</span>
                        <strong>{formatDate(contract.createdAt)}</strong>
                      </div>

                    </div>

                    <div className="buyer-order-contract-acceptance">

                      <div>
                        <span>Buyer Acceptance</span>

                        <strong>
                          {contract.buyerAccepted ? "Accepted" : "Pending"}
                        </strong>

                        {contract.buyerAcceptedAt && (
                          <small>
                            {formatDate(contract.buyerAcceptedAt)}
                          </small>
                        )}
                      </div>

                      <div>
                        <span>Manufacturer Acceptance</span>

                        <strong>
                          {contract.manufacturerAccepted
                            ? "Accepted"
                            : "Pending"}
                        </strong>

                        {contract.manufacturerAcceptedAt && (
                          <small>
                            {formatDate(contract.manufacturerAcceptedAt)}
                          </small>
                        )}
                      </div>

                    </div>

                    <div className="buyer-order-contract-actions">

                      <button
                        type="button"
                        className="buyer-order-contract-download"
                        onClick={downloadContract}
                        disabled={contractActionLoading}
                      >
                        <Download size={16} />
                        Download Contract PDF
                      </button>

                      {contract.contractStatus === "FULLY_ACCEPTED" &&
                        ["CONFIRMED", "DELIVERED"].includes(selectedOrder.orderStatus) && (
                          <button
                            type="button"
                            className="buyer-order-contract-accept"
                            onClick={() =>
                              navigate(`/buyer/orders/${selectedOrder.orderId}/payment`)
                            }
                          >
                            <CreditCard size={16} />
                            View Payment Details
                          </button>
                        )}

                      {contract.contractStatus === "PENDING" &&
                        !contract.buyerAccepted && (

                          <button
                            type="button"
                            className="buyer-order-contract-accept"
                            onClick={acceptContract}
                            disabled={contractActionLoading}
                          >
                            <CheckCircle size={16} />

                            {contractActionLoading
                              ? "Processing..."
                              : "Accept Contract"}
                          </button>

                        )}

                    </div>

                    {contract.contractStatus === "FULLY_ACCEPTED" && (

                      <p className="buyer-order-contract-complete">
                        Both parties have accepted this contract.
                      </p>

                    )}

                    {contract.contractStatus === "PENDING" &&
                      contract.buyerAccepted && (

                        <p className="buyer-order-pending-note">
                          Your acceptance has been recorded. Waiting for the
                          manufacturer's acceptance.
                        </p>

                      )}

                  </div>

                ) : (

                  <p>
                    No contract information is available for this order.
                  </p>

                )}

              </section>

              {/* ORDER INFORMATION */}

              <div className="buyer-order-detail-grid">

                <div className="buyer-order-detail-item">
                  <span>Quotation ID</span>
                  <strong>#{selectedOrder.quotationId}</strong>
                </div>

                <div className="buyer-order-detail-item">
                  <span>RFQ ID</span>
                  <strong>#{selectedOrder.rfqId}</strong>
                </div>

                <div className="buyer-order-detail-item">
                  <span>Component</span>
                  <strong>
                    {selectedOrder.componentName || "N/A"}
                  </strong>
                </div>

                <div className="buyer-order-detail-item">
                  <span>Unit Price</span>
                  <strong>{formatPrice(selectedOrder.unitPrice)}</strong>
                </div>

                <div className="buyer-order-detail-item">
                  <span>Batch Lead Time</span>
                  <strong>
                    {selectedOrder.batchLeadTimeDays ?? "N/A"} days
                  </strong>
                </div>

                <div className="buyer-order-detail-item">
                  <span>Order Status</span>
                  <strong>
                    {(selectedOrder.orderStatus || "N/A").replaceAll("_", " ")}
                  </strong>
                </div>

                <div className="buyer-order-detail-item">
                  <span>Created On</span>
                  <strong>{formatDate(selectedOrder.createdAt)}</strong>
                </div>

              </div>

              {/* MANUFACTURER IDENTITY */}

              <section className="buyer-order-manufacturer-section">

                <div className="buyer-order-section-heading">

                  <Factory size={19} />

                  <div>
                    <h3>Manufacturer Information</h3>
                    <p>Verified business details for this order</p>
                  </div>

                </div>

                {hasManufacturerIdentity(selectedOrder) ? (

                  <div className="buyer-order-manufacturer-grid">

                    <div className="buyer-order-identity-item">
                      <Building2 size={17} />

                      <div>
                        <span>Company Name</span>
                        <strong>
                          {selectedOrder.manufacturerCompanyName || "N/A"}
                        </strong>
                      </div>
                    </div>

                    <div className="buyer-order-identity-item">
                      <User size={17} />

                      <div>
                        <span>Contact Person</span>
                        <strong>
                          {selectedOrder.manufacturerContactPerson || "N/A"}
                        </strong>
                      </div>
                    </div>

                    <div className="buyer-order-identity-item">
                      <Mail size={17} />

                      <div>
                        <span>Email Address</span>
                        <strong>
                          {selectedOrder.manufacturerEmail || "N/A"}
                        </strong>
                      </div>
                    </div>

                    <div className="buyer-order-identity-item">
                      <Phone size={17} />

                      <div>
                        <span>Phone Number</span>
                        <strong>
                          {selectedOrder.manufacturerPhone || "N/A"}
                        </strong>
                      </div>
                    </div>

                    <div className="buyer-order-identity-item">
                      <FileText size={17} />

                      <div>
                        <span>GSTIN</span>
                        <strong>
                          {selectedOrder.manufacturerGstin || "N/A"}
                        </strong>
                      </div>
                    </div>

                    <div className="buyer-order-identity-item">
                      <Factory size={17} />

                      <div>
                        <span>Industry Category</span>
                        <strong>
                          {selectedOrder.manufacturerIndustryCategory || "N/A"}
                        </strong>
                      </div>
                    </div>

                    <div className="buyer-order-identity-item buyer-order-identity-address">
                      <MapPin size={17} />

                      <div>
                        <span>Business Address</span>
                        <strong>
                          {selectedOrder.manufacturerAddress || "N/A"}
                        </strong>
                      </div>
                    </div>

                  </div>

                ) : (

                  <div className="buyer-order-identity-locked">

                    <Building2 size={21} />

                    <div>
                      <strong>Manufacturer identity is confidential</strong>

                      <p>
                        Business details become available after both parties
                        mutually accept the quotation.
                      </p>
                    </div>

                  </div>

                )}

              </section>

              {/* BUYER CANCELLATION REQUEST */}

              {selectedOrder.orderStatus === "CONFIRMED" &&
                !pendingCancellation && (

                  <div className="buyer-order-cancellation-action">

                    {!showCancellationForm ? (

                      <button
                        type="button"
                        className="buyer-order-cancel-button"
                        onClick={() => {
                          setShowCancellationForm(true);
                          setActionError("");
                          setActionSuccess("");
                        }}
                      >
                        <Ban size={15} />
                        Request Order Cancellation
                      </button>

                    ) : (

                      <form onSubmit={requestCancellation}>

                        <h3>Request Order Cancellation</h3>

                        <p>
                          Your cancellation request will be sent to the
                          manufacturer for approval.
                        </p>

                        <label htmlFor="buyer-cancellation-reason">
                          Reason for cancellation
                        </label>

                        <textarea
                          id="buyer-cancellation-reason"
                          value={cancellationReason}
                          onChange={(e) =>
                            setCancellationReason(e.target.value)
                          }
                          placeholder="Explain why you want to cancel this order..."
                          maxLength={1000}
                          required
                        />

                        <div className="buyer-order-form-actions">

                          <button
                            type="button"
                            className="buyer-order-secondary-button"
                            onClick={() => {
                              setShowCancellationForm(false);
                              setCancellationReason("");
                              setActionError("");
                            }}
                          >
                            Go Back
                          </button>

                          <button
                            type="submit"
                            className="buyer-order-submit-button"
                            disabled={submitting}
                          >
                            <Send size={15} />
                            {submitting ? "Submitting..." : "Submit Request"}
                          </button>

                        </div>

                      </form>

                    )}

                  </div>

                )}

              {/* CANCELLATION HISTORY */}

              <div className="buyer-order-history-section">

                <h3>
                  <History size={17} />
                  Cancellation History
                </h3>

                {historyLoading ? (

                  <p className="buyer-order-history-message">
                    Loading cancellation history...
                  </p>

                ) : cancellationHistory.length === 0 ? (

                  <p className="buyer-order-history-message">
                    No cancellation requests have been made for this order.
                  </p>

                ) : (

                  <div className="buyer-order-history-list">

                    {cancellationHistory.map((item) => (

                      <div
                        className="buyer-order-history-card"
                        key={item.cancellationId}
                      >

                        <div className="buyer-order-history-heading">

                          <strong>
                            Cancellation Request #{item.cancellationId}
                          </strong>

                          <span
                            className={`buyer-order-status ${getStatusClass(
                              item.cancellationStatus
                            )}`}
                          >
                            {(item.cancellationStatus || "N/A").replaceAll("_", " ")}
                          </span>

                        </div>

                        <div className="buyer-order-history-detail">
                          <span>Requested By</span>

                          <p>
                            {item.requestedByCurrentBusiness
                              ? "You"
                              : "Manufacturer"}
                          </p>
                        </div>

                        <div className="buyer-order-history-detail">
                          <span>Request Reason</span>
                          <p>{item.requestReason || "N/A"}</p>
                        </div>

                        <div className="buyer-order-history-detail">
                          <span>Requested On</span>
                          <p>{formatDate(item.requestedAt)}</p>
                        </div>

                        <div className="buyer-order-history-detail">
                          <span>Response Reason</span>

                          <p>
                            {item.responseReason ||
                              "No response has been submitted yet."}
                          </p>
                        </div>

                        <div className="buyer-order-history-detail">
                          <span>Responded On</span>
                          <p>{formatDate(item.respondedAt)}</p>
                        </div>

                        {/* MANUFACTURER REQUESTED CANCELLATION */}

                        {item.cancellationStatus === "PENDING" &&
                          !item.requestedByCurrentBusiness && (

                            <div className="buyer-order-cancellation-response">

                              <p className="buyer-order-response-required">
                                The manufacturer has requested cancellation.
                                Your response is required.
                              </p>

                              {!showResponseForm ? (

                                <button
                                  type="button"
                                  className="buyer-order-respond-button"
                                  onClick={() => {
                                    setShowResponseForm(true);
                                    setActionError("");
                                    setActionSuccess("");
                                  }}
                                >
                                  Respond to Request
                                </button>

                              ) : (

                                <div className="buyer-order-response-form">

                                  <label>
                                    Response Reason *
                                  </label>

                                  <textarea
                                    value={responseReason}
                                    onChange={(e) =>
                                      setResponseReason(e.target.value)
                                    }
                                    placeholder="Explain why you approve or reject this request..."
                                    maxLength={1000}
                                  />

                                  <div className="buyer-order-response-actions">

                                    <button
                                      type="button"
                                      className="buyer-order-approve-button"
                                      disabled={responseSubmitting}
                                      onClick={() =>
                                        respondToCancellation(true)
                                      }
                                    >
                                      <CheckCircle size={16} />
                                      Approve
                                    </button>

                                    <button
                                      type="button"
                                      className="buyer-order-reject-button"
                                      disabled={responseSubmitting}
                                      onClick={() =>
                                        respondToCancellation(false)
                                      }
                                    >
                                      <XCircle size={16} />
                                      Reject
                                    </button>

                                  </div>

                                  <button
                                    type="button"
                                    className="buyer-order-response-close"
                                    onClick={() => {
                                      setShowResponseForm(false);
                                      setResponseReason("");
                                      setActionError("");
                                    }}
                                  >
                                    Close response form
                                  </button>

                                </div>

                              )}

                            </div>

                          )}

                        {/* BUYER REQUESTED CANCELLATION */}

                        {item.cancellationStatus === "PENDING" &&
                          item.requestedByCurrentBusiness && (

                            <p className="buyer-order-pending-note">
                              Your cancellation request is awaiting the
                              manufacturer's response.
                            </p>

                          )}

                      </div>

                    ))}

                  </div>

                )}

              </div>

              {/* FEEDBACK */}

              {actionError && (
                <div className="buyer-order-action-error">
                  {actionError}
                </div>
              )}

              {actionSuccess && (
                <div className="buyer-order-action-success">
                  {actionSuccess}
                </div>
              )}

            </div>

            {/* MODAL FOOTER */}

            <div className="buyer-order-modal-footer">

              <button
                type="button"
                onClick={closeModal}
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

export default BuyerOrders;
