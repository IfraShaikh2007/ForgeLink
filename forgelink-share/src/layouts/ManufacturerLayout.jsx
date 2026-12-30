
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
  ClipboardList,
  FileText,
  Package,
  ShoppingCart,
  Factory,
  ShieldCheck,
  Truck,
  Settings,
  LogOut,
  FileCheck
} from "lucide-react";

import apiClient from "../api/apiClient";
import "./ManufacturerLayout.css";

function ManufacturerLayout() {
  const navigate = useNavigate();
  const location = useLocation();

  const [businessName, setBusinessName] = useState(
    "Manufacturer Account"
  );

  const roles = JSON.parse(
    sessionStorage.getItem("roles") || "[]"
  );

  const hasBothRoles =
    roles.includes("BUYER") &&
    roles.includes("MANUFACTURER");

  useEffect(() => {
    const fetchCompanyName = async () => {
      try {
        const response = await apiClient.get("/business/profile");

        if (response.data?.businessName) {
          setBusinessName(response.data.businessName);
        }
      } catch (error) {
        console.error("Unable to fetch manufacturer company name:", error);
      }
    };

    fetchCompanyName();
  }, []);

  const navigationItems = [
    {
      label: "Overview",
      path: "/manufacturer/dashboard",
      icon: <LayoutDashboard size={18} />
    },
    {
      label: "Incoming RFQs",
      path: "/manufacturer/incoming-rfqs",
      icon: <ClipboardList size={18} />
    },
    {
      label: "My Quotations",
      path: "/manufacturer/quotations",
      icon: <FileText size={18} />
    },
    {
      label: "My Products",
      path: "/manufacturer/products",
      icon: <Package size={18} />
    },
    {
      label: "Orders",
      path: "/manufacturer/orders",
      icon: <ShoppingCart size={18} />
    },
    {
      label: "Contracts",
      path: "/manufacturer/contracts",
      icon: <FileCheck size={18} />
    },
    {
      label: "Production Tracking",
      path: "/manufacturer/production",
      icon: <Factory size={18} />
    },
    
    {
      label: "Shipments",
      path: "/manufacturer/shipments",
      icon: <Truck size={18} />
    }
  ];

  const getPageTitle = () => {
    if (location.pathname === "/manufacturer/dashboard") {
      return "Dashboard";
    }

    if (location.pathname === "/manufacturer/products/new") {
      return "Add Product";
    }

    if (location.pathname.includes("/manufacturer/products/edit/")) {
      return "Edit Product";
    }

    if (location.pathname === "/manufacturer/company-profile") {
      return "Company Profile";
    }

    if (location.pathname.startsWith("/manufacturer/products")) {
      return "My Products";
    }

    const currentItem = navigationItems.find(
      item => item.path === location.pathname
    );

    return currentItem?.label || "Manufacturer Workspace";
  };

  const handleLogout = () => {
    sessionStorage.clear();
    navigate("/login");
  };

  return (
    <div className="manufacturer-layout">

      <aside className="manufacturer-sidebar">

        <Link to="/" className="manufacturer-logo">
          Forge<span>Link</span>
        </Link>

        <p className="manufacturer-sidebar-label">
          WORKSPACE
        </p>

        <nav className="manufacturer-navigation">
          {navigationItems.map(item => (
            <NavLink
              to={item.path}
              key={item.label}
              end={item.path === "/manufacturer/dashboard"}
              className={({ isActive }) =>
                isActive ? "active" : ""
              }
            >
              {item.icon}
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="manufacturer-sidebar-bottom">

          <NavLink
            to="/manufacturer/company-profile"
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
            className="manufacturer-logout"
          >
            <LogOut size={18} />
            <span>Logout</span>
          </button>

        </div>

      </aside>

      <main className="manufacturer-main">

        <header className="manufacturer-topbar">

          <div>
            <p className="manufacturer-topbar-label">
              MANUFACTURER WORKSPACE
            </p>

            <h2>{getPageTitle()}</h2>
          </div>

          <div className="manufacturer-user-area">

            {hasBothRoles && (
              <button
                type="button"
                className="manufacturer-switch-btn"
                onClick={() => navigate("/buyer/dashboard")}
              >
                Switch to Buyer
              </button>
            )}

            <div className="manufacturer-avatar">
              {businessName.charAt(0).toUpperCase()}
            </div>

            <div>
              <strong>{businessName}</strong>
              <p>Manufacturer</p>
            </div>

          </div>

        </header>

        <div className="manufacturer-page-content">
          <Outlet />
        </div>

      </main>

    </div>
  );
}

export default ManufacturerLayout;
