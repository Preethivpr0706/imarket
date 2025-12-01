import { useState } from "react";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Users, Store, Package, TrendingUp, CheckCircle, XCircle, Eye } from "lucide-react";
import { useNavigate } from "react-router-dom";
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
import { getOrdersByCustomer, Order } from "@/lib/inMemoryStore";

type SellerStatus = "pending" | "approved" | "rejected";

type Seller = {
  id: number;
  businessName: string;
  contactPerson: string;
  email: string;
  phone: string;
  date: string;
  status: SellerStatus;
};

const initialPendingSellers: Seller[] = [
  {
    id: 1,
    businessName: "ElectroHub Store",
    contactPerson: "Alex Kumar",
    email: "alex@electrohub.com",
    phone: "+1 234 567 8900",
    date: "2025-11-20",
    status: "pending",
  },
  {
    id: 2,
    businessName: "Fashion Forward",
    contactPerson: "Maria Garcia",
    email: "maria@fashionforward.com",
    phone: "+1 234 567 8901",
    date: "2025-11-21",
    status: "pending",
  },
  {
    id: 3,
    businessName: "Home Essentials",
    contactPerson: "John Smith",
    email: "john@homeessentials.com",
    phone: "+1 234 567 8902",
    date: "2025-11-22",
    status: "pending",
  },
];

const mockShipments = [
  { id: "SHIP-104", customer: "Sarah Johnson", marketplace: "Amazon US", product: "Laptop Stand", status: "New", payment: "Pending", date: "2025-11-22" },
  { id: "SHIP-103", customer: "Mike Chen", marketplace: "eBay", product: "Gaming Mouse", status: "Processing", payment: "Paid", date: "2025-11-21" },
  { id: "SHIP-102", customer: "Emma Wilson", marketplace: "Amazon US", product: "Monitor", status: "In Transit", payment: "Paid", date: "2025-11-20" },
];

const mockCustomers = [
  { id: 1, name: "John Doe", email: "john.doe@example.com", orders: 5, totalSpent: 320.5, status: "Active" },
  { id: 2, name: "Sarah Johnson", email: "sarah.j@example.com", orders: 2, totalSpent: 120.0, status: "Active" },
  { id: 3, name: "Mike Chen", email: "mike.chen@example.com", orders: 1, totalSpent: 49.99, status: "Inactive" },
];

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("overview");
  const [shipments, setShipments] = useState(mockShipments);
  const [selectedCustomerOrders, setSelectedCustomerOrders] = useState<{
    customerName: string;
    customerId: number;
    orders: Order[];
  } | null>(null);

  const [sellers, setSellers] = useState<Seller[]>(initialPendingSellers);

  const [selectedShipmentId, setSelectedShipmentId] = useState<string | null>(null);
  const [selectedSeller, setSelectedSeller] = useState<Seller | null>(null);
  const [selectedCustomer, setSelectedCustomer] = useState<(typeof mockCustomers)[number] | null>(
    null,
  );

  const handleLogout = () => {
    toast.success("Logged out successfully");
    navigate("/");
  };

  const handleApprove = (sellerId: number) => {
    setSellers((prev) =>
      prev.map((s) => (s.id === sellerId ? { ...s, status: "approved" } : s)),
    );
    const seller = sellers.find((s) => s.id === sellerId);
    toast.success(`${seller?.businessName ?? "Seller"} has been approved!`);
  };

  const handleReject = (sellerId: number) => {
    setSellers((prev) =>
      prev.map((s) => (s.id === sellerId ? { ...s, status: "rejected" } : s)),
    );
    const seller = sellers.find((s) => s.id === sellerId);
    toast.error(`${seller?.businessName ?? "Seller"} has been rejected`);
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      "New": "bg-accent",
      "Processing": "bg-warning",
      "In Transit": "bg-primary",
      "Delivered": "bg-success",
      "Paid": "bg-success",
      "Pending": "bg-warning",
    };
    return colors[status] || "bg-muted";
  };

  return (
    <div className="min-h-screen bg-background">
      <Header userRole="admin" userName="Admin" onLogout={handleLogout} />
      
      <div className="container py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Admin Dashboard</h1>
          <p className="text-muted-foreground">Platform management and oversight</p>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList>
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="sellers">Seller Management</TabsTrigger>
            <TabsTrigger value="customers">Customers</TabsTrigger>
            <TabsTrigger value="shipments">Shipments</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            <div className="grid md:grid-cols-4 gap-6">
              <Card className="shadow-card">
                <CardHeader className="pb-3">
                  <CardDescription>Total Customers</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-3xl font-bold">1,248</div>
                      <p className="text-sm text-success mt-1">+18% this month</p>
                    </div>
                    <Users className="h-10 w-10 text-primary/20" />
                  </div>
                </CardContent>
              </Card>

              <Card className="shadow-card">
                <CardHeader className="pb-3">
                  <CardDescription>Active Sellers</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-3xl font-bold">87</div>
                      <p className="text-sm text-warning mt-1">3 pending approval</p>
                    </div>
                    <Store className="h-10 w-10 text-accent/20" />
                  </div>
                </CardContent>
              </Card>

              <Card className="shadow-card">
                <CardHeader className="pb-3">
                  <CardDescription>Total Products</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-3xl font-bold">2,456</div>
                      <p className="text-sm text-muted-foreground mt-1">Across all sellers</p>
                    </div>
                    <Package className="h-10 w-10 text-success/20" />
                  </div>
                </CardContent>
              </Card>

              <Card className="shadow-card">
                <CardHeader className="pb-3">
                  <CardDescription>Platform Revenue</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-3xl font-bold">$48.2K</div>
                      <p className="text-sm text-success mt-1">+24% this month</p>
                    </div>
                    <TrendingUp className="h-10 w-10 text-primary/20" />
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Recent Activity</CardTitle>
                  <CardDescription>Latest platform events</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3 text-sm">
                    <div className="flex justify-between items-center">
                      <span>New customer registration</span>
                      <span className="text-muted-foreground">2 min ago</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span>Product listed by TechGear Store</span>
                      <span className="text-muted-foreground">15 min ago</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span>Forward shipment request submitted</span>
                      <span className="text-muted-foreground">32 min ago</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span>Order completed successfully</span>
                      <span className="text-muted-foreground">1 hour ago</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Pending Actions</CardTitle>
                  <CardDescription>Items requiring attention</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <div>
                        <p className="font-medium">Seller Approvals</p>
                        <p className="text-sm text-muted-foreground">3 applications pending</p>
                      </div>
                      <Badge className="bg-warning">Urgent</Badge>
                    </div>
                    <div className="flex justify-between items-center">
                      <div>
                        <p className="font-medium">Forward Shipments</p>
                        <p className="text-sm text-muted-foreground">8 new requests</p>
                      </div>
                      <Badge className="bg-accent">New</Badge>
                    </div>
                    <div className="flex justify-between items-center">
                      <div>
                        <p className="font-medium">Product Reviews</p>
                        <p className="text-sm text-muted-foreground">12 reports to review</p>
                      </div>
                      <Badge className="bg-muted">Normal</Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Seller Management Tab */}
          <TabsContent value="sellers" className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex justify-between items-center">
                  <div>
                    <CardTitle>Pending Seller Approvals</CardTitle>
                    <CardDescription>Review and approve new seller applications</CardDescription>
                  </div>
                  <Badge variant="outline">
                    {sellers.filter((s) => s.status === "pending").length} Pending
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {sellers.map((seller) => (
                    <Card key={seller.id} className="shadow-card">
                      <CardContent className="p-4">
                        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                          <div className="flex-1">
                            <h3 className="font-semibold text-lg mb-1">{seller.businessName}</h3>
                            <div className="space-y-1 text-sm text-muted-foreground">
                              <p>Contact: {seller.contactPerson}</p>
                              <p>Email: {seller.email}</p>
                              <p>Phone: {seller.phone}</p>
                              <p>Applied: {seller.date}</p>
                            </div>
                          </div>
                          
                          <div className="flex gap-2 items-center">
                            {seller.status !== "pending" && (
                              <Badge
                                className={
                                  seller.status === "approved" ? "bg-success" : "bg-destructive"
                                }
                              >
                                {seller.status === "approved" ? "Approved" : "Rejected"}
                              </Badge>
                            )}
                            <Button 
                              variant="outline" 
                              size="sm"
                              className="gap-2"
                              onClick={() => setSelectedSeller(seller)}
                            >
                              <Eye className="h-4 w-4" />
                              Details
                            </Button>
                            <Button 
                              variant="default" 
                              size="sm"
                              className="gap-2 bg-success"
                              disabled={seller.status !== "pending"}
                              onClick={() => handleApprove(seller.id)}
                            >
                              <CheckCircle className="h-4 w-4" />
                              {seller.status === "approved" ? "Approved" : "Approve"}
                            </Button>
                            <Button 
                              variant="destructive" 
                              size="sm"
                              className="gap-2"
                              disabled={seller.status !== "pending"}
                              onClick={() => handleReject(seller.id)}
                            >
                              <XCircle className="h-4 w-4" />
                              {seller.status === "rejected" ? "Rejected" : "Reject"}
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

          {/* Customers Tab */}
          <TabsContent value="customers" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Customer Management</CardTitle>
                <CardDescription>View and manage customer accounts</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {mockCustomers.map((customer) => (
                    <Card key={customer.id} className="shadow-card">
                      <CardContent className="p-4">
                        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="font-semibold">{customer.name}</span>
                              <Badge className={customer.status === "Active" ? "bg-success" : "bg-muted"}>
                                {customer.status}
                              </Badge>
                            </div>
                            <p className="text-sm text-muted-foreground mb-1">
                              {customer.email}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              Orders: {customer.orders} • Total Spent: ${customer.totalSpent.toFixed(2)}
                            </p>
                          </div>
                          <div className="flex gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() =>
                                setSelectedCustomer(customer)
                              }
                            >
                              View Details
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() =>
                                setSelectedCustomerOrders({
                                  customerName: customer.name,
                                  customerId: customer.id,
                                  orders: getOrdersByCustomer(customer.id),
                                })
                              }
                            >
                              View Orders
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

          {/* Shipments Tab */}
          <TabsContent value="shipments" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Forward Shipment Requests</CardTitle>
                <CardDescription>Manage international shipping requests</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {shipments.map((shipment) => (
                    <Card key={shipment.id} className="shadow-card">
                      <CardContent className="p-4">
                        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <span className="font-semibold">{shipment.id}</span>
                              <Badge className={getStatusColor(shipment.status)}>{shipment.status}</Badge>
                              <Badge className={getStatusColor(shipment.payment)}>{shipment.payment}</Badge>
                            </div>
                            <p className="font-medium mb-1">{shipment.product}</p>
                            <p className="text-sm text-muted-foreground">
                              Customer: {shipment.customer} • From: {shipment.marketplace} • Date: {shipment.date}
                            </p>
                          </div>
                          <div className="flex gap-2 items-center">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() =>
                                setSelectedShipmentId(shipment.id)
                              }
                            >
                              View Details
                            </Button>
                            <div className="flex flex-col gap-1 min-w-[140px]">
                              <Label className="text-xs text-muted-foreground">Status</Label>
                              <Select
                                value={shipment.status}
                                onValueChange={(newStatus) => {
                                  setShipments((prev) =>
                                    prev.map((s) =>
                                      s.id === shipment.id
                                        ? { ...s, status: newStatus }
                                        : s
                                    )
                                  );
                                  toast.success(`Shipment ${shipment.id} status updated to ${newStatus}`);
                                }}
                              >
                                <SelectTrigger className="h-8 text-xs">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="New">New</SelectItem>
                                  <SelectItem value="Processing">Processing</SelectItem>
                                  <SelectItem value="In Transit">In Transit</SelectItem>
                                  <SelectItem value="Delivered">Delivered</SelectItem>
                                </SelectContent>
                              </Select>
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
        </Tabs>
      </div>

      <Dialog
        open={!!selectedShipmentId}
        onOpenChange={(open) => !open && setSelectedShipmentId(null)}
      >
        <DialogContent>
          {selectedShipmentId && (
            <>
              {(() => {
                const shipment = shipments.find((s) => s.id === selectedShipmentId);
                if (!shipment) return null;
                return (
                  <>
                    <DialogHeader>
                      <DialogTitle>Shipment {shipment.id}</DialogTitle>
                      <DialogDescription>
                        {shipment.product} • {shipment.marketplace}
                      </DialogDescription>
                    </DialogHeader>
                    <div className="mt-3 space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Customer</span>
                        <span className="font-medium">{shipment.customer}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Status</span>
                        <span className="font-medium">{shipment.status}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Payment</span>
                        <span className="font-medium">{shipment.payment}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Requested On</span>
                        <span className="font-medium">{shipment.date}</span>
                      </div>
                    </div>
                  </>
                );
              })()}
            </>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={!!selectedSeller} onOpenChange={(open) => !open && setSelectedSeller(null)}>
        <DialogContent>
          {selectedSeller && (
            <>
              <DialogHeader>
                <DialogTitle>{selectedSeller.businessName}</DialogTitle>
                <DialogDescription>Seller application details</DialogDescription>
              </DialogHeader>
              <div className="mt-3 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Contact Person</span>
                  <span className="font-medium">{selectedSeller.contactPerson}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Email</span>
                  <span className="font-medium">{selectedSeller.email}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Phone</span>
                  <span className="font-medium">{selectedSeller.phone}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Applied On</span>
                  <span className="font-medium">{selectedSeller.date}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Status</span>
                  <span className="font-medium capitalize">{selectedSeller.status}</span>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      <Dialog
        open={!!selectedCustomer}
        onOpenChange={(open) => !open && setSelectedCustomer(null)}
      >
        <DialogContent>
          {selectedCustomer && (
            <>
              <DialogHeader>
                <DialogTitle>{selectedCustomer.name}</DialogTitle>
                <DialogDescription>Customer profile overview</DialogDescription>
              </DialogHeader>
              <div className="mt-3 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Email</span>
                  <span className="font-medium">{selectedCustomer.email}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Status</span>
                  <span className="font-medium">{selectedCustomer.status}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Total Orders</span>
                  <span className="font-medium">{selectedCustomer.orders}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Total Spent</span>
                  <span className="font-medium">
                    ${selectedCustomer.totalSpent.toFixed(2)}
                  </span>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      <Dialog
        open={!!selectedCustomerOrders}
        onOpenChange={(open) => !open && setSelectedCustomerOrders(null)}
      >
        <DialogContent>
          {selectedCustomerOrders && (
            <>
              <DialogHeader>
                <DialogTitle>
                  Orders for {selectedCustomerOrders.customerName}
                </DialogTitle>
                <DialogDescription>
                  Customer ID: {selectedCustomerOrders.customerId}
                </DialogDescription>
              </DialogHeader>
              {selectedCustomerOrders.orders.length === 0 ? (
                <p className="text-sm text-muted-foreground mt-2">
                  This customer has no orders yet.
                </p>
              ) : (
                <div className="space-y-3 mt-3 max-h-80 overflow-y-auto">
                  {selectedCustomerOrders.orders.map((order) => (
                    <div
                      key={order.id}
                      className="border rounded-md px-3 py-2 space-y-1"
                    >
                      <div className="flex justify-between items-center">
                        <div className="font-medium">{order.id}</div>
                        <Badge className="bg-muted text-xs">
                          {order.status}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        Date: {order.date} • Items:{" "}
                        {order.items.reduce((sum, i) => sum + i.quantity, 0)} •
                        Total: ${order.total.toFixed(2)}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {order.items[0]?.productName}
                        {order.items.length > 1 &&
                          ` + ${order.items.length - 1} more`}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminDashboard;
