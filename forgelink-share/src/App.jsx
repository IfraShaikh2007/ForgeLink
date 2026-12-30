
import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Home from "./pages/public/Home";
import Register from "./pages/public/Register";
import Login from "./pages/public/Login";

// Buyer Pages
import BuyerDashboard from "./pages/buyer/BuyerDashboard";
import DiscoverManufacturers from "./pages/buyer/DiscoverManufacturers";
import ManufacturerDetails from "./pages/buyer/ManufacturerDetails";
import CreateRFQ from "./pages/buyer/CreateRFQ";
import MyRFQs from "./pages/buyer/MyRFQs";
import EditRFQ from "./pages/buyer/EditRFQ";
import BuyerQuotations from "./pages/buyer/BuyerQuotations";
import BuyerOrders from "./pages/buyer/BuyerOrders";
import BuyerProductionTracking from "./pages/buyer/ProductionTracking";
import BuyerShipment from "./pages/buyer/BuyerShipment";
import BuyerPayment from "./pages/buyer/BuyerPayment";

// Manufacturer Pages
import ManufacturerDashboard from "./pages/manufacturer/ManufacturerDashboard";
import MyProducts from "./pages/manufacturer/products/MyProducts";
import AddProduct from "./pages/manufacturer/products/AddProduct";
import EditProduct from "./pages/manufacturer/products/EditProduct";
import IncomingRFQs from "./pages/manufacturer/IncomingRFQs";
import RFQDetails from "./pages/manufacturer/RFQDetails";
import SubmitQuotation from "./pages/manufacturer/SubmitQuotation";
import MyQuotations from "./pages/manufacturer/MyQuotations";
import ManufacturerOrders from "./pages/manufacturer/ManufacturerOrders";
import ProductionTracking from "./pages/manufacturer/ProductionTracking";
import ManufacturerShipment from "./pages/manufacturer/ManufacturerShipment";

// Layouts
import BuyerLayout from "./layouts/BuyerLayout";
import ManufacturerLayout from "./layouts/ManufacturerLayout";

// Shared Pages
import Contracts from "./pages/shared/Contracts";
import CompanyProfile from "./pages/shared/CompanyProfile";

// Admin
import AdminDashboard from "./pages/admin/AdminDashboard";

import "./App.css";

function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* Public Pages */}

        <Route path="/" element={<Home />} />
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />

        {/* Admin */}

        <Route
          path="/admin/dashboard"
          element={<AdminDashboard />}
        />

        {/* Buyer */}

        <Route path="/buyer" element={<BuyerLayout />}>

          <Route path="dashboard" element={<BuyerDashboard />} />

          <Route path="create-rfq" element={<CreateRFQ />} />

          <Route path="rfqs" element={<MyRFQs />} />

          <Route
            path="rfqs/edit/:rfqId"
            element={<EditRFQ />}
          />

          <Route
            path="quotations"
            element={<BuyerQuotations />}
          />

          <Route path="orders" element={<BuyerOrders />} />

          <Route
            path="orders/:orderId/payment"
            element={<BuyerPayment />}
          />

          <Route path="shipments" element={<BuyerShipment />} />

          <Route
            path="manufacturers"
            element={<DiscoverManufacturers />}
          />

          <Route
            path="manufacturers/:id"
            element={<ManufacturerDetails />}
          />

          <Route path="contracts" element={<Contracts />} />

          <Route
            path="production"
            element={<BuyerProductionTracking />}
          />

          {/* Company Profile */}

          <Route
            path="company-profile"
            element={<CompanyProfile />}
          />

        </Route>

        {/* Manufacturer */}

        <Route path="/manufacturer" element={<ManufacturerLayout />}>

          <Route
            path="dashboard"
            element={<ManufacturerDashboard />}
          />

          <Route path="products" element={<MyProducts />} />

          <Route path="products/new" element={<AddProduct />} />

          <Route
            path="products/edit/:productId"
            element={<EditProduct />}
          />

          <Route
            path="incoming-rfqs"
            element={<IncomingRFQs />}
          />

          <Route
            path="rfqs/:rfqId"
            element={<RFQDetails />}
          />

          <Route
            path="rfqs/:rfqId/submit-quotation"
            element={<SubmitQuotation />}
          />

          <Route
            path="quotations"
            element={<MyQuotations />}
          />

          <Route
            path="orders"
            element={<ManufacturerOrders />}
          />

          <Route
            path="shipments"
            element={<ManufacturerShipment />}
          />

          <Route path="contracts" element={<Contracts />} />

          <Route
            path="production"
            element={<ProductionTracking />}
          />

          {/* Company Profile */}

          <Route
            path="company-profile"
            element={<CompanyProfile />}
          />

        </Route>

      </Routes>
    </BrowserRouter>
  );
}

export default App;
