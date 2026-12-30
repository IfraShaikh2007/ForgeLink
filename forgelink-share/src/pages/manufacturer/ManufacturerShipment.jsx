
import React, { useEffect, useState } from "react";
import {
  Truck,
  Package,
  MapPin,
  Calendar,
  RefreshCw,
  Plus,
  Clock,
  CheckCircle,
  AlertCircle
} from "lucide-react";

import apiClient from "../../api/apiClient";
import "./ManufacturerShipment.css";

function ManufacturerShipment() {
  const [shipments, setShipments] = useState([]);
  const [eligibleOrders, setEligibleOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [selectedOrderId, setSelectedOrderId] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const today = new Date().toISOString().split("T")[0];

  const [shipmentForm, setShipmentForm] = useState({
    carrierName: "",
    trackingNumber: "",
    dispatchDate: today,
    expectedDeliveryDate: "",
    dispatchRemarks: ""
  });

  useEffect(() => {
    fetchShipmentData();
  }, []);

  const fetchShipmentData = async () => {
    try {
      setLoading(true);
      setError("");

      const [shipmentResponse, orderResponse] = await Promise.all([
        apiClient.get("/manufacturer/shipments"),
        apiClient.get("/manufacturer/orders")
      ]);

      const shipmentList = shipmentResponse.data || [];
      const orderList = orderResponse.data || [];

      setShipments(shipmentList);

      const existingShipmentOrderIds = new Set(
        shipmentList.map(shipment => Number(shipment.orderId))
      );

      const confirmedOrders = orderList.filter(
        order =>
          order.orderStatus === "CONFIRMED" &&
          !existingShipmentOrderIds.has(Number(order.orderId))
      );

      const eligibleResults = await Promise.all(
        confirmedOrders.map(async order => {
          try {
            const milestoneResponse = await apiClient.get(
              `/orders/${order.orderId}/production/milestones`
            );

            const milestones = milestoneResponse.data || [];

            const dispatchMilestone = milestones.find(
              milestone =>
                milestone.milestoneName === "READY_FOR_DISPATCH"
            );

            if (
              dispatchMilestone &&
              dispatchMilestone.milestoneStatus === "APPROVED"
            ) {
              return order;
            }

            return null;
          } catch (err) {
            console.error(
              `Could not check milestones for order ${order.orderId}`,
              err
            );
            return null;
          }
        })
      );

      setEligibleOrders(eligibleResults.filter(Boolean));
    } catch (err) {
      console.error("Shipment loading error:", err);
      setError("Unable to load shipment information. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleFormChange = event => {
    const { name, value } = event.target;

    setShipmentForm(previous => ({
      ...previous,
      [name]: value
    }));
  };

  const handleCreateShipment = async orderId => {
    try {
      setSubmitting(true);
      setError("");
      setSuccess("");

      await apiClient.post(
        `/manufacturer/orders/${orderId}/shipment`,
        shipmentForm
      );

      setSuccess(`Shipment created successfully for Order #${orderId}.`);

      setSelectedOrderId(null);

      setShipmentForm({
        carrierName: "",
        trackingNumber: "",
        dispatchDate: today,
        expectedDeliveryDate: "",
        dispatchRemarks: ""
      });

      await fetchShipmentData();
    } 
     catch (err) {
  console.error("Shipment creation error:", err);
  console.log("HTTP Status:", err.response?.status);
  console.log("Backend Response:", err.response?.data);

  setError(
    err.response?.data?.message ||
    err.response?.data?.error ||
    JSON.stringify(err.response?.data) ||
    err.message
  );
} finally {
      setSubmitting(false);
    }
  };

  const handleStatusUpdate = async (orderId, status) => {
    try {
      setError("");
      setSuccess("");

      await apiClient.patch(
        `/manufacturer/orders/${orderId}/shipment/status`,
        null,
        {
          params: { status }
        }
      );

      setSuccess(`Shipment status updated to ${status.replaceAll("_", " ")}.`);

      await fetchShipmentData();
    } catch (err) {
      console.error("Shipment status update error:", err);

      setError(
        err.response?.data?.message ||
        "Unable to update shipment status."
      );
    }
  };

  const getNextStatus = status => {
    const transitions = {
      NOT_DISPATCHED: "DISPATCHED",
      DISPATCHED: "IN_TRANSIT",
      IN_TRANSIT: "OUT_FOR_DELIVERY"
    };

    return transitions[status] || null;
  };

  const formatStatus = status =>
    status?.replaceAll("_", " ") || "UNKNOWN";

  if (loading) {
    return (
      <div className="manufacturer-shipment-page">
        <div className="shipment-loading">
          <RefreshCw size={22} className="shipment-spinner" />
          <p>Loading shipment information...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="manufacturer-shipment-page">

      <div className="manufacturer-shipment-header">
        <div>
          <p className="shipment-eyebrow">LOGISTICS MANAGEMENT</p>
          <h1>Shipment Management</h1>
          <p className="shipment-subtitle">
            Create shipments and manage delivery progress for your orders.
          </p>
        </div>

        <button
          className="shipment-refresh-button"
          onClick={fetchShipmentData}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="shipment-alert shipment-error">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {success && (
        <div className="shipment-alert shipment-success">
          <CheckCircle size={18} />
          {success}
        </div>
      )}

      <div className="shipment-summary-grid">

        <div className="shipment-summary-card">
          <div className="shipment-summary-icon">
            <Truck size={21} />
          </div>
          <div>
            <p>Total Shipments</p>
            <h2>{shipments.length}</h2>
          </div>
        </div>

        <div className="shipment-summary-card">
          <div className="shipment-summary-icon">
            <Package size={21} />
          </div>
          <div>
            <p>Ready for Dispatch</p>
            <h2>{eligibleOrders.length}</h2>
          </div>
        </div>

        <div className="shipment-summary-card">
          <div className="shipment-summary-icon">
            <MapPin size={21} />
          </div>
          <div>
            <p>Delivered</p>
            <h2>
              {shipments.filter(
                shipment => shipment.shipmentStatus === "DELIVERED"
              ).length}
            </h2>
          </div>
        </div>

      </div>

      <section className="shipment-section">

        <div className="shipment-section-heading">
          <div>
            <h2>Orders Ready for Dispatch</h2>
            <p>
              Orders with buyer-approved final quality inspection.
            </p>
          </div>
        </div>

        {eligibleOrders.length === 0 ? (
          <div className="shipment-empty-state">
            <Package size={32} />
            <h3>No orders ready for dispatch</h3>
            <p>
              An order will appear here after its READY_FOR_DISPATCH
              milestone is approved by the buyer.
            </p>
          </div>
        ) : (
          <div className="shipment-eligible-list">
            {eligibleOrders.map(order => (
              <div className="shipment-order-card" key={order.orderId}>
                <div className="shipment-order-information">
                  <div className="shipment-order-icon">
                    <Package size={22} />
                  </div>

                  <div>
                    <h3>{order.componentName || `Order #${order.orderId}`}</h3>
                    <p>Order #{order.orderId}</p>
                  </div>
                </div>

                <div className="shipment-order-action">
                  {selectedOrderId === order.orderId ? (
                    <button
                      className="shipment-secondary-button"
                      onClick={() => setSelectedOrderId(null)}
                    >
                      Cancel
                    </button>
                  ) : (
                    <button
                      className="shipment-primary-button"
                      onClick={() => {
                        setError("");
                        setSelectedOrderId(order.orderId);
                      }}
                    >
                      <Plus size={16} />
                      Create Shipment
                    </button>
                  )}
                </div>

                {selectedOrderId === order.orderId && (
                  <form
                    className="shipment-create-form"
                    onSubmit={event => {
                      event.preventDefault();
                      handleCreateShipment(order.orderId);
                    }}
                  >
                    <h3>Shipment Details</h3>

                    <div className="shipment-form-grid">

                      <div className="shipment-form-group">
                        <label>Carrier Name</label>
                        <input
                          type="text"
                          name="carrierName"
                          value={shipmentForm.carrierName}
                          onChange={handleFormChange}
                          placeholder="Enter courier or transport company"
                          required
                        />
                      </div>

                      <div className="shipment-form-group">
                        <label>Tracking Number</label>
                        <input
                          type="text"
                          name="trackingNumber"
                          value={shipmentForm.trackingNumber}
                          onChange={handleFormChange}
                          placeholder="Enter tracking number"
                          required
                        />
                      </div>

                      <div className="shipment-form-group">
                        <label>Dispatch Date</label>
                        <input
                          type="date"
                          name="dispatchDate"
                          value={shipmentForm.dispatchDate}
                          min={today}
                          onChange={handleFormChange}
                          required
                        />
                      </div>

                      <div className="shipment-form-group">
                        <label>Expected Delivery Date</label>
                        <input
                          type="date"
                          name="expectedDeliveryDate"
                          value={shipmentForm.expectedDeliveryDate}
                          min={shipmentForm.dispatchDate || today}
                          onChange={handleFormChange}
                          required
                        />
                      </div>

                      <div className="shipment-form-group shipment-full-width">
                        <label>Dispatch Remarks</label>
                        <textarea
                          name="dispatchRemarks"
                          value={shipmentForm.dispatchRemarks}
                          onChange={handleFormChange}
                          placeholder="Enter optional shipment remarks"
                          rows="3"
                        />
                      </div>

                    </div>

                    <button
                      type="submit"
                      className="shipment-primary-button"
                      disabled={submitting}
                    >
                      {submitting ? "Creating..." : "Confirm Shipment"}
                    </button>
                  </form>
                )}
              </div>
            ))}
          </div>
        )}

      </section>

      <section className="shipment-section">

        <div className="shipment-section-heading">
          <div>
            <h2>All Shipments</h2>
            <p>Track and update your dispatched orders.</p>
          </div>
        </div>

        {shipments.length === 0 ? (
          <div className="shipment-empty-state">
            <Truck size={32} />
            <h3>No shipments created yet</h3>
            <p>Your created shipments will appear here.</p>
          </div>
        ) : (
          <div className="shipment-table-wrapper">
            <table className="shipment-table">
              <thead>
                <tr>
                  <th>Shipment</th>
                  <th>Carrier</th>
                  <th>Tracking Number</th>
                  <th>Expected Delivery</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {shipments.map(shipment => {
                  const nextStatus = getNextStatus(
                    shipment.shipmentStatus
                  );

                  return (
                    <tr key={shipment.shipmentId}>
                      <td>
                        <strong>#{shipment.orderId}</strong>
                      </td>

                      <td>{shipment.carrierName}</td>

                      <td>{shipment.trackingNumber}</td>

                      <td>
                        <span className="shipment-date">
                          <Calendar size={14} />
                          {shipment.expectedDeliveryDate || "Not specified"}
                        </span>
                      </td>

                      <td>
                        <span
                          className={`shipment-status shipment-status-${shipment.shipmentStatus?.toLowerCase()}`}
                        >
                          {formatStatus(shipment.shipmentStatus)}
                        </span>
                      </td>

                      <td>
                        {nextStatus ? (
                          <button
                            className="shipment-update-button"
                            onClick={() =>
                              handleStatusUpdate(
                                shipment.orderId,
                                nextStatus
                              )
                            }
                          >
                            Update to {formatStatus(nextStatus)}
                          </button>
                        ) : shipment.shipmentStatus === "DELIVERED" ? (
                          <span className="shipment-completed">
                            <CheckCircle size={15} />
                            Completed
                          </span>
                        ) : (
                          <span className="shipment-waiting">
                            <Clock size={15} />
                            Awaiting buyer
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

      </section>

    </div>
  );
}

export default ManufacturerShipment;
