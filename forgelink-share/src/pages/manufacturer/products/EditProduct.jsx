
import React, { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import {
  ArrowLeft,
  Package,
  Save,
  MapPin,
  FileText,
  RefreshCw
} from "lucide-react";

import apiClient from "../../../api/apiClient";
import "./EditProduct.css";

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

function EditProduct() {
  const navigate = useNavigate();
  const { productId } = useParams();

  const [formData, setFormData] = useState(initialForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState("");

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);
        setApiError("");

        const response = await apiClient.get(
          "/manufacturer/products"
        );

        const product = response.data.find(
          (item) => String(item.productId) === String(productId)
        );

        if (!product) {
          setApiError("Product not found or you do not have permission to edit it.");
          return;
        }

        setFormData({
          productName: product.productName || "",
          description: product.description || "",
          material: product.material || "",
          dimensions: product.dimensions || "",
          tolerances: product.tolerances || "",
          minimumOrderQuantity: product.minimumOrderQuantity ?? "",
          productionCapacity: product.productionCapacity ?? "",
          indicativePrice: product.indicativePrice ?? "",
          leadTime: product.leadTime || "",
          dispatchCity: product.dispatchCity || "",
          dispatchState: product.dispatchState || "",
          dispatchCountry: product.dispatchCountry || "",
          technicalDrawingUrl: product.technicalDrawingUrl || ""
        });

      } catch (err) {
        setApiError(
          err.response?.data?.message ||
          "Unable to load product details. Please try again."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [productId]);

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

    if (
      !formData.minimumOrderQuantity ||
      !Number.isInteger(Number(formData.minimumOrderQuantity)) ||
      Number(formData.minimumOrderQuantity) < 1
    ) {
      newErrors.minimumOrderQuantity = "Enter a valid MOQ of at least 1.";
    }

    if (
      formData.productionCapacity !== "" &&
      (!Number.isInteger(Number(formData.productionCapacity)) ||
        Number(formData.productionCapacity) < 1)
    ) {
      newErrors.productionCapacity = "Capacity must be a positive whole number.";
    }

    if (
      formData.indicativePrice !== "" &&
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

    if (
      formData.technicalDrawingUrl.trim() &&
      !/^https?:\/\/\S+$/i.test(formData.technicalDrawingUrl.trim())
    ) {
      newErrors.technicalDrawingUrl = "Enter a valid HTTP or HTTPS URL.";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError("");

    if (!validateForm()) return;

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
      setSaving(true);

      await apiClient.put(
        `/manufacturer/products/${productId}`,
        requestData
      );

      navigate("/manufacturer/products", {
        state: {
          successMessage: "Product updated successfully.",
          updatedProductId: Number(productId)
        }
      });

    } catch (err) {
      const responseData = err.response?.data;

      if (responseData?.errors) {
        setErrors(responseData.errors);
      }

      setApiError(
        responseData?.message ||
        responseData?.error ||
        "Unable to update product. Please try again."
      );

    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="edit-product-state">
        <RefreshCw className="loading-icon" size={25} />
        <p>Loading product details...</p>
      </div>
    );
  }

  if (apiError && !formData.productName) {
    return (
      <div className="edit-product-state edit-product-error">
        <p>{apiError}</p>

        <button onClick={() => navigate("/manufacturer/products")}>
          Back to My Products
        </button>
      </div>
    );
  }

  return (
    <div className="edit-product-page">

      <div className="edit-product-header">
        <div>
          <Link
            to="/manufacturer/products"
            className="edit-back-link"
          >
            <ArrowLeft size={16} />
            Back to My Products
          </Link>

          <span className="edit-product-eyebrow">
            PRODUCT MANAGEMENT
          </span>

          <h1>Edit Product</h1>

          <p>
            Update your product specifications and manufacturing details.
          </p>

          <div className="edit-product-id">
            Product ID: #{productId}
          </div>
        </div>
      </div>

      <form
        className="edit-product-form"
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
              <p>Update your product details.</p>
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
                value={formData.productName}
                onChange={handleChange}
              />

              {errors.productName && (
                <small className="field-error">{errors.productName}</small>
              )}
            </div>

            <div className="form-group full-width">
              <label htmlFor="description">Product Description</label>

              <textarea
                id="description"
                name="description"
                rows={4}
                value={formData.description}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label htmlFor="material">Material</label>

              <input
                id="material"
                name="material"
                value={formData.material}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label htmlFor="dimensions">Dimensions</label>

              <input
                id="dimensions"
                name="dimensions"
                value={formData.dimensions}
                onChange={handleChange}
              />
            </div>

            <div className="form-group full-width">
              <label htmlFor="tolerances">Tolerances</label>

              <input
                id="tolerances"
                name="tolerances"
                value={formData.tolerances}
                onChange={handleChange}
              />
            </div>

          </div>
        </section>

        {/* MANUFACTURING AND PRICING */}
        <section className="product-form-section">
          <div className="form-section-heading">
            <div className="form-section-icon">
              <Package size={20} />
            </div>

            <div>
              <h2>Manufacturing & Pricing</h2>
              <p>Update order quantity, capacity and pricing.</p>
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
              <p>Update your dispatch region.</p>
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
                value={formData.dispatchCountry}
                onChange={handleChange}
              />

              {errors.dispatchCountry && (
                <small className="field-error">{errors.dispatchCountry}</small>
              )}
            </div>

          </div>
        </section>

        {/* TECHNICAL DRAWING */}
        <section className="product-form-section">
          <div className="form-section-heading">
            <div className="form-section-icon">
              <FileText size={20} />
            </div>

            <div>
              <h2>Technical Drawing</h2>
              <p>Update your technical drawing URL if available.</p>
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
              value={formData.technicalDrawingUrl}
              onChange={handleChange}
              placeholder="https://example.com/drawing.pdf"
            />

            {errors.technicalDrawingUrl && (
              <small className="field-error">
                {errors.technicalDrawingUrl}
              </small>
            )}

            <small className="field-hint">
              File uploads are not implemented in this version.
            </small>
          </div>
        </section>

        {apiError && (
          <div className="add-product-api-error">
            {apiError}
          </div>
        )}

        <div className="edit-product-actions">
          <button
            type="button"
            className="cancel-product-btn"
            onClick={() => navigate("/manufacturer/products")}
            disabled={saving}
          >
            Cancel
          </button>

          <button
            type="submit"
            className="publish-product-btn"
            disabled={saving}
          >
            <Save size={17} />
            {saving ? "Saving Changes..." : "Save Changes"}
          </button>
        </div>

        <p className="required-fields-note">
          Fields marked with * are mandatory.
        </p>

      </form>
    </div>
  );
}

export default EditProduct;
