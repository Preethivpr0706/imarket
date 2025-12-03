import { useMemo, useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Header } from "@/components/Header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Star, ShoppingBag, ChevronLeft, ChevronRight } from "lucide-react";
import { toast } from "sonner";
import { addToCart, getCurrentCustomer, getApprovedProducts, Product } from "@/lib/inMemoryStore";

const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const allProducts = getApprovedProducts();
  const product = useMemo(
    () => allProducts.find((item) => item.id === Number(id)),
    [id, allProducts]
  );
  const currentCustomer = useMemo(() => getCurrentCustomer(), []);

  // Get all images for the product
  const productImages = useMemo(() => {
    if (!product) return [];
    // Prioritize images array if it exists and has items
    if (product.images && Array.isArray(product.images) && product.images.length > 0) {
      return product.images;
    }
    // Fallback to single image
    if (product.image) {
      return [product.image];
    }
    return [];
  }, [product]);

  const [selectedImageIndex, setSelectedImageIndex] = useState(0);

  // Reset selected image index when product or images change
  useEffect(() => {
    if (productImages.length > 0) {
      setSelectedImageIndex(0);
    }
  }, [productImages.length, product?.id]);

  const nextImage = () => {
    setSelectedImageIndex((prev) => (prev + 1) % productImages.length);
  };

  const prevImage = () => {
    setSelectedImageIndex((prev) => (prev - 1 + productImages.length) % productImages.length);
  };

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
      <Header 
        userRole="customer" 
        userName={currentCustomer?.fullName || "John Doe"} 
        customerCIN={currentCustomer?.cin}
        onLogout={handleLogout} 
      />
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
            {/* Image Gallery */}
            <Card className="shadow-card overflow-hidden">
              <div className="aspect-square bg-secondary/40 overflow-hidden relative group">
                {productImages.length > 0 && productImages[selectedImageIndex] ? (
                  <img
                    src={productImages[selectedImageIndex]}
                    alt={product.name}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="h-full w-full flex items-center justify-center text-muted-foreground">
                    No image available
                  </div>
                )}
                {productImages.length > 1 && (
                  <>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="absolute left-2 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-background/80 hover:bg-background"
                      onClick={prevImage}
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="absolute right-2 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-background/80 hover:bg-background"
                      onClick={nextImage}
                    >
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                    <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1">
                      {productImages.map((_, idx) => (
                        <button
                          key={idx}
                          className={`h-2 rounded-full transition-all ${
                            idx === selectedImageIndex
                              ? "w-8 bg-primary"
                              : "w-2 bg-background/60 hover:bg-background/80"
                          }`}
                          onClick={() => setSelectedImageIndex(idx)}
                          aria-label={`View image ${idx + 1}`}
                        />
                      ))}
                    </div>
                  </>
                )}
              </div>
              {/* Thumbnail Gallery */}
              {productImages.length > 1 && (
                <div className="p-4 grid grid-cols-4 gap-2">
                  {productImages.map((img, idx) => (
                    <button
                      key={idx}
                      onClick={() => setSelectedImageIndex(idx)}
                      className={`aspect-square rounded-lg overflow-hidden border-2 transition-all ${
                        idx === selectedImageIndex
                          ? "border-primary"
                          : "border-transparent hover:border-muted-foreground/50"
                      }`}
                    >
                      <img
                        src={img}
                        alt={`${product.name} view ${idx + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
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
                    {product.rating > 0 ? product.rating : "New"} • {product.category}
                  </span>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {product.upc && (
                  <div className="text-sm">
                    <span className="text-muted-foreground">UPC: </span>
                    <span className="font-mono font-medium">{product.upc}</span>
                  </div>
                )}
                <p className="text-muted-foreground">
                  Sold by <span className="font-medium">{product.seller}</span>
                </p>
                <div className="text-3xl font-bold text-primary">
                  ${product.price.toFixed(2)}
                </div>
                {product.description && (
                  <p className="text-sm text-muted-foreground">
                    {product.description}
                  </p>
                )}
                {!product.description && (
                  <p className="text-sm text-muted-foreground">
                    This is a placeholder product for showcasing the iMarket experience. In
                    a real app, this section would include detailed descriptions,
                    specifications, and shipping information.
                  </p>
                )}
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


