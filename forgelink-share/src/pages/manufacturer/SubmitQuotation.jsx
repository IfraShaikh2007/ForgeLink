
import React, { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Send } from "lucide-react";

import apiClient from "../../api/apiClient";
import "./SubmitQuotation.css";

function SubmitQuotation() {
  const { rfqId } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    unitPrice: "",
    batchLeadTimeDays: "",
    productionNotes: "",
    technicalComments: ""
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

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

    if (
      !formData.unitPrice ||
      !formData.batchLeadTimeDays ||
      Number(formData.unitPrice) <= 0 ||
      Number(formData.batchLeadTimeDays) < 1
    ) {
      setError("Enter a valid unit price and lead time.");
      return;
    }

    try {
      setLoading(true);

      await apiClient.post(
        `/manufacturer/rfqs/${rfqId}/quotations`,
        {
          unitPrice: Number(formData.unitPrice),
          batchLeadTimeDays: Number(formData.batchLeadTimeDays),
          productionNotes: formData.productionNotes.trim(),
          technicalComments: formData.technicalComments.trim()
        }
      );

      alert("Quotation submitted successfully.");

      navigate("/manufacturer/quotations");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to submit quotation. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="submit-quotation-page">

      <button
        type="button"
        className="submit-quotation-back"
        onClick={() => navigate(`/manufacturer/rfqs/${rfqId}`)}
      >
        <ArrowLeft size={17} />
        Back to RFQ Details
      </button>

      <div className="submit-quotation-header">
        <div>
          <p className="submit-quotation-eyebrow">
            MANUFACTURER WORKSPACE
          </p>

          <h1>Submit Quotation</h1>

          <p>
            Provide your pricing and production details for RFQ #{rfqId}.
          </p>
        </div>
      </div>

      <form
        className="submit-quotation-form"
        onSubmit={handleSubmit}
      >

        <div className="submit-quotation-section">
          <h2>Pricing and Delivery</h2>

          <div className="submit-quotation-grid">

            <div className="submit-quotation-field">
              <label htmlFor="unitPrice">
                Unit Price (₹) *
              </label>

              <input
                id="unitPrice"
                type="number"
                name="unitPrice"
                min="0.01"
                step="0.01"
                placeholder="Enter price per unit"
                value={formData.unitPrice}
                onChange={handleChange}
                required
              />

              <small>
                Enter the price for one unit, not the total batch price.
              </small>
            </div>

            <div className="submit-quotation-field">
              <label htmlFor="batchLeadTimeDays">
                Batch Lead Time (Days) *
              </label>

              <input
                id="batchLeadTimeDays"
                type="number"
                name="batchLeadTimeDays"
                min="1"
                step="1"
                placeholder="e.g. 15"
                value={formData.batchLeadTimeDays}
                onChange={handleChange}
                required
              />

              <small>
                Estimated number of days to complete the batch.
              </small>
            </div>

          </div>
        </div>

        <div className="submit-quotation-section">
          <h2>Production Information</h2>

          <div className="submit-quotation-field">
            <label htmlFor="productionNotes">
              Production Notes
            </label>

            <textarea
              id="productionNotes"
              name="productionNotes"
              rows="4"
              maxLength="1000"
              placeholder="Describe your production process, capacity or other relevant details."
              value={formData.productionNotes}
              onChange={handleChange}
            />
          </div>

          <div className="submit-quotation-field">
            <label htmlFor="technicalComments">
              Technical Comments
            </label>

            <textarea
              id="technicalComments"
              name="technicalComments"
              rows="4"
              maxLength="1000"
              placeholder="Mention technical clarifications, tolerances or manufacturing limitations."
              value={formData.technicalComments}
              onChange={handleChange}
            />
          </div>
        </div>

        {error && (
          <div className="submit-quotation-error">
            {error}
          </div>
        )}

        <div className="submit-quotation-actions">

          <button
            type="button"
            className="submit-quotation-cancel"
            onClick={() => navigate(`/manufacturer/rfqs/${rfqId}`)}
            disabled={loading}
          >
            Cancel
          </button>

          <button
            type="submit"
            className="submit-quotation-submit"
            disabled={loading}
          >
            <Send size={16} />
            {loading ? "Submitting..." : "Submit Quotation"}
          </button>

        </div>

      </form>

    </div>
  );
}

export default SubmitQuotation;
