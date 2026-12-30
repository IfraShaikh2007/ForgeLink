
import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
    ArrowLeft,
    CreditCard,
    RefreshCw,
    CheckCircle,
    Clock,
    AlertCircle,
    IndianRupee,
    Receipt
} from "lucide-react";

import apiClient from "../../api/apiClient";
import "./BuyerPayment.css";

function BuyerPayment() {
    const { orderId } = useParams();
    const navigate = useNavigate();

    const [payment, setPayment] = useState(null);
    const [transactions, setTransactions] = useState([]);
    const [paymentMethod, setPaymentMethod] = useState("UPI");

    const [loading, setLoading] = useState(true);
    const [initializing, setInitializing] = useState(false);
    const [processing, setProcessing] = useState(false);

    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    useEffect(() => {
        loadPaymentDetails();
    }, [orderId]);

    const loadPaymentDetails = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await apiClient.get(
                `/buyer/orders/${orderId}/payment/details`
            );

            setPayment(response.data.payment);
            setTransactions(response.data.transactions || []);

        } catch (err) {
            if (err.response?.status === 404) {
                setPayment(null);
                setTransactions([]);
            } else {
                setError(
                    err.response?.data?.message ||
                    "Unable to load payment details."
                );
            }
        } finally {
            setLoading(false);
        }
    };

    const initializePayment = async () => {
        try {
            setInitializing(true);
            setError("");
            setMessage("");

            await apiClient.post(
                `/buyer/orders/${orderId}/payment/initialize`
            );

            setMessage("Payment schedule initialized successfully.");
            await loadPaymentDetails();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to initialize payment schedule."
            );
        } finally {
            setInitializing(false);
        }
    };

    const processPayment = async (milestoneType) => {
        const confirmed = window.confirm(
            `Proceed with ${milestoneType} payment using ${paymentMethod}?`
        );

        if (!confirmed) return;

        try {
            setProcessing(true);
            setError("");
            setMessage("");

            const response = await apiClient.post(
                `/buyer/orders/${orderId}/payment/${milestoneType}/process`,
                {
                    paymentMethod,
                    simulateFailure: false
                }
            );

            if (response.data.transactionStatus === "SUCCESS") {
                setMessage("Payment completed successfully.");
            } else {
                setMessage(
                    response.data.failureReason ||
                    "Payment failed. You can try again."
                );
            }

            await loadPaymentDetails();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Payment processing failed."
            );
        } finally {
            setProcessing(false);
        }
    };

    const formatAmount = (amount) => {
        return new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: payment?.currency || "INR",
            maximumFractionDigits: 2
        }).format(amount || 0);
    };

    const formatDate = (date) => {
        if (!date) return "—";

        return new Date(date).toLocaleString("en-IN", {
            dateStyle: "medium",
            timeStyle: "short"
        });
    };

    const getMilestoneName = (type) => {
        const names = {
            ADVANCE: "Advance Payment",
            PRODUCTION: "Production Payment",
            FINAL: "Final Payment"
        };

        return names[type] || type;
    };

    const isEligible = (milestone) => {
        return (
            milestone.milestoneStatus !== "PAID" &&
            milestone.eligibleAt !== null
        );
    };

    if (loading) {
        return (
            <div className="buyer-payment-page">
                <div className="buyer-payment-loading">
                    <RefreshCw className="spin" size={22} />
                    Loading payment details...
                </div>
            </div>
        );
    }

    return (
        <div className="buyer-payment-page">

            <div className="buyer-payment-header">
                <button
                    className="buyer-payment-back"
                    onClick={() => navigate("/buyer/orders")}
                >
                    <ArrowLeft size={17} />
                    Back to Orders
                </button>

                <div>
                    <h1>Payment Management</h1>
                    <p>Manage your order payments and transaction history.</p>
                </div>
            </div>

            {error && (
                <div className="buyer-payment-alert error">
                    <AlertCircle size={18} />
                    {error}
                </div>
            )}

            {message && (
                <div className="buyer-payment-alert success">
                    <CheckCircle size={18} />
                    {message}
                </div>
            )}

            {!payment ? (
                <div className="buyer-payment-empty">
                    <div className="buyer-payment-empty-icon">
                        <CreditCard size={30} />
                    </div>

                    <h2>Payment Schedule Not Created</h2>

                    <p>
                        Initialize the payment schedule to view the payment
                        milestones for Order #{orderId}.
                    </p>

                    <button
                        className="buyer-payment-primary"
                        onClick={initializePayment}
                        disabled={initializing}
                    >
                        {initializing ? (
                            <>
                                <RefreshCw size={16} className="spin" />
                                Initializing...
                            </>
                        ) : (
                            <>
                                <CreditCard size={16} />
                                Initialize Payment Schedule
                            </>
                        )}
                    </button>
                </div>
            ) : (
                <>
                    <div className="buyer-payment-summary">
                        <div>
                            <span className="buyer-payment-label">
                                Order ID
                            </span>
                            <h3>#{payment.orderId}</h3>
                        </div>

                        <div>
                            <span className="buyer-payment-label">
                                Total Order Amount
                            </span>
                            <h2>{formatAmount(payment.totalAmount)}</h2>
                        </div>

                        <div>
                            <span className="buyer-payment-label">
                                Payment Status
                            </span>
                            <span
                                className={`buyer-payment-status ${
                                    payment.paymentStatus?.toLowerCase()
                                }`}
                            >
                                {payment.paymentStatus}
                            </span>
                        </div>
                    </div>

                    <section className="buyer-payment-section">
                        <div className="buyer-payment-section-heading">
                            <div>
                                <h2>Payment Milestones</h2>
                                <p>
                                    Payments are released according to order
                                    progress and approval.
                                </p>
                            </div>
                        </div>

                        <div className="buyer-payment-milestones">
                            {(payment.milestones || []).map((milestone) => (
                                <div
                                    className="buyer-payment-milestone"
                                    key={milestone.milestoneId}
                                >
                                    <div className="buyer-payment-milestone-top">
                                        <div className="buyer-payment-milestone-icon">
                                            {milestone.milestoneStatus === "PAID" ? (
                                                <CheckCircle size={21} />
                                            ) : isEligible(milestone) ? (
                                                <CreditCard size={21} />
                                            ) : (
                                                <Clock size={21} />
                                            )}
                                        </div>

                                        <div className="buyer-payment-milestone-info">
                                            <h3>
                                                {getMilestoneName(
                                                    milestone.milestoneType
                                                )}
                                            </h3>
                                            <span>
                                                {milestone.percentage}% of total
                                                order amount
                                            </span>
                                        </div>

                                        <span
                                            className={`buyer-payment-status ${
                                                milestone.milestoneStatus?.toLowerCase()
                                            }`}
                                        >
                                            {milestone.milestoneStatus}
                                        </span>
                                    </div>

                                    <div className="buyer-payment-milestone-amount">
                                        {formatAmount(milestone.amount)}
                                    </div>

                                    <div className="buyer-payment-milestone-date">
                                        {milestone.paidAt
                                            ? `Paid on ${formatDate(milestone.paidAt)}`
                                            : milestone.eligibleAt
                                                ? `Eligible since ${formatDate(milestone.eligibleAt)}`
                                                : "Waiting for required order progress"}
                                    </div>

                                    {isEligible(milestone) && (
                                        <div className="buyer-payment-action">
                                            <label htmlFor={`method-${milestone.milestoneId}`}>
                                                Payment Method
                                            </label>

                                            <select
                                                id={`method-${milestone.milestoneId}`}
                                                value={paymentMethod}
                                                onChange={(e) =>
                                                    setPaymentMethod(e.target.value)
                                                }
                                                disabled={processing}
                                            >
                                                <option value="UPI">UPI</option>
                                                <option value="CARD">Card</option>
                                                <option value="NET_BANKING">
                                                    Net Banking
                                                </option>
                                            </select>

                                            <button
                                                className="buyer-payment-primary"
                                                onClick={() =>
                                                    processPayment(
                                                        milestone.milestoneType
                                                    )
                                                }
                                                disabled={processing}
                                            >
                                                {processing
                                                    ? "Processing..."
                                                    : `Pay ${formatAmount(milestone.amount)}`}
                                            </button>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    </section>

                    <section className="buyer-payment-section">
                        <div className="buyer-payment-section-heading">
                            <div>
                                <h2>Transaction History</h2>
                                <p>
                                    Records of successful and failed payment
                                    attempts.
                                </p>
                            </div>

                            <button
                                className="buyer-payment-refresh"
                                onClick={loadPaymentDetails}
                            >
                                <RefreshCw size={15} />
                                Refresh
                            </button>
                        </div>

                        {transactions.length === 0 ? (
                            <div className="buyer-payment-no-transactions">
                                <Receipt size={25} />
                                <p>No transactions have been made yet.</p>
                            </div>
                        ) : (
                            <div className="buyer-payment-table-wrapper">
                                <table className="buyer-payment-table">
                                    <thead>
                                        <tr>
                                            <th>Transaction Reference</th>
                                            <th>Milestone</th>
                                            <th>Amount</th>
                                            <th>Method</th>
                                            <th>Status</th>
                                            <th>Date</th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {transactions.map((transaction) => (
                                            <tr key={transaction.transactionId}>
                                                <td>
                                                    {transaction.transactionReference}
                                                </td>
                                                <td>
                                                    {getMilestoneName(
                                                        transaction.milestoneType
                                                    )}
                                                </td>
                                                <td>
                                                    {formatAmount(transaction.amount)}
                                                </td>
                                                <td>
                                                    {transaction.paymentMethod}
                                                </td>
                                                <td>
                                                    <span
                                                        className={`buyer-payment-status ${
                                                            transaction.transactionStatus?.toLowerCase()
                                                        }`}
                                                    >
                                                        {transaction.transactionStatus}
                                                    </span>
                                                </td>
                                                <td>
                                                    {formatDate(
                                                        transaction.transactionDate
                                                    )}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </section>
                </>
            )}
        </div>
    );
}

export default BuyerPayment;
