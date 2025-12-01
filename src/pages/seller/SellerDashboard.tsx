import { useState } from "react";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Package, Plus, ShoppingBag, DollarSign, TrendingUp, Edit, Trash2 } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";

const mockProducts = [
  { id: 1, name: "Wireless Bluetooth Headphones", price: 49.99, stock: 45, status: "active" },
  { id: 2, name: "Smart Fitness Watch", price: 129.99, stock: 28, status: "active" },
  { id: 3, name: "Portable Power Bank", price: 34.99, stock: 0, status: "inactive" },
  { id: 4, name: "USB-C Hub 7-in-1", price: 39.99, stock: 67, status: "active" },
];

const mockOrders = [
  { id: "ORD-101", customer: "Sarah Johnson", product: "Wireless Headphones", quantity: 1, total: 49.99, status: "New", date: "2025-11-22" },
  { id: "ORD-098", customer: "Mike Chen", product: "Smart Fitness Watch", quantity: 1, total: 129.99, status: "Shipped", date: "2025-11-20" },
  { id: "ORD-095", customer: "Emma Wilson", product: "USB-C Hub", quantity: 2, total: 79.98, status: "Delivered", date: "2025-11-18" },
];

const SellerDashboard = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("products");

  const handleLogout = () => {
    toast.success("Logged out successfully");
    navigate("/");
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      "Delivered": "bg-success",
      "Shipped": "bg-primary",
      "New": "bg-accent",
      "Processing": "bg-warning",
    };
    return colors[status] || "bg-muted";
  };

  return (
    <div className="min-h-screen bg-background">
      <Header userRole="seller" userName="TechGear Store" onLogout={handleLogout} />
      
      <div className="container py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Seller Dashboard</h1>
          <p className="text-muted-foreground">Manage your products and orders</p>
        </div>

        {/* Stats Overview */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <Card className="shadow-card">
            <CardHeader className="pb-3">
              <CardDescription>Total Products</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-3xl font-bold">24</div>
                  <p className="text-sm text-muted-foreground mt-1">4 active</p>
                </div>
                <Package className="h-10 w-10 text-primary/20" />
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-card">
            <CardHeader className="pb-3">
              <CardDescription>Pending Orders</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-3xl font-bold">8</div>
                  <p className="text-sm text-muted-foreground mt-1">This week</p>
                </div>
                <ShoppingBag className="h-10 w-10 text-accent/20" />
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-card">
            <CardHeader className="pb-3">
              <CardDescription>Total Sales</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-3xl font-bold">$3,428</div>
                  <p className="text-sm text-success mt-1">+12% this month</p>
                </div>
                <DollarSign className="h-10 w-10 text-success/20" />
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-card">
            <CardHeader className="pb-3">
              <CardDescription>Revenue (Month)</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-3xl font-bold">$2,847</div>
                  <p className="text-sm text-muted-foreground mt-1">After fees</p>
                </div>
                <TrendingUp className="h-10 w-10 text-primary/20" />
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList>
            <TabsTrigger value="products">My Products</TabsTrigger>
            <TabsTrigger value="orders">Orders</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
          </TabsList>

          {/* Products Tab */}
          <TabsContent value="products" className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex justify-between items-center">
                  <CardTitle>Product Listings</CardTitle>
                  <Button asChild>
                    <Link to="/seller/products/new">
                      <Plus className="mr-2 h-4 w-4" />
                      Add New Product
                    </Link>
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {mockProducts.map((product) => (
                    <Card key={product.id} className="shadow-card">
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between gap-4">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <h3 className="font-semibold">{product.name}</h3>
                              <Badge className={product.status === "active" ? "bg-success" : "bg-muted"}>
                                {product.status === "active" ? "Active" : "Inactive"}
                              </Badge>
                            </div>
                            <div className="flex gap-4 text-sm text-muted-foreground">
                              <span>Price: ${product.price}</span>
                              <span>Stock: {product.stock}</span>
                              {product.stock === 0 && (
                                <Badge variant="destructive">Out of Stock</Badge>
                              )}
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-4">
                            <div className="flex items-center gap-2">
                              <Switch defaultChecked={product.status === "active"} />
                              <span className="text-sm text-muted-foreground">Active</span>
                            </div>
                            <div className="flex gap-2">
                              <Button variant="outline" size="sm">
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button variant="outline" size="sm">
                                <Trash2 className="h-4 w-4 text-destructive" />
                              </Button>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Orders Tab */}
          <TabsContent value="orders" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Recent Orders</CardTitle>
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
                              Customer: {order.customer} • Qty: {order.quantity} • Date: {order.date}
                            </p>
                          </div>
                          <div className="flex items-center gap-4">
                            <span className="text-lg font-bold text-primary">${order.total}</span>
                            <Button variant="outline" size="sm">Update Status</Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Analytics Tab */}
          <TabsContent value="analytics" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Sales Analytics</CardTitle>
                <CardDescription>Track your sales performance</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Sales charts and analytics would be displayed here
                </p>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default SellerDashboard;
