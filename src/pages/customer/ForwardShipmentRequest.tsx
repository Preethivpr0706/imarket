import { useState, useRef, useMemo, useEffect } from "react";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { Calculator, Copy, Package, Upload, X, Edit2, Plus, Trash2, Image as ImageIcon } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { 
  addShipment, 
  getCurrentCustomer, 
  getWarehouseAddress, 
  WarehouseAddress,
  getAllLocationAddresses,
  getLocationAddressById,
  CustomerTier
} from "@/lib/inMemoryStore";
import { 
  getStates, 
  getCitiesByState, 
  getDistrictsByCity, 
  getPincodesByDistrict 
} from "@/lib/addressData";

type OrderItem = {
  id: string;
  marketplace: string;
  orderId: string;
  orderDate: string;
  productName: string;
  productUrl: string;
  weight: string;
  weightUnit: string;
  length: string;
  width: string;
  height: string;
  dimensionUnit: string;
  declaredValue: string;
  quantity: string;
  productCost: string;
  codAmount: string;
  paymentMode: string;
};

type LogisticsPartner = {
  id: string;
  name: string;
  baseRate: number;
  weightRate: number;
  expressMultiplier: number;
  estimatedDays: string;
  expressDays: string;
};

const LOGISTICS_PARTNERS: LogisticsPartner[] = [
  {
    id: "fedex",
    name: "FedEx",
    baseRate: 25,
    weightRate: 4,
    expressMultiplier: 1.5,
    estimatedDays: "7-10",
    expressDays: "3-5",
  },
  {
    id: "dhl",
    name: "DHL",
    baseRate: 30,
    weightRate: 3.5,
    expressMultiplier: 1.4,
    estimatedDays: "6-9",
    expressDays: "2-4",
  },
  {
    id: "ups",
    name: "UPS",
    baseRate: 22,
    weightRate: 3.8,
    expressMultiplier: 1.6,
    estimatedDays: "8-12",
    expressDays: "4-6",
  },
  {
    id: "usps",
    name: "USPS",
    baseRate: 18,
    weightRate: 2.5,
    expressMultiplier: 1.3,
    estimatedDays: "10-15",
    expressDays: "5-7",
  },
  {
    id: "bluedart",
    name: "Blue Dart",
    baseRate: 20,
    weightRate: 3.2,
    expressMultiplier: 1.5,
    estimatedDays: "7-10",
    expressDays: "3-5",
  },
  {
    id: "dtdc",
    name: "DTDC",
    baseRate: 15,
    weightRate: 2.8,
    expressMultiplier: 1.4,
    estimatedDays: "12-18",
    expressDays: "6-9",
  },
];

// Weight-based pricing tiers
const calculateWeightBasedRate = (weight: number): number => {
  if (weight <= 5) return 20; // Fixed rate up to 5kg
  if (weight <= 7) return 25; // Fixed rate up to 7kg
  if (weight <= 10) return 30; // Fixed rate up to 10kg
  return 30 + (weight - 10) * 3; // $3 per kg after 10kg
};

// Dimension-based pricing tiers derived from footprint area (length x breadth) in cm²
const calculateDimensionBasedRate = (footprintArea: number): number => {
  if (footprintArea === 0) return 0;
  if (footprintArea <= 1600) return 15; // up to 40cm x 40cm
  if (footprintArea <= 3600) return 22; // up to 60cm x 60cm
  if (footprintArea <= 6400) return 28; // up to 80cm x 80cm
  const extraBlocks = Math.ceil((footprintArea - 6400) / 800); // charge per extra ~800 cm² (~28x28cm)
  return 28 + extraBlocks * 2.5;
};

// Human-readable description of the current weight-based tiering,
// used for showing tier info in the UI.
const WEIGHT_PRICING_TIERS = [
  { label: "0 - 5 kg", price: 20 },
  { label: "> 5 - 7 kg", price: 25 },
  { label: "> 7 - 10 kg", price: 30 },
  { label: "> 10 kg", price: "30 + $3 per extra kg" },
];

const DIMENSION_PRICING_TIERS = [
  { label: "≤ 40cm x 40cm footprint (≤ 1,600 cm²)", price: 15 },
  { label: "≤ 60cm x 60cm footprint (≤ 3,600 cm²)", price: 22 },
  { label: "≤ 80cm x 80cm footprint (≤ 6,400 cm²)", price: 28 },
  { label: "> 6,400 cm² footprint", price: "28 + $2.5 per extra 800 cm²" },
];

// Simple route multiplier based on source (warehouse country) and destination country.
// This keeps things transparent in the demo while still making origin/destination matter.
const getRouteMultiplier = (sourceCountryCode: string, destinationCountry: string): number => {
  const dest = destinationCountry.toLowerCase();

  // Default India as main destination in this demo
  if (dest.includes("india")) {
    if (sourceCountryCode === "us") return 1.0;      // US -> India baseline
    if (sourceCountryCode === "uk") return 0.95;     // UK -> India slightly cheaper
    if (sourceCountryCode === "de") return 0.9;      // EU -> India slightly cheaper
  }

  // Generic fallback – treat as longer route
  return 1.1;
};

const ForwardShipmentRequest = () => {
  const navigate = useNavigate();
  const currentCustomer = useMemo(() => getCurrentCustomer(), []);
  const customerTier: CustomerTier = currentCustomer?.tier || "normal";
  const maxOrders = customerTier === "pro" ? 10 : 3;

  // Consolidation country first
  const [warehouseCountry, setWarehouseCountry] = useState("");
  const [warehouseAddress, setWarehouseAddress] = useState<WarehouseAddress | null>(null);

  // Screenshot/Invoice upload
  const [orderScreenshotPreviews, setOrderScreenshotPreviews] = useState<Record<string, string>>({});
  const [invoiceFile, setInvoiceFile] = useState<File | null>(null);
  const invoiceInputRef = useRef<HTMLInputElement | null>(null);
  const orderScreenshotInputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  // Multiple orders
  const [orders, setOrders] = useState<OrderItem[]>([
    {
      id: `order-${Date.now()}`,
      marketplace: "",
      orderId: "",
      orderDate: "",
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
      productCost: "",
      codAmount: "",
      paymentMode: "",
    },
  ]);

  // Delivery address
  const [useLocationId, setUseLocationId] = useState(false);
  const [selectedLocationId, setSelectedLocationId] = useState("");
  const [useRegisteredAddress, setUseRegisteredAddress] = useState(true);
  const [selectedState, setSelectedState] = useState("");
  const [selectedCity, setSelectedCity] = useState("");
  const [selectedDistrict, setSelectedDistrict] = useState("");
  const [selectedPincode, setSelectedPincode] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState({
    fullName: "",
    line1: "",
    line2: "",
    city: "",
    state: "",
    district: "",
    postalCode: "",
    country: "India",
  });

  // Logistics and services
  const [selectedLogisticsPartner, setSelectedLogisticsPartner] = useState("");
  const [insurance, setInsurance] = useState(false);
  const [expressShipping, setExpressShipping] = useState(false);

  // Cost calculation
  const [calculatedCost, setCalculatedCost] = useState({
    productCost: 0,
    shippingCost: 0,
    codAmount: 0,
    insurance: 0,
    total: 0,
    estimatedDays: "",
    weightTierCost: 0,
    dimensionTierCost: 0,
    preRouteShippingCost: 0,
    routeMultiplier: 1,
  });
  const [totalWeightForPricing, setTotalWeightForPricing] = useState(0);
  const [totalVolumetricWeightForPricing, setTotalVolumetricWeightForPricing] = useState(0);
  const [totalDimensionAreaForPricing, setTotalDimensionAreaForPricing] = useState(0);

  // Location addresses
  const locationAddresses = useMemo(() => getAllLocationAddresses(), []);

  // Address dropdowns
  const states = useMemo(() => getStates(), []);
  const cities = useMemo(() => getCitiesByState(selectedState), [selectedState]);
  const districts = useMemo(() => getDistrictsByCity(selectedState, selectedCity), [selectedState, selectedCity]);
  const pincodes = useMemo(() => getPincodesByDistrict(selectedState, selectedCity, selectedDistrict), [selectedState, selectedCity, selectedDistrict]);

  // Initial: populate delivery address from registered customer (including Location ID if available)
  useEffect(() => {
    if (currentCustomer && useRegisteredAddress && !useLocationId) {
      setDeliveryAddress({
        fullName: currentCustomer.fullName || "",
        line1: currentCustomer.address1 || "",
        line2: currentCustomer.address2 || "",
        city: currentCustomer.city || "",
        state: currentCustomer.state || "",
        district: "",
        postalCode: currentCustomer.postalCode || "",
        country: currentCustomer.country || "India",
      });
      setSelectedState(currentCustomer.state || "");
      setSelectedCity(currentCustomer.city || "");
      setSelectedPincode(currentCustomer.postalCode || "");
    }
  }, [currentCustomer, useRegisteredAddress, useLocationId]);

  useEffect(() => {
    if (warehouseCountry) {
      const address = getWarehouseAddress(warehouseCountry, currentCustomer?.cin);
      setWarehouseAddress(address);
    }
  }, [warehouseCountry, currentCustomer?.cin]);

  useEffect(() => {
    if (selectedLocationId) {
      const location = getLocationAddressById(selectedLocationId);
      if (location) {
        setDeliveryAddress({
          fullName: currentCustomer?.fullName || "",
          line1: location.address1,
          line2: location.address2,
          city: location.city,
          state: location.state,
          district: "",
          postalCode: location.postalCode,
          country: location.country,
        });
        setSelectedState(location.state);
        setSelectedCity(location.city);
        setSelectedPincode(location.postalCode);
        toast.success("Address populated from Location ID");
      }
    }
  }, [selectedLocationId, currentCustomer]);

  // Calculate cost instantly
  useEffect(() => {
    calculateCost();
  }, [orders, selectedLogisticsPartner, insurance, expressShipping, warehouseCountry, deliveryAddress.country]);

  const calculateCost = () => {
    if (!selectedLogisticsPartner || orders.length === 0) {
      setTotalWeightForPricing(0);
      setTotalVolumetricWeightForPricing(0);
      setTotalDimensionAreaForPricing(0);
      setCalculatedCost({
        productCost: 0,
        shippingCost: 0,
        codAmount: 0,
        insurance: 0,
        total: 0,
        estimatedDays: "",
        weightTierCost: 0,
        dimensionTierCost: 0,
        preRouteShippingCost: 0,
        routeMultiplier: 1,
      });
      return;
    }

    const partner = LOGISTICS_PARTNERS.find((p) => p.id === selectedLogisticsPartner);
    if (!partner) return;

    let totalProductCost = 0;
    let totalShippingCost = 0;
    let totalCodAmount = 0;
    let totalChargeableWeight = 0;
    let totalVolumetricWeight = 0;
    let totalFootprintArea = 0;

    orders.forEach((order) => {
      const weightValue = parseFloat(order.weight) || 0;
      const lengthValue = parseFloat(order.length) || 0;
      const widthValue = parseFloat(order.width) || 0;
      const heightValue = parseFloat(order.height) || 0;
      const productCost = parseFloat(order.productCost) || 0;
      const codAmount = parseFloat(order.codAmount) || 0;
      const quantity = parseFloat(order.quantity) || 1;

      // Convert physical weight to kg
      const weightKg =
        order.weightUnit === "lbs" ? weightValue * 0.453592 : weightValue;

      // Convert dimensions to cm
      let lengthCm = lengthValue;
      let widthCm = widthValue;
      let heightCm = heightValue;
      if (order.dimensionUnit === "in") {
        lengthCm = lengthValue * 2.54;
        widthCm = widthValue * 2.54;
        heightCm = heightValue * 2.54;
      }

      // Volumetric weight using a divisor (e.g., 5000 for cm-based calculation)
      const volumetricPerUnit =
        lengthCm > 0 && widthCm > 0 && heightCm > 0
          ? (lengthCm * widthCm * heightCm) / 5000
          : 0;
      const footprintPerUnit =
        lengthCm > 0 && widthCm > 0 ? lengthCm * widthCm : 0;

      const chargeablePerUnit = Math.max(weightKg, volumetricPerUnit);
      const lineChargeableWeight = chargeablePerUnit * quantity;
      const volumetricForLine = volumetricPerUnit * quantity;
      const footprintForLine = footprintPerUnit * quantity;

      // Product value kept only for reference (not charged by us)
      totalProductCost += productCost * quantity;

      // COD is only considered when payment mode is COD / Partial COD.
      // It is assumed to already be the combined COD for this order,
      // so we do not multiply it by quantity again.
      const effectiveCod =
        order.paymentMode === "cod" || order.paymentMode === "partial"
          ? codAmount
          : 0;
      totalCodAmount += effectiveCod;

      totalChargeableWeight += lineChargeableWeight;
      totalVolumetricWeight += volumetricForLine;
      totalFootprintArea += footprintForLine;
    });

    // Weight & dimension tier floors before partner-based math
    const weightBasedRate = calculateWeightBasedRate(totalChargeableWeight);
    const dimensionBasedRate = calculateDimensionBasedRate(totalFootprintArea);
    const tieredFloor = Math.max(weightBasedRate, dimensionBasedRate);
    
    // Base shipping cost
    const baseShipping = partner.baseRate + (totalChargeableWeight * partner.weightRate);
    const expressAdjustedShipping = expressShipping 
      ? baseShipping * partner.expressMultiplier 
      : baseShipping;

    const shippingBeforeRoute = Math.max(tieredFloor, expressAdjustedShipping);

    // Route multiplier makes consolidation source & destination part of the formula
    const routeMultiplier = warehouseCountry
      ? getRouteMultiplier(warehouseCountry, deliveryAddress.country || "India")
      : 1;

    totalShippingCost = shippingBeforeRoute * routeMultiplier;

    const insuranceCost = insurance ? 5 : 0;
    const estimatedDays = expressShipping ? partner.expressDays : partner.estimatedDays;

    setTotalWeightForPricing(totalChargeableWeight);
    setTotalVolumetricWeightForPricing(totalVolumetricWeight);
    setTotalDimensionAreaForPricing(totalFootprintArea);

    // Total payable to us = shipping (size+weight based) + COD (if applicable) + insurance.
    // Product cost is paid to the marketplace, so it is not added into this total.
    setCalculatedCost({
      productCost: totalProductCost,
      shippingCost: totalShippingCost,
      codAmount: totalCodAmount,
      insurance: insuranceCost,
      total: totalShippingCost + totalCodAmount + insuranceCost,
      estimatedDays,
      weightTierCost: weightBasedRate,
      dimensionTierCost: dimensionBasedRate,
      preRouteShippingCost: shippingBeforeRoute,
      routeMultiplier,
    });
  };

  const handleOrderScreenshotUpload = (orderId: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type.startsWith("image/")) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const preview = reader.result as string;
        setOrderScreenshotPreviews((prev) => ({
          ...prev,
          [orderId]: preview,
        }));

        // Mock: auto-populate this specific order from its screenshot
        setOrders((prev) =>
          prev.map((order) => {
            if (order.id !== orderId) return order;
            return {
              ...order,
              marketplace: order.marketplace || "amazon-us",
              orderId: order.orderId || "123-4567890-1234567",
              orderDate: order.orderDate || new Date().toISOString().slice(0, 10),
              productName: order.productName || "Sample Product from Screenshot",
              productUrl:
                order.productUrl || "https://www.example.com/product-from-screenshot",
              weight: order.weight || "1.2",
              weightUnit: order.weightUnit || "kg",
              length: order.length || "20",
              width: order.width || "15",
              height: order.height || "10",
              dimensionUnit: order.dimensionUnit || "cm",
              declaredValue: order.declaredValue || "49.99",
              quantity: order.quantity || "1",
              productCost: order.productCost || "49.99",
              codAmount: order.codAmount || "0.00",
              paymentMode: order.paymentMode || "prepaid",
            };
          })
        );
      };
      reader.readAsDataURL(file);
      toast.success("Order screenshot attached and details mocked for review");
    } else if (file) {
      toast.error("Please upload an image file");
    }
  };

  const handleInvoiceUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setInvoiceFile(file);
      toast.success("Invoice uploaded");
    }
  };

  const addOrder = () => {
    if (orders.length >= maxOrders) {
      toast.error(`Maximum ${maxOrders} orders allowed for ${customerTier} customers`);
      return;
    }
    setOrders([
      ...orders,
      {
        id: `order-${Date.now()}`,
        marketplace: "",
        orderId: "",
        orderDate: "",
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
        productCost: "",
        codAmount: "",
        paymentMode: "",
      },
    ]);
  };

  const removeOrder = (id: string) => {
    if (orders.length === 1) {
      toast.error("At least one order is required");
      return;
    }
    setOrders(orders.filter((o) => o.id !== id));
  };

  const updateOrder = (id: string, field: keyof OrderItem, value: string) => {
    setOrders(
      orders.map((order) =>
        order.id === id ? { ...order, [field]: value } : order
      )
    );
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
      toast.success("Warehouse address copied");
    } catch {
      toast.error("Unable to copy address");
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!warehouseCountry) {
      toast.error("Please select consolidation country");
      return;
    }

    if (!invoiceFile) {
      toast.error("Please attach invoice");
      return;
    }

    if (!selectedLogisticsPartner) {
      toast.error("Please select a logistics partner");
      return;
    }

    if (calculatedCost.total === 0) {
      toast.error("Please ensure all order details are filled");
      return;
    }

    // Create shipment in "draft / payment pending" state, then go to finalization page
    const newShipmentId = `SHIP-${Math.floor(1000 + Math.random() * 9000)}`;

    addShipment({
      id: newShipmentId,
      date: new Date().toISOString().slice(0, 10),
      product: orders.map((o) => o.productName).join(", ") || "Forwarded Shipment",
      origin: warehouseCountry.toUpperCase(),
      destination: `${deliveryAddress.country || "India"}${deliveryAddress.city ? ` / ${deliveryAddress.city}` : ""}`,
      status: "New",
      paymentStatus: "Draft - Payment Pending",
      cost: calculatedCost.total,
      days: calculatedCost.estimatedDays,
    });

    toast.success("Shipment draft created. Please finalize payment.");
    navigate(`/customer/shipment/finalize/${newShipmentId}`);
  };

  const handleLogout = () => {
    toast.success("Logged out successfully");
    navigate("/");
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
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Main Form - Left Side */}
          <div className="lg:col-span-2 space-y-6">
            <div className="mb-8">
              <h1 className="text-3xl font-bold mb-2">Request Forward Shipment</h1>
              <p className="text-muted-foreground">
                Have you ordered from an international site? Send it to our consolidation center and we'll deliver it to you.
              </p>
              <p className="text-sm text-muted-foreground mt-2">
                {customerTier === "pro" ? "Pro Customer: Up to 10 orders per shipment" : `Normal Customer: Up to ${maxOrders} orders per shipment`}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Consolidation Country First */}
              <Card>
                <CardHeader>
                  <CardTitle>1. Consolidation Country & Warehouse</CardTitle>
                  <CardDescription>Select the country to see the nearest warehouse address</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="consolidationCountry">Consolidation Country *</Label>
                    <Select
                      value={warehouseCountry}
                      onValueChange={setWarehouseCountry}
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
                </CardContent>
              </Card>

              {/* Multiple Orders */}
              <Card>
                <CardHeader>
                  <div className="flex justify-between items-center">
                    <div>
                      <CardTitle>2. Order Details</CardTitle>
                      <CardDescription>Add up to {maxOrders} orders to combine in a single shipment</CardDescription>
                    </div>
                    {orders.length < maxOrders && (
                      <Button type="button" variant="outline" size="sm" onClick={addOrder}>
                        <Plus className="h-4 w-4 mr-1" />
                        Add Order
                      </Button>
                    )}
                  </div>
                </CardHeader>
                <CardContent className="space-y-6">
                  {orders.map((order, index) => (
                    <Card key={order.id} className="bg-muted/30">
                      <CardHeader className="pb-3">
                        <div className="flex justify-between items-center">
                          <CardTitle className="text-lg">Order {index + 1}</CardTitle>
                          {orders.length > 1 && (
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => removeOrder(order.id)}
                            >
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          )}
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        {/* Per-order screenshot attachment (mocked) */}
                        <div className="space-y-2">
                          <input
                            ref={(el) => {
                              orderScreenshotInputRefs.current[order.id] = el;
                            }}
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => handleOrderScreenshotUpload(order.id, e)}
                          />
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() =>
                              orderScreenshotInputRefs.current[order.id]?.click()
                            }
                            className="flex items-center gap-2"
                          >
                            <ImageIcon className="h-4 w-4" />
                            {orderScreenshotPreviews[order.id]
                              ? "Change Order Screenshot"
                              : "Attach Screenshot for this Order"}
                          </Button>
                          {orderScreenshotPreviews[order.id] && (
                            <div className="mt-2 border rounded-md p-2 bg-background">
                              <img
                                src={orderScreenshotPreviews[order.id]}
                                alt={`Order ${index + 1} screenshot`}
                                className="w-full max-h-40 object-contain rounded"
                              />
                              <p className="mt-1 text-[11px] text-muted-foreground">
                                Details below are mocked from this screenshot. You can edit them before submitting.
                              </p>
                            </div>
                          )}
                        </div>

                        <div className="grid md:grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label>Marketplace *</Label>
                            <Select
                              value={order.marketplace}
                              onValueChange={(value) => updateOrder(order.id, "marketplace", value)}
                            >
                              <SelectTrigger>
                                <SelectValue placeholder="Select marketplace" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="amazon-us">Amazon US</SelectItem>
                                <SelectItem value="ebay">eBay</SelectItem>
                                <SelectItem value="walmart">Walmart</SelectItem>
                                <SelectItem value="other">Other</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          <div className="space-y-2">
                            <Label>Order ID *</Label>
                            <Input
                              value={order.orderId}
                              onChange={(e) => updateOrder(order.id, "orderId", e.target.value)}
                              placeholder="e.g., 123-4567890-1234567"
                              required
                            />
                          </div>
                          <div className="space-y-2">
                            <Label>Order Date *</Label>
                            <Input
                              type="date"
                              value={order.orderDate}
                              onChange={(e) => updateOrder(order.id, "orderDate", e.target.value)}
                              required
                            />
                          </div>
                          <div className="space-y-2">
                            <Label>Product Cost ($) *</Label>
                            <Input
                              type="number"
                              step="0.01"
                              value={order.productCost}
                              onChange={(e) => updateOrder(order.id, "productCost", e.target.value)}
                              placeholder="0.00"
                              required
                            />
                          </div>
                        </div>

                        <div className="space-y-2">
                          <Label>Product Name/Description *</Label>
                          <Input
                            value={order.productName}
                            onChange={(e) => updateOrder(order.id, "productName", e.target.value)}
                            placeholder="e.g., Sony Wireless Headphones WH-1000XM4"
                            required
                          />
                        </div>

                        <div className="grid md:grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label>Weight *</Label>
                            <div className="flex gap-2">
                              <Input
                                type="number"
                                step="0.1"
                                value={order.weight}
                                onChange={(e) => updateOrder(order.id, "weight", e.target.value)}
                                placeholder="0.0"
                                required
                                className="flex-1"
                              />
                              <Select
                                value={order.weightUnit}
                                onValueChange={(value) => updateOrder(order.id, "weightUnit", value)}
                              >
                                <SelectTrigger className="w-24">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="kg">kg</SelectItem>
                                  <SelectItem value="lbs">lbs</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                          </div>
                          <div className="space-y-2">
                            <Label>Declared Value ($) *</Label>
                            <Input
                              type="number"
                              step="0.01"
                              value={order.declaredValue}
                              onChange={(e) => updateOrder(order.id, "declaredValue", e.target.value)}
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
                              value={order.length}
                              onChange={(e) => updateOrder(order.id, "length", e.target.value)}
                              placeholder="Length"
                              required
                            />
                            <Input
                              type="number"
                              step="0.1"
                              value={order.width}
                              onChange={(e) => updateOrder(order.id, "width", e.target.value)}
                              placeholder="Width"
                              required
                            />
                            <Input
                              type="number"
                              step="0.1"
                              value={order.height}
                              onChange={(e) => updateOrder(order.id, "height", e.target.value)}
                              placeholder="Height"
                              required
                            />
                            <Select
                              value={order.dimensionUnit}
                              onValueChange={(value) => updateOrder(order.id, "dimensionUnit", value)}
                            >
                              <SelectTrigger className="w-24">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="cm">cm</SelectItem>
                                <SelectItem value="in">inches</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </div>

                        <div className="grid md:grid-cols-3 gap-4">
                          <div className="space-y-2">
                            <Label>Quantity *</Label>
                            <Input
                              type="number"
                              min="1"
                              value={order.quantity}
                              onChange={(e) => updateOrder(order.id, "quantity", e.target.value)}
                              required
                            />
                          </div>
                          <div className="space-y-2">
                            <Label>COD Amount ($)</Label>
                            <Input
                              type="number"
                              step="0.01"
                              value={order.codAmount}
                              onChange={(e) => updateOrder(order.id, "codAmount", e.target.value)}
                              placeholder="0.00"
                            />
                          </div>
                          <div className="space-y-2">
                            <Label>Payment Mode</Label>
                            <Select
                              value={order.paymentMode}
                              onValueChange={(value) => updateOrder(order.id, "paymentMode", value)}
                            >
                              <SelectTrigger>
                                <SelectValue placeholder="Select" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="prepaid">Prepaid</SelectItem>
                                <SelectItem value="cod">COD</SelectItem>
                                <SelectItem value="partial">Partial COD</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </CardContent>
              </Card>

              {/* Delivery Address with Location ID */}
              <Card>
                <CardHeader>
                  <CardTitle>3. Delivery Address</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-3">
                      <div className="flex items-center space-x-2">
                        <Checkbox 
                          id="useRegistered"
                          checked={useRegisteredAddress}
                          onCheckedChange={(checked) => {
                            const value = checked as boolean;
                            setUseRegisteredAddress(value);
                            if (value && currentCustomer && !useLocationId) {
                              setDeliveryAddress({
                                fullName: currentCustomer.fullName || "",
                                line1: currentCustomer.address1 || "",
                                line2: currentCustomer.address2 || "",
                                city: currentCustomer.city || "",
                                state: currentCustomer.state || "",
                                district: "",
                                postalCode: currentCustomer.postalCode || "",
                                country: currentCustomer.country || "India",
                              });
                              setSelectedState(currentCustomer.state || "");
                              setSelectedCity(currentCustomer.city || "");
                              setSelectedPincode(currentCustomer.postalCode || "");
                            }
                          }}
                        />
                        <label htmlFor="useRegistered" className="text-sm font-medium">
                          Use my registered address
                        </label>
                      </div>
                    {currentCustomer?.locationId && (
                      <p className="text-xs text-muted-foreground pl-6">
                        Using Location ID: <span className="font-mono font-semibold">
                          {currentCustomer.locationId}
                        </span>
                      </p>
                    )}
                    <div className="flex items-center space-x-2">
                      <Checkbox 
                        id="useLocationId"
                        checked={useLocationId}
                        onCheckedChange={(checked) => {
                          setUseLocationId(checked as boolean);
                          if (!checked) {
                            setSelectedLocationId("");
                          }
                        }}
                      />
                      <label htmlFor="useLocationId" className="text-sm font-medium">
                        Use Location ID
                      </label>
                    </div>
                  </div>

                  {useLocationId && (
                    <div className="space-y-2">
                      <Label>Select Location ID</Label>
                      <Select
                        value={selectedLocationId}
                        onValueChange={setSelectedLocationId}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select Location ID" />
                        </SelectTrigger>
                        <SelectContent>
                          {locationAddresses.map((loc) => (
                            <SelectItem key={loc.id} value={loc.id}>
                              {loc.id} - {loc.address1}, {loc.city}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  )}

                  {!useRegisteredAddress && !useLocationId && (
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
                        <Label htmlFor="address1">Address Line 1 (House Number) *</Label>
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
                          <Label>State *</Label>
                          <Select
                            value={selectedState}
                            onValueChange={(value) => {
                              setSelectedState(value);
                              setSelectedCity("");
                              setSelectedDistrict("");
                              setSelectedPincode("");
                              setDeliveryAddress({ ...deliveryAddress, state: value });
                            }}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select State" />
                            </SelectTrigger>
                            <SelectContent>
                              {states.map((state) => (
                                <SelectItem key={state} value={state}>
                                  {state}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2">
                          <Label>City *</Label>
                          <Select
                            value={selectedCity}
                            onValueChange={(value) => {
                              setSelectedCity(value);
                              setSelectedDistrict("");
                              setSelectedPincode("");
                              setDeliveryAddress({ ...deliveryAddress, city: value });
                            }}
                            disabled={!selectedState}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select City" />
                            </SelectTrigger>
                            <SelectContent>
                              {cities.map((city) => (
                                <SelectItem key={city} value={city}>
                                  {city}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2">
                          <Label>District *</Label>
                          <Select
                            value={selectedDistrict}
                            onValueChange={(value) => {
                              setSelectedDistrict(value);
                              setSelectedPincode("");
                              setDeliveryAddress({ ...deliveryAddress, district: value });
                            }}
                            disabled={!selectedCity}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select District" />
                            </SelectTrigger>
                            <SelectContent>
                              {districts.map((district) => (
                                <SelectItem key={district} value={district}>
                                  {district}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2">
                          <Label>Pincode *</Label>
                          <Select
                            value={selectedPincode}
                            onValueChange={(value) => {
                              setSelectedPincode(value);
                              setDeliveryAddress({ ...deliveryAddress, postalCode: value });
                            }}
                            disabled={!selectedDistrict}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select Pincode" />
                            </SelectTrigger>
                            <SelectContent>
                              {pincodes.map((pincode) => (
                                <SelectItem key={pincode} value={pincode}>
                                  {pincode}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label>Country *</Label>
                        <Input
                          value={deliveryAddress.country}
                          onChange={(e) =>
                            setDeliveryAddress({ ...deliveryAddress, country: e.target.value })
                          }
                          required
                        />
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Logistics Partners */}
              <Card>
                <CardHeader>
                  <CardTitle>4. Shipping Partner & Services</CardTitle>
                  <CardDescription>Select your preferred logistics partner</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label>Logistics Partner *</Label>
                    <Select
                      value={selectedLogisticsPartner}
                      onValueChange={setSelectedLogisticsPartner}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select logistics partner" />
                      </SelectTrigger>
                      <SelectContent>
                        {LOGISTICS_PARTNERS.map((partner) => (
                          <SelectItem key={partner.id} value={partner.id}>
                            {partner.name} - {partner.estimatedDays} days (Base: ${partner.baseRate})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-3">
                    <div className="flex items-center space-x-2">
                      <Checkbox 
                        id="insurance"
                        checked={insurance}
                        onCheckedChange={(checked) => setInsurance(checked as boolean)}
                      />
                      <label htmlFor="insurance" className="text-sm">
                        Insurance (+$5.00)
                      </label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Checkbox 
                        id="express"
                        checked={expressShipping}
                        onCheckedChange={(checked) => setExpressShipping(checked as boolean)}
                      />
                      <label htmlFor="express" className="text-sm">
                        Express Shipping (Faster delivery)
                      </label>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Invoice Upload */}
              <Card>
                <CardHeader>
                  <CardTitle>6. Invoice Attachment *</CardTitle>
                  <CardDescription>Please attach the invoice for your order(s)</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <input
                    ref={invoiceInputRef}
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png"
                    className="hidden"
                    onChange={handleInvoiceUpload}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => invoiceInputRef.current?.click()}
                    className="w-full"
                  >
                    <Upload className="h-4 w-4 mr-2" />
                    Upload Invoice
                  </Button>
                  {invoiceFile && (
                    <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                      <span className="text-sm">{invoiceFile.name}</span>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setInvoiceFile(null)}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Submit Buttons */}
              <div className="flex gap-4">
                <Button type="submit" size="lg" className="flex-1" disabled={calculatedCost.total === 0}>
                  <Package className="mr-2 h-4 w-4" />
                  Submit Request & Pay
                </Button>
                <Button type="button" variant="outline" size="lg" onClick={() => toast.success("Draft saved")}>
                  Save as Draft
                </Button>
              </div>
            </form>
          </div>

          {/* Price Calculator - Right Side */}
          <div className="lg:col-span-1">
            <Card className="sticky top-4 bg-gradient-to-br from-primary/5 to-accent/5">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calculator className="h-5 w-5" />
                  Price Calculator
                </CardTitle>
                <CardDescription>Instant cost calculation</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {selectedLogisticsPartner ? (
                  <>
                    <div className="space-y-3">
                      
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Shipping Cost:</span>
                        <span className="font-medium">${calculatedCost.shippingCost.toFixed(2)}</span>
                      </div>
                      {calculatedCost.codAmount > 0 && (
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">COD Amount:</span>
                          <span className="font-medium">${calculatedCost.codAmount.toFixed(2)}</span>
                        </div>
                      )}
                      {calculatedCost.insurance > 0 && (
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">Insurance:</span>
                          <span className="font-medium">${calculatedCost.insurance.toFixed(2)}</span>
                        </div>
                      )}
                      <div className="border-t pt-3 mt-3">
                        <div className="flex justify-between text-lg font-semibold">
                          <span>Total Cost:</span>
                          <span className="text-primary">${calculatedCost.total.toFixed(2)}</span>
                        </div>
                      </div>
                      {totalWeightForPricing > 0 && (
                        <div className="flex justify-between text-xs pt-2">
                          <span className="text-muted-foreground">Total Chargeable Weight:</span>
                          <span className="font-medium">{totalWeightForPricing.toFixed(2)} kg</span>
                        </div>
                      )}
                      {totalVolumetricWeightForPricing > 0 && (
                        <div className="flex justify-between text-xs">
                          <span className="text-muted-foreground">Total Volumetric Weight:</span>
                          <span className="font-medium">{totalVolumetricWeightForPricing.toFixed(2)} kg</span>
                        </div>
                      )}
                      {totalDimensionAreaForPricing > 0 && (
                        <div className="flex justify-between text-xs">
                          <span className="text-muted-foreground">Total Footprint Area:</span>
                          <span className="font-medium">{totalDimensionAreaForPricing.toFixed(0)} cm²</span>
                        </div>
                      )}
                      {(calculatedCost.weightTierCost > 0 || calculatedCost.dimensionTierCost > 0) && (
                        <div className="rounded-md border bg-background/70 p-3 space-y-1 text-xs">
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Weight tier floor:</span>
                            <span className="font-semibold">${calculatedCost.weightTierCost.toFixed(2)}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Dimension tier floor:</span>
                            <span className="font-semibold">${calculatedCost.dimensionTierCost.toFixed(2)}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Pre-route shipping:</span>
                            <span className="font-semibold">${calculatedCost.preRouteShippingCost.toFixed(2)}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Route multiplier:</span>
                            <span className="font-semibold">{calculatedCost.routeMultiplier.toFixed(2)}x</span>
                          </div>
                        </div>
                      )}
                      <div className="flex justify-between text-sm pt-2 border-t">
                        <span className="text-muted-foreground">Estimated Delivery:</span>
                        <span className="font-semibold">{calculatedCost.estimatedDays} days</span>
                      </div>
                    </div>
                    <div className="pt-2 text-xs text-muted-foreground space-y-3">
                      <div>
                        <p className="font-semibold mb-1">• Weight-based pricing tiers</p>
                        <ul className="list-disc list-inside space-y-1">
                          {WEIGHT_PRICING_TIERS.map((tier) => (
                            <li key={tier.label}>
                              {tier.label}: <span className="font-medium">
                                {typeof tier.price === "number" ? `$${tier.price}` : tier.price}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <p className="font-semibold mb-1">• Dimension-based pricing tiers (footprint area)</p>
                        <ul className="list-disc list-inside space-y-1">
                          {DIMENSION_PRICING_TIERS.map((tier) => (
                            <li key={tier.label}>
                              {tier.label}: <span className="font-medium">
                                {typeof tier.price === "number" ? `$${tier.price}` : tier.price}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>
                      <p>• Cost updates automatically as you fill details</p>
                    </div>
                  </>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    <Calculator className="h-12 w-12 mx-auto mb-2 opacity-50" />
                    <p className="text-sm">Select logistics partner to see pricing</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ForwardShipmentRequest;
