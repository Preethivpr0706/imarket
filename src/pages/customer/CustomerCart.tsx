import { useMemo } from "react";
import { Header } from "@/components/Header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ShoppingCart } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { getAllProducts, getCartItems, checkoutCart, getCurrentCustomer } from "@/lib/inMemoryStore";

const CustomerCart = () => {
  const navigate = useNavigate();
  const { items, total } = getCartItems();
  const products = getAllProducts();
  const currentCustomer = useMemo(() => getCurrentCustomer(), []);

  const handleLogout = () => {
    toast.success("Logged out successfully");
    navigate("/");
  };

  const handleCheckout = () => {
    if (!items.length) {
      toast.error("Your cart is empty");
      return;
    }
    if (!currentCustomer) {
      toast.error("Please login to checkout");
      navigate("/customer/login");
      return;
    }
    const order = checkoutCart(currentCustomer.id);
    if (!order) {
      toast.error("Something went wrong while creating your order");
      return;
    }
    toast.success(`Order ${order.id} created successfully`);
    navigate("/customer/dashboard");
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
        <Card className="max-w-2xl mx-auto shadow-card">
          <CardHeader className="flex flex-row items-center gap-2">
            <ShoppingCart className="h-5 w-5 text-primary" />
            <CardTitle>My Cart</CardTitle>
          </CardHeader>
          <CardContent>
            {items.length === 0 ? (
              <>
                <p className="text-muted-foreground mb-4">
                  Your cart is currently empty. Browse products and add items to your cart to see them here.
                </p>
                <Button onClick={() => navigate("/customer/products")}>Browse Products</Button>
              </>
            ) : (
              <div className="space-y-4">
                <div className="space-y-3">
                  {items.map((item) => {
                    const product = products.find((p) => p.id === item.productId);
                    if (!product) return null;
                    return (
                      <div
                        key={item.productId}
                        className="flex items-center justify-between border rounded-md px-3 py-2"
                      >
                        <div>
                          <p className="font-medium">{product.name}</p>
                          <p className="text-sm text-muted-foreground">
                            Qty: {item.quantity} • ${product.price.toFixed(2)} each
                          </p>
                        </div>
                        <div className="font-semibold text-primary">
                          ${(product.price * item.quantity).toFixed(2)}
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="flex items-center justify-between pt-2 border-t mt-2">
                  <span className="font-semibold">Total</span>
                  <span className="text-xl font-bold text-primary">${total.toFixed(2)}</span>
                </div>

                <div className="flex gap-3 pt-2">
                  <Button className="flex-1" onClick={handleCheckout}>
                    Proceed to Checkout
                  </Button>
                  <Button
                    variant="outline"
                    className="flex-1"
                    onClick={() => navigate("/customer/products")}
                  >
                    Add More Items
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default CustomerCart;

