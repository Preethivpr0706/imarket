import { useState } from "react";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Users, Store, Package, TrendingUp, CheckCircle, XCircle, Eye } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

const pendingSellers = [
  { id: 1, businessName: "ElectroHub Store", contactPerson: "Alex Kumar", email: "alex@electrohub.com", phone: "+1 234 567 8900", date: "2025-11-20" },
  { id: 2, businessName: "Fashion Forward", contactPerson: "Maria Garcia", email: "maria@fashionforward.com", phone: "+1 234 567 8901", date: "2025-11-21" },
  { id: 3, businessName: "Home Essentials", contactPerson: "John Smith", email: "john@homeessentials.com", phone: "+1 234 567 8902", date: "2025-11-22" },
];

const mockShipments = [
  { id: "SHIP-104", customer: "Sarah Johnson", marketplace: "Amazon US", product: "Laptop Stand", status: "New", payment: "Pending", date: "2025-11-22" },
  { id: "SHIP-103", customer: "Mike Chen", marketplace: "eBay", product: "Gaming Mouse", status: "Processing", payment: "Paid", date: "2025-11-21" },
  { id: "SHIP-102", customer: "Emma Wilson", marketplace: "Amazon US", product: "Monitor", status: "In Transit", payment: "Paid", date: "2025-11-20" },
];

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("overview");

  const handleLogout = () => {
    toast.success("Logged out successfully");
    navigate("/");
  };

  const handleApprove = (sellerName: string) => {
    toast.success(`${sellerName} has been approved!`);
  };

  const handleReject = (sellerName: string) => {
    toast.error(`${sellerName} has been rejected`);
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
                  <Badge variant="outline">{pendingSellers.length} Pending</Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {pendingSellers.map((seller) => (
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
                          
                          <div className="flex gap-2">
                            <Button 
                              variant="outline" 
                              size="sm"
                              className="gap-2"
                            >
                              <Eye className="h-4 w-4" />
                              Details
                            </Button>
                            <Button 
                              variant="default" 
                              size="sm"
                              className="gap-2 bg-success"
                              onClick={() => handleApprove(seller.businessName)}
                            >
                              <CheckCircle className="h-4 w-4" />
                              Approve
                            </Button>
                            <Button 
                              variant="destructive" 
                              size="sm"
                              className="gap-2"
                              onClick={() => handleReject(seller.businessName)}
                            >
                              <XCircle className="h-4 w-4" />
                              Reject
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
                <p className="text-muted-foreground">
                  Customer list and management interface would be displayed here
                </p>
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
                  {mockShipments.map((shipment) => (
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
                          <div className="flex gap-2">
                            <Button variant="outline" size="sm">View Details</Button>
                            <Button variant="default" size="sm">Update Status</Button>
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
    </div>
  );
};

export default AdminDashboard;
