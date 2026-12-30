
import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import apiClient from "../../api/apiClient";
import "./CreateRFQ.css";

function EditRFQ() {
  const { rfqId } = useParams();
  const navigate = useNavigate();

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

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchRFQ = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await apiClient.get(`/buyer/rfqs/${rfqId}`);
        const rfq = response.data;

        setFormData({
          componentName: rfq.componentName || "",
          description: rfq.description || "",
          material: rfq.material || "",
          dimensions: rfq.dimensions || "",
          tolerances: rfq.tolerances || "",
          quantity: rfq.quantity ?? "",
          targetBudget: rfq.targetBudget ?? "",
          deliveryCity: rfq.deliveryCity || "",
          deliveryState: rfq.deliveryState || "",
          deliveryCountry: rfq.deliveryCountry || "India",
          requiredDeliveryDate: rfq.requiredDeliveryDate || "",
          inspectionRequirements: rfq.inspectionRequirements || ""
        });

      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Unable to load this RFQ. Please try again."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchRFQ();
  }, [rfqId]);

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

    try {
      setSaving(true);

      const payload = {
        ...formData,
        quantity: Number(formData.quantity),
        targetBudget: formData.targetBudget
          ? Number(formData.targetBudget)
          : null
      };

      await apiClient.put(`/buyer/rfqs/${rfqId}`, payload);

      alert(`RFQ #${rfqId} updated successfully!`);

      navigate("/buyer/rfqs");

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to update RFQ. Please check your details and try again."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="rfq-create-page">
        <div className="my-rfqs-message">
          Loading RFQ details...
        </div>
      </div>
    );
  }

  if (error && !formData.componentName) {
    return (
      <div className="rfq-create-page">
        <div className="rfq-error-message">
          {error}
        </div>

        <Link to="/buyer/rfqs" className="rfq-back-link">
          ← Back to My RFQs
        </Link>
      </div>
    );
  }

  return (
    <div className="rfq-create-page">

      <header className="rfq-create-header">
        <Link to="/buyer/rfqs" className="rfq-back-link">
          ← Back to My RFQs
        </Link>

        <h1>Edit Request for Quotation</h1>

        <p>
          Update your manufacturing requirements for RFQ #{rfqId}.
        </p>
      </header>

      <form className="rfq-create-form" onSubmit={handleSubmit}>

        <section className="rfq-form-section">
          <h2>Component Details</h2>
          <p>Update the component you need manufactured.</p>

          <label>Component Name *</label>
          <input
            type="text"
            name="componentName"
            value={formData.componentName}
            onChange={handleChange}
            maxLength="150"
            required
          />

          <label>Description</label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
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
              />
            </div>

            <div>
              <label>Dimensions</label>
              <input
                type="text"
                name="dimensions"
                value={formData.dimensions}
                onChange={handleChange}
              />
            </div>
          </div>

          <label>Tolerances</label>
          <input
            type="text"
            name="tolerances"
            value={formData.tolerances}
            onChange={handleChange}
          />
        </section>

        <section className="rfq-form-section">
          <h2>Quantity and Budget</h2>
          <p>Update your production quantity and estimated budget.</p>

          <div className="rfq-form-grid">
            <div>
              <label>Required Quantity *</label>
              <input
                type="number"
                name="quantity"
                value={formData.quantity}
                onChange={handleChange}
                min="1"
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
              />
            </div>
          </div>
        </section>

        <section className="rfq-form-section">
          <h2>Delivery Requirements</h2>
          <p>Update where and when the order should be delivered.</p>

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
          <p>Update your quality checks and inspection requirements.</p>

          <label>Inspection Requirements</label>
          <textarea
            name="inspectionRequirements"
            value={formData.inspectionRequirements}
            onChange={handleChange}
            rows="4"
          />
        </section>

        {error && (
          <div className="rfq-error-message">
            {error}
          </div>
        )}

        <div className="rfq-form-actions">
          <Link to="/buyer/rfqs" className="rfq-cancel-button">
            Cancel
          </Link>

          <button type="submit" disabled={saving}>
            {saving ? "Saving Changes..." : "Save Changes"}
          </button>
        </div>

      </form>
    </div>
  );
}

export default EditRFQ;
