
import React, { useEffect, useState } from "react";

import {
  Link,
  NavLink,
  Outlet,
  useNavigate,
  useLocation
} from "react-router-dom";

import {
  LayoutDashboard,
  Search,
  ClipboardList,
  FileText,
  ShoppingCart,
  FileCheck,
  Factory,
  Truck,
  Settings,
  LogOut
} from "lucide-react";

import apiClient from "../api/apiClient";
import "./BuyerLayout.css";

function BuyerLayout() {
  const navigate = useNavigate();
  const location = useLocation();

  const [businessName, setBusinessName] = useState("Buyer Account");

  let roles = [];

  try {
    roles = JSON.parse(sessionStorage.getItem("roles") || "[]");
  } catch {
    roles = [];
  }

  const hasBothRoles =
    roles.includes("BUYER") &&
    roles.includes("MANUFACTURER");

  // Fetch registered company name
  useEffect(() => {
    const fetchCompanyName = async () => {
      try {
        const response = await apiClient.get("/business/profile");

        if (response.data?.businessName) {
          setBusinessName(response.data.businessName);
        }
      } catch (error) {
        console.error(
          "Unable to fetch buyer company name:",
          error
        );
      }
    };

    fetchCompanyName();
  }, []);

  const navigationItems = [
    {
      label: "Overview",
      path: "/buyer/dashboard",
      icon: <LayoutDashboard size={18} />
    },
    {
      label: "Discover Manufacturers",
      path: "/buyer/manufacturers",
      icon: <Search size={18} />
    },
    {
      label: "My RFQs",
      path: "/buyer/rfqs",
      icon: <ClipboardList size={18} />
    },
    {
      label: "Quotations",
      path: "/buyer/quotations",
      icon: <FileText size={18} />
    },
    {
      label: "Orders",
      path: "/buyer/orders",
      icon: <ShoppingCart size={18} />
    },
    {
      label: "Contracts",
      path: "/buyer/contracts",
      icon: <FileCheck size={18} />
    },
    {
      label: "Production Tracking",
      path: "/buyer/production",
      icon: <Factory size={18} />
    },
    {
      label: "Shipments",
      path: "/buyer/shipments",
      icon: <Truck size={18} />
    }
  ];

  const getPageTitle = () => {
    if (location.pathname === "/buyer/dashboard") {
      return "Dashboard";
    }

    if (location.pathname === "/buyer/create-rfq") {
      return "Create RFQ";
    }

    if (location.pathname === "/buyer/company-profile") {
      return "Company Profile";
    }

    if (location.pathname.includes("/buyer/rfqs/edit/")) {
      return "Edit RFQ";
    }

    if (location.pathname.startsWith("/buyer/rfqs")) {
      return "My RFQs";
    }

    if (location.pathname.startsWith("/buyer/manufacturers")) {
      return "Discover Manufacturers";
    }

    const currentItem = navigationItems.find(
      item => item.path === location.pathname
    );

    return currentItem?.label || "Buyer Workspace";
  };

  const handleLogout = () => {
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("email");
    sessionStorage.removeItem("roles");

    navigate("/login");
  };

  return (
    <div className="buyer-layout">

      <aside className="buyer-sidebar">

        <Link to="/" className="buyer-logo">
          Forge<span>Link</span>
        </Link>

        <p className="buyer-sidebar-label">
          WORKSPACE
        </p>

        <nav className="buyer-navigation">

          {navigationItems.map(item => (
            <NavLink
              to={item.path}
              key={item.label}
              end={
                item.path === "/buyer/dashboard" ||
                item.path === "/buyer/rfqs"
              }
              className={({ isActive }) =>
                isActive ? "active" : ""
              }
            >
              {item.icon}
              <span>{item.label}</span>
            </NavLink>
          ))}

        </nav>

        <div className="buyer-sidebar-bottom">

          <p className="buyer-sidebar-label">
            ACCOUNT
          </p>

          <NavLink
            to="/buyer/company-profile"
            className={({ isActive }) =>
              isActive ? "active" : ""
            }
          >
            <Settings size={18} />
            <span>Company Profile</span>
          </NavLink>

          <button
            type="button"
            onClick={handleLogout}
            className="buyer-logout"
          >
            <LogOut size={18} />
            <span>Logout</span>
          </button>

        </div>

      </aside>

      <main className="buyer-main">

        <header className="buyer-topbar">

          <div className="buyer-page-heading-topbar">

            <p className="buyer-topbar-label">
              BUYER WORKSPACE
            </p>

            <div className="buyer-breadcrumb">

              <Link to="/buyer/dashboard">
                Back to Dashboard
              </Link>

              <span>/</span>

              <h2>{getPageTitle()}</h2>

            </div>

          </div>

          <div className="buyer-user-area">

            {hasBothRoles && (
              <button
                type="button"
                className="buyer-switch-btn"
                onClick={() => navigate("/manufacturer/dashboard")}
              >
                Switch to Manufacturer
              </button>
            )}

            <div className="buyer-avatar">
              {businessName.charAt(0).toUpperCase()}
            </div>

            <div>
              <strong>{businessName}</strong>
              <p>Buyer</p>
            </div>

          </div>

        </header>

        <div className="buyer-page-content">
          <Outlet />
        </div>

      </main>

    </div>
  );
}

export default BuyerLayout;
