
import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  ArrowLeft,
  Package,
  Save,
  MapPin,
  FileText
} from "lucide-react";

import apiClient from "../../../api/apiClient";
import "./AddProduct.css";

const initialForm = {
  productName: "",
  description: "",
  material: "",
  dimensions: "",
  tolerances: "",
  minimumOrderQuantity: "",
  productionCapacity: "",
  indicativePrice: "",
  leadTime: "",
  dispatchCity: "",
  dispatchState: "",
  dispatchCountry: "India",
  technicalDrawingUrl: ""
};

function AddProduct() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value
    }));

    setErrors((previous) => ({
      ...previous,
      [name]: ""
    }));
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.productName.trim()) {
      newErrors.productName = "Product name is required.";
    } else if (formData.productName.trim().length > 150) {
      newErrors.productName = "Product name cannot exceed 150 characters.";
    }

    if (!formData.minimumOrderQuantity ||
        !Number.isInteger(Number(formData.minimumOrderQuantity)) ||
        Number(formData.minimumOrderQuantity) < 1) {
      newErrors.minimumOrderQuantity = "Enter a valid MOQ of at least 1.";
    }

    if (
      formData.productionCapacity &&
      (!Number.isInteger(Number(formData.productionCapacity)) ||
        Number(formData.productionCapacity) < 1)
    ) {
      newErrors.productionCapacity = "Capacity must be a positive whole number.";
    }

    if (
      formData.indicativePrice &&
      (!Number.isFinite(Number(formData.indicativePrice)) ||
        Number(formData.indicativePrice) < 0.01)
    ) {
      newErrors.indicativePrice = "Enter a valid price greater than zero.";
    }

    if (!formData.dispatchCity.trim()) {
      newErrors.dispatchCity = "Dispatch city is required.";
    }

    if (!formData.dispatchState.trim()) {
      newErrors.dispatchState = "Dispatch state is required.";
    }

    if (!formData.dispatchCountry.trim()) {
      newErrors.dispatchCountry = "Dispatch country is required.";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError("");

    if (!validateForm()) {
      return;
    }

    const requestData = {
      productName: formData.productName.trim(),
      description: formData.description.trim(),
      material: formData.material.trim(),
      dimensions: formData.dimensions.trim(),
      tolerances: formData.tolerances.trim(),
      minimumOrderQuantity: Number(formData.minimumOrderQuantity),
      productionCapacity: formData.productionCapacity
        ? Number(formData.productionCapacity)
        : null,
      indicativePrice: formData.indicativePrice
        ? Number(formData.indicativePrice)
        : null,
      leadTime: formData.leadTime.trim(),
      dispatchCity: formData.dispatchCity.trim(),
      dispatchState: formData.dispatchState.trim(),
      dispatchCountry: formData.dispatchCountry.trim(),
      technicalDrawingUrl: formData.technicalDrawingUrl.trim() || null
    };

    try {
      setLoading(true);

      await apiClient.post(
        "/manufacturer/products",
        requestData
      );

      navigate("/manufacturer/products", {
        state: {
          successMessage: "Product published successfully."
        }
      });

    } catch (err) {
      const responseData = err.response?.data;

      if (responseData?.errors) {
        const backendErrors = {};

        Object.entries(responseData.errors).forEach(([field, message]) => {
          backendErrors[field] = message;
        });

        setErrors(backendErrors);
      }

      setApiError(
        responseData?.message ||
        responseData?.error ||
        "Unable to publish your product. Please try again."
      );

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="add-product-page">

      {/* PAGE HEADER */}
      <div className="add-product-header">

        <div>
          <Link
            to="/manufacturer/products"
            className="back-to-products"
          >
            <ArrowLeft size={16} />
            Back to My Products
          </Link>

          <span className="add-product-eyebrow">
            PRODUCT MANAGEMENT
          </span>

          <h1>Add New Product</h1>

          <p>
            Provide accurate manufacturing details to publish
            your product in the ForgeLink catalogue.
          </p>
        </div>

      </div>

      {/* FORM */}
      <form
        className="add-product-form"
        onSubmit={handleSubmit}
        noValidate
      >

        {/* BASIC INFORMATION */}
        <section className="product-form-section">

          <div className="form-section-heading">
            <div className="form-section-icon">
              <Package size={20} />
            </div>

            <div>
              <h2>Basic Product Information</h2>
              <p>Enter the primary details of your product.</p>
            </div>
          </div>

          <div className="form-grid">

            <div className="form-group full-width">
              <label htmlFor="productName">
                Product Name <span>*</span>
              </label>

              <input
                id="productName"
                name="productName"
                type="text"
                maxLength={150}
                placeholder="e.g. Industrial Steel Bracket"
                value={formData.productName}
                onChange={handleChange}
              />

              {errors.productName && (
                <small className="field-error">{errors.productName}</small>
              )}
            </div>

            <div className="form-group full-width">
              <label htmlFor="description">
                Product Description
              </label>

              <textarea
                id="description"
                name="description"
                rows={4}
                placeholder="Describe the product, its application and key features..."
                value={formData.description}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label htmlFor="material">Material</label>

              <input
                id="material"
                name="material"
                type="text"
                placeholder="e.g. Stainless Steel"
                value={formData.material}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label htmlFor="dimensions">Dimensions</label>

              <input
                id="dimensions"
                name="dimensions"
                type="text"
                placeholder="e.g. 100mm x 50mm x 10mm"
                value={formData.dimensions}
                onChange={handleChange}
              />
            </div>

            <div className="form-group full-width">
              <label htmlFor="tolerances">Tolerances</label>

              <input
                id="tolerances"
                name="tolerances"
                type="text"
                placeholder="e.g. ±0.05mm"
                value={formData.tolerances}
                onChange={handleChange}
              />
            </div>

          </div>
        </section>

        {/* MANUFACTURING CAPACITY */}
        <section className="product-form-section">

          <div className="form-section-heading">
            <div className="form-section-icon">
              <Package size={20} />
            </div>

            <div>
              <h2>Manufacturing & Pricing</h2>
              <p>Specify your order capacity and indicative pricing.</p>
            </div>
          </div>

          <div className="form-grid">

            <div className="form-group">
              <label htmlFor="minimumOrderQuantity">
                Minimum Order Quantity (MOQ) <span>*</span>
              </label>

              <input
                id="minimumOrderQuantity"
                name="minimumOrderQuantity"
                type="number"
                min="1"
                step="1"
                placeholder="e.g. 100"
                value={formData.minimumOrderQuantity}
                onChange={handleChange}
              />

              {errors.minimumOrderQuantity && (
                <small className="field-error">
                  {errors.minimumOrderQuantity}
                </small>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="productionCapacity">
                Production Capacity
              </label>

              <input
                id="productionCapacity"
                name="productionCapacity"
                type="number"
                min="1"
                step="1"
                placeholder="e.g. 5000"
                value={formData.productionCapacity}
                onChange={handleChange}
              />

              {errors.productionCapacity && (
                <small className="field-error">
                  {errors.productionCapacity}
                </small>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="indicativePrice">
                Indicative Price (₹)
              </label>

              <input
                id="indicativePrice"
                name="indicativePrice"
                type="number"
                min="0.01"
                step="0.01"
                placeholder="e.g. 250.00"
                value={formData.indicativePrice}
                onChange={handleChange}
              />

              {errors.indicativePrice && (
                <small className="field-error">
                  {errors.indicativePrice}
                </small>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="leadTime">Lead Time</label>

              <input
                id="leadTime"
                name="leadTime"
                type="text"
                placeholder="e.g. 15 days"
                value={formData.leadTime}
                onChange={handleChange}
              />
            </div>

          </div>
        </section>

        {/* DISPATCH LOCATION */}
        <section className="product-form-section">

          <div className="form-section-heading">
            <div className="form-section-icon">
              <MapPin size={20} />
            </div>

            <div>
              <h2>Dispatch Location</h2>
              <p>
                Buyers will see your dispatch region when evaluating
                product suitability.
              </p>
            </div>
          </div>

          <div className="form-grid">

            <div className="form-group">
              <label htmlFor="dispatchCity">
                City <span>*</span>
              </label>

              <input
                id="dispatchCity"
                name="dispatchCity"
                type="text"
                placeholder="e.g. Mumbai"
                value={formData.dispatchCity}
                onChange={handleChange}
              />

              {errors.dispatchCity && (
                <small className="field-error">{errors.dispatchCity}</small>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="dispatchState">
                State <span>*</span>
              </label>

              <input
                id="dispatchState"
                name="dispatchState"
                type="text"
                placeholder="e.g. Maharashtra"
                value={formData.dispatchState}
                onChange={handleChange}
              />

              {errors.dispatchState && (
                <small className="field-error">{errors.dispatchState}</small>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="dispatchCountry">
                Country <span>*</span>
              </label>

              <input
                id="dispatchCountry"
                name="dispatchCountry"
                type="text"
                value={formData.dispatchCountry}
                onChange={handleChange}
              />

              {errors.dispatchCountry && (
                <small className="field-error">{errors.dispatchCountry}</small>
              )}
            </div>

          </div>
        </section>

        {/* TECHNICAL DOCUMENT */}
        <section className="product-form-section">

          <div className="form-section-heading">
            <div className="form-section-icon">
              <FileText size={20} />
            </div>

            <div>
              <h2>Technical Drawing</h2>
              <p>
                Add a link to your technical drawing if one is available.
              </p>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="technicalDrawingUrl">
              Technical Drawing URL
            </label>

            <input
              id="technicalDrawingUrl"
              name="technicalDrawingUrl"
              type="url"
              placeholder="https://example.com/drawing.pdf"
              value={formData.technicalDrawingUrl}
              onChange={handleChange}
            />

            <small className="field-hint">
              Enter a publicly accessible document URL. File uploads
              are not implemented in this version.
            </small>
          </div>

        </section>

        {/* API ERROR */}
        {apiError && (
          <div className="add-product-api-error">
            {apiError}
          </div>
        )}

        {/* FORM ACTIONS */}
        <div className="add-product-form-actions">

          <button
            type="button"
            className="cancel-product-btn"
            onClick={() => navigate("/manufacturer/products")}
            disabled={loading}
          >
            Cancel
          </button>

          <button
            type="submit"
            className="publish-product-btn"
            disabled={loading}
          >
            <Save size={17} />
            {loading ? "Publishing..." : "Publish Product"}
          </button>

        </div>

        <p className="required-fields-note">
          Fields marked with * are mandatory.
        </p>

      </form>

    </div>
  );
}

export default AddProduct;
