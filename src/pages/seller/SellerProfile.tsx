import { Header } from "@/components/Header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { User } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

const SellerProfile = () => {
  const navigate = useNavigate();

  const handleLogout = () => {
    toast.success("Logged out successfully");
    navigate("/");
  };

  const handleSave = (event: React.FormEvent) => {
    event.preventDefault();
    toast.success("Seller profile updated");
  };

  return (
    <div className="min-h-screen bg-background">
      <Header userRole="seller" userName="Acme Seller" onLogout={handleLogout} />
      <div className="container py-8">
        <Card className="max-w-2xl shadow-card mx-auto">
          <CardHeader className="flex flex-row items-center gap-2">
            <User className="h-5 w-5 text-primary" />
            <CardTitle>Seller Profile</CardTitle>
          </CardHeader>
          <CardContent>
            <form className="space-y-4" onSubmit={handleSave}>
              <div className="space-y-1">
                <label className="text-sm font-medium">Store Name</label>
                <Input defaultValue="Acme Seller" />
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium">Support Email</label>
                <Input type="email" defaultValue="support@acmeseller.com" />
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium">Warehouse Address</label>
                <Input placeholder="Enter your warehouse / pickup address" />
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

export default SellerProfile;


