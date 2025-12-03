import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";

// Customer Routes
import CustomerLogin from "./pages/customer/CustomerLogin";
import CustomerRegister from "./pages/customer/CustomerRegister";
import CustomerDashboard from "./pages/customer/CustomerDashboard";
import ProductList from "./pages/customer/ProductList";
import ForwardShipmentRequest from "./pages/customer/ForwardShipmentRequest";
import CustomerCart from "./pages/customer/CustomerCart";
import CustomerShipments from "./pages/customer/CustomerShipments";
import CustomerProfile from "./pages/customer/CustomerProfile";
import ProductDetails from "./pages/customer/ProductDetails";
import LocationIdGenerator from "./pages/LocationIdGenerator";
import ShipmentFinalize from "./pages/customer/ShipmentFinalize";

// Seller Routes
import SellerLogin from "./pages/seller/SellerLogin";
import SellerRegister from "./pages/seller/SellerRegister";
import SellerDashboard from "./pages/seller/SellerDashboard";
import AddProduct from "./pages/seller/AddProduct";
import SellerProfile from "./pages/seller/SellerProfile";

// Admin Routes
import AdminLogin from "./pages/admin/AdminLogin";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminProfile from "./pages/admin/AdminProfile";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Index />} />
          
          {/* Customer Routes */}
          <Route path="/customer/login" element={<CustomerLogin />} />
          <Route path="/customer/register" element={<CustomerRegister />} />
          <Route path="/customer/dashboard" element={<CustomerDashboard />} />
          <Route path="/customer/products" element={<ProductList />} />
          <Route path="/customer/products/:id" element={<ProductDetails />} />
          <Route path="/customer/shipment/new" element={<ForwardShipmentRequest />} />
          <Route path="/customer/shipment/finalize/:id" element={<ShipmentFinalize />} />
          <Route path="/customer/shipments" element={<CustomerShipments />} />
          <Route path="/customer/cart" element={<CustomerCart />} />
          <Route path="/customer/profile" element={<CustomerProfile />} />
          
          {/* Location ID Generator */}
          <Route path="/location/create" element={<LocationIdGenerator />} />
          
          {/* Seller Routes */}
          <Route path="/seller/login" element={<SellerLogin />} />
          <Route path="/seller/register" element={<SellerRegister />} />
          <Route path="/seller/dashboard" element={<SellerDashboard />} />
          <Route path="/seller/products/new" element={<AddProduct />} />
          <Route path="/seller/profile" element={<SellerProfile />} />
          
          {/* Admin Routes */}
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route path="/admin/profile" element={<AdminProfile />} />
          
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
