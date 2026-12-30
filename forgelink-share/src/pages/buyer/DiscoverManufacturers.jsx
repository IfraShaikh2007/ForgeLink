
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import apiClient from "../../api/apiClient";
import "./DiscoverManufacturers.css";

function DiscoverManufacturers() {
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [material, setMaterial] = useState("All Materials");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await apiClient.get("/buyer/products");

        setProducts(Array.isArray(response.data) ? response.data : []);
      } catch (err) {
        console.error("Error fetching products:", err);

        setError(
          err.response?.data?.message ||
          "Unable to load products. Please try again."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  const materials = [
    ...new Set(
      products
        .map((product) => product.material)
        .filter((value) => value && value.trim() !== "")
    )
  ];

  const filteredProducts = products.filter((product) => {
    const searchText = search.toLowerCase();

    const matchesSearch =
      (product.productName || "").toLowerCase().includes(searchText) ||
      (product.description || "").toLowerCase().includes(searchText) ||
      (product.material || "").toLowerCase().includes(searchText) ||
      (product.dimensions || "").toLowerCase().includes(searchText) ||
      (product.dispatchState || "").toLowerCase().includes(searchText) ||
      (product.dispatchCountry || "").toLowerCase().includes(searchText);

    const matchesMaterial =
      material === "All Materials" ||
      product.material === material;

    return matchesSearch && matchesMaterial;
  });

  const formatPrice = (price) => {
    if (price === null || price === undefined) {
      return "Not specified";
    }

    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2
    }).format(price);
  };

  const handleRequestQuotation = (productId) => {
    navigate(`/buyer/create-rfq?productId=${productId}`);
  };

  return (
    <div className="discovery-page">

      <section className="discovery-heading">
        <h1>Explore Manufacturing Products</h1>

        <p>
          Compare product specifications, production capacity,
          pricing and dispatch regions.
        </p>
      </section>

      <section className="discovery-filters">

        <input
          type="text"
          placeholder="Search by product, material or location..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <select
          value={material}
          onChange={(e) => setMaterial(e.target.value)}
        >
          <option value="All Materials">All Materials</option>

          {materials.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>

      </section>

      <div className="discovery-results">
        <h2>Available Products</h2>

        <p>
          {loading
            ? "Loading products..."
            : `${filteredProducts.length} products found`}
        </p>
      </div>

      {loading && (
        <div className="no-manufacturers">
          <h3>Loading products...</h3>
          <p>Please wait while we fetch products from ForgeLink.</p>
        </div>
      )}

      {!loading && error && (
        <div className="no-manufacturers">
          <h3>Unable to load products</h3>
          <p>{error}</p>

          <button onClick={() => window.location.reload()}>
            Try Again
          </button>
        </div>
      )}

      {!loading && !error && (
        <section className="manufacturer-grid">

          {filteredProducts.length > 0 ? (
            filteredProducts.map((product) => (

              <div
                className="manufacturer-card"
                key={product.productId}
              >

                <div className="manufacturer-card-top">

                  <div className="manufacturer-avatar">
                    🏭
                  </div>

                  <span className="match-score">
                    Active Listing
                  </span>

                </div>

                <h3>{product.productName}</h3>

                <p className="manufacturer-id">
                  Product ID: {product.productId}
                </p>

                <div className="manufacturer-info">

                  <p>
                    <strong>Material:</strong>{" "}
                    {product.material || "Not specified"}
                  </p>

                  <p>
                    <strong>Dimensions:</strong>{" "}
                    {product.dimensions || "Not specified"}
                  </p>

                  <p>
                    <strong>Tolerances:</strong>{" "}
                    {product.tolerances || "Not specified"}
                  </p>

                  <p>
                    <strong>Minimum Order:</strong>{" "}
                    {product.minimumOrderQuantity ?? "Not specified"}
                  </p>

                  <p>
                    <strong>Production Capacity:</strong>{" "}
                    {product.productionCapacity ?? "Not specified"}
                  </p>

                  <p>
                    <strong>Indicative Price:</strong>{" "}
                    {formatPrice(product.indicativePrice)}
                  </p>

                  <p>
                    <strong>Lead Time:</strong>{" "}
                    {product.leadTime || "Not specified"}
                  </p>

                  <p>
                    <strong>Dispatch Region:</strong>{" "}
                    {[product.dispatchState, product.dispatchCountry]
                      .filter(Boolean)
                      .join(", ") || "Not specified"}
                  </p>

                </div>

                {product.description && (
                  <p className="manufacturer-description">
                    {product.description}
                  </p>
                )}

                <div className="manufacturer-card-bottom">

                  {product.technicalDrawingUrl ? (
                    <a
                      href={product.technicalDrawingUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="view-profile-btn"
                    >
                      View Technical Drawing →
                    </a>
                  ) : (
                    <span className="unverified">
                      No drawing available
                    </span>
                  )}

                  <button
                    type="button"
                    className="view-profile-btn"
                    onClick={() =>
                      handleRequestQuotation(product.productId)
                    }
                  >
                    Request Quotation →
                  </button>

                </div>

              </div>

            ))
          ) : (
            <div className="no-manufacturers">
              <h3>No products found</h3>

              <p>
                {products.length === 0
                  ? "No active products have been listed by manufacturers yet."
                  : "Try another search or select a different material."}
              </p>
            </div>
          )}

        </section>
      )}

    </div>
  );
}

export default DiscoverManufacturers;
