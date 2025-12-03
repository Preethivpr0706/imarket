import { useState, useEffect } from "react";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { createCustomer, setCurrentCustomer, getLocationAddressById } from "@/lib/inMemoryStore";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { MapPin, ExternalLink } from "lucide-react";

const CustomerRegister = () => {
  const navigate = useNavigate();
  const [hasLocationId, setHasLocationId] = useState<"yes" | "no" | null>(null);
  const [locationId, setLocationId] = useState("");
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
    address1: "",
    address2: "",
    city: "",
    state: "",
    postalCode: "",
    country: "",
  });

  // Check for location ID from LocationIdGenerator page
  useEffect(() => {
    const selectedLocationId = sessionStorage.getItem('selectedLocationId');
    if (selectedLocationId) {
      setLocationId(selectedLocationId);
      setHasLocationId("yes");
      sessionStorage.removeItem('selectedLocationId');
      
      // Auto-populate address
      const location = getLocationAddressById(selectedLocationId);
      if (location) {
        setFormData((prev) => ({
          ...prev,
          address1: location.address1,
          address2: location.address2,
          city: location.city,
          state: location.state,
          postalCode: location.postalCode,
          country: location.country,
        }));
        toast.success("Address auto-populated from Location ID");
      }
    }
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleLocationIdChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const id = e.target.value;
    setLocationId(id);
    
    if (id) {
      const location = getLocationAddressById(id);
      if (location) {
        setFormData({
          ...formData,
          address1: location.address1,
          address2: location.address2,
          city: location.city,
          state: location.state,
          postalCode: location.postalCode,
          country: location.country,
        });
        toast.success("Address auto-populated from Location ID");
      } else if (id.length > 0) {
        toast.error("Location ID not found. Please check and try again.");
      }
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (formData.password !== formData.confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }

    if (hasLocationId === "yes" && !locationId) {
      toast.error("Please enter a Location ID or choose to create a new address");
      return;
    }

    // Create customer with CIN
    const newCustomer = createCustomer({
      fullName: formData.fullName,
      email: formData.email,
      phone: formData.phone,
      address1: formData.address1,
      address2: formData.address2,
      city: formData.city,
      state: formData.state,
      postalCode: formData.postalCode,
      country: formData.country,
      locationId: hasLocationId === "yes" ? locationId : undefined,
    });

    // Set as current customer (auto-login)
    setCurrentCustomer(newCustomer.id);

    // Show success message with CIN prominently
    toast.success(
      <div className="space-y-2">
        <div className="font-semibold">Registration Successful!</div>
        <div className="text-sm">
          Your Customer Identification Number (CIN): <span className="font-bold text-primary">{newCustomer.cin}</span>
        </div>
        {locationId && (
          <div className="text-xs text-muted-foreground">
            Location ID: {locationId}
          </div>
        )}
      </div>,
      { duration: 10000 }
    );
    
    navigate("/customer/dashboard");
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="container py-16">
        <div className="max-w-2xl mx-auto">
          <Card className="shadow-elevated">
            <CardHeader className="text-center">
              <CardTitle className="text-2xl">Customer Registration</CardTitle>
              <CardDescription>Create your account to start shopping</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-4">
                  <h3 className="font-semibold text-lg">Personal Information</h3>
                  
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="fullName">Full Name *</Label>
                      <Input
                        id="fullName"
                        name="fullName"
                        value={formData.fullName}
                        onChange={handleChange}
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="email">Email Address *</Label>
                      <Input
                        id="email"
                        name="email"
                        type="email"
                        value={formData.email}
                        onChange={handleChange}
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="phone">Phone Number *</Label>
                      <Input
                        id="phone"
                        name="phone"
                        type="tel"
                        value={formData.phone}
                        onChange={handleChange}
                        required
                      />
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="password">Password *</Label>
                      <Input
                        id="password"
                        name="password"
                        type="password"
                        value={formData.password}
                        onChange={handleChange}
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="confirmPassword">Confirm Password *</Label>
                      <Input
                        id="confirmPassword"
                        name="confirmPassword"
                        type="password"
                        value={formData.confirmPassword}
                        onChange={handleChange}
                        required
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="font-semibold text-lg">Shipping Address</h3>
                  
                  <div className="space-y-4 p-4 border rounded-lg bg-muted/30">
                    <Label className="text-base">Do you have a unique Location ID?</Label>
                    <RadioGroup
                      value={hasLocationId || ""}
                      onValueChange={(value) => setHasLocationId(value as "yes" | "no")}
                      className="space-y-3"
                    >
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="yes" id="location-yes" />
                        <Label htmlFor="location-yes" className="font-normal cursor-pointer">
                          Yes, I have a Location ID
                        </Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="no" id="location-no" />
                        <Label htmlFor="location-no" className="font-normal cursor-pointer">
                          No, I need to create one
                        </Label>
                      </div>
                    </RadioGroup>

                    {hasLocationId === "yes" && (
                      <div className="space-y-2 pt-2">
                        <Label htmlFor="locationId">Location ID *</Label>
                        <Input
                          id="locationId"
                          name="locationId"
                          value={locationId}
                          onChange={handleLocationIdChange}
                          placeholder="Enter your Location ID (e.g., LOC-00000001)"
                          required
                        />
                        <p className="text-xs text-muted-foreground">
                          Enter your Location ID to auto-populate your address
                        </p>
                      </div>
                    )}

                    {hasLocationId === "no" && (
                      <div className="space-y-2 pt-2">
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => navigate("/location/create")}
                          className="w-full"
                        >
                          <MapPin className="h-4 w-4 mr-2" />
                          Create Location ID
                          <ExternalLink className="h-4 w-4 ml-2" />
                        </Button>
                        <p className="text-xs text-muted-foreground">
                          You'll be redirected to create a Location ID with map location. After creating, you'll return here to complete registration.
                        </p>
                      </div>
                    )}
                  </div>

                  {(hasLocationId === "no" || (hasLocationId === "yes" && locationId)) && (
                    <div className="space-y-4 pt-2">
                      <div className="space-y-2">
                        <Label htmlFor="address1">Address Line 1 *</Label>
                        <Input
                          id="address1"
                          name="address1"
                          value={formData.address1}
                          onChange={handleChange}
                          required
                          disabled={hasLocationId === "yes" && locationId ? true : false}
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="address2">Address Line 2</Label>
                        <Input
                          id="address2"
                          name="address2"
                          value={formData.address2}
                          onChange={handleChange}
                          disabled={hasLocationId === "yes" && locationId ? true : false}
                        />
                      </div>

                      <div className="grid md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="city">City *</Label>
                          <Input
                            id="city"
                            name="city"
                            value={formData.city}
                            onChange={handleChange}
                            required
                            disabled={hasLocationId === "yes" && locationId ? true : false}
                          />
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="state">State/Province *</Label>
                          <Input
                            id="state"
                            name="state"
                            value={formData.state}
                            onChange={handleChange}
                            required
                            disabled={hasLocationId === "yes" && locationId ? true : false}
                          />
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="postalCode">Postal Code *</Label>
                          <Input
                            id="postalCode"
                            name="postalCode"
                            value={formData.postalCode}
                            onChange={handleChange}
                            required
                            disabled={hasLocationId === "yes" && locationId ? true : false}
                          />
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="country">Country *</Label>
                          <Input
                            id="country"
                            name="country"
                            value={formData.country}
                            onChange={handleChange}
                            required
                            disabled={hasLocationId === "yes" && locationId ? true : false}
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex gap-4">
                  <Button type="submit" className="flex-1">
                    Register
                  </Button>
                  <Button type="button" variant="outline" onClick={() => navigate("/")} className="flex-1">
                    Cancel
                  </Button>
                </div>

                <div className="text-center text-sm text-muted-foreground">
                  Already have an account?{" "}
                  <Link to="/customer/login" className="text-primary hover:underline">
                    Login here
                  </Link>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default CustomerRegister;
