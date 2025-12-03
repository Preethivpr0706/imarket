import { useMemo, useState } from "react";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Package, ShoppingBag, Truck, FileText, Star, ShoppingCart, Globe, Copy } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";

const mockOrders = [
  { id: "ORD-001", date: "2025-11-15", product: "Wireless Headphones", quantity: 1, total: 49.99, status: "Delivered", seller: "TechGear Store" },
  { id: "ORD-002", date: "2025-11-18", product: "Smart Fitness Watch", quantity: 1, total: 129.99, status: "Shipped", seller: "FitLife Co." },
  { id: "ORD-003", date: "2025-11-20", product: "Power Bank", quantity: 2, total: 69.98, status: "Processing", seller: "PowerUp Electronics" },
];

import { getShipments, getOrdersByCustomer, Order, getAllProducts, getCurrentCustomer, getWarehouseAddress, WarehouseAddress } from "@/lib/inMemoryStore";

const CustomerDashboard = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("browse");
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [warehouseCountry, setWarehouseCountry] = useState("");
  const [warehouseAddress, setWarehouseAddress] = useState<WarehouseAddress | null>(null);
  
  const currentCustomer = useMemo(() => getCurrentCustomer(), []);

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

  const handleWarehouseCountryChange = (countryCode: string) => {
    setWarehouseCountry(countryCode);
    const address = getWarehouseAddress(countryCode, currentCustomer?.cin);
    setWarehouseAddress(address);
  };

  const handleCopyWarehouseAddress = async () => {
    if (!warehouseAddress) return;
    try {
      const addressText = [
        warehouseAddress.line1,
        warehouseAddress.line2,
        `${warehouseAddress.city}${warehouseAddress.state ? `, ${warehouseAddress.state}` : ""}`,
        warehouseAddress.postalCode,
        warehouseAddress.country,
      ]
        .filter(Boolean)
        .join("\n");
      await navigator.clipboard.writeText(addressText);
      toast.success("Warehouse address copied to clipboard");
    } catch {
      toast.error("Unable to copy address");
    }
  };

  const orders = useMemo(() => {
    if (!currentCustomer) return [];
    return getOrdersByCustomer(currentCustomer.id);
  }, [currentCustomer]);
  const allProducts = useMemo(() => getAllProducts(), []);
  const featuredProducts = useMemo(() => allProducts.slice(0, 6), [allProducts]);
  const [showAllProducts, setShowAllProducts] = useState(false);
  const displayedProducts = showAllProducts ? allProducts : featuredProducts;

  const tabsListElement = (
    <TabsList className="inline-flex h-9 items-center justify-start rounded-md bg-muted p-1 text-muted-foreground">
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
      <TabsTrigger value="global" className="gap-2">
        <Globe className="h-4 w-4" />
        <span className="hidden sm:inline">Global Shipments</span>
      </TabsTrigger>
      <TabsTrigger value="forward" className="gap-2">
        <Truck className="h-4 w-4" />
        <span className="hidden sm:inline">Request Shipment</span>
      </TabsTrigger>
    </TabsList>
  );

  return (
    <Tabs value={activeTab} onValueChange={setActiveTab} className="min-h-screen bg-background">
      <Header 
        userRole="customer" 
        userName={currentCustomer?.fullName || "John Doe"} 
        customerCIN={currentCustomer?.cin}
        onLogout={handleLogout} 
        tabs={tabsListElement} 
      />
      
      <div className="container py-8">

          {/* Browse Products Tab */}
          <TabsContent value="browse" className="space-y-6">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h2 className="text-3xl font-bold mb-2">Featured Products</h2>
                <p className="text-muted-foreground">Discover amazing deals from trusted sellers</p>
              </div>
              {!showAllProducts && (
                <Button variant="outline" onClick={() => setShowAllProducts(true)}>
                  Show More
                </Button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {displayedProducts.map((product) => (
                <Card key={product.id} className="shadow-card hover:shadow-elevated transition-shadow overflow-hidden">
                  <div className="aspect-square bg-secondary/40 overflow-hidden">
                    <img
                      src={product.image}
                      alt={product.name}
                      className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
                    />
                  </div>
                  <CardHeader>
                    <div className="flex justify-between items-start mb-2">
                      <CardTitle className="text-lg line-clamp-1">{product.name}</CardTitle>
                      {product.inStock ? (
                        <Badge variant="default" className="bg-success">In Stock</Badge>
                      ) : (
                        <Badge variant="secondary">Out of Stock</Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-1 text-warning">
                      <Star className="h-4 w-4 fill-current" />
                      <span className="text-sm font-medium">{product.rating}</span>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground mb-3">by {product.seller}</p>
                    <div className="flex justify-between items-center">
                      <span className="text-2xl font-bold text-primary">${product.price}</span>
                      <Button size="sm" asChild disabled={!product.inStock}>
                        <Link to={`/customer/products/${product.id}`}>View Details</Link>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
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
                {orders.length === 0 ? (
                  <p className="text-muted-foreground">
                    You don&apos;t have any orders yet. Browse products and place your first order.
                  </p>
                ) : (
                  <div className="space-y-4">
                    {orders.map((order) => (
                      <Card key={order.id} className="shadow-card">
                        <CardContent className="p-4">
                          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-2">
                                <span className="font-semibold">{order.id}</span>
                                <Badge className={getStatusColor(order.status)}>{order.status}</Badge>
                              </div>
                              <p className="font-medium mb-1">
                                {order.items[0]?.productName}
                                {order.items.length > 1 && ` + ${order.items.length - 1} more`}
                              </p>
                              <p className="text-sm text-muted-foreground">
                                Placed on {order.date} • {order.items.reduce((sum, i) => sum + i.quantity, 0)} items
                              </p>
                            </div>
                            <div className="flex items-center gap-4">
                              <span className="text-lg font-bold text-primary">
                                ${order.total.toFixed(2)}
                              </span>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setSelectedOrder(order)}
                              >
                                View Details
                              </Button>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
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
                  {getShipments().map((shipment) => (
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
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() =>
                                navigate("/customer/shipments", { state: { shipmentId: shipment.id } })
                              }
                            >
                              Track
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Global Shipments Tab */}
          <TabsContent value="global" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Global Shipments Warehouse Address</CardTitle>
                <CardDescription>
                  Select a country to view the warehouse address for your global shipments
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="warehouseCountry">Select Country *</Label>
                  <Select
                    value={warehouseCountry}
                    onValueChange={(value) => handleWarehouseCountryChange(value)}
                  >
                    <SelectTrigger className="bg-background">
                      <SelectValue placeholder="Select country" />
                    </SelectTrigger>
                    <SelectContent className="bg-popover">
                      <SelectItem value="us">United States</SelectItem>
                      <SelectItem value="uk">United Kingdom</SelectItem>
                      <SelectItem value="de">Germany (EU)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                {warehouseAddress && (
                  <div className="space-y-2">
                    <Label>Warehouse Address</Label>
                    <div className="rounded-md border bg-muted/30 p-4 space-y-2">
                      <div className="text-sm space-y-1">
                        <div className="font-medium">Address Line 1:</div>
                        <div className="text-muted-foreground">{warehouseAddress.line1}</div>
                      </div>
                      {warehouseAddress.line2 && (
                        <div className="text-sm space-y-1">
                          <div className="font-medium">Address Line 2:</div>
                          <div className="text-muted-foreground">{warehouseAddress.line2}</div>
                        </div>
                      )}
                      <div className="text-sm space-y-1">
                        <div className="font-medium">City:</div>
                        <div className="text-muted-foreground">{warehouseAddress.city}</div>
                      </div>
                      {warehouseAddress.state && (
                        <div className="text-sm space-y-1">
                          <div className="font-medium">State:</div>
                          <div className="text-muted-foreground">{warehouseAddress.state}</div>
                        </div>
                      )}
                      <div className="text-sm space-y-1">
                        <div className="font-medium">Postal Code:</div>
                        <div className="text-muted-foreground">{warehouseAddress.postalCode}</div>
                      </div>
                      <div className="text-sm space-y-1">
                        <div className="font-medium">Country:</div>
                        <div className="text-muted-foreground">{warehouseAddress.country}</div>
                      </div>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="mt-2"
                        onClick={handleCopyWarehouseAddress}
                      >
                        <Copy className="h-4 w-4 mr-1" />
                        Copy Full Address
                      </Button>
                    </div>
                  </div>
                )}
                {!warehouseAddress && (
                  <p className="text-sm text-muted-foreground">
                    Please select a country to view the warehouse address
                  </p>
                )}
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
      </div>

      <Dialog open={!!selectedOrder} onOpenChange={(open) => !open && setSelectedOrder(null)}>
        <DialogContent>
          {selectedOrder && (
            <>
              <DialogHeader>
                <DialogTitle>Order {selectedOrder.id}</DialogTitle>
                <DialogDescription>
                  Placed on {selectedOrder.date} • Status: {selectedOrder.status}
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 mt-2">
                <div className="space-y-2">
                  {selectedOrder.items.map((item) => (
                    <div
                      key={item.productId}
                      className="flex items-center justify-between border rounded-md px-3 py-2"
                    >
                      <div>
                        <p className="font-medium">{item.productName}</p>
                        <p className="text-sm text-muted-foreground">
                          Qty: {item.quantity} • ${item.price.toFixed(2)} each
                        </p>
                      </div>
                      <div className="font-semibold text-primary">
                        ${(item.price * item.quantity).toFixed(2)}
                      </div>
                    </div>
                  ))}
                </div>
                <div className="flex items-center justify-between pt-2 border-t mt-2">
                  <span className="font-semibold">Order Total</span>
                  <span className="text-xl font-bold text-primary">
                    ${selectedOrder.total.toFixed(2)}
                  </span>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </Tabs>
  );
};

export default CustomerDashboard;
