import { useMemo } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Header } from "@/components/Header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Star, ShoppingBag } from "lucide-react";
import { toast } from "sonner";
import { addToCart } from "@/lib/inMemoryStore";

// Simple reuse of the mock data from ProductList for detail view
const allProducts = [
  {
    id: 1,
    name: "Wireless Bluetooth Headphones",
    price: 49.99,
    seller: "TechGear Store",
    category: "Electronics",
    rating: 4.5,
    inStock: true,
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&h=800&fit=crop",
  },
  {
    id: 2,
    name: "Smart Fitness Watch",
    price: 129.99,
    seller: "FitLife Co.",
    category: "Electronics",
    rating: 4.8,
    inStock: true,
    image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&h=800&fit=crop",
  },
  {
    id: 3,
    name: "Bluetooth Airpodes 20000mAh",
    price: 34.99,
    seller: "PowerUp Electronics",
    category: "Electronics",
    rating: 4.6,
    inStock: true,
    image: "https://images.unsplash.com/photo-1572569511254-d8f925fe2cbb?w=800&h=800&fit=crop",
  },
  {
    id: 4,
    name: "HD Webcam 1080p",
    price: 59.99,
    seller: "Vision Tech",
    category: "Electronics",
    rating: 4.4,
    inStock: false,
    image: "https://images.unsplash.com/photo-1587825140708-dfaf72ae4b04?w=800&h=800&fit=crop",
  },
  {
    id: 5,
    name: "Mechanical Gaming Keyboard",
    price: 89.99,
    seller: "GamePro Store",
    category: "Electronics",
    rating: 4.7,
    inStock: true,
    image: "https://images.unsplash.com/photo-1541140532154-b024d705b90a?w=800&h=800&fit=crop",
  },
  {
    id: 6,
    name: "Wireless Mouse",
    price: 24.99,
    seller: "TechGear Store",
    category: "Electronics",
    rating: 4.3,
    inStock: true,
    image: "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=800&h=800&fit=crop",
  },
  {
    id: 7,
    name: "USB-C Hub 7-in-1",
    price: 39.99,
    seller: "TechGear Store",
    category: "Accessories",
    rating: 4.5,
    inStock: true,
    image: "https://images.unsplash.com/photo-1591488320449-011701bb6704?w=800&h=800&fit=crop",
  },
  {
    id: 8,
    name: "Laptop Stand Aluminum",
    price: 44.99,
    seller: "WorkSpace Pro",
    category: "Accessories",
    rating: 4.6,
    inStock: true,
    image: "https://images.unsplash.com/photo-1526738549149-8e07eca6c147?w=800&h=800&fit=crop",
  },
];

const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const product = useMemo(
    () => allProducts.find((item) => item.id === Number(id)),
    [id]
  );

  const handleLogout = () => {
    toast.success("Logged out successfully");
    navigate("/");
  };

  const handleAddToCart = () => {
    if (!product) return;
    addToCart(product.id, 1);
    toast.success("Added to cart");
    navigate("/customer/cart");
  };

  return (
    <div className="min-h-screen bg-background">
      <Header userRole="customer" userName="John Doe" onLogout={handleLogout} />
      <div className="container py-8">
        {!product ? (
          <Card className="max-w-xl mx-auto shadow-card">
            <CardHeader>
              <CardTitle>Product not found</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground mb-4">
                We couldn't find the product you're looking for.
              </p>
              <Button onClick={() => navigate("/customer/products")}>
                Back to Products
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-8 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
            <Card className="shadow-card overflow-hidden">
              <div className="aspect-square bg-secondary/40 overflow-hidden">
                <img
                  src={product.image}
                  alt={product.name}
                  className="h-full w-full object-cover"
                />
              </div>
            </Card>

            <Card className="shadow-card">
              <CardHeader className="space-y-3">
                <Badge variant={product.inStock ? "default" : "secondary"}>
                  {product.inStock ? "In Stock" : "Out of Stock"}
                </Badge>
                <CardTitle className="text-2xl">{product.name}</CardTitle>
                <div className="flex items-center gap-2 text-warning">
                  <Star className="h-4 w-4 fill-current" />
                  <span className="text-sm font-medium">
                    {product.rating} • {product.category}
                  </span>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-muted-foreground">
                  Sold by <span className="font-medium">{product.seller}</span>
                </p>
                <div className="text-3xl font-bold text-primary">
                  ${product.price}
                </div>
                <p className="text-sm text-muted-foreground">
                  This is a placeholder product for showcasing the iMarket experience. In
                  a real app, this section would include detailed descriptions,
                  specifications, and shipping information.
                </p>
                <div className="flex flex-wrap gap-3 pt-2">
                  <Button
                    size="lg"
                    className="flex items-center gap-2"
                    disabled={!product.inStock}
                    onClick={handleAddToCart}
                  >
                    <ShoppingBag className="h-4 w-4" />
                    Add to Cart
                  </Button>
                  <Button
                    variant="outline"
                    size="lg"
                    onClick={() => navigate("/customer/products")}
                  >
                    Back to Products
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductDetails;


