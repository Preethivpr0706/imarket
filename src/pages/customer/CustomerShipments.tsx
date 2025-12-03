import { Header } from "@/components/Header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MapPin, PackageSearch } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { getShipments, getCurrentCustomer } from "@/lib/inMemoryStore";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useState, useMemo } from "react";

const CustomerShipments = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const highlightedShipmentId =
    (location.state as { shipmentId?: string } | null)?.shipmentId;

  const shipments = getShipments();
  const [selectedShipmentId, setSelectedShipmentId] = useState<string | null>(
    highlightedShipmentId || null,
  );
  const currentCustomer = useMemo(() => getCurrentCustomer(), []);

  const handleLogout = () => {
    toast.success("Logged out successfully");
    navigate("/");
  };

  const handleTrack = (id: string) => {
    setSelectedShipmentId(id);
  };

  return (
    <div className="min-h-screen bg-background">
      <Header 
        userRole="customer" 
        userName={currentCustomer?.fullName || "John Doe"} 
        customerCIN={currentCustomer?.cin}
        onLogout={handleLogout} 
      />
      <div className="container py-8">
        <div className="mb-6">
          <h1 className="text-3xl font-bold mb-2">My Shipments</h1>
          <p className="text-muted-foreground">
            Track the status of your forward shipping requests on iMarket.
          </p>
        </div>

        {shipments.length === 0 ? (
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
        ) : (
          <div className="space-y-4 max-w-3xl">
            {shipments.map((shipment) => (
              <Card
                key={shipment.id}
                className={`shadow-card ${
                  highlightedShipmentId === shipment.id ? "ring-2 ring-primary" : ""
                }`}
              >
                <CardContent className="p-4">
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="font-semibold">{shipment.id}</span>
                        <Badge>{shipment.status}</Badge>
                        {shipment.paymentStatus && (
                          <Badge variant="outline">{shipment.paymentStatus}</Badge>
                        )}
                      </div>
                      <p className="font-medium mb-1">{shipment.product}</p>
                      <p className="text-sm text-muted-foreground">
                        From: {shipment.origin}
                        {shipment.destination && ` → ${shipment.destination}`} • Est. Delivery:{" "}
                        {shipment.days} days • Date: {shipment.date}
                      </p>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="text-lg font-bold text-primary">${shipment.cost}</span>
                      <Button variant="outline" size="sm" onClick={() => handleTrack(shipment.id)}>
                        Track
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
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
                      <DialogTitle>Tracking {shipment.id}</DialogTitle>
                      <DialogDescription>
                        {shipment.product} • From {shipment.origin}
                      </DialogDescription>
                    </DialogHeader>
                    <div className="mt-3 space-y-4 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Shipped On</span>
                        <span className="font-medium">{shipment.date}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Estimated Delivery</span>
                        <span className="font-medium">{shipment.days} days</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Cost</span>
                        <span className="font-medium text-primary">
                          ${shipment.cost.toFixed(2)}
                        </span>
                      </div>

                      <div className="mt-2 space-y-3">
                        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                          Tracking timeline
                        </p>
                        <ol className="relative border-l pl-4 text-xs space-y-3">
                          {["Label created", "At hub", "Out for delivery", "Delivered"].map(
                            (step, idx) => {
                              const isCompleted =
                                shipment.status === "Delivered" ||
                                (shipment.status === "In Transit" && idx <= 2) ||
                                (shipment.status === "Processing" && idx <= 1) ||
                                (shipment.status === "New" && idx === 0);
                              const isCurrent =
                                !isCompleted &&
                                ((shipment.status === "In Transit" && idx === 3) ||
                                  (shipment.status === "Processing" && idx === 2) ||
                                  (shipment.status === "New" && idx === 1));

                              return (
                                <li key={step} className="ml-1">
                                  <div className="absolute -left-[7px] mt-[2px] h-3 w-3 rounded-full border bg-background flex items-center justify-center">
                                    <div
                                      className={`h-2 w-2 rounded-full ${
                                        isCompleted
                                          ? "bg-primary"
                                          : isCurrent
                                          ? "bg-primary/60"
                                          : "bg-muted"
                                      }`}
                                    />
                                  </div>
                                  <div className="flex items-center gap-2">
                                    <MapPin className="h-3 w-3 text-muted-foreground" />
                                    <span
                                      className={
                                        isCompleted || isCurrent
                                          ? "font-medium"
                                          : "text-muted-foreground"
                                      }
                                    >
                                      {step}
                                    </span>
                                  </div>
                                </li>
                              );
                            },
                          )}
                        </ol>
                      </div>
                    </div>
                  </>
                );
              })()}
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default CustomerShipments;

