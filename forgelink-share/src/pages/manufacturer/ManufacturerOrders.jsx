
import React, { useEffect, useState } from "react";

import {
  ShoppingBag,
  RefreshCw,
  Eye,
  X,
  Clock,
  Building2,
  FileText,
  Ban,
  CheckCircle,
  XCircle,
  History,
  Download,
  Truck,
  CreditCard
} from "lucide-react";

import apiClient from "../../api/apiClient";
import "./ManufacturerOrders.css";

function ManufacturerOrders() {

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedOrder, setSelectedOrder] = useState(null);

  const [cancellationHistory, setCancellationHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  const [cancellationReason, setCancellationReason] = useState("");
  const [responseReason, setResponseReason] = useState("");

  const [showCancellationForm, setShowCancellationForm] = useState(false);
  const [showResponseForm, setShowResponseForm] = useState(false);

  const [actionLoading, setActionLoading] = useState(false);
  const [actionError, setActionError] = useState("");
  const [actionSuccess, setActionSuccess] = useState("");

  // Contract states
  const [contract, setContract] = useState(null);
  const [contractLoading, setContractLoading] = useState(false);
  const [contractError, setContractError] = useState("");
  const [contractActionLoading, setContractActionLoading] = useState(false);

  // Shipment states
  const [shipment, setShipment] = useState(null);
  const [shipmentLoading, setShipmentLoading] = useState(false);
  const [shipmentError, setShipmentError] = useState("");
  const [shipmentSuccess, setShipmentSuccess] = useState("");
  const [shipmentActionLoading, setShipmentActionLoading] = useState(false);

  // Payment states (read-only)
  const [paymentDetails, setPaymentDetails] = useState(null);
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [paymentError, setPaymentError] = useState("");

  const [shipmentForm, setShipmentForm] = useState({
    carrierName: "",
    trackingNumber: "",
    dispatchDate: "",
    expectedDeliveryDate: "",
    dispatchRemarks: ""
  });

  // Fetch manufacturer orders
  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await apiClient.get("/manufacturer/orders");

      setOrders(response.data);

    } catch (err) {
      console.error("Error fetching manufacturer orders:", err);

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

  // Fetch cancellation history
  const fetchCancellationHistory = async (orderId) => {
    try {
      setHistoryLoading(true);

      const response = await apiClient.get(
        `/orders/${orderId}/cancellation-requests`
      );

      setCancellationHistory(response.data);

    } catch (err) {
      console.error("Error fetching cancellation history:", err);

      setActionError(
        err.response?.data?.message ||
        "Unable to load cancellation history."
      );

    } finally {
      setHistoryLoading(false);
    }
  };

  // Fetch contract details
  const fetchContract = async (orderId) => {
    try {
      setContractLoading(true);
      setContractError("");

      const response = await apiClient.get(
        `/orders/${orderId}/contract`
      );

      setContract(response.data);

    } catch (err) {
      console.error("Error fetching contract:", err);

      setContract(null);

      setContractError(
        err.response?.data?.message ||
        "Unable to load contract details."
      );

    } finally {
      setContractLoading(false);
    }
  };

  // Fetch shipment details
  const fetchShipment = async (orderId) => {
    try {
      setShipmentLoading(true);
      setShipmentError("");

      const response = await apiClient.get(
        `/orders/${orderId}/shipment`
      );

      setShipment(response.data);

    } catch (err) {
      console.error("Error fetching shipment:", err);

      if (err.response?.status === 404) {
        setShipment(null);
      } else {
        setShipmentError(
          err.response?.data?.message ||
          "Unable to load shipment details."
        );
      }

    } finally {
      setShipmentLoading(false);
    }
  };

  // Fetch payment details for manufacturer (read-only)
  const fetchPaymentDetails = async (orderId) => {
    try {
      setPaymentLoading(true);
      setPaymentError("");
      setPaymentDetails(null);

      const response = await apiClient.get(
        `/manufacturer/orders/${orderId}/payment/details`
      );

      setPaymentDetails(response.data);

    } catch (err) {
      console.error("Error fetching payment details:", err);

      if (err.response?.status === 404) {
        setPaymentError(
          "Payment schedule has not been initialized by the buyer."
        );
      } else {
        setPaymentError(
          err.response?.data?.message ||
          "Unable to load payment details."
        );
      }

    } finally {
      setPaymentLoading(false);
    }
  };

  // Create shipment
  const createShipment = async () => {

    if (
      !shipmentForm.carrierName.trim() ||
      !shipmentForm.trackingNumber.trim() ||
      !shipmentForm.dispatchDate ||
      !shipmentForm.expectedDeliveryDate
    ) {
      setShipmentError("Please complete all required shipment fields.");
      return;
    }

    if (
      shipmentForm.expectedDeliveryDate < shipmentForm.dispatchDate
    ) {
      setShipmentError(
        "Expected delivery date cannot be before dispatch date."
      );
      return;
    }

    try {
      setShipmentActionLoading(true);
      setShipmentError("");
      setShipmentSuccess("");

      const response = await apiClient.post(
        `/manufacturer/orders/${selectedOrder.orderId}/shipment`,
        shipmentForm
      );

      setShipment(response.data);

      setShipmentSuccess("Shipment created successfully.");

      setShipmentForm({
        carrierName: "",
        trackingNumber: "",
        dispatchDate: "",
        expectedDeliveryDate: "",
        dispatchRemarks: ""
      });

    } catch (err) {
      console.error("Shipment creation failed:", err);

      setShipmentError(
        err.response?.data?.message ||
        "Unable to create shipment."
      );

    } finally {
      setShipmentActionLoading(false);
    }
  };

  // Update shipment status
  const updateShipmentStatus = async (status) => {

    try {
      setShipmentActionLoading(true);
      setShipmentError("");
      setShipmentSuccess("");

      const response = await apiClient.patch(
        `/manufacturer/orders/${selectedOrder.orderId}/shipment/status`,
        null,
        {
          params: { status }
        }
      );

      setShipment(response.data);

      setShipmentSuccess(
        "Shipment status updated successfully."
      );

    } catch (err) {
      console.error("Shipment status update failed:", err);

      setShipmentError(
        err.response?.data?.message ||
        "Unable to update shipment status."
      );

    } finally {
      setShipmentActionLoading(false);
    }
  };

  // Open order details
  const openOrderDetails = async (order) => {

    setSelectedOrder(order);

    setCancellationHistory([]);
    setCancellationReason("");
    setResponseReason("");

    setContract(null);
    setContractError("");

    setShipment(null);
    setShipmentError("");
    setShipmentSuccess("");

    setPaymentDetails(null);
    setPaymentError("");
    setPaymentLoading(false);

    setShipmentForm({
      carrierName: "",
      trackingNumber: "",
      dispatchDate: "",
      expectedDeliveryDate: "",
      dispatchRemarks: ""
    });

    setShowCancellationForm(false);
    setShowResponseForm(false);

    setActionError("");
    setActionSuccess("");

    await Promise.all([
      fetchCancellationHistory(order.orderId),
      fetchContract(order.orderId),
      fetchShipment(order.orderId),
      fetchPaymentDetails(order.orderId)
    ]);
  };

  // Helpers
  const formatDate = (date) => {
    if (!date) return "Not available";

    return new Date(date).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  };

  const formatPrice = (price) => {
    if (price === null || price === undefined) {
      return "Not available";
    }

    return `₹${Number(price).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    })}`;
  };

  const getStatusClass = (status) => {
    if (!status) return "manufacturer-order-status";

    return `manufacturer-order-status ${status
      .toLowerCase()
      .replaceAll("_", "-")}`;
  };

  const getPaymentStatusClass = (status) => {
    if (!status) return "manufacturer-payment-status";

    return `manufacturer-payment-status ${status.toLowerCase().replaceAll("_", "-")}`;
  };

  const hasBuyerIdentity = (order) => {
    return Boolean(order?.buyerCompanyName);
  };

  const pendingCancellation = cancellationHistory.find(
    (item) => item.cancellationStatus === "PENDING"
  );

  // Download contract PDF
  const downloadContract = async () => {

    if (!selectedOrder || !contract) return;

    try {
      setContractActionLoading(true);
      setContractError("");

      const response = await apiClient.get(
        `/orders/${selectedOrder.orderId}/contract/download`,
        {
          responseType: "blob"
        }
      );

      const blob = new Blob(
        [response.data],
        { type: "application/pdf" }
      );

      const downloadUrl = window.URL.createObjectURL(blob);

      const link = document.createElement("a");

      link.href = downloadUrl;

      link.download =
        `ForgeLink-Contract-Order-${selectedOrder.orderId}.pdf`;

      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      window.setTimeout(() => {
        window.URL.revokeObjectURL(downloadUrl);
      }, 1000);

    } catch (err) {
      console.error("Contract download failed:", err);

      setContractError(
        "Unable to download contract. Please try again."
      );

    } finally {
      setContractActionLoading(false);
    }
  };

  // Accept contract as manufacturer
  const acceptContract = async () => {

    if (!selectedOrder || !contract) return;

    if (contract.manufacturerAccepted) {
      setContractError("You have already accepted this contract.");
      return;
    }

    try {
      setContractActionLoading(true);
      setContractError("");

      const response = await apiClient.post(
        `/orders/${selectedOrder.orderId}/contract/accept`
      );

      setContract(response.data);

      if (response.data.contractStatus === "FULLY_ACCEPTED") {

        setSelectedOrder((previous) => ({
          ...previous,
          orderStatus: "CONFIRMED"
        }));

        setOrders((previousOrders) =>
          previousOrders.map((order) =>
            order.orderId === selectedOrder.orderId
              ? { ...order, orderStatus: "CONFIRMED" }
              : order
          )
        );
      }

    } catch (err) {
      console.error("Contract acceptance failed:", err);

      setContractError(
        err.response?.data?.message ||
        "Unable to accept contract. Please try again."
      );

    } finally {
      setContractActionLoading(false);
    }
  };

  // Request order cancellation
  const requestCancellation = async () => {

    if (!cancellationReason.trim()) {
      setActionError("Please provide a cancellation reason.");
      return;
    }

    try {
      setActionLoading(true);
      setActionError("");
      setActionSuccess("");

      await apiClient.post(
        `/orders/${selectedOrder.orderId}/cancellation-requests`,
        {
          reason: cancellationReason.trim()
        }
      );

      setCancellationReason("");
      setShowCancellationForm(false);

      setActionSuccess(
        "Cancellation request submitted successfully."
      );

      setSelectedOrder((previous) => ({
        ...previous,
        orderStatus: "CANCELLATION_REQUESTED"
      }));

      setOrders((previousOrders) =>
        previousOrders.map((order) =>
          order.orderId === selectedOrder.orderId
            ? { ...order, orderStatus: "CANCELLATION_REQUESTED" }
            : order
        )
      );

      await fetchCancellationHistory(selectedOrder.orderId);

    } catch (err) {
      console.error("Cancellation request failed:", err);

      setActionError(
        err.response?.data?.message ||
        "Unable to submit cancellation request."
      );

    } finally {
      setActionLoading(false);
    }
  };

  // Respond to buyer's cancellation request
  const respondToCancellation = async (approvalValue) => {

    if (!responseReason.trim()) {
      setActionError("Please provide a response reason.");
      return;
    }

    if (!pendingCancellation) {
      setActionError("No pending cancellation request was found.");
      return;
    }

    try {
      setActionLoading(true);
      setActionError("");
      setActionSuccess("");

      const updatedStatus = approvalValue
        ? "CANCELLED"
        : "CONFIRMED";

      await apiClient.put(
        `/orders/${selectedOrder.orderId}/cancellation-requests/${pendingCancellation.cancellationId}/respond`,
        {
          approved: approvalValue,
          reason: responseReason.trim()
        }
      );

      setSelectedOrder((previous) => ({
        ...previous,
        orderStatus: updatedStatus
      }));

      setOrders((previousOrders) =>
        previousOrders.map((order) =>
          order.orderId === selectedOrder.orderId
            ? { ...order, orderStatus: updatedStatus }
            : order
        )
      );

      setResponseReason("");
      setShowResponseForm(false);

      setActionSuccess(
        approvalValue
          ? "Cancellation request approved. The order is cancelled."
          : "Cancellation request rejected. The order continues."
      );

      await fetchCancellationHistory(selectedOrder.orderId);

    } catch (err) {
      console.error("Cancellation response failed:", err);

      setActionError(
        err.response?.data?.message ||
        "Unable to respond to cancellation request."
      );

    } finally {
      setActionLoading(false);
    }
  };

  // Close modal
  const closeModal = () => {

    setSelectedOrder(null);
    setCancellationHistory([]);

    setContract(null);
    setContractError("");

    setShipment(null);
    setShipmentError("");
    setShipmentSuccess("");

    setPaymentDetails(null);
    setPaymentError("");
    setPaymentLoading(false);

    setActionError("");
    setActionSuccess("");

    setShowCancellationForm(false);
    setShowResponseForm(false);
  };

  return (
    <div className="manufacturer-orders-page">

      <div className="manufacturer-orders-header">

        <div>
          <h1>My Orders</h1>
          <p>
            Manage orders received from buyers after mutual quotation acceptance.
          </p>
        </div>

        <button
          type="button"
          className="manufacturer-orders-refresh"
          onClick={fetchOrders}
          disabled={loading}
        >
          <RefreshCw size={17} />
          Refresh
        </button>

      </div>

      <div className="manufacturer-orders-summary">

        <div className="manufacturer-orders-summary-card">

          <div className="manufacturer-orders-summary-icon">
            <ShoppingBag size={21} />
          </div>

          <div>
            <span>Total Orders</span>
            <strong>{orders.length}</strong>
          </div>

        </div>

      </div>

      {loading ? (

        <div className="manufacturer-orders-message">
          <RefreshCw
            size={25}
            className="manufacturer-orders-spinner"
          />
          <p>Loading orders...</p>
        </div>

      ) : error ? (

        <div className="manufacturer-orders-error">
          {error}

          <button type="button" onClick={fetchOrders}>
            Try Again
          </button>
        </div>

      ) : orders.length === 0 ? (

        <div className="manufacturer-orders-empty">
          <ShoppingBag size={42} />
          <h3>No Orders Yet</h3>
          <p>
            Orders will appear here after a buyer accepts your quotation
            and you confirm it.
          </p>
        </div>

      ) : (

        <div className="manufacturer-orders-table-container">

          <table className="manufacturer-orders-table">

            <thead>
              <tr>
                <th>Order ID</th>
                <th>Component</th>
                <th>Quotation ID</th>
                <th>Unit Price</th>
                <th>Status</th>
                <th>Order Date</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>

              {orders.map((order) => (

                <tr key={order.orderId}>

                  <td>#{order.orderId}</td>

                  <td className="manufacturer-order-component">
                    {order.componentName || "Not available"}
                  </td>

                  <td>#{order.quotationId}</td>

                  <td>{formatPrice(order.unitPrice)}</td>

                  <td>
                    <span className={getStatusClass(order.orderStatus)}>
                      {order.orderStatus?.replaceAll("_", " ") || "Unknown"}
                    </span>
                  </td>

                  <td>{formatDate(order.createdAt)}</td>

                  <td>
                    <button
                      type="button"
                      className="manufacturer-order-view-button"
                      onClick={() => openOrderDetails(order)}
                    >
                      <Eye size={16} />
                      View Details
                    </button>
                  </td>

                </tr>

              ))}

            </tbody>

          </table>

        </div>

      )}

      {selectedOrder && (

        <div
          className="manufacturer-order-modal-overlay"
          onClick={closeModal}
        >

          <div
            className="manufacturer-order-modal"
            onClick={(e) => e.stopPropagation()}
          >

            <div className="manufacturer-order-modal-header">

              <div>
                <h2>Order Details</h2>
                <p>Order #{selectedOrder.orderId}</p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                className="manufacturer-order-modal-close"
              >
                <X size={21} />
              </button>

            </div>

            <div className="manufacturer-order-modal-body">

              {/* Order Information */}
              <section className="manufacturer-order-detail-section">

                <h3>
                  <FileText size={18} />
                  Order Information
                </h3>

                <div className="manufacturer-order-detail-grid">

                  <div>
                    <span>Order ID</span>
                    <strong>#{selectedOrder.orderId}</strong>
                  </div>

                  <div>
                    <span>Quotation ID</span>
                    <strong>#{selectedOrder.quotationId}</strong>
                  </div>

                  <div>
                    <span>RFQ ID</span>
                    <strong>#{selectedOrder.rfqId}</strong>
                  </div>

                  <div>
                    <span>Component</span>
                    <strong>
                      {selectedOrder.componentName || "Not available"}
                    </strong>
                  </div>

                  <div>
                    <span>Unit Price</span>
                    <strong>{formatPrice(selectedOrder.unitPrice)}</strong>
                  </div>

                  <div>
                    <span>Batch Lead Time</span>
                    <strong>
                      {selectedOrder.batchLeadTimeDays ?? "Not available"} days
                    </strong>
                  </div>

                  <div>
                    <span>Order Status</span>
                    <strong>
                      {selectedOrder.orderStatus?.replaceAll("_", " ") || "Unknown"}
                    </strong>
                  </div>

                  <div>
                    <span>Created At</span>
                    <strong>{formatDate(selectedOrder.createdAt)}</strong>
                  </div>

                </div>

              </section>

              {/* Contract Management */}
              <section className="manufacturer-order-contract-section">

                <h3>
                  <FileText size={18} />
                  Order Contract
                </h3>

                {contractLoading ? (

                  <p className="manufacturer-contract-message">
                    <RefreshCw size={17} />
                    Loading contract details...
                  </p>

                ) : contractError && !contract ? (

                  <div className="manufacturer-contract-error">
                    {contractError}
                  </div>

                ) : contract ? (

                  <div className="manufacturer-contract-content">

                    <div className="manufacturer-contract-info">

                      <div>
                        <span>Contract ID</span>
                        <strong>#{contract.contractId}</strong>
                      </div>

                      <div>
                        <span>Contract Version</span>
                        <strong>Version {contract.contractVersion}</strong>
                      </div>

                      <div>
                        <span>Contract Status</span>
                        <strong className={`manufacturer-contract-status ${contract.contractStatus?.toLowerCase().replaceAll("_", "-")}`}>
                          {contract.contractStatus?.replaceAll("_", " ")}
                        </strong>
                      </div>

                      <div>
                        <span>Created At</span>
                        <strong>{formatDate(contract.createdAt)}</strong>
                      </div>

                    </div>

                    <div className="manufacturer-contract-acceptance">

                      <div>
                        <span>Buyer Acceptance</span>

                        <strong>
                          {contract.buyerAccepted ? (
                            <span className="manufacturer-contract-accepted">
                              <CheckCircle size={15} />
                              Accepted
                            </span>
                          ) : (
                            <span className="manufacturer-contract-pending">
                              <Clock size={15} />
                              Pending
                            </span>
                          )}
                        </strong>

                        <small>
                          {formatDate(contract.buyerAcceptedAt)}
                        </small>
                      </div>

                      <div>
                        <span>Manufacturer Acceptance</span>

                        <strong>
                          {contract.manufacturerAccepted ? (
                            <span className="manufacturer-contract-accepted">
                              <CheckCircle size={15} />
                              Accepted
                            </span>
                          ) : (
                            <span className="manufacturer-contract-pending">
                              <Clock size={15} />
                              Pending
                            </span>
                          )}
                        </strong>

                        <small>
                          {formatDate(contract.manufacturerAcceptedAt)}
                        </small>
                      </div>

                    </div>

                    <div className="manufacturer-contract-actions">

                      <button
                        type="button"
                        className="manufacturer-contract-download-button"
                        onClick={downloadContract}
                        disabled={contractActionLoading}
                      >
                        <Download size={17} />
                        {contractActionLoading
                          ? "Please wait..."
                          : "Download Contract"}
                      </button>

                      {!contract.manufacturerAccepted &&
                        contract.contractStatus === "PENDING" && (

                        <button
                          type="button"
                          className="manufacturer-contract-accept-button"
                          onClick={acceptContract}
                          disabled={contractActionLoading}
                        >
                          <CheckCircle size={17} />
                          {contractActionLoading
                            ? "Processing..."
                            : "Accept Contract"}
                        </button>

                      )}

                    </div>

                    {contract.contractStatus === "FULLY_ACCEPTED" && (

                      <div className="manufacturer-contract-success">
                        <CheckCircle size={19} />
                        <div>
                          <strong>Contract Fully Accepted</strong>
                          <p>
                            Both parties have accepted the contract.
                            The order is now confirmed.
                          </p>
                        </div>
                      </div>

                    )}

                    {contract.contractStatus === "PENDING" && (

                      <div className="manufacturer-contract-notice">
                        {contract.manufacturerAccepted
                          ? "You have accepted this contract. Waiting for the buyer to accept."
                          : "Review and download the contract before accepting it."}
                      </div>

                    )}

                    {contractError && (
                      <p className="manufacturer-contract-error">
                        {contractError}
                      </p>
                    )}

                  </div>

                ) : (

                  <p className="manufacturer-contract-message">
                    Contract information is not available.
                  </p>

                )}

              </section>

              {/* Payment Details - Read Only */}
              <section className="manufacturer-payment-section">

                <h3>
                  <CreditCard size={18} />
                  Payment Details
                </h3>

                {paymentLoading ? (

                  <p className="manufacturer-payment-message">
                    <RefreshCw size={17} />
                    Loading payment details...
                  </p>

                ) : paymentError ? (

                  <p className="manufacturer-payment-error">
                    {paymentError}
                  </p>

                ) : paymentDetails?.payment ? (

                  <div className="manufacturer-payment-content">

                    {/* Payment Summary */}
                    <div className="manufacturer-payment-summary">

                      <div>
                        <span>Total Order Amount</span>
                        <strong>
                          {formatPrice(paymentDetails.payment.totalAmount)}
                        </strong>
                      </div>

                      <div>
                        <span>Currency</span>
                        <strong>
                          {paymentDetails.payment.currency || "INR"}
                        </strong>
                      </div>

                      <div>
                        <span>Payment Status</span>
                        <strong className={getPaymentStatusClass(
                          paymentDetails.payment.paymentStatus
                        )}>
                          {paymentDetails.payment.paymentStatus || "UNKNOWN"}
                        </strong>
                      </div>

                    </div>

                    {/* Payment Milestones */}
                    <h4>Payment Milestones</h4>

                    <div className="manufacturer-payment-milestones">

                      {(paymentDetails.payment.milestones || []).map((milestone) => (

                        <div
                          key={milestone.milestoneId}
                          className="manufacturer-payment-milestone"
                        >

                          <div className="manufacturer-payment-milestone-heading">

                            <strong>
                              {milestone.milestoneType?.replaceAll("_", " ")}
                            </strong>

                            <span className={getPaymentStatusClass(
                              milestone.milestoneStatus
                            )}>
                              {milestone.milestoneStatus || "UNKNOWN"}
                            </span>

                          </div>

                          <div className="manufacturer-payment-milestone-amount">
                            {formatPrice(milestone.amount)}
                          </div>

                          <p>
                            Percentage: {milestone.percentage}%
                          </p>

                          <p>
                            Eligible At: {formatDate(milestone.eligibleAt)}
                          </p>

                          <p>
                            Paid At: {formatDate(milestone.paidAt)}
                          </p>

                        </div>

                      ))}

                    </div>

                    {/* Transaction History */}
                    <h4>Transaction History</h4>

                    {paymentDetails.transactions?.length > 0 ? (

                      <div className="manufacturer-payment-table-container">

                        <table className="manufacturer-payment-table">

                          <thead>
                            <tr>
                              <th>Transaction ID</th>
                              <th>Milestone</th>
                              <th>Amount</th>
                              <th>Method</th>
                              <th>Status</th>
                              <th>Reference</th>
                              <th>Date</th>
                            </tr>
                          </thead>

                          <tbody>

                            {paymentDetails.transactions.map((transaction) => {

                              const relatedMilestone =
                                paymentDetails.payment.milestones?.find(
                                  (milestone) =>
                                    milestone.milestoneId === transaction.milestoneId
                                );

                              return (
                                <tr key={transaction.transactionId}>

                                  <td>#{transaction.transactionId}</td>

                                  <td>
                                    {relatedMilestone?.milestoneType?.replaceAll(
                                      "_",
                                      " "
                                    ) || "Not available"}
                                  </td>

                                  <td>{formatPrice(transaction.amount)}</td>

                                  <td>
                                    {transaction.paymentMethod || "Not available"}
                                  </td>

                                  <td>
                                    <span className={getPaymentStatusClass(
                                      transaction.transactionStatus
                                    )}>
                                      {transaction.transactionStatus || "UNKNOWN"}
                                    </span>
                                  </td>

                                  <td>
                                    {transaction.transactionReference || "Not available"}
                                  </td>

                                  <td>{formatDate(transaction.transactionDate)}</td>

                                </tr>
                              );

                            })}

                          </tbody>

                        </table>

                      </div>

                    ) : (

                      <p className="manufacturer-payment-message">
                        No payment transactions have been recorded yet.
                      </p>

                    )}

                    <div className="manufacturer-payment-readonly-note">
                      <Eye size={16} />
                      Payment information is available for viewing only.
                    </div>

                  </div>

                ) : (

                  <p className="manufacturer-payment-message">
                    Payment information is not available.
                  </p>

                )}

              </section>

              {/* Shipment Management */}
              <section className="manufacturer-shipment-section">

                <h3>
                  <Truck size={18} />
                  Shipment Management
                </h3>

                {shipmentLoading ? (

                  <p className="manufacturer-shipment-message">
                    <RefreshCw size={17} />
                    Loading shipment details...
                  </p>

                ) : shipment ? (

                  <div className="manufacturer-shipment-details">

                    <div className="manufacturer-shipment-grid">

                      <div>
                        <span>Carrier</span>
                        <strong>{shipment.carrierName}</strong>
                      </div>

                      <div>
                        <span>Tracking Number</span>
                        <strong>{shipment.trackingNumber}</strong>
                      </div>

                      <div>
                        <span>Dispatch Date</span>
                        <strong>{shipment.dispatchDate || "Not available"}</strong>
                      </div>

                      <div>
                        <span>Expected Delivery</span>
                        <strong>{shipment.expectedDeliveryDate || "Not available"}</strong>
                      </div>

                      <div>
                        <span>Shipment Status</span>
                        <strong className="manufacturer-shipment-status">
                          {shipment.shipmentStatus?.replaceAll("_", " ")}
                        </strong>
                      </div>

                      <div>
                        <span>Delivered At</span>
                        <strong>{formatDate(shipment.deliveredAt)}</strong>
                      </div>

                    </div>

                    {shipment.dispatchRemarks && (
                      <div className="manufacturer-shipment-remarks">
                        <span>Dispatch Remarks</span>
                        <p>{shipment.dispatchRemarks}</p>
                      </div>
                    )}

                    <div className="manufacturer-shipment-actions">

                      {shipment.shipmentStatus === "NOT_DISPATCHED" && (
                        <button
                          type="button"
                          disabled={shipmentActionLoading}
                          onClick={() => updateShipmentStatus("DISPATCHED")}
                        >
                          {shipmentActionLoading ? "Updating..." : "Mark as Dispatched"}
                        </button>
                      )}

                      {shipment.shipmentStatus === "DISPATCHED" && (
                        <button
                          type="button"
                          disabled={shipmentActionLoading}
                          onClick={() => updateShipmentStatus("IN_TRANSIT")}
                        >
                          {shipmentActionLoading ? "Updating..." : "Mark In Transit"}
                        </button>
                      )}

                      {shipment.shipmentStatus === "IN_TRANSIT" && (
                        <button
                          type="button"
                          disabled={shipmentActionLoading}
                          onClick={() => updateShipmentStatus("OUT_FOR_DELIVERY")}
                        >
                          {shipmentActionLoading ? "Updating..." : "Mark Out for Delivery"}
                        </button>
                      )}

                      {shipment.shipmentStatus === "OUT_FOR_DELIVERY" && (
                        <p>
                          Waiting for the buyer to confirm delivery.
                        </p>
                      )}

                      {shipment.shipmentStatus === "DELIVERED" && (
                        <p>
                          Shipment successfully delivered.
                        </p>
                      )}

                    </div>

                  </div>

                ) : selectedOrder.orderStatus === "CONFIRMED" ? (

                  <div className="manufacturer-shipment-form">

                    <p>
                      Create a shipment after production is approved and ready for dispatch.
                    </p>

                    <div className="manufacturer-shipment-grid">

                      <div>
                        <label>Carrier Name *</label>
                        <input
                          type="text"
                          value={shipmentForm.carrierName}
                          onChange={(e) =>
                            setShipmentForm({
                              ...shipmentForm,
                              carrierName: e.target.value
                            })
                          }
                          placeholder="e.g. Blue Dart"
                          maxLength={150}
                        />
                      </div>

                      <div>
                        <label>Tracking Number *</label>
                        <input
                          type="text"
                          value={shipmentForm.trackingNumber}
                          onChange={(e) =>
                            setShipmentForm({
                              ...shipmentForm,
                              trackingNumber: e.target.value
                            })
                          }
                          placeholder="Enter tracking number"
                          maxLength={150}
                        />
                      </div>

                      <div>
                        <label>Dispatch Date *</label>
                        <input
                          type="date"
                          value={shipmentForm.dispatchDate}
                          onChange={(e) =>
                            setShipmentForm({
                              ...shipmentForm,
                              dispatchDate: e.target.value
                            })
                          }
                        />
                      </div>

                      <div>
                        <label>Expected Delivery Date *</label>
                        <input
                          type="date"
                          value={shipmentForm.expectedDeliveryDate}
                          onChange={(e) =>
                            setShipmentForm({
                              ...shipmentForm,
                              expectedDeliveryDate: e.target.value
                            })
                          }
                        />
                      </div>

                    </div>

                    <div className="manufacturer-shipment-remarks-field">
                      <label>Dispatch Remarks</label>
                      <textarea
                        value={shipmentForm.dispatchRemarks}
                        onChange={(e) =>
                          setShipmentForm({
                            ...shipmentForm,
                            dispatchRemarks: e.target.value
                          })
                        }
                        placeholder="Optional shipment information..."
                        maxLength={2000}
                      />
                    </div>

                    <button
                      type="button"
                      disabled={shipmentActionLoading}
                      onClick={createShipment}
                    >
                      {shipmentActionLoading
                        ? "Creating Shipment..."
                        : "Create Shipment"}
                    </button>

                  </div>

                ) : (

                  <p className="manufacturer-shipment-message">
                    Shipment creation is available only for confirmed orders.
                  </p>

                )}

                {shipmentError && (
                  <p className="manufacturer-shipment-error">
                    {shipmentError}
                  </p>
                )}

                {shipmentSuccess && (
                  <p className="manufacturer-shipment-success">
                    {shipmentSuccess}
                  </p>
                )}

              </section>

              {/* Buyer Information */}
              <section className="manufacturer-order-buyer-section">

                <h3>
                  <Building2 size={18} />
                  Buyer Information
                </h3>

                {hasBuyerIdentity(selectedOrder) ? (

                  <div className="manufacturer-order-detail-grid">

                    <div>
                      <span>Company Name</span>
                      <strong>{selectedOrder.buyerCompanyName}</strong>
                    </div>

                    <div>
                      <span>Contact Person</span>
                      <strong>
                        {selectedOrder.buyerContactPerson || "Not available"}
                      </strong>
                    </div>

                    <div>
                      <span>Email</span>
                      <strong>
                        {selectedOrder.buyerEmail || "Not available"}
                      </strong>
                    </div>

                    <div>
                      <span>Phone</span>
                      <strong>
                        {selectedOrder.buyerPhone || "Not available"}
                      </strong>
                    </div>

                    <div>
                      <span>GSTIN</span>
                      <strong>
                        {selectedOrder.buyerGstin || "Not available"}
                      </strong>
                    </div>

                    <div>
                      <span>Industry Category</span>
                      <strong>
                        {selectedOrder.buyerIndustryCategory || "Not available"}
                      </strong>
                    </div>

                    <div className="manufacturer-order-address">
                      <span>Business Address</span>
                      <strong>
                        {selectedOrder.buyerAddress || "Not available"}
                      </strong>
                    </div>

                  </div>

                ) : (

                  <div className="manufacturer-order-identity-locked">

                    <Clock size={21} />

                    <div>
                      <strong>Buyer Identity Confidential</strong>
                      <p>
                        Buyer information will be available after both parties
                        mutually accept the quotation.
                      </p>
                    </div>

                  </div>

                )}

              </section>

              {/* Cancellation Management */}
              <section className="manufacturer-order-cancellation-section">

                <h3>
                  <Ban size={18} />
                  Cancellation Management
                </h3>

                {pendingCancellation ? (

                  <div className="manufacturer-pending-cancellation">

                    <div className="manufacturer-cancellation-pending-heading">
                      <Clock size={18} />
                      <strong>Cancellation Request Pending</strong>
                    </div>

                    <p>
                      <strong>Requested by:</strong>{" "}
                      {pendingCancellation.requestedByCurrentBusiness
                        ? "You"
                        : "Buyer"}
                    </p>

                    <p>
                      <strong>Reason:</strong>{" "}
                      {pendingCancellation.requestReason}
                    </p>

                    <p>
                      <strong>Requested at:</strong>{" "}
                      {formatDate(pendingCancellation.requestedAt)}
                    </p>

                    {pendingCancellation.requestedByCurrentBusiness ? (

                      <p className="manufacturer-cancellation-waiting">
                        Awaiting the buyer's response.
                      </p>

                    ) : (

                      <>

                        <p className="manufacturer-cancellation-response-required">
                          Your response is required.
                        </p>

                        {!showResponseForm ? (

                          <button
                            type="button"
                            className="manufacturer-cancellation-respond-button"
                            onClick={() => {
                              setShowResponseForm(true);
                              setActionError("");
                              setActionSuccess("");
                            }}
                          >
                            Respond to Request
                          </button>

                        ) : (

                          <div className="manufacturer-cancellation-response-form">

                            <label>Response Reason *</label>

                            <textarea
                              value={responseReason}
                              onChange={(e) => setResponseReason(e.target.value)}
                              placeholder="Explain why you approve or reject this request..."
                              maxLength={1000}
                            />

                            <div className="manufacturer-cancellation-response-actions">

                              <button
                                type="button"
                                className="manufacturer-cancellation-approve"
                                disabled={actionLoading}
                                onClick={() => respondToCancellation(true)}
                              >
                                <CheckCircle size={16} />
                                Approve
                              </button>

                              <button
                                type="button"
                                className="manufacturer-cancellation-reject"
                                disabled={actionLoading}
                                onClick={() => respondToCancellation(false)}
                              >
                                <XCircle size={16} />
                                Reject
                              </button>

                            </div>

                            <button
                              type="button"
                              className="manufacturer-cancellation-cancel-form"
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

                      </>

                    )}

                  </div>

                ) : selectedOrder.orderStatus === "CONFIRMED" ? (

                  <>

                    {!showCancellationForm ? (

                      <button
                        type="button"
                        className="manufacturer-cancellation-request-button"
                        onClick={() => {
                          setShowCancellationForm(true);
                          setActionError("");
                          setActionSuccess("");
                        }}
                      >
                        <Ban size={16} />
                        Request Order Cancellation
                      </button>

                    ) : (

                      <div className="manufacturer-cancellation-form">

                        <label>Cancellation Reason *</label>

                        <textarea
                          value={cancellationReason}
                          onChange={(e) => setCancellationReason(e.target.value)}
                          placeholder="Explain why you want to cancel this order..."
                          maxLength={1000}
                        />

                        <div className="manufacturer-cancellation-form-actions">

                          <button
                            type="button"
                            className="manufacturer-cancellation-submit"
                            disabled={actionLoading}
                            onClick={requestCancellation}
                          >
                            {actionLoading ? "Submitting..." : "Submit Request"}
                          </button>

                          <button
                            type="button"
                            className="manufacturer-cancellation-cancel-form"
                            onClick={() => {
                              setShowCancellationForm(false);
                              setCancellationReason("");
                              setActionError("");
                            }}
                          >
                            Cancel
                          </button>

                        </div>

                      </div>

                    )}

                  </>

                ) : (

                  <p className="manufacturer-cancellation-unavailable">
                    Cancellation actions are not available for this order status.
                  </p>

                )}

                {actionError && (
                  <p className="manufacturer-cancellation-error">
                    {actionError}
                  </p>
                )}

                {actionSuccess && (
                  <p className="manufacturer-cancellation-success">
                    {actionSuccess}
                  </p>
                )}

              </section>

              {/* Cancellation History */}
              <section className="manufacturer-order-history-section">

                <h3>
                  <History size={18} />
                  Cancellation History
                </h3>

                {historyLoading ? (

                  <p className="manufacturer-order-history-message">
                    Loading cancellation history...
                  </p>

                ) : cancellationHistory.length === 0 ? (

                  <p className="manufacturer-order-history-message">
                    No cancellation requests have been made for this order.
                  </p>

                ) : (

                  <div className="manufacturer-cancellation-history-list">

                    {cancellationHistory.map((item) => (

                      <div
                        key={item.cancellationId}
                        className="manufacturer-cancellation-history-item"
                      >

                        <div className="manufacturer-cancellation-history-top">

                          <strong>
                            Cancellation #{item.cancellationId}
                          </strong>

                          <span
                            className={`manufacturer-cancellation-history-status ${
                              item.cancellationStatus?.toLowerCase()
                            }`}
                          >
                            {item.cancellationStatus}
                          </span>

                        </div>

                        <p>
                          <strong>Requested by:</strong>{" "}
                          {item.requestedByCurrentBusiness ? "You" : "Buyer"}
                        </p>

                        <p>
                          <strong>Request reason:</strong>{" "}
                          {item.requestReason}
                        </p>

                        <p>
                          <strong>Requested at:</strong>{" "}
                          {formatDate(item.requestedAt)}
                        </p>

                        {item.responseReason && (
                          <p>
                            <strong>Response reason:</strong>{" "}
                            {item.responseReason}
                          </p>
                        )}

                        {item.respondedAt && (
                          <p>
                            <strong>Responded at:</strong>{" "}
                            {formatDate(item.respondedAt)}
                          </p>
                        )}

                      </div>

                    ))}

                  </div>

                )}

              </section>

            </div>

            <div className="manufacturer-order-modal-footer">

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

export default ManufacturerOrders;
