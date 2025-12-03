import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Header } from "@/components/Header";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { CreditCard, Wallet, Landmark, Upload, CheckCircle2 } from "lucide-react";
import {
  getCurrentCustomer,
  getShipmentById,
  Shipment,
  updateShipment,
} from "@/lib/inMemoryStore";

const ShipmentFinalize = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const currentCustomer = useMemo(() => getCurrentCustomer(), []);

  const [shipment, setShipment] = useState<Shipment | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<"card" | "wallet" | "bank-transfer">("card");
  const [bankProofFile, setBankProofFile] = useState<File | null>(null);
  const [bankProofPreview, setBankProofPreview] = useState<string | null>(null);
  const [cardLast4, setCardLast4] = useState("");
  const [walletPin, setWalletPin] = useState("");
  const [isSavingDraft, setIsSavingDraft] = useState(false);

  useEffect(() => {
    if (!id) return;
    const existing = getShipmentById(id);
    if (!existing) {
      toast.error("Shipment not found");
      navigate("/customer/shipments");
      return;
    }
    setShipment(existing);
    if (existing.paymentMethod === "card" || existing.paymentMethod === "wallet" || existing.paymentMethod === "bank-transfer") {
      setPaymentMethod(existing.paymentMethod);
    }
  }, [id, navigate]);

  // Auto-save as draft whenever core payment fields change
  useEffect(() => {
    if (!shipment) return;

    // Debounce-ish auto-save
    const timeout = setTimeout(() => {
      setIsSavingDraft(true);
      const updated = updateShipment(shipment.id, {
        paymentMethod,
        paymentStatus: shipment.paymentStatus || "Draft - Payment Pending",
        paymentProof: bankProofPreview || shipment.paymentProof,
      });
      if (updated) {
        setShipment(updated);
      }
      setIsSavingDraft(false);
    }, 400);

    return () => clearTimeout(timeout);
  }, [shipment, paymentMethod, bankProofPreview]);

  const handleLogout = () => {
    toast.success("Logged out successfully");
    navigate("/");
  };

  const handleBankProofChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please upload an image file for bank transfer proof");
      return;
    }
    setBankProofFile(file);
    const reader = new FileReader();
    reader.onloadend = () => {
      setBankProofPreview(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleConfirmPayment = () => {
    if (!shipment) return;

    // Bank transfer requires proof upload
    if (paymentMethod === "bank-transfer" && !bankProofPreview && !shipment.paymentProof) {
      toast.error("Please attach bank transfer screenshot");
      return;
    }

    // Wallet payment requires PIN (in a real app, this would be verified)
    if (paymentMethod === "wallet" && !walletPin) {
      toast.error("Please enter your wallet PIN");
      return;
    }

    // Card payment requires last 4 digits (in a real app, this would be a full payment flow)
    if (paymentMethod === "card" && !cardLast4) {
      toast.error("Please enter your card details");
      return;
    }

    // Set appropriate status based on payment method
    const paymentStatus = paymentMethod === "bank-transfer" 
      ? "Pending Finance Verification" 
      : "Paid";

    // Show appropriate success message
    const successMessage = paymentMethod === "bank-transfer"
      ? "Bank transfer details submitted. Awaiting finance verification."
      : "Payment successful! Your shipment is being processed.";

    const updated = updateShipment(shipment.id, {
      paymentMethod,
      paymentStatus,
      // Update status to 'Processing' for non-bank transfers
      ...(paymentMethod !== "bank-transfer" && { status: "Processing" })
    });

    if (!updated) {
      toast.error("Unable to update shipment payment status");
      return;
    }

    setShipment(updated);
    toast.success(successMessage);
    
    // For bank transfers, show a more detailed message
    if (paymentMethod === "bank-transfer") {
      toast.info("Your shipment will be processed once payment is verified by our finance team.");
    }

    navigate("/customer/shipments", { state: { shipmentId: updated.id } });
  };

  if (!shipment) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background">
      <Header
        userRole="customer"
        userName={currentCustomer?.fullName || "John Doe"}
        customerCIN={currentCustomer?.cin}
        onLogout={handleLogout}
      />

      <div className="container py-8 max-w-3xl">
        <Card className="shadow-card">
          <CardHeader>
            <CardTitle>Finalize Shipment & Payment</CardTitle>
            <CardDescription>
              Confirm payment to complete your forward shipment request.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Shipment ID</p>
                <p className="font-semibold">{shipment.id}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground mb-1">Summary</p>
                <p className="text-sm">
                  {shipment.product} • From {shipment.origin}
                  {shipment.destination && <> → {shipment.destination}</>}
                </p>
              </div>
              <div className="text-right">
                <p className="text-sm text-muted-foreground mb-1">Amount Payable</p>
                <p className="text-xl font-bold text-primary">${shipment.cost.toFixed(2)}</p>
                <Badge variant="outline" className="mt-1">
                  {shipment.paymentStatus || "Draft - Payment Pending"}
                </Badge>
              </div>
            </div>

            <div className="space-y-3 border-t pt-4">
              <Label className="text-sm">Select Payment Method</Label>
              <RadioGroup
                value={paymentMethod}
                onValueChange={(v) =>
                  setPaymentMethod(v as "card" | "wallet" | "bank-transfer")
                }
                className="grid md:grid-cols-3 gap-3"
              >
                <Label
                  htmlFor="card"
                  className="border rounded-md p-3 flex flex-col items-start gap-1 cursor-pointer"
                >
                  <RadioGroupItem id="card" value="card" className="mr-2" />
                  <div className="flex items-center gap-2">
                    <CreditCard className="h-4 w-4 text-primary" />
                    <span className="font-medium text-sm">Card</span>
                  </div>
                  <span className="text-xs text-muted-foreground">
                    Pay using debit/credit card
                  </span>
                </Label>

                <Label
                  htmlFor="wallet"
                  className="border rounded-md p-3 flex flex-col items-start gap-1 cursor-pointer"
                >
                  <RadioGroupItem id="wallet" value="wallet" className="mr-2" />
                  <div className="flex items-center gap-2">
                    <Wallet className="h-4 w-4 text-primary" />
                    <span className="font-medium text-sm">Wallet</span>
                  </div>
                  <span className="text-xs text-muted-foreground">
                    Use your iMarket wallet balance
                  </span>
                </Label>

                <Label
                  htmlFor="bank-transfer"
                  className="border rounded-md p-3 flex flex-col items-start gap-1 cursor-pointer"
                >
                  <RadioGroupItem
                    id="bank-transfer"
                    value="bank-transfer"
                    className="mr-2"
                  />
                  <div className="flex items-center gap-2">
                    <Landmark className="h-4 w-4 text-primary" />
                    <span className="font-medium text-sm">Bank Transfer</span>
                  </div>
                  <span className="text-xs text-muted-foreground">
                    Transfer to our bank and upload payment proof
                  </span>
                </Label>
              </RadioGroup>
            </div>

            {paymentMethod === "card" && (
              <div className="space-y-3">
                <Label htmlFor="cardLast4">Card (demo)</Label>
                <Input
                  id="cardLast4"
                  placeholder="Enter last 4 digits"
                  maxLength={4}
                  value={cardLast4}
                  onChange={(e) => setCardLast4(e.target.value.replace(/\D/g, ""))}
                />
                <p className="text-xs text-muted-foreground">
                  This is a sandbox demo. No real card is charged.
                </p>
              </div>
            )}

            {paymentMethod === "wallet" && (
              <div className="space-y-3">
                <Label htmlFor="walletPin">Wallet PIN (demo)</Label>
                <Input
                  id="walletPin"
                  type="password"
                  maxLength={6}
                  value={walletPin}
                  onChange={(e) => setWalletPin(e.target.value.replace(/\D/g, ""))}
                />
                <p className="text-xs text-muted-foreground">
                  In real implementation this would use your iMarket wallet.
                </p>
              </div>
            )}

            {paymentMethod === "bank-transfer" && (
              <div className="space-y-4">
                <div className="space-y-1 text-sm">
                  <p className="font-medium">Bank Transfer Details (Demo)</p>
                  <p className="text-muted-foreground">
                    Account Name: Global Ship Hub Pvt Ltd • IFSC: DEMO0001234 • A/C No:
                    001234567890
                  </p>
                </div>
                <div className="space-y-2">
                  <Label>Upload Bank Transfer Screenshot *</Label>
                  <div className="flex items-center gap-3">
                    <Input
                      type="file"
                      accept="image/*"
                      onChange={handleBankProofChange}
                      className="max-w-xs"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        if (!bankProofPreview && !shipment.paymentProof) {
                          toast.error("Please choose an image file to upload");
                        }
                      }}
                    >
                      <Upload className="h-4 w-4 mr-1" />
                      Attach Screenshot
                    </Button>
                  </div>
                  {(bankProofPreview || shipment.paymentProof) && (
                    <div className="mt-2 border rounded-md p-2 bg-muted/40 max-w-xs">
                      <img
                        src={bankProofPreview || shipment.paymentProof}
                        alt="Bank transfer proof"
                        className="w-full max-h-40 object-contain rounded"
                      />
                      <p className="mt-1 text-[11px] text-muted-foreground">
                        Screenshot attached. Finance team will verify this payment.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}

            <div className="flex items-center justify-between pt-4 border-t">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                {isSavingDraft && <span>Saving draft…</span>}
                {!isSavingDraft && (
                  <>
                    <CheckCircle2 className="h-3 w-3 text-primary" />
                    <span>Changes auto-saved as draft while you type.</span>
                  </>
                )}
              </div>
              <div className="flex gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => navigate("/customer/shipments")}
                >
                  Cancel
                </Button>
                <Button type="button" onClick={handleConfirmPayment}>
                  Confirm & Submit for Verification
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default ShipmentFinalize;



