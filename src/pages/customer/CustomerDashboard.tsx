import { useState } from "react";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Package, ShoppingBag, Truck, FileText, Star, ShoppingCart } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";

const mockOrders = [
  { id: "ORD-001", date: "2025-11-15", product: "Wireless Headphones", quantity: 1, total: 49.99, status: "Delivered", seller: "TechGear Store" },
  { id: "ORD-002", date: "2025-11-18", product: "Smart Fitness Watch", quantity: 1, total: 129.99, status: "Shipped", seller: "FitLife Co." },
  { id: "ORD-003", date: "2025-11-20", product: "Power Bank", quantity: 2, total: 69.98, status: "Processing", seller: "PowerUp Electronics" },
];

const mockShipments = [
  { id: "SHIP-001", date: "2025-11-10", product: "iPhone Case from Amazon US", origin: "Amazon US", status: "Delivered", cost: 25.00, days: "7-10" },
  { id: "SHIP-002", date: "2025-11-16", product: "Nike Shoes from eBay", origin: "eBay", status: "In Transit", cost: 45.00, days: "10-15" },
  { id: "SHIP-003", date: "2025-11-22", product: "Laptop Sleeve", origin: "Amazon US", status: "Processing", cost: 30.00, days: "7-10" },
];

const CustomerDashboard = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("browse");

  const handleLogout = () => {
    toast.success("Logged out successfully");
    navigate("/");
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      "Delivered": "bg-success",
      "Shipped": "bg-primary",
      "In Transit": "bg-primary",
      "Processing": "bg-warning",
      "Pending": "bg-muted",
    };
    return colors[status] || "bg-muted";
  };

  return (
    <div className="min-h-screen bg-background">
      <Header userRole="customer" userName="John Doe" onLogout={handleLogout} />
      
      <div className="container py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Welcome back, John!</h1>
          <p className="text-muted-foreground">Manage your orders, shipments, and browse products</p>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-4 lg:w-auto lg:inline-grid">
            <TabsTrigger value="browse" className="gap-2">
              <ShoppingBag className="h-4 w-4" />
              <span className="hidden sm:inline">Browse</span>
            </TabsTrigger>
            <TabsTrigger value="orders" className="gap-2">
              <ShoppingCart className="h-4 w-4" />
              <span className="hidden sm:inline">Orders</span>
            </TabsTrigger>
            <TabsTrigger value="shipments" className="gap-2">
              <Package className="h-4 w-4" />
              <span className="hidden sm:inline">Shipments</span>
            </TabsTrigger>
            <TabsTrigger value="forward" className="gap-2">
              <Truck className="h-4 w-4" />
              <span className="hidden sm:inline">Request Shipment</span>
            </TabsTrigger>
          </TabsList>

          {/* Browse Products Tab */}
          <TabsContent value="browse" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Browse Products</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground mb-4">View all available products from our sellers</p>
                <Button asChild>
                  <Link to="/customer/products">View All Products</Link>
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Orders Tab */}
          <TabsContent value="orders" className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex justify-between items-center">
                  <CardTitle>Your Orders</CardTitle>
                  <Button variant="outline" size="sm" asChild>
                    <Link to="/customer/products">Shop More</Link>
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {mockOrders.map((order) => (
                    <Card key={order.id} className="shadow-card">
                      <CardContent className="p-4">
                        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <span className="font-semibold">{order.id}</span>
                              <Badge className={getStatusColor(order.status)}>{order.status}</Badge>
                            </div>
                            <p className="font-medium mb-1">{order.product}</p>
                            <p className="text-sm text-muted-foreground">
                              Seller: {order.seller} • Qty: {order.quantity} • Date: {order.date}
                            </p>
                          </div>
                          <div className="flex items-center gap-4">
                            <span className="text-lg font-bold text-primary">${order.total}</span>
                            <Button variant="outline" size="sm">View Details</Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Shipments Tab */}
          <TabsContent value="shipments" className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex justify-between items-center">
                  <CardTitle>Forward Shipments</CardTitle>
                  <Button variant="outline" size="sm" onClick={() => setActiveTab("forward")}>
                    New Request
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {mockShipments.map((shipment) => (
                    <Card key={shipment.id} className="shadow-card">
                      <CardContent className="p-4">
                        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <span className="font-semibold">{shipment.id}</span>
                              <Badge className={getStatusColor(shipment.status)}>{shipment.status}</Badge>
                            </div>
                            <p className="font-medium mb-1">{shipment.product}</p>
                            <p className="text-sm text-muted-foreground">
                              From: {shipment.origin} • Est. Delivery: {shipment.days} days • Date: {shipment.date}
                            </p>
                          </div>
                          <div className="flex items-center gap-4">
                            <span className="text-lg font-bold text-primary">${shipment.cost}</span>
                            <Button variant="outline" size="sm">Track</Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Forward Shipment Request Tab */}
          <TabsContent value="forward" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Request Forward Shipment</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground mb-4">
                  Submit a forward shipment request for packages from international sites
                </p>
                <Button asChild>
                  <Link to="/customer/shipment/new">Create New Request</Link>
                </Button>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default CustomerDashboard;
