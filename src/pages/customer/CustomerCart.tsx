import { Header } from "@/components/Header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ShoppingCart } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

const CustomerCart = () => {
  const navigate = useNavigate();

  const handleLogout = () => {
    toast.success("Logged out successfully");
    navigate("/");
  };

  return (
    <div className="min-h-screen bg-background">
      <Header userRole="customer" userName="John Doe" onLogout={handleLogout} />
      <div className="container py-8">
        <Card className="max-w-2xl mx-auto shadow-card">
          <CardHeader className="flex flex-row items-center gap-2">
            <ShoppingCart className="h-5 w-5 text-primary" />
            <CardTitle>My Cart</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground mb-4">
              Your cart is currently empty. Browse products and add items to your cart to see them here.
            </p>
            <Button onClick={() => navigate("/customer/products")}>Browse Products</Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default CustomerCart;


