import { Header } from "@/components/Header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PackageSearch } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

const CustomerShipments = () => {
  const navigate = useNavigate();

  const handleLogout = () => {
    toast.success("Logged out successfully");
    navigate("/");
  };

  return (
    <div className="min-h-screen bg-background">
      <Header userRole="customer" userName="John Doe" onLogout={handleLogout} />
      <div className="container py-8">
        <div className="mb-6">
          <h1 className="text-3xl font-bold mb-2">My Shipments</h1>
          <p className="text-muted-foreground">
            Track the status of your forward shipping requests on iMarket.
          </p>
        </div>

        <Card className="shadow-card max-w-3xl">
          <CardHeader className="flex flex-row items-center gap-2">
            <PackageSearch className="h-5 w-5 text-primary" />
            <CardTitle>No shipments yet</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground mb-4">
              You don't have any active shipments. Create a new forward shipping request to see it here.
            </p>
            <div className="flex gap-3">
              <Button onClick={() => navigate("/customer/shipment/new")}>Request Shipment</Button>
              <Badge variant="outline" className="border-dashed">
                Real-time tracking coming soon
              </Badge>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default CustomerShipments;


