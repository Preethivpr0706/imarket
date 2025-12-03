import { useMemo } from "react";
import { Header } from "@/components/Header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { User } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { getCurrentCustomer } from "@/lib/inMemoryStore";

const CustomerProfile = () => {
  const navigate = useNavigate();
  const currentCustomer = useMemo(() => getCurrentCustomer(), []);

  const handleLogout = () => {
    toast.success("Logged out successfully");
    navigate("/");
  };

  const handleSave = (event: React.FormEvent) => {
    event.preventDefault();
    toast.success("Profile updated");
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
        <Card className="max-w-2xl shadow-card mx-auto">
          <CardHeader className="flex flex-row items-center gap-2">
            <User className="h-5 w-5 text-primary" />
            <CardTitle>My Profile</CardTitle>
          </CardHeader>
          <CardContent>
            <form className="space-y-4" onSubmit={handleSave}>
              <div className="space-y-1">
                <label className="text-sm font-medium">Full Name</label>
                <Input defaultValue="John Doe" />
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium">Email</label>
                <Input type="email" defaultValue="john.doe@example.com" />
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium">Default Shipping Address</label>
                <Input placeholder="Enter your primary shipping address" />
              </div>
              <Button type="submit" className="mt-2">
                Save Changes
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default CustomerProfile;


