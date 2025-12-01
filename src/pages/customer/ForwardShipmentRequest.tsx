import { useState, useRef } from "react";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { Calculator, Copy, Package } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { addShipment } from "@/lib/inMemoryStore";

const ForwardShipmentRequest = () => {
  const navigate = useNavigate();
  const [calculated, setCalculated] = useState(false);
  const [estimatedCost, setEstimatedCost] = useState(0);
  const [estimatedDays, setEstimatedDays] = useState("7-10");
  const [useRegisteredAddress, setUseRegisteredAddress] = useState(true);
  const [deliveryAddress, setDeliveryAddress] = useState({
    fullName: "",
    line1: "",
    line2: "",
    city: "",
    state: "",
    postalCode: "",
    country: "",
  });
  const [documents, setDocuments] = useState<FileList | null>(null);
  const [warehouseCountry, setWarehouseCountry] = useState("");
  const [warehouseAddress, setWarehouseAddress] = useState("");
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [formData, setFormData] = useState({
    marketplace: "",
    orderId: "",
    orderDate: "",
    consolidationCenter: "",
    productName: "",
    productUrl: "",
    weight: "",
    weightUnit: "kg",
    length: "",
    width: "",
    height: "",
    dimensionUnit: "cm",
    declaredValue: "",
    quantity: "1",
    insurance: false,
    expressShipping: false,
    consolidation: false,
  });

  const handleChange = (name: string, value: string | boolean) => {
    setFormData({
      ...formData,
      [name]: value,
    });
    setCalculated(false);
  };

  const handleWarehouseCountryChange = (countryCode: string) => {
    setWarehouseCountry(countryCode);

    // Simple mock mapping of warehouse addresses by country
    const addressMap: Record<string, string> = {
      "us": "iMarket US Warehouse, 123 Commerce Way, Newark, NJ 07114, USA",
      "uk": "iMarket UK Warehouse, 45 Global Trade Park, London NW10 0PX, United Kingdom",
      "de": "iMarket EU Warehouse, 9 Logistikstrasse, 20457 Hamburg, Germany",
    };

    setWarehouseAddress(addressMap[countryCode] || "");
    setCalculated(false);
  };

  const handleCopyWarehouseAddress = async () => {
    if (!warehouseAddress) return;
    try {
      await navigator.clipboard.writeText(warehouseAddress);
      toast.success("Warehouse address copied");
    } catch {
      toast.error("Unable to copy address");
    }
  };

  const calculateShipping = () => {
    // Mock calculation
    const baseRate = 20;
    const weight = parseFloat(formData.weight) || 1;
    const insurance = formData.insurance ? 5 : 0;
    const express = formData.expressShipping ? 15 : 0;
    
    const total = baseRate + (weight * 3) + insurance + express;
    setEstimatedCost(total);
    setEstimatedDays(formData.expressShipping ? "3-5" : "7-10");
    setCalculated(true);
    
    toast.success("Shipping cost calculated!");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!calculated) {
      toast.error("Please calculate shipping cost first");
      return;
    }

    // Create a simple in-memory shipment record so that
    // the Track Shipment screens have sample data to show.
    addShipment({
      id: `SHIP-${Math.floor(1000 + Math.random() * 9000)}`,
      date: new Date().toISOString().slice(0, 10),
      product: formData.productName || "Forwarded Shipment",
      origin: formData.marketplace || "International Store",
      status: "New",
      cost: estimatedCost || 20,
      days: estimatedDays,
    });

    toast.success("Forward shipment request submitted successfully!");
    navigate("/customer/dashboard");
  };

  const handleLogout = () => {
    toast.success("Logged out successfully");
    navigate("/");
  };

  return (
    <div className="min-h-screen bg-background">
      <Header userRole="customer" userName="John Doe" onLogout={handleLogout} />
      
      <div className="container py-8">
        <div className="max-w-4xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold mb-2">Request Forward Shipment</h1>
            <p className="text-muted-foreground">
              Have you ordered from an international site? Send it to our consolidation center and we'll deliver it to you.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Source Information */}
            <Card>
              <CardHeader>
                <CardTitle>Source Information</CardTitle>
                <CardDescription>Details about your international order</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="marketplace">Marketplace *</Label>
                    <Select value={formData.marketplace} onValueChange={(value) => handleChange("marketplace", value)}>
                      <SelectTrigger className="bg-background">
                        <SelectValue placeholder="Select marketplace" />
                      </SelectTrigger>
                      <SelectContent className="bg-popover">
                        <SelectItem value="amazon-us">Amazon US</SelectItem>
                        <SelectItem value="ebay">eBay</SelectItem>
                        <SelectItem value="walmart">Walmart</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="orderId">Your Order ID *</Label>
                    <Input
                      id="orderId"
                      value={formData.orderId}
                      onChange={(e) => handleChange("orderId", e.target.value)}
                      placeholder="e.g., 123-4567890-1234567"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="orderDate">Order Date *</Label>
                    <Input
                      id="orderDate"
                      type="date"
                      value={formData.orderDate}
                      onChange={(e) => handleChange("orderDate", e.target.value)}
                      required
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Consolidation Center */}
            <Card>
              <CardHeader>
                <CardTitle>Consolidation Country & Warehouse</CardTitle>
                <CardDescription>Select the country to see the nearest warehouse address</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="consolidationCountry">Consolidation Country *</Label>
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
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2 md:gap-4 rounded-md border bg-muted/30 px-3 py-2 text-sm">
                      <span className="flex-1 break-words">{warehouseAddress}</span>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="mt-1 md:mt-0 shrink-0"
                        onClick={handleCopyWarehouseAddress}
                      >
                        <Copy className="h-4 w-4 mr-1" />
                        Copy
                      </Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Product Details */}
            <Card>
              <CardHeader>
                <CardTitle>Product Details</CardTitle>
                <CardDescription>Information about the item being shipped</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="productName">Product Name/Description *</Label>
                  <Input
                    id="productName"
                    value={formData.productName}
                    onChange={(e) => handleChange("productName", e.target.value)}
                    placeholder="e.g., Sony Wireless Headphones WH-1000XM4"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="productUrl">Product URL (Optional)</Label>
                  <Input
                    id="productUrl"
                    type="url"
                    value={formData.productUrl}
                    onChange={(e) => handleChange("productUrl", e.target.value)}
                    placeholder="https://..."
                  />
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="weight">Weight *</Label>
                    <div className="flex gap-2">
                      <Input
                        id="weight"
                        type="number"
                        step="0.1"
                        value={formData.weight}
                        onChange={(e) => handleChange("weight", e.target.value)}
                        placeholder="0.0"
                        required
                        className="flex-1"
                      />
                      <Select value={formData.weightUnit} onValueChange={(value) => handleChange("weightUnit", value)}>
                        <SelectTrigger className="w-24 bg-background">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="bg-popover">
                          <SelectItem value="kg">kg</SelectItem>
                          <SelectItem value="lbs">lbs</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="declaredValue">Declared Value *</Label>
                    <Input
                      id="declaredValue"
                      type="number"
                      step="0.01"
                      value={formData.declaredValue}
                      onChange={(e) => handleChange("declaredValue", e.target.value)}
                      placeholder="0.00"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Dimensions *</Label>
                  <div className="flex gap-2">
                    <Input
                      type="number"
                      step="0.1"
                      value={formData.length}
                      onChange={(e) => handleChange("length", e.target.value)}
                      placeholder="Length"
                      required
                    />
                    <Input
                      type="number"
                      step="0.1"
                      value={formData.width}
                      onChange={(e) => handleChange("width", e.target.value)}
                      placeholder="Width"
                      required
                    />
                    <Input
                      type="number"
                      step="0.1"
                      value={formData.height}
                      onChange={(e) => handleChange("height", e.target.value)}
                      placeholder="Height"
                      required
                    />
                    <Select value={formData.dimensionUnit} onValueChange={(value) => handleChange("dimensionUnit", value)}>
                      <SelectTrigger className="w-24 bg-background">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-popover">
                        <SelectItem value="cm">cm</SelectItem>
                        <SelectItem value="in">inches</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="quantity">Quantity *</Label>
                  <Input
                    id="quantity"
                    type="number"
                    min="1"
                    value={formData.quantity}
                    onChange={(e) => handleChange("quantity", e.target.value)}
                    required
                  />
                </div>
              </CardContent>
            </Card>

            {/* Delivery Address */}
            <Card>
              <CardHeader>
                <CardTitle>Delivery Address</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center space-x-2">
                  <Checkbox 
                    id="useRegistered"
                    checked={useRegisteredAddress}
                    onCheckedChange={(checked) => setUseRegisteredAddress(checked as boolean)}
                  />
                  <label htmlFor="useRegistered" className="text-sm font-medium">
                    Use my registered address (123 Main St, Chennai, Tamil Nadu 600001, India)
                  </label>
                </div>
                
                {!useRegisteredAddress && (
                  <div className="space-y-3">
                    <div className="space-y-2">
                      <Label htmlFor="fullName">Full Name *</Label>
                      <Input
                        id="fullName"
                        value={deliveryAddress.fullName}
                        onChange={(e) =>
                          setDeliveryAddress({ ...deliveryAddress, fullName: e.target.value })
                        }
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="address1">Address Line 1 *</Label>
                      <Input
                        id="address1"
                        value={deliveryAddress.line1}
                        onChange={(e) =>
                          setDeliveryAddress({ ...deliveryAddress, line1: e.target.value })
                        }
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="address2">Address Line 2</Label>
                      <Input
                        id="address2"
                        value={deliveryAddress.line2}
                        onChange={(e) =>
                          setDeliveryAddress({ ...deliveryAddress, line2: e.target.value })
                        }
                      />
                    </div>
                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="city">City *</Label>
                        <Input
                          id="city"
                          value={deliveryAddress.city}
                          onChange={(e) =>
                            setDeliveryAddress({ ...deliveryAddress, city: e.target.value })
                          }
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="state">State *</Label>
                        <Input
                          id="state"
                          value={deliveryAddress.state}
                          onChange={(e) =>
                            setDeliveryAddress({ ...deliveryAddress, state: e.target.value })
                          }
                          required
                        />
                      </div>
                    </div>
                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="postalCode">Postal Code *</Label>
                        <Input
                          id="postalCode"
                          value={deliveryAddress.postalCode}
                          onChange={(e) =>
                            setDeliveryAddress({ ...deliveryAddress, postalCode: e.target.value })
                          }
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="country">Country *</Label>
                        <Input
                          id="country"
                          value={deliveryAddress.country}
                          onChange={(e) =>
                            setDeliveryAddress({ ...deliveryAddress, country: e.target.value })
                          }
                          required
                        />
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Document Upload */}
            <Card>
              <CardHeader>
                <CardTitle>Documents</CardTitle>
                <CardDescription>
                  Upload invoice or order confirmation for faster processing
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <input
                  ref={fileInputRef}
                  type="file"
                  className="hidden"
                  multiple
                  onChange={(e) => {
                    setDocuments(e.target.files);
                    if (e.target.files && e.target.files.length > 0) {
                      toast.success(`${e.target.files.length} document(s) selected`);
                    }
                  }}
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => fileInputRef.current?.click()}
                >
                  Upload Documents
                </Button>
                {documents && documents.length > 0 && (
                  <ul className="text-sm text-muted-foreground list-disc list-inside">
                    {Array.from(documents).map((file) => (
                      <li key={file.name}>{file.name}</li>
                    ))}
                  </ul>
                )}
              </CardContent>
            </Card>

            {/* Additional Services */}
            <Card>
              <CardHeader>
                <CardTitle>Additional Services</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center space-x-2">
                  <Checkbox 
                    id="insurance"
                    checked={formData.insurance}
                    onCheckedChange={(checked) => handleChange("insurance", checked)}
                  />
                  <label htmlFor="insurance" className="text-sm">
                    Insurance (+$5.00)
                  </label>
                </div>

                <div className="flex items-center space-x-2">
                  <Checkbox 
                    id="express"
                    checked={formData.expressShipping}
                    onCheckedChange={(checked) => handleChange("expressShipping", checked)}
                  />
                  <label htmlFor="express" className="text-sm">
                    Express Shipping (+$15.00)
                  </label>
                </div>

                <div className="flex items-center space-x-2">
                  <Checkbox 
                    id="consolidation"
                    checked={formData.consolidation}
                    onCheckedChange={(checked) => handleChange("consolidation", checked)}
                  />
                  <label htmlFor="consolidation" className="text-sm">
                    Package Consolidation (Combine with other orders)
                  </label>
                </div>
              </CardContent>
            </Card>

            {/* Cost Calculation */}
            <Card className="bg-gradient-to-br from-primary/5 to-accent/5">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calculator className="h-5 w-5" />
                  Shipping Cost Calculation
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Button 
                  type="button" 
                  variant="outline" 
                  className="w-full"
                  onClick={calculateShipping}
                >
                  <Calculator className="mr-2 h-4 w-4" />
                  Calculate Shipping Cost
                </Button>

                {calculated && (
                  <div className="p-4 bg-card rounded-lg space-y-2">
                    <div className="flex justify-between text-lg">
                      <span>Estimated Delivery:</span>
                      <span className="font-semibold">{estimatedDays} days</span>
                    </div>
                    <div className="flex justify-between text-2xl">
                      <span>Estimated Cost:</span>
                      <span className="font-bold text-primary">${estimatedCost.toFixed(2)}</span>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Submit Buttons */}
            <div className="flex gap-4">
              <Button type="submit" size="lg" className="flex-1" disabled={!calculated}>
                <Package className="mr-2 h-4 w-4" />
                Submit Request & Pay
              </Button>
              <Button type="button" variant="outline" size="lg" onClick={() => toast.success("Draft saved")}>
                Save as Draft
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ForwardShipmentRequest;
