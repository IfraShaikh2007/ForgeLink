
import React, { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import apiClient from "../../api/apiClient";
import "./CreateRFQ.css";

function CreateRFQ() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const productId = searchParams.get("productId");

  const [formData, setFormData] = useState({
    componentName: "",
    description: "",
    material: "",
    dimensions: "",
    tolerances: "",
    quantity: "",
    targetBudget: "",
    deliveryCity: "",
    deliveryState: "",
    deliveryCountry: "India",
    requiredDeliveryDate: "",
    inspectionRequirements: ""
  });

  const [productLoading, setProductLoading] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!productId) {
      return;
    }

    const fetchSelectedProduct = async () => {
      try {
        setProductLoading(true);
        setError("");

        const response = await apiClient.get("/buyer/products");

        const products = Array.isArray(response.data)
          ? response.data
          : [];

        const product = products.find(
          (item) => String(item.productId) === String(productId)
        );

        if (!product) {
          setError(
            "The selected product is no longer available. Please return to product discovery and select another product."
          );
          return;
        }

        setSelectedProduct(product);

        setFormData((prev) => ({
          ...prev,
          componentName: product.productName || "",
          description: product.description || "",
          material: product.material || "",
          dimensions: product.dimensions || "",
          tolerances: product.tolerances || ""
        }));

      } catch (err) {
        console.error("Error fetching selected product:", err);

        setError(
          err.response?.data?.message ||
          "Unable to load the selected product details."
        );
      } finally {
        setProductLoading(false);
      }
    };

    fetchSelectedProduct();
  }, [productId]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (productId && !selectedProduct) {
      setError("The selected product could not be verified. Please try again.");
      return;
    }

    try {
      setLoading(true);

      const payload = {
        ...formData,
        quantity: Number(formData.quantity),
        targetBudget: formData.targetBudget
          ? Number(formData.targetBudget)
          : null
      };

      if (productId) {
        payload.productId = Number(productId);
      }

      const response = await apiClient.post("/buyer/rfqs", payload);

      alert(`RFQ #${response.data.rfqId} created successfully!`);

      navigate("/buyer/rfqs");

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to create RFQ. Please check your details and try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rfq-create-page">

      <header className="rfq-create-header">
        <Link to="/buyer/dashboard" className="rfq-back-link">
          ← Back to Dashboard
        </Link>

        <h1>Create Request for Quotation</h1>

        <p>
          Provide your manufacturing requirements to find suitable
          manufacturers on ForgeLink.
        </p>
      </header>

      {productId && (
        <div className="rfq-form-section">
          <h2>Selected Product</h2>

          {productLoading ? (
            <p>Loading selected product details...</p>
          ) : selectedProduct ? (
            <p>
              You are requesting a quotation for{" "}
              <strong>{selectedProduct.productName}</strong>.
              Its specifications have been prefilled below.
            </p>
          ) : (
            <p>
              The selected product could not be loaded.
            </p>
          )}
        </div>
      )}

      <form className="rfq-create-form" onSubmit={handleSubmit}>

        <section className="rfq-form-section">
          <h2>Component Details</h2>
          <p>Describe the component you need manufactured.</p>

          <label>Component Name *</label>
          <input
            type="text"
            name="componentName"
            value={formData.componentName}
            onChange={handleChange}
            maxLength="150"
            placeholder="e.g. Industrial Steel Bracket"
            required
          />

          <label>Description</label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            placeholder="Describe your component and its intended application."
            rows="4"
          />

          <div className="rfq-form-grid">
            <div>
              <label>Material</label>
              <input
                type="text"
                name="material"
                value={formData.material}
                onChange={handleChange}
                placeholder="e.g. Stainless Steel"
              />
            </div>

            <div>
              <label>Dimensions</label>
              <input
                type="text"
                name="dimensions"
                value={formData.dimensions}
                onChange={handleChange}
                placeholder="e.g. 100x50x10 mm"
              />
            </div>
          </div>

          <label>Tolerances</label>
          <input
            type="text"
            name="tolerances"
            value={formData.tolerances}
            onChange={handleChange}
            placeholder="e.g. ±0.05 mm"
          />
        </section>

        <section className="rfq-form-section">
          <h2>Quantity and Budget</h2>
          <p>Specify your production quantity and estimated budget.</p>

          <div className="rfq-form-grid">
            <div>
              <label>Required Quantity *</label>
              <input
                type="number"
                name="quantity"
                value={formData.quantity}
                onChange={handleChange}
                min="1"
                placeholder="Enter quantity"
                required
              />
            </div>

            <div>
              <label>Target Budget (₹)</label>
              <input
                type="number"
                name="targetBudget"
                value={formData.targetBudget}
                onChange={handleChange}
                min="0.01"
                step="0.01"
                placeholder="Enter estimated budget"
              />
            </div>
          </div>
        </section>

        <section className="rfq-form-section">
          <h2>Delivery Requirements</h2>
          <p>Specify where and when the order should be delivered.</p>

          <div className="rfq-form-grid">
            <div>
              <label>Delivery City *</label>
              <input
                type="text"
                name="deliveryCity"
                value={formData.deliveryCity}
                onChange={handleChange}
                required
              />
            </div>

            <div>
              <label>Delivery State *</label>
              <input
                type="text"
                name="deliveryState"
                value={formData.deliveryState}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="rfq-form-grid">
            <div>
              <label>Delivery Country *</label>
              <input
                type="text"
                name="deliveryCountry"
                value={formData.deliveryCountry}
                onChange={handleChange}
                required
              />
            </div>

            <div>
              <label>Required Delivery Date</label>
              <input
                type="date"
                name="requiredDeliveryDate"
                value={formData.requiredDeliveryDate}
                onChange={handleChange}
                min={new Date().toLocaleDateString("en-CA")}
              />
            </div>
          </div>
        </section>

        <section className="rfq-form-section">
          <h2>Quality and Inspection</h2>
          <p>Describe any quality checks or inspection requirements.</p>

          <label>Inspection Requirements</label>
          <textarea
            name="inspectionRequirements"
            value={formData.inspectionRequirements}
            onChange={handleChange}
            rows="4"
            placeholder="e.g. Dimensional inspection and material quality certificate."
          />
        </section>

        {error && (
          <div className="rfq-error-message">
            {error}
          </div>
        )}

        <div className="rfq-form-actions">
          <Link to="/buyer/dashboard" className="rfq-cancel-button">
            Cancel
          </Link>

          <button
            type="submit"
            disabled={loading || productLoading || (productId && !selectedProduct)}
          >
            {loading
              ? "Submitting..."
              : productId
                ? "Request Quotation"
                : "Submit RFQ"}
          </button>
        </div>

      </form>
    </div>
  );
}

export default CreateRFQ;
