import { useState, useMemo } from "react";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Checkbox } from "@/components/ui/checkbox";
import { Package, Plus, ShoppingBag, DollarSign, TrendingUp, Edit, Eye, Trash2, Download, ArrowRight } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { getAllOrders, updateOrdersStatus, getCustomerById, Order } from "@/lib/inMemoryStore";

const initialProducts = [
  { id: 1, name: "Wireless Bluetooth Headphones", price: 49.99, stock: 45, status: "active" },
  { id: 2, name: "Smart Fitness Watch", price: 129.99, stock: 28, status: "active" },
  { id: 3, name: "Bluetooth Airpodes", price: 34.99, stock: 0, status: "inactive" },
  { id: 4, name: "USB-C Hub 7-in-1", price: 39.99, stock: 67, status: "active" },
];

const SellerDashboard = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("products");
  const [products, setProducts] = useState(initialProducts);
  const [orders, setOrders] = useState<Order[]>(getAllOrders());
  const [orderStatusTab, setOrderStatusTab] = useState("New");
  const [selectedOrders, setSelectedOrders] = useState<Set<string>>(new Set());
  const [editingProduct, setEditingProduct] = useState<(typeof initialProducts)[number] | null>(
    null,
  );
  const [viewProduct, setViewProduct] = useState<(typeof initialProducts)[number] | null>(null);

  const handleLogout = () => {
    toast.success("Logged out successfully");
    navigate("/");
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      "Delivered": "bg-success",
      "Shipped": "bg-primary",
      "Ready for Shipping": "bg-info",
      "New": "bg-accent",
      "Processing": "bg-warning",
    };
    return colors[status] || "bg-muted";
  };

  const ordersByStatus = useMemo(() => {
    const statusGroups: Record<string, Order[]> = {
      "New": [],
      "Processing": [],
      "Ready for Shipping": [],
      "Shipped": [],
      "Delivered": [],
    };
    orders.forEach((order) => {
      if (statusGroups[order.status]) {
        statusGroups[order.status].push(order);
      }
    });
    return statusGroups;
  }, [orders]);

  const currentStatusOrders = ordersByStatus[orderStatusTab] || [];

  const handleSelectOrder = (orderId: string, checked: boolean) => {
    setSelectedOrders((prev) => {
      const newSet = new Set(prev);
      if (checked) {
        newSet.add(orderId);
      } else {
        newSet.delete(orderId);
      }
      return newSet;
    });
  };

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedOrders(new Set(currentStatusOrders.map((o) => o.id)));
    } else {
      setSelectedOrders(new Set());
    }
  };

  const handleBulkStatusUpdate = (newStatus: string) => {
    if (selectedOrders.size === 0) {
      toast.error("Please select at least one order");
      return;
    }
    const orderIds = Array.from(selectedOrders);
    updateOrdersStatus(orderIds, newStatus);
    setOrders(getAllOrders());
    setSelectedOrders(new Set());
    toast.success(`${orderIds.length} order(s) moved to ${newStatus}`);
  };

  const handleDownloadLabel = (order: Order) => {
    const customer = getCustomerById(order.customerId);
    if (!customer) {
      toast.error("Customer information not found");
      return;
    }

    // Generate label HTML with barcode (using a simple representation)
    const labelHTML = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Shipping Label - ${order.id}</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 20px; }
            .label { border: 2px solid #000; padding: 20px; max-width: 400px; }
            .barcode { font-family: 'Courier New', monospace; font-size: 24px; letter-spacing: 2px; text-align: center; margin: 20px 0; }
            .info { margin: 10px 0; }
            .info-label { font-weight: bold; }
            .barcode-visual { border: 1px solid #000; padding: 10px; text-align: center; background: #f0f0f0; }
          </style>
        </head>
        <body>
          <div class="label">
            <h2>Shipping Label</h2>
            <div class="info">
              <span class="info-label">Customer CIN:</span> ${customer.cin}
            </div>
            <div class="info">
              <span class="info-label">Order ID:</span> ${order.id}
            </div>
            <div class="barcode-visual">
              <div class="barcode">${order.id}</div>
              <div style="font-size: 12px; margin-top: 5px;">Order ID Barcode</div>
            </div>
            <div class="info">
              <span class="info-label">Source Info:</span> ${order.sourceInfo || "Marketplace Order"}
            </div>
            <div class="info">
              <span class="info-label">Customer:</span> ${customer.fullName}
            </div>
            <div class="info">
              <span class="info-label">Date:</span> ${order.date}
            </div>
          </div>
        </body>
      </html>
    `;

    // Create blob and download
    const blob = new Blob([labelHTML], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `shipping-label-${order.id}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success(`Label downloaded for order ${order.id}`);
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
                  {products.map((product) => (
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
                              <Switch
                                checked={product.status === "active"}
                                onCheckedChange={(checked) => {
                                  const nextStatus = checked ? "active" : "inactive";
                                  setProducts((prev) =>
                                    prev.map((p) =>
                                      p.id === product.id ? { ...p, status: nextStatus } : p
                                    )
                                  );
                                  toast.success(
                                    `Product "${product.name}" marked as ${
                                      nextStatus === "active" ? "Active" : "Inactive"
                                    }`
                                  );
                                }}
                              />
                              <span className="text-sm text-muted-foreground">Active</span>
                            </div>
                            <div className="flex gap-2">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setViewProduct(product)}
                              >
                                <Eye className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setEditingProduct(product)}
                              >
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                  setProducts((prev) =>
                                    prev.filter((p) => p.id !== product.id)
                                  );
                                  toast.success(`Product "${product.name}" removed`);
                                }}
                              >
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
                <CardTitle>Order Management</CardTitle>
                <CardDescription>Manage orders by status with bulk operations</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <Tabs value={orderStatusTab} onValueChange={(value) => {
                    setOrderStatusTab(value);
                    setSelectedOrders(new Set()); // Clear selection when switching tabs
                  }}>
                    <TabsList className="grid w-full grid-cols-5">
                      <TabsTrigger value="New">New ({ordersByStatus["New"].length})</TabsTrigger>
                      <TabsTrigger value="Processing">Processing ({ordersByStatus["Processing"].length})</TabsTrigger>
                      <TabsTrigger value="Ready for Shipping">Ready ({ordersByStatus["Ready for Shipping"].length})</TabsTrigger>
                      <TabsTrigger value="Shipped">Shipped ({ordersByStatus["Shipped"].length})</TabsTrigger>
                      <TabsTrigger value="Delivered">Delivered ({ordersByStatus["Delivered"].length})</TabsTrigger>
                    </TabsList>
                  </Tabs>

                  {/* Bulk Actions */}
                  {currentStatusOrders.length > 0 && (
                    <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
                      <div className="flex items-center gap-2">
                        <Checkbox
                          checked={selectedOrders.size === currentStatusOrders.length && currentStatusOrders.length > 0}
                          onCheckedChange={handleSelectAll}
                          className="h-4 w-4 rounded-[3px]"
                        />
                        <Label>
                          Select All ({selectedOrders.size} selected)
                        </Label>
                      </div>
                      <div className="flex gap-2">
                        {orderStatusTab === "New" && (
                          <Button
                            size="sm"
                            onClick={() => handleBulkStatusUpdate("Processing")}
                            disabled={selectedOrders.size === 0}
                          >
                            <ArrowRight className="h-4 w-4 mr-2" />
                            Move to Processing ({selectedOrders.size})
                          </Button>
                        )}
                        {orderStatusTab === "Processing" && (
                          <Button
                            size="sm"
                            onClick={() => handleBulkStatusUpdate("Ready for Shipping")}
                            disabled={selectedOrders.size === 0}
                          >
                            <ArrowRight className="h-4 w-4 mr-2" />
                            Move to Ready for Shipping ({selectedOrders.size})
                          </Button>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Orders List */}
                  <div className="space-y-4 mt-4">
                    {currentStatusOrders.length === 0 ? (
                      <div className="text-center py-8 text-muted-foreground">
                        No orders with status "{orderStatusTab}"
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {currentStatusOrders.map((order) => {
                          const customer = getCustomerById(order.customerId);
                          const isSelected = selectedOrders.has(order.id);
                          return (
                            <Card key={order.id} className={`shadow-card ${isSelected ? "ring-2 ring-primary" : ""}`}>
                              <CardContent className="p-4">
                                <div className="flex items-start gap-4">
                                  <Checkbox
                                    checked={isSelected}
                                    onCheckedChange={(checked) => handleSelectOrder(order.id, checked as boolean)}
                                    className="mt-1 h-4 w-4 rounded-[3px]"
                                  />
                                  <div className="flex-1">
                                    <div className="flex items-center gap-2 mb-2">
                                      <span className="font-semibold">{order.id}</span>
                                      <Badge className={getStatusColor(order.status)}>{order.status}</Badge>
                                    </div>
                                    <div className="space-y-1 text-sm">
                                      <p className="font-medium">
                                        {order.items.map((item) => item.productName).join(", ")}
                                      </p>
                                      <p className="text-muted-foreground">
                                        Customer: {customer?.fullName || `ID: ${order.customerId}`} • 
                                        CIN: {customer?.cin || "N/A"} • 
                                        Date: {order.date}
                                      </p>
                                      <p className="text-muted-foreground">
                                        Items: {order.items.reduce((sum, item) => sum + item.quantity, 0)} • 
                                        Total: ${order.total.toFixed(2)}
                                      </p>
                                      {order.sourceInfo && (
                                        <p className="text-muted-foreground">
                                          Source: {order.sourceInfo}
                                        </p>
                                      )}
                                    </div>
                                  </div>
                                  <div className="flex flex-col items-end gap-2">
                                    <span className="text-lg font-bold text-primary">${order.total.toFixed(2)}</span>
                                    {orderStatusTab === "Ready for Shipping" && (
                                      <Button
                                        size="sm"
                                        variant="outline"
                                        onClick={() => handleDownloadLabel(order)}
                                      >
                                        <Download className="h-4 w-4 mr-2" />
                                        Download Label
                                      </Button>
                                    )}
                                    {orderStatusTab !== "Delivered" && (
                                      <Select
                                        value={order.status}
                                        onValueChange={(newStatus) => {
                                          updateOrdersStatus([order.id], newStatus);
                                          setOrders(getAllOrders());
                                          toast.success(`Order ${order.id} status updated to ${newStatus}`);
                                        }}
                                      >
                                        <SelectTrigger className="h-8 text-xs w-32">
                                          <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                          <SelectItem value="New">New</SelectItem>
                                          <SelectItem value="Processing">Processing</SelectItem>
                                          <SelectItem value="Ready for Shipping">Ready for Shipping</SelectItem>
                                          <SelectItem value="Shipped">Shipped</SelectItem>
                                          <SelectItem value="Delivered">Delivered</SelectItem>
                                        </SelectContent>
                                      </Select>
                                    )}
                                  </div>
                                </div>
                              </CardContent>
                            </Card>
                          );
                        })}
                      </div>
                    )}
                  </div>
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
                <div className="grid md:grid-cols-3 gap-4 mb-4">
                  <Card className="shadow-card">
                    <CardHeader className="pb-2">
                      <CardDescription>Orders Today</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">12</div>
                      <p className="text-xs text-success mt-1">+3 vs yesterday</p>
                    </CardContent>
                  </Card>
                  <Card className="shadow-card">
                    <CardHeader className="pb-2">
                      <CardDescription>Conversion Rate</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">3.4%</div>
                      <p className="text-xs text-muted-foreground mt-1">
                        Visitors turning into buyers
                      </p>
                    </CardContent>
                  </Card>
                  <Card className="shadow-card">
                    <CardHeader className="pb-2">
                      <CardDescription>Avg. Order Value</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">$78.20</div>
                      <p className="text-xs text-muted-foreground mt-1">
                        Including shipping and taxes
                      </p>
                    </CardContent>
                  </Card>
                </div>
                <p className="text-muted-foreground text-sm">
                  In a full implementation this section would include interactive charts and filters.
                </p>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* View product details */}
      <Dialog open={!!viewProduct} onOpenChange={(open) => !open && setViewProduct(null)}>
        <DialogContent>
          {viewProduct && (
            <>
              <DialogHeader>
                <DialogTitle>{viewProduct.name}</DialogTitle>
                <DialogDescription>Product details</DialogDescription>
              </DialogHeader>
              <div className="mt-3 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Price</span>
                  <span className="font-medium">${viewProduct.price}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Stock</span>
                  <span className="font-medium">{viewProduct.stock}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Status</span>
                  <span className="font-medium capitalize">{viewProduct.status}</span>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Edit product */}
      <Dialog
        open={!!editingProduct}
        onOpenChange={(open) => !open && setEditingProduct(null)}
      >
        <DialogContent>
          {editingProduct && (
            <>
              <DialogHeader>
                <DialogTitle>Edit {editingProduct.name}</DialogTitle>
                <DialogDescription>Update pricing and inventory</DialogDescription>
              </DialogHeader>
              <div className="mt-3 space-y-3 text-sm">
                <div className="space-y-1">
                  <label className="text-xs text-muted-foreground">Product Name</label>
                  <Input
                    value={editingProduct.name}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, name: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs text-muted-foreground">Price</label>
                  <Input
                    type="number"
                    value={editingProduct.price}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        price: Number(e.target.value || 0),
                      })
                    }
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs text-muted-foreground">Stock</label>
                  <Input
                    type="number"
                    value={editingProduct.stock}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        stock: Number(e.target.value || 0),
                      })
                    }
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs text-muted-foreground">Status</label>
                  <div className="flex items-center gap-2">
                    <Switch
                      checked={editingProduct.status === "active"}
                      onCheckedChange={(checked) =>
                        setEditingProduct({
                          ...editingProduct,
                          status: checked ? "active" : "inactive",
                        })
                      }
                    />
                    <span className="text-xs text-muted-foreground">Active</span>
                  </div>
                </div>
                <div className="pt-2 flex justify-end gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setEditingProduct(null)}
                  >
                    Cancel
                  </Button>
                  <Button
                    size="sm"
                    onClick={() => {
                      if (!editingProduct) return;
                      setProducts((prev) =>
                        prev.map((p) => (p.id === editingProduct.id ? editingProduct : p)),
                      );
                      toast.success(`Product "${editingProduct.name}" updated`);
                      setEditingProduct(null);
                    }}
                  >
                    Save Changes
                  </Button>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default SellerDashboard;
