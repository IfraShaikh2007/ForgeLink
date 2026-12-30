
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  ClipboardList,
  FileText,
  Package,
  ShoppingCart,
  Plus,
  ArrowRight,
  RefreshCw
} from "lucide-react";

import apiClient from "../../api/apiClient";
import "./ManufacturerDashboard.css";

function ManufacturerDashboard() {
  const [stats, setStats] = useState({
    incomingRfqs: null,
    submittedQuotations: null,
    activeOrders: null,
    listedProducts: null
  });

  const [loading, setLoading] = useState(true);
  const [errors, setErrors] = useState([]);

  const fetchDashboardStats = async () => {
    try {
      setLoading(true);
      setErrors([]);

      const results = await Promise.allSettled([
        apiClient.get("/manufacturer/rfqs"),
        apiClient.get("/manufacturer/quotations"),
        apiClient.get("/manufacturer/orders"),
        apiClient.get("/manufacturer/products")
      ]);

      const errorMessages = [];

      const getArray = (result, moduleName) => {
        if (result.status === "rejected") {
          console.error(
            `Unable to load ${moduleName}:`,
            result.reason
          );

          errorMessages.push(moduleName);
          return null;
        }

        if (!Array.isArray(result.value.data)) {
          console.error(
            `Invalid ${moduleName} response:`,
            result.value.data
          );

          errorMessages.push(moduleName);
          return null;
        }

        return result.value.data;
      };

      const rfqs = getArray(results[0], "Incoming RFQs");
      const quotations = getArray(results[1], "Quotations");
      const orders = getArray(results[2], "Orders");
      const products = getArray(results[3], "Products");

      const terminalOrderStatuses = [
        "CANCELLED",
        "DELIVERED",
        "COMPLETED"
      ];

      const activeOrders = orders
        ? orders.filter((order) => {
            const status = String(
              order.orderStatus || ""
            ).toUpperCase();

            return !terminalOrderStatuses.includes(status);
          }).length
        : null;

      setStats({
        incomingRfqs: rfqs ? rfqs.length : null,
        submittedQuotations: quotations
          ? quotations.length
          : null,
        activeOrders,
        listedProducts: products ? products.length : null
      });

      setErrors(errorMessages);

    } catch (err) {
      console.error("Dashboard statistics error:", err);
      setErrors(["Dashboard data"]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  const overviewItems = [
    {
      title: "Incoming RFQs",
      value: stats.incomingRfqs,
      description: "RFQs received from buyers",
      icon: <ClipboardList size={20} />
    },
    {
      title: "Submitted Quotations",
      value: stats.submittedQuotations,
      description: "Quotations sent to buyers",
      icon: <FileText size={20} />
    },
    {
      title: "Active Orders",
      value: stats.activeOrders,
      description: "Orders currently in progress",
      icon: <ShoppingCart size={20} />
    },
    {
      title: "Listed Products",
      value: stats.listedProducts,
      description: "Products in your catalogue",
      icon: <Package size={20} />
    }
  ];

  const quickActions = [
    {
      title: "Review Incoming RFQs",
      description: "Explore buyer requirements and specifications.",
      path: "/manufacturer/incoming-rfqs",
      icon: <ClipboardList size={21} />
    },
    {
      title: "Manage Quotations",
      description: "Prepare and review your submitted quotations.",
      path: "/manufacturer/quotations",
      icon: <FileText size={21} />
    },
    {
      title: "Manage Products",
      description: "Maintain product specifications and capacity.",
      path: "/manufacturer/products",
      icon: <Package size={21} />
    },
    {
      title: "Track Orders",
      description: "Monitor orders and production progress.",
      path: "/manufacturer/orders",
      icon: <ShoppingCart size={21} />
    }
  ];

  return (
    <div className="manufacturer-dashboard-content">

      <section className="dashboard-welcome">

        <div>
          <p className="welcome-eyebrow">
            MANUFACTURER OVERVIEW
          </p>

          <h1>Manage your manufacturing business</h1>

          <p>
            Review buyer requirements, submit competitive
            quotations, manage products and track orders.
          </p>
        </div>

        <div className="dashboard-header-actions">

          <button
            type="button"
            className="dashboard-refresh-btn"
            onClick={fetchDashboardStats}
            disabled={loading}
          >
            <RefreshCw
              size={16}
              className={loading ? "dashboard-refresh-spinner" : ""}
            />
            Refresh
          </button>

          <Link
            to="/manufacturer/products/new"
            className="dashboard-primary-btn"
          >
            <Plus size={17} />
            Add Product
          </Link>

        </div>

      </section>

      <section className="dashboard-stats-grid">

        {overviewItems.map((item) => (
          <div
            className="dashboard-stat-card"
            key={item.title}
          >
            <div className="stat-card-top">
              <span>{item.title}</span>
              <span className="stat-icon">{item.icon}</span>
            </div>

            <h2>
              {loading
                ? "..."
                : item.value === null
                  ? "—"
                  : item.value}
            </h2>

            <p>{item.description}</p>
          </div>
        ))}

      </section>

      {errors.length > 0 && (
        <div className="dashboard-data-error">
          <p>
            Unable to load: {errors.join(", ")}.
            Please refresh the dashboard.
          </p>
        </div>
      )}

      <section className="dashboard-quick-actions">

        <div className="dashboard-section-heading">
          <div>
            <h2>Quick Actions</h2>
            <p>Access your important business activities.</p>
          </div>
        </div>

        <div className="dashboard-actions-grid">

          {quickActions.map((action) => (
            <Link
              to={action.path}
              className="dashboard-action-card"
              key={action.title}
            >
              <span className="action-icon">
                {action.icon}
              </span>

              <div>
                <h3>{action.title}</h3>
                <p>{action.description}</p>
              </div>

              <ArrowRight
                size={18}
                className="action-arrow"
              />
            </Link>
          ))}

        </div>

      </section>

      <div className="dashboard-note">
        <strong>Dashboard data</strong>

        <p>
          {loading
            ? "Fetching your latest business information..."
            : errors.length > 0
              ? "Some dashboard statistics could not be loaded. Use Refresh to try again."
              : "Your dashboard statistics are connected to your live RFQ, quotation, order and product data."}
        </p>
      </div>

    </div>
  );
}

export default ManufacturerDashboard;
