
import React, { useEffect, useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import {
  Plus,
  Package,
  Pencil,
  Power,
  RefreshCw,
  MapPin,
  Clock,
  Boxes,
  IndianRupee,
  CheckCircle
} from "lucide-react";

import apiClient from "../../../api/apiClient";
import "./MyProducts.css";

function MyProducts() {
  const navigate = useNavigate();
  const location = useLocation();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  const successMessage = location.state?.successMessage;
  const createdProductId = location.state?.createdProductId;

  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await apiClient.get("/manufacturer/products");

      setProducts(
        Array.isArray(response.data) ? response.data : []
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load your products. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleDeactivate = async (productId, productName) => {
    const confirmed = window.confirm(
      `Are you sure you want to deactivate "${productName}"? It will no longer appear in the buyer catalogue.`
    );

    if (!confirmed) return;

    try {
      setUpdatingId(productId);
      setActionError("");

      await apiClient.delete(
        `/manufacturer/products/${productId}`
      );

      await fetchProducts();
    } catch (err) {
      setActionError(
        err.response?.data?.message ||
        "Unable to deactivate this product."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const formatPrice = (price) => {
    if (price === null || price === undefined) {
      return "Not specified";
    }

    return `₹${Number(price).toLocaleString("en-IN")}`;
  };

  const formatDate = (date) => {
    if (!date) return "Not available";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });
  };

  const activeCount = products.filter(
    (product) => product.status === "ACTIVE"
  ).length;

  const inactiveCount = products.filter(
    (product) => product.status === "INACTIVE"
  ).length;

  return (
    <div className="my-products-page">

      {/* PAGE HEADER */}
      <div className="products-page-header">
        <div>
          <span className="products-eyebrow">
            PRODUCT MANAGEMENT
          </span>

          <h1>My Products</h1>

          <p>
            Manage your product catalogue and manufacturing
            specifications.
          </p>
        </div>

        <Link
          to="/manufacturer/products/new"
          className="add-product-btn"
        >
          <Plus size={18} />
          Add Product
        </Link>
      </div>

      {/* SUCCESS MESSAGE */}
      {successMessage && (
        <div className="product-success-message">
          <CheckCircle size={19} />

          <div>
            <strong>{successMessage}</strong>

            {createdProductId !== undefined && (
              <p>
                Your new Product ID is: #{createdProductId}
              </p>
            )}
          </div>
        </div>
      )}

      {/* PRODUCT SUMMARY */}
      <div className="products-summary-grid">

        <div className="products-summary-card">
          <div className="summary-icon">
            <Package size={20} />
          </div>
          <div>
            <span>Total Products</span>
            <h2>{products.length}</h2>
          </div>
        </div>

        <div className="products-summary-card">
          <div className="summary-icon active-summary-icon">
            <Power size={20} />
          </div>
          <div>
            <span>Active Listings</span>
            <h2>{activeCount}</h2>
          </div>
        </div>

        <div className="products-summary-card">
          <div className="summary-icon inactive-summary-icon">
            <Boxes size={20} />
          </div>
          <div>
            <span>Inactive Listings</span>
            <h2>{inactiveCount}</h2>
          </div>
        </div>

      </div>

      {/* ACTION ERROR */}
      {actionError && (
        <div className="products-error-message">
          {actionError}
        </div>
      )}

      {/* PRODUCTS SECTION */}
      <div className="products-list-section">

        <div className="products-list-heading">
          <div>
            <h2>Product Catalogue</h2>
            <p>
              Products listed by your manufacturing business.
            </p>
          </div>

          <button
            className="refresh-products-btn"
            onClick={fetchProducts}
            disabled={loading}
          >
            <RefreshCw size={15} />
            Refresh
          </button>
        </div>

        {loading ? (
          <div className="products-state">
            <RefreshCw className="loading-icon" size={25} />
            <p>Loading your products...</p>
          </div>
        ) : error ? (
          <div className="products-state error-state">
            <p>{error}</p>
            <button onClick={fetchProducts}>
              Try Again
            </button>
          </div>
        ) : products.length === 0 ? (
          <div className="products-empty-state">
            <div className="empty-products-icon">
              <Package size={34} />
            </div>

            <h3>No products listed yet</h3>

            <p>
              Start building your product catalogue by
              publishing your first manufacturing product.
            </p>

            <Link
              to="/manufacturer/products/new"
              className="add-first-product-btn"
            >
              <Plus size={17} />
              Add Your First Product
            </Link>
          </div>
        ) : (
          <div className="products-grid">

            {products.map((product) => (
              <article
                className={`manufacturer-product-card ${
                  product.productId === createdProductId
                    ? "newly-created-product"
                    : ""
                }`}
                key={product.productId}
              >

                <div className="product-card-header">
                  <div className="product-card-icon">
                    <Package size={22} />
                  </div>

                  <span
                    className={`product-status ${
                      product.status === "ACTIVE"
                        ? "status-active"
                        : "status-inactive"
                    }`}
                  >
                    {product.status || "UNKNOWN"}
                  </span>
                </div>

                <h3>{product.productName}</h3>

                <p className="product-id">
                  Product ID: #{product.productId}
                </p>

                <p className="product-description">
                  {product.description ||
                    "No product description provided."}
                </p>

                <div className="product-specifications">

                  <div>
                    <span>Material</span>
                    <strong>{product.material || "Not specified"}</strong>
                  </div>

                  <div>
                    <span>Dimensions</span>
                    <strong>{product.dimensions || "Not specified"}</strong>
                  </div>

                  <div>
                    <span>Tolerances</span>
                    <strong>{product.tolerances || "Not specified"}</strong>
                  </div>

                </div>

                <div className="product-information">

                  <div>
                    <Boxes size={15} />
                    <span>
                      MOQ: {product.minimumOrderQuantity}
                    </span>
                  </div>

                  <div>
                    <IndianRupee size={15} />
                    <span>
                      {formatPrice(product.indicativePrice)}
                    </span>
                  </div>

                  <div>
                    <Package size={15} />
                    <span>
                      Capacity: {product.productionCapacity ?? "Not specified"}
                    </span>
                  </div>

                  <div>
                    <Clock size={15} />
                    <span>
                      Lead time: {product.leadTime || "Not specified"}
                    </span>
                  </div>

                  <div>
                    <MapPin size={15} />
                    <span>
                      {[product.dispatchCity, product.dispatchState, product.dispatchCountry]
                        .filter(Boolean)
                        .join(", ") || "Region not specified"}
                    </span>
                  </div>

                </div>

                <div className="product-created-date">
                  Listed on {formatDate(product.createdAt)}
                </div>

                <div className="product-card-actions">

                  <button
                    className="edit-product-btn"
                    onClick={() =>
                      navigate(
                        `/manufacturer/products/edit/${product.productId}`
                      )
                    }
                  >
                    <Pencil size={15} />
                    Edit
                  </button>

                  {product.status === "ACTIVE" && (
                    <button
                      className="deactivate-product-btn"
                      onClick={() =>
                        handleDeactivate(
                          product.productId,
                          product.productName
                        )
                      }
                      disabled={updatingId === product.productId}
                    >
                      <Power size={15} />
                      {updatingId === product.productId
                        ? "Deactivating..."
                        : "Deactivate"}
                    </button>
                  )}

                </div>

              </article>
            ))}

          </div>
        )}

      </div>

    </div>
  );
}

export default MyProducts;
