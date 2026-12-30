
import React, { useEffect, useState } from "react";
import {
  Truck,
  RefreshCw,
  PackageCheck,
  Clock,
  AlertCircle,
  CheckCircle,
  MapPin
} from "lucide-react";

import apiClient from "../../api/apiClient";
import "./BuyerShipment.css";

function BuyerShipment() {
  const [shipments, setShipments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [confirmingId, setConfirmingId] = useState(null);
  const [success, setSuccess] = useState("");

  const fetchShipments = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await apiClient.get("/buyer/shipments");

      const data = response.data;
      setShipments(
        Array.isArray(data)
          ? data
          : data?.shipments || []
      );
    } catch (err) {
      console.error("Fetch shipments error:", err);
      setError(
        err.response?.data?.message ||
        err.response?.data?.error ||
        "Unable to load shipments."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchShipments();
  }, []);

  const confirmDelivery = async (orderId) => {
    const confirmed = window.confirm(
      "Are you sure you have received this order?"
    );

    if (!confirmed) return;

    try {
      setConfirmingId(orderId);
      setError("");
      setSuccess("");

      await apiClient.patch(
        `/buyer/orders/${orderId}/shipment/confirm-delivery`
      );

      setSuccess(`Delivery confirmed for Order #${orderId}.`);
      await fetchShipments();
    } catch (err) {
      console.error("Delivery confirmation error:", err);
      setError(
        err.response?.data?.message ||
        err.response?.data?.error ||
        "Unable to confirm delivery."
      );
    } finally {
      setConfirmingId(null);
    }
  };

  const formatDate = (date) => {
    if (!date) return "Not available";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric"
    });
  };

  const getStatusClass = (status) => {
    return (status || "unknown").toLowerCase().replaceAll("_", "-");
  };

  if (loading) {
    return (
      <div className="buyer-shipment-page">
        <div className="buyer-shipment-loading">
          <RefreshCw className="spin" size={22} />
          <p>Loading shipments...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="buyer-shipment-page">

      <div className="buyer-shipment-header">
        <div>
          <p className="buyer-shipment-eyebrow">ORDER MANAGEMENT</p>
          <h1>My Shipments</h1>
          <p>Track your orders and confirm delivery.</p>
        </div>

        <button
          className="buyer-shipment-refresh"
          onClick={fetchShipments}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="buyer-shipment-alert error">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {success && (
        <div className="buyer-shipment-alert success">
          <CheckCircle size={18} />
          {success}
        </div>
      )}

      {shipments.length === 0 ? (
        <div className="buyer-shipment-empty">
          <Truck size={42} />
          <h3>No shipments available</h3>
          <p>
            Shipments will appear here when manufacturers dispatch your orders.
          </p>
        </div>
      ) : (
        <div className="buyer-shipment-list">
          {shipments.map((shipment) => (
            <div
              className="buyer-shipment-card"
              key={shipment.shipmentId}
            >
              <div className="buyer-shipment-card-header">
                <div className="buyer-shipment-order">
                  <div className="buyer-shipment-icon">
                    <Truck size={21} />
                  </div>

                  <div>
                    <h3>Order #{shipment.orderId}</h3>
                    <span>
                      Shipment #{shipment.shipmentId}
                    </span>
                  </div>
                </div>

                <span
                  className={`buyer-shipment-status ${getStatusClass(
                    shipment.shipmentStatus
                  )}`}
                >
                  {shipment.shipmentStatus?.replaceAll("_", " ") || "Unknown"}
                </span>
              </div>

              <div className="buyer-shipment-details">
                <div>
                  <span>Carrier</span>
                  <strong>{shipment.carrierName || "Not available"}</strong>
                </div>

                <div>
                  <span>Tracking Number</span>
                  <strong>{shipment.trackingNumber || "Not available"}</strong>
                </div>

                <div>
                  <span>Dispatch Date</span>
                  <strong>{formatDate(shipment.dispatchDate)}</strong>
                </div>

                <div>
                  <span>Expected Delivery</span>
                  <strong>{formatDate(shipment.expectedDeliveryDate)}</strong>
                </div>
              </div>

              {shipment.dispatchRemarks && (
                <div className="buyer-shipment-remarks">
                  <MapPin size={16} />
                  <span>{shipment.dispatchRemarks}</span>
                </div>
              )}

              {shipment.deliveredAt && (
                <div className="buyer-shipment-delivered">
                  <PackageCheck size={18} />
                  Delivered on {formatDate(shipment.deliveredAt)}
                </div>
              )}

              {shipment.shipmentStatus === "OUT_FOR_DELIVERY" && (
                <div className="buyer-shipment-confirm">
                  <div>
                    <Clock size={18} />
                    <span>Your order is out for delivery.</span>
                  </div>

                  <button
                    onClick={() => confirmDelivery(shipment.orderId)}
                    disabled={confirmingId === shipment.orderId}
                  >
                    <CheckCircle size={17} />
                    {confirmingId === shipment.orderId
                      ? "Confirming..."
                      : "Confirm Delivery"}
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default BuyerShipment;
