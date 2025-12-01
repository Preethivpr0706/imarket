import { useState } from "react";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Info } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";

const SellerRegister = () => {
  const navigate = useNavigate();
  const [agreed, setAgreed] = useState(false);
  const [documents, setDocuments] = useState<{
    businessProof: File | null;
    idProof: File | null;
    taxProof: File | null;
  }>({
    businessProof: null,
    idProof: null,
    taxProof: null,
  });
  const [formData, setFormData] = useState({
    businessName: "",
    businessType: "",
    registrationNumber: "",
    taxId: "",
    ownerName: "",
    email: "",
    phone: "",
    alternatePhone: "",
    businessAddress: "",
    businessCity: "",
    businessState: "",
    businessPostal: "",
    bankName: "",
    accountHolder: "",
    accountNumber: "",
    routingCode: "",
    branch: "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!documents.businessProof || !documents.idProof) {
      toast.error("Please upload at least business registration proof and ID proof");
      return;
    }

    if (!agreed) {
      toast.error("Please agree to terms and conditions");
      return;
    }

    toast.success("Application submitted! We'll review and contact you within 3-5 business days.");
    navigate("/seller/login");
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="container py-16">
        <div className="max-w-3xl mx-auto">
          <Card className="shadow-elevated">
            <CardHeader className="text-center">
              <CardTitle className="text-2xl">Seller Registration</CardTitle>
              <CardDescription>Join our marketplace and start selling</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Business Information */}
                <div className="space-y-4">
                  <h3 className="font-semibold text-lg">Business Information</h3>
                  
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="businessName">Business/Shop Name *</Label>
                      <Input
                        id="businessName"
                        name="businessName"
                        value={formData.businessName}
                        onChange={handleChange}
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="businessType">Business Type *</Label>
                      <Select name="businessType" onValueChange={(value) => setFormData({...formData, businessType: value})}>
                        <SelectTrigger className="bg-background">
                          <SelectValue placeholder="Select type" />
                        </SelectTrigger>
                        <SelectContent className="bg-popover">
                          <SelectItem value="individual">Individual</SelectItem>
                          <SelectItem value="company">Company</SelectItem>
                          <SelectItem value="partnership">Partnership</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="registrationNumber">Business Registration Number</Label>
                      <Input
                        id="registrationNumber"
                        name="registrationNumber"
                        value={formData.registrationNumber}
                        onChange={handleChange}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="taxId">Tax ID/GST Number</Label>
                      <Input
                        id="taxId"
                        name="taxId"
                        value={formData.taxId}
                        onChange={handleChange}
                      />
                    </div>
                  </div>
                </div>

                {/* Contact Information */}
                <div className="space-y-4">
                  <h3 className="font-semibold text-lg">Contact Information</h3>
                  
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="ownerName">Owner/Contact Person Name *</Label>
                      <Input
                        id="ownerName"
                        name="ownerName"
                        value={formData.ownerName}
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

                    <div className="space-y-2">
                      <Label htmlFor="alternatePhone">Alternate Phone Number</Label>
                      <Input
                        id="alternatePhone"
                        name="alternatePhone"
                        type="tel"
                        value={formData.alternatePhone}
                        onChange={handleChange}
                      />
                    </div>
                  </div>
                </div>

                {/* Business Address */}
                <div className="space-y-4">
                  <h3 className="font-semibold text-lg">Business Address</h3>
                  
                  <div className="space-y-2">
                    <Label htmlFor="businessAddress">Address *</Label>
                    <Input
                      id="businessAddress"
                      name="businessAddress"
                      value={formData.businessAddress}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="grid md:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="businessCity">City *</Label>
                      <Input
                        id="businessCity"
                        name="businessCity"
                        value={formData.businessCity}
                        onChange={handleChange}
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="businessState">State/Province *</Label>
                      <Input
                        id="businessState"
                        name="businessState"
                        value={formData.businessState}
                        onChange={handleChange}
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="businessPostal">Postal Code *</Label>
                      <Input
                        id="businessPostal"
                        name="businessPostal"
                        value={formData.businessPostal}
                        onChange={handleChange}
                        required
                      />
                    </div>
                  </div>
                </div>

                {/* Bank Details */}
                <div className="space-y-4">
                  <h3 className="font-semibold text-lg">Bank Details</h3>
                  
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="bankName">Bank Name *</Label>
                      <Input
                        id="bankName"
                        name="bankName"
                        value={formData.bankName}
                        onChange={handleChange}
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="accountHolder">Account Holder Name *</Label>
                      <Input
                        id="accountHolder"
                        name="accountHolder"
                        value={formData.accountHolder}
                        onChange={handleChange}
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="accountNumber">Account Number *</Label>
                      <Input
                        id="accountNumber"
                        name="accountNumber"
                        value={formData.accountNumber}
                        onChange={handleChange}
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="routingCode">IFSC/Routing Code *</Label>
                      <Input
                        id="routingCode"
                        name="routingCode"
                        value={formData.routingCode}
                        onChange={handleChange}
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="branch">Branch</Label>
                      <Input
                        id="branch"
                        name="branch"
                        value={formData.branch}
                        onChange={handleChange}
                      />
                    </div>
                  </div>
                </div>

                {/* Documents Upload */}
                <div className="space-y-3">
                  <h3 className="font-semibold text-lg">Documents Upload</h3>
                  <Alert>
                    <Info className="h-4 w-4" />
                    <AlertDescription>
                      Upload clear scans of your business registration, ID proof, and optional tax/GST
                      certificate. These are used only for verification.
                    </AlertDescription>
                  </Alert>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="businessProof">Business Registration Proof *</Label>
                      <Input
                        id="businessProof"
                        type="file"
                        accept=".pdf,.jpg,.jpeg,.png"
                        onChange={(e) =>
                          setDocuments((prev) => ({
                            ...prev,
                            businessProof: e.target.files?.[0] ?? null,
                          }))
                        }
                      />
                      {documents.businessProof && (
                        <p className="text-xs text-muted-foreground">
                          Selected: {documents.businessProof.name}
                        </p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="idProof">ID Proof (Owner/Director) *</Label>
                      <Input
                        id="idProof"
                        type="file"
                        accept=".pdf,.jpg,.jpeg,.png"
                        onChange={(e) =>
                          setDocuments((prev) => ({
                            ...prev,
                            idProof: e.target.files?.[0] ?? null,
                          }))
                        }
                      />
                      {documents.idProof && (
                        <p className="text-xs text-muted-foreground">
                          Selected: {documents.idProof.name}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="taxProof">Tax / GST Certificate (Optional)</Label>
                    <Input
                      id="taxProof"
                      type="file"
                      accept=".pdf,.jpg,.jpeg,.png"
                      onChange={(e) =>
                        setDocuments((prev) => ({
                          ...prev,
                          taxProof: e.target.files?.[0] ?? null,
                        }))
                      }
                    />
                    {documents.taxProof && (
                      <p className="text-xs text-muted-foreground">
                        Selected: {documents.taxProof.name}
                      </p>
                    )}
                  </div>
                </div>

                {/* Terms Agreement */}
                <div className="flex items-center space-x-2">
                  <Checkbox 
                    id="terms"
                    checked={agreed}
                    onCheckedChange={(checked) => setAgreed(checked as boolean)}
                  />
                  <label htmlFor="terms" className="text-sm font-medium">
                    I agree to the terms and conditions
                  </label>
                </div>

                <div className="flex gap-4">
                  <Button type="submit" className="flex-1">
                    Submit Application
                  </Button>
                  <Button type="button" variant="outline" onClick={() => navigate("/")} className="flex-1">
                    Cancel
                  </Button>
                </div>

                <div className="text-center text-sm text-muted-foreground">
                  Already registered?{" "}
                  <Link to="/seller/login" className="text-primary hover:underline">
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

export default SellerRegister;
