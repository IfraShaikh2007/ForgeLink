
import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    Activity,
    AlertTriangle,
    ArrowDownToLine,
    CheckCircle,
    ChevronDown,
    ChevronUp,
    Clock,
    FileText,
    LayoutDashboard,
    LogOut,
    RefreshCw,
    Search,
    ShieldCheck,
    ShoppingCart,
    Truck,
    Users,
    XCircle,
    Factory,
    CreditCard
} from "lucide-react";

import apiClient from "../../api/apiClient";
import "./AdminDashboard.css";

const formatDate = (value) => {
    if (!value) return "—";

    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "—";

    return date.toLocaleString("en-IN", {
        dateStyle: "medium",
        timeStyle: "short"
    });
};

const clean = (value) => {
    if (value === null || value === undefined || value === "") {
        return "—";
    }

    return typeof value === "string" ? value.trim() || "—" : value;
};

const formatAmount = (value) => {
    if (value === null || value === undefined) return "—";

    return Number(value).toLocaleString("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 2
    });
};

const getStatusClass = (status) => {
    const value = String(status || "").toUpperCase();

    if ([
        "ACTIVE",
        "CONFIRMED",
        "APPROVED",
        "FULLY_ACCEPTED",
        "COMPLETED",
        "DELIVERED",
        "BUYER_ACCEPTED"
    ].includes(value)) {
        return "status-success";
    }

    if ([
        "PENDING",
        "AWAITING_CONTRACT",
        "NOT_STARTED",
        "REWORK_REQUIRED",
        "IN_TRANSIT",
        "OUT_FOR_DELIVERY"
    ].includes(value)) {
        return "status-warning";
    }

    if ([
        "REJECTED",
        "CANCELLED",
        "DISPUTED",
        "FAILED",
        "REWORK"
    ].includes(value)) {
        return "status-danger";
    }

    return "status-neutral";
};

function StatusBadge({ status }) {
    return (
        <span className={`admin-status ${getStatusClass(status)}`}>
            {String(status || "UNKNOWN").replaceAll("_", " ")}
        </span>
    );
}

function DetailItem({ label, value }) {
    return (
        <div className="admin-order-detail-item">
            <span>{label}</span>
            <strong>{clean(value)}</strong>
        </div>
    );
}

function AdminDashboard() {
    const navigate = useNavigate();

    const [activeSection, setActiveSection] = useState("overview");
    const [users, setUsers] = useState([]);
    const [orders, setOrders] = useState([]);
    const [disputes, setDisputes] = useState([]);

    const [userSummary, setUserSummary] = useState({
        totalRegisteredUsers: 0,
        activeUsers: 0
    });

    const [orderSummary, setOrderSummary] = useState({
        totalOrders: 0,
        deliveredOrders: 0
    });

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [searchTerm, setSearchTerm] = useState("");
    const [roleFilter, setRoleFilter] = useState("ALL");
    const [statusFilter, setStatusFilter] = useState("ALL");

    const [expandedDispute, setExpandedDispute] = useState(null);
    const [expandedOrder, setExpandedOrder] = useState(null);

    const [remarksByOrder, setRemarksByOrder] = useState({});
    const [authorizingOrder, setAuthorizingOrder] = useState(null);
    const [actionLoading, setActionLoading] = useState(false);
    const [actionMessage, setActionMessage] = useState("");

    const loadDashboardData = async () => {
        setLoading(true);
        setError("");

        try {
            const results = await Promise.all([
                apiClient.get("/admin/users"),
                apiClient.get("/admin/users/summary"),
                apiClient.get("/admin/orders"),
                apiClient.get("/admin/orders/summary"),
                apiClient.get("/admin/production/disputes")
            ]);

            setUsers(
                Array.isArray(results[0].data)
                    ? results[0].data
                    : []
            );

            setUserSummary(results[1].data || {
                totalRegisteredUsers: 0,
                activeUsers: 0
            });

            setOrders(
                Array.isArray(results[2].data)
                    ? results[2].data
                    : []
            );

            setOrderSummary(results[3].data || {
                totalOrders: 0,
                deliveredOrders: 0
            });

            setDisputes(
                Array.isArray(results[4].data)
                    ? results[4].data
                    : []
            );

        } catch (err) {
            console.error("Admin dashboard loading failed:", err);

            setError(
                err.response?.data?.message ||
                err.response?.data?.error ||
                "Unable to load admin dashboard data. Please check your connection and try again."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadDashboardData();
    }, []);

    const handleLogout = () => {
        sessionStorage.removeItem("token");
        sessionStorage.removeItem("email");
        sessionStorage.removeItem("roles");
        navigate("/login");
    };

    const buyerCount = useMemo(
        () => users.filter(user => user.roles?.includes("BUYER")).length,
        [users]
    );

    const manufacturerCount = useMemo(
        () => users.filter(user => user.roles?.includes("MANUFACTURER")).length,
        [users]
    );

    // ORDER STATUS SUMMARY
    // Delivered orders are identified using shipment status,
    // not only the order status.

    const orderCounts = useMemo(() => {
        const counts = {
            completed: 0,
            pending: 0,
            cancelled: 0,
            other: 0
        };

        orders.forEach(order => {
            const status = String(
                order.orderStatus || ""
            ).toUpperCase();

            const shipmentStatus = String(
                order.shipment?.shipmentStatus || ""
            ).toUpperCase();

            if (
                shipmentStatus === "DELIVERED" ||
                ["COMPLETED", "DELIVERED"].includes(status)
            ) {
                counts.completed++;

            } else if (
                ["PENDING", "AWAITING_CONTRACT"].includes(status)
            ) {
                counts.pending++;

            } else if (
                ["CANCELLED", "REJECTED"].includes(status)
            ) {
                counts.cancelled++;

            } else {
                counts.other++;
            }
        });

        return counts;
    }, [orders]);

    const filteredUsers = useMemo(() => {
        const query = searchTerm.toLowerCase();

        return users.filter(user => {
            const matchesSearch = [
                user.email,
                user.businessName,
                user.contactPerson,
                user.gstin,
                user.industryCategory
            ].some(value =>
                String(value || "").toLowerCase().includes(query)
            );

            const roles = user.roles || [];

            const matchesRole =
                roleFilter === "ALL" || roles.includes(roleFilter);

            const matchesStatus =
                statusFilter === "ALL" ||
                String(user.status || "").toUpperCase() === statusFilter;

            return matchesSearch && matchesRole && matchesStatus;
        });
    }, [users, searchTerm, roleFilter, statusFilter]);

    const filteredOrders = useMemo(() => {
        const query = searchTerm.toLowerCase();

        return orders.filter(order =>
            [
                order.orderId,
                order.componentName,
                order.buyerBusinessName,
                order.manufacturerBusinessName,
                order.buyerEmail,
                order.manufacturerEmail,
                order.orderStatus
            ].some(value =>
                String(value || "").toLowerCase().includes(query)
            )
        );
    }, [orders, searchTerm]);

    const downloadEvidence = async (evidence) => {
        try {
            const response = await apiClient.get(
                `/admin/production/evidence/${evidence.evidenceId}/download`,
                { responseType: "blob" }
            );

            const blobUrl = window.URL.createObjectURL(response.data);
            const link = document.createElement("a");

            link.href = blobUrl;
            link.download =
                evidence.originalFileName ||
                `evidence-${evidence.evidenceId}`;

            document.body.appendChild(link);
            link.click();
            link.remove();

            window.URL.revokeObjectURL(blobUrl);

        } catch (err) {
            console.error("Evidence download failed:", err);

            setActionMessage(
                err.response?.data?.message ||
                "Unable to download evidence."
            );
        }
    };

    const authorizeFinalResubmission = async (dispute) => {
        const remarks = (
            remarksByOrder[dispute.orderId] || ""
        ).trim();

        if (!remarks) {
            setActionMessage(
                "Enter admin decision remarks before authorizing."
            );
            return;
        }

        if (remarks.length > 1000) {
            setActionMessage(
                "Remarks cannot exceed 1000 characters."
            );
            return;
        }

        const confirmed = window.confirm(
            `Authorize one final resubmission for Order #${dispute.orderId}? This action should only be used once.`
        );

        if (!confirmed) return;

        setActionLoading(true);
        setAuthorizingOrder(dispute.orderId);
        setActionMessage("");

        try {
            await apiClient.post(
                `/admin/orders/${dispute.orderId}/production/milestones/${dispute.milestoneId}/authorize-final-resubmission`,
                { remarks }
            );

            setActionMessage(
                `Final resubmission authorized for Order #${dispute.orderId}.`
            );

            setRemarksByOrder(previous => ({
                ...previous,
                [dispute.orderId]: ""
            }));

            await loadDashboardData();

        } catch (err) {
            console.error(
                "Final resubmission authorization failed:",
                err
            );

            setActionMessage(
                err.response?.data?.message ||
                err.response?.data?.error ||
                "Unable to authorize final resubmission."
            );

        } finally {
            setActionLoading(false);
            setAuthorizingOrder(null);
        }
    };

    const navigationItems = [
        { id: "overview", label: "Overview", icon: LayoutDashboard },
        { id: "users", label: "User Management", icon: Users },
        { id: "orders", label: "Order History", icon: ShoppingCart },
        { id: "disputes", label: "Dispute Management", icon: AlertTriangle }
    ];

    const pageTitles = {
        overview: "Platform Overview",
        users: "User Management",
        orders: "Order History",
        disputes: "Production Disputes"
    };

    const renderOverview = () => (
        <>
            <div className="admin-section-heading">
                <div>
                    <h2>Platform Overview</h2>
                    <p>
                        Summary of registered accounts, orders and production disputes.
                    </p>
                </div>

                <button
                    className="admin-secondary-button"
                    onClick={loadDashboardData}
                >
                    <RefreshCw size={16} /> Refresh data
                </button>
            </div>

            <div className="admin-stat-grid">
                <div className="admin-stat-card">
                    <div className="admin-stat-icon green">
                        <Users size={21} />
                    </div>
                    <div>
                        <p>Total registered users</p>
                        <h3>
                            {userSummary.totalRegisteredUsers ?? users.length}
                        </h3>
                        <span>All registered accounts</span>
                    </div>
                </div>

                <div className="admin-stat-card">
                    <div className="admin-stat-icon blue">
                        <Activity size={21} />
                    </div>
                    <div>
                        <p>Active accounts</p>
                        <h3>{userSummary.activeUsers ?? 0}</h3>
                        <span>Accounts with ACTIVE status</span>
                    </div>
                </div>

                <div className="admin-stat-card">
                    <div className="admin-stat-icon purple">
                        <ShoppingCart size={21} />
                    </div>
                    <div>
                        <p>Total orders</p>
                        <h3>
                            {orderSummary.totalOrders ?? orders.length}
                        </h3>
                        <span>All recorded orders</span>
                    </div>
                </div>

                <div className="admin-stat-card">
                    <div className="admin-stat-icon orange">
                        <AlertTriangle size={21} />
                    </div>
                    <div>
                        <p>Active disputes</p>
                        <h3>{disputes.length}</h3>
                        <span>Orders requiring admin review</span>
                    </div>
                </div>
            </div>

            <div className="admin-overview-grid">
                <section className="admin-panel">
                    <div className="admin-panel-heading">
                        <h3>User distribution</h3>
                        <Users size={19} />
                    </div>

                    <div className="admin-breakdown-row">
                        <span>Buyer accounts</span>
                        <strong>{buyerCount}</strong>
                    </div>

                    <div className="admin-breakdown-row">
                        <span>Manufacturer accounts</span>
                        <strong>{manufacturerCount}</strong>
                    </div>

                    <div className="admin-breakdown-row">
                        <span>Active accounts</span>
                        <strong>{userSummary.activeUsers ?? 0}</strong>
                    </div>
                </section>

                <section className="admin-panel">
                    <div className="admin-panel-heading">
                        <h3>Order status summary</h3>
                        <ShoppingCart size={19} />
                    </div>

                    <div className="admin-breakdown-row">
                        <span>Completed / delivered</span>
                        <strong>{orderCounts.completed}</strong>
                    </div>

                    <div className="admin-breakdown-row">
                        <span>Pending / awaiting contract</span>
                        <strong>{orderCounts.pending}</strong>
                    </div>

                    <div className="admin-breakdown-row">
                        <span>Cancelled / rejected</span>
                        <strong>{orderCounts.cancelled}</strong>
                    </div>

                    <div className="admin-breakdown-row">
                        <span>Other statuses</span>
                        <strong>{orderCounts.other}</strong>
                    </div>
                </section>
            </div>

            <section className="admin-panel admin-recent-panel">
                <div className="admin-panel-heading">
                    <h3>Recent orders</h3>

                    <button
                        className="admin-text-button"
                        onClick={() => {
                            setSearchTerm("");
                            setActiveSection("orders");
                        }}
                    >
                        View all orders
                    </button>
                </div>

                {orders.length === 0 ? (
                    <p className="admin-empty-state">
                        No orders available.
                    </p>
                ) : (
                    <div className="admin-table-wrapper">
                        <table className="admin-table">
                            <thead>
                                <tr>
                                    <th>Order</th>
                                    <th>Component</th>
                                    <th>Buyer</th>
                                    <th>Manufacturer</th>
                                    <th>Status</th>
                                </tr>
                            </thead>

                            <tbody>
                                {orders.slice(0, 5).map(order => (
                                    <tr key={order.orderId}>
                                        <td>#{order.orderId}</td>
                                        <td>{clean(order.componentName)}</td>
                                        <td>{clean(order.buyerBusinessName)}</td>
                                        <td>{clean(order.manufacturerBusinessName)}</td>
                                        <td>
                                            <StatusBadge status={order.orderStatus} />
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>
        </>
    );

    const renderUsers = () => (
        <>
            <div className="admin-section-heading">
                <div>
                    <h2>Registered Users</h2>
                    <p>
                        View account status, business information and assigned roles.
                    </p>
                </div>

                <span className="admin-count-label">
                    {filteredUsers.length} users
                </span>
            </div>

            <div className="admin-filter-bar">
                <div className="admin-search-box">
                    <Search size={17} />
                    <input
                        value={searchTerm}
                        onChange={event => setSearchTerm(event.target.value)}
                        placeholder="Search email, business, GSTIN..."
                    />
                </div>

                <select
                    value={roleFilter}
                    onChange={event => setRoleFilter(event.target.value)}
                >
                    <option value="ALL">All roles</option>
                    <option value="BUYER">Buyer</option>
                    <option value="MANUFACTURER">Manufacturer</option>
                </select>

                <select
                    value={statusFilter}
                    onChange={event => setStatusFilter(event.target.value)}
                >
                    <option value="ALL">All account statuses</option>
                    <option value="ACTIVE">Active</option>
                    <option value="INACTIVE">Inactive</option>
                </select>
            </div>

            <section className="admin-panel">
                {filteredUsers.length === 0 ? (
                    <p className="admin-empty-state">
                        No matching users found.
                    </p>
                ) : (
                    <div className="admin-table-wrapper">
                        <table className="admin-table">
                            <thead>
                                <tr>
                                    <th>User ID</th>
                                    <th>Business / Contact</th>
                                    <th>Email</th>
                                    <th>Roles</th>
                                    <th>GSTIN</th>
                                    <th>Industry</th>
                                    <th>Status</th>
                                    <th>Registered</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredUsers.map(user => (
                                    <tr key={user.userId}>
                                        <td>#{user.userId}</td>
                                        <td>
                                            <strong>
                                                {clean(user.businessName)}
                                            </strong>
                                            <small>
                                                {clean(user.contactPerson)}
                                            </small>
                                        </td>
                                        <td>{clean(user.email)}</td>
                                        <td>
                                            <div className="admin-role-list">
                                                {(user.roles || []).map(role => (
                                                    <span
                                                        className="admin-role-tag"
                                                        key={role}
                                                    >
                                                        {role}
                                                    </span>
                                                ))}
                                            </div>
                                        </td>
                                        <td>{clean(user.gstin)}</td>
                                        <td>{clean(user.industryCategory)}</td>
                                        <td>
                                            <StatusBadge status={user.status} />
                                        </td>
                                        <td>{formatDate(user.createdAt)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>
        </>
    );

    const renderOrderDetails = (order) => {
        const production = order.production;
        const shipment = order.shipment;

        return (
            <div className="admin-order-expanded">
                <div className="admin-order-detail-section">
                    <div className="admin-order-detail-heading">
                        <ShoppingCart size={19} />
                        <h3>Order information</h3>
                    </div>

                    <div className="admin-order-detail-grid">
                        <DetailItem label="Order ID" value={`#${order.orderId}`} />
                        <DetailItem label="Component" value={order.componentName} />
                        <DetailItem label="Quantity" value={order.quantity} />
                        <DetailItem label="Unit price" value={formatAmount(order.unitPrice)} />
                        <DetailItem label="Estimated total" value={formatAmount(order.totalAmount)} />
                        <DetailItem
                            label="Batch lead time"
                            value={order.batchLeadTimeDays ? `${order.batchLeadTimeDays} days` : "—"}
                        />
                        <DetailItem
                            label="Order status"
                            value={String(order.orderStatus || "UNKNOWN").replaceAll("_", " ")}
                        />
                        <DetailItem
                            label="Required delivery date"
                            value={formatDate(order.requiredDeliveryDate)}
                        />
                        <DetailItem label="Created at" value={formatDate(order.createdAt)} />
                        <DetailItem label="Last updated" value={formatDate(order.updatedAt)} />
                    </div>
                </div>

                <div className="admin-order-detail-section">
                    <div className="admin-order-detail-heading">
                        <Users size={19} />
                        <h3>Buyer and manufacturer</h3>
                    </div>

                    <div className="admin-order-party-grid">
                        <div className="admin-order-party">
                            <span className="admin-order-party-label">BUYER</span>
                            <h4>{clean(order.buyerBusinessName)}</h4>
                            <p>{clean(order.buyerEmail)}</p>
                        </div>

                        <div className="admin-order-party">
                            <span className="admin-order-party-label">
                                MANUFACTURER
                            </span>
                            <h4>{clean(order.manufacturerBusinessName)}</h4>
                            <p>{clean(order.manufacturerEmail)}</p>
                        </div>
                    </div>

                    <h4 className="admin-order-subheading">
                        Delivery address
                    </h4>

                    <p className="admin-order-address">
                        {[
                            order.deliveryCity,
                            order.deliveryState,
                            order.deliveryCountry
                        ]
                            .map(clean)
                            .filter(value => value !== "—")
                            .join(", ") || "—"}
                    </p>
                </div>

                <div className="admin-order-detail-section">
                    <div className="admin-order-detail-heading">
                        <Factory size={19} />
                        <h3>Production tracking</h3>
                    </div>

                    {!production ? (
                        <p className="admin-empty-state">
                            Production tracking has not been created for this order.
                        </p>
                    ) : (
                        <>
                            <div className="admin-order-detail-grid">
                                <DetailItem
                                    label="Production ID"
                                    value={`#${clean(production.productionId)}`}
                                />

                                <div className="admin-order-detail-item">
                                    <span>Current stage</span>
                                    <StatusBadge status={production.currentStage} />
                                </div>

                                <DetailItem
                                    label="Started at"
                                    value={formatDate(production.startedAt)}
                                />

                                <DetailItem
                                    label="Last updated"
                                    value={formatDate(production.lastUpdatedAt)}
                                />

                                <div className="admin-order-detail-item">
                                    <span>Dispute status</span>
                                    <StatusBadge
                                        status={
                                            production.disputeRequired
                                                ? "DISPUTED"
                                                : "NO_DISPUTE"
                                        }
                                    />
                                </div>

                                <DetailItem
                                    label="Final resubmission authorized"
                                    value={production.finalResubmissionAuthorized ? "Yes" : "No"}
                                />

                                <DetailItem
                                    label="Final resubmission used"
                                    value={production.finalResubmissionUsed ? "Yes" : "No"}
                                />

                                <DetailItem
                                    label="Admin authorized by"
                                    value={production.adminAuthorizedByEmail}
                                />

                                <DetailItem
                                    label="Admin authorization date"
                                    value={formatDate(production.adminAuthorizedAt)}
                                />
                            </div>

                            {production.progressNotes && (
                                <div className="admin-order-notes">
                                    <strong>Production progress notes</strong>
                                    <p>{clean(production.progressNotes)}</p>
                                </div>
                            )}

                            {production.disputeRequired && (
                                <div className="admin-order-dispute-warning">
                                    <AlertTriangle size={18} />
                                    <div>
                                        <strong>Production dispute</strong>
                                        <p>{clean(production.disputeReason)}</p>
                                        <small>
                                            Raised: {formatDate(production.disputeRequiredAt)}
                                        </small>
                                    </div>
                                </div>
                            )}

                            {production.adminDecisionRemarks && (
                                <div className="admin-order-notes">
                                    <strong>Admin decision remarks</strong>
                                    <p>{clean(production.adminDecisionRemarks)}</p>
                                </div>
                            )}

                            <h4 className="admin-order-subheading">
                                Production milestones and submission history
                            </h4>

                            {!production.milestones?.length ? (
                                <p className="admin-empty-state">
                                    No production milestones available.
                                </p>
                            ) : (
                                <div className="admin-order-milestone-list">
                                    {production.milestones.map(milestone => (
                                        <div
                                            className="admin-order-milestone"
                                            key={milestone.milestoneId}
                                        >
                                            <div className="admin-order-milestone-header">
                                                <div>
                                                    <strong>
                                                        {String(
                                                            milestone.milestoneName || ""
                                                        ).replaceAll("_", " ")}
                                                    </strong>
                                                    <small>
                                                        Milestone #{milestone.milestoneId}
                                                    </small>
                                                </div>

                                                <StatusBadge
                                                    status={milestone.milestoneStatus}
                                                />
                                            </div>

                                            <div className="admin-order-detail-grid">
                                                <DetailItem
                                                    label="Submitted at"
                                                    value={formatDate(milestone.submittedAt)}
                                                />
                                                <DetailItem
                                                    label="Reviewed at"
                                                    value={formatDate(milestone.reviewedAt)}
                                                />
                                            </div>

                                            {milestone.manufacturerNotes && (
                                                <div className="admin-order-notes">
                                                    <strong>Manufacturer notes</strong>
                                                    <p>{clean(milestone.manufacturerNotes)}</p>
                                                </div>
                                            )}

                                            {milestone.buyerRemarks && (
                                                <div className="admin-order-notes">
                                                    <strong>Buyer remarks</strong>
                                                    <p>{clean(milestone.buyerRemarks)}</p>
                                                </div>
                                            )}

                                            <div className="admin-order-submissions">
                                                <strong>Submission history</strong>

                                                {!milestone.submissions?.length ? (
                                                    <p className="admin-empty-state">
                                                        No submissions recorded.
                                                    </p>
                                                ) : (
                                                    milestone.submissions.map(submission => (
                                                        <div
                                                            className="admin-order-submission"
                                                            key={submission.submissionId}
                                                        >
                                                            <div className="admin-order-submission-header">
                                                                <div>
                                                                    <strong>
                                                                        Submission #{submission.submissionNumber}
                                                                    </strong>
                                                                    <small>
                                                                        {formatDate(submission.submittedAt)}
                                                                    </small>
                                                                </div>

                                                                <StatusBadge
                                                                    status={submission.submissionStatus}
                                                                />
                                                            </div>

                                                            <div className="admin-order-detail-grid">
                                                                <DetailItem
                                                                    label="Reviewed by"
                                                                    value={submission.reviewedByBusinessName}
                                                                />
                                                                <DetailItem
                                                                    label="Reviewer email"
                                                                    value={submission.reviewedByEmail}
                                                                />
                                                                <DetailItem
                                                                    label="Reviewed at"
                                                                    value={formatDate(submission.reviewedAt)}
                                                                />
                                                            </div>

                                                            <div className="admin-order-notes">
                                                                <strong>Manufacturer notes</strong>
                                                                <p>
                                                                    {clean(submission.manufacturerNotes)}
                                                                </p>
                                                            </div>

                                                            <div className="admin-order-notes">
                                                                <strong>Buyer remarks</strong>
                                                                <p>
                                                                    {clean(submission.buyerRemarks)}
                                                                </p>
                                                            </div>

                                                            <div className="admin-order-evidence">
                                                                <strong>
                                                                    <FileText size={16} />
                                                                    Evidence files
                                                                </strong>

                                                                {!submission.evidence?.length ? (
                                                                    <p className="admin-no-evidence">
                                                                        No evidence attached.
                                                                    </p>
                                                                ) : (
                                                                    submission.evidence.map(evidence => (
                                                                        <div
                                                                            className="admin-evidence-row"
                                                                            key={evidence.evidenceId}
                                                                        >
                                                                            <div>
                                                                                <FileText size={17} />
                                                                                <span>
                                                                                    {clean(evidence.originalFileName)}
                                                                                </span>
                                                                            </div>

                                                                            <button
                                                                                className="admin-download-button"
                                                                                onClick={() =>
                                                                                    downloadEvidence(evidence)
                                                                                }
                                                                            >
                                                                                <ArrowDownToLine size={15} />
                                                                                Download
                                                                            </button>
                                                                        </div>
                                                                    ))
                                                                )}
                                                            </div>
                                                        </div>
                                                    ))
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </>
                    )}
                </div>

                <div className="admin-order-detail-section">
                    <div className="admin-order-detail-heading">
                        <Truck size={19} />
                        <h3>Shipment information</h3>
                    </div>

                    {!shipment ? (
                        <p className="admin-empty-state">
                            No shipment has been created for this order.
                        </p>
                    ) : (
                        <>
                            <div className="admin-order-shipment-status">
                                <span>Shipment status</span>
                                <StatusBadge status={shipment.shipmentStatus} />
                            </div>

                            <div className="admin-order-detail-grid">
                                <DetailItem
                                    label="Shipment ID"
                                    value={`#${shipment.shipmentId}`}
                                />
                                <DetailItem
                                    label="Carrier name"
                                    value={shipment.carrierName}
                                />
                                <DetailItem
                                    label="Tracking number"
                                    value={shipment.trackingNumber}
                                />
                                <DetailItem
                                    label="Dispatch date"
                                    value={formatDate(shipment.dispatchDate)}
                                />
                                <DetailItem
                                    label="Expected delivery"
                                    value={formatDate(shipment.expectedDeliveryDate)}
                                />
                                <DetailItem
                                    label="Delivered at"
                                    value={formatDate(shipment.deliveredAt)}
                                />
                                <DetailItem
                                    label="Shipment created"
                                    value={formatDate(shipment.createdAt)}
                                />
                                <DetailItem
                                    label="Last updated"
                                    value={formatDate(shipment.updatedAt)}
                                />
                            </div>

                            <div className="admin-order-notes">
                                <strong>Dispatch remarks</strong>
                                <p>{clean(shipment.dispatchRemarks)}</p>
                            </div>
                        </>
                    )}
                </div>

                <div className="admin-order-detail-section">
                    <div className="admin-order-detail-heading">
                        <CreditCard size={19} />
                        <h3>Payment information</h3>
                    </div>

                    <div className="admin-payment-not-implemented">
                        <Clock size={19} />
                        <div>
                            <strong>Payment module not implemented</strong>
                            <p>
                                Payment transactions, payment status and payment history
                                are not currently available in ForgeLink.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        );
    };

    const renderOrders = () => (
        <>
            <div className="admin-section-heading">
                <div>
                    <h2>All Orders</h2>
                    <p>
                        View complete order, production, shipment and available transaction information.
                    </p>
                </div>

                <span className="admin-count-label">
                    {filteredOrders.length} orders
                </span>
            </div>

            <div className="admin-filter-bar">
                <div className="admin-search-box">
                    <Search size={17} />
                    <input
                        value={searchTerm}
                        onChange={event => setSearchTerm(event.target.value)}
                        placeholder="Search order ID, component or business..."
                    />
                </div>
            </div>

            <section className="admin-panel">
                {filteredOrders.length === 0 ? (
                    <p className="admin-empty-state">
                        No matching orders found.
                    </p>
                ) : (
                    <div className="admin-table-wrapper">
                        <table className="admin-table">
                            <thead>
                                <tr>
                                    <th>Order</th>
                                    <th>Component</th>
                                    <th>Quantity</th>
                                    <th>Buyer</th>
                                    <th>Manufacturer</th>
                                    <th>Unit price</th>
                                    <th>Estimated total</th>
                                    <th>Delivery location</th>
                                    <th>Status</th>
                                    <th>Created</th>
                                    <th>Details</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredOrders.map(order => {
                                    const isExpanded =
                                        expandedOrder === order.orderId;

                                    return (
                                        <React.Fragment key={order.orderId}>
                                            <tr>
                                                <td>#{order.orderId}</td>

                                                <td>
                                                    <strong>
                                                        {clean(order.componentName)}
                                                    </strong>
                                                    <small>
                                                        Lead time: {clean(order.batchLeadTimeDays)} days
                                                    </small>
                                                </td>

                                                <td>
                                                    {Number(
                                                        order.quantity || 0
                                                    ).toLocaleString("en-IN")}
                                                </td>

                                                <td>
                                                    <strong>
                                                        {clean(order.buyerBusinessName)}
                                                    </strong>
                                                    <small>
                                                        {clean(order.buyerEmail)}
                                                    </small>
                                                </td>

                                                <td>
                                                    <strong>
                                                        {clean(order.manufacturerBusinessName)}
                                                    </strong>
                                                    <small>
                                                        {clean(order.manufacturerEmail)}
                                                    </small>
                                                </td>

                                                <td>{formatAmount(order.unitPrice)}</td>
                                                <td>{formatAmount(order.totalAmount)}</td>

                                                <td>
                                                    {[
                                                        order.deliveryCity,
                                                        order.deliveryState,
                                                        order.deliveryCountry
                                                    ]
                                                        .map(clean)
                                                        .filter(value => value !== "—")
                                                        .join(", ") || "—"}
                                                </td>

                                                <td>
                                                    <StatusBadge status={order.orderStatus} />
                                                </td>

                                                <td>{formatDate(order.createdAt)}</td>

                                                <td>
                                                    <button
                                                        className="admin-order-expand-button"
                                                        onClick={() =>
                                                            setExpandedOrder(
                                                                isExpanded
                                                                    ? null
                                                                    : order.orderId
                                                            )
                                                        }
                                                    >
                                                        {isExpanded ? (
                                                            <>
                                                                <ChevronUp size={16} />
                                                                Hide
                                                            </>
                                                        ) : (
                                                            <>
                                                                <ChevronDown size={16} />
                                                                View
                                                            </>
                                                        )}
                                                    </button>
                                                </td>
                                            </tr>

                                            {isExpanded && (
                                                <tr className="admin-order-expanded-row">
                                                    <td colSpan="11">
                                                        {renderOrderDetails(order)}
                                                    </td>
                                                </tr>
                                            )}
                                        </React.Fragment>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}

                <p className="admin-table-note">
                    Estimated total is calculated from quotation unit price × quantity.
                    It is not a confirmed payment record.
                </p>
            </section>
        </>
    );

    const renderDisputes = () => (
        <>
            <div className="admin-section-heading">
                <div>
                    <h2>Production Disputes</h2>
                    <p>
                        Review rejected milestone submissions and handle final resubmission requests.
                    </p>
                </div>

                <span className="admin-count-label">
                    {disputes.length} active disputes
                </span>
            </div>

            {actionMessage && (
                <div className="admin-action-message">
                    <span>{actionMessage}</span>

                    <button
                        onClick={() => setActionMessage("")}
                        aria-label="Dismiss message"
                    >
                        <XCircle size={17} />
                    </button>
                </div>
            )}

            {disputes.length === 0 ? (
                <section className="admin-panel admin-empty-disputes">
                    <CheckCircle size={34} />
                    <h3>No active production disputes</h3>
                    <p>
                        There are currently no disputed orders requiring admin intervention.
                    </p>
                </section>
            ) : (
                <div className="admin-dispute-list">
                    {disputes.map(dispute => {
                        const isExpanded =
                            expandedDispute === dispute.orderId;

                        const alreadyAuthorized = Boolean(
                            dispute.finalResubmissionAuthorized
                        );

                        const alreadyUsed = Boolean(
                            dispute.finalResubmissionUsed
                        );

                        const canAuthorize =
                            !alreadyAuthorized && !alreadyUsed;

                        return (
                            <section
                                className="admin-dispute-card"
                                key={dispute.orderId}
                            >
                                <div className="admin-dispute-header">
                                    <div>
                                        <div className="admin-dispute-title-row">
                                            <h3>Order #{dispute.orderId}</h3>
                                            <StatusBadge status="DISPUTED" />
                                        </div>

                                        <p>
                                            {clean(dispute.buyerBusinessName)}{" "}
                                            <span>→</span>{" "}
                                            {clean(dispute.manufacturerBusinessName)}
                                        </p>
                                    </div>

                                    <button
                                        className="admin-secondary-button"
                                        onClick={() => {
                                            setExpandedDispute(
                                                isExpanded
                                                    ? null
                                                    : dispute.orderId
                                            );
                                            setActionMessage("");
                                        }}
                                    >
                                        {isExpanded
                                            ? "Hide details"
                                            : "Review dispute"}
                                    </button>
                                </div>

                                <div className="admin-dispute-summary">
                                    <div>
                                        <span>Milestone</span>
                                        <strong>
                                            {clean(dispute.milestoneName)}
                                        </strong>
                                    </div>

                                    <div>
                                        <span>Milestone status</span>
                                        <StatusBadge
                                            status={dispute.milestoneStatus}
                                        />
                                    </div>

                                    <div>
                                        <span>Current production stage</span>
                                        <strong>
                                            {clean(dispute.currentStage)}
                                        </strong>
                                    </div>

                                    <div>
                                        <span>Dispute raised</span>
                                        <strong>
                                            {formatDate(dispute.disputeRequiredAt)}
                                        </strong>
                                    </div>
                                </div>

                                {isExpanded && (
                                    <div className="admin-dispute-details">
                                        <div className="admin-detail-block">
                                            <h4>Business details</h4>

                                            <div className="admin-business-columns">
                                                <div>
                                                    <span>Buyer</span>
                                                    <strong>
                                                        {clean(dispute.buyerBusinessName)}
                                                    </strong>
                                                    <small>
                                                        {clean(dispute.buyerContactPerson)}
                                                    </small>
                                                </div>

                                                <div>
                                                    <span>Manufacturer</span>
                                                    <strong>
                                                        {clean(dispute.manufacturerBusinessName)}
                                                    </strong>
                                                    <small>
                                                        {clean(dispute.manufacturerContactPerson)}
                                                    </small>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="admin-detail-block">
                                            <h4>Dispute reason</h4>
                                            <p className="admin-dispute-reason">
                                                {clean(dispute.disputeReason)}
                                            </p>
                                        </div>

                                        <div className="admin-detail-block">
                                            <h4>Submission history</h4>

                                            {!dispute.submissions?.length ? (
                                                <p className="admin-empty-state">
                                                    No submission history available.
                                                </p>
                                            ) : (
                                                <div className="admin-submission-list">
                                                    {dispute.submissions.map(submission => (
                                                        <div
                                                            className="admin-submission-card"
                                                            key={submission.submissionId}
                                                        >
                                                            <div className="admin-submission-heading">
                                                                <div>
                                                                    <strong>
                                                                        Submission #{submission.submissionNumber}
                                                                    </strong>

                                                                    <small>
                                                                        Submitted: {formatDate(submission.submittedAt)}
                                                                    </small>
                                                                </div>

                                                                <StatusBadge
                                                                    status={submission.submissionStatus}
                                                                />
                                                            </div>

                                                            <div className="admin-submission-content">
                                                                <span>Manufacturer notes</span>
                                                                <p>
                                                                    {clean(submission.manufacturerNotes)}
                                                                </p>
                                                            </div>

                                                            <div className="admin-submission-content">
                                                                <span>Buyer remarks</span>
                                                                <p>
                                                                    {clean(submission.buyerRemarks)}
                                                                </p>
                                                            </div>

                                                            <div className="admin-submission-meta">
                                                                <span>
                                                                    Reviewed by: {clean(submission.reviewedByBusiness)}
                                                                </span>

                                                                <span>
                                                                    Reviewed: {formatDate(submission.reviewedAt)}
                                                                </span>
                                                            </div>

                                                            <div className="admin-evidence-section">
                                                                <strong>
                                                                    <FileText size={16} /> Evidence files
                                                                </strong>

                                                                {!submission.evidence?.length ? (
                                                                    <p className="admin-no-evidence">
                                                                        No evidence attached.
                                                                    </p>
                                                                ) : (
                                                                    submission.evidence.map(evidence => (
                                                                        <div
                                                                            className="admin-evidence-row"
                                                                            key={evidence.evidenceId}
                                                                        >
                                                                            <div>
                                                                                <FileText size={17} />
                                                                                <span>
                                                                                    {clean(evidence.originalFileName)}
                                                                                </span>
                                                                            </div>

                                                                            <button
                                                                                className="admin-download-button"
                                                                                onClick={() =>
                                                                                    downloadEvidence(evidence)
                                                                                }
                                                                            >
                                                                                <ArrowDownToLine size={15} />
                                                                                Download
                                                                            </button>
                                                                        </div>
                                                                    ))
                                                                )}
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                        </div>

                                        <div className="admin-detail-block admin-decision-block">
                                            <h4>Admin decision</h4>

                                            {dispute.adminDecisionRemarks ? (
                                                <div className="admin-existing-decision">
                                                    <p>
                                                        {dispute.adminDecisionRemarks}
                                                    </p>

                                                    <small>
                                                        Authorized by: {clean(dispute.adminAuthorizedByEmail)}
                                                    </small>

                                                    <small>
                                                        Decision date: {formatDate(dispute.adminAuthorizedAt)}
                                                    </small>
                                                </div>
                                            ) : (
                                                <p className="admin-empty-state">
                                                    No admin decision has been recorded.
                                                </p>
                                            )}

                                            {alreadyUsed ? (
                                                <div className="admin-authorization-state used">
                                                    <XCircle size={18} />
                                                    Final resubmission has already been used. No further attempt is available.
                                                </div>
                                            ) : alreadyAuthorized ? (
                                                <div className="admin-authorization-state authorized">
                                                    <CheckCircle size={18} />
                                                    Final resubmission has already been authorized.
                                                </div>
                                            ) : (
                                                <div className="admin-authorization-form">
                                                    <label
                                                        htmlFor={`remarks-${dispute.orderId}`}
                                                    >
                                                        Decision remarks <span>*</span>
                                                    </label>

                                                    <textarea
                                                        id={`remarks-${dispute.orderId}`}
                                                        rows="3"
                                                        maxLength="1000"
                                                        placeholder="Explain why the final resubmission is being authorized..."
                                                        value={
                                                            remarksByOrder[dispute.orderId] || ""
                                                        }
                                                        onChange={event =>
                                                            setRemarksByOrder(previous => ({
                                                                ...previous,
                                                                [dispute.orderId]: event.target.value
                                                            }))
                                                        }
                                                    />

                                                    <div className="admin-authorization-footer">
                                                        <small>
                                                            {(remarksByOrder[dispute.orderId] || "").length}/1000 characters
                                                        </small>

                                                        <button
                                                            className="admin-primary-button"
                                                            disabled={
                                                                actionLoading || !canAuthorize
                                                            }
                                                            onClick={() =>
                                                                authorizeFinalResubmission(dispute)
                                                            }
                                                        >
                                                            <ShieldCheck size={16} />

                                                            {actionLoading &&
                                                            authorizingOrder === dispute.orderId
                                                                ? "Authorizing..."
                                                                : "Authorize final resubmission"}
                                                        </button>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                )}
                            </section>
                        );
                    })}
                </div>
            )}
        </>
    );

    return (
        <div className="admin-layout">
            <aside className="admin-sidebar">
                <div className="admin-brand">
                    <div className="admin-brand-icon">
                        <ShieldCheck size={23} />
                    </div>

                    <div>
                        <strong>ForgeLink</strong>
                        <span>Administration</span>
                    </div>
                </div>

                <div className="admin-nav-label">WORKSPACE</div>

                <nav className="admin-navigation">
                    {navigationItems.map(item => {
                        const Icon = item.icon;

                        return (
                            <button
                                key={item.id}
                                className={`admin-nav-item ${
                                    activeSection === item.id ? "active" : ""
                                }`}
                                onClick={() => {
                                    setActiveSection(item.id);
                                    setSearchTerm("");
                                    setRoleFilter("ALL");
                                    setStatusFilter("ALL");
                                    setActionMessage("");
                                    setExpandedOrder(null);
                                }}
                            >
                                <Icon size={19} />
                                <span>{item.label}</span>

                                {item.id === "disputes" &&
                                    disputes.length > 0 && (
                                        <span className="admin-nav-count">
                                            {disputes.length}
                                        </span>
                                    )}
                            </button>
                        );
                    })}
                </nav>

                <div className="admin-sidebar-bottom">
                    <div className="admin-account-label">
                        <div className="admin-account-avatar">A</div>

                        <div>
                            <strong>Administrator</strong>
                            <span>Platform access</span>
                        </div>
                    </div>

                    <button
                        className="admin-logout-button"
                        onClick={handleLogout}
                    >
                        <LogOut size={18} />
                        Logout
                    </button>
                </div>
            </aside>

            <main className="admin-main">
                <header className="admin-topbar">
                    <div>
                        <span className="admin-breadcrumb">
                            ForgeLink / Admin
                        </span>
                        <h1>{pageTitles[activeSection]}</h1>
                    </div>

                    <button
                        className="admin-refresh-button"
                        onClick={loadDashboardData}
                        disabled={loading}
                    >
                        <RefreshCw size={16} />
                        Refresh
                    </button>
                </header>

                <div className="admin-content">
                    {error && (
                        <div className="admin-error-banner">
                            <AlertTriangle size={18} />
                            <span>{error}</span>
                            <button onClick={loadDashboardData}>
                                Retry
                            </button>
                        </div>
                    )}

                    {loading ? (
                        <div className="admin-loading">
                            <RefreshCw
                                size={24}
                                className="admin-spin"
                            />
                            <p>Loading administration data...</p>
                        </div>
                    ) : (
                        <>
                            {activeSection === "overview" && renderOverview()}
                            {activeSection === "users" && renderUsers()}
                            {activeSection === "orders" && renderOrders()}
                            {activeSection === "disputes" && renderDisputes()}
                        </>
                    )}
                </div>
            </main>
        </div>
    );
}

export default AdminDashboard;
