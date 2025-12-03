import { useState, useRef, useEffect } from "react";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Upload, X, Search, Eye } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { addProduct } from "@/lib/inMemoryStore";
import { Badge } from "@/components/ui/badge";
import { Star } from "lucide-react";

// Mock function to fetch product details from UPC
const fetchProductByUPC = async (upc: string): Promise<{
  name: string;
  category: string;
  description: string;
  brand: string;
  images: string[];
} | null> => {
  // Simulate API call delay
  await new Promise(resolve => setTimeout(resolve, 500));
  
  // Mock product database - in real app, this would call an API
  const mockProducts: Record<string, any> = {
    "123456789012": {
      name: "Wireless Gaming Mouse Pro",
      category: "Electronics",
      description: "High-performance wireless gaming mouse with RGB lighting, precision sensor, and ergonomic design. Perfect for gamers and professionals.",
      brand: "GamePro",
      images: [
        "https://images.unsplash.com/photo-1527814050087-3793815479db?w=800&h=800&fit=crop",
        "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=800&h=800&fit=crop",
        "https://images.unsplash.com/photo-1572569511254-d8f925fe2cbb?w=800&h=800&fit=crop",
      ],
    },
    "234567890123": {
      name: "Ergonomic Keyboard with Wrist Rest",
      category: "Accessories",
      description: "Comfortable ergonomic keyboard designed for long typing sessions. Features mechanical switches and built-in wrist rest.",
      brand: "WorkSpace Pro",
      images: [
        "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=800&h=800&fit=crop",
        "https://images.unsplash.com/photo-1541140532154-b024d705b90a?w=800&h=800&fit=crop",
        "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&h=800&fit=crop",
      ],
    },
    "345678901234": {
      name: "Portable SSD 1TB External Drive",
      category: "Electronics",
      description: "Fast USB-C portable SSD with 1TB storage capacity. Perfect for professionals on the go.",
      brand: "TechGear",
      images: [
        "https://images.unsplash.com/photo-1591488320449-011701bb6704?w=800&h=800&fit=crop",
        "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&h=800&fit=crop",
      ],
    },
    "456789012345": {
      name: "Smart Desk Lamp with Wireless Charging",
      category: "Accessories",
      description: "Modern desk lamp with built-in wireless charging pad and adjustable brightness. Features touch controls and USB ports.",
      brand: "HomeGlow",
      images: [
        "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=800&h=800&fit=crop",
        "https://images.unsplash.com/photo-1526738549149-8e07eca6c147?w=800&h=800&fit=crop",
      ],
    },
    "567890123456": {
      name: "Wireless Bluetooth Headphones",
      category: "Electronics",
      description: "Premium wireless Bluetooth headphones with active noise cancellation, 30-hour battery life, and superior sound quality.",
      brand: "SoundWave",
      images: [
        "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&h=800&fit=crop",
        "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=800&h=800&fit=crop",
        "https://images.unsplash.com/photo-1572569511254-d8f925fe2cbb?w=800&h=800&fit=crop",
      ],
    },
    "678901234567": {
      name: "Smart Fitness Watch",
      category: "Electronics",
      description: "Advanced fitness tracking watch with heart rate monitor, GPS, and 7-day battery life. Water-resistant and compatible with all smartphones.",
      brand: "FitLife",
      images: [
        "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&h=800&fit=crop",
        "https://images.unsplash.com/photo-1541140532154-b024d705b90a?w=800&h=800&fit=crop",
      ],
    },
    "789012345678": {
      name: "USB-C Hub 7-in-1",
      category: "Accessories",
      description: "Versatile USB-C hub with 7 ports including HDMI, USB 3.0, SD card reader, and power delivery. Perfect for laptops and tablets.",
      brand: "TechGear",
      images: [
        "https://images.unsplash.com/photo-1591488320449-011701bb6704?w=800&h=800&fit=crop",
        "https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?w=800&h=800&fit=crop",
      ],
    },
  };

  return mockProducts[upc] || null;
};

const AddProduct = () => {
  const navigate = useNavigate();
  const [upc, setUpc] = useState("");
  const [isLoadingUPC, setIsLoadingUPC] = useState(false);
  const [upcProductData, setUpcProductData] = useState<{
    name: string;
    category: string;
    description: string;
    brand: string;
    images: string[];
  } | null>(null);
  
  const [images, setImages] = useState<File[]>([]);
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [formData, setFormData] = useState({
    price: "",
    stockQuantity: "",
  });

  // Update image URLs when images change
  useEffect(() => {
    const urls = images.map(file => URL.createObjectURL(file));
    setImageUrls(urls);
    return () => {
      urls.forEach(url => URL.revokeObjectURL(url));
    };
  }, [images]);

  const handleUPCSearch = async () => {
    if (!upc.trim()) {
      toast.error("Please enter a UPC code");
      return;
    }

    setIsLoadingUPC(true);
    try {
      const productData = await fetchProductByUPC(upc);
      if (productData) {
        setUpcProductData(productData);
        setFormData(prev => ({
          ...prev,
          // Auto-populate category if available
        }));
        toast.success("Product details found! Please fill in pricing and stock.");
      } else {
        toast.error("Product not found for this UPC. You can still add it manually.");
        setUpcProductData(null);
      }
    } catch (error) {
      toast.error("Error fetching product details");
    } finally {
      setIsLoadingUPC(false);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const newImages = Array.from(e.target.files);
      const totalImages = images.length + newImages.length;
      if (totalImages > 5) {
        toast.error("Maximum 5 images allowed");
        return;
      }
      setImages([...images, ...newImages]);
      toast.success(`${newImages.length} image(s) added`);
    }
  };

  const removeImage = (index: number) => {
    setImages(images.filter((_, i) => i !== index));
    setImageUrls(imageUrls.filter((_, i) => i !== index));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!upc.trim()) {
      toast.error("UPC is required");
      return;
    }

    if (!formData.price || !formData.stockQuantity) {
      toast.error("Please fill in price and stock quantity");
      return;
    }

    // Combine UPC images with uploaded images
    const allImageUrls = [
      ...(upcProductData?.images || []),
      ...imageUrls,
    ];

    if (allImageUrls.length === 0) {
      toast.error("Please upload at least one product image");
      return;
    }

    // Create product with pending status (needs admin approval)
    const newProduct = addProduct({
      name: upcProductData?.name || `Product ${upc}`,
      price: parseFloat(formData.price),
      seller: "TechGear Store", // TODO: Get from current seller session
      category: upcProductData?.category || "Electronics",
      rating: 0,
      inStock: parseInt(formData.stockQuantity) > 0,
      image: allImageUrls[0],
      images: allImageUrls,
      upc: upc,
      description: upcProductData?.description || "",
      adminStatus: "pending",
    });
    
    toast.success("Product submitted for admin approval. It will be visible in the marketplace once approved.");
    navigate("/seller/dashboard");
  };

  const handleLogout = () => {
    toast.success("Logged out successfully");
    navigate("/");
  };

  const previewProduct = {
    name: upcProductData?.name || "Product Name",
    price: formData.price ? parseFloat(formData.price) : 0,
    category: upcProductData?.category || "Category",
    rating: 0,
    inStock: formData.stockQuantity ? parseInt(formData.stockQuantity) > 0 : false,
    image: imageUrls[0] || upcProductData?.images?.[0] || "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&h=800&fit=crop",
    images: [...(upcProductData?.images || []), ...imageUrls],
    upc: upc,
    description: upcProductData?.description || "",
  };

  return (
    <div className="min-h-screen bg-background">
      <Header userRole="seller" userName="TechGear Store" onLogout={handleLogout} />
      
      <div className="container py-8">
        <div className="max-w-6xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold mb-2">Add New Product</h1>
            <p className="text-muted-foreground">Enter UPC code to auto-populate product details</p>
          </div>

          <div className="grid lg:grid-cols-2 gap-6">
            {/* Form Section */}
            <div className="space-y-6">
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* UPC Search */}
                <Card>
                  <CardHeader>
                    <CardTitle>Product Identification</CardTitle>
                    <CardDescription>Enter Universal Product Code (UPC) to auto-populate details</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex gap-2">
                      <div className="flex-1 space-y-2">
                        <Label htmlFor="upc">UPC Code *</Label>
                        <Input
                          id="upc"
                          value={upc}
                          onChange={(e) => setUpc(e.target.value)}
                          placeholder="e.g., 123456789012"
                          required
                        />
                        <p className="text-xs text-muted-foreground">
                          <strong>Test UPCs:</strong> 123456789012, 234567890123, 345678901234, 456789012345, 567890123456, 678901234567, 789012345678
                        </p>
                      </div>
                      <div className="flex items-end">
                        <Button
                          type="button"
                          onClick={handleUPCSearch}
                          disabled={isLoadingUPC || !upc.trim()}
                        >
                          <Search className="h-4 w-4 mr-2" />
                          {isLoadingUPC ? "Searching..." : "Search"}
                        </Button>
                      </div>
                    </div>
                    {upcProductData && (
                      <div className="p-4 bg-success/10 border border-success/20 rounded-lg">
                        <p className="text-sm text-success font-medium">✓ Product details and images found and auto-populated</p>
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Auto-populated Product Info (Read-only) */}
                {upcProductData && (
                  <Card>
                    <CardHeader>
                      <CardTitle>Product Information (Auto-populated)</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="space-y-2">
                        <Label>Product Name</Label>
                        <Input value={upcProductData.name} disabled />
                      </div>
                      <div className="space-y-2">
                        <Label>Brand</Label>
                        <Input value={upcProductData.brand} disabled />
                      </div>
                      <div className="space-y-2">
                        <Label>Category</Label>
                        <Input value={upcProductData.category} disabled />
                      </div>
                      <div className="space-y-2">
                        <Label>Description</Label>
                        <Textarea value={upcProductData.description} rows={4} disabled />
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* Required Seller Information */}
                <Card>
                  <CardHeader>
                    <CardTitle>Seller Information *</CardTitle>
                    <CardDescription>Required details to list your product</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="price">Price ($) *</Label>
                        <Input
                          id="price"
                          name="price"
                          type="number"
                          step="0.01"
                          value={formData.price}
                          onChange={(e) => setFormData({...formData, price: e.target.value})}
                          placeholder="0.00"
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="stockQuantity">Stock Quantity *</Label>
                        <Input
                          id="stockQuantity"
                          name="stockQuantity"
                          type="number"
                          value={formData.stockQuantity}
                          onChange={(e) => setFormData({...formData, stockQuantity: e.target.value})}
                          placeholder="0"
                          required
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Images */}
                <Card>
                  <CardHeader>
                    <CardTitle>Product Images</CardTitle>
                    <CardDescription>
                      {upcProductData?.images && upcProductData.images.length > 0 
                        ? `${upcProductData.images.length} image(s) auto-populated. Upload additional images (up to 5 total).`
                        : "Upload product images (up to 5 total)"
                      }
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    {upcProductData?.images && upcProductData.images.length > 0 && (
                      <div className="mb-4 p-3 bg-primary/5 rounded-lg border border-primary/20">
                        <Label className="text-sm font-medium text-primary mb-2 block">
                          ✓ Auto-populated Images ({upcProductData.images.length}):
                        </Label>
                        <div className="grid grid-cols-3 gap-2">
                          {upcProductData.images.map((img, idx) => (
                            <div key={idx} className="relative aspect-square rounded-lg overflow-hidden border-2 border-primary/30">
                              <img src={img} alt={`Auto-populated ${idx + 1}`} className="w-full h-full object-cover" />
                              <div className="absolute top-1 left-1 bg-primary text-primary-foreground text-xs px-1.5 py-0.5 rounded">
                                Auto
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                    <div className="border-2 border-dashed rounded-lg p-8 text-center">
                      <Upload className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                      <p className="text-muted-foreground mb-2">Upload additional product images</p>
                      <input
                        ref={fileInputRef}
                        type="file"
                        multiple
                        accept="image/*"
                        className="hidden"
                        onChange={handleImageUpload}
                      />
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={images.length + (upcProductData?.images?.length || 0) >= 5}
                      >
                        Choose Files
                      </Button>
                      {images.length > 0 && (
                        <div className="mt-4 grid grid-cols-3 gap-2">
                          {images.map((file, idx) => (
                            <div key={idx} className="relative aspect-square rounded-lg overflow-hidden border group">
                              <img src={imageUrls[idx]} alt={file.name} className="w-full h-full object-cover" />
                              <Button
                                type="button"
                                variant="destructive"
                                size="icon"
                                className="absolute top-1 right-1 h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
                                onClick={() => removeImage(idx)}
                              >
                                <X className="h-3 w-3" />
                              </Button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>

                {/* Submit Buttons */}
                <div className="flex gap-4">
                  <Button type="submit" size="lg" className="flex-1" disabled={!upc || !formData.price || !formData.stockQuantity}>
                    Submit for Approval
                  </Button>
                  <Button type="button" variant="outline" size="lg" onClick={() => navigate("/seller/dashboard")}>
                    Cancel
                  </Button>
                </div>
              </form>
            </div>

            {/* Preview Section */}
            <div className="lg:sticky lg:top-8 h-fit">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Eye className="h-5 w-5" />
                    Product Preview
                  </CardTitle>
                  <CardDescription>How your product will appear to customers</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {/* Product Image */}
                    <div className="aspect-square bg-secondary/40 rounded-lg overflow-hidden">
                      <img
                        src={previewProduct.image}
                        alt={previewProduct.name}
                        className="h-full w-full object-cover"
                      />
                    </div>

                    {/* Product Info */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <h3 className="font-semibold text-lg">{previewProduct.name}</h3>
                        {previewProduct.inStock ? (
                          <Badge className="bg-success">In Stock</Badge>
                        ) : (
                          <Badge variant="secondary">Out of Stock</Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-2 text-warning">
                        <Star className="h-4 w-4 fill-current" />
                        <span className="text-sm font-medium">{previewProduct.rating || "New"}</span>
                        <span className="text-muted-foreground">•</span>
                        <span className="text-sm text-muted-foreground">{previewProduct.category}</span>
                      </div>
                      {previewProduct.upc && (
                        <p className="text-xs text-muted-foreground">UPC: {previewProduct.upc}</p>
                      )}
                      <div className="text-2xl font-bold text-primary">
                        ${previewProduct.price > 0 ? previewProduct.price.toFixed(2) : "0.00"}
                      </div>
                      {previewProduct.description && (
                        <p className="text-sm text-muted-foreground line-clamp-3">{previewProduct.description}</p>
                      )}
                      <p className="text-sm text-muted-foreground">
                        Sold by <span className="font-medium">TechGear Store</span>
                      </p>
                    </div>

                    {/* Additional Images Preview */}
                    {previewProduct.images && previewProduct.images.length > 1 && (
                      <div>
                        <Label className="text-sm text-muted-foreground mb-2 block">Additional Images:</Label>
                        <div className="grid grid-cols-3 gap-2">
                          {previewProduct.images.slice(1, 4).map((img, idx) => (
                            <div key={idx} className="aspect-square rounded-lg overflow-hidden border">
                              <img src={img} alt={`Preview ${idx + 2}`} className="w-full h-full object-cover" />
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddProduct;
